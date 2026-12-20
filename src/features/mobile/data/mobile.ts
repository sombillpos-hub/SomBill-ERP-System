import { seeded } from '@mobile/lib/utils'

const r = seeded(2026)

export const BUSINESS = { name: 'Hodan Fashion & Footwear', short: 'Hodan Fashion', city: 'Muqdisho', rate: 25700 }
export const OWNER = { name: 'Hodan Abdi Farah', role: 'Mulkiilaha · Owner', phone: '+252 61 555 0142', email: 'hodan@hodanfashion.so', hue: 18, pin: '2026' }

export type BranchId = 'hq' | 'bakaara' | 'hargeisa' | 'garowe'
export interface Branch {
  id: BranchId; name: string; city: string; manager: string; phone: string; hue: number; color: string
  today: number; yesterday: number; target: number; tx: number; profit: number; onShift: string[]; open: boolean; drawer: number; variance: number
  week: number; month: number; monthTarget: number
}
export const branches: Branch[] = [
  { id: 'hq', name: 'Hodan HQ', city: 'Muqdisho · Hodan', manager: 'Hodan Abdi', phone: '+252615550142', hue: 8, color: '#FC8321', today: 4820, yesterday: 4310, target: 5200, tx: 63, profit: 1590, onShift: ['Ayaan Xasan', 'Bashiir Cali', 'Ismaaciil Jaamac'], open: true, drawer: 1840, variance: 0, week: 30480, month: 98200, monthTarget: 120000 },
  { id: 'bakaara', name: 'Bakaara Market', city: 'Muqdisho · Bakaara', manager: 'Abdiqani Nur', phone: '+252615557781', hue: 24, color: '#E94312', today: 4110, yesterday: 4390, target: 4000, tx: 51, profit: 1312, onShift: ['Sahra Nuur', 'Hibo Yuusuf'], open: true, drawer: 1215, variance: -12, week: 27110, month: 86400, monthTarget: 92000 },
  { id: 'hargeisa', name: 'Hargeisa Center', city: 'Hargeysa · Waheen', manager: 'Khadar Muse', phone: '+252634441290', hue: 350, color: '#BC0007', today: 2640, yesterday: 2280, target: 3200, tx: 37, profit: 842, onShift: ['Khadar Muse', 'Ruqiya Cismaan'], open: true, drawer: 760, variance: 0, week: 17920, month: 61800, monthTarget: 74000 },
  { id: 'garowe', name: 'Garowe Mall', city: 'Garoowe · Bartamaha', manager: 'Faadumo Jaamac', phone: '+252907773104', hue: 36, color: '#FFB547', today: 1690, yesterday: 1810, target: 2000, tx: 22, profit: 503, onShift: ['Faadumo Jaamac'], open: true, drawer: 540, variance: 4, week: 11040, month: 38200, monthTarget: 46000 },
]
export const branchById = (id: string) => branches.find((b) => b.id === id)

/* hourly pulse 8:00 → 21:00 (store hours). `now` index = 11 (19:00) */
export const HOURS = Array.from({ length: 14 }).map((_, i) => `${8 + i}:00`)
export const NOW_IDX = 10
export const hourly = HOURS.map((h, i) => {
  const shape = i < 2 ? 0.35 : i < 5 ? 0.9 : i < 7 ? 0.6 : i < 11 ? 1.15 : 0.7
  const v = Math.round(1080 * shape * (0.75 + r() * 0.5))
  const y = Math.round(980 * shape * (0.7 + r() * 0.5))
  return { h, today: i <= NOW_IDX ? v : null, yesterday: y }
})

export const last30 = Array.from({ length: 30 }).map((_, i) => {
  const d = new Date(2026, 10, 21 + i)
  const fri = d.getDay() === 5
  const v = Math.round((fri ? 6200 : 11800) * (0.82 + r() * 0.4) * (1 + i / 120))
  return { d: `${d.getDate()}/${d.getMonth() + 1}`, v, p: Math.round(v * (0.3 + r() * 0.05)) }
})

