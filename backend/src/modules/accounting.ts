/** Chart of accounts, journals, general ledger, financial statements, AR/AP aging, expenses, payments, zakat, period close. */
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { z } from 'zod'
import { and, asc, desc, eq, gte, inArray, lte, sql } from 'drizzle-orm'
import { db } from '../db/index.js'
import { accounts, branches, customers, expenses, invoices, journalLines, journals, organizations, payments, suppliers, users } from '../db/schema.js'
import { createApproval, registerApprovalHandler } from '../lib/approvals.js'
import { badRequest, conflict, notFound } from '../lib/errors.js'
import { accountBalances, ACC, checkBalanced, EXPENSE_ACCOUNT, METHOD_ACCOUNT, postJournal, sumType, type PayMethod } from '../lib/ledger.js'
import { logActivity } from '../lib/notify.js'
import { nextNumber } from '../lib/seq.js'
import { daysBetween, paginate, round2, today } from '../lib/util.js'
import { can, limitOf } from '../plugins/auth.js'

const uuidP = z.object({ id: z.string().uuid() })
const page = { page: z.coerce.number().optional(), pageSize: z.coerce.number().optional() }
const range = z.object({ from: z.string().optional(), to: z.string().optional(), branchId: z.string().uuid().optional() })
const jLine = z.object({ account: z.string(), debit: z.number().min(0).default(0), credit: z.number().min(0).default(0), memo: z.string().optional(), branchId: z.string().uuid().optional() })
const BUCKETS = [{ key: 'current', min: -Infinity, max: 0 }, { key: '1-30', min: 1, max: 30 }, { key: '31-60', min: 31, max: 60 }, { key: '61-90', min: 61, max: 90 }, { key: '90+', min: 91, max: Infinity }]

async function journalsWithLines(ids: string[]) {
  if (!ids.length) return new Map<string, unknown[]>()
  const rows = await db.select({ jl: journalLines, code: accounts.code, name: accounts.name, nameSo: accounts.nameSo }).from(journalLines).innerJoin(accounts, eq(accounts.id, journalLines.accountId)).where(inArray(journalLines.journalId, ids))
  const m = new Map<string, unknown[]>()
  for (const r of rows) m.set(r.jl.journalId, [...(m.get(r.jl.journalId) ?? []), { ...r.jl, account: r.code, accountName: r.name, accountNameSo: r.nameSo }])
  return m
}

async function aging(orgId: string, kind: 'ar' | 'ap') {
  const rows = await db.select({ inv: invoices, party: sql<string>`coalesce(${customers.name}, ${suppliers.name})` }).from(invoices).leftJoin(customers, eq(customers.id, invoices.customerId)).leftJoin(suppliers, eq(suppliers.id, invoices.supplierId))
    .where(and(eq(invoices.orgId, orgId), eq(invoices.kind, kind), sql`${invoices.paid} < ${invoices.amount}`)).orderBy(asc(invoices.dueOn))
  const t = today()
  const items = rows.map(({ inv, party }) => {
    const late = daysBetween(inv.dueOn, t)
    return { ...inv, party, open: round2(inv.amount - inv.paid), daysOverdue: Math.max(0, late), bucket: BUCKETS.find((b) => late >= b.min && late <= b.max)!.key }
  })
  const buckets = Object.fromEntries(BUCKETS.map((b) => [b.key, round2(items.filter((i) => i.bucket === b.key).reduce((a, i) => a + i.open, 0))]))
  return { total: round2(items.reduce((a, i) => a + i.open, 0)), buckets, items }
}

