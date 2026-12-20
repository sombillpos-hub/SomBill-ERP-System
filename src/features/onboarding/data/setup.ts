/* Static configuration for the SomBill onboarding / setup wizard (bilingual). */
import type { LucideIcon } from 'lucide-react'
import {
  Building2, GitBranch, Coins, Percent, Users, PackagePlus, Boxes, Wallet, Receipt, Rocket,
} from 'lucide-react'

export type Bi = { so: string; en: string }
export const bi = (so: string, en: string): Bi => ({ so, en })

export type StepKey = 'company' | 'branches' | 'currency' | 'tax' | 'team' | 'catalog' | 'stock' | 'payments' | 'receipts' | 'golive'

export const STEPS: { key: StepKey; icon: LucideIcon; tone: string; title: Bi; short: Bi; desc: Bi; mins: number; required: boolean }[] = [
  { key: 'company', icon: Building2, tone: '', title: bi('Xogta Shirkadda', 'Company profile'), short: bi('Shirkadda', 'Company'), desc: bi('Magaca, astaanta (logo), cinwaanka iyo diiwaangelinta ganacsiga.', 'Name, logo, address and legal registration.'), mins: 2, required: true },
  { key: 'branches', icon: GitBranch, tone: 'c-info', title: bi('Laamaha & Bakhaarada', 'Branches & warehouses'), short: bi('Laamaha', 'Branches'), desc: bi('Dukaamada, bakhaarada iyo POS terminals-ka laan kasta.', 'Shops, warehouses and POS terminals per location.'), mins: 2, required: true },
  { key: 'currency', icon: Coins, tone: 'c-warning', title: bi('Lacagaha & Sarrifka', 'Currencies & exchange'), short: bi('Lacagaha', 'Currencies'), desc: bi('USD + Shilin Soomaali, sicirka sarrifka iyo isku-soo-koobidda.', 'USD + Somali Shilling, exchange rate and rounding.'), mins: 1, required: true },
  { key: 'tax', icon: Percent, tone: 'c-violet', title: bi('Canshuurta & Xisaabaadka', 'Tax & accounting'), short: bi('Canshuurta', 'Tax'), desc: bi('Canshuurta iibka, Sakada iyo Chart of Accounts-ka bilowga.', 'Sales tax, Zakat and your starter Chart of Accounts.'), mins: 1, required: false },
  { key: 'team', icon: Users, tone: 'c-success', title: bi('Shaqaalaha & Doorarka', 'Team & roles'), short: bi('Shaqaalaha', 'Team'), desc: bi('Ku dar shaqaalaha, doorkooda, laantooda iyo PIN-ka POS.', 'Add staff, their role, branch and POS PIN.'), mins: 3, required: true },
  { key: 'catalog', icon: PackagePlus, tone: '', title: bi('Alaabta (Catalog)', 'Product catalog'), short: bi('Alaabta', 'Catalog'), desc: bi('Soo geli CSV ama gacanta ku dar — cabbirro, midabyo iyo SKU.', 'Import a CSV or add by hand — sizes, colours and SKUs.'), mins: 5, required: true },
  { key: 'stock', icon: Boxes, tone: 'c-info', title: bi('Stock-ga Bilowga', 'Opening stock'), short: bi('Stock-ga', 'Stock'), desc: bi('Tirada alaabta ee laan kasta maalinta aad bilaabayso.', 'Quantities on hand per branch on day one.'), mins: 4, required: false },
  { key: 'payments', icon: Wallet, tone: 'c-success', title: bi('Hababka Lacag-bixinta', 'Payment methods'), short: bi('Lacag-bixin', 'Payments'), desc: bi('Cash, EVC Plus, Zaad, eDahab, Sahal iyo bangiyada.', 'Cash, EVC Plus, Zaad, eDahab, Sahal and banks.'), mins: 2, required: true },
  { key: 'receipts', icon: Receipt, tone: 'c-warning', title: bi('Rasiidka & WhatsApp', 'Receipts & WhatsApp'), short: bi('Rasiidka', 'Receipts'), desc: bi('Naqshadda rasiidka iyo dirista tooska ah ee WhatsApp.', 'Receipt design and automatic WhatsApp sending.'), mins: 2, required: false },
  { key: 'golive', icon: Rocket, tone: 'c-danger', title: bi('Hubinta & Bilaabidda', 'Go-live checklist'), short: bi('Bilaab', 'Go live'), desc: bi('Dib u eeg wax walba, samee iib tijaabo ah, kadibna shid!', 'Review everything, run a test sale, then launch!'), mins: 2, required: true },
]

