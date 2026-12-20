import { seeded } from '@accountant/lib/utils'

const r = seeded(20261218)
const pick = <T,>(arr: readonly T[]) => arr[Math.floor(r() * arr.length)]!
const between = (a: number, b: number) => Math.round(a + r() * (b - a))
const money = (a: number, b: number) => Math.round((a + r() * (b - a)) * 100) / 100
const pad = (n: number, w = 4) => String(n).padStart(w, '0')
const dayStr = (daysAgo: number) => {
  const d = new Date(2026, 11, 18)
  d.setDate(d.getDate() - daysAgo)
  return d.toISOString().slice(0, 10)
}

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const
export const BUSINESS = { name: 'Hodan Fashion & Footwear', legal: 'Hodan Trading Co. Ltd', city: 'Mogadishu', phone: '+252 61 555 0142', currency: 'USD', secondCurrency: 'SOS', rate: 25700 }

/* ───────── branches ───────── */
export interface Branch { id: string; name: string; city: string; manager: string; phone: string; staff: number; revenue: number; target: number; stockValue: number; status: 'open' | 'closed'; hue: number; x: number; y: number; isWarehouse?: boolean; opened: string }
export const branches: Branch[] = [
  { id: 'hq', name: 'Hodan HQ', city: 'Mogadishu · Hodan', manager: 'Hodan Abdi', phone: '+252 61 555 0142', staff: 9, revenue: 48200, target: 52000, stockValue: 126400, status: 'open', hue: 8, x: 62, y: 70, opened: '2019-03-02' },
  { id: 'bakaara', name: 'Bakaara Market', city: 'Mogadishu · Bakaara', manager: 'Abdiqani Nur', phone: '+252 61 555 7781', staff: 7, revenue: 39650, target: 40000, stockValue: 98200, status: 'open', hue: 24, x: 56, y: 74, opened: '2021-01-15' },
  { id: 'hargeisa', name: 'Hargeisa Center', city: 'Hargeisa · Waheen', manager: 'Khadar Muse', phone: '+252 63 444 1290', staff: 6, revenue: 27480, target: 32000, stockValue: 71300, status: 'open', hue: 350, x: 36, y: 18, opened: '2022-06-20' },
  { id: 'garowe', name: 'Garowe Mall', city: 'Garowe · Central', manager: 'Faadumo Jaamac', phone: '+252 90 777 3104', staff: 4, revenue: 16940, target: 20000, stockValue: 44800, status: 'open', hue: 36, x: 70, y: 34, opened: '2024-02-11' },
  { id: 'wh', name: 'Central Warehouse', city: 'Mogadishu · Port Rd', manager: 'Yusuf Daahir', phone: '+252 61 555 9020', staff: 5, revenue: 0, target: 0, stockValue: 212900, status: 'open', hue: 200, x: 66, y: 78, isWarehouse: true, opened: '2020-08-01' },
]
export const shopBranches = branches.filter((b) => !b.isWarehouse)
export const branchName = (id: string) => branches.find((b) => b.id === id)?.name ?? id

/* ───────── categories & brands ───────── */
export interface Category { id: string; name: string; so: string; icon: string; products: number; stockValue: number; sales30: number; margin: number; parent?: string; color: string }
export const categories: Category[] = [
  { id: 'cat-1', name: "Men's Shoes", so: 'Kabaha Ragga', icon: '👞', products: 64, stockValue: 82400, sales30: 21800, margin: 38, color: '#E94312' },
  { id: 'cat-2', name: "Women's Shoes", so: 'Kabaha Haweenka', icon: '👠', products: 58, stockValue: 71200, sales30: 19650, margin: 41, color: '#FC8321' },
  { id: 'cat-3', name: 'Sneakers', so: 'Kabaha Ciyaaraha', icon: '👟', products: 47, stockValue: 94600, sales30: 26400, margin: 35, color: '#BC0007' },
  { id: 'cat-4', name: 'Abaya & Jilbab', so: 'Cabaayado & Jilbaab', icon: '🧕', products: 39, stockValue: 48100, sales30: 14200, margin: 44, color: '#A98BFF' },
  { id: 'cat-5', name: "Men's Clothing", so: 'Dharka Ragga', icon: '👔', products: 52, stockValue: 52300, sales30: 12950, margin: 40, color: '#5B9BFF' },
  { id: 'cat-6', name: 'Kids', so: 'Carruurta', icon: '🧒', products: 36, stockValue: 28700, sales30: 8400, margin: 36, color: '#22D39A' },
  { id: 'cat-7', name: 'Bags & Wallets', so: 'Boorsooyin & Jeebley', icon: '👜', products: 28, stockValue: 31900, sales30: 7300, margin: 46, color: '#FFB547' },
  { id: 'cat-8', name: 'Accessories', so: 'Qalabka Qurxinta', icon: '⌚', products: 41, stockValue: 19800, sales30: 5100, margin: 52, color: '#F36A19' },
  { id: 'cat-9', name: 'Running', so: 'Orodka', icon: '🏃', products: 18, stockValue: 22100, sales30: 6200, margin: 34, color: '#D8170B', parent: 'cat-3' },
  { id: 'cat-10', name: 'Sandals', so: 'Kabo-furaha', icon: '🩴', products: 24, stockValue: 9700, sales30: 3900, margin: 48, color: '#FF4D6A', parent: 'cat-1' },
]

export interface Brand { id: string; name: string; origin: string; products: number; sales30: number; stockValue: number; supplier: string; tier: 'premium' | 'mid' | 'value'; hue: number }
export const brands: Brand[] = [
  { id: 'br-1', name: 'Nike', origin: 'USA', products: 34, sales30: 18400, stockValue: 61200, supplier: 'Dubai Sports Hub LLC', tier: 'premium', hue: 10 },
  { id: 'br-2', name: 'Adidas', origin: 'Germany', products: 29, sales30: 14700, stockValue: 48800, supplier: 'Dubai Sports Hub LLC', tier: 'premium', hue: 210 },
  { id: 'br-3', name: 'Clarks', origin: 'UK', products: 22, sales30: 9900, stockValue: 37200, supplier: 'Nairobi Leather Works', tier: 'premium', hue: 30 },
  { id: 'br-4', name: 'Bata', origin: 'Kenya', products: 41, sales30: 11300, stockValue: 29400, supplier: 'Nairobi Leather Works', tier: 'mid', hue: 0 },
  { id: 'br-5', name: 'Al-Haramain Modest', origin: 'UAE', products: 31, sales30: 10200, stockValue: 33100, supplier: 'Deira Textile Trading', tier: 'mid', hue: 280 },
  { id: 'br-6', name: 'Skechers', origin: 'USA', products: 19, sales30: 8700, stockValue: 27600, supplier: 'Dubai Sports Hub LLC', tier: 'premium', hue: 220 },
  { id: 'br-7', name: 'Puma', origin: 'Germany', products: 17, sales30: 6900, stockValue: 21900, supplier: 'Guangzhou Footwear Co.', tier: 'mid', hue: 350 },
  { id: 'br-8', name: 'Hodan Originals', origin: 'Somalia', products: 26, sales30: 7400, stockValue: 14300, supplier: 'In-house', tier: 'value', hue: 18 },
  { id: 'br-9', name: 'Zara Basics', origin: 'Turkey', products: 23, sales30: 5600, stockValue: 18400, supplier: 'Istanbul Moda Export', tier: 'mid', hue: 40 },
  { id: 'br-10', name: 'Xtep', origin: 'China', products: 21, sales30: 4800, stockValue: 12700, supplier: 'Guangzhou Footwear Co.', tier: 'value', hue: 190 },
]

