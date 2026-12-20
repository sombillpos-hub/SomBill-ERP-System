/* Static marketing content for the SomBill public website (bilingual). */
import type { LucideIcon } from 'lucide-react'
import {
  ShoppingCart, Building2, Calculator, FileText, Users, MessageCircle, Boxes, Truck, BarChart3, Bell, ShieldCheck,
  Crown, Briefcase, Wallet, BookOpen, Package, TrendingUp, Store, Footprints, Smartphone, Warehouse, Pill, Hammer,
  Shirt, Sofa, Coffee, Car, Gem, Baby,
} from 'lucide-react'

export type Bi = { so: string; en: string }
export const bi = (so: string, en: string): Bi => ({ so, en })

export const CONTACT = {
  phone: '+252 61 555 0100',
  phoneHref: 'tel:+252615550100',
  whatsapp: '+252 61 555 0100',
  whatsappHref: 'https://wa.me/252615550100?text=Salaan%20SomBill%2C%20waxaan%20rabaa%20demo',
  email: 'hello@sombill.so',
  address: bi('Wadada Maka Al-Mukarama, Muqdisho, Soomaaliya', 'Maka Al-Mukarama Rd, Mogadishu, Somalia'),
  hours: bi('Sabti – Khamiis · 8:00 – 20:00', 'Sat – Thu · 8:00 AM – 8:00 PM'),
}

export const INDUSTRIES: { icon: LucideIcon; label: Bi }[] = [
  { icon: Store, label: bi('Tafaariiq & Supermarket', 'Retail & Supermarkets') },
  { icon: Footprints, label: bi('Kabo & Dhar', 'Shoes & Fashion') },
  { icon: Smartphone, label: bi('Elektaroonig', 'Electronics') },
  { icon: Warehouse, label: bi('Jumlad', 'Wholesale') },
  { icon: Pill, label: bi('Farmashiye', 'Pharmacy') },
  { icon: Hammer, label: bi('Qalabka Dhismaha', 'Hardware') },
  { icon: Shirt, label: bi('Boutique & Cabaayado', 'Boutiques & Abayas') },
  { icon: Sofa, label: bi('Alaabta Guriga', 'Furniture & Home') },
  { icon: Coffee, label: bi('Makhaayado & Kafateeriyo', 'Cafés & Restaurants') },
  { icon: Car, label: bi('Qalabka Gaadiidka', 'Auto Parts') },
  { icon: Gem, label: bi('Dahab & Saacado', 'Jewelry & Watches') },
  { icon: Baby, label: bi('Carruurta & Ciyaaraha', 'Kids & Toys') },
]

