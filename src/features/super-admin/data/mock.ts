import { seeded } from '@super-admin/lib/utils'

const r = seeded(20261218)
const pick = <T,>(arr: readonly T[]) => arr[Math.floor(r() * arr.length)]!
const between = (a: number, b: number) => Math.round(a + r() * (b - a))

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const

/* ───────── plans ───────── */
export type PlanId = 'starter' | 'pro' | 'enterprise'
export interface Plan {
  id: PlanId
  name: string
  tagline: string
  monthly: number
  yearly: number
  branches: number | 'Unlimited'
  users: number | 'Unlimited'
  products: number | 'Unlimited'
  storageGb: number
  whatsapp: number | 'Unlimited'
  subscribers: number
  color: string
  features: string[]
  active: boolean
}

export const plans: Plan[] = [
  {
    id: 'starter', name: 'Starter', tagline: 'For a single shop getting started', monthly: 29, yearly: 290,
    branches: 1, users: 3, products: 500, storageGb: 2, whatsapp: 300, subscribers: 182, color: '#F36A19', active: true,
    features: ['POS Terminal', 'Product & Variants', 'Receipts (Print + WhatsApp)', 'Daily sales reports', 'Customer records'],
  },
  {
    id: 'pro', name: 'Business Pro', tagline: 'Multi-branch retail & wholesale', monthly: 79, yearly: 790,
    branches: 5, users: 15, products: 5000, storageGb: 20, whatsapp: 3000, subscribers: 241, color: '#E94312', active: true,
    features: ['Everything in Starter', 'Multi-branch inventory', 'Stock transfers', 'Wholesale quotations', 'Purchases & suppliers', 'Accounting & P&L', 'WhatsApp debt reminders'],
  },
  {
    id: 'enterprise', name: 'Enterprise', tagline: 'Chains, groups & hospitality', monthly: 199, yearly: 1990,
    branches: 'Unlimited', users: 'Unlimited', products: 'Unlimited', storageGb: 200, whatsapp: 'Unlimited', subscribers: 64, color: '#BC0007', active: true,
    features: ['Everything in Business Pro', 'HR & Payroll', 'Advanced accounting & ledger', 'API access & webhooks', 'Custom receipt templates', 'Dedicated success manager', '99.99% SLA'],
  },
]

export const featureMatrix: { group: string; rows: { label: string; v: [string | boolean, string | boolean, string | boolean] }[] }[] = [
  { group: 'Core', rows: [
    { label: 'POS Terminal (F2/F4/F8)', v: [true, true, true] },
    { label: 'Barcode & QR scanning', v: [true, true, true] },
    { label: 'Hold / Resume carts', v: [true, true, true] },
    { label: 'Cash + Mobile Money split', v: [true, true, true] },
  ] },
  { group: 'Inventory', rows: [
    { label: 'Branches', v: ['1', '5', 'Unlimited'] },
    { label: 'Products', v: ['500', '5,000', 'Unlimited'] },
    { label: 'Stock transfers', v: [false, true, true] },
    { label: 'Dead-stock & size-run alerts', v: [false, true, true] },
    { label: 'Carton / pack labels', v: [false, true, true] },
  ] },
  { group: 'Finance', rows: [
    { label: 'Expenses & receipts storage', v: [true, true, true] },
    { label: 'Chart of accounts & journals', v: [false, true, true] },
    { label: 'P&L, Balance sheet, Cash flow', v: [false, true, true] },
    { label: 'HR & Payroll', v: [false, false, true] },
  ] },
  { group: 'Growth', rows: [
    { label: 'WhatsApp messages / month', v: ['300', '3,000', 'Unlimited'] },
    { label: 'Wholesale quotations (PDF)', v: [false, true, true] },
    { label: 'API & webhooks', v: [false, false, true] },
    { label: 'Dedicated success manager', v: [false, false, true] },
  ] },
]

