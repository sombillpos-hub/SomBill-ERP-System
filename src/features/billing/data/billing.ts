/* ─────────────────────────────────────────────────────────────────────────────
 * SomBill Subscription & Billing — mock data.
 * Shapes mirror the backend billing module (/api/v1/billing/* and /api/v1/platform/billing/*),
 * so swapping these for real fetches is a one-line change per query.
 * Today in the demo = 2026-12-21.
 * ──────────────────────────────────────────────────────────────────────────── */
import { seeded } from '@billing/lib/utils'

export const TODAY = new Date('2026-12-21T09:00:00Z')
export const iso = (d: Date) => d.toISOString().slice(0, 10)
export const addDays = (d: Date, n: number) => new Date(d.getTime() + n * 86400000)

/* ───────── plans ───────── */
export type PlanId = 'starter' | 'pro' | 'enterprise'
export type Cycle = 'monthly' | 'yearly'
export type LimitKey = 'branches' | 'users' | 'products' | 'storageGb' | 'whatsapp' | 'terminals'

export interface Plan {
  id: PlanId; name: string; so: string; tagline: string; taglineSo: string
  monthly: number; yearly: number; color: string; hue: number
  limits: Record<LimitKey, number | null> // null = unlimited
  features: { en: string; so: string }[]
  trialDays: number
}

export const PLANS: Plan[] = [
  {
    id: 'starter', name: 'Starter', so: 'Bilow', tagline: 'For a single shop getting started', taglineSo: 'Dukaan keliya oo bilaabaya',
    monthly: 29, yearly: 290, color: '#F36A19', hue: 24, trialDays: 14,
    limits: { branches: 1, users: 3, products: 500, storageGb: 2, whatsapp: 300, terminals: 2 },
    features: [
      { en: 'POS terminal + receipts', so: 'POS + rasiidyo' }, { en: 'Products & variants', so: 'Alaab & noocyo' },
      { en: 'Daily sales reports', so: 'Warbixin iib maalinle ah' }, { en: 'Customer records', so: 'Diiwaanka macaamiisha' },
    ],
  },
  {
    id: 'pro', name: 'Business Pro', so: 'Ganacsi Pro', tagline: 'Multi-branch retail & wholesale', taglineSo: 'Laamo badan · tafaariiq & jumlo',
    monthly: 79, yearly: 790, color: '#E94312', hue: 12, trialDays: 14,
    limits: { branches: 5, users: 15, products: 5000, storageGb: 20, whatsapp: 3000, terminals: 10 },
    features: [
      { en: 'Everything in Starter', so: 'Wax walba oo Bilow ah' }, { en: 'Multi-branch inventory & transfers', so: 'Kayd laamo badan & u-wareejin' },
      { en: 'Accounting, P&L, balance sheet', so: 'Xisaab, faa\'iido & khasaare' }, { en: 'WhatsApp debt reminders', so: 'Xasuusin deyn WhatsApp' },
      { en: 'Purchases & suppliers', so: 'Iibsasho & alaab-qeybiyeyaal' },
    ],
  },
  {
    id: 'enterprise', name: 'Enterprise', so: 'Shirkad Weyn', tagline: 'Chains, groups & hospitality', taglineSo: 'Silsilado, kooxo & martigelin',
    monthly: 199, yearly: 1990, color: '#BC0007', hue: 356, trialDays: 30,
    limits: { branches: null, users: null, products: null, storageGb: 200, whatsapp: 20000, terminals: null },
    features: [
      { en: 'Everything in Business Pro', so: 'Wax walba oo Pro ah' }, { en: 'Unlimited branches & users', so: 'Laamo & isticmaalayaal aan xad lahayn' },
      { en: 'AI insights & forecasting', so: 'Falanqayn AI & saadaal' }, { en: 'Open API + webhooks', so: 'API furan + webhooks' },
      { en: 'Dedicated success manager', so: 'Maamule gaar ah oo kaa caawiya' }, { en: '99.95% SLA', so: 'SLA 99.95%' },
    ],
  },
]
export const planById = (id: PlanId) => PLANS.find((p) => p.id === id)!
export const priceOf = (p: Plan, c: Cycle) => (c === 'monthly' ? p.monthly : p.yearly)

