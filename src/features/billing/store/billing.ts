import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import {
  ADDONS, TODAY, USAGE_BASE, addDays, addonById, iso, planById, priceOf, seedInvoices, seedLicenses, SEED_METHODS, TENANT,
  type AddonId, type Cycle, type Invoice, type InvLine, type License, type LimitKey, type MethodKind, type PayMethod, type PlanId,
} from '@billing/data/billing'
import { sombillApi } from '@/lib/sombill-api'

export type TenantStatus = 'trialing' | 'active' | 'past_due' | 'suspended'
export const PERIOD_START = '2026-12-11'
export const PERIOD_END = '2027-01-11'
const PERIOD_DAYS = 31

/** Days left in the current billing period (inclusive of today). */
export const daysLeft = () => Math.max(0, Math.round((new Date(PERIOD_END).getTime() - TODAY.getTime()) / 86400000))

export interface Quote { credit: number; charge: number; dueNow: number; nextAmount: number; kind: 'upgrade' | 'downgrade' | 'same'; effective: string; lines: InvLine[] }

/** Proration: unused time on the old plan becomes credit, the new plan is charged for the rest of the period. */
export function quoteChange(from: { planId: PlanId; cycle: Cycle }, to: { planId: PlanId; cycle: Cycle }, recurringAddons: number): Quote {
  const a = planById(from.planId), b = planById(to.planId)
  const oldPrice = priceOf(a, from.cycle), newPrice = priceOf(b, to.cycle)
  const oldMonthly = from.cycle === 'monthly' ? a.monthly : a.yearly / 12
  const newMonthly = to.cycle === 'monthly' ? b.monthly : b.yearly / 12
  if (from.planId === to.planId && from.cycle === to.cycle) return { credit: 0, charge: 0, dueNow: 0, nextAmount: oldPrice + recurringAddons, kind: 'same', effective: PERIOD_END, lines: [] }
  const frac = daysLeft() / PERIOD_DAYS
  const isUp = newMonthly > oldMonthly || (to.cycle === 'yearly' && from.cycle === 'monthly')
  if (!isUp) return { credit: 0, charge: 0, dueNow: 0, nextAmount: newPrice + recurringAddons, kind: 'downgrade', effective: PERIOD_END, lines: [] }
  const credit = +(oldPrice * (from.cycle === 'monthly' ? frac : frac / 12)).toFixed(2)
  const charge = to.cycle === 'yearly' ? newPrice : +(newPrice * frac).toFixed(2)
  const lines: InvLine[] = [
    { en: `${b.name} — ${to.cycle === 'yearly' ? 'yearly' : `prorated ${daysLeft()} days`}`, so: `${b.so} — ${to.cycle === 'yearly' ? 'sanadle' : `qayb ${daysLeft()} maalmood`}`, qty: 1, unit: charge, amount: charge },
    { en: `Unused time on ${a.name}`, so: `Waqtiga aan la isticmaalin ee ${a.so}`, qty: 1, unit: -credit, amount: -credit },
  ]
  return { credit, charge, dueNow: Math.max(0, +(charge - credit).toFixed(2)), nextAmount: newPrice + recurringAddons, kind: 'upgrade', effective: iso(TODAY), lines }
}

interface BillingState {
  planId: PlanId
  cycle: Cycle
  status: TenantStatus
  trialLeft: number
  cancelAtPeriodEnd: boolean
  scheduled: { planId: PlanId; cycle: Cycle } | null
  addons: Partial<Record<AddonId, number>>
  waBonus: number
  credit: number
  autopay: boolean
  licenses: License[]
  invoices: Invoice[]
  methods: PayMethod[]
  usageDelta: Partial<Record<LimitKey, number>>
  coupon: string | null

  limit: (k: LimitKey) => number | null
  used: (k: LimitKey) => number
  recurring: () => number
  nextInvoice: () => { lines: InvLine[]; total: number; date: string }