export const accountingRoutes: FastifyPluginAsyncZod = async (app) => {
  app.addHook('onRequest', app.authenticate)
  const T = { tags: ['Accounting'] }
  const acct = can('accounting')
  const reports = can('accounting', 'reports')

  /* chart of accounts */
  app.get('/accounting/accounts', { preHandler: reports, schema: { ...T, summary: 'Chart of accounts with live balances (groups rolled up).', querystring: z.object({ asOf: z.string().optional() }) } }, async (req) => accountBalances(db, req.auth.orgId, { to: req.query.asOf }))
  const accBody = z.object({ code: z.string().regex(/^\d{4}$/), name: z.string(), nameSo: z.string().optional(), type: z.enum(['asset', 'liability', 'equity', 'revenue', 'expense']), parentCode: z.string().optional(), isGroup: z.boolean().default(false), contra: z.boolean().default(false), description: z.string().optional() })
  app.post('/accounting/accounts', { preHandler: acct, schema: { ...T, summary: 'Add account.', body: accBody } }, async (req, reply) => {
    const [row] = await db.insert(accounts).values({ ...req.body, orgId: req.auth.orgId }).returning(); reply.code(201); return row
  })
  app.patch('/accounting/accounts/:id', { preHandler: acct, schema: { ...T, summary: 'Rename / deactivate account (system accounts cannot change type).', params: uuidP, body: accBody.pick({ name: true, nameSo: true, description: true }).partial().extend({ active: z.boolean().optional() }) } }, async (req) => {
    const [row] = await db.update(accounts).set(req.body).where(and(eq(accounts.id, req.params.id), eq(accounts.orgId, req.auth.orgId))).returning()
    if (!row) throw notFound('Account'); return row
  })

  /* journals */
  app.get('/accounting/journals', { preHandler: reports, schema: { ...T, summary: 'Journal entries with lines.', querystring: z.object({ source: z.string().optional(), status: z.string().optional(), q: z.string().optional(), ...range.shape, ...page }) } }, async (req) => {
    const { limit, offset, ...pg } = paginate(req.query)
    const q = req.query
    const rows = await db.select({ j: journals, by: users.name }).from(journals).leftJoin(users, eq(users.id, journals.createdBy))
      .where(and(eq(journals.orgId, req.auth.orgId), q.source ? eq(journals.source, q.source) : undefined, q.status ? eq(journals.status, q.status) : undefined, q.from ? gte(journals.date, q.from) : undefined, q.to ? lte(journals.date, q.to) : undefined,
        q.q ? sql`(${journals.memo} ilike ${'%' + q.q + '%'} or ${journals.ref} ilike ${'%' + q.q + '%'} or ${journals.number} ilike ${'%' + q.q + '%'})` : undefined))
      .orderBy(desc(journals.date), desc(journals.number)).limit(limit).offset(offset)
    const lines = await journalsWithLines(rows.map((r) => r.j.id))
    return { ...pg, items: rows.map((r) => ({ ...r.j, by: r.by ?? 'System', auto: r.j.source !== 'manual', lines: lines.get(r.j.id) ?? [] })) }
  })
  app.get('/accounting/journals/:id', { preHandler: reports, schema: { ...T, summary: 'Journal detail.', params: uuidP } }, async (req) => {
    const j = await db.query.journals.findFirst({ where: and(eq(journals.id, req.params.id), eq(journals.orgId, req.auth.orgId)) })
    if (!j) throw notFound('Journal')
    return { ...j, lines: (await journalsWithLines([j.id])).get(j.id) ?? [] }
  })
  app.post('/accounting/journals', { preHandler: acct, schema: { ...T, summary: 'Manual journal (must balance). Above your journal limit it waits for approval; drafts are allowed.', body: z.object({ date: z.string().optional(), memo: z.string().min(2), ref: z.string().optional(), draft: z.boolean().default(false), lines: z.array(jLine).min(2) }) } }, async (req, reply) => {
    const total = checkBalanced(req.body.lines)
    const needs = !req.body.draft && total > limitOf(req, 'journal')
    const status = req.body.draft ? 'draft' : needs ? 'pending_approval' : 'posted'
    const j = await db.transaction(async (tx) => {
      const j = await postJournal(tx, req.auth, { ...req.body, source: 'manual', status })
      if (needs) await createApproval(tx, { orgId: req.auth.orgId, kind: 'journal', title: `Journal ${j.number} · ${req.body.memo}`, detail: `$${total.toLocaleString('en-US')} manual entry`, amount: total, entityType: 'journal', entityId: j.id, requestedBy: req.auth.userId })
      await logActivity(tx, { orgId: req.auth.orgId, userId: req.auth.userId, action: `Created journal (${status})`, module: 'Accounting', target: j.number })
      return j
    })
    reply.code(status === 'posted' ? 201 : 202); return j
  })
  app.post('/accounting/journals/:id/post', { preHandler: acct, schema: { ...T, summary: 'Post a draft journal.', params: uuidP } }, async (req) => {
    const j = await db.query.journals.findFirst({ where: and(eq(journals.id, req.params.id), eq(journals.orgId, req.auth.orgId), eq(journals.status, 'draft')) })
    if (!j) throw notFound('Draft journal')
    const total = (await db.select({ t: sql<number>`sum(debit)::float` }).from(journalLines).where(eq(journalLines.journalId, j.id)))[0]!.t
    if (total > limitOf(req, 'journal')) {
      await db.update(journals).set({ status: 'pending_approval' }).where(eq(journals.id, j.id))
      return createApproval(db, { orgId: req.auth.orgId, kind: 'journal', title: `Journal ${j.number} · ${j.memo}`, amount: total, entityType: 'journal', entityId: j.id, requestedBy: req.auth.userId })
    }
    const [row] = await db.update(journals).set({ status: 'posted', approvedBy: req.auth.userId }).where(eq(journals.id, j.id)).returning(); return row
  })
  app.post('/accounting/journals/:id/reverse', { preHandler: acct, schema: { ...T, summary: 'Reverse a posted journal (creates the mirror entry).', params: uuidP, body: z.object({ date: z.string().optional(), reason: z.string().optional() }) } }, async (req) =>
    db.transaction(async (tx) => {
      const j = await tx.query.journals.findFirst({ where: and(eq(journals.id, req.params.id), eq(journals.orgId, req.auth.orgId)) })
      if (!j) throw notFound('Journal')
      if (j.status !== 'posted') throw conflict('bad_status', `Journal is ${j.status}`)
      const lines = await tx.select({ l: journalLines, code: accounts.code }).from(journalLines).innerJoin(accounts, eq(accounts.id, journalLines.accountId)).where(eq(journalLines.journalId, j.id))
      const rev = await postJournal(tx, req.auth, { date: req.body.date, memo: `Reversal of ${j.number}: ${req.body.reason ?? j.memo}`, ref: j.number, source: j.source, reversalOf: j.id, lines: lines.map((x) => ({ account: x.code, debit: x.l.credit, credit: x.l.debit, branchId: x.l.branchId })) })
      await tx.update(journals).set({ status: 'reversed' }).where(eq(journals.id, j.id))
      return rev
    }))

  app.get('/accounting/ledger', { preHandler: reports, schema: { ...T, summary: 'General ledger for one account with running balance.', querystring: z.object({ account: z.string(), ...range.shape }) } }, async (req) => {
    const acc = await db.query.accounts.findFirst({ where: and(eq(accounts.orgId, req.auth.orgId), eq(accounts.code, req.query.account)) })
    if (!acc) throw notFound('Account')
    const debitNormal = acc.type === 'asset' || acc.type === 'expense'
    const sign = (d: number, c: number) => (debitNormal ? d - c : c - d)
    let opening = 0
    if (req.query.from) {
      const [o] = await db.select({ d: sql<number>`coalesce(sum(${journalLines.debit}),0)::float`, c: sql<number>`coalesce(sum(${journalLines.credit}),0)::float` }).from(journalLines).innerJoin(journals, eq(journals.id, journalLines.journalId))
        .where(and(eq(journalLines.accountId, acc.id), inArray(journals.status, ['posted', 'reversed']), sql`${journals.date} < ${req.query.from}`))
      opening = round2(sign(o!.d, o!.c))
    }
    const rows = await db.select({ date: journals.date, number: journals.number, memo: journals.memo, ref: journals.ref, source: journals.source, debit: journalLines.debit, credit: journalLines.credit, branch: branches.name })
      .from(journalLines).innerJoin(journals, eq(journals.id, journalLines.journalId)).leftJoin(branches, eq(branches.id, journalLines.branchId))
      .where(and(eq(journalLines.accountId, acc.id), inArray(journals.status, ['posted', 'reversed']), req.query.from ? gte(journals.date, req.query.from) : undefined, req.query.to ? lte(journals.date, req.query.to) : undefined, req.query.branchId ? eq(journalLines.branchId, req.query.branchId) : undefined))
      .orderBy(asc(journals.date), asc(journals.createdAt))
    let bal = opening
    return { account: acc, opening, lines: rows.map((r) => ({ ...r, balance: (bal = round2(bal + sign(r.debit, r.credit))) })), closing: bal }
  })

  /* statements */
  app.get('/reports/trial-balance', { preHandler: reports, schema: { ...T, summary: 'Trial balance.', querystring: z.object({ asOf: z.string().optional() }) } }, async (req) => {
    const rows = (await accountBalances(db, req.auth.orgId, { to: req.query.asOf })).filter((r) => !r.isGroup && (r.debit || r.credit))
    const items = rows.map((r) => { const net = round2(r.debit - r.credit); return { code: r.code, name: r.name, nameSo: r.nameSo, type: r.type, debit: net > 0 ? net : 0, credit: net < 0 ? -net : 0 } })
    const debit = round2(items.reduce((a, i) => a + i.debit, 0)); const credit = round2(items.reduce((a, i) => a + i.credit, 0))
    return { asOf: req.query.asOf ?? today(), items, totals: { debit, credit, balanced: Math.abs(debit - credit) < 0.01 } }
  })
  app.get('/reports/profit-loss', { preHandler: reports, schema: { ...T, summary: 'Profit & loss for a period (optionally per branch), with monthly series.', querystring: range } }, async (req) => {
    const from = req.query.from ?? `${today().slice(0, 4)}-01-01`; const to = req.query.to ?? today()
    const rows = await accountBalances(db, req.auth.orgId, { from, to, branchId: req.query.branchId })
    const rev = rows.filter((r) => !r.isGroup && r.type === 'revenue' && r.balance); const exp = rows.filter((r) => !r.isGroup && r.type === 'expense' && r.balance)
    const revenue = sumType(rows, 'revenue'); const cogs = round2(exp.filter((r) => r.code.startsWith('5')).reduce((a, r) => a + r.balance, 0)); const opex = round2(sumType(rows, 'expense') - cogs)
    const monthly = await db.execute(sql`select to_char(j.date,'YYYY-MM') as month,
        coalesce(sum(case when a.type='revenue' then l.credit - l.debit end),0)::float as revenue,
        coalesce(sum(case when a.type='expense' and a.code like '5%' then l.debit - l.credit end),0)::float as cogs,
        coalesce(sum(case when a.type='expense' and a.code not like '5%' then l.debit - l.credit end),0)::float as expenses
      from journal_lines l join journals j on j.id = l.journal_id join accounts a on a.id = l.account_id
      where j.org_id = ${req.auth.orgId} and j.status in ('posted','reversed') and j.source <> 'opening' and j.date between ${from} and ${to} group by 1 order by 1`)
    return { from, to, revenue: rev.map(({ code, name, nameSo, balance }) => ({ code, name, nameSo, amount: balance })), expenses: exp.map(({ code, name, nameSo, balance }) => ({ code, name, nameSo, amount: balance })), totals: { revenue, cogs, grossProfit: round2(revenue - cogs), operatingExpenses: opex, netProfit: round2(revenue - cogs - opex), grossMargin: revenue ? round2(((revenue - cogs) / revenue) * 100) : 0 }, monthly }
  })
  app.get('/reports/balance-sheet', { preHandler: reports, schema: { ...T, summary: 'Balance sheet (current-year profit shown inside equity).', querystring: z.object({ asOf: z.string().optional() }) } }, async (req) => {
    const rows = await accountBalances(db, req.auth.orgId, { to: req.query.asOf })
    const pick = (t: string) => rows.filter((r) => r.type === t && (r.balance || r.isGroup)).map(({ code, name, nameSo, balance, isGroup, parentCode }) => ({ code, name, nameSo, balance, isGroup, parentCode }))
    const assets = sumType(rows, 'asset'); const liabilities = sumType(rows, 'liability'); const equity = sumType(rows, 'equity'); const profit = round2(sumType(rows, 'revenue') - sumType(rows, 'expense'))
    return { asOf: req.query.asOf ?? today(), assets: pick('asset'), liabilities: pick('liability'), equity: [...pick('equity'), { code: 'P&L', name: 'Current period profit', nameSo: 'Faa’iidada xilligan', balance: profit, isGroup: false, parentCode: '3000' }],
      totals: { assets, liabilities, equity: round2(equity + profit), balanced: Math.abs(assets - (liabilities + equity + profit)) < 0.01 } }
  })
  app.get('/reports/cash-flow', { preHandler: reports, schema: { ...T, summary: 'Cash flow: movement of cash, mobile-money and bank accounts by source.', querystring: range } }, async (req) => {
    const from = req.query.from ?? `${today().slice(0, 7)}-01`; const to = req.query.to ?? today()
    const bySource = await db.execute(sql`select j.source, coalesce(sum(l.debit),0)::float as cash_in, coalesce(sum(l.credit),0)::float as cash_out
      from journal_lines l join journals j on j.id = l.journal_id join accounts a on a.id = l.account_id
      where j.org_id = ${req.auth.orgId} and j.status in ('posted','reversed') and a.parent_code = '1001' and j.source <> 'opening' and j.date between ${from} and ${to} group by 1 order by 1`)
    const daily = await db.execute(sql`select j.date::text as d, coalesce(sum(l.debit),0)::float as cash_in, coalesce(sum(l.credit),0)::float as cash_out
      from journal_lines l join journals j on j.id = l.journal_id join accounts a on a.id = l.account_id
      where j.org_id = ${req.auth.orgId} and j.status in ('posted','reversed') and a.parent_code = '1001' and j.source <> 'opening' and j.date between ${from} and ${to} group by 1 order by 1`)
    const wallets = (await accountBalances(db, req.auth.orgId, { to })).filter((r) => r.parentCode === '1001').map(({ code, name, balance }) => ({ code, name, balance }))
    return { from, to, bySource, daily, wallets }
  })
  app.get('/reports/receivables', { preHandler: can('accounting', 'reports', 'customers'), schema: { ...T, summary: 'AR aging (current, 1-30, 31-60, 61-90, 90+).' } }, async (req) => aging(req.auth.orgId, 'ar'))
  app.get('/reports/payables', { preHandler: can('accounting', 'reports', 'purchases'), schema: { ...T, summary: 'AP aging.' } }, async (req) => aging(req.auth.orgId, 'ap'))
  app.get('/reports/zakat', { preHandler: reports, schema: { ...T, summary: 'Zakat estimate (2.5% of net zakatable assets above nisab) and sales-tax payable.', querystring: z.object({ nisabUSD: z.coerce.number().default(6120) }) } }, async (req) => {
    const rows = await accountBalances(db, req.auth.orgId)
    const bal = (code: string) => rows.find((r) => r.code === code)?.balance ?? 0
    const cash = bal('1001'); const receivables = bal(ACC.ar); const inventory = bal('1200')
    const currentLiabilities = round2(bal(ACC.ap) + bal(ACC.salariesPayable) + bal(ACC.salesTax) + bal(ACC.accrued) + bal('2300'))
    const base = round2(cash + receivables + inventory - currentLiabilities)
    return { cash, receivables, inventory, currentLiabilities, zakatableBase: base, nisab: req.query.nisabUSD, due: base >= req.query.nisabUSD ? round2(base * 0.025) : 0, salesTaxPayable: bal(ACC.salesTax) }
  })

  /* period close */
  app.post('/accounting/close', { preHandler: acct, schema: { ...T, summary: 'Close the books through a date (month-end). Posting into a closed period is then refused.', body: z.object({ through: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) }) } }, async (req) => {
    if (req.auth.role !== 'owner' && !['manager', 'accountant'].includes(req.auth.role)) throw badRequest('forbidden', 'Not allowed')
    const org = await db.query.organizations.findFirst({ where: eq(organizations.id, req.auth.orgId) })
    const pending = await db.select({ n: sql<number>`count(*)::int` }).from(journals).where(and(eq(journals.orgId, req.auth.orgId), inArray(journals.status, ['draft', 'pending_approval']), lte(journals.date, req.body.through)))
    if (pending[0]!.n) throw conflict('open_items', `${pending[0]!.n} draft/pending journals in the period — post or delete them first`)
    await db.update(organizations).set({ settings: { ...org!.settings, closedThrough: req.body.through } }).where(eq(organizations.id, req.auth.orgId))
    await logActivity(db, { orgId: req.auth.orgId, userId: req.auth.userId, action: `Closed books through ${req.body.through}`, module: 'Accounting', severity: 'warning' })
    return { closedThrough: req.body.through }
  })

  /* expenses */
  app.get('/expenses', { preHandler: can('expenses', 'accounting'), schema: { ...T, summary: 'Expenses.', querystring: z.object({ status: z.string().optional(), category: z.string().optional(), ...range.shape, ...page }) } }, async (req) => {
    const { limit, offset, ...pg } = paginate(req.query)
    const q = req.query
    const items = await db.select({ e: expenses, branch: branches.name, by: users.name }).from(expenses).leftJoin(branches, eq(branches.id, expenses.branchId)).leftJoin(users, eq(users.id, expenses.createdBy))
      .where(and(eq(expenses.orgId, req.auth.orgId), q.status ? eq(expenses.status, q.status) : undefined, q.category ? eq(expenses.category, q.category) : undefined, q.from ? gte(expenses.date, q.from) : undefined, q.to ? lte(expenses.date, q.to) : undefined, q.branchId ? eq(expenses.branchId, q.branchId) : undefined))
      .orderBy(desc(expenses.date)).limit(limit).offset(offset)
    return { ...pg, items: items.map((i) => ({ ...i.e, branch: i.branch, by: i.by })) }
  })
  app.post('/expenses', { preHandler: can('expenses'), schema: { ...T, summary: 'Record expense. Within your limit it posts immediately; above it goes to approval.', body: z.object({
    date: z.string().optional(), category: z.enum(['rent', 'salaries', 'utilities', 'transport', 'marketing', 'telecom', 'maintenance', 'bank_fees', 'misc']), description: z.string().min(2),
    branchId: z.string().uuid().optional(), amount: z.number().positive(), method: z.enum(['cash', 'evc', 'zaad', 'edahab', 'sahal', 'bank', 'card']), receiptUrl: z.string().url().optional(), recurring: z.boolean().default(false),
  }) } }, async (req, reply) => {
    const b = req.body
    const needs = b.amount > limitOf(req, 'expense')
    const e = await db.transaction(async (tx) => {
      const number = await nextNumber(tx, req.auth.orgId, 'expense')
      const [e] = await tx.insert(expenses).values({ ...b, orgId: req.auth.orgId, number, date: b.date ?? today(), status: needs ? 'pending' : 'approved', createdBy: req.auth.userId, approvedBy: needs ? null : req.auth.userId }).returning()
      if (needs) await createApproval(tx, { orgId: req.auth.orgId, kind: 'expense', title: `Expense · ${b.description}`, detail: `${number}${b.receiptUrl ? ' · receipt attached' : ''}`, amount: b.amount, entityType: 'expense', entityId: e!.id, branchId: b.branchId, requestedBy: req.auth.userId })
      else await postExpense(tx, req.auth, e!)
      return e!
    })
    reply.code(needs ? 202 : 201); return e
  })

  app.get('/payments', { preHandler: can('accounting', 'reports'), schema: { ...T, summary: 'Cash book: every money-in / money-out with method.', querystring: z.object({ direction: z.enum(['in', 'out']).optional(), method: z.string().optional(), kind: z.string().optional(), ...range.shape, ...page }) } }, async (req) => {
    const { limit, offset, ...pg } = paginate(req.query)
    const q = req.query
    const where = and(eq(payments.orgId, req.auth.orgId), q.direction ? eq(payments.direction, q.direction) : undefined, q.method ? sql`${payments.method} = ${q.method}` : undefined, q.kind ? eq(payments.kind, q.kind) : undefined, q.from ? gte(payments.createdAt, new Date(q.from)) : undefined, q.to ? lte(payments.createdAt, new Date(q.to + 'T23:59:59')) : undefined)
    const mix = await db.select({ method: payments.method, direction: payments.direction, amount: sql<number>`sum(${payments.amount})::float` }).from(payments).where(where).groupBy(payments.method, payments.direction)
    const items = await db.select().from(payments).where(where).orderBy(desc(payments.createdAt)).limit(limit).offset(offset)
    return { ...pg, mix, items }
  })
}

