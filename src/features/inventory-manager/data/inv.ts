import { seeded } from '@inventory/lib/utils'
import { branches, products, totalStock, type Product } from './mock'

const r = seeded(77120618)
const between = (a: number, b: number) => Math.round(a + r() * (b - a))
export const dayStr = (daysAgo: number) => { const d = new Date(2026, 11, 18); d.setDate(d.getDate() - daysAgo); return d.toISOString().slice(0, 10) }
export const TODAY = dayStr(0)

export const ME = {
  name: 'Yusuf Daahir Warsame', first: 'Yusuf', code: 'INV-01', email: 'yusuf@hodanfashion.so', phone: '+252 61 555 9020', hue: 200,
  home: 'wh', adjustApproveUpTo: 500, poApproveUpTo: 15000, joined: '2020-08-01',
}

/* ───────── warehouse zones & bins (Central Warehouse) ───────── */
export interface Zone { id: string; name: string; so: string; kind: 'rack' | 'bulk' | 'cold' | 'dock' | 'quarantine'; capacity: number; used: number; hue: number; x: number; y: number; w: number; d: number; h: number }
export const ZONES: Zone[] = [
  { id: 'A', name: 'Rack A · Sneakers', so: 'Khaanadda A · Sneakers', kind: 'rack', capacity: 2400, used: 2010, hue: 12, x: 0, y: 0, w: 3, d: 1, h: 4 },
  { id: 'B', name: 'Rack B · Formal shoes', so: 'Khaanadda B · Kabo rasmi', kind: 'rack', capacity: 1800, used: 1220, hue: 24, x: 0, y: 2, w: 3, d: 1, h: 3 },
  { id: 'C', name: 'Rack C · Abaya & clothing', so: 'Khaanadda C · Cabaayado & dhar', kind: 'rack', capacity: 2000, used: 1540, hue: 280, x: 4, y: 0, w: 2, d: 1, h: 4 },
  { id: 'D', name: 'Rack D · Kids & bags', so: 'Khaanadda D · Carruur & boorsooyin', kind: 'rack', capacity: 1400, used: 610, hue: 160, x: 4, y: 2, w: 2, d: 1, h: 2 },
  { id: 'E', name: 'Bulk cartons', so: 'Kartoonnada waaweyn', kind: 'bulk', capacity: 3200, used: 2890, hue: 36, x: 7, y: 0, w: 2, d: 3, h: 2 },
  { id: 'Q', name: 'Quarantine / damaged', so: 'Karantiil / dhaawac', kind: 'quarantine', capacity: 300, used: 74, hue: 350, x: 7, y: 4, w: 1, d: 1, h: 1 },
  { id: 'DK', name: 'Receiving dock', so: 'Albaabka helitaanka', kind: 'dock', capacity: 600, used: 312, hue: 200, x: 0, y: 4, w: 6, d: 1, h: 1 },
]
export interface Bin { code: string; zone: string; level: number; slot: number; fill: number; sku?: string; product?: string }
export const BINS: Bin[] = ZONES.filter((z) => z.kind === 'rack').flatMap((z) => Array.from({ length: z.h }).flatMap((_, level) => Array.from({ length: 6 }).map((__, slot) => {
  const p = products[(z.id.charCodeAt(0) * 7 + level * 6 + slot) % products.length]!
  const fill = Math.min(100, Math.max(0, Math.round((z.used / z.capacity) * 100 + (r() - 0.5) * 70)))
  return { code: `${z.id}-${level + 1}-${String(slot + 1).padStart(2, '0')}`, zone: z.id, level, slot, fill, sku: fill > 0 ? p.sku : undefined, product: fill > 0 ? p.name : undefined }
})))
export const binOf = (p: Product) => BINS.find((b) => b.sku === p.sku)?.code ?? `E-${(parseInt(p.id.slice(2)) % 9) + 1}`

/* ───────── weekly trend, valuation ───────── */
export const weekly = Array.from({ length: 12 }).map((_, i) => ({ w: `W${i + 1}`, in: 700 + between(0, 700), out: 650 + between(0, 640), damaged: between(2, 18) }))
export const valuationTrend = Array.from({ length: 12 }).map((_, i) => ({ m: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][i]!, value: Math.round(420000 + i * 9800 + (r() - 0.5) * 30000), turnover: +(3.1 + r() * 1.6).toFixed(1) }))

