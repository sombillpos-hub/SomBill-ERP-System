/** Approvals Center (Manager), notifications + live event stream (SSE). */
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import type { FastifyRequest } from 'fastify'
import { z } from 'zod'
import { and, desc, eq, isNull, sql } from 'drizzle-orm'
import { db } from '../db/index.js'
import { approvals, branches, notifications, users } from '../db/schema.js'
import { approvalHandler, type ApprovalKind } from '../lib/approvals.js'
import { conflict, forbidden, notFound } from '../lib/errors.js'
import { bus, emit, type BusEvent } from '../lib/events.js'
import { logActivity, notify } from '../lib/notify.js'
import { can } from '../plugins/auth.js'

const uuidP = z.object({ id: z.string().uuid() })

/** Can this user decide this approval? Owners/managers yes (within their approve limit); otherwise the kind's permission + amount limit. */
function mayDecide(req: FastifyRequest, a: { kind: string; amount: number; requiredPerm: string | null; requestedBy: string | null }) {
  if (a.requestedBy === req.auth.userId && req.auth.role !== 'owner') return false
  if (req.auth.role === 'owner') return true
  if (req.auth.role === 'manager') return a.amount <= (req.auth.limits.approve ?? 0) || ['return', 'transfer', 'price', 'stock_adjust'].includes(a.kind)
  if (!a.requiredPerm || !req.auth.perms.includes(a.requiredPerm)) return false
  const limitKey: Record<string, string> = { journal: 'journal', expense: 'expense', stock_adjust: 'adjust', purchase: 'po' }
  return a.kind in limitKey ? a.amount <= (req.auth.limits[limitKey[a.kind]!] ?? 0) : a.requiredPerm !== 'approvals'
}

