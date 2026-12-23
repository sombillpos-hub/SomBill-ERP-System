import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { customers as custSeed, type Customer, type PayMethod } from '@cashier/data/mock'
import { heldSeed, ME, mySalesSeed, returnsSeed, shiftsSeed, TODAY, type MyLine, type MySale, type ReturnReq, type ShiftRec, type Tender } from '@cashier/data/cashier'
import { sombillApi } from '@/lib/sombill-api'
import { enqueueOfflineSale } from '@/lib/offline-queue'

export interface CartLine extends MyLine { key: string; hue?: number }
export interface Held { id: string; label: string; time: string; customerId: string | null; lines: MyLine[] }
export interface CurrentShift { id: string; openedAt: string; opening: number; drops: { amount: number; time: string; note: string }[]; payIns: { amount: number; time: string; note: string }[]; refunds: number; branch: string; terminal: string }
export type Disc = { type: 'pct' | 'amt'; value: number }

export function totals(lines: MyLine[], disc: Disc) {
  const subtotal = lines.reduce((a, l) => a + l.qty * l.price, 0)
  const lineDisc = lines.reduce((a, l) => a + l.qty * l.discount, 0)
  const after = subtotal - lineDisc
  const cartDisc = disc.type === 'pct' ? Math.round(after * disc.value) / 100 : Math.min(after, disc.value)
  const discount = lineDisc + cartDisc
  const total = Math.max(0, Math.round((subtotal - discount) * 100) / 100)
  const items = lines.reduce((a, l) => a + l.qty, 0)
  const pct = subtotal ? (discount / subtotal) * 100 : 0
  return { subtotal, lineDisc, cartDisc, discount, total, items, pct }
}

const now = () => new Date().toTimeString().slice(0, 5)

interface PosState {
  cart: CartLine[]
  disc: Disc
  customerId: string | null
  held: Held[]
  sales: MySale[]
  customers: Customer[]
  returns: ReturnReq[]
  shifts: ShiftRec[]
  shift: CurrentShift | null
  locked: boolean
  seq: number
  add: (l: Omit<CartLine, 'key' | 'qty' | 'discount'>, qty?: number) => void
  setQty: (key: string, qty: number) => void
  remove: (key: string) => void
  setLineDiscount: (key: string, d: number) => void
  setDisc: (d: Disc) => void
  setCustomer: (id: string | null) => void
  clear: () => void
  hold: (label: string) => void
  resume: (id: string) => void
  dropHeld: (id: string) => void
  checkout: (tenders: Tender[], change: number) => MySale
  addCustomer: (c: Omit<Customer, 'id' | 'totalSpent' | 'orders' | 'lastVisit' | 'tier' | 'hue' | 'overdueDays' | 'balance'>) => Customer
  markPrinted: (id: string) => void
  markWa: (id: string, s: MySale['wa']) => void
  addReturn: (r: Omit<ReturnReq, 'id' | 'date' | 'time'>) => ReturnReq
  setReturnStatus: (id: string, s: ReturnReq['status'], approver?: string) => void
  openShift: (opening: number) => void
  cashDrop: (amount: number, note: string) => void
  payIn: (amount: number, note: string) => void
  closeShift: (counted: number) => ShiftRec | null
  setLocked: (v: boolean) => void
}