export const BUSINESS_TYPES: { key: string; emoji: string; label: Bi; sizes: string[]; colors: string[]; cats: string[] }[] = [
  { key: 'fashion', emoji: '👗', label: bi('Dhar & Boutique', 'Fashion & boutique'), sizes: ['S', 'M', 'L', 'XL'], colors: ['Madow', 'Caddaan', 'Buluug'], cats: ['Shaati', 'Surwaal', 'Cabaayad', 'Jaakad'] },
  { key: 'shoes', emoji: '👟', label: bi('Kabo', 'Shoes'), sizes: ['39', '40', '41', '42', '43', '44'], colors: ['Madow', 'Caddaan', 'Bunni'], cats: ['Sneakers', 'Kabo Rasmi ah', 'Sandal', 'Carruur'] },
  { key: 'supermarket', emoji: '🛒', label: bi('Supermarket', 'Supermarket'), sizes: [], colors: [], cats: ['Cunto', 'Cabitaan', 'Nadaafad', 'Caano'] },
  { key: 'electronics', emoji: '📱', label: bi('Elektaroonig', 'Electronics'), sizes: ['64GB', '128GB', '256GB'], colors: ['Madow', 'Lacag'], cats: ['Taleefanno', 'Qalabka', 'Kombiyuutar'] },
  { key: 'wholesale', emoji: '📦', label: bi('Jumlad', 'Wholesale'), sizes: [], colors: [], cats: ['Bariis', 'Sonkor', 'Saliid', 'Baasto'] },
  { key: 'pharmacy', emoji: '💊', label: bi('Farmashiye', 'Pharmacy'), sizes: [], colors: [], cats: ['Daawooyin', 'Fiitamiin', 'Daryeel'] },
  { key: 'hardware', emoji: '🔧', label: bi('Qalabka Dhismaha', 'Hardware'), sizes: [], colors: [], cats: ['Sibidh', 'Bir', 'Rinji', 'Korontada'] },
  { key: 'restaurant', emoji: '☕', label: bi('Makhaayad', 'Restaurant'), sizes: ['Yar', 'Dhexe', 'Weyn'], colors: [], cats: ['Cuntada', 'Cabitaanka', 'Macmacaan'] },
]

export const CITIES = ['Muqdisho', 'Hargeysa', 'Garoowe', 'Kismaayo', 'Boosaaso', 'Baydhabo', 'Beledweyne', 'Gaalkacyo', 'Berbera', 'Jowhar']

export const MONTHS: Bi[] = [
  bi('Janaayo', 'January'), bi('Febraayo', 'February'), bi('Maarso', 'March'), bi('Abriil', 'April'), bi('Maajo', 'May'), bi('Juun', 'June'),
  bi('Luulyo', 'July'), bi('Agoosto', 'August'), bi('Sebtembar', 'September'), bi('Oktoobar', 'October'), bi('Nofembar', 'November'), bi('Disembar', 'December'),
]

export type RoleKey = 'manager' | 'cashier' | 'accountant' | 'inventory' | 'sales'
export const ROLES: { key: RoleKey; emoji: string; hue: number; label: Bi; desc: Bi; route: string }[] = [
  { key: 'manager', emoji: '👑', hue: 8, label: bi('Maamule', 'Manager'), desc: bi('Wax walba wuu arkaa, wuu ansixiyaa.', 'Sees and approves everything.'), route: '/manager' },
  { key: 'cashier', emoji: '🧾', hue: 24, label: bi('Khasnaji', 'Cashier'), desc: bi('POS, rasiidka, shift-ka iyo celinta.', 'POS, receipts, shifts and returns.'), route: '/cashier' },
  { key: 'accountant', emoji: '📊', hue: 220, label: bi('Xisaabiye', 'Accountant'), desc: bi('Journals, kharashka, mushaharka, warbixinnada.', 'Journals, expenses, payroll, statements.'), route: '/accountant' },
  { key: 'inventory', emoji: '📦', hue: 160, label: bi('Maamulaha Bakhaarka', 'Inventory manager'), desc: bi('Stock, wareejin, iibsasho, alaab-qeybiye.', 'Stock, transfers, purchasing, suppliers.'), route: '/inventory' },
  { key: 'sales', emoji: '🤝', hue: 270, label: bi('Iibiye Jumlad', 'Sales person'), desc: bi('Dalabyada jumlada, qiimo-sheeg, CRM.', 'Wholesale orders, quotations, CRM.'), route: '/sales' },
]