export const payMix = [
  { k: 'evc', label: 'EVC Plus', v: 46, color: '#E94312' },
  { k: 'cash', label: 'Cash', so: 'Lacag caddaan', v: 24, color: '#22D39A' },
  { k: 'zaad', label: 'Zaad', v: 13, color: '#5B9BFF' },
  { k: 'edahab', label: 'eDahab', v: 8, color: '#FFB547' },
  { k: 'bank', label: 'Bank', v: 5, color: '#A98BFF' },
  { k: 'credit', label: 'Credit', so: 'Dayn', v: 4, color: '#FF4D6A' },
]

export const topProducts = [
  { name: 'Air Force 1 Low', emoji: '👟', units: 38, rev: 3420, delta: 18 },
  { name: 'Silk Abaya Premium', emoji: '🧕', units: 24, rev: 2160, delta: 9 },
  { name: 'Stan Smith Classic', emoji: '👟', units: 21, rev: 1764, delta: -4 },
  { name: 'Chelsea Boot', emoji: '👞', units: 14, rev: 1036, delta: 12 },
  { name: 'Leather Handbag Tote', emoji: '👜', units: 11, rev: 990, delta: 3 },
]

/* ───────── live sales feed ───────── */
export interface LiveSale { id: string; branch: BranchId; customer: string; items: number; total: number; method: string; at: string; cashier: string }
const CUSTOMERS = ['Maxamed Cali', 'Faadumo Xasan', 'Walk-in', 'Xamar Fashion Center', 'Cabdiraxmaan Yuusuf', 'Ifrah Maxamuud', 'Walk-in', 'Bosaso Port Traders', 'Nimco Axmed', 'Walk-in', 'Sacdiyo Cumar', 'Liibaan Faarax']
const METHODS = ['EVC Plus', 'EVC Plus', 'Cash', 'Zaad', 'eDahab', 'EVC Plus', 'Cash', 'Sahal']
export function makeSale(i: number, at = 'hadda'): LiveSale {
  const rr = seeded(900 + i)
  const b = branches[Math.floor(rr() * 4)]!
  const items = 1 + Math.floor(rr() * 4)
  const big = rr() > 0.9
  return {
    id: `INV-${264820 + i}`, branch: b.id, customer: CUSTOMERS[Math.floor(rr() * CUSTOMERS.length)]!, items: big ? items * 12 : items,
    total: Math.round((big ? 900 + rr() * 1400 : 24 + rr() * 160) * 100) / 100, method: METHODS[Math.floor(rr() * METHODS.length)]!, at, cashier: b.onShift[Math.floor(rr() * b.onShift.length)]!,
  }
}
export const seedFeed: LiveSale[] = Array.from({ length: 6 }).map((_, i) => makeSale(i, `${(i + 1) * 3} daq`))