export const usePos = create<PosState>()(
  persist(
    (set, get) => ({
      cart: [],
      disc: { type: 'pct', value: 0 },
      customerId: null,
      held: heldSeed,
      sales: mySalesSeed,
      customers: custSeed,
      returns: returnsSeed,
      shifts: shiftsSeed,
      shift: { id: 'SH-3120', openedAt: '07:52', opening: 150, drops: [{ amount: 300, time: '12:10', note: 'Safe drop' }], payIns: [], refunds: 0, branch: ME.homeBranch, terminal: ME.terminal },
      locked: false,
      seq: 5201,
      add: (l, qty = 1) => set((s) => {
        const ex = s.cart.find((c) => c.sku === l.sku)
        if (ex) return { cart: s.cart.map((c) => (c.sku === l.sku ? { ...c, qty: c.qty + qty } : c)) }
        return { cart: [...s.cart, { ...l, key: crypto.randomUUID(), qty, discount: 0 }] }
      }),
      setQty: (key, qty) => set((s) => ({ cart: qty <= 0 ? s.cart.filter((c) => c.key !== key) : s.cart.map((c) => (c.key === key ? { ...c, qty } : c)) })),
      remove: (key) => set((s) => ({ cart: s.cart.filter((c) => c.key !== key) })),
      setLineDiscount: (key, d) => set((s) => ({ cart: s.cart.map((c) => (c.key === key ? { ...c, discount: Math.max(0, Math.min(c.price, d)) } : c)) })),
      setDisc: (disc) => set({ disc }),
      setCustomer: (customerId) => set({ customerId }),
      clear: () => set({ cart: [], disc: { type: 'pct', value: 0 }, customerId: null }),
      hold: (label) => set((s) => (s.cart.length ? { held: [{ id: `H-${String(s.held.length + 3).padStart(2, '0')}`, label, time: now(), customerId: s.customerId, lines: s.cart }, ...s.held], cart: [], disc: { type: 'pct', value: 0 }, customerId: null } : s)),
      resume: (id) => set((s) => {
        const h = s.held.find((x) => x.id === id)
        if (!h) return s
        const parked = s.cart.length ? [{ id: `H-${String(s.held.length + 3).padStart(2, '0')}`, label: 'Auto-parked', time: now(), customerId: s.customerId, lines: s.cart }] : []
        return { cart: h.lines.map((l) => ({ ...l, key: crypto.randomUUID() })), customerId: h.customerId, held: [...parked, ...s.held.filter((x) => x.id !== id)] }
      }),
      dropHeld: (id) => set((s) => ({ held: s.held.filter((x) => x.id !== id) })),
      checkout: (tenders, change) => {
        const s = get()
        const t = totals(s.cart, s.disc)
        const cust = s.customers.find((c) => c.id === s.customerId)
        const credit = tenders.filter((x) => x.method === 'credit').reduce((a, x) => a + x.amount, 0)
        const sale: MySale = {
          id: `INV-26${s.seq}`, date: TODAY, time: now(), customerId: cust?.id ?? null, customer: cust?.name ?? 'Walk-in', phone: cust?.phone,
          lines: s.cart.map(({ key: _k, hue: _h, ...l }) => l), subtotal: t.subtotal, discount: t.discount, total: t.total, tenders, change,
          status: credit > 0 ? 'partial' : 'completed', prints: 0, wa: 'none', shiftId: s.shift?.id ?? '—', branch: s.shift?.branch ?? ME.homeBranch,
        }
        set({
          sales: [sale, ...s.sales], seq: s.seq + 1, cart: [], disc: { type: 'pct', value: 0 }, customerId: null,
          customers: cust ? s.customers.map((c) => (c.id === cust.id ? { ...c, orders: c.orders + 1, totalSpent: c.totalSpent + t.total, balance: c.balance + credit, lastVisit: TODAY } : c)) : s.customers,
        })
        // Sync completed POS sale to Supabase PostgreSQL + GL Journal (auto-queues offline if disconnected)
        const salePayload = {
          clientRef: sale.id,
          lines: sale.lines.map((l) => ({ sku: l.sku, qty: l.qty, unitPrice: l.price, discount: l.discount ?? 0 })),
          payments: tenders.map((x) => ({ method: x.method, amount: x.amount, reference: x.ref })),
          discount: t.discount,
          channel: 'pos',
        }
        if (typeof navigator !== 'undefined' && !navigator.onLine) {
          enqueueOfflineSale({ clientRef: sale.id, total: sale.total, customer: sale.customer, payload: salePayload })
        } else {
          void sombillApi.post('/pos/sales', salePayload).catch(() => {
            enqueueOfflineSale({ clientRef: sale.id, total: sale.total, customer: sale.customer, payload: salePayload })
          })
        }
        return sale
      },
      addCustomer: (c) => {
        const n: Customer = { ...c, id: `C-${1100 + get().customers.length}`, totalSpent: 0, orders: 0, lastVisit: TODAY, tier: 'bronze', hue: Math.round(Math.random() * 40), overdueDays: 0, balance: 0 }
        set((s) => ({ customers: [n, ...s.customers] }))
        void sombillApi.post('/customers', { name: c.name, phone: c.phone, city: c.city, type: c.type, creditLimit: c.creditLimit }).catch(() => {})
        return n
      },
      markPrinted: (id) => set((s) => ({ sales: s.sales.map((x) => (x.id === id ? { ...x, prints: x.prints + 1 } : x)) })),
      markWa: (id, wa) => set((s) => ({ sales: s.sales.map((x) => (x.id === id ? { ...x, wa } : x)) })),
      addReturn: (r) => {
        const n: ReturnReq = { ...r, id: `RT-${881 + get().returns.length}`, date: TODAY, time: now() }
        set((s) => ({ returns: [n, ...s.returns], sales: s.sales.map((x) => (x.id === r.invoice ? { ...x, status: r.kind === 'exchange' && r.status === 'completed' ? 'exchanged' : 'return_pending' } : x)) }))
        return n
      },
      setReturnStatus: (id, status, approver) => set((s) => {
        const rq = s.returns.find((x) => x.id === id)
        return {
          returns: s.returns.map((x) => (x.id === id ? { ...x, status, approver } : x)),
          sales: rq ? s.sales.map((x) => (x.id === rq.invoice ? { ...x, status: status === 'approved' ? 'returned' : status === 'rejected' ? 'completed' : x.status } : x)) : s.sales,
          shift: s.shift && rq && status === 'approved' && rq.refund === 'cash' ? { ...s.shift, refunds: s.shift.refunds + rq.amount } : s.shift,
        }
      }),
      openShift: (opening) => set({ shift: { id: `SH-${3121 + get().shifts.length % 7}`, openedAt: now(), opening, drops: [], payIns: [], refunds: 0, branch: ME.homeBranch, terminal: ME.terminal } }),
      cashDrop: (amount, note) => set((s) => (s.shift ? { shift: { ...s.shift, drops: [...s.shift.drops, { amount, note, time: now() }] } } : s)),
      payIn: (amount, note) => set((s) => (s.shift ? { shift: { ...s.shift, payIns: [...s.shift.payIns, { amount, note, time: now() }] } } : s)),
      closeShift: (counted) => {
        const s = get()
        if (!s.shift) return null
        const d = drawer(s.sales, s.shift)
        const rec: ShiftRec = {
          id: s.shift.id, date: TODAY, branch: s.shift.branch, terminal: s.shift.terminal, openedAt: s.shift.openedAt, closedAt: now(), opening: s.shift.opening,
          cashSales: d.cash, mobileSales: d.mobile, creditSales: d.credit, refunds: s.shift.refunds, drops: d.drops, expected: d.expected, counted, variance: Math.round((counted - d.expected) * 100) / 100, sales: d.count, status: 'closed',
        }
        set({ shifts: [rec, ...s.shifts], shift: null })
        return rec
      },
      setLocked: (locked) => set({ locked }),
    }),
    { name: 'sombill-cashier-pos-v1', partialize: (s) => ({ held: s.held, sales: s.sales, customers: s.customers, returns: s.returns, shifts: s.shifts, shift: s.shift, seq: s.seq, cart: s.cart, disc: s.disc, customerId: s.customerId }) },
  ),
)

/** Live drawer maths for the open shift. */
export function drawer(sales: MySale[], shift: CurrentShift) {
  const ss = sales.filter((x) => x.shiftId === shift.id && x.date === TODAY)
  const sum = (f: (m: PayMethod) => boolean) => ss.reduce((a, x) => a + x.tenders.filter((t) => f(t.method)).reduce((b, t) => b + t.amount, 0), 0)
  const cash = sum((m) => m === 'cash')
  const mobile = sum((m) => m !== 'cash' && m !== 'credit')
  const credit = sum((m) => m === 'credit')
  const drops = shift.drops.reduce((a, d) => a + d.amount, 0)
  const payIns = shift.payIns.reduce((a, d) => a + d.amount, 0)
  const expected = Math.round((shift.opening + cash + payIns - drops - shift.refunds) * 100) / 100
  return { cash, mobile, credit, drops, payIns, expected, count: ss.length, total: cash + mobile + credit, sales: ss }
}
