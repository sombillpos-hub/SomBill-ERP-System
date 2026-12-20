import { create } from 'zustand'
import type { Notif } from '@cashier/data/mock'

export const cashierNotifs: Notif[] = [
  { id: 'n1', kind: 'approval', title: 'Return approved ✓', body: 'Hodan Abdi approved RT-0879 — refund $42 cash to customer.', time: '4 min ago', read: false },
  { id: 'n2', kind: 'stock', title: 'Price change · Air Max 270', body: 'New retail price is live on POS from today.', time: '22 min ago', read: false },
  { id: 'n3', kind: 'payment', title: 'EVC Plus confirmed', body: 'Payment TX48120934 for INV-265190 confirmed by Hormuud.', time: '35 min ago', read: false },
  { id: 'n4', kind: 'system', title: 'Cash drop reminder', body: 'Drawer is above $800 — please drop cash to the safe.', time: '1h ago', read: true },
  { id: 'n5', kind: 'sale', title: 'Daily target 72% reached', body: 'Great pace, Ayaan! $310 more to hit today\'s goal.', time: '2h ago', read: true },
  { id: 'n6', kind: 'approval', title: 'Discount approved', body: 'Manager approved 15% on INV-265185 (PIN override).', time: '3h ago', read: true },
  { id: 'n7', kind: 'system', title: 'Shift opened', body: 'SH-3120 opened at 07:52 on POS-HQ-02 with $150 float.', time: '7h ago', read: true },
]

interface NState {
  items: Notif[]
  push: (n: Omit<Notif, 'id' | 'read' | 'time'>) => void
  markAll: () => void
  markRead: (id: string) => void
}

export const useNotifications = create<NState>((set) => ({
  items: cashierNotifs,
  push: (n) => set((s) => ({ items: [{ ...n, id: crypto.randomUUID(), read: false, time: 'just now' }, ...s.items].slice(0, 40) })),
  markAll: () => set((s) => ({ items: s.items.map((i) => ({ ...i, read: true })) })),
  markRead: (id) => set((s) => ({ items: s.items.map((i) => (i.id === id ? { ...i, read: true } : i)) })),
}))
