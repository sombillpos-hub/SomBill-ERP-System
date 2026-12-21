/** Seeds the Subscription & Billing module: add-on catalogue, a subscription per tenant, Hodan's licenses/devices/methods/history, dunning, coupons. */
import { sql } from 'drizzle-orm'
import type { DbOrTx } from '../src/db/index.js'
import * as S from '../src/db/schema.js'
import { ADDON_CATALOG, licenseKey } from '../src/lib/billing.js'
import { addDays, round2 } from '../src/lib/util.js'

const PRICE: Record<string, { m: number; y: number }> = { starter: { m: 29, y: 290 }, pro: { m: 79, y: 790 }, enterprise: { m: 199, y: 1990 } }

export async function seedBilling(tx: DbOrTx, o: { today: string; orgId: string; ownerId: string; branches: { id: string; code: string }[]; tenants: { id: string; code: string }[] }) {
  const { today } = o
  await tx.insert(S.addons).values(ADDON_CATALOG.map((a) => ({ id: a.id, name: a.name, nameSo: a.nameSo, price: a.price, per: a.per, grants: a.grants })))

  /* ── platform tenants ── */
  const orgs = await tx.select({ id: S.organizations.id, code: S.organizations.code, planId: S.organizations.planId, status: S.organizations.status, cycle: S.organizations.billingCycle }).from(S.organizations)
  const overdue = await tx.select({ id: S.subscriptionInvoices.id, orgId: S.subscriptionInvoices.orgId, issuedOn: S.subscriptionInvoices.issuedOn }).from(S.subscriptionInvoices).where(sql`${S.subscriptionInvoices.status} = 'overdue'`)
  const pastDue = new Map(overdue.map((i) => [i.orgId, i]))
  let k = 0
  for (const org of orgs) {
    if (org.id === o.orgId) continue
    k++
    const offset = (k * 7) % 30
    const start = addDays(today, -offset)
    const status = org.status === 'trial' || org.status === 'pending' ? 'trialing' : org.status === 'suspended' ? 'suspended' : pastDue.has(org.id) ? 'past_due' : 'active'
    await tx.insert(S.subscriptions).values({
      orgId: org.id, planId: org.planId, cycle: org.cycle === 'yearly' ? 'yearly' : 'monthly', status, currentPeriodStart: start, currentPeriodEnd: addDays(start, 30),
      trialEndsAt: status === 'trialing' ? addDays(today, 3 + (k % 12)) : null, autopay: k % 4 !== 0, cancelAtPeriodEnd: k % 17 === 0, pastDueSince: status === 'past_due' ? pastDue.get(org.id)!.issuedOn : null,
    })
    if (k % 3 !== 0) {
      const kind = (['evc', 'zaad', 'edahab', 'evc', 'sahal'] as const)[k % 5]
      await tx.insert(S.billingMethods).values({ orgId: org.id, kind, label: { evc: 'EVC Plus', zaad: 'Zaad', edahab: 'eDahab', sahal: 'Sahal' }[kind], msisdn: `25261${String(5000000 + k * 7919).slice(-7)}`, isDefault: true, verified: true })
    }
  }
  // overdue invoices → dunning cases at different stages
  const stages = ['retry1', 'retry2', 'final', 'suspended'] as const
  for (const [i, inv] of overdue.entries()) {
    const stage = stages[i % 4]!
    await tx.insert(S.dunningCases).values({ orgId: inv.orgId, invoiceId: inv.id, stage, attempts: i % 4 + 1, openedOn: inv.issuedOn, nextRetryOn: stage === 'suspended' ? null : addDays(today, (i % 3) + 1), lastError: ['Insufficient balance (EVC)', 'Subscriber did not confirm USSD', 'Card declined (51)', 'Wallet locked'][i % 4] })
    if (stage === 'suspended') await tx.update(S.subscriptions).set({ status: 'suspended' }).where(sql`${S.subscriptions.orgId} = ${inv.orgId}`)
  }
  await tx.update(S.subscriptionInvoices).set({ kind: 'renewal', subtotal: sql`${S.subscriptionInvoices.amount}`, lines: sql`jsonb_build_array(jsonb_build_object('en', initcap(${S.subscriptionInvoices.planId}) || ' plan', 'so', 'Qorshaha ' || initcap(${S.subscriptionInvoices.planId}), 'qty', 1, 'unit', ${S.subscriptionInvoices.amount}, 'amount', ${S.subscriptionInvoices.amount}))` })

  /* ── Hodan Fashion & Footwear: Business Pro + users ×5 + storage +10 GB ── */
  const start = addDays(today, -10), end = addDays(today, 21)
  await tx.insert(S.subscriptions).values({ orgId: o.orgId, planId: 'pro', cycle: 'monthly', status: 'active', currentPeriodStart: start, currentPeriodEnd: end, credit: 12.5, autopay: true })
  await tx.insert(S.subscriptionAddons).values([{ orgId: o.orgId, addonId: 'storage10', qty: 1 }, { orgId: o.orgId, addonId: 'users5', qty: 1 }])
  await tx.update(S.organizations).set({ planId: 'pro', mrr: 94 }).where(sql`${S.organizations.id} = ${o.orgId}`)

  const methods = await tx.insert(S.billingMethods).values([
    { orgId: o.orgId, kind: 'evc', label: 'EVC Plus', msisdn: '+252615550142', holder: 'Hodan Abdi', isDefault: true, verified: true },
    { orgId: o.orgId, kind: 'zaad', label: 'Zaad', msisdn: '+252634441290', holder: 'Hodan Abdi', verified: true },
    { orgId: o.orgId, kind: 'card', label: 'Visa •••• 4821', holder: 'HODAN A WARSAME', expiry: '08/29', providerToken: 'tok_demo_4821', verified: true },
    { orgId: o.orgId, kind: 'bank', label: 'Premier Bank •••• 7710', holder: 'Hodan Fashion & Footwear', verified: true },
  ]).returning()

  // 13 months of renewals, all paid (one refunded, one failed-then-retried)
  for (let m = 13; m >= 1; m--) {
    const ps = addDays(start, -30 * m), pe = addDays(ps, 30)
    const users5 = m <= 5
    const lines = [
      { en: 'Business Pro — monthly', so: 'Ganacsi Pro — bille', qty: 1, unit: 79, amount: 79 },
      { en: 'Add-on · Storage +10 GB', so: 'Dheeri · Kayd +10 GB', qty: 1, unit: 5, amount: 5 },
      ...(users5 ? [{ en: 'Add-on · User pack ×5', so: 'Dheeri · Xirmo 5 isticmaale', qty: 1, unit: 10, amount: 10 }] : []),
    ]
    const amount = round2(lines.reduce((s, l) => s + l.amount, 0))
    const status = m === 7 ? 'refunded' : 'paid'
    const method = m % 5 === 0 ? 'zaad' : 'evc'
    const [inv] = await tx.insert(S.subscriptionInvoices).values({
      orgId: o.orgId, number: `SB-${ps.slice(0, 4)}-${22300 - m * 3}`, planId: 'pro', lines, subtotal: amount, credit: 0, amount, status, method, cycle: 'Monthly', issuedOn: ps, dueOn: ps,
      periodStart: ps, periodEnd: pe, kind: 'renewal', ref: `${method.toUpperCase()}-${(880000 + m * 731).toString(36).toUpperCase()}`, paidAt: new Date(ps + 'T07:00:00Z'),
    }).returning()
    const pm = methods.find((x) => x.kind === method)!
    if (m === 4) await tx.insert(S.billingPayments).values({ orgId: o.orgId, invoiceId: inv!.id, methodId: pm.id, kind: method, msisdn: pm.msisdn, amount, status: 'failed', provider: 'simulator', failureCode: 'E10205', failureMessage: 'Insufficient balance', createdAt: new Date(ps + 'T06:00:00Z'), settledAt: new Date(ps + 'T06:00:30Z') })
    await tx.insert(S.billingPayments).values({ orgId: o.orgId, invoiceId: inv!.id, methodId: pm.id, kind: method, msisdn: pm.msisdn, amount, status: 'succeeded', provider: 'simulator', providerRef: inv!.ref, createdAt: new Date(ps + 'T07:00:00Z'), settledAt: new Date(ps + 'T07:00:20Z') })
  }

  // licenses: one per branch + devices (9 terminals of the 10 Pro allows)
  const DEVICES: Record<string, string[]> = { hq: ['POS-HQ-01', 'POS-HQ-02', 'Tablet · Floor'], bakaara: ['POS-BK-01', 'POS-BK-02'], hargeisa: ['POS-HG-01', 'Phone · Khadar'], garowe: ['POS-GR-01'], wh: ['Scanner · WH'] }
  for (const b of o.branches) {
    const [lic] = await tx.insert(S.branchLicenses).values({ orgId: o.orgId, key: licenseKey(), branchId: b.id, source: 'plan', status: 'active', seats: b.code === 'hq' ? 4 : 3, activatedOn: addDays(today, -300) }).returning()
    const devs = DEVICES[b.code] ?? []
    if (devs.length) await tx.insert(S.licenseDevices).values(devs.map((name, i) => ({ orgId: o.orgId, licenseId: lic!.id, name, kind: name.startsWith('POS') ? 'pos' : name.startsWith('Tablet') ? 'tablet' : 'phone', fingerprint: `fp-${b.code}-${i}`, lastSeenAt: new Date(Date.now() - i * 36e5) })))
  }

  await tx.insert(S.coupons).values([
    { code: 'RAMADAN26', name: 'Ramadan 2026', nameSo: 'Ramadaan 2026', kind: 'percent', value: 30, duration: 'repeating', months: 3, maxRedemptions: 500, redeemed: 184, expiresOn: '2027-03-31' },
    { code: 'YEARLY2', name: 'Yearly — 2 months free', nameSo: 'Sanadle — 2 bilood bilaash', kind: 'percent', value: 16.7, duration: 'once', plans: ['pro', 'enterprise'], redeemed: 61 },
    { code: 'PARTNER50', name: 'Partner reseller', nameSo: 'Iibiye la-shaqeeye', kind: 'amount', value: 50, duration: 'once', maxRedemptions: 100, redeemed: 23 },
    { code: 'TRIAL30', name: 'Extended trial 30 days', nameSo: 'Tijaabo 30 maalmood', kind: 'trial', value: 30, duration: 'once', redeemed: 97 },
    { code: 'EID25', name: 'Eid al-Adha', nameSo: 'Ciidul Adxa', kind: 'percent', value: 25, duration: 'once', redeemed: 140, expiresOn: '2026-06-30', active: false },
  ])
  await tx.insert(S.notifications).values([
    { orgId: o.orgId, userId: o.ownerId, kind: 'billing', title: 'Renewal in 21 days', body: `Business Pro renews on ${end} — $94.00 less $12.50 credit.`, link: '/billing' },
    { orgId: o.orgId, userId: o.ownerId, kind: 'billing', title: 'Users at 95% of your limit', body: '19 of 20 seats in use. Add a user pack or upgrade to Enterprise.', link: '/billing/usage' },
  ])
}