/* ───────── products & variants ───────── */
export interface Variant { sku: string; size: string; color: string; barcode: string; stock: Record<string, number> }
export interface Product {
  id: string; name: string; brand: string; category: string; cost: number; price: number; wholesale: number; cartonQty: number
  sku: string; barcode: string; reorder: number; lastSoldDays: number; sold30: number; colors: string[]; sizes: string[]; variants: Variant[]
  emoji: string; hue: number; status: 'active' | 'draft' | 'archived'; unit: 'pair' | 'pcs'; created: string
}
const NAMES: [string, string, string, string[], 'pair' | 'pcs'][] = [
  ['Air Max 270', 'Nike', 'cat-3', ['40', '41', '42', '43', '44', '45'], 'pair'],
  ['Ultraboost 23', 'Adidas', 'cat-9', ['40', '41', '42', '43', '44'], 'pair'],
  ['Desert Boot Classic', 'Clarks', 'cat-1', ['40', '41', '42', '43', '44', '45'], 'pair'],
  ['Oxford Leather Formal', 'Bata', 'cat-1', ['39', '40', '41', '42', '43', '44'], 'pair'],
  ['Stan Smith', 'Adidas', 'cat-3', ['36', '37', '38', '39', '40', '41', '42'], 'pair'],
  ['Silk Abaya Premium', 'Al-Haramain Modest', 'cat-4', ['S', 'M', 'L', 'XL'], 'pcs'],
  ['Go Walk 6', 'Skechers', 'cat-3', ['37', '38', '39', '40', '41', '42'], 'pair'],
  ['Block Heel Sandal', 'Bata', 'cat-2', ['36', '37', '38', '39', '40'], 'pair'],
  ['Court Pump Satin', 'Clarks', 'cat-2', ['36', '37', '38', '39', '40', '41'], 'pair'],
  ['Kids Light-Up Runner', 'Xtep', 'cat-6', ['28', '29', '30', '31', '32', '33'], 'pair'],
  ['Macawiis Premium', 'Hodan Originals', 'cat-5', ['Free'], 'pcs'],
  ['Slim Fit Dress Shirt', 'Zara Basics', 'cat-5', ['S', 'M', 'L', 'XL', 'XXL'], 'pcs'],
  ['RS-X Reinvention', 'Puma', 'cat-3', ['40', '41', '42', '43', '44'], 'pair'],
  ['Leather Travel Wallet', 'Hodan Originals', 'cat-7', ['One'], 'pcs'],
  ['Chiffon Jilbab Set', 'Al-Haramain Modest', 'cat-4', ['M', 'L', 'XL'], 'pcs'],
  ['Air Force 1 Low', 'Nike', 'cat-3', ['39', '40', '41', '42', '43', '44', '45'], 'pair'],
  ['Leather Slide Sandal', 'Bata', 'cat-10', ['40', '41', '42', '43', '44'], 'pair'],
  ['Tote Bag Croco', 'Zara Basics', 'cat-7', ['One'], 'pcs'],
  ['Chrono Steel Watch', 'Hodan Originals', 'cat-8', ['One'], 'pcs'],
  ['Kids School Shoe', 'Bata', 'cat-6', ['28', '29', '30', '31', '32', '33', '34'], 'pair'],
  ['Pegasus 40', 'Nike', 'cat-9', ['40', '41', '42', '43', '44'], 'pair'],
  ['Gazelle Indoor', 'Adidas', 'cat-3', ['38', '39', '40', '41', '42', '43'], 'pair'],
  ['Embroidered Kameez', 'Hodan Originals', 'cat-5', ['M', 'L', 'XL', 'XXL'], 'pcs'],
  ['Arch Fit Glide', 'Skechers', 'cat-2', ['36', '37', '38', '39', '40'], 'pair'],
  ['Loafer Suede', 'Clarks', 'cat-1', ['40', '41', '42', '43', '44'], 'pair'],
  ['Crossbody Mini Bag', 'Zara Basics', 'cat-7', ['One'], 'pcs'],
  ['Aviator Sunglasses', 'Hodan Originals', 'cat-8', ['One'], 'pcs'],
  ['Prayer Abaya Black', 'Al-Haramain Modest', 'cat-4', ['S', 'M', 'L', 'XL', 'XXL'], 'pcs'],
  ['Suede Classic XXI', 'Puma', 'cat-3', ['40', '41', '42', '43', '44'], 'pair'],
  ['Kids Sandal Velcro', 'Xtep', 'cat-6', ['26', '27', '28', '29', '30'], 'pair'],
  ['Chelsea Boot', 'Clarks', 'cat-1', ['40', '41', '42', '43', '44'], 'pair'],
  ['Running Socks 3-Pack', 'Nike', 'cat-8', ['M', 'L'], 'pcs'],
  ['Wedge Espadrille', 'Bata', 'cat-2', ['36', '37', '38', '39', '40'], 'pair'],
  ['Track Jacket Retro', 'Adidas', 'cat-5', ['S', 'M', 'L', 'XL'], 'pcs'],
  ['Leather Belt Classic', 'Hodan Originals', 'cat-8', ['32', '34', '36', '38'], 'pcs'],
  ['Kids Hoodie Fleece', 'Xtep', 'cat-6', ['4Y', '6Y', '8Y', '10Y'], 'pcs'],
]
const EMOJI: Record<string, string> = { 'cat-1': '👞', 'cat-2': '👠', 'cat-3': '👟', 'cat-4': '🧕', 'cat-5': '👔', 'cat-6': '🧒', 'cat-7': '👜', 'cat-8': '⌚', 'cat-9': '🏃', 'cat-10': '🩴' }
const COLORS = ['Black', 'White', 'Navy', 'Brown', 'Red', 'Grey', 'Beige', 'Olive']
const STOCK_BRANCHES = ['hq', 'bakaara', 'hargeisa', 'garowe', 'wh']

export const products: Product[] = NAMES.map(([name, brand, category, sizes, unit], i) => {
  const cost = money(6, 70)
  const price = Math.round(cost * (1.35 + r() * 0.55))
  const colors = Array.from(new Set([pick(COLORS), pick(COLORS)]))
  const sku = `HF-${brand.slice(0, 3).toUpperCase()}-${pad(1000 + i * 7, 4)}`
  const variants: Variant[] = []
  colors.forEach((c, ci) => sizes.forEach((s, si) => {
    const broken = i % 5 === 0 && si === 2
    const stock: Record<string, number> = {}
    STOCK_BRANCHES.forEach((b) => { stock[b] = broken && b !== 'wh' ? 0 : between(0, b === 'wh' ? 40 : 14) })
    variants.push({ sku: `${sku}-${c.slice(0, 2).toUpperCase()}-${s}`, size: s, color: c, barcode: `6291${pad(i * 97 + ci * 13 + si, 9)}`, stock })
  }))
  return {
    id: `P-${pad(i + 1)}`, name, brand, category, cost, price, wholesale: Math.round(price * 0.84), cartonQty: unit === 'pair' ? pick([6, 12, 12, 24]) : pick([10, 20, 25]),
    sku, barcode: `6291${pad(i * 97, 9)}`, reorder: between(8, 30), lastSoldDays: i % 9 === 4 ? between(32, 96) : between(0, 12), sold30: between(4, 160),
    colors, sizes, variants, emoji: EMOJI[category] ?? '📦', hue: between(0, 40), status: i % 17 === 16 ? 'draft' : 'active', unit, created: dayStr(between(20, 600)),
  }
})
export const totalStock = (p: Product, branch = 'all') => p.variants.reduce((a, v) => a + (branch === 'all' ? Object.values(v.stock).reduce((x, y) => x + y, 0) : v.stock[branch] ?? 0), 0)
export const shopStock = (p: Product) => ['hq', 'bakaara', 'hargeisa', 'garowe'].reduce((a, b) => a + totalStock(p, b), 0)
export const isLow = (p: Product) => shopStock(p) < p.reorder * 5
export const isDead = (p: Product) => p.lastSoldDays >= 30
export const brokenSizeRun = (p: Product) => p.variants.some((v) => STOCK_BRANCHES.filter((b) => b !== 'wh').some((b) => v.stock[b] === 0)) && p.sizes.length > 2
export const catName = (id: string) => categories.find((c) => c.id === id)?.name ?? id

