/**
 * Subscription & Billing API.
 *  - /billing/*            tenant owner: plan, usage & limits, upgrades with proration, add-ons, branch licenses + devices,
 *                          invoices, EVC/Zaad/eDahab/Sahal/card/bank payments, autopay, cancel/resume, coupons
 *  - /billing/devices/pair any tenant user (POS terminal pairing with a 6-digit code)
 *  - /billing/webhooks/:provider  gateway callbacks (HMAC-signed, no JWT)
 *  - /platform/billing/*   Super Admin: revenue (MRR/ARR/churn), subscriptions, dunning, coupons, run renewals
 */
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { z } from 'zod'
import { and, asc, count, desc, eq, gte, ilike, inArray, isNull, or, sql, sum } from 'drizzle-orm'
import { db } from '../db/index.js'
import {
  addons, billingMethods, billingPayments, branches, branchLicenses, coupons, dunningCases, licenseDevices, organizations, pairingCodes, plans,
  subscriptionAddons, subscriptionInvoices, subscriptions,
} from '../db/schema.js'
import {
  assertWithinLimit, collectInvoice, createInvoice, getSubscription, licenseKey, limitsFor, markFailed, markPaid, monthlyOf, priceOf, quoteChange,
  recurringOf, runDunning, runRenewals, syncMrr, usageFor, type Cycle, type Line, type LimitKey,
} from '../lib/billing.js'
import { AppError, badRequest, conflict, notFound } from '../lib/errors.js'
import { logActivity } from '../lib/notify.js'
import { MOBILE, normalizeMsisdn, verifyWebhook } from '../lib/payments.js'
import { addDays, daysBetween, paginate, round2, today } from '../lib/util.js'
import { can, roles, superAdmin } from '../plugins/auth.js'

const T = { tags: ['Billing'] }
const uuidP = z.object({ id: z.string().uuid() })
const planId = z.enum(['starter', 'pro', 'enterprise'])
const cycle = z.enum(['monthly', 'yearly'])
const payKind = z.enum(['evc', 'zaad', 'edahab', 'sahal', 'card', 'bank'])
const payWith = { methodId: z.string().uuid().optional(), kind: payKind.optional(), msisdn: z.string().optional() }

async function planOf(id: string) {
  const p = await db.query.plans.findFirst({ where: eq(plans.id, id) })
  if (!p) throw notFound('Plan')
  return p
}

/** Would the tenant's current usage fit inside `target` plan (+ their add-ons)? Returns the keys that don't. */
async function overLimitsOn(orgId: string, target: typeof plans.$inferSelect) {
  const { owned } = await limitsFor(db, orgId)
  const used = await usageFor(db, orgId)
  const out: { key: LimitKey; used: number; limit: number }[] = []
  for (const k of ['branches', 'users', 'products'] as const) {
    const base = target.limits[k]
    if (base === null) continue
    const lim = base + owned.reduce((s, a) => s + (a.per === 'month' ? ((a.grants as Record<string, number>)[k] ?? 0) * a.qty : 0), 0)
    if (used[k] > lim) out.push({ key: k, used: used[k], limit: lim })
  }
  return out
}

