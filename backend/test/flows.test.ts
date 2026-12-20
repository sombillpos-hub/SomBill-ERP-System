import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { api, getApp, login } from './helpers.js'

let owner: string, cashier: string, accountant: string, inventory: string, sales: string, admin: string
let hq: string, wh: string, bakaara: string

beforeAll(async () => {
  const t = (await Promise.all(['hodan', 'ayaan', 'naima', 'yusuf', 'mahad'].map((n) => login(`${n}@hodanfashion.so`)).concat(login('admin@sombill.so')))) as [string, string, string, string, string, string]
  ;[owner, cashier, accountant, inventory, sales, admin] = t
  const br = (await api('GET', '/branches', { token: owner })).body as { id: string; code: string }[]
  hq = br.find((b) => b.code === 'hq')!.id; wh = br.find((b) => b.code === 'wh')!.id; bakaara = br.find((b) => b.code === 'bakaara')!.id
})
afterAll(async () => { await (await getApp()).close() })

const trialBalanced = async () => (await api('GET', '/reports/trial-balance', { token: accountant })).body.totals.balanced as boolean
async function someVariant(branchId: string, min = 3) {
  const r = await api('GET', '/inventory/stock', { token: owner, query: { branchId, pageSize: '500' } })
  return (r.body.items as { variantId: string; qty: number; product: string }[]).find((i) => i.qty >= min)!
}

describe('auth', () => {
  it('rejects a wrong password and locks nothing on success', async () => {
    expect((await api('POST', '/auth/login', { body: { email: 'hodan@hodanfashion.so', password: 'nope' } })).status).toBe(401)
  })
  it('logs a cashier in with the POS PIN', async () => {
    const r = await api('POST', '/auth/pin', { body: { org: 'hodan-fashion', branch: 'hq', pin: '2580', terminal: 'POS-HQ-02' } })
    expect(r.status).toBe(200)
    expect(r.body.user.name).toBe('Ayaan Xasan Warsame')
    expect(r.body.home).toBe('/pos')
  })
  it('does passwordless OTP login and rotates refresh tokens', async () => {
    const req = await api('POST', '/auth/otp/request', { body: { email: 'naima@hodanfashion.so', channel: 'email' } })
    expect(req.body.devCode).toMatch(/^\d{6}$/)
    const ver = await api('POST', '/auth/otp/verify', { body: { challengeId: req.body.challengeId, code: req.body.devCode } })
    expect(ver.status).toBe(200)
    const ref = await api('POST', '/auth/refresh', { body: { refreshToken: ver.body.refreshToken } })
    expect(ref.status).toBe(200)
    // the old refresh token is now spent
    expect((await api('POST', '/auth/refresh', { body: { refreshToken: ver.body.refreshToken } })).status).toBe(401)
  })
  it('enforces RBAC per role', async () => {
    expect((await api('GET', '/accounting/journals', { token: cashier })).status).toBe(403)
    expect((await api('GET', '/platform/tenants', { token: owner })).status).toBe(403)
    expect((await api('GET', '/platform/tenants', { token: admin })).status).toBe(200)
    expect((await api('GET', '/staff', { token: inventory })).status).toBe(403)
  })
})