/* ───────── customers ───────── */
export type CustType = 'retail' | 'wholesale'
export interface Customer { id: string; name: string; phone: string; type: CustType; city: string; creditLimit: number; balance: number; totalSpent: number; orders: number; lastVisit: string; tier: 'gold' | 'silver' | 'bronze'; hue: number; overdueDays: number }
const FIRST = ['Axmed', 'Maxamed', 'Faadumo', 'Cabdi', 'Hodan', 'Ayaan', 'Xasan', 'Ilhaan', 'Yuusuf', 'Sahra', 'Cumar', 'Naima', 'Ismaaciil', 'Hibo', 'Khadar', 'Deeqa', 'Bashiir', 'Ruqiya', 'Abshir', 'Nasra']
const LAST = ['Cali', 'Jaamac', 'Warsame', 'Nuur', 'Faarax', 'Xuseen', 'Muuse', 'Aadan', 'Yuusuf', 'Ducaale', 'Cismaan', 'Shire']
const SHOPS = ['Barwaaqo Shoes Wholesale', 'Xamar Fashion Center', 'Daallo Trading', 'Kaah Boutique', 'Najax Shoes Kismayo', 'Baidoa Family Store', 'Bosaso Port Traders', 'Beledweyne Style', 'Galkacyo Mega Shop', 'Jowhar Fashion House', 'Berbera Seaside Shop', 'Afgooye Kids World']
const CITIES = ['Mogadishu', 'Hargeisa', 'Garowe', 'Kismayo', 'Baidoa', 'Bosaso', 'Galkacyo', 'Beledweyne', 'Berbera', 'Jowhar']
export const customers: Customer[] = [
  ...SHOPS.map((s, i): Customer => {
    const limit = pick([5000, 8000, 10000, 15000, 20000])
    const bal = i % 3 === 0 ? between(limit * 0.4, limit * 1.05) : between(0, limit * 0.5)
    return { id: `C-${pad(2001 + i)}`, name: s, phone: `+252 6${between(1, 9)} ${between(100, 999)} ${between(1000, 9999)}`, type: 'wholesale', city: CITIES[i % CITIES.length]!, creditLimit: limit, balance: bal, totalSpent: between(18000, 140000), orders: between(12, 96), lastVisit: dayStr(between(0, 40)), tier: i < 4 ? 'gold' : i < 8 ? 'silver' : 'bronze', hue: between(0, 40), overdueDays: bal > limit * 0.6 ? between(15, 75) : 0 }
  }),
  ...Array.from({ length: 22 }).map((_, i): Customer => ({
    id: `C-${pad(1001 + i)}`, name: `${FIRST[i % FIRST.length]} ${LAST[(i * 5) % LAST.length]}`, phone: `+252 6${between(1, 9)} ${between(100, 999)} ${between(1000, 9999)}`, type: 'retail', city: pick(CITIES.slice(0, 4)),
    creditLimit: pick([0, 0, 200, 500]), balance: i % 6 === 0 ? between(40, 300) : 0, totalSpent: between(120, 4200), orders: between(1, 38), lastVisit: dayStr(between(0, 90)), tier: i < 4 ? 'gold' : i < 11 ? 'silver' : 'bronze', hue: between(0, 40), overdueDays: i % 6 === 0 ? between(3, 30) : 0,
  })),
]

/* ───────── staff ───────── */
export type Role = 'manager' | 'cashier' | 'accountant' | 'inventory' | 'sales'
export interface Employee { id: string; name: string; role: Role; branch: string; phone: string; email: string; salary: number; status: 'active' | 'on_leave' | 'disabled'; joined: string; lastLogin: string; sales30: number; hue: number; twoFA: boolean }
const STAFF: [string, Role, string][] = [
  ['Hodan Abdi Farah', 'manager', 'hq'], ['Abdiqani Nur', 'manager', 'bakaara'], ['Khadar Muse', 'manager', 'hargeisa'], ['Faadumo Jaamac', 'manager', 'garowe'],
  ['Ayaan Xasan', 'cashier', 'hq'], ['Bashiir Cali', 'cashier', 'hq'], ['Sahra Nuur', 'cashier', 'bakaara'], ['Cumar Faarax', 'cashier', 'bakaara'], ['Ilhaan Muuse', 'cashier', 'hargeisa'], ['Deeqa Aadan', 'cashier', 'garowe'],
  ['Mustafe Warsame', 'accountant', 'hq'], ['Naima Shire', 'accountant', 'hq'],
  ['Yusuf Daahir', 'inventory', 'wh'], ['Abshir Ducaale', 'inventory', 'wh'], ['Ruqiya Cismaan', 'inventory', 'hargeisa'],
  ['Ismaaciil Jaamac', 'sales', 'hq'], ['Hibo Yuusuf', 'sales', 'bakaara'], ['Maxamed Xuseen', 'sales', 'hargeisa'],
]
const SAL: Record<Role, [number, number]> = { manager: [900, 1400], cashier: [320, 420], accountant: [600, 800], inventory: [400, 550], sales: [380, 480] }
export const employees: Employee[] = STAFF.map(([name, role, branch], i) => ({
  id: `E-${pad(101 + i, 3)}`, name, role, branch, phone: `+252 61 ${between(100, 999)} ${between(1000, 9999)}`, email: `${name.split(' ')[0]!.toLowerCase()}@hodanfashion.so`,
  salary: between(...SAL[role]), status: i === 9 ? 'on_leave' : i === 17 ? 'disabled' : 'active', joined: dayStr(between(60, 1500)), lastLogin: i % 4 === 0 ? 'Online now' : `${between(1, 22)}h ago`,
  sales30: role === 'cashier' || role === 'sales' ? between(6000, 21000) : 0, hue: between(0, 40), twoFA: i % 3 !== 2,
}))
export const roleMeta: Record<Role, { label: string; so: string; tone: 'brand' | 'info' | 'violet' | 'success' | 'warning' }> = {
  manager: { label: 'Branch Manager', so: 'Maamulaha Laanta', tone: 'brand' },
  cashier: { label: 'Cashier', so: 'Khasnaji', tone: 'info' },
  accountant: { label: 'Accountant', so: 'Xisaabiye', tone: 'violet' },
  inventory: { label: 'Inventory Manager', so: 'Maamulaha Bakhaarka', tone: 'success' },
  sales: { label: 'Sales Person', so: 'Iibiye', tone: 'warning' },
}
export const PERMISSIONS = [
  { key: 'pos', label: 'POS & checkout', so: 'POS & lacag-qaadasho' },
  { key: 'discount', label: 'Give discounts', so: 'Bixi qiimo-dhimis' },
  { key: 'returns', label: 'Approve returns', so: 'Ansixi celinta' },
  { key: 'cost', label: 'See cost price', so: 'Arag qiimaha iibsiga' },
  { key: 'products', label: 'Edit products', so: 'Wax ka beddel alaabta' },
  { key: 'stock', label: 'Adjust stock', so: 'Hagaaji stock-ga' },
  { key: 'transfers', label: 'Stock transfers', so: 'U-wareejinta stock' },
  { key: 'purchases', label: 'Purchasing', so: 'Iibsiga' },
  { key: 'expenses', label: 'Expenses', so: 'Kharashaadka' },
  { key: 'accounting', label: 'Accounting & ledger', so: 'Xisaabaadka & buugga' },
  { key: 'payroll', label: 'Payroll', so: 'Mushaharka' },
  { key: 'reports', label: 'Financial reports', so: 'Warbixinada maaliyadda' },
  { key: 'quotes', label: 'Wholesale quotations', so: 'Qiimo-sheegyada jumlada' },
  { key: 'whatsapp', label: 'WhatsApp messaging', so: 'Fariimaha WhatsApp' },
] as const
export const rolePerms: Record<Role, string[]> = {
  manager: PERMISSIONS.map((p) => p.key),
  cashier: ['pos', 'discount'],
  accountant: ['cost', 'expenses', 'accounting', 'payroll', 'reports'],
  inventory: ['cost', 'products', 'stock', 'transfers', 'purchases'],
  sales: ['pos', 'discount', 'quotes', 'whatsapp'],
}