/* ───────── tenants ───────── */
export type TenantStatus = 'active' | 'trial' | 'suspended' | 'pending'
export interface Tenant {
  id: string
  name: string
  owner: string
  email: string
  phone: string
  city: string
  region: string
  industry: string
  plan: PlanId
  status: TenantStatus
  users: number
  branches: number
  products: number
  mrr: number
  created: string
  lastActive: string
  health: number
  hue: number
  gmv: number
}

const bizA = ['Hayat', 'Juba', 'Al-Amaan', 'Bakaal', 'Daallo', 'Shabelle', 'Nugaal', 'Sahan', 'Barwaaqo', 'Hodan', 'Raaxo', 'Iftiin', 'Horseed', 'Dalsan', 'Kaah', 'Bilan', 'Hiigsi', 'Nasiib', 'Midnimo', 'Gacal', 'Ubax', 'Xamar', 'Berbera', 'Garaad', 'Dahabshiil', 'Waaberi', 'Ayaan', 'Badbaado', 'Sagal', 'Taaj']
const bizB = ['Supermarket', 'Hotel & Suites', 'Electronics', 'Pharmacy', 'Fashion House', 'Wholesale', 'Restaurant', 'Hardware', 'Shoes Center', 'Mini Market', 'Cosmetics', 'Trading Co.', 'Café & Grill', 'Mobile Shop', 'Furniture']
const industryOf: Record<string, string> = {
  Supermarket: 'Retail', 'Hotel & Suites': 'Hospitality', Electronics: 'Electronics', Pharmacy: 'Pharmacy', 'Fashion House': 'Fashion',
  Wholesale: 'Wholesale', Restaurant: 'Restaurant', Hardware: 'Hardware', 'Shoes Center': 'Fashion', 'Mini Market': 'Retail',
  Cosmetics: 'Retail', 'Trading Co.': 'Wholesale', 'Café & Grill': 'Restaurant', 'Mobile Shop': 'Electronics', Furniture: 'Retail',
}
export const cities = [
  { city: 'Mogadishu', region: 'Banadir' }, { city: 'Hargeisa', region: 'Woqooyi Galbeed' }, { city: 'Garowe', region: 'Nugaal' },
  { city: 'Bosaso', region: 'Bari' }, { city: 'Kismayo', region: 'Jubbada Hoose' }, { city: 'Baidoa', region: 'Bay' },
  { city: 'Beledweyne', region: 'Hiiraan' }, { city: 'Galkayo', region: 'Mudug' }, { city: 'Berbera', region: 'Saaxil' },
  { city: 'Nairobi', region: 'Eastleigh (KE)' }, { city: 'Djibouti', region: 'Djibouti' },
] as const
const firstNames = ['Abdi', 'Hodan', 'Mohamed', 'Fadumo', 'Ahmed', 'Amina', 'Yusuf', 'Ifrah', 'Hassan', 'Sahra', 'Omar', 'Hibo', 'Ali', 'Naima', 'Farah', 'Ayan', 'Ismail', 'Deeqa', 'Khalid', 'Ubah']
const lastNames = ['Warsame', 'Jama', 'Abdullahi', 'Hersi', 'Farah', 'Osman', 'Mohamud', 'Aden', 'Ali', 'Nur', 'Ibrahim', 'Egal', 'Dualeh', 'Guled', 'Samatar']

const planPrice: Record<PlanId, number> = { starter: 29, pro: 79, enterprise: 199 }

