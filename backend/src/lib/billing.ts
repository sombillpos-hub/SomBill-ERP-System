/**
 * Subscription & Billing engine: plan limits, usage, proration quotes, invoices, collection,
 * renewals and dunning. Used by modules/billing.ts (tenant owner), modules/billing-admin.ts
 * (Super Admin) and the limit guards in org/catalog routes.
 */
import { and, eq, gte, inArray, lte, ne, sql } from 'drizzle-orm'
import { db, type DbOrTx } from '../db/index.js'
import {
  addons, billingMethods, billingPayments, branches, branchLicenses, dunningCases, licenseDevices, organizations, plans, products,
  subscriptionAddons, subscriptionInvoices, subscriptions, users, whatsappMessages,
} from '../db/schema.js'
import { AppError, notFound } from './errors.js'
import { notify, logActivity } from './notify.js'
import { charge, type PayKind } from './payments.js'
import { addDays, daysBetween, round2, today } from './util.js'

export type LimitKey = 'branches' | 'users' | 'products' | 'storageGb' | 'whatsapp' | 'terminals'
export type Cycle = 'monthly' | 'yearly'
export interface Line { en: string; so: string; qty: number; unit: number; amount: number; addonId?: string }
type Sub = typeof subscriptions.$inferSelect
type Plan = typeof plans.$inferSelect

const TERMINALS: Record<string, number | null> = { starter: 2, pro: 10, enterprise: null }
export const RETRY_DAYS = [1, 3, 5]
export const SUSPEND_AFTER_DAYS = 10

export const ADDON_CATALOG = [
  { id: 'branch', name: 'Extra branch license', nameSo: 'Liisan laan dheeraad ah', price: 15, per: 'month', grants: { branches: 1, users: 2, terminals: 2 } },
  { id: 'users5', name: 'User pack ×5', nameSo: 'Xirmo 5 isticmaale', price: 10, per: 'month', grants: { users: 5 } },
  { id: 'wa1000', name: 'WhatsApp credits ×1,000', nameSo: '1,000 fariimo WhatsApp', price: 8, per: 'once', grants: { whatsapp: 1000 } },
  { id: 'storage10', name: 'Storage +10 GB', nameSo: 'Kayd +10 GB', price: 5, per: 'month', grants: { storageGb: 10 } },
  { id: 'ai', name: 'AI Insights', nameSo: 'Falanqayn AI', price: 19, per: 'month', grants: {} },
  { id: 'offline', name: 'Offline POS Pro', nameSo: 'POS Offline Pro', price: 9, per: 'month', grants: {} },
  { id: 'support', name: 'Priority support 24/7', nameSo: 'Taageero degdeg 24/7', price: 25, per: 'month', grants: {} },
] as const

/* ───────── reading state ───────── */
export async function getSubscription(tx: DbOrTx, orgId: string): Promise<Sub> {
  const s = await tx.query.subscriptions.findFirst({ where: eq(subscriptions.orgId, orgId) })
  if (s) return s
  // Lazily create one for tenants provisioned before the billing module existed.
  const org = await tx.query.organizations.findFirst({ where: eq(organizations.id, orgId) })
  if (!org) throw notFound('Organization')
  const start = today()
  const [row] = await tx.insert(subscriptions).values({
    orgId, planId: org.planId, cycle: org.billingCycle === 'yearly' ? 'yearly' : 'monthly', status: org.status === 'trial' ? 'trialing' : org.status === 'suspended' ? 'suspended' : 'active',
    currentPeriodStart: start, currentPeriodEnd: addDays(start, 30), trialEndsAt: org.status === 'trial' ? addDays(start, 14) : null,
  }).onConflictDoNothing().returning()
  return row ?? (await tx.query.subscriptions.findFirst({ where: eq(subscriptions.orgId, orgId) }))!
}

export const priceOf = (p: Plan, c: Cycle) => (c === 'yearly' ? p.yearly : p.monthly)
export const monthlyOf = (p: Plan, c: Cycle) => (c === 'yearly' ? round2(p.yearly / 12) : p.monthly)

export async function ownedAddons(tx: DbOrTx, orgId: string) {
  return tx.select({ id: addons.id, name: addons.name, nameSo: addons.nameSo, price: addons.price, per: addons.per, grants: addons.grants, qty: subscriptionAddons.qty })
    .from(subscriptionAddons).innerJoin(addons, eq(addons.id, subscriptionAddons.addonId)).where(eq(subscriptionAddons.orgId, orgId))
}
export const recurringOf = (owned: { price: number; per: string; qty: number }[]) => round2(owned.filter((a) => a.per === 'month').reduce((s, a) => s + a.price * a.qty, 0))