export type ModuleKey = 'pos' | 'branch' | 'purchasing' | 'wholesale' | 'accounting' | 'hr' | 'whatsapp' | 'notifications' | 'reports'
export const MODULES: { key: ModuleKey; icon: LucideIcon; tone: string; title: Bi; short: Bi; long: Bi; points: Bi[]; stat: { v: string; l: Bi } }[] = [
  {
    key: 'pos', icon: ShoppingCart, tone: '', title: bi('POS & Shifts', 'POS & Shifts'),
    short: bi('Iib degdeg ah, barcode, Mobile Money iyo shifts xisaabsan.', 'Lightning checkout, barcode, Mobile Money and accountable shifts.'),
    long: bi('Terminal-ka iibka ee SomBill wuxuu loo dhisay safka dheer: scan barcode/QR, F2/F4/F8 shortcuts, hold & resume cart, kala qaybinta lacag-bixinta (Cash + EVC Plus + Sahal + eDahab), iyo rasiid la daabaco ama WhatsApp loo diro. Shift kasta wuxuu leeyahay furitaan, xidhitaan iyo tirin khasnad.',
      'The SomBill sales terminal is built for long queues: barcode/QR scan, F2/F4/F8 shortcuts, hold & resume carts, split payments (Cash + EVC Plus + Sahal + eDahab), and receipts printed or sent on WhatsApp. Every shift has an opening float, close-out and cash count.'),
    points: [bi('Scan barcode & QR kamarad ama scanner', 'Barcode & QR via camera or scanner'), bi('Hold / Resume carts aan xad lahayn', 'Unlimited hold / resume carts'), bi('Ansixinta maamulaha (override PIN)', 'Manager override PIN'), bi('Celin & beddelid cabbir 1-click', '1-click returns & size exchange'), bi('Shaashadda macmiilka (customer display)', 'Customer-facing display'), bi('Rasiid thermal 80mm + WhatsApp', '80mm thermal + WhatsApp receipts')],
    stat: { v: '3.2s', l: bi('celcelis iib kasta', 'average per sale') },
  },
  {
    key: 'branch', icon: Building2, tone: 'c-info', title: bi('Laamo Badan & U-wareejin', 'Multi-Branch Inventory & Transfers'),
    short: bi('Bakhaarro iyo laamo badan oo hal shaashad laga maamulo.', 'Every branch and warehouse, one live stock picture.'),
    long: bi('La soco stock-ga laan kasta iyo bakhaar kasta waqti dhab ah. U-wareeji alaab laamaha dhexdooda adigoo isticmaalaya pick-list, scan iyo xaqiijin helitaan. Variants (cabbir/midab), bins, tirin stock iyo quarantine alaabta dhaawacantay.',
      'Track stock in every branch and warehouse in real time. Move goods between locations with pick-lists, scanning and receipt confirmation. Variants (size/colour), bins, cycle counts and damaged-goods quarantine.'),
    points: [bi('Stock waqti dhab ah laan kasta', 'Real-time stock per branch'), bi('U-wareejin leh pick-list & scan', 'Transfers with pick-list & scan'), bi('Variants: cabbir × midab', 'Variants: size × colour'), bi('Khariidadda bakhaarka & bins', 'Warehouse map & bins'), bi('Tirinta stock-ga (cycle count)', 'Cycle counts'), bi('Digniinaha stock-ga yar', 'Low-stock alerts')],
    stat: { v: '∞', l: bi('laamo & bakhaarro', 'branches & warehouses') },
  },
  {
    key: 'purchasing', icon: Truck, tone: 'c-violet', title: bi('Iibsiga & Alaab-qeybiyeyaasha', 'Purchasing & Suppliers'),
    short: bi('PO, GRN, landed cost iyo scorecard alaab-qeybiye.', 'POs, GRNs, landed cost and supplier scorecards.'),
    long: bi('Samee dalab iibsi (PO), ka hel alaabta dekedda adigoo xaqiijinaya tirada, xisaabi landed cost (shixnad, canshuur, rarid), oo qiimee alaab-qeybiye kasta waqtiga keenista iyo tayada.',
      'Raise purchase orders, receive goods at the dock with quantity checks, compute landed cost (freight, duty, handling) and score every supplier on lead time and quality.'),
    points: [bi('Dalab iibsi (PO) ansixin leh', 'POs with approvals'), bi('Receiving dock & GRN', 'Receiving dock & GRN'), bi('Landed cost toos ah', 'Automatic landed cost'), bi('Scorecard alaab-qeybiye', 'Supplier scorecards'), bi('Deymaha la bixinayo (AP)', 'Accounts payable'), bi('Soo jeedinta dib-u-dalbashada', 'Reorder suggestions')],
    stat: { v: '-18%', l: bi('kharash iibsi', 'purchasing cost') },
  },
  {
    key: 'wholesale', icon: FileText, tone: 'c-warning', title: bi('Jumlad & Qiimo-sheeg', 'Wholesale & Quotations'),
    short: bi('Qiimo-sheeg → proforma → dalab hal click.', 'Quote → proforma → order in one click.'),
    long: bi('Kooxda iibka waxay sameeyaan qiimo-sheeg leh heerar carton, proforma PDF ah oo WhatsApp lagu diro, kadibna hal click ayay dalab ugu beddelaan. Xad deyn macmiil kasta, price lists iyo komishan iibiye.',
      'Sales reps build quotes with carton price tiers, send a PDF proforma on WhatsApp, then convert it to an order in one click. Per-customer credit limits, price lists and rep commissions.'),
    points: [bi('Heerarka qiimaha carton', 'Carton price tiers'), bi('Proforma PDF + WhatsApp', 'PDF proforma + WhatsApp'), bi('U beddel dalab 1-click', '1-click convert to order'), bi('Xadka deynta macmiilka', 'Customer credit limits'), bi('Pipeline kanban', 'Kanban pipeline'), bi('Komishanka iibiyaha', 'Rep commissions')],
    stat: { v: '1-click', l: bi('qiimo-sheeg → iib', 'quote → sale') },
  },
  {
    key: 'accounting', icon: Calculator, tone: 'c-success', title: bi('Xisaab Double-Entry', 'Double-Entry Accounting'),
    short: bi('Iib kasta wuxuu si toos ah u galaa buugaagta.', 'Every sale posts itself to the books.'),
    long: bi('Chart of accounts buuxa, journal entries, general ledger, AR/AP aging, isku-waafajinta bangiga & Mobile Money, miisaaniyad, Zakat iyo xidhitaanka bil-dhammaadka. P&L, Balance Sheet, Trial Balance iyo Cash Flow had iyo jeer way diyaar yihiin.',
      'Full chart of accounts, journals, general ledger, AR/AP aging, bank & Mobile Money reconciliation, budgets, Zakat and month-end close. P&L, Balance Sheet, Trial Balance and Cash Flow are always ready.'),
    points: [bi('Journal-yo toos ah oo isku dheelitiran', 'Auto-balanced journals'), bi('Isku-waafajinta EVC / bangiga', 'EVC & bank reconciliation'), bi('AR / AP aging', 'AR / AP aging'), bi('Xisaabinta Zakat', 'Zakat calculation'), bi('Miisaaniyad vs dhab', 'Budget vs actual'), bi('Xidhitaanka bil-dhammaadka', 'Month-end close')],
    stat: { v: '0', l: bi('khalad isku-dheelitir', 'unbalanced entries') },
  },
  {
    key: 'hr', icon: Users, tone: 'c-info', title: bi('HR & Mushahar', 'HR & Payroll'),
    short: bi('Shaqaale, joogitaan, mushahar iyo payslips.', 'Staff, attendance, payroll and payslips.'),
    long: bi('Diiwaan shaqaale, doorar iyo ogolaansho, joogitaan, horumarin mushahar (advance), gunno iyo jarid, iyo payslips PDF ah. Mushaharku wuxuu si toos ah u galaa xisaabaadka.',
      'Staff records, roles and permissions, attendance, salary advances, bonuses and deductions, and PDF payslips. Payroll posts straight into accounting.'),
    points: [bi('Doorar & ogolaansho (RBAC)', 'Roles & permissions (RBAC)'), bi('Joogitaan & shifts', 'Attendance & shifts'), bi('Advance & jarid', 'Advances & deductions'), bi('Payslip PDF', 'PDF payslips'), bi('Mushahar → xisaab toos', 'Payroll → ledger'), bi('Waxqabadka shaqaalaha', 'Staff performance')],
    stat: { v: '5 min', l: bi('mushaharka bisha', 'monthly payroll') },
  },
  {
    key: 'whatsapp', icon: MessageCircle, tone: 'c-success', title: bi('WhatsApp Isku-xidh', 'WhatsApp Integration'),
    short: bi('Rasiid, proforma iyo xasuusin deyn WhatsApp.', 'Receipts, proformas and payment reminders on WhatsApp.'),
    long: bi('U dir rasiidka, proforma-da iyo bayaanka deynta si toos ah WhatsApp-ka macmiilka. Broadcast ololeyaal, template-yo la ansixiyay iyo xasuusin lacag-bixin otomaatig ah.',
      'Send receipts, proformas and statements straight to the customer\'s WhatsApp. Broadcast campaigns, approved templates and automatic payment reminders.'),
    points: [bi('Rasiid WhatsApp', 'WhatsApp receipts'), bi('Xasuusin deyn otomaatig', 'Auto debt reminders'), bi('Broadcast ololeyaal', 'Broadcast campaigns'), bi('Template-yo', 'Message templates'), bi('Inbox wadaag ah', 'Shared inbox'), bi('Warbixinta gaarsiinta', 'Delivery reports')],
    stat: { v: '98%', l: bi('heerka akhriska', 'open rate') },
  },
  {
    key: 'notifications', icon: Bell, tone: 'c-danger', title: bi('Ogeysiisyo Waqti Dhab ah', 'Real-Time Alerts'),
    short: bi('Stock yar, ansixin, iib weyn — isla markiiba.', 'Low stock, approvals, big sales — instantly.'),
    long: bi('Ogeysiisyo live ah oo ku yimaada dashboard-ka, email iyo WhatsApp: stock dhammaanaya, codsiyo ansixin, iib weyn, khasnad aan isku dheelitirnayn iyo subscription dhacaya.',
      'Live alerts in the dashboard, email and WhatsApp: stock running out, approval requests, large sales, unbalanced drawers and expiring subscriptions.'),
    points: [bi('Realtime (Supabase)', 'Realtime (Supabase)'), bi('Xeerar la habeyn karo', 'Custom rules'), bi('Heerar: xog / digniin / halis', 'Levels: info / warning / critical'), bi('Email + WhatsApp', 'Email + WhatsApp'), bi('Saacadaha aamusnaanta', 'Quiet hours'), bi('Ogeysiis door kasta', 'Per-role routing')],
    stat: { v: '<1s', l: bi('gaarsiin', 'delivery') },
  },
  {
    key: 'reports', icon: BarChart3, tone: 'c-violet', title: bi('Warbixinno & BI', 'Reports & BI'),
    short: bi('PDF, Excel & CSV hal click.', 'PDF, Excel & CSV in one click.'),
    long: bi('In ka badan 40 warbixinood: iibka, faa\'iidada alaab kasta, stock-ga dhintay, P&L, Balance Sheet, cashier performance iyo in ka badan. Dhammaan waxaa loo dhoofin karaa PDF, Excel ama CSV.',
      '40+ reports: sales, product profitability, dead stock, P&L, Balance Sheet, cashier performance and more. Everything exports to PDF, Excel or CSV.'),
    points: [bi('40+ warbixinood diyaar ah', '40+ ready reports'), bi('PDF · Excel · CSV', 'PDF · Excel · CSV'), bi('Faa\'iidada alaab kasta', 'Per-product margin'), bi('Dead-stock & aging', 'Dead-stock & aging'), bi('Jadwal email ah', 'Scheduled email'), bi('Isbarbardhig laamaha', 'Branch comparison')],
    stat: { v: '40+', l: bi('warbixinno', 'reports') },
  },
]