/* ───────── approvals ───────── */
export type ApprovalKind = 'discount' | 'return' | 'expense' | 'po' | 'credit' | 'transfer' | 'price' | 'void'
export interface Approval { id: string; kind: ApprovalKind; title: string; titleEn: string; detail: string; amount: number; by: string; role: string; branch: BranchId | 'wh'; time: string; urgent: boolean; note?: string; lines?: [string, string][] }
export const approvals: Approval[] = [
  { id: 'AP-1042', kind: 'discount', title: 'Qiimo-dhimis 18% · iib jumlad', titleEn: '18% discount · wholesale order', detail: 'Barwaaqo Shoes Wholesale · 6 kartoon Stan Smith', amount: 1240, by: 'Ismaaciil Jaamac', role: 'Iibiye', branch: 'hq', time: '4 daq', urgent: true, note: 'Macmiil joogto ah, wuxuu bixinayaa cash maanta.', lines: [['Qiimaha caadiga', '$6,890'], ['Dhimista 18%', '−$1,240'], ['Wadarta cusub', '$5,650'], ['Faa’iidada kadib', '21.4%']] },
  { id: 'AP-1041', kind: 'return', title: 'Celin · Air Max 270 (Madow / 42)', titleEn: 'Return · Air Max 270 (Black / 42)', detail: 'INV-264817 · cabbir khaldan, sanduuqii wuu la socdaa', amount: 89, by: 'Ayaan Xasan', role: 'Khasaanaji', branch: 'hq', time: '9 daq', urgent: false, lines: [['Rasiidka', 'INV-264817'], ['Taariikhda iibka', '18 Dis'], ['Lacag celin', 'EVC Plus']] },
  { id: 'AP-1040', kind: 'po', title: 'Dalab iib · Guangzhou Footwear', titleEn: 'Purchase order · Guangzhou Footwear', detail: 'PO-7781 · 420 lammaane · 14 nooc', amount: 12600, by: 'Yusuf Daahir', role: 'Maamulaha Bakhaarka', branch: 'wh', time: '26 daq', urgent: true, lines: [['Alaabta', '420 lammaane'], ['Qiimaha FOB', '$11,340'], ['Gaadiid + canshuur', '$1,260'], ['Imaanshaha', '~ 3 Jan']] },
  { id: 'AP-1039', kind: 'credit', title: 'Kordhi xadka daynta → $20,000', titleEn: 'Raise credit limit → $20,000', detail: 'Bosaso Port Traders · haraaga hadda $14,820', amount: 20000, by: 'Hibo Yuusuf', role: 'Iibiye', branch: 'bakaara', time: '41 daq', urgent: false, lines: [['Xadka hadda', '$15,000'], ['Haraaga', '$14,820'], ['Bixin celcelis', '11 maalmood'], ['Taariikh', '3 sano']] },
  { id: 'AP-1038', kind: 'expense', title: 'Kharash · dayactirka matoorka', titleEn: 'Expense · generator repair', detail: 'EXP-311 · Garowe Mall · rasiid ayaa ku lifaaqan', amount: 260, by: 'Faadumo Jaamac', role: 'Maamulaha Laanta', branch: 'garowe', time: '1 saac', urgent: false },
  { id: 'AP-1037', kind: 'transfer', title: 'U wareeji 48 lammaane → Hargeysa', titleEn: 'Transfer 48 pairs → Hargeisa', detail: 'TR-26095 · Bakhaarka Dhexe → Hargeisa Center', amount: 3420, by: 'Ruqiya Cismaan', role: 'Kaydiye', branch: 'hargeisa', time: '2 saac', urgent: false },
  { id: 'AP-1036', kind: 'void', title: 'Tirtir iib · INV-264790', titleEn: 'Void sale · INV-264790', detail: 'Laba jeer ayaa la gaaray EVC — khalad khasaanaji', amount: 146, by: 'Sahra Nuur', role: 'Khasaanaji', branch: 'bakaara', time: '3 saac', urgent: false },
  { id: 'AP-1035', kind: 'price', title: 'Beddel qiimaha · Chelsea Boot', titleEn: 'Price change · Chelsea Boot', detail: '$74 → $79 dhammaan laamaha', amount: 79, by: 'Yusuf Daahir', role: 'Maamulaha Bakhaarka', branch: 'wh', time: '5 saac', urgent: false },
]
export const KIND_META: Record<ApprovalKind, { so: string; en: string; tone: string; color: string }> = {
  discount: { so: 'Dhimis', en: 'Discount', tone: '', color: '#FC8321' },
  return: { so: 'Celin', en: 'Return', tone: 'c-violet', color: '#A98BFF' },
  expense: { so: 'Kharash', en: 'Expense', tone: 'c-warning', color: '#FFB547' },
  po: { so: 'Dalab iib', en: 'Purchase order', tone: 'c-info', color: '#5B9BFF' },
  credit: { so: 'Dayn', en: 'Credit', tone: 'c-danger', color: '#FF4D6A' },
  transfer: { so: 'Wareejin', en: 'Transfer', tone: 'c-success', color: '#22D39A' },
  price: { so: 'Qiimo', en: 'Price', tone: '', color: '#E94312' },
  void: { so: 'Tirtir', en: 'Void', tone: 'c-danger', color: '#FF4D6A' },
}

