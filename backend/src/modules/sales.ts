/** POS (shifts, checkout, receipts, returns/exchanges), customers & debt collection, quotations, wholesale orders, pipeline. */
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { z } from 'zod'
import { and, asc, desc, eq, gte, ilike, inArray, lte, or, sql } from 'drizzle-orm'
import { db, type DbOrTx } from '../db/index.js'
import { branches, customers, deals, invoices, organizations, payments, quotations, returns, saleLines, salePayments, sales, shifts, stockLevels, users, variants, whatsappMessages } from '../db/schema.js'
import { createApproval, registerApprovalHandler } from '../lib/approvals.js'
import { badRequest, conflict, forbidden, notFound } from '../lib/errors.js'
import { ACC, inventoryAccount, METHOD_ACCOUNT, postJournal, type PayMethod } from '../lib/ledger.js'
import { sendWhatsApp } from '../lib/messaging.js'
import { logActivity, notify } from '../lib/notify.js'
import { nextNumber } from '../lib/seq.js'
import { moveStock } from '../lib/stock.js'
import { addDays, paginate, round2, today } from '../lib/util.js'
import { branchScope, can, limitOf } from '../plugins/auth.js'
import { verifyOverride } from './auth.js'
import { createSale, type SaleInput } from './sales-core.js'

const uuidP = z.object({ id: z.string().uuid() })
const page = { page: z.coerce.number().optional(), pageSize: z.coerce.number().optional() }
const payMethod = z.enum(['cash', 'evc', 'zaad', 'edahab', 'sahal', 'bank', 'card', 'credit'])
const saleLine = z.object({ variantId: z.string().uuid(), qty: z.number().int().positive(), unitPrice: z.number().min(0).optional(), discount: z.number().min(0).optional() })
const tender = z.object({ method: payMethod, amount: z.number().positive(), tendered: z.number().positive().optional(), phone: z.string().optional(), ref: z.string().optional() })

async function saleDetail(orgId: string, id: string) {
  const s = await db.query.sales.findFirst({ where: and(eq(sales.id, id), eq(sales.orgId, orgId)) })
  if (!s) throw notFound('Sale')
  const [lines, pays, br, org] = await Promise.all([
    db.select().from(saleLines).where(eq(saleLines.saleId, s.id)),
    db.select().from(salePayments).where(eq(salePayments.saleId, s.id)),
    db.query.branches.findFirst({ where: eq(branches.id, s.branchId) }),
    db.query.organizations.findFirst({ where: eq(organizations.id, orgId) }),
  ])
  const cust = s.customerId ? await db.query.customers.findFirst({ where: eq(customers.id, s.customerId) }) : null
  const cashier = s.userId ? await db.query.users.findFirst({ where: eq(users.id, s.userId), columns: { id: true, name: true, code: true } }) : null
  return { ...s, lines, payments: pays, branch: br, customer: cust, cashier, business: { name: org!.name, phone: org!.phone, currency: org!.baseCurrency, secondCurrency: org!.secondCurrency, fxRate: org!.fxRate, receipt: org!.settings.receipt ?? null } }
}

