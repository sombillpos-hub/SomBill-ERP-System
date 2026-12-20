/** Role dashboards (KPI payloads shaped for each dashboard's home page) + WhatsApp messaging. */
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { z } from 'zod'
import { and, desc, eq, sql } from 'drizzle-orm'
import { db } from '../db/index.js'
import { approvals, customers, organizations, shifts, users, whatsappMessages } from '../db/schema.js'
import { badRequest, notFound } from '../lib/errors.js'
import { sendWhatsApp, renderTemplate } from '../lib/messaging.js'
import { can } from '../plugins/auth.js'

const one = async <T,>(q: Promise<T[]>) => (await q)[0]!
export const WA_TEMPLATES: Record<string, { name: string; so: string; body: string }> = {
  receipt: { name: 'Digital receipt', so: 'Rasiidka dijitaalka', body: 'Mahadsanid {{customer}}! Rasiidkaaga {{invoice}} waa ${{total}}. {{business}} — Trusted by SomBill.' },
  debt_reminder: { name: 'Debt reminder', so: 'Xasuusin deyn', body: 'Salaan {{customer}}, deyntaada haray waa ${{balance}}. Fadlan ku bixi EVC Plus. Mahadsanid — {{business}}.' },
  quotation: { name: 'Proforma quotation', so: 'Qiimo-sheeg', body: 'Asc {{customer}}, halkan ka eeg qiimo-sheegga {{quote}} (${{total}}), wuxuu ansax yahay ilaa {{valid}}.' },
  promo: { name: 'New arrivals promo', so: 'Xayaysiis alaab cusub', body: '🔥 Alaab cusub ayaa timid! {{collection}} — ka hel laamaha {{business}}.' },
  po: { name: 'Purchase order to supplier', so: 'Dalab iibsi', body: 'Dear {{supplier}}, please find PO {{po}} attached. Kindly confirm ETA.' },
}

