import type { CrmCustomer, SQuote, WOrder } from '@sales/data/sales'
import type { DocData } from './Proforma'

export const orderDoc = (o: WOrder, cs: CrmCustomer[]): DocData => {
  const c = cs.find((x) => x.id === o.customerId)
  return { kind: 'order', id: o.id, date: o.date, dueDate: o.dueDate, customer: o.customer, customerId: o.customerId, city: c?.city, contact: c?.contact, phone: c?.phone, lines: o.lines, subtotal: o.subtotal, discount: o.discount, delivery: o.delivery, total: o.total, paid: o.paid, method: o.method, notes: o.notes }
}
export const quoteDoc = (q: SQuote, cs: CrmCustomer[]): DocData => {
  const c = cs.find((x) => x.id === q.customerId)
  return { kind: 'quote', id: q.id, date: q.date, validUntil: q.validUntil, customer: q.customer, customerId: q.customerId, city: c?.city, contact: c?.contact, phone: c?.phone, lines: q.lines, subtotal: q.subtotal, discount: q.discount, delivery: q.delivery, total: q.total, version: q.version, notes: q.notes }
}