export type RoleKey = 'super-admin' | 'manager' | 'cashier' | 'accountant' | 'inventory' | 'sales'
export const ROLES: { key: RoleKey; icon: LucideIcon; title: Bi; who: Bi; desc: Bi; caps: Bi[]; shot: string; kpi: { v: string; l: Bi }[] }[] = [
  { key: 'super-admin', icon: Crown, title: bi('Super Admin', 'Super Admin'), who: bi('Milkiilaha platform-ka', 'Platform owner'),
    desc: bi('Maamul dhammaan shirkadaha (tenants), subscriptions, dalabyada demo iyo caafimaadka nidaamka hal xarun.', 'Run every tenant, subscription, demo inquiry and system health check from one command deck.'),
    caps: [bi('Organizations & plans', 'Organizations & plans'), bi('MRR & churn analytics', 'MRR & churn analytics'), bi('Inquiries realtime', 'Realtime inquiries'), bi('Audit log & health', 'Audit log & health')],
    shot: '/shots/super-admin.jpg', kpi: [{ v: '$48.2K', l: bi('MRR', 'MRR') }, { v: '312', l: bi('Shirkado', 'Tenants') }, { v: '99.98%', l: bi('Uptime', 'Uptime') }] },
  { key: 'manager', icon: Briefcase, title: bi('Maamule / Milkiile', 'Manager / Owner'), who: bi('Milkiilaha ganacsiga', 'Business owner'),
    desc: bi('Arag dhammaan laamaha, ansixi codsiyada, la soco faa\'iidada, shaqaalaha iyo stock-ga — dhammaan hal meel.', 'See every branch, approve requests, track profit, staff and stock — all in one place.'),
    caps: [bi('Xarunta ansixinta', 'Approvals center'), bi('Magaalada laamaha 3D', '3D branch city'), bi('Iib, kharash, faa\'iido', 'Sales, expenses, profit'), bi('HR & WhatsApp', 'HR & WhatsApp')],
    shot: '/shots/manager.jpg', kpi: [{ v: '$96K', l: bi('Iibka bisha', 'Monthly sales') }, { v: '4', l: bi('Laamo', 'Branches') }, { v: '36.2%', l: bi('Faa\'iido', 'Margin') }] },
  { key: 'cashier', icon: ShoppingCart, title: bi('Khasnaji', 'Cashier'), who: bi('Miiska iibka', 'Front counter'),
    desc: bi('POS aad u dhakhso badan oo leh scan, shortcuts, Mobile Money, hold carts iyo xidhitaan shift oo tirin leh.', 'A blazing POS with scanning, shortcuts, Mobile Money, held carts and a counted shift close.'),
    caps: [bi('F2 / F4 / F8 shortcuts', 'F2 / F4 / F8 shortcuts'), bi('Cash + EVC + Sahal', 'Cash + EVC + Sahal'), bi('Celin & beddelid', 'Returns & exchanges'), bi('Shift & khasnad', 'Shift & cash drawer')],
    shot: '/shots/cashier.jpg', kpi: [{ v: '82', l: bi('Iib maanta', 'Sales today') }, { v: '3.2s', l: bi('Iib kasta', 'Per sale') }, { v: '$0', l: bi('Farqi khasnad', 'Drawer variance') }] },
  { key: 'accountant', icon: BookOpen, title: bi('Xisaabiye', 'Accountant'), who: bi('Maaliyadda', 'Finance'),
    desc: bi('Double-entry buuxa, isku-waafajin bangi & EVC, mushahar, Zakat iyo xidhitaan bil-dhammaad oo hagaagsan.', 'Full double-entry, bank & EVC reconciliation, payroll, Zakat and a clean month-end close.'),
    caps: [bi('Journals & ledger', 'Journals & ledger'), bi('P&L · Balance Sheet', 'P&L · Balance Sheet'), bi('Bank & Mobile Money', 'Bank & Mobile Money'), bi('Zakat & miisaaniyad', 'Zakat & budgets')],
    shot: '/shots/accountant.jpg', kpi: [{ v: '$26.2K', l: bi('Faa\'iido saafi', 'Net profit') }, { v: '100%', l: bi('Isku-dheelitiran', 'Balanced') }, { v: '2 day', l: bi('Xidhitaan', 'Close') }] },
  { key: 'inventory', icon: Package, title: bi('Maamulaha Bakhaarka', 'Inventory Manager'), who: bi('Bakhaarka & stock-ga', 'Warehouse & stock'),
    desc: bi('Stock, u-wareejin, helitaan alaab, tirin, khariidad bakhaar iyo digniino dib-u-dalbasho.', 'Stock, transfers, goods receiving, counts, a warehouse map and reorder alerts.'),
    caps: [bi('Receiving dock & GRN', 'Receiving dock & GRN'), bi('Khariidad bakhaar 3D', '3D warehouse map'), bi('Cycle counts scan', 'Scan cycle counts'), bi('Dead-stock & sizes', 'Dead-stock & sizes')],
    shot: '/shots/inventory.jpg', kpi: [{ v: '12.4K', l: bi('Unug stock', 'Units') }, { v: '99.2%', l: bi('Saxnaanta', 'Accuracy') }, { v: '8', l: bi('Stock yar', 'Low stock') }] },
  { key: 'sales', icon: TrendingUp, title: bi('Iibiye', 'Sales Person'), who: bi('Jumlad & macaamiil', 'Wholesale & clients'),
    desc: bi('Dalabyo jumlad, qiimo-sheeg, pipeline kanban, CRM macaamiil, WhatsApp outreach iyo komishan.', 'Wholesale orders, quotations, kanban pipeline, customer CRM, WhatsApp outreach and commission.'),
    caps: [bi('Order builder cartons', 'Carton order builder'), bi('Proforma PDF', 'Proforma PDF'), bi('Pipeline kanban', 'Kanban pipeline'), bi('Komishan & hadaf', 'Commission & targets')],
    shot: '/shots/sales.jpg', kpi: [{ v: '$71K', l: bi('Hadafka bisha', 'Monthly target') }, { v: '83%', l: bi('La gaadhay', 'Achieved') }, { v: '24', l: bi('Deals furan', 'Open deals') }] },
]