/* ───────── alerts ───────── */
export type Severity = 'critical' | 'warning' | 'info'
export type AlertKind = 'stock' | 'cash' | 'refund' | 'debt' | 'shift' | 'system' | 'target'
export interface Alert { id: string; sev: Severity; kind: AlertKind; title: string; titleEn: string; body: string; bodyEn: string; branch?: BranchId | 'wh'; time: string; action: string; actionEn: string; to?: string }
export const alerts: Alert[] = [
  { id: 'AL-1', sev: 'critical', kind: 'cash', title: 'Farqi khasnad · Bakaara', titleEn: 'Cash variance · Bakaara', body: 'Shift-ka Sahra Nuur wuxuu ka maqan yahay $12.00 — tirinta 2aad waa loo baahan yahay.', bodyEn: 'Sahra Nuur’s shift is short $12.00 — a recount is needed.', branch: 'bakaara', time: '7 daq', action: 'Wac maamulaha', actionEn: 'Call manager' },
  { id: 'AL-2', sev: 'critical', kind: 'stock', title: 'Wuu dhammaaday · Air Force 1 (42, 43)', titleEn: 'Out of stock · Air Force 1 (42, 43)', body: 'Cabbirada ugu iibka badan ayaa ka dhammaaday Hodan HQ iyo Bakaara.', bodyEn: 'Best-selling sizes are out at Hodan HQ and Bakaara.', branch: 'hq', time: '18 daq', action: 'Wareeji bakhaarka', actionEn: 'Transfer from WH', to: '/mobile/stock' },
  { id: 'AL-3', sev: 'warning', kind: 'refund', title: 'Celin badan · Hodan HQ', titleEn: 'Unusual refunds · Hodan HQ', body: '3 celin ah 40 daqiiqo gudahood ($241). Caadi ahaan waa 1 maalintii.', bodyEn: '3 refunds within 40 minutes ($241). Normal is 1/day.', branch: 'hq', time: '32 daq', action: 'Eeg celinta', actionEn: 'Review refunds', to: '/mobile/approvals' },
  { id: 'AL-4', sev: 'warning', kind: 'target', title: 'Hargeysa way ka hooseysaa bartilmaameedka', titleEn: 'Hargeisa behind target', body: '82% bartilmaameedka maanta, 2 saac oo keliya ayaa hadhay.', bodyEn: '82% of today’s target with 2 hours left.', branch: 'hargeisa', time: '45 daq', action: 'Eeg laanta', actionEn: 'Open branch', to: '/mobile/branches' },
  { id: 'AL-5', sev: 'warning', kind: 'debt', title: 'Dayn dib u dhacday · Xamar Fashion', titleEn: 'Overdue debt · Xamar Fashion', body: '$4,320 waxay dhaaftay 45 maalmood. Xusuusin WhatsApp ah ma diraa?', bodyEn: '$4,320 is 45 days overdue. Send a WhatsApp reminder?', time: '1 saac', action: 'Dir xusuusin', actionEn: 'Send reminder' },
  { id: 'AL-6', sev: 'warning', kind: 'stock', title: '12 alaab oo yaraaday', titleEn: '12 items below reorder level', body: 'Silk Abaya M, Kids Sandal 28, Running Socks L iyo 9 kale.', bodyEn: 'Silk Abaya M, Kids Sandal 28, Running Socks L and 9 more.', branch: 'wh', time: '2 saac', action: 'Samee PO', actionEn: 'Create PO', to: '/mobile/stock' },
  { id: 'AL-7', sev: 'info', kind: 'shift', title: 'Shift-ka Garowe waa la furay', titleEn: 'Garowe shift opened', body: 'Faadumo Jaamac ayaa furtay shift-ka · khasnadda bilowga $200.', bodyEn: 'Faadumo Jaamac opened the shift · float $200.', branch: 'garowe', time: '3 saac', action: 'Eeg', actionEn: 'View' },
  { id: 'AL-8', sev: 'info', kind: 'system', title: 'Kayd-celin (backup) waa dhammaaday', titleEn: 'Nightly backup complete', body: 'Dhammaan 4-ta laamood waxay la jaan-qaadeen SomBill Cloud.', bodyEn: 'All 4 branches synced to SomBill Cloud.', time: '6 saac', action: 'Hagaag', actionEn: 'OK' },
]