export const salesRoutes: FastifyPluginAsyncZod = async (app) => {
  app.addHook('onRequest', app.authenticate)
  const P = { tags: ['POS'] }; const S = { tags: ['Sales'] }; const C = { tags: ['Customers'] }

  /* ───────── shifts / cash drawer ───────── */
  app.get('/pos/shifts/current', { preHandler: can('pos'), schema: { ...P, summary: 'My open shift with live expected cash.' } }, async (req) => {
    const s = await db.query.shifts.findFirst({ where: and(eq(shifts.userId, req.auth.userId), eq(shifts.status, 'open')) })
    return s ? { ...s, expectedCash: round2(s.openingFloat + s.cashSales - s.cashRefunds - s.payouts) } : null
  })
  app.post('/pos/shifts/open', { preHandler: can('pos'), schema: { ...P, summary: 'Open shift with opening float.', body: z.object({ openingFloat: z.number().min(0), terminal: z.string().optional(), branchId: z.string().uuid().optional() }) } }, async (req, reply) => {
    const branchId = branchScope(req, req.body.branchId)
    if (!branchId) throw badRequest('branch_required', 'branchId required')
    const open = await db.query.shifts.findFirst({ where: and(eq(shifts.userId, req.auth.userId), eq(shifts.status, 'open')) })
    if (open) throw conflict('shift_open', `Shift ${open.number} is already open`)
    const number = await nextNumber(db, req.auth.orgId, 'shift')
    const [row] = await db.insert(shifts).values({ orgId: req.auth.orgId, number, branchId, userId: req.auth.userId, terminal: req.body.terminal, openingFloat: req.body.openingFloat }).returning()
    await logActivity(db, { orgId: req.auth.orgId, userId: req.auth.userId, action: 'Opened shift', module: 'POS', target: number })
    reply.code(201); return row
  })
  app.post('/pos/shifts/:id/payout', { preHandler: can('pos'), schema: { ...P, summary: 'Cash paid out of the drawer (petty expense).', params: uuidP, body: z.object({ amount: z.number().positive(), reason: z.string() }) } }, async (req) => {
    const [row] = await db.update(shifts).set({ payouts: sql`${shifts.payouts} + ${req.body.amount}` }).where(and(eq(shifts.id, req.params.id), eq(shifts.userId, req.auth.userId), eq(shifts.status, 'open'))).returning()
    if (!row) throw notFound('Open shift')
    await postJournal(db, req.auth, { memo: `Drawer payout — ${req.body.reason}`, ref: row.number, source: 'pos', branchId: row.branchId, lines: [{ account: '6100', debit: req.body.amount }, { account: ACC.cash, credit: req.body.amount }] })
    return row
  })
  app.post('/pos/shifts/:id/close', { preHandler: can('pos'), schema: { ...P, summary: 'Close shift with blind cash count + mobile money confirmation → goes to accountant for reconciliation.', params: uuidP, body: z.object({ countedCash: z.number().min(0), denominations: z.record(z.string(), z.number().int().min(0)).optional(), mobileConfirmed: z.number().min(0).optional(), note: z.string().optional() }) } }, async (req) => {
    const s = await db.query.shifts.findFirst({ where: and(eq(shifts.id, req.params.id), eq(shifts.orgId, req.auth.orgId), eq(shifts.status, 'open')) })
    if (!s) throw notFound('Open shift')
    if (s.userId !== req.auth.userId && !['owner', 'manager'].includes(req.auth.role)) throw forbidden('Only the cashier or a manager can close this shift')
    const expected = round2(s.openingFloat + s.cashSales - s.cashRefunds - s.payouts)
    const mobileConfirmed = req.body.mobileConfirmed ?? s.mobileExpected
    const variance = round2(req.body.countedCash - expected + (mobileConfirmed - s.mobileExpected))
    const [row] = await db.update(shifts).set({ closedAt: new Date(), countedCash: req.body.countedCash, denominations: req.body.denominations, mobileConfirmed, variance, note: req.body.note, status: 'pending' }).where(eq(shifts.id, s.id)).returning()
    await notify(db, { orgId: req.auth.orgId, kind: 'sale', title: 'Shift closed', body: `${req.auth.name} closed ${s.number} · variance $${variance.toFixed(2)}${variance === 0 ? ' ✓' : ''}`, roles: ['accountant', 'manager'], branchId: s.branchId })
    return { ...row, expectedCash: expected }
  })
  app.get('/pos/shifts', { preHandler: can('pos', 'accounting'), schema: { ...P, summary: 'Shifts (cashier: own; accountant/manager: all) for reconciliation.', querystring: z.object({ status: z.string().optional(), branchId: z.string().uuid().optional(), ...page }) } }, async (req) => {
    const { limit, offset, ...pg } = paginate(req.query)
    const own = !['owner', 'manager', 'accountant'].includes(req.auth.role)
    const items = await db.select({ s: shifts, cashier: users.name, branch: branches.name }).from(shifts).innerJoin(users, eq(users.id, shifts.userId)).innerJoin(branches, eq(branches.id, shifts.branchId))
      .where(and(eq(shifts.orgId, req.auth.orgId), own ? eq(shifts.userId, req.auth.userId) : undefined, req.query.status ? eq(shifts.status, req.query.status) : undefined, req.query.branchId ? eq(shifts.branchId, req.query.branchId) : undefined))
      .orderBy(desc(shifts.openedAt)).limit(limit).offset(offset)
    return { ...pg, items: items.map((i) => ({ ...i.s, cashier: i.cashier, branch: i.branch, expectedCash: round2(i.s.openingFloat + i.s.cashSales - i.s.cashRefunds - i.s.payouts) })) }
  })
  app.post('/pos/shifts/:id/review', { preHandler: can('accounting'), schema: { ...P, summary: 'Accountant approves or flags a closed shift; approving posts the over/short to the ledger.', params: uuidP, body: z.object({ status: z.enum(['approved', 'flagged']), note: z.string().optional() }) } }, async (req) =>
    db.transaction(async (tx) => {
      const s = await tx.query.shifts.findFirst({ where: and(eq(shifts.id, req.params.id), eq(shifts.orgId, req.auth.orgId)) })
      if (!s || !['pending', 'flagged'].includes(s.status)) throw notFound('Shift awaiting review')
      const [row] = await tx.update(shifts).set({ status: req.body.status, note: req.body.note ?? s.note, reviewedBy: req.auth.userId }).where(eq(shifts.id, s.id)).returning()
      const v = s.variance ?? 0
      if (req.body.status === 'approved' && v !== 0) {
        await postJournal(tx, req.auth, { memo: `Cash ${v < 0 ? 'short' : 'over'} — shift ${s.number}`, ref: s.number, source: 'pos', branchId: s.branchId, lines: v < 0 ? [{ account: '6100', debit: -v }, { account: ACC.cash, credit: -v }] : [{ account: ACC.cash, debit: v }, { account: ACC.otherIncome, credit: v }] })
      }
      if (req.body.status === 'flagged') await notify(tx, { orgId: req.auth.orgId, kind: 'system', title: 'Shift flagged', body: `${s.number}: ${req.body.note ?? 'please recount'}`, userIds: [s.userId], roles: ['manager'], branchId: s.branchId })
      return row
    }))

  /* ───────── checkout ───────── */
  app.post('/pos/sales', { preHandler: can('pos'), schema: { ...P, summary: 'Checkout: split tenders (cash / EVC / Zaad / eDahab / Sahal / bank / credit), stock deduction, ledger posting, shift totals. Idempotent via clientRef (offline POS).', body: z.object({
    branchId: z.string().uuid().optional(), customerId: z.string().uuid().nullable().optional(), type: z.enum(['retail', 'wholesale']).default('retail'),
    lines: z.array(saleLine).min(1), discount: z.number().min(0).optional(), payments: z.array(tender).default([]), note: z.string().optional(), clientRef: z.string().max(64).optional(),
    overrideToken: z.string().optional().describe('from POST /auth/override when discount/credit is above your limit'),
  }) } }, async (req, reply) => {
    const branchId = branchScope(req, req.body.branchId)
    if (!branchId) throw badRequest('branch_required', 'branchId required')
    const overrideBy = verifyOverride(app, req.body.overrideToken, req.auth.orgId)
    const out = await db.transaction((tx) => createSale(tx, { ...req.auth, overrideBy }, { ...req.body, branchId } as SaleInput))
    reply.code(out.duplicate ? 200 : 201)
    return { ...(await saleDetail(req.auth.orgId, out.sale.id)), change: 'change' in out ? out.change : 0, duplicate: out.duplicate, overrideBy }
  })

  app.get('/sales', { preHandler: can('pos', 'reports', 'accounting', 'quotes'), schema: { ...S, summary: 'Sales history (cashier/sales rep: own; managers: all).', querystring: z.object({ q: z.string().optional(), status: z.string().optional(), type: z.enum(['retail', 'wholesale']).optional(), branchId: z.string().uuid().optional(), customerId: z.string().uuid().optional(), from: z.string().optional(), to: z.string().optional(), ...page }) } }, async (req) => {
    const { limit, offset, ...pg } = paginate(req.query)
    const own = ['cashier', 'sales'].includes(req.auth.role)
    const q = req.query
    const where = and(eq(sales.orgId, req.auth.orgId), own ? eq(sales.userId, req.auth.userId) : undefined, q.status ? eq(sales.status, q.status) : undefined, q.type ? eq(sales.type, q.type) : undefined,
      q.branchId ? eq(sales.branchId, q.branchId) : undefined, q.customerId ? eq(sales.customerId, q.customerId) : undefined, q.from ? gte(sales.createdAt, new Date(q.from)) : undefined, q.to ? lte(sales.createdAt, new Date(q.to + 'T23:59:59')) : undefined,
      q.q ? or(ilike(sales.number, `%${q.q}%`), ilike(customers.name, `%${q.q}%`)) : undefined)
    const [{ total, amount }] = (await db.select({ total: sql<number>`count(*)::int`, amount: sql<number>`coalesce(sum(${sales.total}),0)::float` }).from(sales).leftJoin(customers, eq(customers.id, sales.customerId)).where(where)) as [{ total: number; amount: number }]
    const items = await db.select({ s: sales, customer: customers.name, branch: branches.name, cashier: users.name, items: sql<number>`(select coalesce(sum(qty),0)::int from sale_lines where sale_id = ${sales.id})`, methods: sql<string[]>`(select array_agg(distinct method) from sale_payments where sale_id = ${sales.id})` })
      .from(sales).leftJoin(customers, eq(customers.id, sales.customerId)).innerJoin(branches, eq(branches.id, sales.branchId)).leftJoin(users, eq(users.id, sales.userId))
      .where(where).orderBy(desc(sales.createdAt)).limit(limit).offset(offset)
    return { ...pg, total, amount, items: items.map((i) => ({ ...i.s, cost: undefined, customer: i.customer ?? 'Walk-in customer', branch: i.branch, cashier: i.cashier, items: i.items, methods: i.methods ?? ['credit'] })) }
  })
  app.get('/sales/:id', { preHandler: can('pos', 'reports', 'accounting', 'quotes'), schema: { ...S, summary: 'Sale / receipt detail (lines, tenders, business header for printing).', params: uuidP } }, async (req) => saleDetail(req.auth.orgId, req.params.id))

  app.post('/sales/:id/whatsapp', { preHandler: can('pos', 'whatsapp'), schema: { ...S, summary: 'Send the digital receipt by WhatsApp.', params: uuidP, body: z.object({ phone: z.string().optional() }) } }, async (req) => {
    const s = await saleDetail(req.auth.orgId, req.params.id)
    const phone = req.body.phone ?? s.customer?.phone
    if (!phone) throw badRequest('phone_required', 'No phone number for this customer')
    const body = `Mahadsanid ${s.customer?.name ?? ''}! Rasiidkaaga ${s.number} waa $${s.total}. ${s.business.name} — Trusted by SomBill.`
    const r = await sendWhatsApp(phone, body)
    const [msg] = await db.insert(whatsappMessages).values({ orgId: req.auth.orgId, toName: s.customer?.name ?? 'Customer', phone, template: 'receipt', body, status: r.ok ? 'sent' : 'failed', ref: s.number, providerId: r.providerId, createdBy: req.auth.userId }).returning()
    return msg
  })

  /* ───────── returns & exchanges ───────── */
  app.get('/pos/returns', { preHandler: can('pos', 'returns'), schema: { ...P, summary: 'Return / exchange requests.', querystring: z.object({ status: z.string().optional() }) } }, async (req) =>
    db.select({ r: returns, sale: sales.number, by: users.name }).from(returns).innerJoin(sales, eq(sales.id, returns.saleId)).leftJoin(users, eq(users.id, returns.requestedBy))
      .where(and(eq(returns.orgId, req.auth.orgId), req.query.status ? eq(returns.status, req.query.status) : undefined, req.auth.role === 'cashier' ? eq(returns.requestedBy, req.auth.userId) : undefined))
      .orderBy(desc(returns.createdAt)).then((rs) => rs.map((x) => ({ ...x.r, sale: x.sale, requestedByName: x.by }))))

  app.post('/pos/returns', { preHandler: can('pos', 'returns'), schema: { ...P, summary: 'Return or 1-click size exchange. Staff without "returns" permission create an approval for the manager.', body: z.object({
    saleId: z.string().uuid(), kind: z.enum(['return', 'exchange']).default('return'), reason: z.string(), refundMethod: payMethod.optional(),
    lines: z.array(z.object({ saleLineId: z.string().uuid(), qty: z.number().int().positive(), exchangeVariantId: z.string().uuid().optional() })).min(1),
  }) } }, async (req, reply) => {
    const b = req.body
    const out = await db.transaction(async (tx) => {
      const s = await tx.query.sales.findFirst({ where: and(eq(sales.id, b.saleId), eq(sales.orgId, req.auth.orgId)) })
      if (!s) throw notFound('Sale')
      const sl = await tx.select().from(saleLines).where(eq(saleLines.saleId, s.id))
      let refund = 0
      for (const l of b.lines) {
        const line = sl.find((x) => x.id === l.saleLineId)
        if (!line) throw badRequest('line_missing', 'Line not on this sale')
        if (l.qty > line.qty - line.returnedQty) throw badRequest('qty_exceeds', `Only ${line.qty - line.returnedQty} left to return on ${line.description}`)
        if (b.kind === 'exchange' && !l.exchangeVariantId) throw badRequest('exchange_variant', 'exchangeVariantId required for exchanges')
        refund += (line.lineTotal / line.qty) * l.qty
      }
      refund = b.kind === 'exchange' ? 0 : round2(refund)
      const number = await nextNumber(tx, req.auth.orgId, 'return')
      const canApprove = req.auth.role === 'owner' || req.auth.perms.includes('returns')
      const [r] = await tx.insert(returns).values({ orgId: req.auth.orgId, number, saleId: s.id, kind: b.kind, reason: b.reason, lines: b.lines, refundAmount: refund, refundMethod: b.refundMethod ?? 'cash', requestedBy: req.auth.userId, status: 'pending' }).returning()
      if (canApprove) { await applyReturn(tx, req.auth.orgId, req.auth.userId, r!.id); return { ...r!, status: 'completed' } }
      await tx.update(sales).set({ status: 'return_pending' }).where(eq(sales.id, s.id))
      const first = sl.find((x) => x.id === b.lines[0]!.saleLineId)!
      const a = await createApproval(tx, { orgId: req.auth.orgId, kind: 'return', title: `${b.kind === 'exchange' ? 'Size exchange' : 'Return'} · ${first.description}`, detail: `${s.number} · ${b.reason}`, amount: refund, entityType: 'return', entityId: r!.id, branchId: s.branchId, requestedBy: req.auth.userId, urgent: true })
      return { ...r!, approvalId: a.id }
    })
    reply.code(out.status === 'completed' ? 201 : 202); return out
  })

  /* ───────── customers ───────── */
  app.get('/customers', { preHandler: can('customers', 'pos', 'accounting', 'quotes'), schema: { ...C, summary: 'Customers (retail & wholesale) with balances.', querystring: z.object({ q: z.string().optional(), type: z.enum(['retail', 'wholesale']).optional(), withBalance: z.coerce.boolean().optional(), mine: z.coerce.boolean().optional(), ...page }) } }, async (req) => {
    const { limit, offset, ...pg } = paginate(req.query)
    const q = req.query
    const items = await db.select({ c: customers, totalSpent: sql<number>`(select coalesce(sum(total),0)::float from sales where customer_id = ${customers.id} and status <> 'void')`, orders: sql<number>`(select count(*)::int from sales where customer_id = ${customers.id})`, lastVisit: sql<string | null>`(select max(created_at) from sales where customer_id = ${customers.id})`, overdueDays: sql<number>`coalesce((select max(current_date - due_on) from invoices where customer_id = ${customers.id} and kind = 'ar' and paid < amount and due_on < current_date),0)::int` })
      .from(customers).where(and(eq(customers.orgId, req.auth.orgId), q.type ? eq(customers.type, q.type) : undefined, q.withBalance ? sql`${customers.balance} > 0` : undefined, q.mine ? eq(customers.ownerId, req.auth.userId) : undefined,
        q.q ? or(ilike(customers.name, `%${q.q}%`), ilike(customers.phone, `%${q.q}%`), ilike(customers.code, `%${q.q}%`)) : undefined))
      .orderBy(asc(customers.code)).limit(limit).offset(offset)
    return { ...pg, items: items.map(({ c, ...r }) => ({ ...c, ...r })) }
  })
  app.get('/customers/:id', { preHandler: can('customers', 'pos', 'accounting', 'quotes'), schema: { ...C, summary: 'Customer 360: purchases, open invoices, payments.', params: uuidP } }, async (req) => {
    const c = await db.query.customers.findFirst({ where: and(eq(customers.id, req.params.id), eq(customers.orgId, req.auth.orgId)) })
    if (!c) throw notFound('Customer')
    const [history, open, pays] = await Promise.all([
      db.select().from(sales).where(eq(sales.customerId, c.id)).orderBy(desc(sales.createdAt)).limit(50),
      db.select().from(invoices).where(and(eq(invoices.customerId, c.id), sql`${invoices.paid} < ${invoices.amount}`)).orderBy(asc(invoices.dueOn)),
      db.select().from(payments).where(eq(payments.customerId, c.id)).orderBy(desc(payments.createdAt)).limit(50),
    ])
    return { ...c, sales: history.map((s) => ({ ...s, cost: undefined })), openInvoices: open, payments: pays }
  })
  const custBody = z.object({ name: z.string().min(2), phone: z.string().optional(), email: z.string().email().optional(), type: z.enum(['retail', 'wholesale']).default('retail'), city: z.string().optional(), tier: z.enum(['gold', 'silver', 'bronze']).optional(), creditLimit: z.number().min(0).default(0), stage: z.string().optional(), notes: z.string().optional() })
  app.post('/customers', { preHandler: can('customers', 'pos', 'quotes'), schema: { ...C, summary: 'Register customer (quick add at POS).', body: custBody } }, async (req, reply) => {
    const b = req.body
    if (b.creditLimit > limitOf(req, 'credit') && req.auth.role !== 'owner') throw forbidden(`Credit limit above your authority ($${limitOf(req, 'credit')}). Create the customer, then request a credit increase.`)
    const code = await nextNumber(db, req.auth.orgId, 'customer')
    const [row] = await db.insert(customers).values({ ...b, orgId: req.auth.orgId, code, ownerId: req.auth.role === 'sales' ? req.auth.userId : null }).returning()
    reply.code(201); return row
  })
  app.patch('/customers/:id', { preHandler: can('customers', 'quotes'), schema: { ...C, summary: 'Update customer. Credit limit raises above your authority become an approval.', params: uuidP, body: custBody.partial() } }, async (req) => {
    const c = await db.query.customers.findFirst({ where: and(eq(customers.id, req.params.id), eq(customers.orgId, req.auth.orgId)) })
    if (!c) throw notFound('Customer')
    const { creditLimit, ...rest } = req.body
    const needs = creditLimit !== undefined && creditLimit > c.creditLimit && creditLimit > limitOf(req, 'credit')
    const [row] = await db.update(customers).set({ ...rest, ...(creditLimit !== undefined && !needs ? { creditLimit } : {}) }).where(eq(customers.id, c.id)).returning()
    if (needs) {
      const a = await createApproval(db, { orgId: req.auth.orgId, kind: 'credit', title: `Raise credit limit to $${creditLimit.toLocaleString('en-US')}`, detail: `${c.name} · current balance $${c.balance.toLocaleString('en-US')}`, amount: creditLimit, entityType: 'customer', entityId: c.id, payload: { creditLimit }, requestedBy: req.auth.userId, urgent: c.balance > c.creditLimit * 0.8 })
      return { ...row, pendingApproval: a.id }
    }
    return row
  })
  app.post('/customers/:id/payments', { preHandler: can('customers', 'pos', 'accounting', 'quotes'), schema: { ...C, summary: 'Debt collection: receive payment, allocate to oldest invoices, post to ledger.', params: uuidP, body: z.object({ amount: z.number().positive(), method: payMethod.exclude(['credit']), phone: z.string().optional(), ref: z.string().optional() }) } }, async (req) =>
    db.transaction(async (tx) => {
      const c = await tx.query.customers.findFirst({ where: and(eq(customers.id, req.params.id), eq(customers.orgId, req.auth.orgId)) })
      if (!c) throw notFound('Customer')
      let left = req.body.amount
      const open = await tx.select().from(invoices).where(and(eq(invoices.customerId, c.id), eq(invoices.kind, 'ar'), sql`${invoices.paid} < ${invoices.amount}`)).orderBy(asc(invoices.dueOn))
      const allocated: { invoice: string; amount: number }[] = []
      for (const inv of open) {
        if (left <= 0) break
        const take = Math.min(left, round2(inv.amount - inv.paid))
        await tx.update(invoices).set({ paid: round2(inv.paid + take), status: round2(inv.paid + take) >= inv.amount ? 'paid' : 'partial' }).where(eq(invoices.id, inv.id))
        // settle the originating sale too
        if (inv.ref) await tx.update(sales).set({ paid: sql`${sales.paid} + ${take}`, status: sql`case when ${sales.paid} + ${take} >= ${sales.total} then 'completed' else ${sales.status} end` }).where(and(eq(sales.orgId, req.auth.orgId), eq(sales.number, inv.ref)))
        allocated.push({ invoice: inv.number, amount: take }); left = round2(left - take)
      }
      await tx.update(customers).set({ balance: sql`${customers.balance} - ${req.body.amount}` }).where(eq(customers.id, c.id))
      const number = await nextNumber(tx, req.auth.orgId, 'payment')
      const [pay] = await tx.insert(payments).values({ orgId: req.auth.orgId, number, direction: 'in', kind: 'debt', method: req.body.method, amount: req.body.amount, party: c.name, customerId: c.id, ref: req.body.ref, phone: req.body.phone, createdBy: req.auth.userId }).returning()
      await postJournal(tx, req.auth, { memo: `Debt collection — ${c.name}`, ref: number, source: 'sales', lines: [{ account: METHOD_ACCOUNT[req.body.method as PayMethod], debit: req.body.amount }, { account: ACC.ar, credit: req.body.amount }] })
      await notify(tx, { orgId: req.auth.orgId, kind: 'payment', title: 'Debt payment received', body: `${c.name} paid $${req.body.amount.toLocaleString('en-US')} via ${req.body.method.toUpperCase()}`, roles: ['owner', 'manager', 'accountant'], excludeUserId: req.auth.userId })
      return { payment: pay, allocated, unallocated: left, balance: round2(c.balance - req.body.amount) }
    }))

  /* ───────── quotations ───────── */
  const docLine = z.object({ productId: z.string().uuid(), variantId: z.string().uuid().optional(), name: z.string(), qty: z.number().int().positive(), unitPrice: z.number().min(0), note: z.string().optional() })
  app.get('/quotations', { preHandler: can('quotes', 'reports'), schema: { ...S, summary: 'Wholesale quotations / proformas.', querystring: z.object({ status: z.string().optional(), customerId: z.string().uuid().optional() }) } }, async (req) =>
    db.select({ q: quotations, customer: customers.name, rep: users.name }).from(quotations).innerJoin(customers, eq(customers.id, quotations.customerId)).leftJoin(users, eq(users.id, quotations.userId))
      .where(and(eq(quotations.orgId, req.auth.orgId), req.auth.role === 'sales' ? eq(quotations.userId, req.auth.userId) : undefined, req.query.status ? eq(quotations.status, req.query.status) : undefined, req.query.customerId ? eq(quotations.customerId, req.query.customerId) : undefined))
      .orderBy(desc(quotations.createdAt)).then((r) => r.map((x) => ({ ...x.q, customer: x.customer, salesPerson: x.rep }))))
  app.get('/quotations/:id', { preHandler: can('quotes', 'reports'), schema: { ...S, summary: 'Quotation (proforma) detail.', params: uuidP } }, async (req) => {
    const q = await db.query.quotations.findFirst({ where: and(eq(quotations.id, req.params.id), eq(quotations.orgId, req.auth.orgId)) })
    if (!q) throw notFound('Quotation')
    const [c, org] = await Promise.all([db.query.customers.findFirst({ where: eq(customers.id, q.customerId) }), db.query.organizations.findFirst({ where: eq(organizations.id, req.auth.orgId) })])
    return { ...q, customer: c, business: { name: org!.name, phone: org!.phone, legalName: org!.legalName } }
  })
  app.post('/quotations', { preHandler: can('quotes'), schema: { ...S, summary: 'Create quotation.', body: z.object({ customerId: z.string().uuid(), validDays: z.number().int().min(1).default(14), lines: z.array(docLine).min(1), discount: z.number().min(0).default(0), delivery: z.number().min(0).default(0), note: z.string().optional(), status: z.enum(['draft', 'sent']).default('draft') }) } }, async (req, reply) => {
    const b = req.body
    const subtotal = round2(b.lines.reduce((a, l) => a + l.qty * l.unitPrice, 0))
    const number = await nextNumber(db, req.auth.orgId, 'quote')
    const [row] = await db.insert(quotations).values({ orgId: req.auth.orgId, number, customerId: b.customerId, userId: req.auth.userId, status: b.status, validUntil: addDays(today(), b.validDays), lines: b.lines, subtotal, discount: b.discount, delivery: b.delivery, total: round2(subtotal - b.discount + b.delivery), note: b.note }).returning()
    reply.code(201); return row
  })
  app.patch('/quotations/:id', { preHandler: can('quotes'), schema: { ...S, summary: 'Update status (sent / viewed / accepted / rejected / expired).', params: uuidP, body: z.object({ status: z.enum(['draft', 'sent', 'viewed', 'accepted', 'rejected', 'expired']) }) } }, async (req) => {
    const [row] = await db.update(quotations).set({ status: req.body.status }).where(and(eq(quotations.id, req.params.id), eq(quotations.orgId, req.auth.orgId), sql`${quotations.status} <> 'converted'`)).returning()
    if (!row) throw notFound('Quotation'); return row
  })
  app.post('/quotations/:id/convert', { preHandler: can('quotes'), schema: { ...S, summary: '1-click convert quotation → wholesale invoice (deducts stock, posts AR).', params: uuidP, body: z.object({ branchId: z.string().uuid().optional(), payments: z.array(tender).default([]), overrideToken: z.string().optional() }) } }, async (req, reply) =>
    db.transaction(async (tx) => {
      const q = await tx.query.quotations.findFirst({ where: and(eq(quotations.id, req.params.id), eq(quotations.orgId, req.auth.orgId)) })
      if (!q) throw notFound('Quotation')
      if (q.status === 'converted') throw conflict('already_converted', 'Quotation already converted')
      const branchId = req.body.branchId ?? req.auth.branchId
      if (!branchId) throw badRequest('branch_required', 'branchId required')
      const lines = await resolveVariants(tx, req.auth.orgId, branchId, q.lines)
      const payments = req.body.payments.length ? req.body.payments : [{ method: 'credit' as const, amount: q.total }]
      const out = await createSale(tx, { ...req.auth, overrideBy: verifyOverride(app, req.body.overrideToken, req.auth.orgId) }, { branchId, customerId: q.customerId, type: 'wholesale', lines, discount: q.discount, payments: payments as SaleInput['payments'], note: `From ${q.number}` })
      await tx.update(quotations).set({ status: 'converted', convertedSaleId: out.sale.id }).where(eq(quotations.id, q.id))
      reply.code(201)
      return { quotation: q.number, sale: out.sale }
    }))

  /* ───────── wholesale orders (sales rep) ───────── */
  app.post('/sales/orders', { preHandler: can('quotes'), schema: { ...S, summary: 'Wholesale order by a sales rep. Discount or credit above the rep\'s limits → manager approval instead of 403.', body: z.object({
    branchId: z.string().uuid().optional(), customerId: z.string().uuid(), lines: z.array(saleLine).min(1), discount: z.number().min(0).optional(), payments: z.array(tender).default([]), note: z.string().optional(), dueDays: z.number().int().optional(),
  }) } }, async (req, reply) => {
    const branchId = req.body.branchId ?? req.auth.branchId
    if (!branchId) throw badRequest('branch_required', 'branchId required')
    const input: SaleInput = { ...req.body, branchId, type: 'wholesale', channel: 'wholesale' }
    if (!input.payments.length) input.payments = [] // full credit
    try {
      const out = await db.transaction((tx) => createSale(tx, req.auth, withCredit(input)))
      reply.code(201); return { status: 'confirmed', sale: out.sale }
    } catch (e) {
      const code = (e as { code?: string }).code
      if (code !== 'discount_over_limit' && code !== 'credit_limit') throw e
      const c = await db.query.customers.findFirst({ where: eq(customers.id, req.body.customerId) })
      const a = await createApproval(db, { orgId: req.auth.orgId, kind: code === 'credit_limit' ? 'credit' : 'discount', title: code === 'credit_limit' ? `Credit sale over limit · ${c?.name}` : `Discount above limit on wholesale order`, detail: `${c?.name} · ${(e as Error).message}`, amount: 0, entityType: 'order', payload: { input: withCredit(input), requestedRole: req.auth.role }, branchId, requestedBy: req.auth.userId })
      reply.code(202); return { status: 'pending_approval', approvalId: a.id, reason: (e as Error).message }
    }
  })

  /* ───────── pipeline ───────── */
  app.get('/deals', { preHandler: can('quotes'), schema: { ...S, summary: 'Sales pipeline (kanban).' } }, async (req) =>
    db.select({ d: deals, customer: customers.name, owner: users.name }).from(deals).leftJoin(customers, eq(customers.id, deals.customerId)).leftJoin(users, eq(users.id, deals.ownerId))
      .where(and(eq(deals.orgId, req.auth.orgId), req.auth.role === 'sales' ? eq(deals.ownerId, req.auth.userId) : undefined)).orderBy(desc(deals.createdAt)).then((r) => r.map((x) => ({ ...x.d, customer: x.customer, owner: x.owner }))))
  const dealBody = z.object({ title: z.string(), customerId: z.string().uuid().optional(), value: z.number().min(0), stage: z.enum(['prospect', 'contacted', 'quoted', 'negotiation', 'won', 'lost']).default('prospect'), probability: z.number().int().min(0).max(100).default(10), closeOn: z.string().optional() })
  app.post('/deals', { preHandler: can('quotes'), schema: { ...S, summary: 'Add deal.', body: dealBody } }, async (req, reply) => {
    const number = await nextNumber(db, req.auth.orgId, 'deal')
    const [row] = await db.insert(deals).values({ ...req.body, orgId: req.auth.orgId, number, ownerId: req.auth.userId }).returning()
    reply.code(201); return row
  })
  app.patch('/deals/:id', { preHandler: can('quotes'), schema: { ...S, summary: 'Move deal / edit.', params: uuidP, body: dealBody.partial() } }, async (req) => {
    const [row] = await db.update(deals).set(req.body).where(and(eq(deals.id, req.params.id), eq(deals.orgId, req.auth.orgId))).returning()
    if (!row) throw notFound('Deal'); return row
  })
}