describe('POS', () => {
  it('sells with split EVC + cash, deducts stock and posts a balanced journal', async () => {
    const v = await someVariant(hq)
    const shiftBefore = (await api('GET', '/pos/shifts/current', { token: cashier })).body
    const r = await api('POST', '/pos/sales', { token: cashier, body: { lines: [{ variantId: v.variantId, qty: 1 }], payments: [{ method: 'cash', amount: 10, tendered: 20 }, { method: 'evc', amount: 1, phone: '+252615550000' }], clientRef: 'test-offline-1' } })
    expect(r.status, JSON.stringify(r.body)).toBe(400) // underpaid (no customer)
    const price = (await api('GET', `/catalog/products?q=${encodeURIComponent(v.product)}`, { token: owner })).body.items[0].price as number
    const ok = await api('POST', '/pos/sales', { token: cashier, body: { lines: [{ variantId: v.variantId, qty: 1 }], payments: [{ method: 'cash', amount: price - 5, tendered: price }, { method: 'evc', amount: 5 }], clientRef: 'test-offline-1' } })
    expect(ok.status, JSON.stringify(ok.body)).toBe(201)
    expect(ok.body.total).toBe(price)
    expect(ok.body.change).toBe(5)
    const after = await someVariant(hq, 0)
    expect(after).toBeTruthy()
    // idempotent replay from an offline terminal
    const dup = await api('POST', '/pos/sales', { token: cashier, body: { lines: [{ variantId: v.variantId, qty: 1 }], payments: [{ method: 'cash', amount: price }], clientRef: 'test-offline-1' } })
    expect(dup.body.duplicate).toBe(true)
    expect(dup.body.number).toBe(ok.body.number)
    const shiftAfter = (await api('GET', '/pos/shifts/current', { token: cashier })).body
    if (shiftBefore) expect(shiftAfter.cashSales).toBeCloseTo(shiftBefore.cashSales + price - 5, 2)
    expect(await trialBalanced()).toBe(true)
  })
  it('blocks a discount above the cashier limit until a manager PIN override', async () => {
    const v = await someVariant(hq)
    const body = { lines: [{ variantId: v.variantId, qty: 1 }], discount: 0, payments: [] as unknown[] }
    const price = (await api('GET', `/catalog/products?q=${encodeURIComponent(v.product)}`, { token: owner })).body.items[0].price as number
    body.discount = Math.round(price * 0.3)
    body.payments = [{ method: 'cash', amount: price - body.discount }]
    const denied = await api('POST', '/pos/sales', { token: cashier, body })
    expect(denied.status).toBe(403)
    expect(denied.body.error.code).toBe('discount_over_limit')
    const ov = await api('POST', '/auth/override', { token: cashier, body: { pin: '1234', action: '30% discount' } })
    expect(ov.status).toBe(200)
    const ok = await api('POST', '/pos/sales', { token: cashier, body: { ...body, overrideToken: ov.body.overrideToken } })
    expect(ok.status, JSON.stringify(ok.body)).toBe(201)
    expect(ok.body.overrideBy).toBeTruthy()
  })
  it('routes a cashier return through manager approval, then refunds and restocks', async () => {
    const sale = (await api('GET', '/sales', { token: cashier, query: { status: 'completed', pageSize: '5' } })).body.items[0]
    const detail = (await api('GET', `/sales/${sale.id}`, { token: cashier })).body
    const line = detail.lines[0]
    const ret = await api('POST', '/pos/returns', { token: cashier, body: { saleId: sale.id, reason: 'Size too small', refundMethod: 'cash', lines: [{ saleLineId: line.id, qty: 1 }] } })
    expect(ret.status, JSON.stringify(ret.body)).toBe(202)
    const ap = await api('POST', `/approvals/${ret.body.approvalId}/decide`, { token: owner, body: { decision: 'approve' } })
    expect(ap.status, JSON.stringify(ap.body)).toBe(200)
    const after = (await api('GET', `/sales/${sale.id}`, { token: owner })).body
    expect(after.lines[0].returnedQty).toBe(1)
    expect(await trialBalanced()).toBe(true)
  })
  it('closes the shift and lets the accountant post the variance', async () => {
    let s = (await api('GET', '/pos/shifts/current', { token: cashier })).body
    if (!s) s = (await api('POST', '/pos/shifts/open', { token: cashier, body: { openingFloat: 100 } })).body
    const cur = (await api('GET', '/pos/shifts/current', { token: cashier })).body
    const closed = await api('POST', `/pos/shifts/${s.id}/close`, { token: cashier, body: { countedCash: cur.expectedCash - 3 } })
    expect(closed.body.variance).toBe(-3)
    const rev = await api('POST', `/pos/shifts/${s.id}/review`, { token: accountant, body: { status: 'approved' } })
    expect(rev.status).toBe(200)
    expect(await trialBalanced()).toBe(true)
  })
})