/** Plan limits plus every add-on grant. null = unlimited. */
export async function limitsFor(tx: DbOrTx, orgId: string) {
  const sub = await getSubscription(tx, orgId)
  const plan = (await tx.query.plans.findFirst({ where: eq(plans.id, sub.planId) }))!
  const owned = await ownedAddons(tx, orgId)
  const base: Record<LimitKey, number | null> = { branches: plan.limits.branches, users: plan.limits.users, products: plan.limits.products, storageGb: plan.limits.storageGb, whatsapp: plan.limits.whatsapp, terminals: TERMINALS[plan.id] ?? null }
  // one-off WhatsApp top-ups bought this month
  const [{ wa }] = (await tx.execute(sql`select coalesce(sum((l->>'qty')::int),0)::int as wa from ${subscriptionInvoices} i, jsonb_array_elements(i.lines) l
    where i.org_id = ${orgId} and i.kind = 'addon' and i.status = 'paid' and l->>'addonId' = 'wa1000' and i.issued_on >= date_trunc('month', now())`)) as unknown as [{ wa: number }]
  const out = { ...base }
  for (const k of Object.keys(out) as LimitKey[]) {
    if (out[k] === null) continue
    for (const a of owned) if (a.per === 'month') out[k] = (out[k] as number) + ((a.grants as Record<string, number>)[k] ?? 0) * a.qty
  }
  if (out.whatsapp !== null) out.whatsapp += wa * 1000
  return { sub, plan, owned, limits: out }
}

export async function usageFor(tx: DbOrTx, orgId: string): Promise<Record<LimitKey, number>> {
  const c = async (q: Promise<{ n: number }[]>) => (await q)[0]?.n ?? 0
  const [br, us, pr, term, wa] = await Promise.all([
    c(tx.select({ n: sql<number>`count(*)::int` }).from(branches).where(and(eq(branches.orgId, orgId), eq(branches.status, 'open')))),
    c(tx.select({ n: sql<number>`count(*)::int` }).from(users).where(and(eq(users.orgId, orgId), ne(users.status, 'disabled')))),
    c(tx.select({ n: sql<number>`count(*)::int` }).from(products).where(and(eq(products.orgId, orgId), ne(products.status, 'archived')))),
    c(tx.select({ n: sql<number>`count(*)::int` }).from(licenseDevices).where(eq(licenseDevices.orgId, orgId))),
    c(tx.select({ n: sql<number>`count(*)::int` }).from(whatsappMessages).where(and(eq(whatsappMessages.orgId, orgId), gte(whatsappMessages.createdAt, sql`date_trunc('month', now())`)))),
  ])
  return { branches: br, users: us, products: pr, terminals: term, whatsapp: wa, storageGb: round2(0.4 + pr * 0.012) }
}

/** Throws 402 plan_limit when adding `adding` more of `key` would exceed the plan. */
export async function assertWithinLimit(tx: DbOrTx, orgId: string, key: LimitKey, adding = 1) {
  const { limits, plan } = await limitsFor(tx, orgId)
  const lim = limits[key]
  if (lim === null) return
  const used = (await usageFor(tx, orgId))[key]
  if (used + adding > lim) {
    throw new AppError(402, 'plan_limit', `Your ${plan.name} plan allows ${lim} ${key}. Buy an add-on or upgrade.`, {
      key, limit: lim, used, plan: plan.id, suggestions: { addon: key === 'branches' || key === 'terminals' ? 'branch' : key === 'users' ? 'users5' : key === 'whatsapp' ? 'wa1000' : key === 'storageGb' ? 'storage10' : null, upgradeTo: plan.id === 'starter' ? 'pro' : 'enterprise' },
    })
  }
}

/** Blocks writes for suspended tenants (read-only mode). */
export async function assertNotSuspended(tx: DbOrTx, orgId: string) {
  const s = await getSubscription(tx, orgId)
  if (s.status === 'suspended') throw new AppError(402, 'account_suspended', 'Account suspended for non-payment. Pay the open invoice to restore access.')
}