async function postExpense(tx: Parameters<typeof postJournal>[0], ctx: { orgId: string; userId: string }, e: typeof expenses.$inferSelect) {
  const j = await postJournal(tx, ctx, { date: e.date, memo: `${e.description}`, ref: e.number, source: 'expense', branchId: e.branchId, lines: [{ account: EXPENSE_ACCOUNT[e.category] ?? '6100', debit: e.amount }, { account: METHOD_ACCOUNT[e.method as PayMethod], credit: e.amount }] })
  const pn = await nextNumber(tx, ctx.orgId, 'payment')
  await tx.insert(payments).values({ orgId: ctx.orgId, number: pn, direction: 'out', kind: 'expense', method: e.method, amount: e.amount, party: e.description, ref: e.number, createdBy: e.createdBy })
  await tx.update(expenses).set({ journalId: j.id, status: 'approved' }).where(eq(expenses.id, e.id))
}

registerApprovalHandler('expense', {
  async onApprove(tx, a, d) {
    const e = await tx.query.expenses.findFirst({ where: and(eq(expenses.id, a.entityId!), eq(expenses.orgId, d.orgId)) })
    if (!e) throw notFound('Expense')
    await tx.update(expenses).set({ approvedBy: d.userId }).where(eq(expenses.id, e.id))
    await postExpense(tx, d, e)
  },
  async onReject(tx, a) { await tx.update(expenses).set({ status: 'rejected' }).where(eq(expenses.id, a.entityId!)) },
})
registerApprovalHandler('journal', {
  async onApprove(tx, a, d) { await tx.update(journals).set({ status: 'posted', approvedBy: d.userId }).where(and(eq(journals.id, a.entityId!), eq(journals.orgId, d.orgId))) },
  async onReject(tx, a) { await tx.update(journals).set({ status: 'draft' }).where(eq(journals.id, a.entityId!)) },
})