/* ───────── stock ───────── */
export interface StockItem { id: string; name: string; emoji: string; brand: string; price: number; sizes: { s: string; q: Record<BranchId | 'wh', number> }[]; reorder: number; daysCover: number; lastSold: number; value: number }
const STOCK_RAW: [string, string, string, number, string[], number][] = [
  ['Air Force 1 Low', '👟', 'Nike', 90, ['40', '41', '42', '43', '44'], 1],
  ['Silk Abaya Premium', '🧕', 'Hodan Originals', 90, ['S', 'M', 'L', 'XL'], 3],
  ['Stan Smith Classic', '👟', 'Adidas', 84, ['39', '40', '41', '42', '43'], 6],
  ['Kids Sandal Velcro', '🩴', 'Xtep', 18, ['26', '27', '28', '29', '30'], 2],
  ['Chelsea Boot', '👞', 'Clarks', 74, ['40', '41', '42', '43', '44'], 9],
  ['Running Socks 3-Pack', '🧦', 'Nike', 12, ['M', 'L'], 4],
  ['Leather Handbag Tote', '👜', 'Hodan Originals', 90, ['One'], 14],
  ['Wedge Espadrille', '👡', 'Bata', 38, ['36', '37', '38', '39', '40'], 48],
  ['Track Jacket Retro', '🧥', 'Adidas', 55, ['S', 'M', 'L', 'XL'], 61],
  ['Men Kameez Linen', '👔', 'Hodan Originals', 42, ['M', 'L', 'XL'], 22],
]
export const stockItems: StockItem[] = STOCK_RAW.map(([name, emoji, brand, price, sizes, cover], i) => {
  const rr = seeded(50 + i)
  const sz = sizes.map((s, k) => {
    const hot = cover < 5 && (k === 2 || k === 3)
    const f = (m: number) => (hot ? Math.floor(rr() * 2) : Math.floor(rr() * m))
    return { s, q: { hq: f(9), bakaara: f(8), hargeisa: f(6), garowe: f(4), wh: hot ? Math.floor(rr() * 6) : 4 + Math.floor(rr() * 30) } }
  })
  const units = sz.reduce((a, x) => a + Object.values(x.q).reduce((p, q) => p + q, 0), 0)
  return { id: `P-${100 + i}`, name, emoji, brand, price, sizes: sz, reorder: 6, daysCover: cover, lastSold: cover > 40 ? 30 + Math.floor(rr() * 30) : Math.floor(rr() * 2), value: Math.round(units * price * 0.55) }
})
export const stockByBranch = [
  { id: 'wh', name: 'Bakhaarka Dhexe', nameEn: 'Central Warehouse', v: 212900, color: '#5B9BFF' },
  { id: 'hq', name: 'Hodan HQ', nameEn: 'Hodan HQ', v: 126400, color: '#FC8321' },
  { id: 'bakaara', name: 'Bakaara Market', nameEn: 'Bakaara Market', v: 98200, color: '#E94312' },
  { id: 'hargeisa', name: 'Hargeisa Center', nameEn: 'Hargeisa Center', v: 71300, color: '#BC0007' },
  { id: 'garowe', name: 'Garowe Mall', nameEn: 'Garowe Mall', v: 44800, color: '#FFB547' },
]