/* ───────── sales ───────── */
export type PayMethod = 'cash' | 'evc' | 'zaad' | 'edahab' | 'sahal' | 'bank' | 'credit'
export const payMeta: Record<PayMethod, { label: string; color: string; mobile: boolean }> = {
  cash: { label: 'Cash', color: '#22D39A', mobile: false },
  evc: { label: 'EVC Plus', color: '#E94312', mobile: true },
  zaad: { label: 'Zaad', color: '#5B9BFF', mobile: true },
  edahab: { label: 'eDahab', color: '#FFB547', mobile: true },
  sahal: { label: 'Sahal', color: '#A98BFF', mobile: true },
  bank: { label: 'Bank (Premier/Salaam)', color: '#9C7F77', mobile: false },
  credit: { label: 'On credit', color: '#FF4D6A', mobile: false },
}
export interface SaleLine { product: string; variant: string; qty: number; price: number }
export interface Sale { id: string; date: string; time: string; customer: string; type: CustType; branch: string; cashier: string; items: number; total: number; paid: number; method: PayMethod; split?: PayMethod; status: 'completed' | 'partial' | 'returned' | 'return_pending' | 'exchanged'; profit: number; lines: SaleLine[] }
const cashiers = employees.filter((e) => e.role === 'cashier' || e.role === 'sales')
export const sales: Sale[] = Array.from({ length: 84 }).map((_, i) => {
  const wholesale = i % 4 === 0
  const cust = wholesale ? customers[i % 12]! : r() < 0.5 ? customers[12 + (i % 22)]! : null
  const nLines = wholesale ? between(3, 6) : between(1, 3)
  const lines: SaleLine[] = Array.from({ length: nLines }).map(() => {
    const p = pick(products)
    const v = pick(p.variants)
    return { product: p.name, variant: `${v.color} / ${v.size}`, qty: wholesale ? Math.max(6, Math.round(p.cartonQty * between(1, 2) / 2)) : between(1, 2), price: wholesale ? p.wholesale : p.price }
  })
  const total = Math.round(lines.reduce((a, l) => a + l.qty * l.price, 0))
  const method: PayMethod = wholesale ? pick(['bank', 'credit', 'evc', 'cash'] as const) : pick(['cash', 'cash', 'evc', 'evc', 'zaad', 'edahab', 'sahal'] as const)
  const status: Sale['status'] = i === 3 || i === 11 ? 'return_pending' : i % 23 === 7 ? 'returned' : i % 19 === 5 ? 'exchanged' : method === 'credit' || i % 13 === 2 ? 'partial' : 'completed'
  const paid = status === 'partial' ? Math.round(total * (method === 'credit' ? 0.2 : 0.6)) : total
  const daysAgo = Math.floor(i / 6)
  const cashier = wholesale ? pick(cashiers.filter((c) => c.role === 'sales')) : pick(cashiers.filter((c) => c.role === 'cashier'))
  return {
    id: `INV-26${pad(4820 - i)}`, date: dayStr(daysAgo), time: `${pad(between(8, 21), 2)}:${pad(between(0, 59), 2)}`, customer: cust?.name ?? 'Walk-in customer', type: wholesale ? 'wholesale' : 'retail',
    branch: cashier.branch === 'wh' ? 'hq' : cashier.branch, cashier: cashier.name, items: lines.reduce((a, l) => a + l.qty, 0), total, paid, method, split: !wholesale && i % 9 === 1 ? 'cash' : undefined, status,
    profit: Math.round(total * (wholesale ? 0.22 : 0.36)), lines,
  }
})

/* ───────── quotations ───────── */
export interface Quote { id: string; customer: string; date: string; validUntil: string; items: number; total: number; status: 'draft' | 'sent' | 'viewed' | 'accepted' | 'converted' | 'expired'; salesPerson: string; lines: SaleLine[] }
export const quotations: Quote[] = Array.from({ length: 18 }).map((_, i) => {
  const lines: SaleLine[] = Array.from({ length: between(2, 5) }).map(() => {
    const p = pick(products)
    return { product: p.name, variant: `${p.cartonQty} × carton`, qty: p.cartonQty * between(2, 8), price: p.wholesale }
  })
  return {
    id: `QT-26${pad(310 - i, 3)}`, customer: customers[i % 12]!.name, date: dayStr(i * 2), validUntil: dayStr(i * 2 - 14), items: lines.reduce((a, l) => a + l.qty, 0), total: Math.round(lines.reduce((a, l) => a + l.qty * l.price, 0)),
    status: (['sent', 'viewed', 'accepted', 'draft', 'converted', 'sent', 'converted', 'expired'] as const)[i % 8]!, salesPerson: pick(employees.filter((e) => e.role === 'sales')).name, lines,
  }
})