export const LIMIT_META: Record<LimitKey, { en: string; so: string; unit?: string }> = {
  branches: { en: 'Branches', so: 'Laamo' },
  users: { en: 'Users', so: 'Isticmaalayaal' },
  products: { en: 'Products', so: 'Alaab' },
  storageGb: { en: 'Storage', so: 'Kayd-xog', unit: 'GB' },
  whatsapp: { en: 'WhatsApp messages / mo', so: 'Fariimaha WhatsApp / bil' },
  terminals: { en: 'POS terminals', so: 'Mashiinada POS' },
}

export const FEATURE_MATRIX: { group: { en: string; so: string }; rows: { en: string; so: string; v: [string | boolean, string | boolean, string | boolean] }[] }[] = [
  { group: { en: 'Selling', so: 'Iibka' }, rows: [
    { en: 'POS terminal (offline-ready)', so: 'POS (shaqeeya offline)', v: [true, true, true] },
    { en: 'Mobile money split payments', so: 'Lacag-bixin mobile oo la qaybiyo', v: [true, true, true] },
    { en: 'Wholesale quotations & proforma', so: 'Qiimeyn jumlo & proforma', v: [false, true, true] },
  ] },
  { group: { en: 'Scale', so: 'Ballaarin' }, rows: [
    { en: 'Branches', so: 'Laamo', v: ['1', '5', '∞'] },
    { en: 'Users', so: 'Isticmaalayaal', v: ['3', '15', '∞'] },
    { en: 'Products', so: 'Alaab', v: ['500', '5,000', '∞'] },
    { en: 'POS terminals', so: 'Mashiinada POS', v: ['2', '10', '∞'] },
  ] },
  { group: { en: 'Finance', so: 'Maaliyadda' }, rows: [
    { en: 'Accounting & financial statements', so: 'Xisaab & warbixinno maaliyadeed', v: [false, true, true] },
    { en: 'Payroll', so: 'Mushahar', v: [false, true, true] },
    { en: 'Multi-currency (USD + SOS)', so: 'Lacag badan (USD + SOS)', v: [true, true, true] },
  ] },
  { group: { en: 'Intelligence', so: 'Sirdoon' }, rows: [
    { en: 'AI sales forecast', so: 'Saadaasha iibka AI', v: [false, 'Add-on', true] },
    { en: 'Open API & webhooks', so: 'API furan & webhooks', v: [false, false, true] },
    { en: 'Audit log retention', so: 'Kaydinta log-ga', v: ['30d', '1 yr', '7 yrs'] },
  ] },
]

/* ───────── add-ons ───────── */
export type AddonId = 'branch' | 'users5' | 'wa1000' | 'storage10' | 'ai' | 'offline' | 'support'
export interface Addon { id: AddonId; en: string; so: string; descEn: string; descSo: string; price: number; per: 'month' | 'once'; icon: string; hue: number; grants?: Partial<Record<LimitKey, number>> }
export const ADDONS: Addon[] = [
  { id: 'branch', en: 'Extra branch license', so: 'Liisan laan dheeraad ah', descEn: '+1 branch, +2 users, +2 POS terminals', descSo: '+1 laan, +2 isticmaale, +2 POS', price: 15, per: 'month', icon: 'store', hue: 12, grants: { branches: 1, users: 2, terminals: 2 } },
  { id: 'users5', en: 'User pack ×5', so: 'Xirmo 5 isticmaale', descEn: '+5 staff logins with PIN', descSo: '+5 shaqaale oo PIN leh', price: 10, per: 'month', icon: 'users', hue: 200, grants: { users: 5 } },
  { id: 'wa1000', en: 'WhatsApp credits ×1,000', so: '1,000 fariimo WhatsApp', descEn: 'Receipts, reminders, promos', descSo: 'Rasiid, xasuusin, xayeysiis', price: 8, per: 'once', icon: 'message', hue: 140, grants: { whatsapp: 1000 } },
  { id: 'storage10', en: 'Storage +10 GB', so: 'Kayd +10 GB', descEn: 'Product photos, documents, backups', descSo: 'Sawirro, dukumiintiyo, kayd', price: 5, per: 'month', icon: 'disk', hue: 260, grants: { storageGb: 10 } },
  { id: 'ai', en: 'AI Insights', so: 'Falanqayn AI', descEn: 'Sales forecast + smart reorder', descSo: 'Saadaal iib + dib-u-dalbasho caqli', price: 19, per: 'month', icon: 'sparkles', hue: 290 },
  { id: 'offline', en: 'Offline POS Pro', so: 'POS Offline Pro', descEn: '72h offline selling, auto-sync', descSo: '72 saac iib offline, isku-xir otomaatig', price: 9, per: 'month', icon: 'wifi', hue: 36 },
  { id: 'support', en: 'Priority support 24/7', so: 'Taageero degdeg 24/7', descEn: 'WhatsApp line, 15-min response', descSo: 'Khad WhatsApp, jawaab 15 daqiiqo', price: 25, per: 'month', icon: 'headset', hue: 330 },
]
export const addonById = (id: AddonId) => ADDONS.find((a) => a.id === id)!