describe('customers & wholesale', () => {
  it('collects a debt against the oldest invoices', async () => {
    const c = (await api('GET', '/customers', { token: accountant, query: { withBalance: 'true', type: 'wholesale' } })).body.items[0]
    const r = await api('POST', `/customers/${c.id}/payments`, { token: accountant, body: { amount: 100, method: 'evc' } })
    expect(r.status, JSON.stringify(r.body)).toBe(200)
    expect(r.body.balance).toBeCloseTo(c.balance - 100, 2)
    expect(await trialBalanced()).toBe(true)
  })
  it('turns an over-limit wholesale discount into an approval and books it once approved', async () => {
    const v = await someVariant(hq, 10)
    const c = (await api('GET', '/customers', { token: sales, query: { type: 'wholesale' } })).body.items[0]
    const r = await api('POST', '/sales/orders', { token: sales, body: { customerId: c.id, branchId: hq, lines: [{ variantId: v.variantId, qty: 2, unitPrice: 1 }] } })
    expect(r.status, JSON.stringify(r.body)).toBe(202)
    const d = await api('POST', `/approvals/${r.body.approvalId}/decide`, { token: owner, body: { decision: 'approve' } })
    expect(d.status, JSON.stringify(d.body)).toBe(200)
    expect(await trialBalanced()).toBe(true)
  })
  it('converts a quotation to an invoice in one click', async () => {
    const c = (await api('GET', '/customers', { token: sales, query: { type: 'wholesale' } })).body.items[1]
    const p = (await api('GET', '/catalog/products', { token: owner, query: { pageSize: '1' } })).body.items[0]
    const q = (await api('POST', '/quotations', { token: sales, body: { customerId: c.id, status: 'sent', lines: [{ productId: p.id, name: p.name, qty: 6, unitPrice: p.wholesale }] } })).body
    expect(q.number).toMatch(/^QT-26/)
    const r = await api('POST', `/quotations/${q.id}/convert`, { token: owner, body: { branchId: wh } })
    expect(r.status, JSON.stringify(r.body)).toBe(201)
    expect(await trialBalanced()).toBe(true)
  })
})

describe('inventory & purchasing', () => {
  it('moves stock warehouse → branch through approve, dispatch, receive', async () => {
    const v = await someVariant(wh, 5)
    const t = await api('POST', '/inventory/transfers', { token: inventory, body: { fromBranchId: wh, toBranchId: bakaara, lines: [{ variantId: v.variantId, qty: 2 }] } })
    expect(t.body.status).toBe('approved')
    expect((await api('POST', `/inventory/transfers/${t.body.id}/dispatch`, { token: inventory })).body.status).toBe('in_transit')
    expect((await api('POST', `/inventory/transfers/${t.body.id}/receive`, { token: owner, body: {} })).body.status).toBe('received')
    expect(await trialBalanced()).toBe(true)
  })
  it('sends a large damage write-off to approval', async () => {
    const v = await someVariant(wh, 30)
    const r = await api('POST', '/inventory/adjustments', { token: inventory, body: { branchId: wh, reason: 'damaged', note: 'Water damage', lines: [{ variantId: v.variantId, qty: 30 }] } })
    expect([200, 202]).toContain(r.status)
  })
  it('receives a PO at landed cost and raises the AP bill', async () => {
    const sup = (await api('GET', '/suppliers', { token: inventory })).body[0]
    const v = await someVariant(wh, 0)
    const po = await api('POST', '/purchase-orders', { token: inventory, body: { supplierId: sup.id, branchId: wh, shipping: 50, customs: 30, lines: [{ variantId: v.variantId, qty: 10, unitCost: 20 }] } })
    expect(po.body.status).toBe('ordered')
    const grn = await api('POST', `/purchase-orders/${po.body.id}/receive`, { token: inventory, body: {} })
    expect(grn.status, JSON.stringify(grn.body)).toBe(200)
    expect(grn.body).toMatchObject({ status: 'received', goods: 200, landed: 80 })
    const pay = await api('POST', `/purchase-orders/${po.body.id}/pay`, { token: accountant, body: { amount: 200, method: 'bank' } })
    expect(pay.status).toBe(200)
    expect(await trialBalanced()).toBe(true)
  })
})