export type PlanKey = 'starter' | 'pro' | 'enterprise'
export const PLANS: { key: PlanKey; name: string; price: number; tag: Bi; popular?: boolean; limits: { branches: string; users: string; products: string }; features: Bi[] }[] = [
  { key: 'starter', name: 'Starter', price: 29, tag: bi('Dukaan keliya oo bilaabaya', 'For a single shop getting started'),
    limits: { branches: '1', users: '3', products: '1,000' },
    features: [bi('POS + barcode + Mobile Money', 'POS + barcode + Mobile Money'), bi('Stock & alaab', 'Stock & products'), bi('Macaamiil & deyn', 'Customers & credit'), bi('Rasiid WhatsApp', 'WhatsApp receipts'), bi('Warbixinno aasaasi ah', 'Core reports'), bi('Taageero email', 'Email support')] },
  { key: 'pro', name: 'Business Pro', price: 79, popular: true, tag: bi('Ganacsi kobcaya oo laamo leh', 'For growing multi-branch businesses'),
    limits: { branches: '5', users: '25', products: '25,000' },
    features: [bi('Wax walba oo Starter ah', 'Everything in Starter'), bi('Laamo badan & u-wareejin', 'Multi-branch & transfers'), bi('Xisaab double-entry', 'Double-entry accounting'), bi('Jumlad & qiimo-sheeg', 'Wholesale & quotations'), bi('HR & mushahar', 'HR & payroll'), bi('PDF / Excel / CSV', 'PDF / Excel / CSV exports'), bi('Taageero WhatsApp mudnaan leh', 'Priority WhatsApp support')] },
  { key: 'enterprise', name: 'Enterprise', price: 199, tag: bi('Shirkado waaweyn & jumlad', 'For large chains & distributors'),
    limits: { branches: bi('Aan xad lahayn', 'Unlimited').en, users: bi('Aan xad lahayn', 'Unlimited').en, products: bi('Aan xad lahayn', 'Unlimited').en },
    features: [bi('Wax walba oo Pro ah', 'Everything in Pro'), bi('Laamo & users aan xad lahayn', 'Unlimited branches & users'), bi('API & webhooks', 'API & webhooks'), bi('Doorar gaar ah', 'Custom roles'), bi('Backup maalinle + SLA 99.9%', 'Daily backups + 99.9% SLA'), bi('Maamule xisaab gaar ah', 'Dedicated account manager'), bi('Tababar goobta lagu sameeyo', 'On-site training')] },
]