export const tenants: Tenant[] = Array.from({ length: 56 }, (_, i) => {
  const a = bizA[i % bizA.length]!
  const b = pick(bizB)
  const loc = i < 18 ? cities[0] : pick(cities)
  const plan: PlanId = r() < 0.35 ? 'starter' : r() < 0.78 ? 'pro' : 'enterprise'
  const statusRoll = r()
  const status: TenantStatus = statusRoll < 0.72 ? 'active' : statusRoll < 0.86 ? 'trial' : statusRoll < 0.95 ? 'suspended' : 'pending'
  const owner = `${pick(firstNames)} ${pick(lastNames)}`
  const maxB = plan === 'starter' ? 1 : plan === 'pro' ? 5 : 18
  const branches = between(1, maxB)
  const users = plan === 'starter' ? between(1, 3) : plan === 'pro' ? between(4, 15) : between(15, 140)
  const products = plan === 'starter' ? between(80, 500) : plan === 'pro' ? between(600, 5000) : between(4000, 42000)
  const month = between(1, 12)
  const day = between(1, 28)
  const yr = month > 11 ? 2026 : r() < 0.55 ? 2026 : 2025
  return {
    id: `TN-${String(1040 + i).padStart(5, '0')}`,
    name: `${a} ${b}`,
    owner,
    email: `${owner.split(' ')[0]!.toLowerCase()}@${a.toLowerCase().replace(/[^a-z]/g, '')}.so`,
    phone: `+252 6${between(1, 9)} ${between(100, 999)} ${between(1000, 9999)}`,
    city: loc.city,
    region: loc.region,
    industry: industryOf[b] ?? 'Retail',
    plan,
    status,
    users,
    branches,
    products,
    mrr: status === 'active' ? planPrice[plan] + (plan === 'enterprise' ? between(0, 6) * 25 : 0) : 0,
    created: `${yr}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
    lastActive: `${between(1, 59)} min ago`,
    health: between(62, 100),
    hue: between(0, 40),
    gmv: between(4000, 380000),
  }
})

export const planLabel: Record<PlanId, string> = { starter: 'Starter', pro: 'Business Pro', enterprise: 'Enterprise' }

/* ───────── time series ───────── */
export const mrrSeries = MONTHS.map((m, i) => {
  const base = 12000 + i * 1650 + Math.sin(i / 1.6) * 600
  return {
    month: m,
    starter: Math.round(base * 0.24 + i * 70),
    pro: Math.round(base * 0.5 + i * 190),
    enterprise: Math.round(base * 0.26 + i * 210),
    churned: Math.round(300 + r() * 500),
  }
}).map((d) => ({ ...d, total: d.starter + d.pro + d.enterprise }))

export const newTenantsSeries = MONTHS.map((m, i) => ({ month: m, value: Math.round(14 + i * 2.4 + r() * 10) }))

export const sparkline = (seed: number, n = 16, trend = 1) => {
  const rr = seeded(seed)
  let v = 40
  return Array.from({ length: n }, (_, i) => ({ i, v: (v = Math.max(5, v + (rr() - 0.42) * 12 * trend)) }))
}

export const dauSeries = Array.from({ length: 30 }, (_, i) => ({
  day: `Dec ${i + 1 > 30 ? 30 : i + 1}`,
  dau: Math.round(3100 + i * 42 + Math.sin(i / 2.2) * 380 + r() * 220),
  mau: Math.round(9800 + i * 60),
  tx: Math.round(28000 + i * 600 + Math.sin(i / 1.7) * 3400 + r() * 2000),
}))

export const moduleUsage = [
  { module: 'POS', value: 96 },
  { module: 'Inventory', value: 84 },
  { module: 'Sales', value: 78 },
  { module: 'WhatsApp', value: 71 },
  { module: 'Accounting', value: 52 },
  { module: 'Purchasing', value: 48 },
  { module: 'Reports', value: 66 },
  { module: 'HR & Payroll', value: 27 },
]

export const regionBreakdown = cities.slice(0, 9).map((c, i) => ({
  city: c.city,
  tenants: tenants.filter((t) => t.city === c.city).length + (i === 0 ? 120 : Math.max(4, 48 - i * 5)),
}))

export const deviceSplit = [
  { name: 'Desktop POS', value: 46, color: '#BC0007' },
  { name: 'Android', value: 31, color: '#E94312' },
  { name: 'iOS', value: 12, color: '#FC8321' },
  { name: 'Tablet', value: 11, color: '#FFC79A' },
]

export const cohort = Array.from({ length: 8 }, (_, row) => ({
  cohort: `${MONTHS[(row + 4) % 12]} 2026`,
  size: between(28, 64),
  values: Array.from({ length: 8 - row }, (_, col) => (col === 0 ? 100 : Math.max(38, Math.round(100 - col * (6 + r() * 4) - r() * 6)))),
}))

/* ───────── invoices / subscriptions ───────── */
export type InvoiceStatus = 'paid' | 'pending' | 'overdue' | 'refunded'
export interface Invoice {
  id: string
  tenantId: string
  tenant: string
  plan: PlanId
  amount: number
  status: InvoiceStatus
  method: string
  issued: string
  due: string
  cycle: 'Monthly' | 'Yearly'
}
const methods = ['EVC Plus', 'Zaad', 'eDahab', 'Premier Bank', 'Salaam Bank', 'Card (Stripe)'] as const
export const invoices: Invoice[] = Array.from({ length: 84 }, (_, i) => {
  const t = tenants[i % tenants.length]!
  const cycle = r() < 0.22 ? 'Yearly' : 'Monthly'
  const base = cycle === 'Yearly' ? plans.find((p) => p.id === t.plan)!.yearly : planPrice[t.plan]
  const sr = r()
  const status: InvoiceStatus = sr < 0.68 ? 'paid' : sr < 0.84 ? 'pending' : sr < 0.97 ? 'overdue' : 'refunded'
  const day = between(1, 18)
  return {
    id: `INV-2026-${String(4200 + i)}`,
    tenantId: t.id,
    tenant: t.name,
    plan: t.plan,
    amount: base,
    status,
    method: pick(methods),
    issued: `2026-${status === 'overdue' ? '11' : '12'}-${String(day).padStart(2, '0')}`,
    due: `2026-${status === 'overdue' ? '11' : '12'}-${String(Math.min(28, day + 7)).padStart(2, '0')}`,
    cycle,
  }
})

export const paymentMethods = [
  { name: 'EVC Plus', value: 41, color: '#BC0007' },
  { name: 'Zaad', value: 22, color: '#D8170B' },
  { name: 'eDahab', value: 12, color: '#E94312' },
  { name: 'Bank transfer', value: 15, color: '#F36A19' },
  { name: 'Card (Stripe)', value: 10, color: '#FC8321' },
]

export const agingBuckets = [
  { bucket: '1–15 days', amount: 2140, count: 14 },
  { bucket: '16–30 days', amount: 1380, count: 8 },
  { bucket: '31–60 days', amount: 790, count: 5 },
  { bucket: '60+ days', amount: 412, count: 3 },
]

/* ───────── inquiries ───────── */
export type InquiryStage = 'new' | 'contacted' | 'demo' | 'won' | 'lost'
export interface Inquiry {
  id: string
  name: string
  company: string
  phone: string
  email: string
  city: string
  type: 'Demo' | 'Wholesale' | 'Pricing' | 'Partnership'
  source: 'Website' | 'WhatsApp' | 'Facebook' | 'Referral' | 'TikTok'
  stage: InquiryStage
  message: string
  branches: number
  received: string
  value: number
}
const msgs = [
  'We run 3 supermarkets in Hodan and need a POS that works with EVC Plus. Can we book a demo this week?',
  'Interested in wholesale pricing for 10+ branches across Puntland. Please send a proforma.',
  'Our hotel needs restaurant POS + inventory. Do you support Somali language receipts?',
  'Looking to replace our Excel stock sheets. How long does migration take?',
  'Need multi-currency (USD / SLSH) and WhatsApp receipts for our electronics shop.',
  'Pharmacy chain with expiry tracking needs — is batch tracking supported?',
]
export const inquiries: Inquiry[] = Array.from({ length: 26 }, (_, i) => {
  const n = `${pick(firstNames)} ${pick(lastNames)}`
  const stages: InquiryStage[] = ['new', 'new', 'new', 'contacted', 'contacted', 'demo', 'demo', 'won', 'lost']
  return {
    id: `INQ-${3300 + i}`,
    name: n,
    company: `${pick(bizA)} ${pick(bizB)}`,
    phone: `+252 6${between(1, 9)} ${between(100, 999)} ${between(1000, 9999)}`,
    email: `${n.split(' ')[0]!.toLowerCase()}@mail.so`,
    city: pick(cities).city,
    type: pick(['Demo', 'Wholesale', 'Pricing', 'Partnership'] as const),
    source: pick(['Website', 'WhatsApp', 'Facebook', 'Referral', 'TikTok'] as const),
    stage: pick(stages),
    message: pick(msgs),
    branches: between(1, 12),
    received: `${between(1, 23)}h ago`,
    value: [29, 79, 199][between(0, 2)]! * between(1, 4),
  }
})

/* ───────── audit logs ───────── */
export type Severity = 'info' | 'warning' | 'critical'
export interface AuditLog {
  id: string
  time: string
  actor: string
  actorRole: string
  tenant: string
  action: string
  target: string
  ip: string
  location: string
  severity: Severity
  device: string
}
const actions: { a: string; s: Severity }[] = [
  { a: 'auth.login.success', s: 'info' }, { a: 'auth.login.failed', s: 'warning' }, { a: 'tenant.suspended', s: 'critical' },
  { a: 'plan.updated', s: 'warning' }, { a: 'user.role.changed', s: 'warning' }, { a: 'invoice.refunded', s: 'warning' },
  { a: 'settings.feature_flag.toggled', s: 'info' }, { a: 'export.csv.generated', s: 'info' }, { a: 'auth.2fa.disabled', s: 'critical' },
  { a: 'api.key.rotated', s: 'warning' }, { a: 'tenant.created', s: 'info' }, { a: 'impersonation.started', s: 'critical' },
  { a: 'stock.adjustment.bulk', s: 'info' }, { a: 'sale.void', s: 'warning' },
]
export const auditLogs: AuditLog[] = Array.from({ length: 140 }, (_, i) => {
  const act = pick(actions)
  const t = pick(tenants)
  const mins = i * 7 + between(0, 6)
  const hh = 23 - Math.floor(mins / 60) % 24
  const mm = 59 - (mins % 60)
  return {
    id: `EVT-${(9_812_000 - i * 13).toString(16).toUpperCase()}`,
    time: `2026-12-${mins > 1300 ? '17' : '18'} ${String(Math.max(0, hh)).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${String(between(0, 59)).padStart(2, '0')}`,
    actor: act.a.startsWith('tenant.') || act.a.startsWith('plan.') || act.a.startsWith('impersonation') ? 'Abdirahman Warsame' : t.owner,
    actorRole: act.a.startsWith('tenant.') || act.a.startsWith('plan.') || act.a.startsWith('impersonation') ? 'Super Admin' : pick(['Manager', 'Cashier', 'Accountant', 'Inventory Manager']),
    tenant: t.name,
    action: act.a,
    target: act.a.includes('invoice') ? `INV-2026-${between(4200, 4280)}` : act.a.includes('user') ? `USR-${between(1000, 9999)}` : t.id,
    ip: `${between(41, 197)}.${between(10, 250)}.${between(0, 255)}.${between(1, 254)}`,
    location: pick(cities).city,
    severity: act.s,
    device: pick(['Chrome · Windows', 'Safari · iPhone', 'Chrome · Android', 'Edge · Windows', 'SomBill POS · Linux']),
  }
})

/* ───────── system / services ───────── */
export const services = [
  { name: 'API Gateway', region: 'eu-central', latency: 84, uptime: 99.99, status: 'operational' as const },
  { name: 'Supabase Postgres', region: 'eu-central', latency: 12, uptime: 99.98, status: 'operational' as const },
  { name: 'Realtime (WebSockets)', region: 'eu-central', latency: 41, uptime: 99.97, status: 'operational' as const },
  { name: 'Auth Service', region: 'global', latency: 63, uptime: 100, status: 'operational' as const },
  { name: 'Storage (Receipts & Images)', region: 'eu-west', latency: 120, uptime: 99.95, status: 'operational' as const },
  { name: 'Resend Email', region: 'us-east', latency: 210, uptime: 99.9, status: 'degraded' as const },
  { name: 'WhatsApp Cloud API', region: 'global', latency: 340, uptime: 99.81, status: 'operational' as const },
  { name: 'PDF / Report Workers', region: 'eu-central', latency: 980, uptime: 99.93, status: 'operational' as const },
  { name: 'Edge Functions', region: 'af-south', latency: 58, uptime: 99.99, status: 'operational' as const },
  { name: 'Payment Webhooks', region: 'global', latency: 95, uptime: 99.96, status: 'operational' as const },
  { name: 'Search Index', region: 'eu-central', latency: 22, uptime: 99.99, status: 'operational' as const },
  { name: 'Backups & PITR', region: 'eu-north', latency: 0, uptime: 100, status: 'operational' as const },
]

export const latencySeries = Array.from({ length: 48 }, (_, i) => ({
  t: `${String(Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`,
  api: Math.round(70 + Math.sin(i / 4) * 14 + r() * 18),
  db: Math.round(10 + Math.sin(i / 3) * 3 + r() * 5),
  realtime: Math.round(36 + Math.cos(i / 5) * 8 + r() * 10),
}))

export const incidents = [
  { id: 'INC-221', title: 'Resend email delivery delays (EU)', status: 'Monitoring', severity: 'minor', started: 'Today · 08:42', updates: 3 },
  { id: 'INC-219', title: 'WhatsApp template approval backlog', status: 'Resolved', severity: 'minor', started: 'Dec 14 · 13:10', updates: 5 },
  { id: 'INC-214', title: 'Elevated API latency in af-south', status: 'Resolved', severity: 'major', started: 'Dec 09 · 19:55', updates: 7 },
]

/* ───────── notifications ───────── */
export type NotifKind = 'tenant' | 'billing' | 'security' | 'system' | 'inquiry'
export interface Notif { id: string; kind: NotifKind; title: string; body: string; time: string; read: boolean }
export const seedNotifications: Notif[] = [
  { id: 'n1', kind: 'tenant', title: 'New tenant registered', body: 'Hayat Supermarket signed up for Business Pro (trial).', time: '2m ago', read: false },
  { id: 'n2', kind: 'billing', title: 'Payment received · $790', body: 'Juba Hotel & Suites paid INV-2026-4211 via EVC Plus.', time: '14m ago', read: false },
  { id: 'n3', kind: 'security', title: '5 failed logins detected', body: 'Unusual sign-in attempts on Daallo Electronics from 197.157.x.x', time: '32m ago', read: false },
  { id: 'n4', kind: 'inquiry', title: 'Wholesale inquiry', body: 'Sahan Trading Co. requests pricing for 12 branches.', time: '1h ago', read: true },
  { id: 'n5', kind: 'system', title: 'Resend latency degraded', body: 'Email delivery p95 at 2.1s — monitoring.', time: '2h ago', read: true },
  { id: 'n6', kind: 'billing', title: '3 invoices overdue', body: 'Total of $412 overdue more than 60 days.', time: '5h ago', read: true },
]

export const liveFeedTemplates = [
  { kind: 'billing' as const, text: (t: string) => `${t} paid $79 via EVC Plus` },
  { kind: 'tenant' as const, text: (t: string) => `${t} added a new branch` },
  { kind: 'security' as const, text: (t: string) => `Failed login on ${t}` },
  { kind: 'tenant' as const, text: (t: string) => `${t} upgraded to Enterprise` },
  { kind: 'inquiry' as const, text: (t: string) => `Demo request from ${t}` },
  { kind: 'system' as const, text: (t: string) => `Backup completed for ${t}` },
]