  setScenario: (s: TenantStatus) => void
  changePlan: (planId: PlanId, cycle: Cycle, method: MethodKind) => Invoice | null
  cancelScheduled: () => void
  buyAddon: (id: AddonId, qty: number, method: MethodKind) => Invoice
  removeAddon: (id: AddonId) => void
  payInvoice: (id: string, method: MethodKind) => void
  assignLicense: (licId: string, name: string, city: string) => void
  releaseLicense: (licId: string) => void
  removeDevice: (licId: string, devId: string) => void
  addMethod: (m: Omit<PayMethod, 'id' | 'addedOn' | 'isDefault' | 'verified'>) => void
  setDefault: (id: string) => void
  removeMethod: (id: string) => void
  setAutopay: (v: boolean) => void
  cancel: () => void
  resume: () => void
  bumpUsage: (k: LimitKey, n: number) => void
  applyCoupon: (code: string | null) => void
  reset: () => void
}

let seq = 22300
const newInvoice = (lines: InvLine[], method: MethodKind, credit = 0, status: Invoice['status'] = 'paid'): Invoice => {
  seq += 1
  const subtotal = +lines.reduce((a, l) => a + l.amount, 0).toFixed(2)
  const total = Math.max(0, +(subtotal - credit).toFixed(2))
  return {
    id: `inv-${seq}-${Date.now() % 10000}`, number: `SB-2026-${seq}`, issued: iso(TODAY), due: iso(TODAY), period: `${iso(TODAY)} → ${PERIOD_END}`,
    status, method, ref: `${method.toUpperCase()}-${(seq * 7919) % 900000 + 100000}`, paidOn: status === 'paid' ? iso(TODAY) : undefined, lines, subtotal, tax: 0, credit, total,
  }
}

const initial = () => ({
  planId: 'pro' as PlanId, cycle: 'monthly' as Cycle, status: 'active' as TenantStatus, trialLeft: 9, cancelAtPeriodEnd: false, scheduled: null,
  addons: { storage10: 1, users5: 1 } as Partial<Record<AddonId, number>>, waBonus: 0, credit: 12.5, autopay: true,
  licenses: seedLicenses(), invoices: seedInvoices(), methods: SEED_METHODS, usageDelta: {}, coupon: null,
})