/* ───────── suppliers & purchases ───────── */
export interface Supplier { id: string; name: string; country: string; flag: string; contact: string; phone: string; payable: number; totalPurchased: number; leadDays: number; rating: number; lastOrder: string; terms: string; categories: string[] }
export const suppliers: Supplier[] = [
  { id: 'S-01', name: 'Dubai Sports Hub LLC', country: 'UAE', flag: '🇦🇪', contact: 'Rashid Al-Mansoori', phone: '+971 4 223 9081', payable: 18400, totalPurchased: 286000, leadDays: 12, rating: 4.8, lastOrder: dayStr(4), terms: 'Net 30', categories: ['Sneakers', 'Running'] },
  { id: 'S-02', name: 'Guangzhou Footwear Co.', country: 'China', flag: '🇨🇳', contact: 'Li Wei', phone: '+86 20 8812 4410', payable: 26900, totalPurchased: 341000, leadDays: 38, rating: 4.4, lastOrder: dayStr(11), terms: '30% deposit, 70% on B/L', categories: ['Sneakers', 'Kids', "Women's Shoes"] },
  { id: 'S-03', name: 'Nairobi Leather Works', country: 'Kenya', flag: '🇰🇪', contact: 'James Mwangi', phone: '+254 20 445 7720', payable: 7200, totalPurchased: 118000, leadDays: 9, rating: 4.6, lastOrder: dayStr(6), terms: 'Net 15', categories: ["Men's Shoes", 'Bags'] },
  { id: 'S-04', name: 'Deira Textile Trading', country: 'UAE', flag: '🇦🇪', contact: 'Fatima Saeed', phone: '+971 4 228 1150', payable: 9800, totalPurchased: 97500, leadDays: 14, rating: 4.7, lastOrder: dayStr(15), terms: 'Net 30', categories: ['Abaya & Jilbab'] },
  { id: 'S-05', name: 'Istanbul Moda Export', country: 'Turkey', flag: '🇹🇷', contact: 'Emre Yilmaz', phone: '+90 212 554 0091', payable: 4100, totalPurchased: 64200, leadDays: 21, rating: 4.3, lastOrder: dayStr(28), terms: 'Advance', categories: ["Men's Clothing", 'Bags'] },
  { id: 'S-06', name: 'Addis Hides & Skins', country: 'Ethiopia', flag: '🇪🇹', contact: 'Dawit Bekele', phone: '+251 11 662 3302', payable: 0, totalPurchased: 31800, leadDays: 7, rating: 4.1, lastOrder: dayStr(45), terms: 'Cash on delivery', categories: ['Leather', 'Belts'] },
  { id: 'S-07', name: 'Mumbai Accessories Hub', country: 'India', flag: '🇮🇳', contact: 'Priya Shah', phone: '+91 22 6611 2290', payable: 2750, totalPurchased: 22600, leadDays: 26, rating: 4.2, lastOrder: dayStr(19), terms: 'Net 45', categories: ['Accessories', 'Watches'] },
  { id: 'S-08', name: 'Hodan Tailoring Unit', country: 'Somalia', flag: '🇸🇴', contact: 'Asha Mohamed', phone: '+252 61 555 3388', payable: 1200, totalPurchased: 18900, leadDays: 3, rating: 4.9, lastOrder: dayStr(2), terms: 'Weekly', categories: ['Macawiis', 'Kameez'] },
]
export interface PO { id: string; supplier: string; date: string; expected: string; branch: string; items: number; subtotal: number; shipping: number; transport: number; customs: number; paid: number; status: 'draft' | 'ordered' | 'in_transit' | 'partial' | 'received' | 'cancelled'; lines: { product: string; qty: number; cost: number; received: number }[] }
export const purchases: PO[] = Array.from({ length: 22 }).map((_, i) => {
  const lines = Array.from({ length: between(2, 6) }).map(() => { const p = pick(products); const qty = p.cartonQty * between(2, 10); return { product: p.name, qty, cost: p.cost, received: 0 } })
  const subtotal = Math.round(lines.reduce((a, l) => a + l.qty * l.cost, 0))
  const status = (['received', 'in_transit', 'ordered', 'received', 'partial', 'received', 'draft', 'received', 'cancelled', 'in_transit'] as const)[i % 10]!
  lines.forEach((l) => { l.received = status === 'received' ? l.qty : status === 'partial' ? Math.round(l.qty * 0.6) : 0 })
  const sup = suppliers[i % suppliers.length]!
  const intl = sup.country !== 'Somalia'
  return {
    id: `PO-26${pad(180 - i, 3)}`, supplier: sup.name, date: dayStr(i * 3 + 1), expected: dayStr(i * 3 + 1 - sup.leadDays), branch: i % 3 === 0 ? 'hq' : 'wh', items: lines.reduce((a, l) => a + l.qty, 0), subtotal,
    shipping: intl ? Math.round(subtotal * 0.06) : 0, transport: Math.round(subtotal * 0.015) + 40, customs: intl ? Math.round(subtotal * 0.08) : 0, paid: status === 'received' ? subtotal : status === 'draft' ? 0 : Math.round(subtotal * 0.3), status, lines,
  }
})

/* ───────── transfers & movements ───────── */
export interface Transfer { id: string; from: string; to: string; date: string; items: number; value: number; status: 'requested' | 'approved' | 'in_transit' | 'received' | 'rejected'; by: string; lines: { product: string; variant: string; qty: number }[]; eta: string }
export const transfers: Transfer[] = Array.from({ length: 16 }).map((_, i) => {
  const from = i % 3 === 0 ? 'hq' : 'wh'
  const to = (['bakaara', 'hargeisa', 'garowe', 'hq'] as const)[i % 4]!
  const lines = Array.from({ length: between(2, 5) }).map(() => { const p = pick(products); const v = pick(p.variants); return { product: p.name, variant: `${v.color} / ${v.size}`, qty: between(4, 36) } })
  return { id: `TR-26${pad(96 - i, 3)}`, from, to: to === from ? 'garowe' : to, date: dayStr(i * 2), items: lines.reduce((a, l) => a + l.qty, 0), value: between(800, 9800), status: (['in_transit', 'requested', 'received', 'approved', 'received', 'received', 'rejected', 'in_transit'] as const)[i % 8]!, by: pick(employees.filter((e) => e.role === 'inventory' || e.role === 'manager')).name, lines, eta: i % 8 === 0 ? '2h 40m' : i % 8 === 7 ? '1d 4h' : '—' }
})
export type MoveType = 'sale' | 'purchase' | 'transfer_in' | 'transfer_out' | 'adjustment' | 'damaged' | 'return'
export interface Movement { id: string; date: string; time: string; product: string; variant: string; branch: string; type: MoveType; qty: number; balance: number; by: string; ref: string; note?: string }
export const movements: Movement[] = Array.from({ length: 48 }).map((_, i) => {
  const p = pick(products); const v = pick(p.variants)
  const type = (['sale', 'sale', 'purchase', 'transfer_out', 'transfer_in', 'sale', 'adjustment', 'damaged', 'return', 'sale'] as const)[i % 10]!
  const q = type === 'purchase' ? between(24, 120) : type === 'transfer_in' || type === 'transfer_out' ? between(6, 30) : between(1, 4)
  const sign = ['sale', 'transfer_out', 'damaged'].includes(type) ? -1 : type === 'adjustment' ? (i % 2 ? 1 : -1) : 1
  return { id: `MV-${pad(9900 - i)}`, date: dayStr(Math.floor(i / 5)), time: `${pad(between(8, 21), 2)}:${pad(between(0, 59), 2)}`, product: p.name, variant: `${v.color} / ${v.size}`, branch: pick(STOCK_BRANCHES), type, qty: sign * q, balance: between(0, 80), by: pick(employees).name, ref: type === 'sale' ? `INV-26${pad(4800 - i)}` : type === 'purchase' ? `PO-26${pad(170 - i, 3)}` : type.startsWith('transfer') ? `TR-26${pad(90 - i, 3)}` : `ADJ-${pad(400 - i, 3)}`, note: type === 'damaged' ? 'Water damage in storage' : type === 'adjustment' ? 'Cycle count variance' : undefined }
})

/* ───────── payments ───────── */
export interface Payment { id: string; date: string; direction: 'in' | 'out'; party: string; method: PayMethod; amount: number; ref: string; kind: 'sale' | 'debt' | 'supplier' | 'expense' | 'payroll' | 'refund'; status: 'completed' | 'pending' | 'failed'; split?: { method: PayMethod; amount: number }[] }
export const payments: Payment[] = Array.from({ length: 46 }).map((_, i) => {
  const dir = i % 3 === 0 ? 'out' : 'in'
  const kind: Payment['kind'] = dir === 'in' ? (i % 4 === 1 ? 'debt' : 'sale') : (['supplier', 'expense', 'payroll', 'refund'] as const)[i % 4]!
  const amount = kind === 'supplier' ? between(1800, 12000) : kind === 'payroll' ? between(4000, 9000) : kind === 'debt' ? between(300, 4500) : between(40, 1800)
  const method: PayMethod = kind === 'supplier' ? 'bank' : pick(['cash', 'evc', 'zaad', 'edahab', 'bank'] as const)
  const party = kind === 'supplier' ? pick(suppliers).name : kind === 'payroll' ? 'Payroll · Nov 2026' : kind === 'expense' ? pick(['Banadir Electric', 'Hormuud Telecom', 'Landlord · Hodan', 'Fuel Station KM4']) : kind === 'refund' ? pick(customers).name : customers[i % customers.length]!.name
  return { id: `PAY-${pad(7720 - i)}`, date: dayStr(Math.floor(i / 3)), direction: dir, party, method, amount, ref: kind === 'supplier' ? `PO-26${pad(175 - i, 3)}` : kind === 'sale' || kind === 'debt' ? `INV-26${pad(4810 - i)}` : `EXP-${pad(300 - i, 3)}`, kind, status: i === 5 ? 'pending' : i === 17 ? 'failed' : 'completed', split: i % 7 === 2 ? [{ method: 'cash', amount: Math.round(amount * 0.4) }, { method: 'evc', amount: Math.round(amount * 0.6) }] : undefined }
})