/* ═══════════════════════ tenant owner ═══════════════════════ */
export const billingRoutes: FastifyPluginAsyncZod = async (app) => {
  // Webhooks are called by the payment gateway — no JWT, HMAC signature instead.
  app.post('/webhooks/:provider', { schema: { ...T, summary: 'Payment gateway callback (header x-sombill-signature = HMAC-SHA256 of the JSON body).', params: z.object({ provider: z.string() }), body: z.object({ reference: z.string(), status: z.enum(['succeeded', 'failed']), providerRef: z.string().optional(), message: z.string().optional() }) } }, async (req) => {
    if (!verifyWebhook(JSON.stringify(req.body), req.headers['x-sombill-signature'] as string | undefined)) throw new AppError(401, 'bad_signature', 'Invalid webhook signature')
    const inv = await db.query.subscriptionInvoices.findFirst({ where: eq(subscriptionInvoices.number, req.body.reference) })
    if (!inv) throw notFound('Invoice')
    if (inv.status === 'paid') return { ok: true, duplicate: true }
    await db.transaction(async (tx) => {
      await tx.update(billingPayments).set({ status: req.body.status, providerRef: req.body.providerRef, failureMessage: req.body.message, settledAt: new Date() }).where(and(eq(billingPayments.invoiceId, inv.id), eq(billingPayments.status, 'pending')))
      if (req.body.status === 'succeeded') await markPaid(tx, inv.orgId, inv.id, inv.method ?? req.params.provider, req.body.providerRef ?? null)
      else await markFailed(tx, inv.orgId, inv.id, req.body.message ?? 'Payment failed')
    })
    return { ok: true }
  })

  const authed: FastifyPluginAsyncZod = async (r) => {
    r.addHook('onRequest', app.authenticate)

    // POS terminals pair with a code shown on the owner's Licenses page; the device's signed-in user does this.
    r.post('/devices/pair', { preHandler: can(), schema: { ...T, summary: 'Pair a POS terminal / tablet with a branch license using a 6-digit code.', body: z.object({ code: z.string().regex(/^\d{6}$/), name: z.string().min(2), kind: z.enum(['pos', 'tablet', 'phone']).default('pos'), fingerprint: z.string().optional() }) } }, async (req, reply) => {
      const orgId = req.auth.orgId
      const pc = await db.query.pairingCodes.findFirst({ where: and(eq(pairingCodes.code, req.body.code), eq(pairingCodes.orgId, orgId), isNull(pairingCodes.usedAt)) })
      if (!pc || pc.expiresAt < new Date()) throw badRequest('invalid_code', 'Pairing code is invalid or expired')
      await assertWithinLimit(db, orgId, 'terminals')
      const lic = (await db.query.branchLicenses.findFirst({ where: eq(branchLicenses.id, pc.licenseId) }))!
      const [{ n }] = (await db.select({ n: count() }).from(licenseDevices).where(eq(licenseDevices.licenseId, lic.id))) as [{ n: number }]
      if (n >= lic.seats) throw new AppError(402, 'license_seats_full', `This branch license has ${lic.seats} device seats — all in use.`, { seats: lic.seats })
      const dev = await db.transaction(async (tx) => {
        await tx.update(pairingCodes).set({ usedAt: new Date() }).where(eq(pairingCodes.code, pc.code))
        const [d] = await tx.insert(licenseDevices).values({ orgId, licenseId: lic.id, name: req.body.name, kind: req.body.kind, fingerprint: req.body.fingerprint, lastSeenAt: new Date() }).returning()
        await logActivity(tx, { orgId, userId: req.auth.userId, action: 'Paired device', module: 'Billing', target: req.body.name })
        return d!
      })
      reply.code(201)
      return dev
    })

    /* everything below: owner only */
    const ownerOnly: FastifyPluginAsyncZod = async (o) => {
      o.addHook('preHandler', roles())

      o.get('/summary', { schema: { ...T, summary: 'Subscription overview: plan, status, renewal, next invoice, limits vs usage, add-ons, open invoices.' } }, async (req) => {
        const orgId = req.auth.orgId
        const { sub, plan, owned, limits } = await limitsFor(db, orgId)
        const usage = await usageFor(db, orgId)
        const recurring = recurringOf(owned)
        const amount = round2(priceOf(plan, sub.cycle as Cycle) + recurring * (sub.cycle === 'yearly' ? 12 : 1))
        const open = await db.select().from(subscriptionInvoices).where(and(eq(subscriptionInvoices.orgId, orgId), inArray(subscriptionInvoices.status, ['open', 'failed', 'overdue', 'pending']))).orderBy(desc(subscriptionInvoices.issuedOn))
        const method = await db.query.billingMethods.findFirst({ where: and(eq(billingMethods.orgId, orgId), eq(billingMethods.isDefault, true)) })
        return {
          subscription: sub, plan, addons: owned, limits, usage, recurring, mrr: round2(monthlyOf(plan, sub.cycle as Cycle) + recurring),
          daysLeft: daysBetween(today(), sub.currentPeriodEnd), trialDaysLeft: sub.trialEndsAt ? Math.max(0, daysBetween(today(), sub.trialEndsAt)) : null,
          nextInvoice: { date: sub.currentPeriodEnd, amount, credit: Math.min(sub.credit, amount), total: round2(Math.max(0, amount - sub.credit)), planId: sub.scheduledPlanId ?? sub.planId },
          openInvoices: open, defaultMethod: method ?? null,
          warnings: (Object.keys(limits) as LimitKey[]).filter((k) => limits[k] !== null && usage[k] / (limits[k] as number) >= 0.9).map((k) => ({ key: k, used: usage[k], limit: limits[k] })),
        }
      })

      o.get('/plans', { schema: { ...T, summary: 'Plan catalogue with the price for each cycle and whether current usage fits.' } }, async (req) => {
        const sub = await getSubscription(db, req.auth.orgId)
        const all = await db.select().from(plans).where(eq(plans.active, true)).orderBy(asc(plans.monthly))
        return Promise.all(all.map(async (p) => ({ ...p, current: p.id === sub.planId, fits: (await overLimitsOn(req.auth.orgId, p)).length === 0, blockers: await overLimitsOn(req.auth.orgId, p) })))
      })

      o.get('/usage', { schema: { ...T, summary: 'Usage vs limits (branches, users, products, storage, WhatsApp this month, terminals).' } }, async (req) => {
        const { limits } = await limitsFor(db, req.auth.orgId)
        const usage = await usageFor(db, req.auth.orgId)
        return (Object.keys(limits) as LimitKey[]).map((k) => ({ key: k, used: usage[k], limit: limits[k], pct: limits[k] ? round2((usage[k] / (limits[k] as number)) * 100) : null }))
      })

      o.post('/quote', { schema: { ...T, summary: 'Preview a plan / cycle change: proration credit, amount due now, next renewal.', body: z.object({ planId, cycle }) } }, async (req) => {
        const { sub, plan, owned } = await limitsFor(db, req.auth.orgId)
        const to = await planOf(req.body.planId)
        const q = quoteChange(sub, plan, to, req.body.cycle, recurringOf(owned))
        const blockers = await overLimitsOn(req.auth.orgId, to)
        return { ...q, accountCredit: sub.credit, totalDueNow: round2(Math.max(0, q.dueNow - sub.credit)), blockers }
      })

      o.post('/change-plan', { schema: { ...T, summary: 'Upgrade now (prorated, charged immediately) or schedule a downgrade for the renewal date.', body: z.object({ planId, cycle, ...payWith }) } }, async (req, reply) => {
        const orgId = req.auth.orgId
        const { sub, plan, owned } = await limitsFor(db, orgId)
        if (sub.status === 'canceled') throw conflict('canceled', 'Subscription is canceled — resume it first')
        const to = await planOf(req.body.planId)
        const blockers = await overLimitsOn(orgId, to)
        if (blockers.length) throw new AppError(409, 'usage_exceeds_plan', `Current usage does not fit ${to.name}. Remove ${blockers.map((b) => b.key).join(', ')} first.`, { blockers })
        const q = quoteChange(sub, plan, to, req.body.cycle, recurringOf(owned))
        if (q.kind === 'same') throw conflict('same_plan', 'Already on this plan')
        if (q.kind === 'downgrade') {
          const [row] = await db.update(subscriptions).set({ scheduledPlanId: to.id, scheduledCycle: req.body.cycle, updatedAt: new Date() }).where(eq(subscriptions.orgId, orgId)).returning()
          await logActivity(db, { orgId, userId: req.auth.userId, action: 'Scheduled downgrade', module: 'Billing', target: `${plan.name} → ${to.name} on ${sub.currentPeriodEnd}` })
          return { scheduled: true, effective: sub.currentPeriodEnd, subscription: row }
        }
        const start = today()
        const newEnd = q.kind === 'start' || req.body.cycle === 'yearly' ? addDays(start, req.body.cycle === 'yearly' ? 365 : 30) : sub.currentPeriodEnd
        const inv = await db.transaction((tx) => createInvoice(tx, orgId, { planId: to.id, lines: q.lines, kind: q.kind === 'start' ? 'first' : 'upgrade', credit: sub.credit, periodStart: start, periodEnd: newEnd, cycle: req.body.cycle }))
        const out = await collectInvoice(orgId, inv.id, req.body, async (tx) => {
          await logActivity(tx, { orgId, userId: req.auth.userId, action: q.kind === 'start' ? 'Started subscription' : 'Upgraded plan', module: 'Billing', target: `${plan.name} → ${to.name} (${req.body.cycle})` })
        })
        reply.code(out.invoice.status === 'paid' ? 200 : out.invoice.status === 'pending' ? 202 : 402)
        return { ...out, quote: q }
      })

      o.delete('/scheduled-change', { schema: { ...T, summary: 'Cancel a scheduled downgrade.' } }, async (req) => {
        const [row] = await db.update(subscriptions).set({ scheduledPlanId: null, scheduledCycle: null, updatedAt: new Date() }).where(eq(subscriptions.orgId, req.auth.orgId)).returning()
        return row
      })

      o.post('/cancel', { schema: { ...T, summary: 'Cancel at the end of the current period (access continues until then).', body: z.object({ reason: z.string().max(500).optional(), feedback: z.string().max(2000).optional() }) } }, async (req) => {
        const [row] = await db.update(subscriptions).set({ cancelAtPeriodEnd: true, updatedAt: new Date() }).where(eq(subscriptions.orgId, req.auth.orgId)).returning()
        await logActivity(db, { orgId: req.auth.orgId, userId: req.auth.userId, action: 'Scheduled cancellation', module: 'Billing', severity: 'warning', meta: { reason: req.body.reason, feedback: req.body.feedback } })
        return row
      })
      o.post('/resume', { schema: { ...T, summary: 'Undo a scheduled cancellation.' } }, async (req) => {
        const [row] = await db.update(subscriptions).set({ cancelAtPeriodEnd: false, updatedAt: new Date() }).where(eq(subscriptions.orgId, req.auth.orgId)).returning()
        return row
      })
      o.patch('/settings', { schema: { ...T, summary: 'Billing settings (autopay).', body: z.object({ autopay: z.boolean() }) } }, async (req) => {
        const [row] = await db.update(subscriptions).set({ autopay: req.body.autopay, updatedAt: new Date() }).where(eq(subscriptions.orgId, req.auth.orgId)).returning()
        return row
      })

      o.post('/coupon', { schema: { ...T, summary: 'Redeem a coupon: % or $ off becomes account credit, trial coupons extend the trial.', body: z.object({ code: z.string().min(3) }) } }, async (req) => {
        const orgId = req.auth.orgId
        const c = await db.query.coupons.findFirst({ where: eq(coupons.code, req.body.code.toUpperCase()) })
        const { sub, plan, owned } = await limitsFor(db, orgId)
        if (!c || !c.active || (c.expiresOn && c.expiresOn < today()) || (c.maxRedemptions !== null && c.redeemed >= c.maxRedemptions)) throw badRequest('invalid_coupon', 'Coupon is invalid or expired')
        if (c.plans.length && !c.plans.includes(sub.planId)) throw badRequest('coupon_plan', `Coupon only applies to: ${c.plans.join(', ')}`)
        if (sub.couponCode === c.code) throw conflict('coupon_used', 'Coupon already redeemed')
        const next = priceOf(plan, sub.cycle as Cycle) + recurringOf(owned)
        let value = 0
        const set: Partial<typeof subscriptions.$inferInsert> = { couponCode: c.code, updatedAt: new Date() }
        if (c.kind === 'trial') {
          if (sub.status !== 'trialing') throw badRequest('coupon_trial', 'Trial coupons only apply during a trial')
          set.trialEndsAt = addDays(sub.trialEndsAt ?? today(), Number(c.value))
        } else {
          value = c.kind === 'percent' ? round2((next * Number(c.value)) / 100 * (c.duration === 'repeating' ? c.months ?? 1 : 1)) : Number(c.value)
          set.credit = round2(sub.credit + value)
        }
        await db.transaction(async (tx) => {
          await tx.update(subscriptions).set(set).where(eq(subscriptions.orgId, orgId))
          await tx.update(coupons).set({ redeemed: sql`${coupons.redeemed} + 1` }).where(eq(coupons.code, c.code))
        })
        return { coupon: c, creditAdded: value, trialEndsAt: set.trialEndsAt ?? null }
      })

      /* ── add-ons ── */
      o.get('/addons', { schema: { ...T, summary: 'Add-on catalogue with owned quantities.' } }, async (req) => {
        const all = await db.select().from(addons).where(eq(addons.active, true))
        const owned = await db.select().from(subscriptionAddons).where(eq(subscriptionAddons.orgId, req.auth.orgId))
        return all.map((a) => ({ ...a, owned: owned.find((x) => x.addonId === a.id)?.qty ?? 0 }))
      })

      o.post('/addons', { schema: { ...T, summary: 'Buy an add-on. Monthly add-ons are prorated to the renewal date; one-off packs are charged in full.', body: z.object({ addonId: z.string(), qty: z.number().int().min(1).max(50).default(1), ...payWith }) } }, async (req, reply) => {
        const orgId = req.auth.orgId
        const a = await db.query.addons.findFirst({ where: and(eq(addons.id, req.body.addonId), eq(addons.active, true)) })
        if (!a) throw notFound('Add-on')
        const sub = await getSubscription(db, orgId)
        const left = Math.max(0, daysBetween(today(), sub.currentPeriodEnd)), days = Math.max(1, daysBetween(sub.currentPeriodStart, sub.currentPeriodEnd))
        const unit = a.per === 'month' && sub.status !== 'trialing' ? round2((a.price * left) / days) : a.per === 'month' ? 0 : a.price
        const lines: Line[] = [{ en: `${a.name}${a.per === 'month' ? ` — prorated ${left} days` : ''}`, so: `${a.nameSo}${a.per === 'month' ? ` — qayb ${left} maalmood` : ''}`, qty: req.body.qty, unit, amount: round2(unit * req.body.qty), addonId: a.id }]
        const inv = await db.transaction((tx) => createInvoice(tx, orgId, { planId: sub.planId, lines, kind: 'addon', credit: sub.credit, periodStart: today(), periodEnd: sub.currentPeriodEnd }))
        const out = await collectInvoice(orgId, inv.id, req.body, async (tx) => {
          await logActivity(tx, { orgId, userId: req.auth.userId, action: 'Bought add-on', module: 'Billing', target: `${a.name} ×${req.body.qty}` })
        })
        reply.code(out.invoice.status === 'paid' ? 201 : out.invoice.status === 'pending' ? 202 : 402)
        return out
      })

      o.delete('/addons/:addonId', { schema: { ...T, summary: 'Remove one unit of a monthly add-on (effective now, no refund). Fails if usage would exceed the new limit.', params: z.object({ addonId: z.string() }) } }, async (req) => {
        const orgId = req.auth.orgId
        const row = await db.query.subscriptionAddons.findFirst({ where: and(eq(subscriptionAddons.orgId, orgId), eq(subscriptionAddons.addonId, req.params.addonId)) })
        if (!row) throw notFound('Add-on')
        const a = (await db.query.addons.findFirst({ where: eq(addons.id, row.addonId) }))!
        const { limits } = await limitsFor(db, orgId)
        const used = await usageFor(db, orgId)
        for (const [k, g] of Object.entries(a.grants) as [LimitKey, number][]) {
          if (limits[k] !== null && used[k] > (limits[k] as number) - g) throw new AppError(409, 'addon_in_use', `You are using ${used[k]} ${k}; removing this add-on would leave ${(limits[k] as number) - g}.`, { key: k, used: used[k] })
        }
        await db.transaction(async (tx) => {
          if (row.qty > 1) await tx.update(subscriptionAddons).set({ qty: row.qty - 1 }).where(and(eq(subscriptionAddons.orgId, orgId), eq(subscriptionAddons.addonId, row.addonId)))
          else await tx.delete(subscriptionAddons).where(and(eq(subscriptionAddons.orgId, orgId), eq(subscriptionAddons.addonId, row.addonId)))
          if (a.id === 'branch') {
            const spare = await tx.query.branchLicenses.findFirst({ where: and(eq(branchLicenses.orgId, orgId), eq(branchLicenses.source, 'addon'), eq(branchLicenses.status, 'unassigned')) })
            if (spare) await tx.delete(branchLicenses).where(eq(branchLicenses.id, spare.id))
          }
          await syncMrr(tx, orgId)
        })
        return { ok: true }
      })

      /* ── branch licenses & devices ── */
      o.get('/licenses', { schema: { ...T, summary: 'Branch licenses with their branch, device seats and paired devices.' } }, async (req) => {
        const lic = await db.select({ l: branchLicenses, branch: branches.name, branchCode: branches.code }).from(branchLicenses).leftJoin(branches, eq(branches.id, branchLicenses.branchId)).where(eq(branchLicenses.orgId, req.auth.orgId)).orderBy(asc(branchLicenses.createdAt))
        const devs = await db.select().from(licenseDevices).where(eq(licenseDevices.orgId, req.auth.orgId))
        return lic.map(({ l, branch, branchCode }) => ({ ...l, branch, branchCode, devices: devs.filter((d) => d.licenseId === l.id) }))
      })
      o.post('/licenses/:id/assign', { schema: { ...T, summary: 'Assign an unassigned license to a branch.', params: uuidP, body: z.object({ branchId: z.string().uuid() }) } }, async (req) => {
        const orgId = req.auth.orgId
        const b = await db.query.branches.findFirst({ where: and(eq(branches.id, req.body.branchId), eq(branches.orgId, orgId)) })
        if (!b) throw notFound('Branch')
        const taken = await db.query.branchLicenses.findFirst({ where: and(eq(branchLicenses.orgId, orgId), eq(branchLicenses.branchId, b.id)) })
        if (taken) throw conflict('branch_licensed', `${b.name} already has a license`)
        const [row] = await db.update(branchLicenses).set({ branchId: b.id, status: 'active', activatedOn: today() }).where(and(eq(branchLicenses.id, req.params.id), eq(branchLicenses.orgId, orgId))).returning()
        if (!row) throw notFound('License')
        await logActivity(db, { orgId, userId: req.auth.userId, action: 'Assigned license', module: 'Billing', target: `${row.key} → ${b.name}` })
        return row
      })
      o.post('/licenses/:id/release', { schema: { ...T, summary: 'Release a license from its branch (unpairs its devices).', params: uuidP } }, async (req) => {
        const row = await db.transaction(async (tx) => {
          await tx.delete(licenseDevices).where(and(eq(licenseDevices.licenseId, req.params.id), eq(licenseDevices.orgId, req.auth.orgId)))
          const [r] = await tx.update(branchLicenses).set({ branchId: null, status: 'unassigned' }).where(and(eq(branchLicenses.id, req.params.id), eq(branchLicenses.orgId, req.auth.orgId))).returning()
          return r
        })
        if (!row) throw notFound('License')
        return row
      })
      o.post('/licenses/:id/pairing-code', { schema: { ...T, summary: 'Create a 6-digit code (valid 10 min) to pair a new device on this branch license.', params: uuidP } }, async (req) => {
        const lic = await db.query.branchLicenses.findFirst({ where: and(eq(branchLicenses.id, req.params.id), eq(branchLicenses.orgId, req.auth.orgId)) })
        if (!lic) throw notFound('License')
        if (!lic.branchId) throw badRequest('unassigned', 'Assign the license to a branch first')
        const code = String(Math.floor(100000 + Math.random() * 900000))
        const expiresAt = new Date(Date.now() + 10 * 60_000)
        await db.insert(pairingCodes).values({ code, orgId: req.auth.orgId, licenseId: lic.id, expiresAt })
        return { code, expiresAt, qr: `sombill://pair?code=${code}&lic=${lic.key}` }
      })
      o.delete('/devices/:id', { schema: { ...T, summary: 'Unpair a device (frees a terminal seat).', params: uuidP } }, async (req) => {
        const [row] = await db.delete(licenseDevices).where(and(eq(licenseDevices.id, req.params.id), eq(licenseDevices.orgId, req.auth.orgId))).returning()
        if (!row) throw notFound('Device')
        return { ok: true }
      })

      /* ── invoices & payments ── */
      o.get('/invoices', { schema: { ...T, summary: 'Subscription invoices (newest first).', querystring: z.object({ status: z.string().optional(), page: z.coerce.number().optional(), pageSize: z.coerce.number().optional() }) } }, async (req) => {
        const { limit, offset, ...pg } = paginate(req.query)
        const where = and(eq(subscriptionInvoices.orgId, req.auth.orgId), req.query.status ? eq(subscriptionInvoices.status, req.query.status) : undefined)
        const [{ total }] = (await db.select({ total: count() }).from(subscriptionInvoices).where(where)) as [{ total: number }]
        const items = await db.select().from(subscriptionInvoices).where(where).orderBy(desc(subscriptionInvoices.issuedOn), desc(subscriptionInvoices.number)).limit(limit).offset(offset)
        return { ...pg, total, items }
      })
      o.get('/invoices/:id', { schema: { ...T, summary: 'Invoice with its payment attempts.', params: uuidP } }, async (req) => {
        const inv = await db.query.subscriptionInvoices.findFirst({ where: and(eq(subscriptionInvoices.id, req.params.id), eq(subscriptionInvoices.orgId, req.auth.orgId)) })
        if (!inv) throw notFound('Invoice')
        const org = await db.query.organizations.findFirst({ where: eq(organizations.id, req.auth.orgId), columns: { name: true, legalName: true, code: true, city: true, phone: true, email: true } })
        const payments = await db.select().from(billingPayments).where(eq(billingPayments.invoiceId, inv.id)).orderBy(asc(billingPayments.createdAt))
        return { ...inv, billTo: org, payments }
      })
      o.post('/invoices/:id/pay', { schema: { ...T, summary: 'Pay an open/failed invoice now (USSD push to EVC/Zaad/eDahab/Sahal, saved card, or bank).', params: uuidP, body: z.object(payWith) } }, async (req, reply) => {
        const out = await collectInvoice(req.auth.orgId, req.params.id, req.body)
        reply.code(out.invoice.status === 'paid' ? 200 : out.invoice.status === 'pending' ? 202 : 402)
        return out
      })
      o.get('/payments/:id', { schema: { ...T, summary: 'Poll a payment attempt (for pending USSD pushes).', params: uuidP } }, async (req) => {
        const p = await db.query.billingPayments.findFirst({ where: and(eq(billingPayments.id, req.params.id), eq(billingPayments.orgId, req.auth.orgId)) })
        if (!p) throw notFound('Payment')
        return p
      })

      /* ── payment methods ── */
      o.get('/methods', { schema: { ...T, summary: 'Saved payment methods.' } }, async (req) =>
        db.select().from(billingMethods).where(eq(billingMethods.orgId, req.auth.orgId)).orderBy(desc(billingMethods.isDefault), asc(billingMethods.createdAt)))
      o.post('/methods', { schema: { ...T, summary: 'Add a payment method. Mobile wallets are normalised to +252…; cards must arrive as a gateway token (never raw numbers).', body: z.object({
        kind: payKind, label: z.string().optional(), msisdn: z.string().optional(), holder: z.string().optional(), expiry: z.string().regex(/^\d{2}\/\d{2}$/).optional(),
        last4: z.string().regex(/^\d{4}$/).optional(), providerToken: z.string().optional(), makeDefault: z.boolean().default(false),
      }) } }, async (req, reply) => {
        const b = req.body
        const orgId = req.auth.orgId
        if (MOBILE.includes(b.kind) && !b.msisdn) throw badRequest('msisdn_required', 'Mobile number required')
        if (b.kind === 'card' && !b.providerToken) throw badRequest('token_required', 'Card must be tokenised by the gateway first')
        const msisdn = b.msisdn ? normalizeMsisdn(b.msisdn) : null
        const label = b.label ?? (b.kind === 'card' ? `Card •••• ${b.last4 ?? '0000'}` : b.kind === 'bank' ? 'Bank transfer' : { evc: 'EVC Plus', zaad: 'Zaad', edahab: 'eDahab', sahal: 'Sahal' }[b.kind as 'evc'])
        const [{ n }] = (await db.select({ n: count() }).from(billingMethods).where(eq(billingMethods.orgId, orgId))) as [{ n: number }]
        const row = await db.transaction(async (tx) => {
          if (b.makeDefault || n === 0) await tx.update(billingMethods).set({ isDefault: false }).where(eq(billingMethods.orgId, orgId))
          const [m] = await tx.insert(billingMethods).values({ orgId, kind: b.kind, label, msisdn, holder: b.holder, expiry: b.expiry, providerToken: b.providerToken, isDefault: b.makeDefault || n === 0, verified: true }).returning()
          return m!
        })
        reply.code(201)
        return row
      })
      o.post('/methods/:id/default', { schema: { ...T, summary: 'Make a method the default for autopay.', params: uuidP } }, async (req) => {
        const m = await db.query.billingMethods.findFirst({ where: and(eq(billingMethods.id, req.params.id), eq(billingMethods.orgId, req.auth.orgId)) })
        if (!m) throw notFound('Payment method')
        await db.transaction(async (tx) => {
          await tx.update(billingMethods).set({ isDefault: false }).where(eq(billingMethods.orgId, req.auth.orgId))
          await tx.update(billingMethods).set({ isDefault: true }).where(eq(billingMethods.id, m.id))
        })
        return { ok: true }
      })
      o.delete('/methods/:id', { schema: { ...T, summary: 'Remove a method (not the default while autopay is on).', params: uuidP } }, async (req) => {
        const m = await db.query.billingMethods.findFirst({ where: and(eq(billingMethods.id, req.params.id), eq(billingMethods.orgId, req.auth.orgId)) })
        if (!m) throw notFound('Payment method')
        const sub = await getSubscription(db, req.auth.orgId)
        if (m.isDefault && sub.autopay) throw conflict('default_method', 'Choose another default method (or turn off autopay) before removing this one')
        await db.delete(billingMethods).where(eq(billingMethods.id, m.id))
        return { ok: true }
      })
    }
    await r.register(ownerOnly)
  }
  await app.register(authed)
}

