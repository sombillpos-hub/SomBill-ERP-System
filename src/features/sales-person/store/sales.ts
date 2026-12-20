import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import {
  seedOrders, seedQuotes, seedDeals, seedFollowUps, seedWa, seedCampaigns, crmCustomers, commissionFor, dayStr, TODAY,
  type WOrder, type SQuote, type Deal, type DealStage, type FollowUp, type WaLog, type Campaign, type CrmCustomer, type OrderStatus, type QStatus,
} from '@sales/data/sales'
import type { PayMethod } from '@sales/data/mock'
import { sombillApi } from '@/lib/sombill-api'

const now = () => new Date().toTimeString().slice(0, 5)

interface SalesState {
  orders: WOrder[]
  quotes: SQuote[]
  deals: Deal[]
  followUps: FollowUp[]
  wa: WaLog[]
  campaigns: Campaign[]
  customers: CrmCustomer[]
  addOrder: (o: Omit<WOrder, 'id' | 'commission'>) => WOrder
  setOrderStatus: (id: string, s: OrderStatus) => void
  recordPayment: (orderId: string, amount: number, method: PayMethod) => void
  addQuote: (q: Omit<SQuote, 'id' | 'views' | 'version'>) => SQuote
  setQuoteStatus: (id: string, s: QStatus) => void
  reviseQuote: (id: string) => void
  convertQuote: (id: string) => WOrder | null
  moveDeal: (id: string, stage: DealStage) => void
  addDeal: (d: Omit<Deal, 'id'>) => void
  toggleFollowUp: (id: string) => void
  addFollowUp: (f: Omit<FollowUp, 'id' | 'done'>) => void
  sendWa: (l: Omit<WaLog, 'id' | 'status' | 'time' | 'date'>) => void
  addCampaign: (c: Omit<Campaign, 'id'>) => void
  addCustomer: (c: CrmCustomer) => void
  addNote: (customerId: string, text: string, by: string) => void
  setCreditLimit: (customerId: string, limit: number) => void
}

let seq = 1461
let qseq = 421

