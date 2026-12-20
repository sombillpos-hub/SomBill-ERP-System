import { create } from 'zustand'
import type { Notif } from '@accountant/data/mock'

export const acctNotifs: Notif[] = [
  { id: 'n1', kind: 'approval', title: 'Shift variance −$42 needs review', body: 'Ayaan Xasan · POS-HQ-01 closed with cash short. Approve or flag for recount.', time: '4 min ago', read: false },
  { id: 'n2', kind: 'payment', title: 'Payment received · $3,150', body: 'Xamar Fashion Center paid INV-264871 via Premier Bank — ready to match.', time: '22 min ago', read: false },
  { id: 'n3', kind: 'approval', title: 'Expense awaiting approval', body: 'Facebook & TikTok ads $640 — Bakaara Market. Receipt attached.', time: '48 min ago', read: false },
  { id: 'n4', kind: 'system', title: 'Bank feed synced', body: 'Premier Bank statement imported: 10 lines · 4 auto-matched.', time: '1h ago', read: true },
  { id: 'n5', kind: 'stock', title: 'Landed cost posted to inventory', body: 'Container GZ-118 — $4,260 allocated across 312 units.', time: '2h ago', read: true },
  { id: 'n6', kind: 'payment', title: 'Supplier bill due in 3 days', body: 'Guangzhou Footwear Co. · $16,140 (70% on B/L). Schedule payment.', time: '3h ago', read: true },
  { id: 'n7', kind: 'system', title: 'November period locked 🔒', body: 'Hodan Abdi Farah signed off P&L for Nov 2026.', time: 'Yesterday', read: true },
]

interface NState {
  items: Notif[]
  push: (n: Omit<Notif, 'id' | 'read' | 'time'>) => void
  markAll: () => void
  markRead: (id: string) => void
}

export const useNotifications = create<NState>((set) => ({
  items: acctNotifs,
  push: (n) => set((s) => ({ items: [{ ...n, id: crypto.randomUUID(), read: false, time: 'just now' }, ...s.items].slice(0, 40) })),
  markAll: () => set((s) => ({ items: s.items.map((i) => ({ ...i, read: true })) })),
  markRead: (id) => set((s) => ({ items: s.items.map((i) => (i.id === id ? { ...i, read: true } : i)) })),
}))
