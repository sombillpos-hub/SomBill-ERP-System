import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { approvals as seedApprovals, seedNotifs, seedFeed, makeSale, alerts as seedAlerts, type Approval, type Notif, type LiveSale, type Alert } from '@mobile/data/mobile'

export type Decision = { id: string; ok: boolean; at: string; note?: string }
export interface Push { id: number; title: string; body: string; to?: string; kind: 'sale' | 'approval' | 'alert' }

interface AppState {
  authed: boolean
  faceId: boolean
  pending: Approval[]
  decided: (Approval & Decision)[]
  notifs: Notif[]
  alerts: Alert[]
  feed: LiveSale[]
  liveExtra: number
  liveTx: number
  saleSeq: number
  push: Push | null
  prefs: Record<string, boolean>
  login: () => void
  logout: () => void
  setFaceId: (v: boolean) => void
  decide: (id: string, ok: boolean, note?: string) => void
  undo: () => void
  readAll: () => void
  read: (id: string) => void
  resolveAlert: (id: string) => void
  tick: () => LiveSale
  showPush: (p: Omit<Push, 'id'>) => void
  clearPush: () => void
  setPref: (k: string, v: boolean) => void
}

const now = () => new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })

export const useApp = create<AppState>()(
  persist(
    (set, get) => ({
      authed: true,
      faceId: true,
      pending: seedApprovals,
      decided: [],
      notifs: seedNotifs,
      alerts: seedAlerts,
      feed: seedFeed,
      liveExtra: 0,
      liveTx: 0,
      saleSeq: 10,
      push: null,
      prefs: { bigSale: true, approvals: true, stock: true, cash: true, daily: true, quiet: false },
      login: () => set({ authed: true }),
      logout: () => set({ authed: false }),
      setFaceId: (faceId) => set({ faceId }),
      decide: (id, ok, note) => {
        const a = get().pending.find((x) => x.id === id)
        if (!a) return
        set({ pending: get().pending.filter((x) => x.id !== id), decided: [{ ...a, id, ok, at: now(), note }, ...get().decided] })
      },
      undo: () => {
        const [last, ...rest] = get().decided
        if (!last) return
        const { ok: _ok, at: _at, note: _n, ...a } = last
        set({ decided: rest, pending: [a as Approval, ...get().pending] })
      },
      readAll: () => set({ notifs: get().notifs.map((n) => ({ ...n, read: true })) }),
      read: (id) => set({ notifs: get().notifs.map((n) => (n.id === id ? { ...n, read: true } : n)) }),
      resolveAlert: (id) => set({ alerts: get().alerts.filter((a) => a.id !== id) }),
      tick: () => {
        const s = makeSale(get().saleSeq, 'hadda')
        set({ feed: [s, ...get().feed].slice(0, 12), liveExtra: get().liveExtra + s.total, liveTx: get().liveTx + 1, saleSeq: get().saleSeq + 1 })
        return s
      },
      showPush: (p) => set({ push: { ...p, id: Date.now() } }),
      clearPush: () => set({ push: null }),
      setPref: (k, v) => set({ prefs: { ...get().prefs, [k]: v } }),
    }),
    { name: 'sombill-mobile-app-v2', partialize: (s) => ({ authed: s.authed, faceId: s.faceId, prefs: s.prefs }) },
  ),
)