export type Cell = boolean | string | Bi
export const COMPARE: { group: Bi; rows: { label: Bi; v: [Cell, Cell, Cell] }[] }[] = [
  { group: bi('Xadka', 'Limits'), rows: [
    { label: bi('Laamo', 'Branches'), v: ['1', '5', bi('Aan xad lahayn', 'Unlimited')] },
    { label: bi('Isticmaalayaal', 'Users'), v: ['3', '25', bi('Aan xad lahayn', 'Unlimited')] },
    { label: bi('Alaab (SKU)', 'Products (SKUs)'), v: ['1,000', '25,000', bi('Aan xad lahayn', 'Unlimited')] },
    { label: bi('Bakhaarro', 'Warehouses'), v: ['—', '2', bi('Aan xad lahayn', 'Unlimited')] },
    { label: bi('Kaydinta faylasha', 'File storage'), v: ['2 GB', '25 GB', '250 GB'] },
  ] },
  { group: bi('Qaybaha', 'Modules'), rows: [
    { label: bi('POS & Shifts', 'POS & Shifts'), v: [true, true, true] },
    { label: bi('Stock & alaab', 'Inventory & products'), v: [true, true, true] },
    { label: bi('U-wareejin laamo', 'Branch transfers'), v: [false, true, true] },
    { label: bi('Iibsi & GRN', 'Purchasing & GRN'), v: [bi('Aasaasi', 'Basic'), true, true] },
    { label: bi('Jumlad & qiimo-sheeg', 'Wholesale & quotations'), v: [false, true, true] },
    { label: bi('Xisaab double-entry', 'Double-entry accounting'), v: [false, true, true] },
    { label: bi('HR & mushahar', 'HR & payroll'), v: [false, true, true] },
    { label: bi('WhatsApp', 'WhatsApp'), v: [bi('Rasiid', 'Receipts'), true, true] },
    { label: bi('Warbixinno & export', 'Reports & exports'), v: [bi('Aasaasi', 'Core'), true, true] },
    { label: bi('API & webhooks', 'API & webhooks'), v: [false, false, true] },
  ] },
  { group: bi('Amniga & taageerada', 'Security & support'), rows: [
    { label: bi('OTP 6-god ah', '6-digit OTP'), v: [true, true, true] },
    { label: bi('Audit log', 'Audit log'), v: [bi('7 maalmood', '7 days'), bi('1 sano', '1 year'), bi('Aan xad lahayn', 'Unlimited')] },
    { label: bi('Cloud backup', 'Cloud backups'), v: [bi('Toddobaadle', 'Weekly'), bi('Maalinle', 'Daily'), bi('Saacadle', 'Hourly')] },
    { label: bi('Taageero', 'Support'), v: ['Email', 'WhatsApp 24/7', bi('Maamule gaar ah', 'Dedicated manager')] },
    { label: bi('SLA', 'SLA'), v: ['—', '99.5%', '99.9%'] },
  ] },
]