/* ───────── payment providers ───────── */
export type MethodKind = 'evc' | 'zaad' | 'edahab' | 'sahal' | 'card' | 'bank'
export interface Provider { id: MethodKind; name: string; operator: string; color: string; color2: string; ussd?: string; prefix?: string; fee: number }
export const PROVIDERS: Provider[] = [
  { id: 'evc', name: 'EVC Plus', operator: 'Hormuud', color: '#0A8F3C', color2: '#06501F', ussd: '*712*', prefix: '+252 61', fee: 0 },
  { id: 'zaad', name: 'Zaad', operator: 'Telesom', color: '#1B63C6', color2: '#0B336E', ussd: '*220*', prefix: '+252 63', fee: 0 },
  { id: 'edahab', name: 'e-Dahab', operator: 'Somtel', color: '#E0A100', color2: '#7A5400', ussd: '*110*', prefix: '+252 62', fee: 0 },
  { id: 'sahal', name: 'Sahal', operator: 'Golis', color: '#7B2FBE', color2: '#3F1466', ussd: '*828*', prefix: '+252 90', fee: 0 },
  { id: 'card', name: 'Visa / Mastercard', operator: 'Card', color: '#1C1C28', color2: '#3A3A55', fee: 2.9 },
  { id: 'bank', name: 'Bank transfer', operator: 'Premier Bank', color: '#0F4C5C', color2: '#06262E', fee: 0 },
]
export const provider = (id: MethodKind) => PROVIDERS.find((p) => p.id === id)!

export interface PayMethod { id: string; kind: MethodKind; label: string; holder: string; expiry?: string; isDefault: boolean; addedOn: string; verified: boolean }
export const SEED_METHODS: PayMethod[] = [
  { id: 'pm1', kind: 'evc', label: '+252 61 555 0142', holder: 'Hodan Abdi Warsame', isDefault: true, addedOn: '2024-02-11', verified: true },
  { id: 'pm2', kind: 'zaad', label: '+252 63 444 1290', holder: 'Khadar Muse', isDefault: false, addedOn: '2025-06-20', verified: true },
  { id: 'pm3', kind: 'card', label: '•••• 4821', holder: 'HODAN A WARSAME', expiry: '09/28', isDefault: false, addedOn: '2025-11-03', verified: true },
  { id: 'pm4', kind: 'bank', label: 'Premier Bank · ••• 7730', holder: 'Hodan Fashion & Footwear Ltd', isDefault: false, addedOn: '2024-02-11', verified: true },
]

/* ───────── tenant (the logged-in owner) ───────── */
export const TENANT = {
  id: 'TN-01000', name: 'Hodan Fashion & Footwear', legal: 'Hodan Fashion & Footwear Ltd', owner: 'Hodan Abdi Warsame', email: 'hodan@hodanfashion.so',
  phone: '+252 61 555 0142', city: 'Mogadishu', taxId: 'TIN-0049-21877', since: '2024-02-11', slug: 'hodan-fashion',
}

export interface Branch { id: string; name: string; city: string; hue: number; isWarehouse?: boolean; users: number; terminals: number }
export const BRANCHES: Branch[] = [
  { id: 'hq', name: 'Hodan HQ', city: 'Mogadishu · Hodan', hue: 8, users: 5, terminals: 3 },
  { id: 'bakaara', name: 'Bakaara Market', city: 'Mogadishu · Bakaara', hue: 24, users: 3, terminals: 2 },
  { id: 'hargeisa', name: 'Hargeisa Center', city: 'Hargeisa · Waheen', hue: 350, users: 2, terminals: 2 },
  { id: 'garowe', name: 'Garowe Mall', city: 'Garowe · Central', hue: 36, users: 2, terminals: 1 },
  { id: 'wh', name: 'Central Warehouse', city: 'Mogadishu · Port Rd', hue: 200, isWarehouse: true, users: 2, terminals: 1 },
]

