import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { PRODUCTS, ZONES, type Loc, type OrderStatus, type PayKey } from '@store/data/store'

export type CartLine = { key: string; pid: string; ci: number; size: string; qty: number }
export type Address = { id: string; label: string; zoneId: string; details: string; landmark: string }
export type Customer = { name: string; phone: string; email?: string; since: string }
export type OrderLine = { pid: string; ci: number; size: string; qty: number; price: number }
export type Order = {
  id: string; createdAt: string; lines: OrderLine[]; subtotal: number; discount: number; fee: number; total: number
  method: 'delivery' | 'pickup'; zoneId?: string; branch: Loc; address?: string; landmark?: string
  pay: PayKey; payRef?: string; paid: boolean; status: OrderStatus; times: Partial<Record<OrderStatus, string>>
  customer: { name: string; phone: string }; note?: string; points: number
}

export const lineKey = (pid: string, ci: number, size: string) => `${pid}|${ci}|${size}`
export const productById = (id: string) => PRODUCTS.find((p) => p.id === id)!
export const COUPONS: Record<string, { pct?: number; off?: number; label: string }> = {
  HODAN10: { pct: 10, label: '10%' },
  EID25: { off: 5, label: '$5' },
}

const ago = (mins: number) => new Date(Date.now() - mins * 60_000).toISOString()
const demoOrders = (): Order[] => {
  const mk = (id: string, minsAgo: number, lines: OrderLine[], o: Partial<Order>): Order => {
    const subtotal = lines.reduce((a, l) => a + l.price * l.qty, 0)
    const fee = o.method === 'pickup' ? 0 : subtotal >= 50 ? 0 : 1.5
    return {
      id, createdAt: ago(minsAgo), lines, subtotal, discount: 0, fee, total: subtotal + fee, method: 'delivery', branch: 'hq', pay: 'evc', paid: true,
      status: 'delivered', times: {}, customer: { name: 'Hamdi Yuusuf', phone: '+252 61 772 4410' }, points: Math.floor(subtotal), ...o,
    }
  }
  return [
    mk('SB-260431', 38, [{ pid: 'P-0001', ci: 0, size: '42', qty: 1, price: 89 }, { pid: 'P-0013', ci: 1, size: 'M', qty: 1, price: 68 }], {
      status: 'out', zoneId: 'mg-0', address: 'Taleex, Hodan — Guriga 14, albaabka buluugga', landmark: 'Ag Maqaayadda Kaah', payRef: 'EVC-88219034',
      times: { placed: ago(38), paid: ago(37), packed: ago(24), out: ago(9) },
    }),
    mk('SB-260412', 60 * 52, [{ pid: 'P-0010', ci: 0, size: '38', qty: 1, price: 54 }], {
      method: 'pickup', branch: 'bakaara', pay: 'cod', paid: true, status: 'delivered', times: { placed: ago(3120), paid: ago(3000), packed: ago(3050), ready: ago(3040), delivered: ago(3000) },
    }),
    mk('SB-260377', 60 * 24 * 9, [{ pid: 'P-0024', ci: 1, size: '42mm', qty: 1, price: 129 }, { pid: 'P-0025', ci: 0, size: 'One', qty: 2, price: 25 }], {
      zoneId: 'mg-1', address: 'Wadajir, Jidka Afgooye', pay: 'zaad', payRef: 'ZAAD-55120', times: { placed: ago(12960), paid: ago(12958), packed: ago(12900), out: ago(12800), delivered: ago(12760) },
    }),
  ]
}

interface ShopState {
  cart: CartLine[]
  wishlist: string[]
  recent: string[]
  customer: Customer | null
  addresses: Address[]
  orders: Order[]
  points: number
  brand: string
  homeBranch: Loc
  coupon: string | null
  cartOpen: boolean
  quickView: string | null
  searchOpen: boolean
  studioOpen: boolean
  add: (pid: string, ci: number, size: string, qty?: number) => void
  setQty: (key: string, qty: number) => void
  remove: (key: string) => void
  clearCart: () => void
  toggleWish: (pid: string) => void
  pushRecent: (pid: string) => void
  setCoupon: (c: string | null) => void
  login: (c: Omit<Customer, 'since'>) => void
  logout: () => void
  addAddress: (a: Omit<Address, 'id'>) => void
  removeAddress: (id: string) => void
  placeOrder: (o: Omit<Order, 'id' | 'createdAt' | 'times' | 'status'>) => Order
  advance: (id: string, status: OrderStatus) => void
  setBrand: (k: string) => void
  setHomeBranch: (l: Loc) => void
  setCartOpen: (v: boolean) => void
  setQuickView: (pid: string | null) => void
  setSearchOpen: (v: boolean) => void
  setStudioOpen: (v: boolean) => void
}