export const FAQS: { q: Bi; a: Bi }[] = [
  { q: bi('Tijaabada bilaashka ah ma u baahan tahay kaadh?', 'Does the free trial need a card?'), a: bi('Maya. 14 maalmood oo buuxa ayaad isticmaali kartaa Business Pro adigoon wax lacag ah bixin. Dhammaadka waxaad dooran kartaa plan-ka kugu habboon.', 'No. You get 14 full days of Business Pro without paying anything. At the end, choose the plan that fits you.') },
  { q: bi('Ma ku shaqeeyaa EVC Plus, Sahal iyo eDahab?', 'Does it work with EVC Plus, Sahal and eDahab?'), a: bi('Haa. POS-ku wuxuu taageeraa Cash, EVC Plus, Sahal, eDahab, Premier Wallet, bangi iyo deyn — iyo kala qaybinta lacag-bixinta.', 'Yes. The POS supports Cash, EVC Plus, Sahal, eDahab, Premier Wallet, bank and credit — and split payments.') },
  { q: bi('Internet-ku haddii uu go\'o maxaa dhacaya?', 'What happens if the internet drops?'), a: bi('POS-ku wuu sii shaqeeyaa offline, iibkuna wuxuu si toos ah u sync-gareeyaa marka khadku soo laabto.', 'The POS keeps selling offline and syncs automatically when the connection returns.') },
  { q: bi('Xogtayda ma ammaan baa?', 'Is my data safe?'), a: bi('Shirkad kasta xogteeda waa go\'doon (Row-Level Security), waxaa la isticmaalaa OTP 6-god ah, audit logs, iyo backup cloud ah oo joogto ah.', 'Each company\'s data is isolated with Row-Level Security, plus 6-digit OTP, audit logs and continuous cloud backups.') },
  { q: bi('Plan-ka ma beddeli karaa goor dambe?', 'Can I change plans later?'), a: bi('Haa, kor ama hoos u beddel goor kasta. Lacagta waxaa loo xisaabiyaa maalmaha (pro-rata).', 'Yes, upgrade or downgrade anytime. Billing is pro-rated by day.') },
  { q: bi('Ma idinka caawinaysaan soo gelinta alaabta?', 'Do you help import my products?'), a: bi('Haa. Waxaan kaa soo dejinaynaa Excel/CSV, waxaanan tababar siinaynaa shaqaalahaaga — bilaash Pro iyo Enterprise.', 'Yes. We import from Excel/CSV and train your staff — free on Pro and Enterprise.') },
  { q: bi('Ma jiraa qandaraas muddo dheer ah?', 'Is there a long-term contract?'), a: bi('Maya. Bille ayaad u bixin kartaa oo joojin kartaa goor kasta. Sannadle waxaad ku kaydinaysaa 20%.', 'No. Pay monthly and cancel anytime. Go yearly and save 20%.') },
]