/** Unpaid remainder of a wholesale order goes on the customer's account. */
function withCredit(input: SaleInput): SaleInput {
  return { ...input, payments: input.payments.filter((p) => p.method !== 'credit') }
}

/** Quotation lines may name only a product (carton of mixed sizes): spread the qty over its variants, most stock first. */
async function resolveVariants(tx: DbOrTx, orgId: string, branchId: string, lines: { productId: string; variantId?: string; qty: number; unitPrice: number }[]) {
  const out: SaleInput['lines'] = []
  for (const l of lines) {
    if (l.variantId) { out.push({ variantId: l.variantId, qty: l.qty, unitPrice: l.unitPrice }); continue }
    const vs = await tx.select({ id: variants.id, qty: sql<number>`coalesce(${stockLevels.qty},0)::int` }).from(variants).leftJoin(stockLevels, and(eq(stockLevels.variantId, variants.id), eq(stockLevels.branchId, branchId)))
      .where(and(eq(variants.orgId, orgId), eq(variants.productId, l.productId))).orderBy(desc(sql`coalesce(${stockLevels.qty},0)`))
    if (!vs.length) throw badRequest('variant_missing', 'Product has no variants')
    let left = l.qty
    for (const v of vs) {
      if (left <= 0) break
      const take = Math.min(left, Math.max(0, v.qty))
      if (take > 0) { out.push({ variantId: v.id, qty: take, unitPrice: l.unitPrice }); left -= take }
    }
    if (left > 0) out.push({ variantId: vs[0]!.id, qty: left, unitPrice: l.unitPrice }) // will raise insufficient_stock with the shortfall
  }
  return out
}