export const useShop = create<ShopState>()(
  persist(
    (set, get) => ({
      cart: [],
      wishlist: ['P-0013', 'P-0024'],
      recent: [],
      customer: null,
      addresses: [{ id: 'ad1', label: 'Guriga', zoneId: 'mg-0', details: 'Taleex, Hodan — Guriga 14, albaabka buluugga', landmark: 'Ag Maqaayadda Kaah' }],
      orders: demoOrders(),
      points: 1240,
      brand: 'ember',
      homeBranch: 'hq',
      coupon: null,
      cartOpen: false,
      quickView: null,
      searchOpen: false,
      studioOpen: false,
      add: (pid, ci, size, qty = 1) => {
        const key = lineKey(pid, ci, size)
        const cart = get().cart
        const ex = cart.find((l) => l.key === key)
        set({ cart: ex ? cart.map((l) => (l.key === key ? { ...l, qty: l.qty + qty } : l)) : [...cart, { key, pid, ci, size, qty }] })
      },
      setQty: (key, qty) => set({ cart: qty <= 0 ? get().cart.filter((l) => l.key !== key) : get().cart.map((l) => (l.key === key ? { ...l, qty } : l)) }),
      remove: (key) => set({ cart: get().cart.filter((l) => l.key !== key) }),
      clearCart: () => set({ cart: [], coupon: null }),
      toggleWish: (pid) => set({ wishlist: get().wishlist.includes(pid) ? get().wishlist.filter((x) => x !== pid) : [pid, ...get().wishlist] }),
      pushRecent: (pid) => set({ recent: [pid, ...get().recent.filter((x) => x !== pid)].slice(0, 10) }),
      setCoupon: (coupon) => set({ coupon }),
      login: (c) => set({ customer: { ...c, since: get().customer?.since ?? '2024-03-11' } }),
      logout: () => set({ customer: null }),
      addAddress: (a) => set({ addresses: [...get().addresses, { ...a, id: `ad${Date.now()}` }] }),
      removeAddress: (id) => set({ addresses: get().addresses.filter((a) => a.id !== id) }),
      placeOrder: (o) => {
        const now = new Date().toISOString()
        const order: Order = { ...o, id: `SB-26${String(Math.floor(Math.random() * 9000) + 1000)}`, createdAt: now, status: o.paid ? 'paid' : 'placed', times: o.paid ? { placed: now, paid: now } : { placed: now } }
        set({ orders: [order, ...get().orders], points: get().points + o.points })
        return order
      },
      advance: (id, status) => set({ orders: get().orders.map((o) => (o.id === id ? { ...o, status, times: { ...o.times, [status]: new Date().toISOString() } } : o)) }),
      setBrand: (brand) => set({ brand }),
      setHomeBranch: (homeBranch) => set({ homeBranch }),
      setCartOpen: (cartOpen) => set({ cartOpen }),
      setQuickView: (quickView) => set({ quickView }),
      setSearchOpen: (searchOpen) => set({ searchOpen }),
      setStudioOpen: (studioOpen) => set({ studioOpen }),
    }),
    {
      name: 'sombill-store-hodan',
      version: 1,
      partialize: (s) => ({ cart: s.cart, wishlist: s.wishlist, recent: s.recent, customer: s.customer, addresses: s.addresses, orders: s.orders, points: s.points, brand: s.brand, homeBranch: s.homeBranch, coupon: s.coupon }),
    },
  ),
)

/** Cart maths shared by the drawer, cart page and checkout. */
export function cartTotals(cart: CartLine[], coupon: string | null, method: 'delivery' | 'pickup' = 'delivery', zoneId?: string) {
  const subtotal = cart.reduce((a, l) => a + productById(l.pid).price * l.qty, 0)
  const saved = cart.reduce((a, l) => { const p = productById(l.pid); return a + (p.was ? (p.was - p.price) * l.qty : 0) }, 0)
  const c = coupon ? COUPONS[coupon] : undefined
  const discount = c ? (c.pct ? Math.round(subtotal * c.pct) / 100 : Math.min(subtotal, c.off ?? 0)) : 0
  const zone = ZONES.find((z) => z.id === zoneId)
  const fee = method === 'pickup' ? 0 : subtotal - discount >= 50 ? 0 : zone?.fee ?? 1.5
  const total = Math.max(0, subtotal - discount + fee)
  const count = cart.reduce((a, l) => a + l.qty, 0)
  return { subtotal, saved, discount, fee, total, count }
}