/* ───────── proration ───────── */
export function quoteChange(sub: Sub, from: Plan, to: Plan, toCycle: Cycle, recurring: number, on = today()) {
  const days = Math.max(1, daysBetween(sub.currentPeriodStart, sub.currentPeriodEnd))
  const left = Math.max(0, daysBetween(on, sub.currentPeriodEnd))
  const frac = left / days
  const fromCycle = sub.cycle as Cycle
  const same = from.id === to.id && fromCycle === toCycle
  const isUp = monthlyOf(to, toCycle) > monthlyOf(from, fromCycle) || (toCycle === 'yearly' && fromCycle === 'monthly' && to.id === from.id)
  const nextAmount = round2(priceOf(to, toCycle) + recurring)
  if (same) return { kind: 'same' as const, credit: 0, charge: 0, dueNow: 0, nextAmount, effective: sub.currentPeriodEnd, daysLeft: left, lines: [] as Line[] }
  if (sub.status === 'trialing') {
    const amt = priceOf(to, toCycle)
    return { kind: 'start' as const, credit: 0, charge: amt, dueNow: amt, nextAmount, effective: on, daysLeft: left, lines: [{ en: `${to.name} — first ${toCycle === 'yearly' ? 'year' : 'month'}`, so: `${to.name} — ${toCycle === 'yearly' ? 'sanadka koowaad' : 'bisha koowaad'}`, qty: 1, unit: amt, amount: amt }] }
  }
  if (!isUp) return { kind: 'downgrade' as const, credit: 0, charge: 0, dueNow: 0, nextAmount, effective: sub.currentPeriodEnd, daysLeft: left, lines: [] as Line[] }
  const credit = round2(priceOf(from, fromCycle) * frac)
  const chargeAmt = toCycle === 'yearly' ? priceOf(to, toCycle) : round2(priceOf(to, toCycle) * frac)
  const lines: Line[] = [
    { en: `${to.name} — ${toCycle === 'yearly' ? 'yearly' : `prorated ${left} days`}`, so: `${to.name} — ${toCycle === 'yearly' ? 'sanadle' : `qayb ${left} maalmood`}`, qty: 1, unit: chargeAmt, amount: chargeAmt },
    { en: `Unused time on ${from.name}`, so: `Waqtiga aan la isticmaalin ee ${from.name}`, qty: 1, unit: -credit, amount: -credit },
  ]
  return { kind: 'upgrade' as const, credit, charge: chargeAmt, dueNow: Math.max(0, round2(chargeAmt - credit)), nextAmount, effective: on, daysLeft: left, lines }
}

/* ───────── invoices ───────── */
export async function createInvoice(tx: DbOrTx, orgId: string, o: { planId: string; lines: Line[]; kind: string; credit?: number; periodStart?: string; periodEnd?: string; cycle?: string; dueInDays?: number }) {
  const subtotal = round2(o.lines.reduce((s, l) => s + l.amount, 0))
  const credit = round2(Math.min(Math.max(0, subtotal), o.credit ?? 0))
  // a negative subtotal (downgrade-like proration) becomes account credit instead of a negative invoice
  if (subtotal < 0) await tx.update(subscriptions).set({ credit: sql`${subscriptions.credit} + ${-subtotal}` }).where(eq(subscriptions.orgId, orgId))
  const [{ n }] = (await tx.execute(sql`select nextval('billing_invoice_seq')::int as n`)) as unknown as [{ n: number }]
  const issued = today()
  const [inv] = await tx.insert(subscriptionInvoices).values({
    orgId, number: `SB-${issued.slice(0, 4)}-${n}`, planId: o.planId, lines: o.lines, subtotal, credit, amount: Math.max(0, round2(subtotal - credit)), status: 'open',
    cycle: o.cycle === 'yearly' ? 'Yearly' : 'Monthly', issuedOn: issued, dueOn: addDays(issued, o.dueInDays ?? 0), periodStart: o.periodStart ?? issued, periodEnd: o.periodEnd ?? null, kind: o.kind,
  }).returning()
  if (credit > 0) await tx.update(subscriptions).set({ credit: sql`greatest(${subscriptions.credit} - ${credit}, 0)` }).where(eq(subscriptions.orgId, orgId))
  return inv!
}

export interface PayWith { methodId?: string; kind?: PayKind; msisdn?: string }