/* ───────── expenses ───────── */
export const EXPENSE_CATS = [
  { id: 'rent', label: 'Rent', so: 'Kirada', color: '#BC0007', icon: '🏢' },
  { id: 'salaries', label: 'Salaries', so: 'Mushaharka', color: '#E94312', icon: '👥' },
  { id: 'utilities', label: 'Electricity & Water', so: 'Koronto & Biyo', color: '#FC8321', icon: '⚡' },
  { id: 'transport', label: 'Transport & Fuel', so: 'Gaadiid & Shidaal', color: '#FFB547', icon: '🚚' },
  { id: 'marketing', label: 'Marketing', so: 'Suuq-geyn', color: '#A98BFF', icon: '📣' },
  { id: 'telecom', label: 'Internet & Telecom', so: 'Internet & Isgaarsiin', color: '#5B9BFF', icon: '📡' },
  { id: 'maintenance', label: 'Maintenance', so: 'Dayactir', color: '#22D39A', icon: '🛠️' },
  { id: 'misc', label: 'Miscellaneous', so: 'Kuwo kale', color: '#9C7F77', icon: '🧾' },
] as const
export type ExpCat = (typeof EXPENSE_CATS)[number]['id']
export interface Expense { id: string; date: string; category: ExpCat; description: string; branch: string; amount: number; method: PayMethod; by: string; receipt: boolean; status: 'approved' | 'pending' | 'rejected'; recurring: boolean }
const EXP_DESC: Record<ExpCat, string[]> = {
  rent: ['Shop rent — monthly', 'Warehouse rent — monthly'], salaries: ['Casual labour — offloading', 'Overtime — Eid rush'], utilities: ['Banadir Electric bill', 'Generator diesel', 'Water tanker'],
  transport: ['Bajaaj deliveries', 'Truck hire Port → Warehouse', 'Fuel — delivery van'], marketing: ['Facebook & TikTok ads', 'Eid banner printing', 'Radio Kulmiye spot'],
  telecom: ['Hormuud fibre internet', 'Somtel data bundles'], maintenance: ['AC repair', 'POS printer service', 'Shelf repairs'], misc: ['Office supplies', 'Tea & refreshments', 'Bank charges'],
}
export const expenses: Expense[] = Array.from({ length: 36 }).map((_, i) => {
  const cat = EXPENSE_CATS[i % EXPENSE_CATS.length]!.id
  const amt = cat === 'rent' ? between(900, 2400) : cat === 'salaries' ? between(150, 600) : cat === 'marketing' ? between(80, 700) : between(20, 380)
  return { id: `EXP-${pad(312 - i, 3)}`, date: dayStr(i), category: cat, description: pick(EXP_DESC[cat]), branch: pick(shopBranches).id, amount: amt, method: pick(['cash', 'evc', 'bank', 'zaad'] as const), by: pick(employees.filter((e) => e.role !== 'cashier')).name, receipt: i % 5 !== 3, status: i === 1 || i === 6 ? 'pending' : i === 14 ? 'rejected' : 'approved', recurring: cat === 'rent' || cat === 'telecom' }
})

/* ───────── accounting ───────── */
export type AccType = 'asset' | 'liability' | 'equity' | 'revenue' | 'expense'
export interface Account { code: string; name: string; type: AccType; balance: number; parent?: string; children?: number }
export const accounts: Account[] = [
  { code: '1000', name: 'Assets', type: 'asset', balance: 742600, children: 6 },
  { code: '1010', name: 'Cash on Hand', type: 'asset', balance: 18450, parent: '1000' },
  { code: '1020', name: 'Mobile Money (EVC / Zaad / eDahab)', type: 'asset', balance: 42380, parent: '1000' },
  { code: '1030', name: 'Bank — Premier Bank', type: 'asset', balance: 96200, parent: '1000' },
  { code: '1100', name: 'Accounts Receivable', type: 'asset', balance: 61740, parent: '1000' },
  { code: '1200', name: 'Inventory', type: 'asset', balance: 553600, parent: '1000' },
  { code: '1500', name: 'Fixtures & Equipment', type: 'asset', balance: 38900, parent: '1000' },
  { code: '2000', name: 'Liabilities', type: 'liability', balance: 98650, children: 4 },
  { code: '2010', name: 'Accounts Payable', type: 'liability', balance: 70350, parent: '2000' },
  { code: '2100', name: 'Salaries Payable', type: 'liability', balance: 9800, parent: '2000' },
  { code: '2200', name: 'Customer Deposits', type: 'liability', balance: 6500, parent: '2000' },
  { code: '2300', name: 'Short-term Loan — Salaam Bank', type: 'liability', balance: 12000, parent: '2000' },
  { code: '3000', name: 'Equity', type: 'equity', balance: 643950, children: 2 },
  { code: '3010', name: "Owner's Capital", type: 'equity', balance: 480000, parent: '3000' },
  { code: '3020', name: 'Retained Earnings', type: 'equity', balance: 163950, parent: '3000' },
  { code: '4000', name: 'Revenue', type: 'revenue', balance: 1528400, children: 3 },
  { code: '4010', name: 'Retail Sales', type: 'revenue', balance: 962300, parent: '4000' },
  { code: '4020', name: 'Wholesale Sales', type: 'revenue', balance: 548700, parent: '4000' },
  { code: '4030', name: 'Other Income', type: 'revenue', balance: 17400, parent: '4000' },
  { code: '5000', name: 'Cost of Goods Sold', type: 'expense', balance: 951200, children: 2 },
  { code: '5010', name: 'Purchases', type: 'expense', balance: 884600, parent: '5000' },
  { code: '5020', name: 'Landed Costs (Freight & Customs)', type: 'expense', balance: 66600, parent: '5000' },
  { code: '6000', name: 'Operating Expenses', type: 'expense', balance: 318760, children: 4 },
  { code: '6010', name: 'Rent', type: 'expense', balance: 86400, parent: '6000' },
  { code: '6020', name: 'Salaries & Wages', type: 'expense', balance: 164200, parent: '6000' },
  { code: '6030', name: 'Utilities', type: 'expense', balance: 28160, parent: '6000' },
  { code: '6040', name: 'Marketing', type: 'expense', balance: 40000, parent: '6000' },
]
export interface Journal { id: string; date: string; memo: string; ref: string; lines: { account: string; debit: number; credit: number }[]; by: string; auto: boolean }
export const journals: Journal[] = [
  { id: 'JE-0920', date: dayStr(0), memo: 'Daily retail sales — Hodan HQ', ref: 'Z-REPORT-1218', lines: [{ account: '1010 Cash on Hand', debit: 2140, credit: 0 }, { account: '1020 Mobile Money', debit: 3880, credit: 0 }, { account: '4010 Retail Sales', debit: 0, credit: 6020 }], by: 'System', auto: true },
  { id: 'JE-0919', date: dayStr(0), memo: 'COGS for daily sales', ref: 'Z-REPORT-1218', lines: [{ account: '5010 Purchases', debit: 3790, credit: 0 }, { account: '1200 Inventory', debit: 0, credit: 3790 }], by: 'System', auto: true },
  { id: 'JE-0918', date: dayStr(1), memo: 'Wholesale invoice — Barwaaqo Shoes', ref: 'INV-264812', lines: [{ account: '1100 Accounts Receivable', debit: 8420, credit: 0 }, { account: '4020 Wholesale Sales', debit: 0, credit: 8420 }], by: 'System', auto: true },
  { id: 'JE-0917', date: dayStr(1), memo: 'Supplier payment — Dubai Sports Hub', ref: 'PO-26176', lines: [{ account: '2010 Accounts Payable', debit: 6500, credit: 0 }, { account: '1030 Bank — Premier', debit: 0, credit: 6500 }], by: 'Mustafe Warsame', auto: false },
  { id: 'JE-0916', date: dayStr(2), memo: 'Shop rent December — Bakaara', ref: 'EXP-309', lines: [{ account: '6010 Rent', debit: 1800, credit: 0 }, { account: '1030 Bank — Premier', debit: 0, credit: 1800 }], by: 'Naima Shire', auto: false },
  { id: 'JE-0915', date: dayStr(3), memo: 'Landed cost allocation — container GZ-118', ref: 'PO-26174', lines: [{ account: '1200 Inventory', debit: 4260, credit: 0 }, { account: '5020 Landed Costs', debit: 0, credit: 4260 }], by: 'Mustafe Warsame', auto: false },
  { id: 'JE-0914', date: dayStr(4), memo: 'Debt collection — Xamar Fashion Center', ref: 'PAY-7712', lines: [{ account: '1020 Mobile Money', debit: 2500, credit: 0 }, { account: '1100 Accounts Receivable', debit: 0, credit: 2500 }], by: 'System', auto: true },
  { id: 'JE-0913', date: dayStr(5), memo: 'Damaged stock write-off', ref: 'ADJ-392', lines: [{ account: '6000 Operating Expenses', debit: 340, credit: 0 }, { account: '1200 Inventory', debit: 0, credit: 340 }], by: 'Yusuf Daahir', auto: false },
  { id: 'JE-0912', date: dayStr(6), memo: 'Payroll run November 2026', ref: 'PR-2611', lines: [{ account: '6020 Salaries & Wages', debit: 9640, credit: 0 }, { account: '1030 Bank — Premier', debit: 0, credit: 9640 }], by: 'Naima Shire', auto: false },
  { id: 'JE-0911', date: dayStr(7), memo: 'Loan repayment — Salaam Bank', ref: 'LN-07', lines: [{ account: '2300 Short-term Loan', debit: 1000, credit: 0 }, { account: '1030 Bank — Premier', debit: 0, credit: 1000 }], by: 'Mustafe Warsame', auto: false },
]