export type LicenseStatus = 'active' | 'expiring' | 'suspended' | 'unassigned'
export interface Device { id: string; name: string; kind: 'pos' | 'tablet' | 'phone'; lastSeen: string; online: boolean }
export interface License { id: string; key: string; branchId: string | null; branchName: string; city: string; hue: number; source: 'plan' | 'addon'; status: LicenseStatus; activatedOn: string; renewsOn: string; seats: number; seatsUsed: number; devices: Device[]; isWarehouse?: boolean }

const key = (r: () => number) => 'SB-' + Array.from({ length: 4 }, () => Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(r() * 32)]).join('')).join('-')
export function seedLicenses(): License[] {
  const r = seeded(4040)
  return BRANCHES.map((b, i) => ({
    id: `lic-${b.id}`, key: key(r), branchId: b.id, branchName: b.name, city: b.city, hue: b.hue, source: 'plan' as const,
    status: 'active' as LicenseStatus, activatedOn: ['2024-02-11', '2024-02-11', '2024-06-20', '2025-02-11', '2024-08-01'][i]!, renewsOn: '2027-01-11',
    seats: b.users + 1, seatsUsed: b.users, isWarehouse: b.isWarehouse,
    devices: Array.from({ length: b.terminals }, (_, k) => ({
      id: `${b.id}-d${k}`, name: b.isWarehouse ? `Scanner WH-0${k + 1}` : `POS-${b.id.slice(0, 3).toUpperCase()}-0${k + 1}`,
      kind: (b.isWarehouse ? 'tablet' : k === 2 ? 'phone' : 'pos') as Device['kind'], lastSeen: k === 0 ? 'now' : `${(k * 7) % 50 + 2} min ago`, online: !(i === 3 && k === 0),
    })),
  }))
}

/* ───────── usage ───────── */
export const USAGE_BASE: Record<LimitKey, number> = { branches: 5, users: 19, products: 4212, storageGb: 13.8, whatsapp: 2640, terminals: 9 }
/** 30 days of daily usage for the usage page. */
export function usageSeries(k: LimitKey) {
  const r = seeded(k.length * 97 + 11)
  const end = USAGE_BASE[k]
  return Array.from({ length: 30 }, (_, i) => {
    const d = addDays(TODAY, i - 29)
    const v = k === 'whatsapp' ? Math.round((end / 30) * (i + 1) * (0.9 + r() * 0.2)) : +(end * (0.86 + (0.14 * i) / 29) * (0.995 + r() * 0.01)).toFixed(k === 'storageGb' ? 1 : 0)
    return { d: iso(d).slice(5), v: i === 29 ? end : v }
  })
}
export const WA_BREAKDOWN = [
  { en: 'Receipts', so: 'Rasiidyo', v: 1480, color: '#FC8321' },
  { en: 'Debt reminders', so: 'Xasuusin deyn', v: 690, color: '#E94312' },
  { en: 'Promotions', so: 'Xayeysiis', v: 310, color: '#BC0007' },
  { en: 'OTP & alerts', so: 'OTP & digniin', v: 160, color: '#5B9BFF' },
]

/* ───────── invoices ───────── */
export type InvStatus = 'paid' | 'open' | 'overdue' | 'failed' | 'refunded' | 'void'
export interface InvLine { en: string; so: string; qty: number; unit: number; amount: number }
export interface Invoice { id: string; number: string; issued: string; due: string; period: string; status: InvStatus; method?: MethodKind; ref?: string; paidOn?: string; lines: InvLine[]; subtotal: number; tax: number; credit: number; total: number }