async function resolveMethod(orgId: string, w: PayWith) {
  if (w.methodId) {
    const m = await db.query.billingMethods.findFirst({ where: and(eq(billingMethods.id, w.methodId), eq(billingMethods.orgId, orgId)) })
    if (!m) throw notFound('Payment method')
    return { methodId: m.id, kind: m.kind as PayKind, msisdn: m.msisdn, token: m.providerToken }
  }
  if (w.kind) return { methodId: null, kind: w.kind, msisdn: w.msisdn ?? null, token: null }
  const d = await db.query.billingMethods.findFirst({ where: and(eq(billingMethods.orgId, orgId), eq(billingMethods.isDefault, true)) })
  if (!d) throw new AppError(400, 'no_payment_method', 'Add a payment method first')
  return { methodId: d.id, kind: d.kind as PayKind, msisdn: d.msisdn, token: d.providerToken }
}

/**
 * Collect an invoice. The gateway call happens OUTSIDE any DB transaction; the result is then
 * settled atomically (payment row, invoice status, dunning case, subscription status, side-effects).
 */
export async function collectInvoice(orgId: string, invoiceId: string, w: PayWith, onPaid?: (tx: DbOrTx) => Promise<void>) {
  const inv = await db.query.subscriptionInvoices.findFirst({ where: and(eq(subscriptionInvoices.id, invoiceId), eq(subscriptionInvoices.orgId, orgId)) })
  if (!inv) throw notFound('Invoice')
  if (inv.status === 'paid') throw new AppError(409, 'already_paid', 'Invoice is already paid')
  const m = await resolveMethod(orgId, w)
  const result = inv.amount <= 0
    ? { status: 'succeeded' as const, provider: 'credit', providerRef: 'CREDIT' }
    : await charge({ kind: m.kind, msisdn: m.msisdn, token: m.token, amount: inv.amount, currency: 'USD', reference: inv.number, description: `SomBill ${inv.number}` })

  return db.transaction(async (tx) => {
    const [payment] = await tx.insert(billingPayments).values({
      orgId, invoiceId, methodId: m.methodId, kind: m.kind, msisdn: m.msisdn, amount: inv.amount, status: result.status, provider: result.provider,
      providerRef: result.providerRef, failureCode: result.failureCode, failureMessage: result.failureMessage, settledAt: result.status === 'pending' ? null : new Date(),
    }).returning()
    if (result.status === 'succeeded') await markPaid(tx, orgId, inv.id, m.kind, result.providerRef ?? null, onPaid)
    else if (result.status === 'failed') await markFailed(tx, orgId, inv.id, result.failureMessage ?? 'Payment failed')
    else await tx.update(subscriptionInvoices).set({ status: 'pending', method: m.kind }).where(eq(subscriptionInvoices.id, inv.id))
    return { payment: payment!, invoice: (await tx.query.subscriptionInvoices.findFirst({ where: eq(subscriptionInvoices.id, inv.id) }))! }
  })
}

export async function markPaid(tx: DbOrTx, orgId: string, invoiceId: string, method: string, ref: string | null, onPaid?: (tx: DbOrTx) => Promise<void>) {
  const [inv] = await tx.update(subscriptionInvoices).set({ status: 'paid', method, ref, paidAt: new Date() }).where(eq(subscriptionInvoices.id, invoiceId)).returning()
  await fulfil(tx, orgId, inv!)
  await tx.update(dunningCases).set({ stage: 'recovered', closedAt: new Date(), nextRetryOn: null }).where(eq(dunningCases.invoiceId, invoiceId))
  const sub = await getSubscription(tx, orgId)
  if (sub.status === 'past_due' || sub.status === 'suspended') {
    const open = await tx.select({ n: sql<number>`count(*)::int` }).from(subscriptionInvoices).where(and(eq(subscriptionInvoices.orgId, orgId), inArray(subscriptionInvoices.status, ['open', 'failed', 'overdue'])))
    if (!open[0]?.n) {
      await tx.update(subscriptions).set({ status: 'active', pastDueSince: null, updatedAt: new Date() }).where(eq(subscriptions.orgId, orgId))
      await tx.update(organizations).set({ status: 'active' }).where(eq(organizations.id, orgId))
    }
  }
  if (onPaid) await onPaid(tx)
  await syncMrr(tx, orgId)
  await notify(tx, { orgId, kind: 'payment', title: 'Payment received — thank you', body: `Invoice paid via ${method.toUpperCase()}${ref ? ` · ${ref}` : ''}`, roles: ['owner'], link: '/billing/invoices' })
}

/**
 * Apply what an invoice paid for. Driven by the invoice itself (kind, planId, lines), so it works the same whether the
 * money arrives immediately, on a later "Pay now", via a gateway webhook or after a dunning retry.
 */