/* ───────── monthly financials ───────── */
export const monthly = MONTHS.map((m, i) => {
  const season = i === 2 || i === 3 ? 1.35 : i === 5 ? 1.25 : i === 11 ? 1.18 : 1
  const revenue = Math.round((96000 + i * 3100 + r() * 9000) * season)
  const retail = Math.round(revenue * (0.6 + r() * 0.06))
  const cogs = Math.round(revenue * (0.61 + r() * 0.03))
  const expenses = Math.round(24000 + r() * 4500 + i * 260)
  return { m, revenue, retail, wholesale: revenue - retail, cogs, expenses, profit: revenue - cogs - expenses, cashIn: Math.round(revenue * 0.93), cashOut: Math.round((cogs + expenses) * 0.97) }
})
export const daily = Array.from({ length: 30 }).map((_, i) => {
  const d = new Date(2026, 11, 18); d.setDate(d.getDate() - (29 - i))
  const weekend = d.getDay() === 5
  const base = weekend ? 2600 : 4200 + r() * 1800
  const cash = Math.round(base * (0.38 + r() * 0.1)); const mobile = Math.round(base * (0.44 + r() * 0.12)); const other = Math.round(base * 0.12)
  return { d: `${d.getDate()}/${d.getMonth() + 1}`, day: d.getDate(), cash, mobile, other, total: cash + mobile + other, expenses: Math.round(600 + r() * 700), orders: between(40, 120) }
})
export const hourly = Array.from({ length: 14 }).map((_, i) => ({ h: `${8 + i}:00`, sales: Math.round((i < 3 ? 200 : i < 6 ? 520 : i < 8 ? 380 : i < 12 ? 640 : 300) * (0.7 + r() * 0.6)) }))
/** heatmap: 7 days x 14 hours */
export const heat = ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((d, di) => ({ d, v: Array.from({ length: 14 }).map((_, h) => Math.round((di === 6 ? 0.35 : 1) * (h > 8 && h < 12 ? 90 : h > 2 && h < 6 ? 70 : 35) * (0.5 + r()))) }))

/* ───────── payroll ───────── */
export interface PayrollRun { id: string; period: string; employees: number; gross: number; deductions: number; bonuses: number; net: number; status: 'draft' | 'approved' | 'paid'; paidOn?: string }
export const payrollRuns: PayrollRun[] = ['Dec 2026', 'Nov 2026', 'Oct 2026', 'Sep 2026', 'Aug 2026', 'Jul 2026'].map((p, i) => {
  const gross = employees.reduce((a, e) => a + e.salary, 0) - i * 120
  const bon = i === 0 ? 860 : between(200, 700); const ded = between(180, 420)
  return { id: `PR-26${pad(12 - i, 2)}`, period: p, employees: 18 - (i > 3 ? 2 : 0), gross, deductions: ded, bonuses: bon, net: gross + bon - ded, status: i === 0 ? 'draft' : 'paid', paidOn: i === 0 ? undefined : dayStr(18 + i * 30) }
})
export const attendance = employees.map((e, i) => ({ id: e.id, days: Array.from({ length: 24 }).map((_, d) => (d % 7 === 6 ? 'off' : (i + d) % 17 === 0 ? 'absent' : (i * d) % 11 === 3 ? 'late' : 'present')) as ('present' | 'late' | 'absent' | 'off')[] }))

