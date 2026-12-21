import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { api, getApp, login } from './helpers.js'

let owner: string, cashier: string, admin: string

beforeAll(async () => {
  ;[owner, cashier, admin] = await Promise.all([login('hodan@hodanfashion.so'), login('ayaan@hodanfashion.so'), login('admin@sombill.so')])
})
afterAll(async () => { await (await getApp()).close() })

describe('subscription & billing', () => {
  it('shows Hodan on Business Pro with add-ons, limits and usage', async () => {
    const r = await api('GET', '/billing/summary', { token: owner })
    expect(r.status, JSON.stringify(r.body)).toBe(200)
    expect(r.body.plan.id).toBe('pro')
    expect(r.body.subscription.status).toBe('active')
    expect(r.body.recurring).toBe(15) // storage +10 GB $5 + users ×5 $10
    expect(r.body.limits.users).toBe(20)
    expect(r.body.limits.branches).toBe(5)
    expect(r.body.usage.branches).toBe(5)
    expect(r.body.usage.terminals).toBe(9)
    expect(r.body.nextInvoice.amount).toBe(94)
    expect(r.body.nextInvoice.total).toBe(81.5)
  })

  it('is owner-only', async () => {
    expect((await api('GET', '/billing/summary', { token: cashier })).status).toBe(403)
    expect((await api('GET', '/platform/billing/revenue', { token: owner })).status).toBe(403)
  })

  it('blocks a 6th branch with 402 plan_limit', async () => {
    const r = await api('POST', '/branches', { token: owner, body: { code: 'kismayo', name: 'Kismayo Branch', city: 'Kismayo' } })
    expect(r.status).toBe(402)
    expect(r.body.error.code).toBe('plan_limit')
    expect(r.body.error.details).toMatchObject({ key: 'branches', limit: 5, used: 5, suggestions: { addon: 'branch' } })
  })

  it('quotes a prorated upgrade to Enterprise', async () => {
    const q = await api('POST', '/billing/quote', { token: owner, body: { planId: 'enterprise', cycle: 'monthly' } })
    expect(q.status).toBe(200)
    expect(q.body.kind).toBe('upgrade')
    expect(q.body.credit).toBeGreaterThan(0)
    expect(q.body.charge).toBeGreaterThan(q.body.credit)
    expect(q.body.dueNow).toBeCloseTo(q.body.charge - q.body.credit, 2)
    expect(q.body.nextAmount).toBe(214) // 199 + 15 add-ons
  })

  it('a declined wallet makes the account past_due and opens a dunning case; paying later recovers it', async () => {
    const r = await api('POST', '/billing/addons', { token: owner, body: { addonId: 'branch', qty: 2, kind: 'evc', msisdn: '+252 61 555 0000' } }) // 2 × prorated $10.16 > $12.50 credit
    expect(r.status, JSON.stringify(r.body)).toBe(402)
    expect(r.body.invoice.credit).toBe(12.5)
    expect(r.body.invoice.status).toBe('failed')
    expect((await api('GET', '/billing/summary', { token: owner })).body.subscription.status).toBe('past_due')
    const cases = (await api('GET', '/platform/billing/dunning', { token: admin })).body as { invoiceId: string; stage: string; id: string }[]
    const c = cases.find((x) => x.invoiceId === r.body.invoice.id)!
    expect(c.stage).toBe('retry1')
    // owner pays with Zaad → add-on granted, account active, case recovered
    const pay = await api('POST', `/billing/invoices/${r.body.invoice.id}/pay`, { token: owner, body: { kind: 'zaad', msisdn: '063 444 1290' } })
    expect(pay.status, JSON.stringify(pay.body)).toBe(200)
    expect(pay.body.invoice.status).toBe('paid')
    const s = (await api('GET', '/billing/summary', { token: owner })).body
    expect(s.subscription.status).toBe('active')
    expect(s.limits.branches).toBe(7)
    const lic = (await api('GET', '/billing/licenses', { token: owner })).body as { status: string; source: string }[]
    expect(lic.filter((l) => l.status === 'unassigned' && l.source === 'addon')).toHaveLength(2)
    expect(((await api('GET', '/platform/billing/dunning', { token: admin })).body as { id: string; stage: string }[]).find((x) => x.id === c.id)!.stage).toBe('recovered')
  })

  it('now allows the 6th branch and assigns the new license to it', async () => {
    const b = await api('POST', '/branches', { token: owner, body: { code: 'kismayo', name: 'Kismayo Branch', city: 'Kismayo' } })
    expect(b.status, JSON.stringify(b.body)).toBe(201)
    const lic = (await api('GET', '/billing/licenses', { token: owner })).body as { id: string; status: string }[]
    const spare = lic.find((l) => l.status === 'unassigned')!
    const a = await api('POST', `/billing/licenses/${spare.id}/assign`, { token: owner, body: { branchId: b.body.id } })
    expect(a.status).toBe(200)
    // pair a device with a 6-digit code
    const code = await api('POST', `/billing/licenses/${spare.id}/pairing-code`, { token: owner })
    expect(code.body.code).toMatch(/^\d{6}$/)
    const dev = await api('POST', '/billing/devices/pair', { token: cashier, body: { code: code.body.code, name: 'POS-KS-01' } })
    expect(dev.status, JSON.stringify(dev.body)).toBe(201)
  })

  it('schedules a downgrade instead of charging, refusing plans the usage no longer fits', async () => {
    const starter = await api('POST', '/billing/change-plan', { token: owner, body: { planId: 'starter', cycle: 'monthly' } })
    expect(starter.status).toBe(409)
    expect(starter.body.error.code).toBe('usage_exceeds_plan')
  })

  it('upgrades to Enterprise with the default EVC wallet', async () => {
    const r = await api('POST', '/billing/change-plan', { token: owner, body: { planId: 'enterprise', cycle: 'monthly' } })
    expect(r.status, JSON.stringify(r.body)).toBe(200)
    expect(r.body.invoice.status).toBe('paid')
    expect(r.body.invoice.kind).toBe('upgrade')
    const s = (await api('GET', '/billing/summary', { token: owner })).body
    expect(s.plan.id).toBe('enterprise')
    expect(s.limits.branches).toBeNull()
    expect(s.subscription.credit).toBe(0) // the $12.50 credit went to the add-on invoice
    const tenants = (await api('GET', '/platform/billing/subscriptions', { token: admin, query: { q: 'Hodan Fashion' } })).body.items
    expect(tenants[0].tenant.mrr).toBe(244) // 199 + 15 + 2 × 15 (branch add-ons)
  })

  it('redeems a coupon into account credit', async () => {
    const r = await api('POST', '/billing/coupon', { token: owner, body: { code: 'partner50' } })
    expect(r.status, JSON.stringify(r.body)).toBe(200)
    expect(r.body.creditAdded).toBe(50)
    expect((await api('POST', '/billing/coupon', { token: owner, body: { code: 'EID25' } })).status).toBe(400)
  })

  it('gives the Super Admin revenue, and runs renewals + dunning', async () => {
    const rev = await api('GET', '/platform/billing/revenue', { token: admin })
    expect(rev.status).toBe(200)
    expect(rev.body.mrr).toBeGreaterThan(0)
    expect(rev.body.arr).toBeCloseTo(rev.body.mrr * 12, 1)
    const run = await api('POST', '/platform/billing/run', { token: admin, body: {} })
    expect(run.status, JSON.stringify(run.body)).toBe(200)
    expect(run.body.renewals).toHaveProperty('renewed')
    expect(run.body.dunning).toHaveProperty('retried')
  })
})