export const useBilling = create<BillingState>()(
  persist(
    (set, get) => ({
      ...initial(),

      limit: (k) => {
        const base = planById(get().planId).limits[k]
        if (base === null) return null
        let extra = 0
        for (const [id, q] of Object.entries(get().addons)) extra += (addonById(id as AddonId).grants?.[k] ?? 0) * (q ?? 0)
        if (k === 'whatsapp') extra += get().waBonus
        return base + extra
      },
      used: (k) => +(USAGE_BASE[k] + (get().usageDelta[k] ?? 0)).toFixed(1),
      recurring: () => Object.entries(get().addons).reduce((a, [id, q]) => { const ad = addonById(id as AddonId); return a + (ad.per === 'month' ? ad.price * (q ?? 0) : 0) }, 0),
      nextInvoice: () => {
        const s = get()
        const target = s.scheduled ?? { planId: s.planId, cycle: s.cycle }
        const p = planById(target.planId)
        const lines: InvLine[] = [{ en: `${p.name} — ${target.cycle}`, so: `${p.so} — ${target.cycle === 'monthly' ? 'bille' : 'sanadle'}`, qty: 1, unit: priceOf(p, target.cycle), amount: priceOf(p, target.cycle) }]
        for (const [id, q] of Object.entries(s.addons)) {
          const a = addonById(id as AddonId)
          if (a.per === 'month' && q) lines.push({ en: `Add-on · ${a.en}`, so: `Dheeri · ${a.so}`, qty: q, unit: a.price, amount: a.price * q })
        }
        const sub = lines.reduce((a, l) => a + l.amount, 0)
        const disc = s.coupon === 'RAMADAN26' ? +(sub * 0.3).toFixed(2) : 0
        if (disc) lines.push({ en: 'Coupon RAMADAN26 (−30%)', so: 'Kuuboon RAMADAN26 (−30%)', qty: 1, unit: -disc, amount: -disc })
        const total = Math.max(0, +(sub - disc - s.credit).toFixed(2))
        return { lines, total, date: PERIOD_END }
      },

      setScenario: (status) => set((s) => {
        const invoices = initial().invoices
        if (status === 'past_due' || status === 'suspended') {
          invoices[0] = { ...invoices[0]!, status: status === 'suspended' ? 'overdue' : 'failed', paidOn: undefined, method: 'evc', ref: 'EVC-DECLINED-51' }
        }
        return { status, invoices, trialLeft: status === 'trialing' ? 9 : s.trialLeft, credit: status === 'trialing' ? 0 : 12.5 }
      }),

      changePlan: (planId, cycle, method) => {
        const s = get()
        void sombillApi.post('/billing/change-plan', { planId, cycle, method }).catch(() => {})
        if (s.status === 'trialing') { set({ planId, cycle, status: 'active' }); const inv = newInvoice([{ en: `${planById(planId).name} — first ${cycle === 'monthly' ? 'month' : 'year'}`, so: `${planById(planId).so} — ${cycle === 'monthly' ? 'bisha koowaad' : 'sanadka koowaad'}`, qty: 1, unit: priceOf(planById(planId), cycle), amount: priceOf(planById(planId), cycle) }], method); set((x) => ({ invoices: [inv, ...x.invoices] })); return inv }
        const q = quoteChange({ planId: s.planId, cycle: s.cycle }, { planId, cycle }, s.recurring())
        if (q.kind === 'downgrade') { set({ scheduled: { planId, cycle } }); return null }
        if (q.kind === 'same') return null
        const inv = newInvoice(q.lines, method)
        set((x) => ({ planId, cycle, scheduled: null, invoices: [inv, ...x.invoices], status: 'active' }))
        return inv
      },
      cancelScheduled: () => {
        set({ scheduled: null })
        void sombillApi.post('/billing/resume', {}).catch(() => {})
      },

      buyAddon: (id, qty, method) => {
        void sombillApi.post('/billing/addons', { addonId: id, qty, method }).catch(() => {})
        const a = addonById(id)
        const frac = daysLeft() / PERIOD_DAYS
        const unit = a.per === 'month' ? +(a.price * frac).toFixed(2) : a.price
        const inv = newInvoice([{ en: `Add-on · ${a.en}${a.per === 'month' ? ` (prorated ${daysLeft()}d)` : ''}`, so: `Dheeri · ${a.so}${a.per === 'month' ? ` (qayb ${daysLeft()} maalmood)` : ''}`, qty, unit, amount: +(unit * qty).toFixed(2) }], method)
        set((s) => {
          const licenses = [...s.licenses]
          if (id === 'branch') {
            for (let i = 0; i < qty; i++) licenses.push({
              id: `lic-x${Date.now()}-${i}`, key: `SB-${Math.random().toString(36).slice(2, 6).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}-NEW${i}-${String(Date.now()).slice(-4)}`,
              branchId: null, branchName: '', city: '', hue: 140 + i * 40, source: 'addon', status: 'unassigned', activatedOn: iso(TODAY), renewsOn: PERIOD_END, seats: 3, seatsUsed: 0, devices: [],
            })
          }
          return {
            invoices: [inv, ...s.invoices], licenses,
            addons: a.per === 'month' ? { ...s.addons, [id]: (s.addons[id] ?? 0) + qty } : s.addons,
            waBonus: id === 'wa1000' ? s.waBonus + 1000 * qty : s.waBonus,
          }
        })
        return inv
      },
      removeAddon: (id) => set((s) => {
        const addons = { ...s.addons }
        const q = (addons[id] ?? 0) - 1
        if (q <= 0) delete addons[id]; else addons[id] = q
        let licenses = s.licenses
        if (id === 'branch') {
          const idx = [...s.licenses].reverse().findIndex((l) => l.source === 'addon')
          if (idx >= 0) licenses = s.licenses.filter((_, i) => i !== s.licenses.length - 1 - idx)
        }
        return { addons, licenses }
      }),

      payInvoice: (id, method) => {
        void sombillApi.post(`/billing/invoices/${id}/pay`, { method }).catch(() => {})
        set((s) => ({
          invoices: s.invoices.map((i) => (i.id === id ? { ...i, status: 'paid', method, paidOn: iso(TODAY), ref: `${method.toUpperCase()}-${Math.floor(100000 + Math.random() * 899999)}` } : i)),
          status: s.status === 'past_due' || s.status === 'suspended' ? 'active' : s.status,
        }))
      },

      assignLicense: (licId, name, city) => {
        void sombillApi.post(`/billing/licenses/${licId}/assign`, { branchName: name, city }).catch(() => {})
        set((s) => ({
          licenses: s.licenses.map((l) => (l.id === licId ? { ...l, branchId: name.toLowerCase().replace(/\W+/g, '-'), branchName: name, city, status: 'active', seatsUsed: 1, devices: [{ id: `${licId}-d0`, name: `POS-${name.slice(0, 3).toUpperCase()}-01`, kind: 'pos', lastSeen: 'pending pairing', online: false }] } : l)),
          usageDelta: { ...s.usageDelta, branches: (s.usageDelta.branches ?? 0) + 1, terminals: (s.usageDelta.terminals ?? 0) + 1, users: (s.usageDelta.users ?? 0) + 1 },
        }))
      },
      releaseLicense: (licId) => {
        void sombillApi.post(`/billing/licenses/${licId}/release`, {}).catch(() => {})
        set((s) => ({ licenses: s.licenses.map((l) => (l.id === licId ? { ...l, branchId: null, branchName: '', city: '', status: 'unassigned', seatsUsed: 0, devices: [] } : l)) }))
      },
      removeDevice: (licId, devId) => {
        void sombillApi.delete(`/billing/licenses/${licId}/devices/${devId}`).catch(() => {})
        set((s) => ({ licenses: s.licenses.map((l) => (l.id === licId ? { ...l, devices: l.devices.filter((d) => d.id !== devId) } : l)), usageDelta: { ...s.usageDelta, terminals: (s.usageDelta.terminals ?? 0) - 1 } }))
      },

      addMethod: (m) => {
        void sombillApi.post('/billing/payment-methods', m).catch(() => {})
        set((s) => ({ methods: [...s.methods, { ...m, id: `pm${Date.now()}`, addedOn: iso(TODAY), isDefault: false, verified: true }] }))
      },
      setDefault: (id) => {
        void sombillApi.post(`/billing/payment-methods/${id}/default`, {}).catch(() => {})
        set((s) => ({ methods: s.methods.map((m) => ({ ...m, isDefault: m.id === id })) }))
      },
      removeMethod: (id) => {
        void sombillApi.delete(`/billing/payment-methods/${id}`).catch(() => {})
        set((s) => ({ methods: s.methods.filter((m) => m.id !== id || m.isDefault) }))
      },
      setAutopay: (autopay) => {
        void sombillApi.patch('/billing/autopay', { autopay }).catch(() => {})
        set({ autopay })
      },
      cancel: () => {
        void sombillApi.post('/billing/cancel', {}).catch(() => {})
        set({ cancelAtPeriodEnd: true })
      },
      resume: () => {
        void sombillApi.post('/billing/resume', {}).catch(() => {})
        set({ cancelAtPeriodEnd: false })
      },
      bumpUsage: (k, n) => set((s) => ({ usageDelta: { ...s.usageDelta, [k]: (s.usageDelta[k] ?? 0) + n } })),
      applyCoupon: (coupon) => {
        if (coupon) void sombillApi.post('/billing/coupon/preview', { code: coupon }).catch(() => {})
        set({ coupon })
      },
      reset: () => set(initial()),
    }),
    { name: 'sombill-billing-tenant', version: 2 },
  ),
)

/** True when one more unit of `k` would exceed the plan. */
export function atLimit(k: LimitKey) {
  const s = useBilling.getState()
  const l = s.limit(k)
  return l !== null && s.used(k) + 1 > l
}

export const defaultMethod = () => useBilling.getState().methods.find((m) => m.isDefault)
export { ADDONS, TENANT, addDays }

// Demo hook used by the screenshot script and the "Demo: account state" switcher.
if (typeof window !== 'undefined') (window as unknown as { __setScenario: (s: TenantStatus) => void }).__setScenario = (s) => useBilling.getState().setScenario(s)