/** Complete a return/exchange: restock, re-issue exchange item, refund and reverse revenue + COGS. */
export async function applyReturn(tx: DbOrTx, orgId: string, userId: string, returnId: string) {
  const r = await tx.query.returns.findFirst({ where: and(eq(returns.id, returnId), eq(returns.orgId, orgId)) })
  if (!r || r.status === 'completed') throw notFound('Pending return')
  const s = (await tx.query.sales.findFirst({ where: eq(sales.id, r.saleId) }))!
  const br = (await tx.query.branches.findFirst({ where: eq(branches.id, s.branchId) }))!
  const sl = await tx.select().from(saleLines).where(eq(saleLines.saleId, s.id))
  let costBack = 0; let costOut = 0
  for (const l of r.lines) {
    const line = sl.find((x) => x.id === l.saleLineId)!
    await moveStock(tx, { orgId, variantId: line.variantId!, branchId: s.branchId, type: 'return', qty: l.qty, ref: r.number, note: r.reason ?? undefined, userId })
    await tx.update(saleLines).set({ returnedQty: line.returnedQty + l.qty }).where(eq(saleLines.id, line.id))
    costBack += line.unitCost * l.qty
    if (r.kind === 'exchange' && l.exchangeVariantId) {
      await moveStock(tx, { orgId, variantId: l.exchangeVariantId, branchId: s.branchId, type: 'sale', qty: -l.qty, ref: r.number, note: 'Size exchange', userId })
      costOut += line.unitCost * l.qty
    }
  }
  costBack = round2(costBack); costOut = round2(costOut)
  const lines: { account: string; debit?: number; credit?: number }[] = []
  if (r.refundAmount > 0) {
    const method = (r.refundMethod ?? 'cash') as PayMethod
    lines.push({ account: ACC.returns, debit: r.refundAmount }, { account: METHOD_ACCOUNT[method], credit: r.refundAmount })
    if (method === 'credit' && s.customerId) await tx.update(customers).set({ balance: sql`${customers.balance} - ${r.refundAmount}` }).where(eq(customers.id, s.customerId))
    if (method === 'cash' && s.shiftId) await tx.update(shifts).set({ cashRefunds: sql`${shifts.cashRefunds} + ${r.refundAmount}` }).where(and(eq(shifts.id, s.shiftId), eq(shifts.status, 'open')))
    if (method !== 'credit') {
      const pn = await nextNumber(tx, orgId, 'payment')
      await tx.insert(payments).values({ orgId, number: pn, direction: 'out', kind: 'refund', method, amount: r.refundAmount, party: 'Customer refund', customerId: s.customerId, ref: s.number, createdBy: userId })
    }
  }
  const netCost = round2(costBack - costOut)
  if (netCost) lines.push({ account: inventoryAccount(br.isWarehouse), debit: netCost }, { account: ACC.cogs, credit: netCost })
  if (lines.length) await postJournal(tx, { orgId, userId }, { memo: `${r.kind === 'exchange' ? 'Exchange' : 'Return'} ${r.number} on ${s.number}`, ref: r.number, source: 'pos', branchId: s.branchId, lines })
  const allBack = (await tx.select().from(saleLines).where(eq(saleLines.saleId, s.id))).every((l) => l.returnedQty >= l.qty)
  await tx.update(sales).set({ status: r.kind === 'exchange' ? 'exchanged' : allBack ? 'returned' : 'completed' }).where(eq(sales.id, s.id))
  await tx.update(returns).set({ status: 'completed', approvedBy: userId }).where(eq(returns.id, r.id))
}