export const dashboardRoutes: FastifyPluginAsyncZod = async (app) => {
  app.addHook('onRequest', app.authenticate)
  const T = { tags: ['Dashboards'] }

  /** Manager / Owner home. */
  app.get('/dashboard/overview', { preHandler: can('reports', 'accounting'), schema: { ...T, summary: 'Owner/Manager home: today vs yesterday, MTD by branch, 30-day trend, payment mix, top products, alerts.', querystring: z.object({ branchId: z.string().uuid().optional() }) } }, async (req) => {
    const org = req.auth.orgId; const br = req.query.branchId
    const bf = br ? sql`and s.branch_id = ${br}` : sql``
    const today = await one(db.execute<{ revenue: number; orders: number; profit: number }>(sql`select coalesce(sum(total),0)::float revenue, count(*)::int orders, coalesce(sum(total - tax - cost),0)::float profit from sales s where org_id = ${org} and status <> 'void' and created_at::date = current_date ${bf}`))
    const yesterday = await one(db.execute<{ revenue: number; orders: number }>(sql`select coalesce(sum(total),0)::float revenue, count(*)::int orders from sales s where org_id = ${org} and status <> 'void' and created_at::date = current_date - 1 ${bf}`))
    const mtd = await one(db.execute<{ revenue: number; profit: number }>(sql`select coalesce(sum(total),0)::float revenue, coalesce(sum(total - tax - cost),0)::float profit from sales s where org_id = ${org} and status <> 'void' and created_at >= date_trunc('month', now()) ${bf}`))
    const branchesMtd = await db.execute(sql`select b.id, b.code, b.name, b.monthly_target::float target, coalesce(sum(s.total),0)::float revenue, count(s.id)::int orders from branches b left join sales s on s.branch_id = b.id and s.status <> 'void' and s.created_at >= date_trunc('month', now()) where b.org_id = ${org} and not b.is_warehouse group by b.id order by revenue desc`)
    const daily = await db.execute(sql`select d::date::text as date, coalesce(sum(s.total),0)::float total, count(s.id)::int orders from generate_series(current_date - 29, current_date, interval '1 day') d left join sales s on s.created_at::date = d::date and s.org_id = ${org} and s.status <> 'void' ${bf} group by d order by d`)
    const hourly = await db.execute(sql`select extract(hour from created_at)::int h, coalesce(sum(total),0)::float sales from sales s where org_id = ${org} and status <> 'void' and created_at::date = current_date ${bf} group by 1 order by 1`)
    const mix = await db.execute(sql`select p.method, coalesce(sum(p.amount),0)::float amount from sale_payments p join sales s on s.id = p.sale_id where s.org_id = ${org} and s.created_at >= date_trunc('month', now()) ${bf} group by 1 order by 2 desc`)
    const top = await db.execute(sql`select pr.id, pr.name, pr.emoji, sum(l.qty)::int qty, sum(l.line_total)::float revenue from sale_lines l join sales s on s.id = l.sale_id join products pr on pr.id = l.product_id where s.org_id = ${org} and s.created_at > now() - interval '30 days' ${bf} group by pr.id order by revenue desc limit 8`)
    const ar = await one(db.execute<{ v: number }>(sql`select coalesce(sum(amount - paid),0)::float v from invoices where org_id = ${org} and kind = 'ar'`))
    const ap = await one(db.execute<{ v: number }>(sql`select coalesce(sum(amount - paid),0)::float v from invoices where org_id = ${org} and kind = 'ap'`))
    const stockValue = await one(db.execute<{ v: number }>(sql`select coalesce(sum(sl.qty * p.cost),0)::float v from stock_levels sl join variants v on v.id = sl.variant_id join products p on p.id = v.product_id where sl.org_id = ${org}`))
    const pending = await one(db.select({ n: sql<number>`count(*)::int` }).from(approvals).where(and(eq(approvals.orgId, org), eq(approvals.status, 'pending'))))
    const pct = (a: number, b: number) => (b ? Math.round(((a - b) / b) * 1000) / 10 : null)
    return { today: { ...today, avgBasket: today.orders ? Math.round((today.revenue / today.orders) * 100) / 100 : 0, vsYesterday: { revenue: pct(today.revenue, yesterday.revenue), orders: pct(today.orders, yesterday.orders) } }, mtd, branches: branchesMtd, daily, hourly, paymentMix: mix, topProducts: top, receivables: ar.v, payables: ap.v, stockValue: stockValue.v, pendingApprovals: pending.n }
  })

  /** Cashier home. */
  app.get('/dashboard/cashier', { preHandler: can('pos'), schema: { ...T, summary: 'Cashier home: my shift, my sales today, hourly, recent receipts.' } }, async (req) => {
    const shift = await db.query.shifts.findFirst({ where: and(eq(shifts.userId, req.auth.userId), eq(shifts.status, 'open')) })
    const mine = await one(db.execute<{ revenue: number; orders: number; items: number }>(sql`select coalesce(sum(total),0)::float revenue, count(*)::int orders, coalesce((select sum(qty) from sale_lines l join sales x on x.id = l.sale_id where x.user_id = ${req.auth.userId} and x.created_at::date = current_date),0)::int items from sales where user_id = ${req.auth.userId} and created_at::date = current_date and status <> 'void'`))
    const hourly = await db.execute(sql`select extract(hour from created_at)::int h, coalesce(sum(total),0)::float sales, count(*)::int orders from sales where user_id = ${req.auth.userId} and created_at::date = current_date group by 1 order by 1`)
    const mix = await db.execute(sql`select p.method, coalesce(sum(p.amount),0)::float amount from sale_payments p join sales s on s.id = p.sale_id where s.user_id = ${req.auth.userId} and s.created_at::date = current_date group by 1`)
    const last14 = await db.execute(sql`select d::date::text as date, coalesce(sum(s.total),0)::float total from generate_series(current_date - 13, current_date, interval '1 day') d left join sales s on s.created_at::date = d::date and s.user_id = ${req.auth.userId} group by d order by d`)
    const recent = await db.execute(sql`select s.id, s.number, s.total, s.status, s.created_at, c.name as customer from sales s left join customers c on c.id = s.customer_id where s.user_id = ${req.auth.userId} order by s.created_at desc limit 10`)
    return { shift: shift ? { ...shift, expectedCash: Math.round((shift.openingFloat + shift.cashSales - shift.cashRefunds - shift.payouts) * 100) / 100 } : null, today: mine, hourly, paymentMix: mix, last14, recent }
  })

  /** Sales rep home. */
  app.get('/dashboard/sales-rep', { preHandler: can('quotes'), schema: { ...T, summary: 'Sales person home: month vs target, commission, pipeline, quotes, customers to chase.' } }, async (req) => {
    const me = await db.query.users.findFirst({ where: eq(users.id, req.auth.userId) })
    const target = me?.limits.target ?? 0; const rate = (me?.limits.commissionPct ?? 2.5) / 100
    const month = await one(db.execute<{ revenue: number; orders: number }>(sql`select coalesce(sum(total),0)::float revenue, count(*)::int orders from sales where user_id = ${req.auth.userId} and status <> 'void' and created_at >= date_trunc('month', now())`))
    const monthly = await db.execute(sql`select to_char(created_at,'YYYY-MM') m, coalesce(sum(total),0)::float revenue from sales where user_id = ${req.auth.userId} and created_at > now() - interval '12 months' group by 1 order by 1`)
    const pipeline = await db.execute(sql`select stage, count(*)::int n, coalesce(sum(value),0)::float value from deals where owner_id = ${req.auth.userId} group by stage`)
    const quotes = await db.execute(sql`select status, count(*)::int n, coalesce(sum(total),0)::float value from quotations where user_id = ${req.auth.userId} group by status`)
    const chase = await db.select({ id: customers.id, name: customers.name, phone: customers.phone, balance: customers.balance, creditLimit: customers.creditLimit }).from(customers).where(and(eq(customers.orgId, req.auth.orgId), sql`${customers.balance} > 0`, sql`(${customers.ownerId} = ${req.auth.userId} or ${customers.type} = 'wholesale')`)).orderBy(desc(customers.balance)).limit(8)
    const team = await db.execute(sql`select u.id, u.name, (u.limits->>'target')::float target, coalesce(sum(s.total),0)::float sales from users u left join sales s on s.user_id = u.id and s.created_at >= date_trunc('month', now()) where u.org_id = ${req.auth.orgId} and u.role = 'sales' group by u.id order by sales desc`)
    return { month: { ...month, target, progress: target ? Math.round((month.revenue / target) * 1000) / 10 : null, commission: Math.round(month.revenue * rate * 100) / 100, commissionRate: rate * 100 }, monthly, pipeline, quotes, toCollect: chase, leaderboard: team }
  })

  /* WhatsApp */
  const W = { tags: ['WhatsApp'] }
  app.get('/whatsapp/templates', { preHandler: can('whatsapp', 'pos'), schema: { ...W, summary: 'Message templates.' } }, async () => WA_TEMPLATES)
  app.get('/whatsapp/messages', { preHandler: can('whatsapp'), schema: { ...W, summary: 'Message log.', querystring: z.object({ template: z.string().optional() }) } }, async (req) =>
    db.select().from(whatsappMessages).where(and(eq(whatsappMessages.orgId, req.auth.orgId), req.query.template ? eq(whatsappMessages.template, req.query.template) : undefined)).orderBy(desc(whatsappMessages.createdAt)).limit(200))
  app.post('/whatsapp/send', { preHandler: can('whatsapp'), schema: { ...W, summary: 'Send a templated (or free-text) WhatsApp message.', body: z.object({ toName: z.string(), phone: z.string(), template: z.string(), vars: z.record(z.string(), z.union([z.string(), z.number()])).default({}), body: z.string().optional(), ref: z.string().optional() }) } }, async (req) => {
    const t = WA_TEMPLATES[req.body.template]
    if (!t && !req.body.body) throw badRequest('template', 'Unknown template and no body')
    const body = req.body.body ?? renderTemplate(t!.body, { customer: req.body.toName, ...req.body.vars })
    const r = await sendWhatsApp(req.body.phone, body)
    const [row] = await db.insert(whatsappMessages).values({ orgId: req.auth.orgId, toName: req.body.toName, phone: req.body.phone, template: req.body.template, body, status: r.ok ? 'sent' : 'failed', ref: req.body.ref, providerId: r.providerId, createdBy: req.auth.userId }).returning()
    return row
  })
  app.post('/whatsapp/debt-reminders', { preHandler: can('whatsapp', 'accounting'), schema: { ...W, summary: 'Bulk debt reminders to every customer with an overdue balance.', body: z.object({ minOverdueDays: z.number().int().min(0).default(1) }) } }, async (req) => {
    const org = await db.query.organizations.findFirst({ where: eq(organizations.id, req.auth.orgId) })
    if (!org) throw notFound('Organization')
    const due = await db.execute<{ id: string; name: string; phone: string | null; balance: number }>(sql`select c.id, c.name, c.phone, c.balance::float from customers c where c.org_id = ${req.auth.orgId} and c.balance > 0 and c.phone is not null
      and exists (select 1 from invoices i where i.customer_id = c.id and i.kind = 'ar' and i.paid < i.amount and current_date - i.due_on >= ${req.body.minOverdueDays})`)
    const sent = []
    for (const c of due) {
      const body = renderTemplate(WA_TEMPLATES.debt_reminder!.body, { customer: c.name, balance: c.balance.toLocaleString('en-US'), business: org.name })
      const r = await sendWhatsApp(c.phone!, body)
      sent.push((await db.insert(whatsappMessages).values({ orgId: req.auth.orgId, toName: c.name, phone: c.phone!, template: 'debt_reminder', body, status: r.ok ? 'sent' : 'failed', providerId: r.providerId, createdBy: req.auth.userId }).returning())[0])
    }
    return { count: sent.length, messages: sent }
  })
}