/* ───────── cash position ───────── */
export interface Wallet { id: string; name: string; sub: string; v: number; grad: string; logo: string; delta: number; kind: 'mobile' | 'bank' | 'cash' }
export const wallets: Wallet[] = [
  { id: 'evc', name: 'EVC Plus', sub: 'Hormuud · *712*0615550142', v: 18420, grad: 'linear-gradient(135deg,#FC8321,#E94312 45%,#8a0005)', logo: 'EVC', delta: 3420, kind: 'mobile' },
  { id: 'premier', name: 'Premier Bank', sub: 'Current · ••• 4471', v: 42150, grad: 'linear-gradient(135deg,#3a3a5c,#1c1b34 55%,#0b0a1c)', logo: 'PB', delta: -8200, kind: 'bank' },
  { id: 'zaad', name: 'Zaad', sub: 'Telesom · 063 444 1290', v: 6240, grad: 'linear-gradient(135deg,#8DB8FF,#3D7BEA 50%,#1b3c8f)', logo: 'Z', delta: 980, kind: 'mobile' },
  { id: 'salaam', name: 'Salaam Bank', sub: 'Murabaha · ••• 0915', v: 15800, grad: 'linear-gradient(135deg,#4BF0B8,#15B37E 50%,#07553b)', logo: 'SB', delta: 0, kind: 'bank' },
  { id: 'edahab', name: 'eDahab', sub: 'Somtel · 062 555 0142', v: 2970, grad: 'linear-gradient(135deg,#FFD98A,#F5A524 50%,#8a5502)', logo: 'eD', delta: 410, kind: 'mobile' },
  { id: 'cash', name: 'Khasnadaha (4)', sub: 'Lacag caddaan · dhammaan laamaha', v: 4355, grad: 'linear-gradient(135deg,#2a1a14,#160b0a 60%,#080404)', logo: '$', delta: 1290, kind: 'cash' },
]
export const cashFlowToday = [
  { k: 'Bilow', en: 'Opening', v: 84300, type: 'base' as const },
  { k: 'Iib', en: 'Sales', v: 13260, type: 'in' as const },
  { k: 'Dayn la qaaday', en: 'Debt collected', v: 2500, type: 'in' as const },
  { k: 'Kharash', en: 'Expenses', v: -640, type: 'out' as const },
  { k: 'Alaab-qeybiye', en: 'Suppliers', v: -8200, type: 'out' as const },
  { k: 'Celin', en: 'Refunds', v: -285, type: 'out' as const },
  { k: 'Hadda', en: 'Now', v: 89935, type: 'total' as const },
]
export const payables = [
  { who: 'Guangzhou Footwear Co.', v: 8200, due: '3 maalmood', dueEn: 'in 3 days', hot: true },
  { who: 'Dubai Textile Hub', v: 5450, due: '9 maalmood', dueEn: 'in 9 days', hot: false },
  { who: 'Mushaharka (Dis)', v: 14800, due: '28 Dis', dueEn: 'Dec 28', hot: false },
]
export const receivables = [
  { who: 'Bosaso Port Traders', v: 14820, due: '11 maalmood', dueEn: '11 days', hot: false },
  { who: 'Xamar Fashion Center', v: 4320, due: '45 maalmood', dueEn: '45 days', hot: true },
  { who: 'Barwaaqo Shoes', v: 2760, due: '6 maalmood', dueEn: '6 days', hot: false },
]