registerApprovalHandler('return', {
  async onApprove(tx, a, d) { await applyReturn(tx, d.orgId, d.userId, a.entityId!) },
  async onReject(tx, a, d) {
    const [r] = await tx.update(returns).set({ status: 'rejected', approvedBy: d.userId }).where(eq(returns.id, a.entityId!)).returning()
    if (r) await tx.update(sales).set({ status: 'completed' }).where(eq(sales.id, r.saleId))
  },
})
registerApprovalHandler('credit', {
  async onApprove(tx, a, d) {
    if (a.entityType === 'customer') { await tx.update(customers).set({ creditLimit: Number(a.payload.creditLimit) }).where(and(eq(customers.id, a.entityId!), eq(customers.orgId, d.orgId))); return }
    await approvedOrder(tx, a, d)
  },
})
registerApprovalHandler('discount', { onApprove: (tx, a, d) => approvedOrder(tx, a, d) })
async function approvedOrder(tx: DbOrTx, a: { payload: Record<string, unknown>; requestedBy: string | null }, d: { userId: string; orgId: string }) {
  const input = a.payload.input as SaleInput
  const rep = (await tx.query.users.findFirst({ where: eq(users.id, a.requestedBy!) }))!
  await createSale(tx, { orgId: d.orgId, userId: rep.id, role: rep.role, limits: {}, overrideBy: d.userId }, input)
}
