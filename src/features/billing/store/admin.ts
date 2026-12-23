import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { SEED_COUPONS, seedDunning, seedTenantSubs, type Coupon, type DunCase, type DunStage, type PlanId, type SubStatus, type TenantSub } from '@billing/data/billing'
import { sombillApi } from '@/lib/sombill-api'

const isUuid = (v: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v)

export interface BillingSettings {
  trialDays: number; graceDays: number; retryDays: number[]; suspendAfter: number; taxRate: number; invoicePrefix: string; currency: 'USD' | 'SOS'
  sosRate: number; reminders: { whatsapp: boolean; sms: boolean; email: boolean }; autoSuspend: boolean; prorate: boolean
  gateways: Record<string, { enabled: boolean; merchant: string; env: 'live' | 'sandbox' }>
}

interface AdminState {
  tenants: TenantSub[]
  dunning: DunCase[]
  coupons: Coupon[]
  settings: BillingSettings
  updateTenant: (id: string, patch: Partial<TenantSub>) => void
  moveCase: (id: string, stage: DunStage) => void
  retryCase: (id: string) => boolean
  addCoupon: (c: Omit<Coupon, 'id' | 'redeemed'>) => void
  toggleCoupon: (id: string) => void
  saveSettings: (s: BillingSettings) => void
}

export const DEFAULT_SETTINGS: BillingSettings = {
  trialDays: 14, graceDays: 7, retryDays: [1, 3, 5], suspendAfter: 10, taxRate: 0, invoicePrefix: 'SB', currency: 'USD', sosRate: 25700,
  reminders: { whatsapp: true, sms: true, email: true }, autoSuspend: true, prorate: true,
  gateways: {
    evc: { enabled: true, merchant: 'HRM-SOMBILL-0091', env: 'live' }, zaad: { enabled: true, merchant: 'TLS-SB-44018', env: 'live' },
    edahab: { enabled: true, merchant: 'EDH-77120', env: 'live' }, sahal: { enabled: false, merchant: '', env: 'sandbox' },
    card: { enabled: true, merchant: 'acct_SomBill_live', env: 'live' }, bank: { enabled: true, merchant: 'Premier Bank · 0101-7730-22', env: 'live' },
  },
}

export const useAdmin = create<AdminState>()(
  persist(
    (set, get) => ({
      tenants: seedTenantSubs(),
      dunning: seedDunning(),
      coupons: SEED_COUPONS,
      settings: DEFAULT_SETTINGS,
      updateTenant: (id, patch) => {
        if (isUuid(id)) {
          void sombillApi.patch(`/platform/billing/subscriptions/${id}`, {
            ...(patch.plan ? { planId: patch.plan } : {}),
            ...(patch.status ? { status: patch.status } : {}),
          }).catch(() => {})
        }
        set((s) => ({ tenants: s.tenants.map((t) => (t.id === id ? { ...t, ...patch } : t)) }))
      },
      moveCase: (id, stage) => {
        if (isUuid(id)) {
          void sombillApi.patch(`/platform/billing/dunning/${id}`, { stage }).catch(() => {})
        }
        set((s) => ({ dunning: s.dunning.map((d) => (d.id === id ? { ...d, stage, nextRetry: stage === 'recovered' || stage === 'suspended' ? undefined : d.nextRetry } : d)) }))
      },
      retryCase: (id) => {
        const c = get().dunning.find((d) => d.id === id)
        if (!c) return false
        if (isUuid(id)) {
          void sombillApi.post(`/platform/billing/dunning/${id}/retry`, {}).catch(() => {})
        }
        const ok = (c.attempts + c.amount) % 3 !== 0
        const next: Record<DunStage, DunStage> = { retry1: 'retry2', retry2: 'final', final: 'suspended', suspended: 'suspended', recovered: 'recovered' }
        set((s) => ({ dunning: s.dunning.map((d) => (d.id === id ? { ...d, attempts: d.attempts + 1, stage: ok ? 'recovered' : next[d.stage] } : d)) }))
        return ok
      },
      addCoupon: (c) => {
        void sombillApi.post('/platform/billing/coupons', {
          code: c.code,
          name: c.code,
          kind: c.kind,
          value: c.value,
          duration: c.duration,
          maxRedemptions: c.max,
          active: c.active,
        }).catch(() => {})
        set((s) => ({ coupons: [{ ...c, id: `c${Date.now()}`, redeemed: 0 }, ...s.coupons] }))
      },
      toggleCoupon: (id) => {
        const cur = get().coupons.find((c) => c.id === id)
        if (cur) {
          void sombillApi.patch(`/platform/billing/coupons/${encodeURIComponent(cur.code)}`, { active: !cur.active }).catch(() => {})
        }
        set((s) => ({ coupons: s.coupons.map((c) => (c.id === id ? { ...c, active: !c.active } : c)) }))
      },
      saveSettings: (settings) => {
        void sombillApi.post('/platform/billing/run', {}).catch(() => {})
        set({ settings })
      },
    }),
    { name: 'sombill-billing-admin', version: 1 },
  ),
)

export const STATUS_TONE: Record<SubStatus, 'success' | 'info' | 'warning' | 'danger' | 'neutral'> = { active: 'success', trialing: 'info', past_due: 'warning', suspended: 'danger', canceled: 'neutral' }
export type { PlanId }
