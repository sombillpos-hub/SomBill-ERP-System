import { seeded } from '@sales/lib/utils'
import { products, customers as allCustomers, type PayMethod, type Product } from './mock'

const r = seeded(60261218)
const pick = <T,>(arr: readonly T[]) => arr[Math.floor(r() * arr.length)]!
const between = (a: number, b: number) => Math.round(a + r() * (b - a))
const pad = (n: number, w = 4) => String(n).padStart(w, '0')
export const dayStr = (daysAgo: number) => {
  const d = new Date(2026, 11, 18)
  d.setDate(d.getDate() - daysAgo)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1, 2)}-${pad(d.getDate(), 2)}`
}
export const TODAY = dayStr(0)

/* ───────── the signed-in sales person ───────── */
export const ME = {
  id: 'E-112', name: 'Mahad Cabdi Nuur', first: 'Mahad', email: 'mahad@hodanfashion.so', phone: '+252 61 730 4418',
  branches: ['hq', 'bakaara', 'wh'], homeBranch: 'hq', hue: 22, code: 'SP-07',
  monthTarget: 86000, quarterTarget: 240000, maxDiscount: 8, creditApproveUpTo: 3000,
  territory: 'Banaadir + Koonfur', joined: '2023-03-12',
}

/* ───────── pricing: carton / bulk tiers ───────── */
export interface Tier { key: string; so: string; en: string; minCartons: number; off: number }
export const TIERS: Tier[] = [
  { key: 'pack', so: 'Xabbo (jumlo)', en: 'Pack / loose', minCartons: 0, off: 0 },
  { key: 'carton', so: 'Kartoon 1+', en: 'Carton 1+', minCartons: 1, off: 0.04 },
  { key: 'bulk5', so: 'Bulk 5+ kartoon', en: 'Bulk 5+ cartons', minCartons: 5, off: 0.08 },
  { key: 'bulk10', so: 'Mega 10+ kartoon', en: 'Mega 10+ cartons', minCartons: 10, off: 0.12 },
]
export const tierFor = (p: Product, qty: number) => {
  const cartons = Math.floor(qty / p.cartonQty)
  return [...TIERS].reverse().find((t) => cartons >= t.minCartons)!
}
export const unitPrice = (p: Product, qty: number) => +(p.wholesale * (1 - tierFor(p, qty).off)).toFixed(2)
export const nextTier = (p: Product, qty: number) => {
  const cartons = Math.floor(qty / p.cartonQty)
  const t = TIERS.find((x) => x.minCartons > cartons)
  return t ? { tier: t, need: t.minCartons * p.cartonQty - qty } : null
}
export const wsProducts = products.filter((p) => p.status === 'active')
export const productByName = (n: string) => products.find((p) => p.name === n)

/* ───────── CRM customers (wholesale accounts handled by Mahad) ───────── */
export type Stage = 'lead' | 'active' | 'vip' | 'at_risk' | 'dormant'
export interface CrmCustomer {
  id: string; name: string; contact: string; phone: string; city: string; creditLimit: number; balance: number; totalSpent: number; orders: number
  lastOrder: string; tier: 'gold' | 'silver' | 'bronze'; hue: number; overdueDays: number; stage: Stage; terms: 'cash' | 'net15' | 'net30' | 'net45'
  aging: [number, number, number, number]; tags: string[]; nextFollowUp?: string; notes: { date: string; text: string; by: string }[]; score: number
}
const CONTACTS = ['Cabdiraxmaan Xirsi', 'Faadumo Gelle', 'Xuseen Biixi', 'Ruqiya Maxamuud', 'Cali Dheere', 'Sahra Samatar', 'Yuusuf Kulmiye', 'Khadra Jibriil', 'Abshir Farah', 'Naciimo Daahir', 'Bile Cumar', 'Deeqa Shirwac', 'Saciid Guuleed', 'Hibo Carraale', 'Liibaan Waabari', 'Ifrah Tuuryare']
const EXTRA = ['Hiiraan Shoe Palace', 'Marka Coastal Traders', 'Wajid Family Fashion', 'Kismaayo Port Boutique']
const wsBase = allCustomers.filter((c) => c.type === 'wholesale')
export const crmCustomers: CrmCustomer[] = [
  ...wsBase.map((c) => ({ id: c.id, name: c.name, city: c.city, creditLimit: c.creditLimit, balance: c.balance, totalSpent: c.totalSpent, orders: c.orders, phone: c.phone, tier: c.tier, hue: c.hue, overdueDays: c.overdueDays, lastOrder: c.lastVisit })),
  ...EXTRA.map((n, i) => ({ id: `C-${pad(2013 + i)}`, name: n, city: ['Beledweyne', 'Marka', 'Wajid', 'Kismayo'][i]!, creditLimit: i === 3 ? 0 : 4000, balance: i === 2 ? 1450 : 0, totalSpent: i === 3 ? 0 : between(3000, 9000), orders: i === 3 ? 0 : between(2, 7), phone: `+252 6${between(1, 9)} ${between(100, 999)} ${between(1000, 9999)}`, tier: 'bronze' as const, hue: between(0, 40), overdueDays: i === 2 ? 52 : 0, lastOrder: dayStr(i === 3 ? 400 : between(40, 120)) })),
].map((c, i) => {
  const bal = c.balance
  const aging: [number, number, number, number] = c.overdueDays > 45 ? [bal * 0.2, bal * 0.2, bal * 0.25, bal * 0.35] : c.overdueDays > 0 ? [bal * 0.45, bal * 0.35, bal * 0.2, 0] : [bal, 0, 0, 0]
  const stage: Stage = c.orders === 0 ? 'lead' : c.overdueDays > 40 ? 'at_risk' : i < 3 ? 'vip' : i > 13 ? 'dormant' : 'active'
  return {
    ...c, contact: CONTACTS[i % CONTACTS.length]!, stage, terms: c.creditLimit === 0 ? 'cash' : (['net30', 'net15', 'net45', 'net30'] as const)[i % 4]!,
    aging: aging.map(Math.round) as [number, number, number, number], score: Math.max(18, Math.min(98, 92 - i * 4 - Math.round(c.overdueDays / 3))),
    tags: [i < 4 ? 'Key account' : i % 3 === 0 ? 'Shoes only' : 'Mixed', c.city === 'Mogadishu' ? 'Local' : 'Upcountry', ...(c.overdueDays > 30 ? ['Debt watch'] : [])],
    nextFollowUp: i % 3 === 0 ? dayStr(-((i % 5) + 0)) : undefined,
    notes: [
      { date: dayStr(between(1, 6)), text: i % 2 ? 'Wuxuu rabaa Nike Air Force 1 cabbirka 42-44, 4 kartoon.' : 'Asked for new price list before Ramadan restock.', by: ME.name },
      { date: dayStr(between(10, 30)), text: i % 2 ? 'Payment promised on Thursday via Premier Bank.' : 'Booqasho dukaanka — wuxuu muujiyay danaynta abaya-yada.', by: ME.name },
    ],
  }
})
export const custById = (id: string) => crmCustomers.find((c) => c.id === id)

/* ───────── wholesale orders ───────── */
export interface OrderLine { productId: string; name: string; emoji: string; sku: string; cartonQty: number; qty: number; unit: number; tier: string; note?: string }
export type OrderStatus = 'draft' | 'pending_approval' | 'confirmed' | 'picking' | 'dispatched' | 'delivered' | 'cancelled'
export type PayStatus = 'paid' | 'partial' | 'unpaid'
export interface WOrder {
  id: string; date: string; customerId: string; customer: string; lines: OrderLine[]; subtotal: number; discount: number; delivery: number; total: number; paid: number
  method: PayMethod; payStatus: PayStatus; status: OrderStatus; branch: string; dueDate: string; commission: number; fromQuote?: string; deliveryAddr: string; notes?: string
}
export const COMMISSION_RATE = 0.025 // base 2.5%
export const commissionFor = (total: number) => +(total * COMMISSION_RATE).toFixed(2)

export const mkLine = (p: Product, qty: number): OrderLine => ({ productId: p.id, name: p.name, emoji: p.emoji, sku: p.sku, cartonQty: p.cartonQty, qty, unit: unitPrice(p, qty), tier: tierFor(p, qty).key })
const randLines = (n: number) => Array.from({ length: n }).map(() => { const p = pick(wsProducts); return mkLine(p, p.cartonQty * pick([1, 1, 2, 2, 3, 5])) })
const sumLines = (ls: OrderLine[]) => +ls.reduce((a, l) => a + l.qty * l.unit, 0).toFixed(2)

export const seedOrders: WOrder[] = Array.from({ length: 46 }).map((_, i) => {
  const c = crmCustomers[i % crmCustomers.length]!
  const lines = randLines(between(2, 4))
  const subtotal = sumLines(lines)
  const discount = i % 5 === 0 ? Math.round(subtotal * 0.03) : 0
  const delivery = c.city === 'Mogadishu' ? 0 : pick([25, 40, 60, 85])
  const total = +(subtotal - discount + delivery).toFixed(2)
  const daysAgo = Math.floor(i * 1.35)
  const status: OrderStatus = i === 0 ? 'pending_approval' : i === 1 ? 'confirmed' : i === 2 ? 'picking' : i < 6 ? 'dispatched' : i === 9 ? 'cancelled' : i === 7 ? 'draft' : 'delivered'
  const method: PayMethod = c.creditLimit === 0 ? pick(['cash', 'evc', 'bank'] as const) : pick(['credit', 'bank', 'bank', 'evc', 'zaad', 'cash'] as const)
  const paid = status === 'cancelled' ? 0 : method === 'credit' ? (i % 3 === 0 ? Math.round(total * 0.3) : 0) : i % 7 === 3 ? Math.round(total * 0.5) : total
  return {
    id: `WO-26${pad(1460 - i, 4)}`, date: dayStr(daysAgo), customerId: c.id, customer: c.name, lines, subtotal, discount, delivery, total, paid, method,
    payStatus: paid >= total ? 'paid' : paid > 0 ? 'partial' : 'unpaid', status, branch: i % 4 === 0 ? 'wh' : 'hq', dueDate: dayStr(daysAgo - 30), commission: status === 'cancelled' ? 0 : commissionFor(total),
    fromQuote: i % 4 === 1 ? `QT-26${pad(420 - i, 3)}` : undefined, deliveryAddr: `${c.name}, ${c.city}`,
  }
})

/* ───────── quotations (proforma) ───────── */
export type QStatus = 'draft' | 'sent' | 'viewed' | 'accepted' | 'converted' | 'expired' | 'rejected'
export interface SQuote { id: string; date: string; validUntil: string; customerId: string; customer: string; lines: OrderLine[]; subtotal: number; discount: number; delivery: number; total: number; status: QStatus; version: number; sentVia?: 'whatsapp' | 'pdf' | 'email'; views: number; orderId?: string; notes?: string }
export const seedQuotes: SQuote[] = Array.from({ length: 22 }).map((_, i) => {
  const c = crmCustomers[(i * 5) % crmCustomers.length]!
  const lines = randLines(between(2, 5))
  const subtotal = sumLines(lines)
  const discount = i % 4 === 0 ? Math.round(subtotal * 0.02) : 0
  const delivery = c.city === 'Mogadishu' ? 0 : 40
  const status: QStatus = (['sent', 'viewed', 'accepted', 'draft', 'converted', 'viewed', 'sent', 'converted', 'expired', 'converted', 'rejected'] as const)[i % 11]!
  const days = Math.floor(i * 1.6)
  return {
    id: `QT-26${pad(420 - i, 3)}`, date: dayStr(days), validUntil: dayStr(['converted', 'expired', 'rejected'].includes(status) ? days - 14 : Math.min(days, 9) - 14), customerId: c.id, customer: c.name, lines, subtotal, discount, delivery,
    total: +(subtotal - discount + delivery).toFixed(2), status, version: i % 6 === 2 ? 2 : 1, sentVia: status === 'draft' ? undefined : i % 3 ? 'whatsapp' : 'pdf', views: status === 'viewed' || status === 'accepted' ? between(1, 6) : status === 'sent' ? 0 : between(0, 3),
    orderId: status === 'converted' ? `WO-26${pad(1460 - i * 2, 4)}` : undefined,
  }
})

/* ───────── pipeline deals (kanban) ───────── */
export type DealStage = 'prospect' | 'contacted' | 'quoted' | 'negotiation' | 'won' | 'lost'
export interface Deal { id: string; title: string; customerId: string; customer: string; value: number; stage: DealStage; prob: number; close: string; hue: number; items: string; hot?: boolean }
const DEAL_TITLES = ['Ramadan restock — abayas', 'School season kids shoes', 'Eid sneakers bulk', 'New branch opening kit', 'Leather formal range', 'Sandals for coastal stores', 'Watch & accessories counter', 'Sportswear corner', 'Wedding season heels', 'Winter boots Hargeisa', 'Hotel staff uniforms shoes', 'Kids hoodies & runners']
export const seedDeals: Deal[] = DEAL_TITLES.map((t, i) => {
  const c = crmCustomers[(i * 3) % crmCustomers.length]!
  const stage = (['prospect', 'contacted', 'quoted', 'negotiation', 'won', 'quoted', 'contacted', 'negotiation', 'prospect', 'won', 'lost', 'quoted'] as const)[i]!
  return { id: `DL-${pad(301 + i, 3)}`, title: t, customerId: c.id, customer: c.name, value: between(1800, 16000), stage, prob: { prospect: 10, contacted: 25, quoted: 50, negotiation: 75, won: 100, lost: 0 }[stage], close: dayStr(-between(2, 40)), hue: c.hue, items: `${between(4, 30)} ${['cartons', 'kartoon'][i % 2]}`, hot: i % 4 === 3 }
})
export const DEAL_STAGES: { key: DealStage; so: string; en: string; color: string }[] = [
  { key: 'prospect', so: 'Fursad', en: 'Prospect', color: '#9C7F77' },
  { key: 'contacted', so: 'La xiriiray', en: 'Contacted', color: '#5B9BFF' },
  { key: 'quoted', so: 'Qiimo la siiyay', en: 'Quoted', color: '#A98BFF' },
  { key: 'negotiation', so: 'Gorgortan', en: 'Negotiation', color: '#FFB547' },
  { key: 'won', so: 'La guuleystay', en: 'Won', color: '#22D39A' },
  { key: 'lost', so: 'Lumay', en: 'Lost', color: '#FF4D6A' },
]

/* ───────── follow-ups / tasks ───────── */
export interface FollowUp { id: string; customerId: string; customer: string; kind: 'call' | 'visit' | 'whatsapp' | 'collect'; so: string; en: string; due: string; time: string; done: boolean; amount?: number }
export const seedFollowUps: FollowUp[] = [
  { id: 'F1', customerId: crmCustomers[0]!.id, customer: crmCustomers[0]!.name, kind: 'collect', so: 'Ururi deynta $2,400 — ballan Khamiis', en: 'Collect $2,400 balance — promised Thursday', due: TODAY, time: '10:00', done: false, amount: 2400 },
  { id: 'F2', customerId: crmCustomers[4]!.id, customer: crmCustomers[4]!.name, kind: 'visit', so: 'Booqo dukaanka — tus samples-ka Eid', en: 'Store visit — show Eid samples', due: TODAY, time: '12:30', done: false },
  { id: 'F3', customerId: crmCustomers[2]!.id, customer: crmCustomers[2]!.name, kind: 'whatsapp', so: 'U dir QT-26418 v2 (qiimaha cusub)', en: 'Send QT-26418 v2 (revised prices)', due: TODAY, time: '14:00', done: true },
  { id: 'F4', customerId: crmCustomers[7]!.id, customer: crmCustomers[7]!.name, kind: 'call', so: 'Wac — xaqiiji dalabka kartoonnada', en: 'Call — confirm carton order', due: TODAY, time: '16:00', done: false },
  { id: 'F5', customerId: crmCustomers[11]!.id, customer: crmCustomers[11]!.name, kind: 'call', so: 'La soco quotation-ka la eegay 3 jeer', en: 'Follow up quote viewed 3×', due: dayStr(-1), time: '09:30', done: false },
  { id: 'F6', customerId: crmCustomers[14]!.id, customer: crmCustomers[14]!.name, kind: 'collect', so: 'Xasuusin deyn 52 maalmood', en: 'Debt reminder — 52 days overdue', due: dayStr(-1), time: '11:00', done: false, amount: 1450 },
]

/* ───────── performance & commission ───────── */
export const MONTHS_SO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
export const myMonthly = MONTHS_SO.map((m, i) => {
  const target = 64000 + i * 2000
  const sales = Math.round(target * (0.78 + r() * 0.42) * (i === 11 ? 0.82 : 1))
  return { m, sales, target, commission: Math.round(sales * COMMISSION_RATE + (sales > target ? (sales - target) * 0.02 : 0)), orders: between(18, 34), quotes: between(12, 28) }
})
export const myDaily = Array.from({ length: 30 }).map((_, i) => ({ d: dayStr(29 - i).slice(5), sales: Math.round((i % 7 === 6 ? 300 : 1100) + r() * 2600), quotes: between(0, 4) }))
export interface Rep { id: string; name: string; hue: number; sales: number; target: number; deals: number; conv: number; me?: boolean; branch: string }
export const team: Rep[] = [
  { id: 'E-112', name: ME.name, hue: ME.hue, sales: 73854, target: ME.monthTarget, deals: 23, conv: 46, me: true, branch: 'Hodan HQ' },
  { id: 'E-118', name: 'Ilhaan Yuusuf', hue: 340, sales: 85348, target: 87400, deals: 26, conv: 52, branch: 'Bakaara' },
  { id: 'E-121', name: 'Khadar Ducaale', hue: 200, sales: 63840, target: 79800, deals: 19, conv: 38, branch: 'Hargeisa' },
  { id: 'E-125', name: 'Nasra Shire', hue: 280, sales: 55879, target: 72200, deals: 15, conv: 41, branch: 'Garowe' },
  { id: 'E-129', name: 'Bashiir Aadan', hue: 120, sales: 41325, target: 64600, deals: 12, conv: 29, branch: 'Bakaara' },
]
export const COMMISSION_PLAN = [
  { so: 'Saldhig: 2.5% iib kasta oo la bixiyay', en: 'Base: 2.5% on every paid sale', rate: '2.5%' },
  { so: 'Bonus: +2% wixii ka badan hadafka bisha', en: 'Accelerator: +2% above monthly target', rate: '+2%' },
  { so: 'Macmiil cusub: $50 dalab kasta oo ugu horreeya > $1,000', en: 'New logo: $50 per first order > $1,000', rate: '$50' },
  { so: 'Ururin deyn 60+ maalmood: 1% qaddarka la soo celiyay', en: 'Collected 60+ day debt: 1% of recovered', rate: '1%' },
]
export const payouts = [
  { id: 'CP-2611', period: 'Nov 2026', base: 1062, bonus: 186, newLogo: 100, collection: 24, total: 1372, status: 'paid' as const, paidOn: '2026-12-05' },
  { id: 'CP-2610', period: 'Oct 2026', base: 1004, bonus: 72, newLogo: 50, collection: 0, total: 1126, status: 'paid' as const, paidOn: '2026-11-05' },
  { id: 'CP-2609', period: 'Sep 2026', base: 921, bonus: 0, newLogo: 150, collection: 41, total: 1112, status: 'paid' as const, paidOn: '2026-10-05' },
  { id: 'CP-2608', period: 'Aug 2026', base: 1118, bonus: 244, newLogo: 50, collection: 12, total: 1424, status: 'paid' as const, paidOn: '2026-09-05' },
]

/* ───────── WhatsApp outreach ───────── */
export type WaTemplateKey = 'quotation' | 'new_prices' | 'debt' | 'new_arrivals' | 'thanks' | 'eid'
export const WA_TPL: { key: WaTemplateKey; so: string; en: string; icon: string; bodySo: string; bodyEn: string }[] = [
  { key: 'quotation', so: 'Qiimo-sheeg (Proforma)', en: 'Quotation (Proforma)', icon: '📄', bodySo: 'Asc {name} 👋\nWaa kan qiimo-sheeggaagii {ref} oo dhan {amount}. Wuxuu ansax yahay ilaa {date}.\nKu jawaab HAA si aan dalabka u xaqiijino. — {rep}, Hodan Fashion', bodyEn: 'Hi {name} 👋\nHere is your quotation {ref} totalling {amount}, valid until {date}.\nReply YES to confirm the order. — {rep}, Hodan Fashion' },
  { key: 'new_prices', so: 'Liiska qiimaha cusub', en: 'New price list', icon: '🏷️', bodySo: 'Asc {name}! Qiimayaal jumlo cusub ayaa la cusbooneysiiyay 🔥 Kartoon 5+ = 8% dhimis, 10+ = 12%. Eeg liiska lifaaqan.', bodyEn: 'Hi {name}! Our wholesale prices are updated 🔥 5+ cartons = 8% off, 10+ = 12%. See the attached list.' },
  { key: 'debt', so: 'Xasuusin deyn', en: 'Debt reminder', icon: '⏰', bodySo: 'Asc {name}, xasuusin edeb leh: haraaga akoonkaagu waa {amount}. Fadlan ku bixi EVC/Zaad ama Bank. Mahadsanid 🙏', bodyEn: 'Hi {name}, a friendly reminder: your outstanding balance is {amount}. Please pay via EVC/Zaad or bank. Thank you 🙏' },
  { key: 'new_arrivals', so: 'Alaab cusub ayaa timid', en: 'New arrivals', icon: '📦', bodySo: '{name}, alaab cusub ayaa bakhaarka soo gaadhay: Nike AF1, Adidas Gazelle, Abaya Premium ✨ Kartoon ka dalbo hadda inta ay jiraan.', bodyEn: '{name}, new stock just landed: Nike AF1, Adidas Gazelle, Premium Abayas ✨ Order cartons now while stock lasts.' },
  { key: 'thanks', so: 'Mahadnaq dalab', en: 'Order thank-you', icon: '💚', bodySo: 'Mahadsanid {name}! Dalabkaaga {ref} waa la xaqiijiyay, waxaana la keenayaa {date}. 🚚', bodyEn: 'Thank you {name}! Your order {ref} is confirmed and will be delivered {date}. 🚚' },
  { key: 'eid', so: 'Ololaha Ciidda', en: 'Eid campaign', icon: '🌙', bodySo: 'Ciid Mubaarak {name} 🌙 Dalabyada Ciidda hadda dalbo — 10 kartoon+ waxaad helaysaa gaadiid bilaash ah!', bodyEn: 'Eid Mubarak {name} 🌙 Book your Eid stock now — 10+ cartons get free delivery!' },
]
export interface WaLog { id: string; to: string; customerId: string; phone: string; tpl: WaTemplateKey; text: string; status: 'queued' | 'sent' | 'delivered' | 'read' | 'replied' | 'failed'; time: string; date: string; campaign?: string; attachment?: string }
export const seedWa: WaLog[] = Array.from({ length: 28 }).map((_, i) => {
  const c = crmCustomers[(i * 7) % crmCustomers.length]!
  const tpl = (['quotation', 'debt', 'new_prices', 'thanks', 'new_arrivals', 'quotation', 'debt'] as const)[i % 7]!
  return { id: `WA-${pad(9820 - i)}`, to: c.name, customerId: c.id, phone: c.phone, tpl, text: WA_TPL.find((t) => t.key === tpl)!.bodyEn.replace('{name}', c.contact.split(' ')[0]!).replace('{amount}', `$${c.balance || 1840}`).replace('{ref}', `QT-26${400 - i}`).replace('{date}', 'Dec 28').replace('{rep}', 'Mahad'), status: (['read', 'delivered', 'replied', 'read', 'sent', 'failed', 'read', 'delivered'] as const)[i % 8]!, time: `${pad(between(8, 19), 2)}:${pad(between(0, 59), 2)}`, date: dayStr(Math.floor(i / 3)), campaign: i % 5 === 2 ? 'Dec price update' : undefined, attachment: tpl === 'quotation' ? `QT-26${400 - i}.pdf` : tpl === 'new_prices' ? 'PriceList-Dec26.pdf' : undefined }
})
export interface Campaign { id: string; name: string; tpl: WaTemplateKey; audience: number; sent: number; delivered: number; read: number; replied: number; date: string; status: 'scheduled' | 'running' | 'done' }
export const seedCampaigns: Campaign[] = [
  { id: 'CMP-14', name: 'Dec price update', tpl: 'new_prices', audience: 16, sent: 16, delivered: 15, read: 13, replied: 6, date: dayStr(3), status: 'done' },
  { id: 'CMP-13', name: 'Overdue sweep (30+)', tpl: 'debt', audience: 5, sent: 5, delivered: 5, read: 4, replied: 3, date: dayStr(8), status: 'done' },
  { id: 'CMP-12', name: 'New arrivals — Nike & Adidas', tpl: 'new_arrivals', audience: 14, sent: 14, delivered: 13, read: 11, replied: 4, date: dayStr(15), status: 'done' },
  { id: 'CMP-15', name: 'Ciid ul-Fitri 2027 pre-booking', tpl: 'eid', audience: 18, sent: 0, delivered: 0, read: 0, replied: 0, date: dayStr(-6), status: 'scheduled' },
]

export const STAGE_META: Record<Stage, { so: string; en: string; tone: 'brand' | 'success' | 'warning' | 'danger' | 'info' | 'violet' | 'neutral' }> = {
  lead: { so: 'Lead cusub', en: 'New lead', tone: 'info' },
  active: { so: 'Firfircoon', en: 'Active', tone: 'success' },
  vip: { so: 'VIP', en: 'VIP', tone: 'brand' },
  at_risk: { so: 'Khatar', en: 'At risk', tone: 'danger' },
  dormant: { so: 'Hurda', en: 'Dormant', tone: 'neutral' },
}