const mk = (n: number, issued: Date, lines: InvLine[], status: InvStatus, method?: MethodKind, credit = 0): Invoice => {
  const subtotal = lines.reduce((a, l) => a + l.amount, 0)
  const total = Math.max(0, +(subtotal - credit).toFixed(2))
  const end = new Date(issued.getFullYear(), issued.getMonth() + 1, issued.getDate() - 1)
  return {
    id: `inv-${n}`, number: `SB-${issued.getFullYear()}-${String(n).padStart(5, '0')}`, issued: iso(issued), due: iso(addDays(issued, 7)),
    period: `${iso(issued)} → ${iso(end)}`, status, method, ref: method ? `${method.toUpperCase()}-${(n * 7919) % 900000 + 100000}` : undefined,
    paidOn: status === 'paid' ? iso(addDays(issued, n % 3)) : undefined, lines, subtotal, tax: 0, credit, total,
  }
}
export function seedInvoices(): Invoice[] {
  const out: Invoice[] = []
  const methods: MethodKind[] = ['evc', 'evc', 'zaad', 'evc', 'card', 'evc', 'bank', 'evc']
  for (let m = 0; m < 14; m++) {
    const issued = new Date(Date.UTC(2025, 10 + m, 11))
    if (issued > TODAY) break
    const lines: InvLine[] = [{ en: 'Business Pro — monthly', so: 'Ganacsi Pro — bille', qty: 1, unit: 79, amount: 79 }]
    if (m >= 3) lines.push({ en: 'Add-on · WhatsApp credits ×1,000', so: 'Dheeri · 1,000 fariimo WhatsApp', qty: m % 4 === 0 ? 2 : 1, unit: 8, amount: m % 4 === 0 ? 16 : 8 })
    if (m >= 6) lines.push({ en: 'Add-on · Storage +10 GB', so: 'Dheeri · Kayd +10 GB', qty: 1, unit: 5, amount: 5 })
    if (m >= 9) lines.push({ en: 'Add-on · User pack ×5', so: 'Dheeri · Xirmo 5 isticmaale', qty: 1, unit: 10, amount: 10 })
    const n = 21800 + m * 37
    out.push(mk(n, issued, lines, m === 7 ? 'refunded' : 'paid', methods[m % methods.length], m === 9 ? 12.5 : 0))
  }
  // one failed retry that was later recovered
  out.splice(10, 0, { ...out[10]!, id: 'inv-failed', number: out[10]!.number + '-R1', status: 'failed', paidOn: undefined, ref: 'EVC-DECLINED-51' })
  return out.reverse()
}

/** Monthly spend for the overview chart (last 12 months). */
export function spendSeries(invoices: Invoice[]) {
  const map = new Map<string, number>()
  invoices.filter((i) => i.status === 'paid').forEach((i) => map.set(i.issued.slice(0, 7), (map.get(i.issued.slice(0, 7)) ?? 0) + i.total))
  return [...map.entries()].sort().slice(-12).map(([m, v]) => ({ m: new Date(m + '-15').toLocaleString('en-US', { month: 'short' }), v }))
}

/* ───────── Super Admin: platform billing ───────── */
export type SubStatus = 'active' | 'trialing' | 'past_due' | 'suspended' | 'canceled'
export interface TenantSub { id: string; name: string; owner: string; city: string; plan: PlanId; cycle: Cycle; status: SubStatus; mrr: number; branches: number; addons: number; renews: string; method: MethodKind; since: string; hue: number; trialLeft?: number; failed?: number; health: number }