export const SECURITY: { icon: LucideIcon; title: Bi; desc: Bi; code: string }[] = [
  { icon: Boxes, title: bi('Go\'doominta Multi-Tenant (RLS)', 'Multi-Tenant RLS Isolation'), desc: bi('Shirkad kasta waxay ku nooshahay qolkeeda — Row-Level Security ayaa xannibaysa in xog la is-dhaafsado.', 'Every company lives in its own vault — Row-Level Security makes cross-tenant reads impossible.'), code: 'org_id = auth.org()' },
  { icon: ShieldCheck, title: bi('OTP 6-God ah', '6-Digit OTP'), desc: bi('Gelitaan laba-tallaabo ah oo leh kood 6-god ah, iyo PIN gaar ah oo khasnajiyada iyo override-ka maamulaha.', 'Two-step sign-in with a 6-digit code, plus PINs for cashiers and manager overrides.'), code: '• • • • • •' },
  { icon: FileText, title: bi('Audit Logs', 'Audit Logs'), desc: bi('Tallaabo kasta — qiimo beddel, celin, jarid — waxaa la diiwaangeliyaa: qofka, waqtiga, IP-ga.', 'Every action — price change, refund, discount — is logged with who, when and from where.'), code: 'who · what · when' },
  { icon: Wallet, title: bi('Cloud Backups', 'Cloud Backups'), desc: bi('Backup joogto ah oo la sir-qariyay (AES-256), dib-u-soo-celin waqti kasta.', 'Continuous encrypted backups (AES-256) with point-in-time restore.'), code: 'AES-256 · PITR' },
]

export const STATS: { v: number; suffix: string; prefix?: string; l: Bi }[] = [
  { v: 312, suffix: '+', l: bi('Ganacsiyo isticmaala', 'Businesses on SomBill') },
  { v: 1.8, suffix: 'M+', l: bi('Rasiid la sameeyay', 'Receipts issued') },
  { v: 640, suffix: '+', l: bi('Laamo firfircoon', 'Active branches') },
  { v: 99.98, suffix: '%', l: bi('Uptime', 'Uptime') },
]