async function fulfil(tx: DbOrTx, orgId: string, inv: typeof subscriptionInvoices.$inferSelect) {
  if (inv.kind === 'addon') {
    for (const l of inv.lines as Line[]) {
      if (!l.addonId) continue
      const a = await tx.query.addons.findFirst({ where: eq(addons.id, l.addonId) })
      if (!a) continue
      if (a.per === 'month') {
        await tx.insert(subscriptionAddons).values({ orgId, addonId: a.id, qty: l.qty }).onConflictDoUpdate({ target: [subscriptionAddons.orgId, subscriptionAddons.addonId], set: { qty: sql`${subscriptionAddons.qty} + ${l.qty}` } })
      }
      if (a.id === 'branch') await tx.insert(branchLicenses).values(Array.from({ length: l.qty }, () => ({ orgId, key: licenseKey(), source: 'addon', status: 'unassigned', seats: 2 })))
    }
  } else if (inv.kind === 'upgrade' || inv.kind === 'first') {
    const sub = await getSubscription(tx, orgId)
    const cycle = inv.cycle.toLowerCase() === 'yearly' ? 'yearly' : 'monthly'
    const newPeriod = inv.periodEnd && inv.periodEnd !== sub.currentPeriodEnd ? { currentPeriodStart: inv.periodStart ?? today(), currentPeriodEnd: inv.periodEnd } : {}
    await tx.update(subscriptions).set({ planId: inv.planId, cycle, status: 'active', trialEndsAt: null, scheduledPlanId: null, scheduledCycle: null, cancelAtPeriodEnd: false, ...newPeriod, updatedAt: new Date() }).where(eq(subscriptions.orgId, orgId))
    await tx.update(organizations).set({ status: 'active', trialEndsAt: null }).where(eq(organizations.id, orgId))
  }
}

export async function markFailed(tx: DbOrTx, orgId: string, invoiceId: string, reason: string) {
  await tx.update(subscriptionInvoices).set({ status: 'failed' }).where(eq(subscriptionInvoices.id, invoiceId))
  const t = today()
  const existing = await tx.query.dunningCases.findFirst({ where: eq(dunningCases.invoiceId, invoiceId) })
  if (!existing) await tx.insert(dunningCases).values({ orgId, invoiceId, stage: 'retry1', attempts: 1, nextRetryOn: addDays(t, RETRY_DAYS[0]!), lastError: reason, openedOn: t })
  else await tx.update(dunningCases).set({ lastError: reason }).where(eq(dunningCases.id, existing.id))
  await tx.update(subscriptions).set({ status: 'past_due', pastDueSince: sql`coalesce(${subscriptions.pastDueSince}, ${t}::date)`, updatedAt: new Date() }).where(and(eq(subscriptions.orgId, orgId), inArray(subscriptions.status, ['active', 'trialing', 'past_due'])))
  await notify(tx, { orgId, kind: 'billing', title: 'Payment failed', body: `${reason}. We'll retry automatically — or pay now to avoid suspension.`, roles: ['owner'], link: '/billing/invoices' })
}

/** organizations.mrr mirrors the subscription for the Super Admin KPIs. */
export async function syncMrr(tx: DbOrTx, orgId: string) {
  const sub = await getSubscription(tx, orgId)
  const plan = (await tx.query.plans.findFirst({ where: eq(plans.id, sub.planId) }))!
  const rec = recurringOf(await ownedAddons(tx, orgId))
  const mrr = sub.status === 'active' || sub.status === 'past_due' ? round2(monthlyOf(plan, sub.cycle as Cycle) + rec) : 0
  await tx.update(organizations).set({ mrr, planId: sub.planId, billingCycle: sub.cycle }).where(eq(organizations.id, orgId))
  return mrr
}

/* ───────── licenses ───────── */
export const licenseKey = () => 'SB-' + Array.from({ length: 4 }, () => Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('')).join('-')