export const PERMS: { key: string; label: Bi; v: Record<RoleKey, 0 | 1 | 2> }[] = [
  { key: 'pos', label: bi('POS & iibka', 'POS & selling'), v: { manager: 2, cashier: 2, accountant: 0, inventory: 0, sales: 1 } },
  { key: 'cost', label: bi('Arag qiimaha kharashka', 'See cost price'), v: { manager: 2, cashier: 0, accountant: 2, inventory: 2, sales: 0 } },
  { key: 'disc', label: bi('Qiimo-dhimis', 'Discounts'), v: { manager: 2, cashier: 1, accountant: 0, inventory: 0, sales: 1 } },
  { key: 'stock', label: bi('Wax ka beddel stock', 'Adjust stock'), v: { manager: 2, cashier: 0, accountant: 0, inventory: 2, sales: 0 } },
  { key: 'po', label: bi('Dalab iibsasho (PO)', 'Purchase orders'), v: { manager: 2, cashier: 0, accountant: 1, inventory: 2, sales: 0 } },
  { key: 'journal', label: bi('Journals & Ledger', 'Journals & ledger'), v: { manager: 2, cashier: 0, accountant: 2, inventory: 0, sales: 0 } },
  { key: 'payroll', label: bi('Mushaharka', 'Payroll'), v: { manager: 2, cashier: 0, accountant: 2, inventory: 0, sales: 0 } },
  { key: 'reports', label: bi('Warbixinnada maaliyadda', 'Financial reports'), v: { manager: 2, cashier: 0, accountant: 2, inventory: 1, sales: 1 } },
  { key: 'staff', label: bi('Maamul shaqaalaha', 'Manage staff'), v: { manager: 2, cashier: 0, accountant: 0, inventory: 0, sales: 0 } },
]

export type PayKey = 'cash' | 'evc' | 'zaad' | 'edahab' | 'sahal' | 'premier' | 'dahabshiil' | 'salaam' | 'card' | 'credit'
export const PAY_METHODS: { key: PayKey; name: string; kind: 'cash' | 'mobile' | 'bank' | 'other'; color: string; color2: string; operator: Bi; prefix?: string; ledger: string }[] = [
  { key: 'cash', name: 'Cash', kind: 'cash', color: '#22D39A', color2: '#0B7A55', operator: bi('Lacag caddaan ah (USD/SOS)', 'Physical cash (USD/SOS)'), ledger: '1010 Cash on Hand' },
  { key: 'evc', name: 'EVC Plus', kind: 'mobile', color: '#2FA3FF', color2: '#0B4FA8', operator: bi('Hormuud Telecom', 'Hormuud Telecom'), prefix: '*712*', ledger: '1031 EVC Plus Wallet' },
  { key: 'zaad', name: 'Zaad', kind: 'mobile', color: '#22C55E', color2: '#116B32', operator: bi('Telesom', 'Telesom'), prefix: '*220*', ledger: '1032 Zaad Wallet' },
  { key: 'edahab', name: 'eDahab', kind: 'mobile', color: '#FFC43D', color2: '#B07A00', operator: bi('Somtel', 'Somtel'), prefix: '*110*', ledger: '1033 eDahab Wallet' },
  { key: 'sahal', name: 'Sahal', kind: 'mobile', color: '#F45B9A', color2: '#9C1452', operator: bi('Golis Telecom', 'Golis Telecom'), prefix: '*883*', ledger: '1034 Sahal Wallet' },
  { key: 'premier', name: 'Premier Bank', kind: 'bank', color: '#8A63F5', color2: '#4A2BA8', operator: bi('Bangi · Premier Wallet', 'Bank · Premier Wallet'), ledger: '1021 Premier Bank' },
  { key: 'dahabshiil', name: 'Dahabshil Bank', kind: 'bank', color: '#3DD6C6', color2: '#0B7A70', operator: bi('Bangi · eDahab / transfer', 'Bank · transfer'), ledger: '1022 Dahabshil Bank' },
  { key: 'salaam', name: 'Salaam Bank', kind: 'bank', color: '#5B9BFF', color2: '#2350B8', operator: bi('Bangi', 'Bank'), ledger: '1023 Salaam Bank' },
  { key: 'card', name: 'Visa / Mastercard', kind: 'other', color: '#FF8A65', color2: '#B5163A', operator: bi('Kaarka (POS machine)', 'Card terminal'), ledger: '1040 Card Clearing' },
  { key: 'credit', name: 'Deyn (Credit)', kind: 'other', color: '#FC8321', color2: '#BC0007', operator: bi('Iib deyn ah — Accounts Receivable', 'Credit sale — Accounts Receivable'), ledger: '1100 Accounts Receivable' },
]