export const TESTIMONIALS: { name: string; role: Bi; quote: Bi; hue: number }[] = [
  { name: 'Hodan Abdi Farah', role: bi('Milkiile · Hodan Fashion & Footwear', 'Owner · Hodan Fashion & Footwear'), hue: 8, quote: bi('Afar laamood ayaan hal shaashad ka maamulaa. Stock-ga laan kasta waan arkaa xitaa markaan safarka ahay.', 'I run four branches from one screen. I can see every branch\'s stock even when I\'m travelling.') },
  { name: 'Abdirahman Nuur', role: bi('Maamule · Barwaaqo Wholesale', 'Manager · Barwaaqo Wholesale'), hue: 24, quote: bi('Qiimo-sheegga ilaa dalabka hal click. Kooxdayda iibku hadda waxay diraan proforma WhatsApp 2 daqiiqo gudahood.', 'Quote to order in one click. My sales team now sends proformas on WhatsApp within two minutes.') },
  { name: 'Ifrah Cali', role: bi('Xisaabiye · Najax Pharmacy', 'Accountant · Najax Pharmacy'), hue: 340, quote: bi('Xidhitaanka bisha wuxuu iga qaadan jiray toddobaad. Hadda waa laba maalmood, EVC-guna si toos ah ayuu isku waafaqaa.', 'Month-end used to take me a week. Now it\'s two days and EVC reconciles itself.') },
]

/* ───────── optional public storefront (/collection) ───────── */
export type CatalogItem = { id: string; name: string; cat: string; price: number; was?: number; emoji: string; hue: number; sizes: string[]; colors: string[]; stock: number; rating: number; desc: Bi }
export const CATALOG: CatalogItem[] = [
  { id: 'hf-1035', name: 'Silk Abaya Premium', cat: 'Abaya', price: 68, was: 85, emoji: '🧕', hue: 340, sizes: ['S', 'M', 'L', 'XL'], colors: ['#1c0f0c', '#5b1f2b', '#2d3a5e'], stock: 142, rating: 4.9, desc: bi('Cabaayad xariir ah oo tolmo gacan leh, jilicsan oo neecaw leh.', 'Hand-finished silk abaya, soft and breathable.') },
  { id: 'hf-1070', name: 'Macawiis Premium', cat: 'Macawiis', price: 24, emoji: '👘', hue: 210, sizes: ['One size'], colors: ['#2d6cdf', '#0f9d6b', '#8a706a'], stock: 90, rating: 4.8, desc: bi('Macawiis cudbi ah oo midabyo dhaqameed leh.', 'Cotton macawiis in classic heritage checks.') },
  { id: 'hf-2201', name: 'Court Pump Satin', cat: 'Shoes', price: 54, was: 62, emoji: '👠', hue: 0, sizes: ['36', '37', '38', '39', '40', '41'], colors: ['#bc0007', '#1c0f0c', '#e7cfc7'], stock: 38, rating: 4.7, desc: bi('Kabo satin ah oo cidhib dhexdhexaad ah, xaflad iyo shaqo.', 'Satin court pumps with a mid heel for events and office.') },
  { id: 'hf-1028', name: 'Stan Smith Classic', cat: 'Sneakers', price: 79, emoji: '👟', hue: 150, sizes: ['40', '41', '42', '43', '44', '45'], colors: ['#ffffff', '#0f9d6b'], stock: 59, rating: 4.9, desc: bi('Sneaker caadi ah oo maqaar ah, raaxo maalin kasta.', 'Leather everyday sneaker with all-day comfort.') },
  { id: 'hf-1119', name: 'Tote Bag Croco', cat: 'Bags', price: 46, emoji: '👜', hue: 28, sizes: ['One size'], colors: ['#7a3e12', '#1c0f0c'], stock: 91, rating: 4.6, desc: bi('Boorso tote ah oo qaab croco leh, gudaha jeebab badan.', 'Croco-embossed tote with multiple inner pockets.') },
  { id: 'hf-1126', name: 'Chrono Steel Watch', cat: 'Watches', price: 129, was: 149, emoji: '⌚', hue: 220, sizes: ['42mm'], colors: ['#c0c0c0', '#1c0f0c'], stock: 30, rating: 4.8, desc: bi('Saacad chronograph ah oo bir ah, biyo-diid 50m.', 'Steel chronograph, water-resistant to 50m.') },
  { id: 'hf-1091', name: 'Leather Travel Wallet', cat: 'Accessories', price: 32, emoji: '👛', hue: 18, sizes: ['One size'], colors: ['#7a3e12', '#1c0f0c'], stock: 87, rating: 4.5, desc: bi('Boorsada safarka oo maqaar dhab ah, RFID-ilaalin.', 'Genuine leather travel wallet with RFID shield.') },
  { id: 'hf-1154', name: 'Embroidered Kameez', cat: 'Kameez', price: 39, emoji: '🥻', hue: 280, sizes: ['S', 'M', 'L', 'XL', 'XXL'], colors: ['#a98bff', '#f36a19', '#fff4ef'], stock: 91, rating: 4.7, desc: bi('Kameez tolmo farshaxan leh, dhar khafiif ah.', 'Lightweight kameez with fine embroidery.') },
]
