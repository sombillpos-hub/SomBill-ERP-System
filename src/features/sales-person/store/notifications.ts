import { create } from 'zustand'
import type { Notif } from '@sales/data/mock'

export const salesNotifs: Notif[] = [
  { id: 'n1', kind: 'sale', title: 'Quotation viewed 👀', body: 'Xamar Fashion Center opened QT-26419 for the 3rd time — good moment to call.', time: '3 min ago', read: false },
  { id: 'n2', kind: 'approval', title: 'Credit order approved ✓', body: 'Hodan Abdi approved WO-261460 ($6,840) above the customer credit limit.', time: '18 min ago', read: false },
  { id: 'n3', kind: 'payment', title: 'Payment received · $2,400', body: 'Barwaaqo Shoes Wholesale paid via Premier Bank — balance updated.', time: '41 min ago', read: false },
  { id: 'n4', kind: 'stock', title: 'Low stock on a quoted item', body: 'Air Force 1 Low size 42 has 3 cartons left in Central Warehouse.', time: '1h ago', read: true },
  { id: 'n5', kind: 'sale', title: 'Target 86% reached 🔥', body: 'You need $12,146 more to unlock the +2% accelerator this month.', time: '2h ago', read: true },
  { id: 'n6', kind: 'system', title: 'WhatsApp campaign delivered', body: 'Dec price update: 15/16 delivered · 13 read · 6 replies.', time: '3h ago', read: true },
  { id: 'n7', kind: 'approval', title: 'Discount request rejected', body: 'Manager rejected 11% on QT-26415 — max for your role is 8%.', time: 'Yesterday', read: true },
]

interface NState {
  items: Notif[]
  push: (n: Omit<Notif, 'id' | 'read' | 'time'>) => void
  markAll: () => void
  markRead: (id: string) => void
}

export const useNotifications = create<NState>((set) => ({
  items: salesNotifs,
  push: (n) => set((s) => ({ items: [{ ...n, id: crypto.randomUUID(), read: false, time: 'just now' }, ...s.items].slice(0, 40) })),
  markAll: () => set((s) => ({ items: s.items.map((i) => ({ ...i, read: true })) })),
  markRead: (id) => set((s) => ({ items: s.items.map((i) => (i.id === id ? { ...i, read: true } : i)) })),
}))