/* ───────── scheduled jobs (call daily: scripts/billing-cron.ts or POST /platform/billing/run) ───────── */
export async function runRenewals(on = today()) {
  const due = await db.select().from(subscriptions).where(and(lte(subscriptions.currentPeriodEnd, on), inArray(subscriptions.status, ['active', 'trialing', 'past_due'])))
  const trialsDue = await db.select().from(subscriptions).where(and(eq(subscriptions.status, 'trialing'), lte(subscriptions.trialEndsAt, on)))
  const report = { renewed: 0, failed: 0, canceled: 0, trialsConverted: 0 }
  for (const s of [...new Map([...due, ...trialsDue].map((x) => [x.id, x])).values()]) {
    if (s.cancelAtPeriodEnd) {
      await db.transaction(async (tx) => {
        await tx.update(subscriptions).set({ status: 'canceled', updatedAt: new Date() }).where(eq(subscriptions.id, s.id))
        await tx.update(organizations).set({ status: 'suspended', mrr: 0 }).where(eq(organizations.id, s.orgId))
        await logActivity(tx, { orgId: s.orgId, action: 'subscription.canceled', module: 'Billing', severity: 'warning' })
      })
      report.canceled++; continue
    }
    const planId = s.scheduledPlanId ?? s.planId
    const cycle = (s.scheduledCycle ?? s.cycle) as Cycle
    const plan = (await db.query.plans.findFirst({ where: eq(plans.id, planId) }))!
    const owned = await ownedAddons(db, s.orgId)
    const start = s.status === 'trialing' ? on : s.currentPeriodEnd
    const end = addDays(start, cycle === 'yearly' ? 365 : 30)
    const lines: Line[] = [{ en: `${plan.name} — ${cycle}`, so: `${plan.name} — ${cycle === 'yearly' ? 'sanadle' : 'bille'}`, qty: 1, unit: priceOf(plan, cycle), amount: priceOf(plan, cycle) }]
    for (const a of owned) if (a.per === 'month') lines.push({ en: `Add-on · ${a.name}`, so: `Dheeri · ${a.nameSo}`, qty: a.qty, unit: a.price, amount: round2(a.price * a.qty * (cycle === 'yearly' ? 12 : 1)) })
    const inv = await db.transaction(async (tx) => {
      await tx.update(subscriptions).set({ planId, cycle, scheduledPlanId: null, scheduledCycle: null, currentPeriodStart: start, currentPeriodEnd: end, updatedAt: new Date() }).where(eq(subscriptions.id, s.id))
      return createInvoice(tx, s.orgId, { planId, lines, kind: s.status === 'trialing' ? 'first' : 'renewal', credit: s.credit, periodStart: start, periodEnd: end, cycle, dueInDays: 0 })
    })
    const hasMethod = await db.query.billingMethods.findFirst({ where: and(eq(billingMethods.orgId, s.orgId), eq(billingMethods.isDefault, true)) })
    if (s.autopay && hasMethod) {
      const r = await collectInvoice(s.orgId, inv.id, {}, async (tx) => { await tx.update(subscriptions).set({ status: 'active' }).where(eq(subscriptions.id, s.id)) })
      if (r.invoice.status === 'paid') { report.renewed++; if (s.status === 'trialing') report.trialsConverted++ } else report.failed++
    } else {
      await db.transaction((tx) => markFailed(tx, s.orgId, inv.id, hasMethod ? 'Autopay is off' : 'No payment method on file'))
      report.failed++
    }
  }
  return report
}

export async function runDunning(on = today()) {
  const cases = await db.select().from(dunningCases).where(and(inArray(dunningCases.stage, ['retry1', 'retry2', 'final']), lte(dunningCases.nextRetryOn, on)))
  const report = { retried: 0, recovered: 0, suspended: 0 }
  for (const c of cases) {
    report.retried++
    const r = await collectInvoice(c.orgId, c.invoiceId, {}).catch(() => null)
    if (r?.invoice.status === 'paid') { report.recovered++; continue }
    const next = c.stage === 'retry1' ? 'retry2' : c.stage === 'retry2' ? 'final' : 'suspended'
    await db.transaction(async (tx) => {
      await tx.update(dunningCases).set({ stage: next, attempts: c.attempts + 1, nextRetryOn: next === 'suspended' ? null : addDays(c.openedOn, next === 'retry2' ? RETRY_DAYS[1]! : RETRY_DAYS[2]!) }).where(eq(dunningCases.id, c.id))
      if (next === 'suspended') {
        await tx.update(subscriptions).set({ status: 'suspended', updatedAt: new Date() }).where(eq(subscriptions.orgId, c.orgId))
        await tx.update(organizations).set({ status: 'suspended' }).where(eq(organizations.id, c.orgId))
        await notify(tx, { orgId: c.orgId, kind: 'billing', title: 'Account suspended', body: 'POS and selling are locked until the open invoice is paid. Your data is safe.', roles: ['owner'], link: '/suspended' })
        report.suspended++
      }
    })
  }
  return report
}