/* ───────── whatsapp ───────── */
export interface WaMsg { id: string; to: string; phone: string; template: 'receipt' | 'debt_reminder' | 'quotation' | 'promo' | 'po'; preview: string; status: 'queued' | 'sent' | 'delivered' | 'read' | 'failed'; time: string; amount?: number }
export const WA_TEMPLATES = [
  { id: 'receipt', name: 'Digital receipt', so: 'Rasiidka dijitaalka', body: 'Mahadsanid {{customer}}! Rasiidkaaga {{invoice}} waa ${{total}}. Hodan Fashion — Trusted by SomBill.', uses: 4812 },
  { id: 'debt_reminder', name: 'Debt reminder', so: 'Xasuusin deyn', body: 'Salaan {{customer}}, deyntaada haray waa ${{balance}}. Fadlan ku bixi EVC *712*{{merchant}}#. Mahadsanid.', uses: 642 },
  { id: 'quotation', name: 'Proforma quotation', so: 'Qiimo-sheeg', body: 'Asc {{customer}}, halkan ka eeg qiimo-sheegga {{quote}} (${{total}}), wuxuu ansax yahay ilaa {{valid}}.', uses: 219 },
  { id: 'promo', name: 'New arrivals promo', so: 'Xayaysiis alaab cusub', body: '🔥 Alaab cusub ayaa timid! {{collection}} — ka hel laamaha Hodan Fashion. Ku dhawaad 20% dhimis toddobaadkan.', uses: 1290 },
  { id: 'po', name: 'Purchase order to supplier', so: 'Dalab iibsi', body: 'Dear {{supplier}}, please find PO {{po}} attached. Kindly confirm ETA.', uses: 84 },
] as const
export const waMessages: WaMsg[] = Array.from({ length: 32 }).map((_, i) => {
  const tpl = (['receipt', 'receipt', 'debt_reminder', 'receipt', 'quotation', 'promo', 'receipt', 'debt_reminder', 'po'] as const)[i % 9]!
  const c = customers[(i * 3) % customers.length]!
  return { id: `WA-${pad(5100 - i)}`, to: tpl === 'po' ? pick(suppliers).name : c.name, phone: c.phone, template: tpl, preview: tpl === 'receipt' ? `Rasiidka INV-26${pad(4818 - i)} · $${between(20, 600)}` : tpl === 'debt_reminder' ? `Deyn haray $${c.balance || between(200, 3000)}` : tpl === 'quotation' ? `QT-26${pad(308 - i, 3)} · PDF` : tpl === 'promo' ? 'Eid collection — 20% off' : 'PO attached · PDF', status: i === 4 ? 'failed' : i < 3 ? 'queued' : i % 3 === 0 ? 'read' : i % 3 === 1 ? 'delivered' : 'sent', time: i < 6 ? `${(i + 1) * 4} min ago` : `${Math.floor(i / 2)}h ago`, amount: between(20, 600) }
})

/* ───────── approvals ───────── */
export interface Approval { id: string; kind: 'return' | 'discount' | 'transfer' | 'expense' | 'credit' | 'price'; title: string; detail: string; amount: number; by: string; branch: string; time: string; urgent: boolean }
export const approvals: Approval[] = [
  { id: 'AP-1', kind: 'return', title: 'Return · Air Max 270 (Black / 42)', detail: 'INV-264817 · Customer says wrong size, unworn with box', amount: 89, by: 'Ayaan Xasan', branch: 'hq', time: '6 min ago', urgent: true },
  { id: 'AP-2', kind: 'discount', title: '18% discount on wholesale order', detail: 'Barwaaqo Shoes Wholesale · 6 cartons Stan Smith', amount: 1240, by: 'Ismaaciil Jaamac', branch: 'hq', time: '22 min ago', urgent: false },
  { id: 'AP-3', kind: 'transfer', title: 'Transfer 48 pairs → Hargeisa', detail: 'TR-26095 · Central Warehouse → Hargeisa Center', amount: 3420, by: 'Ruqiya Cismaan', branch: 'hargeisa', time: '1h ago', urgent: false },
  { id: 'AP-4', kind: 'expense', title: 'Expense · Generator repair', detail: 'EXP-311 · Garowe Mall · receipt attached', amount: 260, by: 'Faadumo Jaamac', branch: 'garowe', time: '2h ago', urgent: false },
  { id: 'AP-5', kind: 'credit', title: 'Raise credit limit to $20,000', detail: 'Bosaso Port Traders · current balance $14,820', amount: 20000, by: 'Hibo Yuusuf', branch: 'bakaara', time: '3h ago', urgent: true },
  { id: 'AP-6', kind: 'return', title: 'Size exchange · Silk Abaya M → L', detail: 'INV-264809 · same price, 1-click exchange', amount: 0, by: 'Sahra Nuur', branch: 'bakaara', time: '4h ago', urgent: false },
  { id: 'AP-7', kind: 'price', title: 'Price change · Chelsea Boot', detail: '$74 → $79 across all branches', amount: 79, by: 'Yusuf Daahir', branch: 'wh', time: '5h ago', urgent: false },
]

/* ───────── notifications ───────── */
export type NotifKind = 'sale' | 'stock' | 'payment' | 'approval' | 'system'
export interface Notif { id: string; kind: NotifKind; title: string; body: string; time: string; read: boolean }
export const seedNotifications: Notif[] = [
  { id: 'n1', kind: 'approval', title: 'Return needs approval', body: 'Ayaan Xasan requested a return on INV-264817 ($89).', time: '6 min ago', read: false },
  { id: 'n2', kind: 'stock', title: 'Low stock · Air Force 1 Low', body: 'Only 9 pairs left across Hodan HQ and Bakaara.', time: '18 min ago', read: false },
  { id: 'n3', kind: 'sale', title: 'Big wholesale sale', body: 'Bosaso Port Traders bought 12 cartons — $6,480.', time: '41 min ago', read: false },
  { id: 'n4', kind: 'payment', title: 'Debt payment received', body: 'Xamar Fashion Center paid $2,500 via EVC Plus.', time: '1h ago', read: false },
  { id: 'n5', kind: 'stock', title: 'Transfer arrived', body: 'TR-26094 received at Garowe Mall (36 items).', time: '2h ago', read: true },
  { id: 'n6', kind: 'system', title: 'Daily backup complete', body: 'All 4 branches synced to SomBill Cloud.', time: '3h ago', read: true },
  { id: 'n7', kind: 'payment', title: 'Supplier invoice due', body: 'Guangzhou Footwear Co. — $8,200 due in 3 days.', time: '5h ago', read: true },
  { id: 'n8', kind: 'sale', title: 'Shift closed', body: 'Bashiir Cali closed shift · variance $0.00 ✓', time: '7h ago', read: true },
]
export const liveFeedTemplates: { kind: NotifKind; title: string; text: (n: string) => string }[] = [
  { kind: 'sale', title: 'New sale', text: (n) => `${n} — new sale completed at Hodan HQ` },
  { kind: 'payment', title: 'Payment received', text: (n) => `${n} paid via EVC Plus` },
  { kind: 'stock', title: 'Stock alert', text: (n) => `${n} dropped below reorder level` },
  { kind: 'approval', title: 'Approval request', text: (n) => `Discount request for ${n}` },
]

/* ───────── activity log ───────── */
export interface Activity { id: string; time: string; date: string; user: string; action: string; target: string; module: string; ip: string; device: string; severity: 'info' | 'warning' | 'critical' }
const ACTS: [string, string, Activity['severity']][] = [
  ['Completed sale', 'Sales', 'info'], ['Approved return', 'Sales', 'info'], ['Changed price', 'Products', 'warning'], ['Adjusted stock', 'Inventory', 'warning'], ['Logged in', 'Auth', 'info'], ['Deleted draft PO', 'Purchasing', 'warning'],
  ['Opened shift', 'POS', 'info'], ['Closed shift (variance -$12)', 'POS', 'critical'], ['Exported P&L (PDF)', 'Reports', 'info'], ['Changed permissions', 'Staff', 'critical'], ['Sent debt reminder', 'WhatsApp', 'info'], ['Recorded expense', 'Expenses', 'info'],
]
export const activity: Activity[] = Array.from({ length: 40 }).map((_, i) => {
  const [action, module, severity] = ACTS[i % ACTS.length]!
  return { id: `ACT-${pad(88000 - i, 5)}`, time: `${pad(21 - (i % 13), 2)}:${pad(between(0, 59), 2)}`, date: dayStr(Math.floor(i / 8)), user: pick(employees).name, action, target: module === 'Sales' ? `INV-26${pad(4818 - i)}` : module === 'Products' ? pick(products).name : module === 'Inventory' ? `ADJ-${pad(400 - i, 3)}` : module === 'Staff' ? pick(employees).name : '—', module, ip: `102.68.${between(1, 254)}.${between(1, 254)}`, device: pick(['Chrome · Windows', 'POS Terminal #2', 'Android · Samsung A54', 'Safari · iPhone', 'POS Terminal #1']), severity }
})