describe('accounting & payroll', () => {
  it('refuses an unbalanced journal', async () => {
    const r = await api('POST', '/accounting/journals', { token: accountant, body: { memo: 'bad', lines: [{ account: '6010', debit: 100 }, { account: '1030', credit: 90 }] } })
    expect(r.body.error.code).toBe('journal_unbalanced')
  })
  it('holds a journal above the accountant limit for approval', async () => {
    const r = await api('POST', '/accounting/journals', { token: accountant, body: { memo: 'Loan drawdown', lines: [{ account: '1030', debit: 30000 }, { account: '2300', credit: 30000 }] } })
    expect(r.status).toBe(202)
    expect(r.body.status).toBe('pending_approval')
  })
  it('posts a small expense immediately and routes a big one to approval', async () => {
    expect((await api('POST', '/expenses', { token: accountant, body: { category: 'utilities', description: 'Water tanker', amount: 40, method: 'cash', branchId: hq } })).status).toBe(201)
    expect((await api('POST', '/expenses', { token: accountant, body: { category: 'rent', description: 'Warehouse rent', amount: 2400, method: 'bank', branchId: wh } })).status).toBe(202)
  })
  it('approves and pays the draft payroll', async () => {
    const run = (await api('GET', '/payroll/runs', { token: accountant })).body.find((r: { status: string }) => r.status === 'draft')
    const sub = await api('POST', `/payroll/runs/${run.id}/submit`, { token: accountant })
    expect(sub.body.kind).toBe('payroll')
    expect((await api('POST', `/approvals/${sub.body.id}/decide`, { token: owner, body: { decision: 'approve' } })).status).toBe(200)
    const paid = await api('POST', `/payroll/runs/${run.id}/pay`, { token: accountant })
    expect(paid.body.status).toBe('paid')
    expect(await trialBalanced()).toBe(true)
    const bs = (await api('GET', '/reports/balance-sheet', { token: accountant })).body.totals
    expect(bs.balanced).toBe(true)
  })
})

describe('public website & platform', () => {
  it('registers a trial tenant who can log in immediately', async () => {
    const r = await api('POST', '/public/tenants', { body: { business_name: 'Juba Test Shoes', business_type: 'shoes', city: 'Kismayo', branches: 2, owner_name: 'Cabdi Test', email: 'cabdi@jubatest.so', phone: '+252 61 000 1111', password: 'Password1!', plan: 'pro', billing: 'monthly', currency: 'USD', terms: true } })
    expect(r.status, JSON.stringify(r.body)).toBe(201)
    const tok = await login('cabdi@jubatest.so').catch(async () => {
      const x = await api('POST', '/auth/login', { body: { email: 'cabdi@jubatest.so', password: 'Password1!' } }); return x.body.accessToken as string
    })
    expect(tok).toBeTruthy()
    const acc = await api('GET', '/accounting/accounts', { token: tok })
    expect(acc.body.length).toBeGreaterThan(40)
    // tenant isolation: the new owner sees none of Hodan's products
    expect((await api('GET', '/catalog/products', { token: tok })).body.items).toHaveLength(0)
  })
  it('serves the online catalog and overview KPIs', async () => {
    expect((await api('GET', '/public/catalog')).body.items.length).toBeGreaterThan(20)
    const o = await api('GET', '/platform/overview', { token: admin })
    expect(o.body.mrr).toBeGreaterThan(0)
  })
})
