import { create } from 'zustand'
import { SEED_NOTIFS, type Notif } from '@billing/data/billing'

interface NState {
  items: Notif[]
  push: (n: Omit<Notif, 'id' | 'read' | 'time'>) => void
  markAll: () => void
  markRead: (id: string) => void
}

export const useNotifications = create<NState>((set) => ({
  items: SEED_NOTIFS,
  push: (n) => set((s) => ({ items: [{ ...n, id: crypto.randomUUID(), read: false, time: 'just now' }, ...s.items].slice(0, 40) })),
  markAll: () => set((s) => ({ items: s.items.map((i) => ({ ...i, read: true })) })),
  markRead: (id) => set((s) => ({ items: s.items.map((i) => (i.id === id ? { ...i, read: true } : i)) })),
}))