const NAMES = ['Hodan Fashion & Footwear', 'Xamar Electronics', 'Bakaara Wholesale Co.', 'Daallo Pharmacy Group', 'Berbera Port Traders', 'Juba Supermarket', 'Kismayo Fresh Foods', 'Garowe Home Center', 'Bosaso Building Supply', 'Hiiraan Textiles', 'Liido Beach Cafe', 'Mogadishu Mobile Hub', 'Somali Spice House', 'Hargeisa Gold Souq', 'Baidoa Agro Inputs', 'Galkayo Auto Parts', 'Beledweyne Furniture', 'Jowhar Grains', 'Afgooye Fresh Market', 'Banaadir Cosmetics', 'Nugaal Water Co.', 'Sanaag Livestock Feed', 'Burao Shoes & Bags', 'Borama Stationery', 'Erigavo Hardware', 'Dhusamareb Mart', 'Marka Fisheries', 'Laascaanood Pharmacy', 'Wajaale Traders', 'Hamarweyne Tailors', 'Shingani Restaurant', 'KM4 Mini-Mart', 'Bulo Hubey Bakery', 'Taleex Perfumes', 'Ceelasha Fuel', 'Warta Nabadda Optics', 'Badbaado Clinic Supply', 'Sinai Kids Wear', 'Daynile Cement', 'Kaaraan Fabrics']
const CITIES = ['Mogadishu', 'Hargeisa', 'Garowe', 'Bosaso', 'Kismayo', 'Baidoa', 'Berbera', 'Burao', 'Galkayo', 'Beledweyne']
const OWNERS = ['Hodan Abdi', 'Abdirahman Farah', 'Faadumo Jaamac', 'Mohamed Nur', 'Asha Hassan', 'Yasin Omar', 'Sahra Ali', 'Abdiqani Nur', 'Khadra Yusuf', 'Ismail Warsame']
export function seedTenantSubs(): TenantSub[] {
  const r = seeded(777)
  return NAMES.map((name, i) => {
    const plan: PlanId = i === 0 ? 'pro' : r() < 0.42 ? 'starter' : r() < 0.78 ? 'pro' : 'enterprise'
    const cycle: Cycle = i === 0 ? 'monthly' : r() < 0.32 ? 'yearly' : 'monthly'
    const roll = r()
    const status: SubStatus = i === 0 ? 'active' : roll < 0.62 ? 'active' : roll < 0.78 ? 'trialing' : roll < 0.9 ? 'past_due' : roll < 0.96 ? 'suspended' : 'canceled'
    const p = planById(plan)
    const branches = plan === 'starter' ? 1 : plan === 'pro' ? 2 + Math.floor(r() * 4) : 6 + Math.floor(r() * 18)
    const addons = Math.floor(r() * 4)
    const base = cycle === 'monthly' ? p.monthly : p.yearly / 12
    const mrr = status === 'trialing' || status === 'canceled' ? 0 : Math.round(base + addons * 9 + Math.max(0, branches - (p.limits.branches ?? 999)) * 15)
    return {
      id: i === 0 ? 'TN-01000' : `TN-${String(1040 + i * 13).padStart(5, '0')}`, name, owner: OWNERS[i % OWNERS.length]!, city: CITIES[i % CITIES.length]!, plan, cycle, status,
      mrr: i === 0 ? 94 : mrr, branches: i === 0 ? 5 : branches, addons: i === 0 ? 2 : addons, renews: iso(addDays(TODAY, Math.floor(r() * 40) - 5)),
      method: (['evc', 'evc', 'zaad', 'edahab', 'card', 'bank', 'sahal'] as MethodKind[])[Math.floor(r() * 7)]!, since: iso(addDays(TODAY, -Math.floor(60 + r() * 900))), hue: Math.floor(r() * 360),
      trialLeft: status === 'trialing' ? 1 + Math.floor(r() * 13) : undefined, failed: status === 'past_due' ? 1 + Math.floor(r() * 3) : undefined, health: Math.round(55 + r() * 45),
    }
  })
}

/** 12 months of MRR movement for the revenue page. */
export const MRR_MOVES = (() => {
  const r = seeded(2026)
  let mrr = 31800
  return ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((m) => {
    const nw = Math.round(2200 + r() * 1900), exp = Math.round(700 + r() * 900), con = -Math.round(180 + r() * 420), churn = -Math.round(450 + r() * 700)
    const start = mrr
    mrr = start + nw + exp + con + churn
    return { m, start, new: nw, expansion: exp, contraction: con, churn, end: mrr }
  })
})()
export const COHORTS = (() => {
  const r = seeded(99)
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  return months.map((m, i) => ({ m, size: Math.round(28 + r() * 30), cells: Array.from({ length: 12 - i }, (_, k) => (k === 0 ? 100 : Math.round(100 * Math.pow(0.965 - r() * 0.02, k) + (r() - 0.5) * 3))) }))
})()

export type DunStage = 'retry1' | 'retry2' | 'final' | 'suspended' | 'recovered'
export interface DunCase { id: string; tenant: string; tenantId: string; plan: PlanId; amount: number; method: MethodKind; reason: { en: string; so: string }; stage: DunStage; attempts: number; nextRetry?: string; since: string; hue: number }
export function seedDunning(): DunCase[] {
  const r = seeded(31)
  const reasons = [
    { en: 'Insufficient wallet balance', so: 'Haraaga boorsada oo yar' }, { en: 'USSD push timed out', so: 'USSD wuu dhacay (waqti)' },
    { en: 'Card declined (do not honor)', so: 'Kaarka waa la diiday' }, { en: 'Wallet PIN rejected', so: 'PIN-ka boorsada waa khalad' }, { en: 'Bank transfer not received', so: 'Xawilaadda bangiga lama helin' },
  ]
  const stages: DunStage[] = ['retry1', 'retry1', 'retry1', 'retry2', 'retry2', 'retry2', 'final', 'final', 'suspended', 'suspended', 'recovered', 'recovered', 'recovered', 'recovered']
  return stages.map((stage, i) => {
    const plan: PlanId = r() < 0.5 ? 'starter' : r() < 0.85 ? 'pro' : 'enterprise'
    return {
      id: `dn-${i}`, tenant: NAMES[(i * 3 + 5) % NAMES.length]!, tenantId: `TN-${String(1040 + ((i * 3 + 5) % NAMES.length) * 13).padStart(5, '0')}`, plan,
      amount: planById(plan).monthly + Math.round(r() * 30), method: (['evc', 'zaad', 'card', 'edahab', 'bank'] as MethodKind[])[i % 5]!, reason: reasons[i % reasons.length]!, stage,
      attempts: stage === 'retry1' ? 1 : stage === 'retry2' ? 2 : stage === 'final' ? 3 : stage === 'suspended' ? 4 : 1 + (i % 3),
      nextRetry: ['retry1', 'retry2', 'final'].includes(stage) ? iso(addDays(TODAY, 1 + (i % 3))) : undefined, since: iso(addDays(TODAY, -(2 + i))), hue: Math.floor(r() * 360),
    }
  })
}