/* ───────── notifications ───────── */
export type NotifKind = 'sale' | 'stock' | 'payment' | 'approval' | 'system' | 'cash'
export interface Notif { id: string; kind: NotifKind; title: string; titleEn: string; body: string; bodyEn: string; time: string; day: 'today' | 'yesterday'; read: boolean; to?: string }
export const seedNotifs: Notif[] = [
  { id: 'n1', kind: 'approval', title: 'Ansixin ayaa sugaysa', titleEn: 'Approval waiting', body: 'Ismaaciil wuxuu codsaday dhimis 18% ($1,240).', bodyEn: 'Ismaaciil requested an 18% discount ($1,240).', time: '4 daq', day: 'today', read: false, to: '/mobile/approvals' },
  { id: 'n2', kind: 'cash', title: 'Farqi khasnad −$12', titleEn: 'Cash variance −$12', body: 'Bakaara Market · shift-ka Sahra Nuur.', bodyEn: 'Bakaara Market · Sahra Nuur’s shift.', time: '7 daq', day: 'today', read: false, to: '/mobile/alerts' },
  { id: 'n3', kind: 'sale', title: 'Iib weyn 🎉 $2,140', titleEn: 'Big sale 🎉 $2,140', body: 'Bosaso Port Traders · 12 kartoon · Bakaara.', bodyEn: 'Bosaso Port Traders · 12 cartons · Bakaara.', time: '21 daq', day: 'today', read: false },
  { id: 'n4', kind: 'stock', title: 'Air Force 1 wuu dhammaaday', titleEn: 'Air Force 1 sold out', body: 'Cabbirka 42 & 43 · Hodan HQ.', bodyEn: 'Sizes 42 & 43 · Hodan HQ.', time: '18 daq', day: 'today', read: true, to: '/mobile/stock' },
  { id: 'n5', kind: 'payment', title: 'Dayn la bixiyay', titleEn: 'Debt payment received', body: 'Xamar Fashion Center ayaa bixiyay $2,500 · EVC Plus.', bodyEn: 'Xamar Fashion Center paid $2,500 · EVC Plus.', time: '1 saac', day: 'today', read: true, to: '/mobile/cash' },
  { id: 'n6', kind: 'system', title: 'Warbixinta maalinlaha ah', titleEn: 'Daily summary', body: 'Shalay: $12,790 iib · $4,040 faa’iido · 4/4 laamood xirmay.', bodyEn: 'Yesterday: $12,790 sales · $4,040 profit · 4/4 branches closed.', time: '21:05', day: 'yesterday', read: true, to: '/mobile/reports' },
  { id: 'n7', kind: 'sale', title: 'Shift waa la xiray ✓', titleEn: 'Shift closed ✓', body: 'Bashiir Cali · farqi $0.00 · Hodan HQ.', bodyEn: 'Bashiir Cali · variance $0.00 · Hodan HQ.', time: '20:42', day: 'yesterday', read: true },
  { id: 'n8', kind: 'payment', title: 'Biil alaab-qeybiye', titleEn: 'Supplier bill due', body: 'Guangzhou Footwear — $8,200 waxay dhacaysaa 3 maalmood.', bodyEn: 'Guangzhou Footwear — $8,200 due in 3 days.', time: '17:10', day: 'yesterday', read: true, to: '/mobile/cash' },
]

export const pushPool = [
  { title: 'Iib weyn · Bakaara', titleEn: 'Big sale · Bakaara', body: 'Bosaso Port Traders · $2,140 · EVC Plus', bodyEn: 'Bosaso Port Traders · $2,140 · EVC Plus', to: '/mobile' },
  { title: 'Ansixin cusub', titleEn: 'New approval', body: 'Ismaaciil: dhimis 18% · $1,240', bodyEn: 'Ismaaciil: 18% discount · $1,240', to: '/mobile/approvals' },
]

export const sparkOf = (seed: number, n = 14, base = 50) => {
  const rr = seeded(seed)
  let v = base
  return Array.from({ length: n }).map((_, i) => ({ i, v: (v = Math.max(5, v + (rr() - 0.4) * base * 0.25)) }))
}
