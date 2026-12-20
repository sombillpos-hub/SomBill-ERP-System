/** Payroll runs & payslips: draft → submit (approval) → pay (journal). */
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { z } from 'zod'
import { and, desc, eq, ne } from 'drizzle-orm'
import { db, type DbOrTx } from '../db/index.js'
import { branches, organizations, payments, payrollRuns, payslips, users } from '../db/schema.js'
import { createApproval, registerApprovalHandler } from '../lib/approvals.js'
import { conflict, forbidden, notFound } from '../lib/errors.js'
import { ACC, METHOD_ACCOUNT, postJournal, type PayMethod } from '../lib/ledger.js'
import { notify } from '../lib/notify.js'
import { nextNumber } from '../lib/seq.js'
import { round2, today } from '../lib/util.js'
import { can } from '../plugins/auth.js'

const uuidP = z.object({ id: z.string().uuid() })
const ALLOWANCE: Record<string, number> = { owner: 0, manager: 120, accountant: 80, cashier: 40, inventory: 40, sales: 40 }

export const payrollRoutes: FastifyPluginAsyncZod = async (app) => {
  app.addHook('onRequest', app.authenticate)
  const T = { tags: ['Payroll'] }

  app.get('/payroll/runs', { preHandler: can('payroll'), schema: { ...T, summary: 'Payroll runs.' } }, async (req) => db.select().from(payrollRuns).where(eq(payrollRuns.orgId, req.auth.orgId)).orderBy(desc(payrollRuns.period)))
  app.get('/payroll/runs/:id', { preHandler: can('payroll'), schema: { ...T, summary: 'Run with payslips.', params: uuidP } }, async (req) => {
    const run = await db.query.payrollRuns.findFirst({ where: and(eq(payrollRuns.id, req.params.id), eq(payrollRuns.orgId, req.auth.orgId)) })
    if (!run) throw notFound('Payroll run')
    const slips = await db.select({ s: payslips, name: users.name, code: users.code, role: users.role, branch: branches.name }).from(payslips).innerJoin(users, eq(users.id, payslips.userId)).leftJoin(branches, eq(branches.id, users.branchId)).where(eq(payslips.runId, run.id)).orderBy(users.code)
    return { ...run, payslips: slips.map((x) => ({ ...x.s, name: x.name, code: x.code, role: x.role, branch: x.branch })) }
  })

  app.post('/payroll/runs', { preHandler: can('payroll'), schema: { ...T, summary: 'Create draft run for a month from active staff salaries (+ per-employee overtime, bonus, advances, absences).', body: z.object({
    period: z.string().regex(/^\d{4}-\d{2}$/),
    adjustments: z.array(z.object({ userId: z.string().uuid(), overtime: z.number().min(0).optional(), bonus: z.number().min(0).optional(), advance: z.number().min(0).optional(), absentDays: z.number().int().min(0).optional(), method: z.enum(['bank', 'evc', 'zaad', 'edahab', 'cash']).optional() })).default([]),
  }) } }, async (req, reply) =>
    db.transaction(async (tx) => {
      const exists = await tx.query.payrollRuns.findFirst({ where: and(eq(payrollRuns.orgId, req.auth.orgId), eq(payrollRuns.period, req.body.period)) })
      if (exists) throw conflict('run_exists', `A run for ${req.body.period} already exists (${exists.number})`)
      const staff = await tx.select().from(users).where(and(eq(users.orgId, req.auth.orgId), ne(users.status, 'disabled'), ne(users.role, 'owner')))
      const slips = staff.filter((u) => u.salary > 0).map((u) => {
        const adj: { overtime?: number; bonus?: number; advance?: number; absentDays?: number; method?: string } = req.body.adjustments.find((a) => a.userId === u.id) ?? {}
        const allowance = ALLOWANCE[u.role] ?? 0; const overtime = adj.overtime ?? 0; const bonus = adj.bonus ?? 0; const advance = adj.advance ?? 0; const absentDays = adj.absentDays ?? 0
        const deduction = round2((u.salary / 26) * absentDays)
        const method = (adj.method ?? (['manager', 'accountant'].includes(u.role) ? 'bank' : 'evc')) as PayMethod
        return { userId: u.id, base: u.salary, allowance, overtime, bonus, advance, absentDays, deduction, net: round2(u.salary + allowance + overtime + bonus - advance - deduction), method }
      })
      const gross = round2(slips.reduce((a, s) => a + s.base + s.allowance + s.overtime + s.bonus, 0))
      const deductions = round2(slips.reduce((a, s) => a + s.advance + s.deduction, 0))
      const number = await nextNumber(tx, req.auth.orgId, 'payroll')
      const [run] = await tx.insert(payrollRuns).values({ orgId: req.auth.orgId, number, period: req.body.period, gross, deductions, net: round2(gross - deductions), createdBy: req.auth.userId }).returning()
      if (slips.length) await tx.insert(payslips).values(slips.map((s) => ({ ...s, runId: run!.id })))
      reply.code(201)
      return run
    }))

  app.patch('/payroll/payslips/:id', { preHandler: can('payroll'), schema: { ...T, summary: 'Edit one payslip while the run is a draft.', params: uuidP, body: z.object({ overtime: z.number().min(0).optional(), bonus: z.number().min(0).optional(), advance: z.number().min(0).optional(), absentDays: z.number().int().min(0).optional(), method: z.enum(['bank', 'evc', 'zaad', 'edahab', 'cash']).optional() }) } }, async (req) =>
    db.transaction(async (tx) => {
      const s = await tx.query.payslips.findFirst({ where: eq(payslips.id, req.params.id) })
      if (!s) throw notFound('Payslip')
      const run = await tx.query.payrollRuns.findFirst({ where: and(eq(payrollRuns.id, s.runId), eq(payrollRuns.orgId, req.auth.orgId)) })
      if (!run) throw notFound('Payslip')
      if (run.status !== 'draft') throw conflict('locked', 'Run is no longer a draft')
      const n = { ...s, ...req.body }
      n.deduction = round2((n.base / 26) * n.absentDays)
      n.net = round2(n.base + n.allowance + n.overtime + n.bonus - n.advance - n.deduction)
      const [row] = await tx.update(payslips).set({ overtime: n.overtime, bonus: n.bonus, advance: n.advance, absentDays: n.absentDays, deduction: n.deduction, net: n.net, method: n.method }).where(eq(payslips.id, s.id)).returning()
      await recalc(tx, run.id)
      return row
    }))

  app.post('/payroll/runs/:id/submit', { preHandler: can('payroll'), schema: { ...T, summary: 'Submit run for owner/manager approval.', params: uuidP } }, async (req) => {
    const run = await db.query.payrollRuns.findFirst({ where: and(eq(payrollRuns.id, req.params.id), eq(payrollRuns.orgId, req.auth.orgId)) })
    if (!run) throw notFound('Payroll run')
    if (run.status !== 'draft') throw conflict('bad_status', `Run is ${run.status}`)
    if (['owner', 'manager'].includes(req.auth.role)) {
      const [row] = await db.update(payrollRuns).set({ status: 'approved', approvedBy: req.auth.userId }).where(eq(payrollRuns.id, run.id)).returning(); return row
    }
    await db.update(payrollRuns).set({ status: 'pending_approval' }).where(eq(payrollRuns.id, run.id))
    return createApproval(db, { orgId: req.auth.orgId, kind: 'payroll', title: `Payroll ${run.period}`, detail: `${run.number} · net $${run.net.toLocaleString('en-US')}`, amount: run.net, entityType: 'payroll', entityId: run.id, requestedBy: req.auth.userId })
  })

  app.post('/payroll/runs/:id/pay', { preHandler: can('payroll'), schema: { ...T, summary: 'Pay an approved run: posts salaries, clears advances, pays out by bank / EVC / Zaad / cash, notifies staff.', params: uuidP } }, async (req) =>
    db.transaction(async (tx) => {
      const run = await tx.query.payrollRuns.findFirst({ where: and(eq(payrollRuns.id, req.params.id), eq(payrollRuns.orgId, req.auth.orgId)) })
      if (!run) throw notFound('Payroll run')
      if (run.status !== 'approved') throw conflict('bad_status', `Run must be approved (is ${run.status})`)
      const slips = await tx.select().from(payslips).where(eq(payslips.runId, run.id))
      const expense = round2(slips.reduce((a, s) => a + s.base + s.allowance + s.overtime + s.bonus - s.deduction, 0))
      const advances = round2(slips.reduce((a, s) => a + s.advance, 0))
      const byMethod = new Map<string, number>()
      for (const s of slips) byMethod.set(METHOD_ACCOUNT[s.method as PayMethod], round2((byMethod.get(METHOD_ACCOUNT[s.method as PayMethod]) ?? 0) + s.net))
      const j = await postJournal(tx, req.auth, { memo: `Payroll run ${run.period}`, ref: run.number, source: 'payroll', lines: [{ account: ACC.salaries, debit: expense }, ...(advances ? [{ account: ACC.staffAdvances, credit: advances }] : []), ...[...byMethod].map(([account, credit]) => ({ account, credit }))] })
      const pn = await nextNumber(tx, req.auth.orgId, 'payment')
      await tx.insert(payments).values({ orgId: req.auth.orgId, number: pn, direction: 'out', kind: 'payroll', method: 'bank', amount: run.net, party: `Payroll · ${run.period}`, ref: run.number, createdBy: req.auth.userId })
      const [row] = await tx.update(payrollRuns).set({ status: 'paid', paidOn: today(), journalId: j.id }).where(eq(payrollRuns.id, run.id)).returning()
      for (const s of slips) await notify(tx, { orgId: req.auth.orgId, kind: 'payment', title: 'Mushaarkaaga waa la bixiyay', body: `${run.period}: $${s.net} via ${s.method.toUpperCase()}`, userIds: [s.userId] })
      return row
    }))

  app.get('/payroll/payslips/:id', { schema: { ...T, summary: 'Printable payslip (staff may read their own).', params: uuidP } }, async (req) => {
    const s = await db.query.payslips.findFirst({ where: eq(payslips.id, req.params.id) })
    if (!s) throw notFound('Payslip')
    if (s.userId !== req.auth.userId && !(req.auth.role === 'owner' || req.auth.perms.includes('payroll'))) throw forbidden()
    const run = await db.query.payrollRuns.findFirst({ where: and(eq(payrollRuns.id, s.runId), eq(payrollRuns.orgId, req.auth.orgId)) })
    if (!run) throw notFound('Payslip')
    const u = await db.query.users.findFirst({ where: eq(users.id, s.userId), columns: { name: true, code: true, role: true, title: true, phone: true } })
    const org = await db.query.organizations.findFirst({ where: eq(organizations.id, req.auth.orgId), columns: { name: true, legalName: true, phone: true } })
    return { ...s, employee: u, period: run.period, runNumber: run.number, status: run.status, paidOn: run.paidOn, business: org }
  })
}

async function recalc(tx: DbOrTx, runId: string) {
  const slips = await tx.select().from(payslips).where(eq(payslips.runId, runId))
  const gross = round2(slips.reduce((a, s) => a + s.base + s.allowance + s.overtime + s.bonus, 0)); const deductions = round2(slips.reduce((a, s) => a + s.advance + s.deduction, 0))
  await tx.update(payrollRuns).set({ gross, deductions, net: round2(gross - deductions) }).where(eq(payrollRuns.id, runId))
}

registerApprovalHandler('payroll', {
  async onApprove(tx, a, d) { await tx.update(payrollRuns).set({ status: 'approved', approvedBy: d.userId }).where(and(eq(payrollRuns.id, a.entityId!), eq(payrollRuns.orgId, d.orgId))) },
  async onReject(tx, a) { await tx.update(payrollRuns).set({ status: 'draft' }).where(eq(payrollRuns.id, a.entityId!)) },
})