export const approvalRoutes: FastifyPluginAsyncZod = async (app) => {
  app.addHook('onRequest', app.authenticate)
  const A = { tags: ['Approvals'] }; const N = { tags: ['Notifications'] }

  app.get('/approvals', { preHandler: can(), schema: { ...A, summary: 'Approvals I can decide (or my own requests with ?mine=true).', querystring: z.object({ status: z.enum(['pending', 'approved', 'rejected', 'cancelled']).default('pending'), kind: z.string().optional(), mine: z.coerce.boolean().optional() }) } }, async (req) => {
    const rows = await db.select({ a: approvals, by: users.name, branch: branches.name }).from(approvals).leftJoin(users, eq(users.id, approvals.requestedBy)).leftJoin(branches, eq(branches.id, approvals.branchId))
      .where(and(eq(approvals.orgId, req.auth.orgId), eq(approvals.status, req.query.status), req.query.kind ? sql`${approvals.kind} = ${req.query.kind}` : undefined, req.query.mine ? eq(approvals.requestedBy, req.auth.userId) : undefined))
      .orderBy(desc(approvals.urgent), desc(approvals.createdAt))
    return rows.map((r) => ({ ...r.a, requestedByName: r.by, branch: r.branch, canDecide: r.a.status === 'pending' && mayDecide(req, r.a) })).filter((r) => req.query.mine || r.canDecide || r.status !== 'pending' || ['owner', 'manager'].includes(req.auth.role))
  })

  app.post('/approvals/:id/decide', { preHandler: can(), schema: { ...A, summary: 'Approve or reject. Approving applies the change (return refund, transfer, expense posting, price change…) atomically.', params: uuidP, body: z.object({ decision: z.enum(['approve', 'reject']), note: z.string().optional() }) } }, async (req) => {
    const out = await db.transaction(async (tx) => {
      const [a] = await tx.select().from(approvals).where(and(eq(approvals.id, req.params.id), eq(approvals.orgId, req.auth.orgId))).for('update')
      if (!a) throw notFound('Approval')
      if (a.status !== 'pending') throw conflict('already_decided', `Already ${a.status}`)
      if (!mayDecide(req, a)) throw forbidden('You cannot decide this request (own request, missing permission or above your limit)')
      const h = approvalHandler(a.kind as ApprovalKind)
      const decider = { userId: req.auth.userId, orgId: req.auth.orgId }
      if (req.body.decision === 'approve') await h?.onApprove(tx, a, decider)
      else await h?.onReject?.(tx, a, decider)
      const [row] = await tx.update(approvals).set({ status: req.body.decision === 'approve' ? 'approved' : 'rejected', decidedBy: req.auth.userId, decidedAt: new Date(), decisionNote: req.body.note }).where(eq(approvals.id, a.id)).returning()
      if (a.requestedBy) await notify(tx, { orgId: req.auth.orgId, kind: 'approval', title: req.body.decision === 'approve' ? 'Waa la ansixiyay ✓ Approved' : 'Waa la diiday ✗ Rejected', body: `${a.title}${req.body.note ? ` — ${req.body.note}` : ''} (${req.auth.name})`, userIds: [a.requestedBy] })
      await logActivity(tx, { orgId: req.auth.orgId, userId: req.auth.userId, action: `${req.body.decision === 'approve' ? 'Approved' : 'Rejected'} ${a.kind}`, module: 'Approvals', target: a.title, severity: a.amount > 5000 ? 'warning' : 'info' })
      return row!
    })
    emit({ orgId: req.auth.orgId, type: 'approval.decided', data: out })
    return out
  })

  app.post('/approvals/:id/cancel', { preHandler: can(), schema: { ...A, summary: 'Requester withdraws a pending request.', params: uuidP } }, async (req) => {
    const [row] = await db.update(approvals).set({ status: 'cancelled', decidedAt: new Date() }).where(and(eq(approvals.id, req.params.id), eq(approvals.orgId, req.auth.orgId), eq(approvals.requestedBy, req.auth.userId), eq(approvals.status, 'pending'))).returning()
    if (!row) throw notFound('Pending request'); return row
  })

  /* notifications */
  app.get('/notifications', { schema: { ...N, summary: 'My notifications (newest first) + unread count.', querystring: z.object({ unread: z.coerce.boolean().optional(), limit: z.coerce.number().max(200).default(50) }) } }, async (req) => {
    const items = await db.select().from(notifications).where(and(eq(notifications.userId, req.auth.userId), req.query.unread ? isNull(notifications.readAt) : undefined)).orderBy(desc(notifications.createdAt)).limit(req.query.limit)
    const [{ n }] = (await db.select({ n: sql<number>`count(*)::int` }).from(notifications).where(and(eq(notifications.userId, req.auth.userId), isNull(notifications.readAt)))) as [{ n: number }]
    return { unread: n, items }
  })
  app.post('/notifications/:id/read', { schema: { ...N, summary: 'Mark one read.', params: uuidP } }, async (req) => {
    await db.update(notifications).set({ readAt: new Date() }).where(and(eq(notifications.id, req.params.id), eq(notifications.userId, req.auth.userId))); return { ok: true }
  })
  app.post('/notifications/read-all', { schema: { ...N, summary: 'Mark all read.' } }, async (req) => {
    await db.update(notifications).set({ readAt: new Date() }).where(and(eq(notifications.userId, req.auth.userId), isNull(notifications.readAt))); return { ok: true }
  })

  app.get('/events', { schema: { ...N, summary: 'Server-Sent Events stream: notifications, approvals, sales in real time. EventSource can pass ?access_token=.', querystring: z.object({ access_token: z.string().optional() }) } }, async (req, reply) => {
    reply.raw.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive', 'X-Accel-Buffering': 'no', 'Access-Control-Allow-Origin': req.headers.origin ?? '*' })
    const send = (type: string, data: unknown) => reply.raw.write(`event: ${type}\ndata: ${JSON.stringify(data)}\n\n`)
    send('ready', { userId: req.auth.userId })
    const onEvent = (e: BusEvent) => {
      if ((e.orgId ?? '') !== req.auth.orgId) return
      if (e.userId && e.userId !== req.auth.userId) return
      send(e.type, e.data)
    }
    bus.on('event', onEvent)
    const ping = setInterval(() => reply.raw.write(': ping\n\n'), 25_000)
    req.raw.on('close', () => { clearInterval(ping); bus.off('event', onEvent) })
    return reply
  })
}