export const useSales = create<SalesState>()(
  persist(
    (set, get) => ({
      orders: seedOrders,
      quotes: seedQuotes,
      deals: seedDeals,
      followUps: seedFollowUps,
      wa: seedWa,
      campaigns: seedCampaigns,
      customers: crmCustomers,
      addOrder: (o) => {
        while (get().orders.some((x) => x.id === `WO-26${seq}`)) seq++
        const order: WOrder = { ...o, id: `WO-26${seq++}`, commission: o.status === 'cancelled' ? 0 : commissionFor(o.total) }
        set((s) => ({
          orders: [order, ...s.orders],
          customers: s.customers.map((c) => c.id === o.customerId ? { ...c, balance: c.balance + (o.total - o.paid), orders: c.orders + 1, totalSpent: c.totalSpent + o.total, lastOrder: TODAY, stage: c.stage === 'lead' ? 'active' : c.stage } : c),
        }))
        return order
      },
      setOrderStatus: (id, st) => set((s) => ({ orders: s.orders.map((o) => (o.id === id ? { ...o, status: st, commission: st === 'cancelled' ? 0 : o.commission } : o)) })),
      recordPayment: (orderId, amount, method) => set((s) => {
        const o = s.orders.find((x) => x.id === orderId)
        if (!o) return {}
        const paid = Math.min(o.total, o.paid + amount)
        return {
          orders: s.orders.map((x) => (x.id === orderId ? { ...x, paid, method: x.method === 'credit' ? method : x.method, payStatus: paid >= x.total ? 'paid' : 'partial' } : x)),
          customers: s.customers.map((c) => (c.id === o.customerId ? { ...c, balance: Math.max(0, c.balance - amount), overdueDays: c.balance - amount <= 0 ? 0 : c.overdueDays } : c)),
        }
      }),
      addQuote: (q) => {
        while (get().quotes.some((x) => x.id === `QT-26${qseq}`)) qseq++
        const quote: SQuote = { ...q, id: `QT-26${qseq++}`, views: 0, version: 1 }
        set((s) => ({ quotes: [quote, ...s.quotes] }))
        void sombillApi.post('/quotations', {
          customerName: q.customer,
          validUntil: q.validUntil,
          discount: q.discount,
          delivery: q.delivery,
          lines: q.lines.map((l) => ({ sku: l.sku, qty: l.qty, unitPrice: l.unit })),
        }).catch(() => {})
        return quote
      },
      setQuoteStatus: (id, st) => set((s) => ({ quotes: s.quotes.map((q) => (q.id === id ? { ...q, status: st, sentVia: st === 'sent' ? q.sentVia ?? 'whatsapp' : q.sentVia } : q)) })),
      reviseQuote: (id) => set((s) => ({ quotes: s.quotes.map((q) => (q.id === id ? { ...q, version: q.version + 1, status: 'draft', validUntil: dayStr(-14) } : q)) })),
      convertQuote: (id) => {
        const q = get().quotes.find((x) => x.id === id)
        if (!q || q.status === 'converted') return null
        const c = get().customers.find((x) => x.id === q.customerId)
        const order = get().addOrder({
          date: TODAY, customerId: q.customerId, customer: q.customer, lines: q.lines, subtotal: q.subtotal, discount: q.discount, delivery: q.delivery, total: q.total, paid: 0,
          method: c && c.creditLimit > 0 ? 'credit' : 'bank', payStatus: 'unpaid', status: 'confirmed', branch: 'wh', dueDate: dayStr(-30), fromQuote: q.id, deliveryAddr: `${q.customer}, ${c?.city ?? ''}`,
        })
        set((s) => ({ quotes: s.quotes.map((x) => (x.id === id ? { ...x, status: 'converted', orderId: order.id } : x)) }))
        return order
      },
      moveDeal: (id, stage) => {
        set((s) => ({ deals: s.deals.map((d) => (d.id === id ? { ...d, stage, prob: { prospect: 10, contacted: 25, quoted: 50, negotiation: 75, won: 100, lost: 0 }[stage] } : d)) }))
        if (/^[0-9a-f-]{36}$/i.test(id)) {
          void sombillApi.patch(`/deals/${id}`, { stage }).catch(() => {})
        }
      },
      addDeal: (d) => {
        set((s) => ({ deals: [{ ...d, id: `DL-${400 + s.deals.length}` }, ...s.deals] }))
        void sombillApi.post('/deals', { title: d.title, stage: d.stage, value: d.value, expectedClose: d.close }).catch(() => {})
      },
      toggleFollowUp: (id) => set((s) => ({ followUps: s.followUps.map((f) => (f.id === id ? { ...f, done: !f.done } : f)) })),
      addFollowUp: (f) => set((s) => ({ followUps: [...s.followUps, { ...f, id: crypto.randomUUID(), done: false }] })),
      sendWa: (l) => {
        set((s) => ({ wa: [{ ...l, id: `WA-${9821 + s.wa.length}`, status: 'sent', time: now(), date: TODAY }, ...s.wa] }))
        void sombillApi.post('/whatsapp/send', { phone: l.phone, body: l.text }).catch(() => {})
      },
      addCampaign: (c) => set((s) => ({ campaigns: [{ ...c, id: `CMP-${16 + s.campaigns.length}` }, ...s.campaigns] })),
      addCustomer: (c) => {
        set((s) => ({ customers: [c, ...s.customers] }))
        void sombillApi.post('/customers', { name: c.name, phone: c.phone, city: c.city, type: 'wholesale', creditLimit: c.creditLimit }).catch(() => {})
      },
      addNote: (id, text, by) => set((s) => ({ customers: s.customers.map((c) => (c.id === id ? { ...c, notes: [{ date: TODAY, text, by }, ...c.notes] } : c)) })),
      setCreditLimit: (id, limit) => set((s) => ({ customers: s.customers.map((c) => (c.id === id ? { ...c, creditLimit: limit } : c)) })),
    }),
    { name: 'sombill-sales-data-v1' },
  ),
)

/** Promote delivered/sent WhatsApp messages over time (simulated webhook). */
export function tickWa() {
  useSales.setState((s) => ({ wa: s.wa.map((m) => (m.status === 'sent' ? { ...m, status: 'delivered' } : m.status === 'delivered' && Math.random() < 0.5 ? { ...m, status: 'read' } : m)) }))
}

export const orderTotals = (orders: WOrder[]) => {
  const live = orders.filter((o) => o.status !== 'cancelled' && o.status !== 'draft')
  return {
    total: live.reduce((a, o) => a + o.total, 0),
    paid: live.reduce((a, o) => a + o.paid, 0),
    commission: live.reduce((a, o) => a + o.commission, 0),
    count: live.length,
  }
}