/* ═══════════════════════ Super Admin ═══════════════════════ */
export const billingAdminRoutes: FastifyPluginAsyncZod = async (app) => {
  app.addHook('onRequest', app.authenticate)
  app.addHook('preHandler', superAdmin)
  const A = { tags: ['Billing'] }

  app.get('/revenue', { schema: { ...A, summary: 'MRR / ARR, by plan & status, collected this month, failed, dunning exposure, churn, add-on revenue.' } }, async () => {
    const live = inArray(subscriptions.status, ['active', 'past_due'])
    const byPlan = await db.select({ plan: subscriptions.planId, n: count(), mrr: sum(organizations.mrr) }).from(subscriptions).innerJoin(organizations, eq(organizations.id, subscriptions.orgId)).where(live).groupBy(subscriptions.planId)
    const byStatus = await db.select({ status: subscriptions.status, n: count() }).from(subscriptions).groupBy(subscriptions.status)
    const month = today().slice(0, 8) + '01'
    const inv = await db.select({ status: subscriptionInvoices.status, n: count(), amount: sum(subscriptionInvoices.amount) }).from(subscriptionInvoices).where(gte(subscriptionInvoices.issuedOn, month)).groupBy(subscriptionInvoices.status)
    const dun = await db.select({ stage: dunningCases.stage, n: count(), amount: sum(subscriptionInvoices.amount) }).from(dunningCases).innerJoin(subscriptionInvoices, eq(subscriptionInvoices.id, dunningCases.invoiceId)).groupBy(dunningCases.stage)
    const addonRev = await db.select({ addon: addons.id, name: addons.name, units: sum(subscriptionAddons.qty), mrr: sql<number>`sum(${subscriptionAddons.qty} * ${addons.price})::float` }).from(subscriptionAddons).innerJoin(addons, eq(addons.id, subscriptionAddons.addonId)).where(eq(addons.per, 'month')).groupBy(addons.id)
    const mrr = round2(byPlan.reduce((s, p) => s + Number(p.mrr ?? 0), 0))
    const statusMap = Object.fromEntries(byStatus.map((s) => [s.status, s.n])) as Record<string, number>
    const total = byStatus.reduce((s, x) => s + x.n, 0)
    return {
      mrr, arr: round2(mrr * 12), arpa: round2(mrr / Math.max(1, byPlan.reduce((s, p) => s + p.n, 0))),
      plans: byPlan.map((p) => ({ ...p, mrr: Number(p.mrr ?? 0) })), status: statusMap,
      churnRate: round2(((statusMap.canceled ?? 0) / Math.max(1, total)) * 100),
      month: inv.map((i) => ({ ...i, amount: Number(i.amount ?? 0) })), dunning: dun.map((d) => ({ ...d, amount: Number(d.amount ?? 0) })), addons: addonRev.map((a) => ({ ...a, units: Number(a.units ?? 0) })),
    }
  })

  app.get('/subscriptions', { schema: { ...A, summary: 'All tenant subscriptions.', querystring: z.object({ q: z.string().optional(), status: z.enum(['trialing', 'active', 'past_due', 'suspended', 'canceled']).optional(), plan: planId.optional(), page: z.coerce.number().optional(), pageSize: z.coerce.number().optional() }) } }, async (req) => {
    const { limit, offset, ...pg } = paginate(req.query)
    const where = and(
      req.query.q ? or(ilike(organizations.name, `%${req.query.q}%`), ilike(organizations.code, `%${req.query.q}%`)) : undefined,
      req.query.status ? eq(subscriptions.status, req.query.status) : undefined, req.query.plan ? eq(subscriptions.planId, req.query.plan) : undefined,
    )
    const [{ total }] = (await db.select({ total: count() }).from(subscriptions).innerJoin(organizations, eq(organizations.id, subscriptions.orgId)).where(where)) as [{ total: number }]
    const rows = await db.select({ sub: subscriptions, tenant: { id: organizations.id, code: organizations.code, name: organizations.name, city: organizations.city, mrr: organizations.mrr, health: organizations.health } })
      .from(subscriptions).innerJoin(organizations, eq(organizations.id, subscriptions.orgId)).where(where).orderBy(desc(organizations.mrr)).limit(limit).offset(offset)
    return { ...pg, total, items: rows.map((r) => ({ ...r.sub, tenant: r.tenant })) }
  })

  app.patch('/subscriptions/:orgId', { schema: { ...A, summary: 'Change a tenant plan/status, extend a trial or grant credit.', params: z.object({ orgId: z.string().uuid() }), body: z.object({
    planId: planId.optional(), cycle: cycle.optional(), status: z.enum(['trialing', 'active', 'past_due', 'suspended', 'canceled']).optional(), extendTrialDays: z.number().int().min(1).max(90).optional(), credit: z.number().min(0).max(10000).optional(), note: z.string().optional(),
  }) } }, async (req) => {
    const b = req.body
    const sub = await getSubscription(db, req.params.orgId)
    const row = await db.transaction(async (tx) => {
      const [r] = await tx.update(subscriptions).set({
        ...(b.planId ? { planId: b.planId } : {}), ...(b.cycle ? { cycle: b.cycle } : {}), ...(b.status ? { status: b.status } : {}),
        ...(b.extendTrialDays ? { trialEndsAt: addDays(sub.trialEndsAt ?? today(), b.extendTrialDays), status: 'trialing' as const } : {}),
        ...(b.credit ? { credit: round2(sub.credit + b.credit) } : {}), updatedAt: new Date(),
      }).where(eq(subscriptions.orgId, req.params.orgId)).returning()
      const st = r!.status
      await tx.update(organizations).set({ status: st === 'trialing' ? 'trial' : st === 'suspended' || st === 'canceled' ? 'suspended' : 'active' }).where(eq(organizations.id, req.params.orgId))
      await syncMrr(tx, req.params.orgId)
      await logActivity(tx, { orgId: null, userId: req.auth.userId, action: 'Updated subscription', module: 'Billing', target: req.params.orgId, meta: b })
      return r
    })
    return row
  })

  app.get('/dunning', { schema: { ...A, summary: 'Open collection cases (Retry 1 → Retry 2 → Final notice → Suspended → Recovered).' } }, async () =>
    db.select({ c: dunningCases, invoice: { number: subscriptionInvoices.number, amount: subscriptionInvoices.amount, planId: subscriptionInvoices.planId }, tenant: { id: organizations.id, code: organizations.code, name: organizations.name, phone: organizations.phone } })
      .from(dunningCases).innerJoin(subscriptionInvoices, eq(subscriptionInvoices.id, dunningCases.invoiceId)).innerJoin(organizations, eq(organizations.id, dunningCases.orgId)).orderBy(asc(dunningCases.openedOn))
      .then((rows) => rows.map((r) => ({ ...r.c, invoice: r.invoice, tenant: r.tenant }))))
  app.post('/dunning/:id/retry', { schema: { ...A, summary: 'Retry collection now with the tenant\'s default method.', params: uuidP } }, async (req) => {
    const c = await db.query.dunningCases.findFirst({ where: eq(dunningCases.id, req.params.id) })
    if (!c) throw notFound('Dunning case')
    const out = await collectInvoice(c.orgId, c.invoiceId, {})
    if (out.invoice.status !== 'paid') await db.update(dunningCases).set({ attempts: c.attempts + 1 }).where(eq(dunningCases.id, c.id))
    return { ...out, case: await db.query.dunningCases.findFirst({ where: eq(dunningCases.id, c.id) }) }
  })
  app.patch('/dunning/:id', { schema: { ...A, summary: 'Move a case to another stage (kanban drag). Suspended locks the tenant; recovered closes it.', params: uuidP, body: z.object({ stage: z.enum(['retry1', 'retry2', 'final', 'suspended', 'recovered']), note: z.string().optional() }) } }, async (req) => {
    const c = await db.query.dunningCases.findFirst({ where: eq(dunningCases.id, req.params.id) })
    if (!c) throw notFound('Dunning case')
    return db.transaction(async (tx) => {
      const [row] = await tx.update(dunningCases).set({ stage: req.body.stage, closedAt: req.body.stage === 'recovered' ? new Date() : null }).where(eq(dunningCases.id, c.id)).returning()
      if (req.body.stage === 'suspended') {
        await tx.update(subscriptions).set({ status: 'suspended' }).where(eq(subscriptions.orgId, c.orgId))
        await tx.update(organizations).set({ status: 'suspended' }).where(eq(organizations.id, c.orgId))
      }
      if (req.body.stage === 'recovered') await markPaid(tx, c.orgId, c.invoiceId, 'manual', req.body.note ?? 'Marked recovered by Super Admin')
      return row
    })
  })

  app.get('/coupons', { schema: { ...A, summary: 'Coupons.' } }, async () => db.select().from(coupons).orderBy(desc(coupons.createdAt)))
  const couponBody = z.object({
    code: z.string().regex(/^[A-Z0-9]{3,20}$/), name: z.string(), nameSo: z.string().optional(), kind: z.enum(['percent', 'amount', 'trial']), value: z.number().positive(),
    duration: z.enum(['once', 'repeating', 'forever']).default('once'), months: z.number().int().optional(), plans: z.array(planId).default([]), maxRedemptions: z.number().int().optional(), expiresOn: z.string().date().optional(),
  })
  app.post('/coupons', { schema: { ...A, summary: 'Create a coupon.', body: couponBody } }, async (req, reply) => {
    if (req.body.kind === 'percent' && req.body.value > 100) throw badRequest('bad_value', 'Percent must be ≤ 100')
    const [row] = await db.insert(coupons).values(req.body).onConflictDoNothing().returning()
    if (!row) throw conflict('coupon_exists', 'Coupon code already exists')
    reply.code(201)
    return row
  })
  app.patch('/coupons/:code', { schema: { ...A, summary: 'Activate / deactivate / edit a coupon.', params: z.object({ code: z.string() }), body: couponBody.partial().omit({ code: true }).extend({ active: z.boolean().optional() }) } }, async (req) => {
    const [row] = await db.update(coupons).set(req.body).where(eq(coupons.code, req.params.code)).returning()
    if (!row) throw notFound('Coupon')
    return row
  })

  app.post('/run', { schema: { ...A, summary: 'Run the daily billing job now: renewals (trials, scheduled changes, cancellations) then dunning retries / suspensions.', body: z.object({ date: z.string().date().optional() }).optional() } }, async (req) => {
    const on = req.body?.date ?? today()
    return { date: on, renewals: await runRenewals(on), dunning: await runDunning(on) }
  })
}