export const COA_TEMPLATES: { key: string; label: Bi; desc: Bi; count: number; groups: { code: string; name: string; n: number }[] }[] = [
  { key: 'retail', label: bi('Tafaariiq caadi ah', 'Standard retail'), desc: bi('Ku habboon dukaamada & supermarket-yada.', 'For shops & supermarkets.'), count: 48, groups: [{ code: '1000', name: 'Assets', n: 14 }, { code: '2000', name: 'Liabilities', n: 8 }, { code: '3000', name: 'Equity', n: 4 }, { code: '4000', name: 'Revenue', n: 6 }, { code: '5000', name: 'Expenses', n: 16 }] },
  { key: 'fashion', label: bi('Dhar & Kabo (variants)', 'Fashion & footwear'), desc: bi('COGS gooni ah, celin & beddel cabbir.', 'Separate COGS, returns & size exchanges.'), count: 56, groups: [{ code: '1000', name: 'Assets', n: 16 }, { code: '2000', name: 'Liabilities', n: 9 }, { code: '3000', name: 'Equity', n: 4 }, { code: '4000', name: 'Revenue', n: 9 }, { code: '5000', name: 'Expenses', n: 18 }] },
  { key: 'wholesale', label: bi('Jumlad & Qaybin', 'Wholesale & distribution'), desc: bi('Deymaha macaamiisha, landed cost, carton.', 'Customer credit, landed cost, cartons.'), count: 62, groups: [{ code: '1000', name: 'Assets', n: 18 }, { code: '2000', name: 'Liabilities', n: 11 }, { code: '3000', name: 'Equity', n: 4 }, { code: '4000', name: 'Revenue', n: 8 }, { code: '5000', name: 'Expenses', n: 21 }] },
  { key: 'custom', label: bi('Anigu samaynayaa', 'I\'ll build my own'), desc: bi('Ku bilow madhan ama soo geli Excel.', 'Start blank or import from Excel.'), count: 0, groups: [] },
]

/** Example CSV the importer ships with (also downloadable as a template). */
export const SAMPLE_CSV = `name,category,brand,cost,price,sizes,colors,barcode
Nike Air Max 90,Sneakers,Nike,38,65,40|41|42|43|44,Madow|Caddaan,
Adidas Samba OG,Sneakers,Adidas,42,72,40|41|42|43,Caddaan|Madow,
Clarks Desert Boot,Kabo Rasmi ah,Clarks,35,58,41|42|43|44,Bunni,
Bata Comfit Sandal,Sandal,Bata,9,18,39|40|41|42|43,Bunni|Madow,
Puma Kids Runner,Carruur,Puma,14,26,28|30|32|34,Buluug|Casaan,
Cabaayad Dubai Premium,Cabaayad,Al Noor,22,45,S|M|L|XL,Madow,
Shaati Linen Men,Shaati,Zara,11,24,M|L|XL,Caddaan|Buluug,
Surwaal Jeans Slim,Surwaal,Levi's,16,34,30|32|34|36,Buluug,
Jaakad Harag ah,Jaakad,Zara,48,95,M|L|XL,Madow|Bunni,
Converse Chuck 70,,Converse,30,,40|41|42,Madow,
Vans Old Skool,Sneakers,Vans,-5,55,40|41|42,Madow,`

export const BANK_SWIFT: Record<string, string> = { premier: 'PRBKSOS2', dahabshiil: 'DABOSOS2', salaam: 'SALMSOMO' }

export const TIMEZONES = ['Africa/Mogadishu (EAT, UTC+3)', 'Africa/Nairobi (EAT, UTC+3)', 'Africa/Djibouti (EAT, UTC+3)', 'Asia/Dubai (GST, UTC+4)']