export interface Coupon { id: string; code: string; en: string; so: string; kind: 'percent' | 'amount' | 'trial'; value: number; duration: 'once' | 'repeating' | 'forever'; months?: number; plans: PlanId[]; redeemed: number; max?: number; expires?: string; active: boolean; hue: number }
export const SEED_COUPONS: Coupon[] = [
  { id: 'c1', code: 'RAMADAN26', en: 'Ramadan launch', so: 'Bilowga Ramadaan', kind: 'percent', value: 30, duration: 'repeating', months: 3, plans: ['starter', 'pro'], redeemed: 64, max: 150, expires: '2027-03-30', active: true, hue: 140 },
  { id: 'c2', code: 'YEARLY2', en: '2 months free on yearly', so: '2 bilood bilaash (sanadle)', kind: 'percent', value: 17, duration: 'forever', plans: ['starter', 'pro', 'enterprise'], redeemed: 211, active: true, hue: 24 },
  { id: 'c3', code: 'PARTNER50', en: 'Reseller partner', so: 'Iibiye la-shaqeeye', kind: 'amount', value: 50, duration: 'once', plans: ['enterprise'], redeemed: 9, max: 40, active: true, hue: 356 },
  { id: 'c4', code: 'TRIAL30', en: 'Extended 30-day trial', so: 'Tijaabo 30 maalmood', kind: 'trial', value: 30, duration: 'once', plans: ['pro', 'enterprise'], redeemed: 38, max: 100, expires: '2027-01-31', active: true, hue: 200 },
  { id: 'c5', code: 'EID25', en: 'Eid promo', so: 'Xayeysiiska Ciidda', kind: 'percent', value: 25, duration: 'once', plans: ['starter'], redeemed: 120, max: 120, expires: '2026-06-30', active: false, hue: 290 },
]

export type NotifKind = 'billing' | 'payment' | 'limit' | 'license' | 'system'
export interface Notif { id: string; kind: NotifKind; title: string; body: string; time: string; read: boolean }
export const SEED_NOTIFS: Notif[] = [
  { id: 'n1', kind: 'billing', title: 'Renewal in 21 days', body: 'Business Pro + Storage +10 GB + User pack ×5 · $94.00 less $12.50 credit on 11 Jan. Autopay will charge EVC Plus •0142.', time: '10 min ago', read: false },
  { id: 'n2', kind: 'limit', title: 'Branch limit reached (5 / 5)', body: 'Your plan covers 5 locations. Add a branch license or upgrade to Enterprise.', time: '1h ago', read: false },
  { id: 'n3', kind: 'limit', title: 'WhatsApp credits at 88%', body: '2,640 of 3,000 messages used this month. Top up to keep receipts flowing.', time: '3h ago', read: false },
  { id: 'n4', kind: 'payment', title: 'Payment received — thank you', body: 'SB-2026-22244 · $100.00 via EVC Plus (+252 61 555 0142).', time: 'Nov 12', read: true },
  { id: 'n5', kind: 'license', title: 'Device offline · POS-GAR-01', body: 'Garowe Mall terminal has not synced for 2 hours.', time: 'Nov 10', read: true },
  { id: 'n6', kind: 'system', title: 'New: Offline POS Pro add-on', body: 'Sell for up to 72 hours without internet. Try it free for 7 days.', time: 'Nov 02', read: true },
]
