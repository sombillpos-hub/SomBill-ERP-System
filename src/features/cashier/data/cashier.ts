import { seeded } from '@cashier/lib/utils'
import { products, customers, type PayMethod, type Product } from './mock'

const r = seeded(77120526)
const pick = <T,>(arr: readonly T[]) => arr[Math.floor(r() * arr.length)]!
const between = (a: number, b: number) => Math.round(a + r() * (b - a))
const pad = (n: number, w = 4) => String(n).padStart(w, '0')
export const dayStr = (daysAgo: number) => {
  const d = new Date(2026, 11, 18)
  d.setDate(d.getDate() - daysAgo)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1, 2)}-${pad(d.getDate(), 2)}`
}
export const TODAY = dayStr(0)

/* ───────── the signed-in cashier ───────── */
export const ME = {
  id: 'E-105', name: 'Ayaan Xasan Warsame', first: 'Ayaan', email: 'ayaan@hodanfashion.so', phone: '+252 61 488 2031',
  branches: ['hq', 'bakaara'], homeBranch: 'hq', terminal: 'POS-HQ-02', hue: 14, pin: '2580',
  discountLimit: 10, // % without manager approval
  monthTarget: 32000,
}
export const MANAGER_PIN = '1234'

/* ───────── money ───────── */
export const SOS_RATE = 25700
export const DENOMS_USD = [100, 50, 20, 10, 5, 1] as const
export const DENOMS_SOS = [1000, 500] as const // SOS notes counted at rate

export type Tender = { method: PayMethod; amount: number; phone?: string; ref?: string }
export interface MyLine { productId: string; name: string; sku: string; size: string; color: string; emoji: string; qty: number; price: number; discount: number }
export type SaleStatus = 'completed' | 'partial' | 'return_pending' | 'returned' | 'exchanged'
export interface MySale {
  id: string; date: string; time: string; customerId: string | null; customer: string; phone?: string; lines: MyLine[]
  subtotal: number; discount: number; total: number; tenders: Tender[]; change: number; status: SaleStatus; prints: number
  wa: 'none' | 'sent' | 'delivered' | 'read' | 'failed'; shiftId: string; branch: string
}

const variantOf = (p: Product) => pick(p.variants)
const methodsRetail: PayMethod[] = ['cash', 'cash', 'cash', 'evc', 'evc', 'evc', 'zaad', 'edahab', 'sahal']
const retailCust = customers.filter((c) => c.type === 'retail')

export const shiftIdFor = (daysAgo: number) => `SH-${pad(3120 - daysAgo * 1, 4)}`

function makeSale(i: number, daysAgo: number, hour: number): MySale {
  const p1 = products[(i * 7 + daysAgo * 3) % products.length]!
  const n = r() < 0.55 ? 1 : r() < 0.7 ? 2 : 3
  const ps = [p1, ...Array.from({ length: n - 1 }).map(() => pick(products))]
  const lines: MyLine[] = ps.map((p) => {
    const v = variantOf(p)
    return { productId: p.id, name: p.name, sku: v.sku, size: v.size, color: v.color, emoji: p.emoji, qty: r() < 0.82 ? 1 : 2, price: p.price, discount: r() < 0.12 ? Math.round(p.price * 0.05) : 0 }
  })
  const subtotal = lines.reduce((a, l) => a + l.qty * l.price, 0)
  const lineDisc = lines.reduce((a, l) => a + l.discount * l.qty, 0)
  const extra = r() < 0.1 ? Math.round(subtotal * 0.05) : 0
  const discount = lineDisc + extra
  const total = Math.max(0, subtotal - discount)
  const cust = r() < 0.48 ? retailCust[(i * 3 + daysAgo) % retailCust.length]! : null
  const m = pick(methodsRetail)
  let tenders: Tender[] = [{ method: m, amount: total, phone: m !== 'cash' ? `61${between(1000000, 9999999)}` : undefined, ref: m !== 'cash' ? `TX${between(10000000, 99999999)}` : undefined }]
  let status: SaleStatus = 'completed'
  if (i % 11 === 4) { const part = Math.round(total * 0.6); tenders = [{ method: 'cash', amount: part }, { method: 'evc', amount: total - part, phone: `61${between(1000000, 9999999)}`, ref: `TX${between(10000000, 99999999)}` }] }
  if (cust && i % 13 === 6) { const part = Math.round(total * 0.5); tenders = [{ method: 'cash', amount: part }, { method: 'credit', amount: total - part }]; status = 'partial' }
  if (daysAgo > 0 && i % 17 === 3) status = 'returned'
  if (daysAgo > 0 && i % 19 === 8) status = 'exchanged'
  if (daysAgo <= 2 && i % 23 === 5) status = 'return_pending'
  const change = tenders[0]!.method === 'cash' && tenders.length === 1 ? (Math.ceil(total / 5) * 5 - total) : 0
  const mm = between(0, 59)
  return {
    id: `INV-26${pad(5200 - (daysAgo * 12 + i), 4)}`, date: dayStr(daysAgo), time: `${pad(hour, 2)}:${pad(mm, 2)}`, customerId: cust?.id ?? null, customer: cust?.name ?? 'Walk-in',
    phone: cust?.phone, lines, subtotal, discount, total, tenders, change, status, prints: between(1, 2), wa: cust ? pick(['read', 'delivered', 'sent', 'read', 'failed'] as const) : 'none',
    shiftId: shiftIdFor(daysAgo), branch: daysAgo % 6 === 5 ? 'bakaara' : 'hq',
  }
}

export const mySalesSeed: MySale[] = (() => {
  const out: MySale[] = []
  for (let d = 0; d < 21; d++) {
    if (d % 7 === 6) continue // Friday off
    const count = d === 0 ? 14 : between(9, 17)
    for (let i = 0; i < count; i++) {
      const hour = d === 0 ? 8 + Math.floor((i / count) * 7) : 8 + Math.floor((i / count) * 12)
      out.push(makeSale(i, d, hour))
    }
  }
  return out.sort((a, b) => (a.date + a.time < b.date + b.time ? 1 : -1))
})()

/* ───────── shifts ───────── */
export interface ShiftRec {
  id: string; date: string; branch: string; terminal: string; openedAt: string; closedAt?: string; opening: number
  cashSales: number; mobileSales: number; creditSales: number; refunds: number; drops: number; expected: number; counted?: number; variance?: number
  sales: number; status: 'open' | 'closed'; approvedBy?: string
}
export const shiftsSeed: ShiftRec[] = Array.from({ length: 18 }).flatMap((_, d): ShiftRec[] => {
  const daysAgo = d + 1
  if (daysAgo % 7 === 6) return []
  const ss = mySalesSeed.filter((s) => s.date === dayStr(daysAgo))
  const cash = ss.reduce((a, s) => a + s.tenders.filter((t) => t.method === 'cash').reduce((x, t) => x + t.amount, 0), 0)
  const mobile = ss.reduce((a, s) => a + s.tenders.filter((t) => t.method !== 'cash' && t.method !== 'credit').reduce((x, t) => x + t.amount, 0), 0)
  const credit = ss.reduce((a, s) => a + s.tenders.filter((t) => t.method === 'credit').reduce((x, t) => x + t.amount, 0), 0)
  const opening = pick([100, 150, 200])
  const refunds = daysAgo % 4 === 0 ? between(20, 60) : 0
  const drops = cash > 900 ? 500 : 0
  const expected = opening + cash - refunds - drops
  const variance = daysAgo % 5 === 2 ? -between(2, 15) : daysAgo % 9 === 4 ? between(1, 5) : 0
  return [{
    id: shiftIdFor(daysAgo), date: dayStr(daysAgo), branch: daysAgo % 6 === 5 ? 'bakaara' : 'hq', terminal: daysAgo % 6 === 5 ? 'POS-BK-01' : 'POS-HQ-02', openedAt: `0${pick([7, 8])}:${pad(between(30, 59), 2)}`, closedAt: `${pick([19, 20, 21])}:${pad(between(0, 59), 2)}`,
    opening, cashSales: cash, mobileSales: mobile, creditSales: credit, refunds, drops, expected, counted: expected + variance, variance, sales: ss.length, status: 'closed', approvedBy: variance < -10 ? undefined : 'Hodan Abdi',
  }]
})

/* ───────── returns & exchanges ───────── */
export type ReturnStatus = 'pending' | 'approved' | 'rejected' | 'completed'
export interface ReturnReq {
  id: string; invoice: string; date: string; time: string; kind: 'return' | 'exchange'; customer: string; items: { name: string; sku: string; size: string; toSize?: string; qty: number; price: number; emoji: string }[]
  amount: number; reason: string; refund: PayMethod | 'store_credit' | 'none'; status: ReturnStatus; approver?: string; note?: string
}
const REASONS = ['Size too small', 'Size too large', 'Defect / damaged', 'Wrong colour', 'Changed mind', 'Not as expected']
export const REASONS_SO: Record<string, string> = { 'Size too small': 'Cabbirka waa yar yahay', 'Size too large': 'Cabbirka waa weyn yahay', 'Defect / damaged': 'Cillad / dhaawac', 'Wrong colour': 'Midab khaldan', 'Changed mind': 'Go\'aan beddel', 'Not as expected': 'Sidii la filayay ma aha' }
export const RETURN_REASONS = REASONS
export const returnsSeed: ReturnReq[] = mySalesSeed.filter((s) => s.status !== 'completed' && s.status !== 'partial').slice(0, 10).map((s, i) => {
  const l = s.lines[0]!
  const kind: ReturnReq['kind'] = s.status === 'exchanged' ? 'exchange' : 'return'
  const status: ReturnStatus = s.status === 'return_pending' ? 'pending' : s.status === 'exchanged' ? 'completed' : i % 4 === 3 ? 'rejected' : 'approved'
  const sizes = products.find((p) => p.id === l.productId)?.sizes ?? [l.size]
  const toSize = sizes[(sizes.indexOf(l.size) + 1) % sizes.length]
  return {
    id: `RT-${pad(880 - i, 4)}`, invoice: s.id, date: s.date, time: s.time, kind, customer: s.customer, items: [{ name: l.name, sku: l.sku, size: l.size, toSize: kind === 'exchange' ? toSize : undefined, qty: 1, price: l.price, emoji: l.emoji }],
    amount: kind === 'exchange' ? 0 : l.price - l.discount, reason: kind === 'exchange' ? pick(REASONS.slice(0, 2)) : pick(REASONS), refund: kind === 'exchange' ? 'none' : pick(['cash', 'evc', 'store_credit'] as const),
    status, approver: status === 'approved' || status === 'rejected' ? 'Hodan Abdi' : status === 'completed' ? 'Auto (same price)' : undefined, note: status === 'rejected' ? 'Item worn — outside 7-day policy' : undefined,
  }
})

/* ───────── held carts (seed) ───────── */
export const heldSeed = [
  { id: 'H-01', label: 'Macmiil bluug-ga · Blue shirt guy', time: '10:42', customerId: null as string | null, lines: [products[0]!, products[11]!].map((p) => ({ productId: p.id, name: p.name, sku: p.variants[1]!.sku, size: p.variants[1]!.size, color: p.variants[1]!.color, emoji: p.emoji, qty: 1, price: p.price, discount: 0 })) },
  { id: 'H-02', label: 'Hooyo + 2 carruur', time: '11:15', customerId: 'C-1004', lines: [products[9]!, products[19]!, products[29]!].map((p) => ({ productId: p.id, name: p.name, sku: p.variants[0]!.sku, size: p.variants[0]!.size, color: p.variants[0]!.color, emoji: p.emoji, qty: 1, price: p.price, discount: 0 })) },
]

/* ───────── today ───────── */
export const todaySales = mySalesSeed.filter((s) => s.date === TODAY)
export const hourlyToday = Array.from({ length: 13 }).map((_, i) => {
  const h = 8 + i
  const ss = todaySales.filter((s) => Number(s.time.slice(0, 2)) === h)
  return { h: `${h}:00`, sales: ss.reduce((a, s) => a + s.total, 0), count: ss.length, future: h > 14 }
})
export const last14 = Array.from({ length: 14 }).map((_, i) => {
  const d = dayStr(13 - i)
  const ss = mySalesSeed.filter((s) => s.date === d)
  return { d: d.slice(5), total: ss.reduce((a, s) => a + s.total, 0), count: ss.length }
})

export const fmtSOS = (usd: number) => `${Math.round(usd * SOS_RATE).toLocaleString('en-US')} SOS`