/** Days-of-cover for a product (at shop level). */
export const daysCover = (p: Product) => Math.round(totalStock(p) / Math.max(0.2, p.sold30 / 30))
/** ABC class by 30-day sales value. */
export function abcClass(list: Product[]) {
  const sorted = [...list].sort((a, b) => b.sold30 * b.price - a.sold30 * a.price)
  const total = sorted.reduce((s, p) => s + p.sold30 * p.price, 0)
  let acc = 0
  const map: Record<string, 'A' | 'B' | 'C'> = {}
  sorted.forEach((p) => { acc += p.sold30 * p.price; map[p.id] = acc / total <= 0.7 ? 'A' : acc / total <= 0.9 ? 'B' : 'C' })
  return map
}
export const AGE_BUCKETS = [
  { key: '0-30', so: '0–30 maalmood', en: '0–30 days', color: '#22D39A' },
  { key: '31-60', so: '31–60 maalmood', en: '31–60 days', color: '#FFB547' },
  { key: '61-90', so: '61–90 maalmood', en: '61–90 days', color: '#FC8321' },
  { key: '90+', so: '90+ maalmood', en: '90+ days', color: '#FF4D6A' },
] as const
export const ageBucket = (days: number) => (days <= 30 ? '0-30' : days <= 60 ? '31-60' : days <= 90 ? '61-90' : '90+')

/* ───────── cycle counts ───────── */
export interface CountLine { sku: string; product: string; variant: string; bin: string; expected: number; counted: number | null }
export interface CountSession { id: string; name: string; zone: string; branch: string; date: string; by: string; status: 'scheduled' | 'running' | 'done'; lines: CountLine[]; accuracy?: number }
export const SEED_COUNTS: CountSession[] = (() => {
  const mk = (id: string, name: string, zone: string, branch: string, d: number, by: string, status: CountSession['status'], n: number, seed: number): CountSession => {
    const lines: CountLine[] = Array.from({ length: n }).map((_, i) => {
      const p = products[(seed + i * 3) % products.length]!; const v = p.variants[i % p.variants.length]!
      const expected = v.stock[branch] ?? between(2, 20)
      const counted = status === 'done' ? Math.max(0, expected + (i % 9 === 2 ? -1 : i % 11 === 7 ? 1 : 0)) : status === 'running' && i < n / 2 ? Math.max(0, expected - (i % 4 === 1 ? 1 : 0)) : null
      return { sku: v.sku, product: p.name, variant: `${v.color} / ${v.size}`, bin: `${zone}-${(i % 3) + 1}-${String((i % 6) + 1).padStart(2, '0')}`, expected, counted }
    })
    const done = lines.filter((l) => l.counted !== null)
    return { id, name, zone, branch, date: dayStr(d), by, status, lines, accuracy: done.length ? Math.round((done.filter((l) => l.counted === l.expected).length / done.length) * 1000) / 10 : undefined }
  }
  return [
    mk('CC-2612', 'Rack A · Sneakers weekly', 'A', 'wh', 0, 'Yusuf Daahir Warsame', 'running', 14, 0),
    mk('CC-2611', 'Bakaara floor — shoes wall', 'B', 'bakaara', 2, 'Abdiqani Nur', 'scheduled', 10, 5),
    mk('CC-2610', 'Rack C · Abaya', 'C', 'wh', 6, 'Yusuf Daahir Warsame', 'done', 12, 9),
    mk('CC-2609', 'Hodan HQ — full count', 'A', 'hq', 13, 'Hamdi Cali', 'done', 16, 13),
    mk('CC-2608', 'Rack D · Kids & bags', 'D', 'wh', 20, 'Yusuf Daahir Warsame', 'done', 9, 17),
  ]
})()

/* ───────── suppliers scorecard extras ───────── */
export const SUP_SCORE: Record<string, { onTime: number; fillRate: number; defect: number }> = {
  'S-01': { onTime: 96, fillRate: 98, defect: 0.4 }, 'S-02': { onTime: 78, fillRate: 91, defect: 2.1 }, 'S-03': { onTime: 92, fillRate: 97, defect: 0.9 }, 'S-04': { onTime: 94, fillRate: 99, defect: 0.3 },
  'S-05': { onTime: 81, fillRate: 88, defect: 1.6 }, 'S-06': { onTime: 88, fillRate: 93, defect: 3.2 }, 'S-07': { onTime: 84, fillRate: 90, defect: 1.2 }, 'S-08': { onTime: 99, fillRate: 100, defect: 0.2 },
}

export const LOCATIONS = branches
