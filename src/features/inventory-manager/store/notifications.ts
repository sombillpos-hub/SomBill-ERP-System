import { create } from 'zustand'
import type { Notif } from '@inventory/data/mock'

export const invNotifs: Notif[] = [
  { id: 'n1', kind: 'stock', title: 'Low stock · Air Max 270 (42 Black)', body: 'Bakaara Market has 1 pair left — 9 days of cover network-wide. Reorder suggested.', time: '3 min ago', read: false },
  { id: 'n2', kind: 'approval', title: 'Transfer request TR-26095', body: 'Abdiqani Nur (Bakaara) requests 36 units from Central Warehouse.', time: '18 min ago', read: false },
  { id: 'n3', kind: 'system', title: 'Container GZ-118 arrived at port', body: 'PO-26179 · Guangzhou Footwear Co. — 312 units ready for GRN at the receiving dock.', time: '41 min ago', read: false },
  { id: 'n4', kind: 'stock', title: 'Broken size-run detected', body: 'Stan Smith — sizes 38 missing at Hargeisa & Garowe. Rebalance from warehouse.', time: '1h ago', read: false },
  { id: 'n5', kind: 'approval', title: 'Damage report needs approval', body: 'Water damage · 6 pairs Desert Boot Classic · Quarantine bin Q-1.', time: '2h ago', read: true },
  { id: 'n6', kind: 'sale', title: 'Fast mover 🔥', body: 'Prayer Abaya Black sold 42 pcs in 48h — 4 days of cover left.', time: '3h ago', read: true },
  { id: 'n7', kind: 'system', title: 'Cycle count CC-2610 posted', body: 'Rack C · Abaya — accuracy 91.7%, 2 adjustments posted.', time: 'Yesterday', read: true },
]

interface NState {
  items: Notif[]
  push: (n: Omit<Notif, 'id' | 'read' | 'time'>) => void
  markAll: () => void
  markRead: (id: string) => void
}

export const useNotifications = create<NState>((set) => ({
  items: invNotifs,
  push: (n) => set((s) => ({ items: [{ ...n, id: crypto.randomUUID(), read: false, time: 'just now' }, ...s.items].slice(0, 40) })),
  markAll: () => set((s) => ({ items: s.items.map((i) => ({ ...i, read: true })) })),
  markRead: (id) => set((s) => ({ items: s.items.map((i) => (i.id === id ? { ...i, read: true } : i)) })),
}))
