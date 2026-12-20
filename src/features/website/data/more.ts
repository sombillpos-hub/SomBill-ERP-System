/* Extra website content: solutions, customers, integrations, help, changelog, careers, status, cities. */
import type { LucideIcon } from 'lucide-react'
import {
  Store, Footprints, Smartphone, Warehouse, Pill, Hammer, Shirt, Sofa, Coffee, Car, Gem, Baby,
  Wallet, MessageCircle, Printer, ScanBarcode, FileSpreadsheet, Mail, Landmark, CreditCard, Cloud, Webhook,
  Rocket, Package, Calculator, Users, ShieldCheck, LifeBuoy, PlugZap, BookOpen, Receipt, Building2, Banknote, Code2,
} from 'lucide-react'
import { bi, type Bi, type ModuleKey } from './site'

/* ───────── Somali cities (lon/lat) for the live map ───────── */
export const CITIES: { key: string; name: string; lon: number; lat: number; shops: number; hub?: boolean }[] = [
  { key: 'mgq', name: 'Muqdisho', lon: 45.34, lat: 2.04, shops: 128, hub: true },
  { key: 'hga', name: 'Hargeysa', lon: 44.06, lat: 9.56, shops: 74, hub: true },
  { key: 'bsa', name: 'Boosaaso', lon: 49.18, lat: 11.28, shops: 31 },
  { key: 'grw', name: 'Garoowe', lon: 48.48, lat: 8.4, shops: 22 },
  { key: 'glk', name: 'Gaalkacyo', lon: 47.43, lat: 6.77, shops: 19 },
  { key: 'blw', name: 'Beledweyne', lon: 45.2, lat: 4.74, shops: 12 },
  { key: 'bdb', name: 'Baydhabo', lon: 43.65, lat: 3.12, shops: 14 },
  { key: 'kmu', name: 'Kismaayo', lon: 42.54, lat: -0.36, shops: 17 },
  { key: 'bbo', name: 'Berbera', lon: 45.03, lat: 10.44, shops: 11 },
  { key: 'bur', name: 'Burco', lon: 45.53, lat: 9.52, shops: 16 },
]

/** Stylised outline of Somalia (lon, lat). */
export const SOMALIA: [number, number][] = [
  [41.0, 3.95], [42.07, 4.17], [43.67, 4.95], [44.95, 4.9], [47.98, 8.0], [46.9, 8.0], [44.0, 9.0], [43.3, 9.6],
  [42.78, 10.98], [43.47, 11.35], [44.4, 10.4], [45.03, 10.44], [46.6, 10.75], [48.0, 11.15], [49.18, 11.28],
  [50.3, 11.6], [51.27, 11.83], [51.1, 11.2], [51.4, 10.4], [50.9, 9.9], [50.4, 9.0], [49.82, 7.98], [48.52, 5.35],
  [47.2, 3.4], [46.0, 2.3], [45.34, 2.04], [44.77, 1.71], [43.5, 0.7], [42.54, -0.36], [41.55, -1.66], [41.0, -0.9],
]

/* ───────── Solutions by industry ───────── */
export type Solution = { slug: string; icon: LucideIcon; name: Bi; tagline: Bi; pains: Bi[]; wins: Bi[]; modules: ModuleKey[]; metric: { v: string; l: Bi }; hue: number }
export const SOLUTIONS: Solution[] = [
  { slug: 'retail', icon: Store, hue: 8, name: bi('Tafaariiq & Supermarket', 'Retail & Supermarkets'), tagline: bi('Safka dheer, alaab kumanaan ah, hal shaashad.', 'Long queues, thousands of SKUs, one screen.'),
    pains: [bi('Safka dheer saacadaha mashquulka', 'Long queues at rush hour'), bi('Alaab dhacda oo aan la ogeyn', 'Expired stock nobody notices'), bi('Khasnad aan isku dheelitirnayn', 'Cash drawers that never balance')],
    wins: [bi('Scan + F-keys: 3 ilbiriqsi iib kasta', 'Scan + F-keys: 3 seconds per sale'), bi('Digniin taariikhda dhicitaanka', 'Expiry-date alerts'), bi('Tirinta khasnadda shift kasta', 'Per-shift cash count')],
    modules: ['pos', 'branch', 'reports', 'notifications'], metric: { v: '3.2s', l: bi('iib kasta', 'per sale') } },
  { slug: 'fashion', icon: Footprints, hue: 20, name: bi('Kabo & Dhar', 'Shoes & Fashion'), tagline: bi('Cabbir × midab, beddelid 1-click.', 'Size × colour, 1-click exchanges.'),
    pains: [bi('Cabbirro lumay oo aan la dalban', 'Broken size runs'), bi('Beddelid cabbir oo qaata 10 daqiiqo', '10-minute size exchanges'), bi('Moodooyin aan iibsamin', 'Dead seasonal stock')],
    wins: [bi('Matrix variants & size-run alerts', 'Variant matrix & size-run alerts'), bi('Beddelid cabbir 1-click', '1-click size exchange'), bi('Warbixinta dead-stock', 'Dead-stock report')],
    modules: ['pos', 'branch', 'purchasing', 'reports'], metric: { v: '-41%', l: bi('dead stock', 'dead stock') } },
  { slug: 'electronics', icon: Smartphone, hue: 210, name: bi('Elektaroonig', 'Electronics'), tagline: bi('IMEI, dammaanad iyo deyn macmiil.', 'IMEI, warranty and customer credit.'),
    pains: [bi('IMEI aan la diiwaangelin', 'Untracked IMEIs'), bi('Dammaanad lagu muransan yahay', 'Disputed warranties'), bi('Deyn aan la soo celin', 'Unpaid credit')],
    wins: [bi('Serial / IMEI shey kasta', 'Serial / IMEI per item'), bi('Rasiid dammaanad WhatsApp', 'Warranty receipt on WhatsApp'), bi('Xasuusin deyn otomaatig', 'Auto debt reminders')],
    modules: ['pos', 'accounting', 'whatsapp', 'reports'], metric: { v: '100%', l: bi('IMEI la raaci karo', 'traceable IMEIs') } },
  { slug: 'wholesale', icon: Warehouse, hue: 30, name: bi('Jumlad', 'Wholesale'), tagline: bi('Carton tiers, proforma, deyn & rarid.', 'Carton tiers, proformas, credit & dispatch.'),
    pains: [bi('Qiimo-sheeg gacanta lagu qoro', 'Handwritten quotes'), bi('Deyn macmiil oo xad dhaafay', 'Customers over their credit limit'), bi('Rarid aan la raaci karin', 'Untracked dispatch')],
    wins: [bi('Proforma PDF 30 ilbiriqsi', 'PDF proforma in 30 seconds'), bi('Xadka deynta oo la ilaaliyo', 'Enforced credit limits'), bi('Pick-list & rarid', 'Pick-lists & dispatch')],
    modules: ['wholesale', 'purchasing', 'accounting', 'branch'], metric: { v: '1-click', l: bi('quote → order', 'quote → order') } },
  { slug: 'pharmacy', icon: Pill, hue: 150, name: bi('Farmashiye', 'Pharmacy'), tagline: bi('Batch, dhicitaan iyo daawooyin xakameysan.', 'Batches, expiry and controlled drugs.'),
    pains: [bi('Daawo dhacday oo la iibiyay', 'Expired medicine sold'), bi('Batch aan la raaci karin', 'Untraceable batches'), bi('Stock yar oo lama filaan ah', 'Surprise stock-outs')],
    wins: [bi('FEFO: kii hore ayaa hore u baxa', 'FEFO picking'), bi('Raadraac batch', 'Batch traceability'), bi('Dib-u-dalbasho otomaatig', 'Auto reorder')],
    modules: ['pos', 'branch', 'purchasing', 'notifications'], metric: { v: '0', l: bi('daawo dhacday la iibiyay', 'expired sales') } },
  { slug: 'hardware', icon: Hammer, hue: 40, name: bi('Qalabka Dhismaha', 'Hardware'), tagline: bi('Halbeeg badan: xabbo, kartoon, mitir.', 'Multiple units: piece, carton, metre.'),
    pains: [bi('Halbeegyo isku dhafan', 'Mixed units of measure'), bi('Qandaraasleyaal deyn ah', 'Contractors on credit'), bi('Alaab culus oo bakhaarro kala duwan', 'Heavy stock across yards')],
    wins: [bi('UoM conversion toos ah', 'Automatic UoM conversion'), bi('Akoon qandaraasle & bayaan', 'Contractor accounts & statements'), bi('Bins & khariidad bakhaar', 'Bins & yard map')],
    modules: ['wholesale', 'branch', 'accounting', 'reports'], metric: { v: '6', l: bi('halbeeg alaab kasta', 'units per item') } },
  { slug: 'boutique', icon: Shirt, hue: 330, name: bi('Boutique & Cabaayado', 'Boutiques & Abayas'), tagline: bi('Macaamiil daacad ah iyo ololeyaal WhatsApp.', 'Loyal clients and WhatsApp campaigns.'),
    pains: [bi('Macaamiil aan dib u soo noqon', 'Clients who never return'), bi('Ololeyaal aan la cabbiri karin', 'Campaigns you cannot measure'), bi('Alaab hal mar la keeno', 'One-off designer stock')],
    wins: [bi('Barnaamij loyalty & dhibco', 'Loyalty points programme'), bi('Broadcast WhatsApp', 'WhatsApp broadcasts'), bi('Sawir alaab kasta', 'Photo per item')],
    modules: ['pos', 'whatsapp', 'reports', 'notifications'], metric: { v: '98%', l: bi('akhris WhatsApp', 'WhatsApp open rate') } },
  { slug: 'furniture', icon: Sofa, hue: 25, name: bi('Alaabta Guriga', 'Furniture & Home'), tagline: bi('Dalab gaar ah, lacag-hormaris iyo gaarsiin.', 'Custom orders, deposits and delivery.'),
    pains: [bi('Lacag-hormaris lumay', 'Lost deposits'), bi('Gaarsiin aan la qorsheyn', 'Unplanned deliveries'), bi('Dalab gaar ah oo la illoobo', 'Forgotten custom orders')],
    wins: [bi('Deposit & qaybo lacag-bixin', 'Deposits & instalments'), bi('Jadwal gaarsiin', 'Delivery schedule'), bi('Raadraac dalab gaar ah', 'Custom order tracking')],
    modules: ['wholesale', 'accounting', 'whatsapp', 'notifications'], metric: { v: '0', l: bi('deposit lumay', 'lost deposits') } },
  { slug: 'cafe', icon: Coffee, hue: 18, name: bi('Makhaayado & Kafateeriyo', 'Cafés & Restaurants'), tagline: bi('Miisas, jikada iyo EVC degdeg ah.', 'Tables, kitchen tickets and fast EVC.'),
    pains: [bi('Dalab jikada ku lumay', 'Orders lost in the kitchen'), bi('Lacag-bixin qaybsan', 'Split bills'), bi('Qalab ceeriin aan la xisaabin', 'Untracked ingredients')],
    wins: [bi('Tikidh jikada & miisas', 'Kitchen tickets & tables'), bi('Kala qaybi biil', 'Split bills'), bi('Recipe costing', 'Recipe costing')],
    modules: ['pos', 'branch', 'accounting', 'reports'], metric: { v: '-23%', l: bi('khasaare cunto', 'food waste') } },
  { slug: 'auto', icon: Car, hue: 220, name: bi('Qalabka Gaadiidka', 'Auto Parts'), tagline: bi('Part numbers, isku-habboonaan iyo garaash.', 'Part numbers, fitment and garages.'),
    pains: [bi('Part numbers isku dhex yaacay', 'Messy part numbers'), bi('Qalab aan ku habboonayn', 'Wrong-fitment returns'), bi('Garaashyo deyn ah', 'Garages on credit')],
    wins: [bi('Raadi part number & OEM', 'Search by part & OEM number'), bi('Xog isku-habboonaan', 'Fitment data'), bi('Akoon garaash', 'Garage accounts')],
    modules: ['pos', 'wholesale', 'branch', 'accounting'], metric: { v: '-60%', l: bi('celin khalad', 'wrong returns') } },
  { slug: 'jewelry', icon: Gem, hue: 45, name: bi('Dahab & Saacado', 'Jewelry & Watches'), tagline: bi('Miisaan, qiimaha dahabka maalinta iyo ammaan.', 'Weight, daily gold price and security.'),
    pains: [bi('Qiimaha dahabka oo isbeddela', 'Daily gold price swings'), bi('Miisaan gacan lagu qoro', 'Handwritten weights'), bi('Khatar xatooyo', 'Theft risk')],
    wins: [bi('Qiimeyn miisaan × qiimaha maanta', 'Weight × today\'s price pricing'), bi('Sawir & shahaado shey kasta', 'Photo & certificate per item'), bi('Audit log buuxa', 'Full audit log')],
    modules: ['pos', 'accounting', 'notifications', 'reports'], metric: { v: '24k', l: bi('raadraac miisaan', 'weight tracking') } },
  { slug: 'kids', icon: Baby, hue: 280, name: bi('Carruurta & Ciyaaraha', 'Kids & Toys'), tagline: bi('Xilli iibsasho, hadiyado iyo ciid.', 'Seasonal peaks, gifts and Eid rush.'),
    pains: [bi('Ciidda oo stock-gu ka dhammaado', 'Running out during Eid'), bi('Hadiyado aan rasiid lahayn', 'Gift purchases without receipts'), bi('Alaab yaryar oo badan', 'Thousands of tiny SKUs')],
    wins: [bi('Saadaal xilliyeed', 'Seasonal forecasting'), bi('Rasiid hadiyad', 'Gift receipts'), bi('Labels barcode daabac', 'Print barcode labels')],
    modules: ['pos', 'purchasing', 'reports', 'whatsapp'], metric: { v: '2.4×', l: bi('iib Ciid', 'Eid sales') } },
]
export const SOLUTION_ICONS = { Store, Footprints, Smartphone, Warehouse, Pill, Hammer, Shirt, Sofa, Coffee, Car, Gem, Baby }

/* ───────── Customer stories ───────── */
export type Story = { slug: string; company: string; city: string; industry: string; person: string; role: Bi; hue: number; headline: Bi; quote: Bi; before: Bi; after: Bi; stats: { v: string; l: Bi }[]; branches: number }
export const STORIES: Story[] = [
  { slug: 'hodan-fashion', company: 'Hodan Fashion & Footwear', city: 'Muqdisho', industry: 'fashion', person: 'Hodan Abdi Farah', role: bi('Milkiilaha', 'Owner'), hue: 8, branches: 5,
    headline: bi('4 laamood iyo bakhaar, hal shaashad', '4 branches and a warehouse on one screen'),
    quote: bi('Hadda waxaan ka arkaa telefoonkayga iibka laan kasta, ilbiriqsi kasta.', 'I now see every branch\'s sales on my phone, every second.'),
    before: bi('Buug gacmeed, WhatsApp kooxeed iyo Excel', 'Paper books, WhatsApp groups and Excel'), after: bi('Hal nidaam oo live ah', 'One live system'),
    stats: [{ v: '+38%', l: bi('iib', 'sales') }, { v: '-41%', l: bi('dead stock', 'dead stock') }, { v: '6h', l: bi('la badbaadiyay toddobaadkii', 'saved weekly') }] },
  { slug: 'barwaaqo-shoes', company: 'Barwaaqo Shoes', city: 'Hargeysa', industry: 'fashion', person: 'Abdirahman Nuur', role: bi('Maamulaha', 'Manager'), hue: 30, branches: 3,
    headline: bi('Beddelid cabbir 10 daqiiqo → 1 click', 'Size exchanges from 10 minutes to 1 click'),
    quote: bi('Macaamiishu waxay la yaabaan sida degdegga ah ee aan u beddelno.', 'Customers are amazed how fast we swap sizes.'),
    before: bi('Celin warqad ah oo la lumiyo', 'Paper returns that got lost'), after: bi('Celin & beddelid 1-click', '1-click returns & exchanges'),
    stats: [{ v: '1-click', l: bi('beddelid', 'exchange') }, { v: '+22%', l: bi('macaamiil soo noqda', 'repeat customers') }, { v: '0', l: bi('khalad khasnad', 'drawer errors') }] },
  { slug: 'iftin-pharmacy', company: 'Iftin Pharmacy', city: 'Garoowe', industry: 'pharmacy', person: 'Ifrah Cali', role: bi('Farmashiiste', 'Pharmacist'), hue: 150, branches: 2,
    headline: bi('Eber daawo dhacday oo la iibiyay', 'Zero expired medicine sold'),
    quote: bi('SomBill ayaa ii sheega daawada dhici doonta 60 maalmood ka hor.', 'SomBill warns me 60 days before medicine expires.'),
    before: bi('Hubin gacmeed bishii', 'Monthly manual checks'), after: bi('Digniin FEFO otomaatig', 'Automatic FEFO alerts'),
    stats: [{ v: '0', l: bi('daawo dhacday', 'expired sold') }, { v: '-17%', l: bi('khasaare', 'waste') }, { v: '2 min', l: bi('dalab dib-u-dalbasho', 'reorder') }] },
  { slug: 'sahan-wholesale', company: 'Sahan Wholesale', city: 'Boosaaso', industry: 'wholesale', person: 'Mahad Cabdi Nuur', role: bi('Iibiyaha sare', 'Head of Sales'), hue: 25, branches: 2,
    headline: bi('Proforma 30 ilbiriqsi gudahood', 'Proformas in 30 seconds'),
    quote: bi('Qiimo-sheeg ayaan WhatsApp ugu diraa macmiilka intaan la hadlayo.', 'I send the quote on WhatsApp while we\'re still on the phone.'),
    before: bi('Qiimo-sheeg Word ah', 'Quotes typed in Word'), after: bi('Proforma PDF + WhatsApp', 'PDF proforma + WhatsApp'),
    stats: [{ v: '30s', l: bi('proforma', 'proforma') }, { v: '+54%', l: bi('dalab la xidhay', 'deals closed') }, { v: '-31%', l: bi('deyn dib u dhacday', 'overdue credit') }] },
  { slug: 'nasiib-electronics', company: 'Nasiib Electronics', city: 'Muqdisho', industry: 'electronics', person: 'Ilhaan Cumar', role: bi('Maamulaha', 'Director'), hue: 210, branches: 3,
    headline: bi('IMEI kasta waa la raaci karaa', 'Every IMEI is traceable'),
    quote: bi('Muran dammaanad ah ma jiro mar dambe — rasiidku WhatsApp ayuu ku jiraa.', 'No more warranty disputes — the receipt is on WhatsApp.'),
    before: bi('Dammaanad aan diiwaan lahayn', 'Unrecorded warranties'), after: bi('IMEI + rasiid dijitaal ah', 'IMEI + digital receipts'),
    stats: [{ v: '100%', l: bi('IMEI', 'IMEIs') }, { v: '-80%', l: bi('muran', 'disputes') }, { v: '+19%', l: bi('faa\'iido', 'margin') }] },
  { slug: 'daryeel-cafe', company: 'Daryeel Café', city: 'Hargeysa', industry: 'cafe', person: 'Farah Cali', role: bi('Milkiilaha', 'Owner'), hue: 18, branches: 1,
    headline: bi('Jikada iyo khasnadda oo isku xidhan', 'Kitchen and till, finally in sync'),
    quote: bi('Dalab kasta jikada ayuu si toos ah u gaadhaa.', 'Every order lands in the kitchen instantly.'),
    before: bi('Warqado jikada loo qaado', 'Paper tickets to the kitchen'), after: bi('Tikidh dijitaal ah', 'Digital kitchen tickets'),
    stats: [{ v: '-23%', l: bi('khasaare', 'waste') }, { v: '+15%', l: bi('miisas saacaddii', 'tables / hour') }, { v: '4.9★', l: bi('qiimeyn', 'rating') }] },
]

/* ───────── Integrations ───────── */
export type IntegrationCat = 'payments' | 'messaging' | 'hardware' | 'data' | 'developer'
export const INTEGRATION_CATS: { key: IntegrationCat | 'all'; label: Bi }[] = [
  { key: 'all', label: bi('Dhammaan', 'All') }, { key: 'payments', label: bi('Lacag-bixin', 'Payments') }, { key: 'messaging', label: bi('Fariimo', 'Messaging') },
  { key: 'hardware', label: bi('Qalab', 'Hardware') }, { key: 'data', label: bi('Xog & Dhoofin', 'Data & Export') }, { key: 'developer', label: bi('Horumariye', 'Developer') },
]
export const INTEGRATIONS: { key: string; name: string; cat: IntegrationCat; icon: LucideIcon; color: string; desc: Bi; status: 'live' | 'beta' | 'soon' }[] = [
  { key: 'evc', name: 'EVC Plus', cat: 'payments', icon: Wallet, color: '#16A34A', status: 'live', desc: bi('Lacag-bixin Hormuud, isku-waafajin toos ah.', 'Hormuud payments with automatic reconciliation.') },
  { key: 'zaad', name: 'Zaad', cat: 'payments', icon: Wallet, color: '#0EA5E9', status: 'live', desc: bi('Telesom Zaad oo khasnadda ku xidhan.', 'Telesom Zaad tied to the till.') },
  { key: 'sahal', name: 'Sahal', cat: 'payments', icon: Wallet, color: '#F59E0B', status: 'live', desc: bi('Golis Sahal lacag-bixin & celin.', 'Golis Sahal payments & refunds.') },
  { key: 'edahab', name: 'eDahab', cat: 'payments', icon: Wallet, color: '#EAB308', status: 'live', desc: bi('Somtel eDahab USSD push.', 'Somtel eDahab USSD push.') },
  { key: 'premier', name: 'Premier Bank', cat: 'payments', icon: Landmark, color: '#7C3AED', status: 'beta', desc: bi('Bayaanka bangiga & isku-waafajin.', 'Bank statements & reconciliation.') },
  { key: 'salaam', name: 'Salaam Bank', cat: 'payments', icon: Landmark, color: '#059669', status: 'beta', desc: bi('Soo dejinta CSV & isku-waafajin.', 'CSV import & reconciliation.') },
  { key: 'visa', name: 'Visa / Mastercard', cat: 'payments', icon: CreditCard, color: '#2563EB', status: 'soon', desc: bi('Kaarka POS terminal.', 'Card payments on POS terminals.') },
  { key: 'whatsapp', name: 'WhatsApp Business', cat: 'messaging', icon: MessageCircle, color: '#25D366', status: 'live', desc: bi('Rasiid, proforma, xasuusin & broadcast.', 'Receipts, proformas, reminders & broadcasts.') },
  { key: 'sms', name: 'SMS Gateway', cat: 'messaging', icon: MessageCircle, color: '#F97316', status: 'live', desc: bi('OTP & ogeysiis SMS.', 'OTP & SMS notifications.') },
  { key: 'email', name: 'Email (SMTP)', cat: 'messaging', icon: Mail, color: '#E94312', status: 'live', desc: bi('Warbixinno jadwal ah & invoice.', 'Scheduled reports & invoices.') },
  { key: 'thermal', name: 'Thermal Printers 80/58mm', cat: 'hardware', icon: Printer, color: '#64748B', status: 'live', desc: bi('Epson, Xprinter, Rongta & kuwo kale.', 'Epson, Xprinter, Rongta and more.') },
  { key: 'scanner', name: 'Barcode / QR Scanners', cat: 'hardware', icon: ScanBarcode, color: '#0F172A', status: 'live', desc: bi('USB, Bluetooth iyo kamaradda telefoonka.', 'USB, Bluetooth and phone camera.') },
  { key: 'drawer', name: 'Cash Drawer', cat: 'hardware', icon: Banknote, color: '#BC0007', status: 'live', desc: bi('Furitaan otomaatig iib kasta.', 'Auto-open on every cash sale.') },
  { key: 'label', name: 'Label Printers', cat: 'hardware', icon: Receipt, color: '#A855F7', status: 'live', desc: bi('Labels barcode A4 & roll.', 'A4 sheet & roll barcode labels.') },
  { key: 'excel', name: 'Excel / CSV', cat: 'data', icon: FileSpreadsheet, color: '#16A34A', status: 'live', desc: bi('Soo deji & dhoofi wax kasta.', 'Import & export anything.') },
  { key: 'backup', name: 'Cloud Backup', cat: 'data', icon: Cloud, color: '#0EA5E9', status: 'live', desc: bi('Kayd saacad kasta, AES-256.', 'Hourly encrypted backups.') },
  { key: 'api', name: 'REST API', cat: 'developer', icon: Code2, color: '#FC8321', status: 'live', desc: bi('142 endpoint oo dukumenti leh.', '142 documented endpoints.') },
  { key: 'webhooks', name: 'Webhooks', cat: 'developer', icon: Webhook, color: '#D8170B', status: 'beta', desc: bi('Dhacdooyin live ah nidaamkaaga.', 'Live events into your systems.') },
]

/* ───────── Help centre ───────── */
export const HELP_CATS: { key: string; icon: LucideIcon; title: Bi; desc: Bi }[] = [
  { key: 'start', icon: Rocket, title: bi('Bilow', 'Getting started'), desc: bi('Diiwaangelin, laamo, shaqaale', 'Sign-up, branches, staff') },
  { key: 'pos', icon: Receipt, title: bi('POS & Iib', 'POS & Sales'), desc: bi('Iib, celin, shifts', 'Sales, returns, shifts') },
  { key: 'stock', icon: Package, title: bi('Stock & Bakhaar', 'Stock & Warehouse'), desc: bi('Alaab, u-wareejin, tirin', 'Products, transfers, counts') },
  { key: 'money', icon: Calculator, title: bi('Xisaab & Lacag', 'Accounting & Money'), desc: bi('Journals, EVC, warbixinno', 'Journals, EVC, reports') },
  { key: 'team', icon: Users, title: bi('Shaqaale & Doorar', 'Team & Roles'), desc: bi('Ogolaansho, PIN, mushahar', 'Permissions, PINs, payroll') },
  { key: 'security', icon: ShieldCheck, title: bi('Amni & Akoon', 'Security & Account'), desc: bi('OTP, kayd, biil', 'OTP, backups, billing') },
]
export type Article = { slug: string; cat: string; title: Bi; mins: number; body: Bi[] }
export const ARTICLES: Article[] = [
  { slug: 'create-account', cat: 'start', mins: 3, title: bi('Sida loo furo akoon SomBill', 'How to open a SomBill account'),
    body: [bi('Tag bogga Diiwaangelinta oo geli magaca ganacsiga, nooca iyo magaalada.', 'Go to the Register page and enter your business name, type and city.'), bi('Dooro qorshahaaga — 14 maalmood waa bilaash, kaadh looma baahna.', 'Pick a plan — the first 14 days are free, no card needed.'), bi('Waxaad heleysaa link gaar ah (magacaaga.sombill.so) iyo akoonka maamulaha.', 'You get your own link (yourname.sombill.so) and a manager account.')] },
  { slug: 'add-branch', cat: 'start', mins: 2, title: bi('Ku dar laan ama bakhaar cusub', 'Add a new branch or warehouse'),
    body: [bi('Settings → Laamaha → Laan cusub.', 'Settings → Branches → New branch.'), bi('Geli magaca, cinwaanka iyo lacagta (USD / SOS).', 'Enter the name, address and currency (USD / SOS).'), bi('U qoondee shaqaale iyo POS terminal.', 'Assign staff and a POS terminal.')] },
  { slug: 'first-sale', cat: 'pos', mins: 4, title: bi('Iibkaaga ugu horreeya POS-ka', 'Your first sale on the POS'),
    body: [bi('Fur shift adigoo gelinaya lacagta khasnadda.', 'Open a shift by entering the drawer float.'), bi('Scan alaabta ama raadi magaca, F2 = lacag-bixin.', 'Scan items or search by name, F2 = pay.'), bi('Dooro Cash, EVC Plus, Sahal ama kala qaybi. Rasiidka daabac ama WhatsApp u dir.', 'Choose Cash, EVC Plus, Sahal or split. Print the receipt or send it on WhatsApp.')] },
  { slug: 'returns', cat: 'pos', mins: 2, title: bi('Celin iyo beddelid cabbir', 'Returns and size exchanges'),
    body: [bi('Raadi rasiidka (scan QR-ka rasiidka).', 'Find the receipt (scan its QR).'), bi('Dooro alaabta → Celin ama Beddel cabbir.', 'Pick the item → Return or Exchange size.'), bi('Stock-ga iyo xisaabtu si toos ah ayay isu beddelaan.', 'Stock and the ledger update automatically.')] },
  { slug: 'close-shift', cat: 'pos', mins: 3, title: bi('Xidhitaanka shift-ka & tirinta khasnadda', 'Closing a shift & counting the drawer'),
    body: [bi('Riix Xidh Shift, tiri lacagta caddaanka ah nooc kasta.', 'Press Close Shift and count the cash by denomination.'), bi('SomBill wuxuu isbarbardhigaa lacagta la filayay iyo tan dhabta ah.', 'SomBill compares expected vs counted cash.'), bi('Farqi kasta wuxuu u baahan yahay sabab iyo ansixin maamule.', 'Any variance needs a reason and manager approval.')] },
  { slug: 'import-products', cat: 'stock', mins: 5, title: bi('Ka soo deji alaabta Excel', 'Import products from Excel'),
    body: [bi('Soo deji template-ka CSV.', 'Download the CSV template.'), bi('Buuxi SKU, magaca, qiimaha, cabbirka iyo midabka.', 'Fill SKU, name, price, size and colour.'), bi('Soo geli — SomBill wuxuu ku tusayaa khaladaadka ka hor kaydinta.', 'Upload — SomBill shows any errors before saving.')] },
  { slug: 'transfers', cat: 'stock', mins: 3, title: bi('U-wareejinta alaabta laamaha dhexdooda', 'Transferring stock between branches'),
    body: [bi('Stock → U-wareejin cusub, dooro laanta laga qaadayo iyo tan la geynayo.', 'Stock → New transfer, choose from and to branches.'), bi('Daabac pick-list, scan alaabta marka la raro.', 'Print the pick-list, scan items as they ship.'), bi('Laanta helaysa waxay xaqiijisaa tirada.', 'The receiving branch confirms quantities.')] },
  { slug: 'evc-recon', cat: 'money', mins: 4, title: bi('Isku-waafajinta EVC Plus & bangiga', 'Reconciling EVC Plus & bank'),
    body: [bi('Soo geli bayaanka (CSV) ama ku xidh API-ga.', 'Upload the statement (CSV) or connect the API.'), bi('SomBill wuxuu si toos ah isugu beegaa lacag-bixinnada.', 'SomBill auto-matches transactions.'), bi('Ansixi kuwa haray hal click.', 'Approve the rest with one click.')] },
  { slug: 'zakat', cat: 'money', mins: 3, title: bi('Xisaabinta Zakada', 'Calculating Zakat'),
    body: [bi('Accounting → Zakat, dooro taariikhda hawlka.', 'Accounting → Zakat, choose your hawl date.'), bi('SomBill wuxuu xisaabiyaa hantida la zakeeyo: lacag, stock, deyn.', 'SomBill computes zakatable assets: cash, stock, receivables.'), bi('Daabac warbixinta oo diiwaangeli bixinta.', 'Print the report and record the payment.')] },
  { slug: 'roles', cat: 'team', mins: 3, title: bi('Doorar, ogolaansho iyo PIN', 'Roles, permissions and PINs'),
    body: [bi('6 door oo diyaar ah: Super Admin, Maamule, Khasnaji, Xisaabiye, Bakhaar, Iibiye.', '6 built-in roles: Super Admin, Manager, Cashier, Accountant, Inventory, Sales.'), bi('Xadka ansixinta ($) door kasta waa la beddeli karaa.', 'Approval limits ($) are configurable per role.'), bi('Khasnajiyadu waxay galaan PIN 4-god ah.', 'Cashiers sign in with a 4-digit PIN.')] },
  { slug: 'otp', cat: 'security', mins: 2, title: bi('Daar xaqiijinta 2-tallaabo (OTP)', 'Turn on 2-step verification (OTP)'),
    body: [bi('Profile → Amni → OTP.', 'Profile → Security → OTP.'), bi('Dooro SMS ama Authenticator app.', 'Choose SMS or an authenticator app.'), bi('Maamulaha ayaa dhammaan shaqaalaha ku qasbi kara.', 'Managers can enforce it for all staff.')] },
  { slug: 'backup', cat: 'security', mins: 2, title: bi('Kaydka xogtaada', 'How your data is backed up'),
    body: [bi('Kayd saacad kasta, la qariyay AES-256.', 'Hourly backups, AES-256 encrypted.'), bi('30 maalmood oo taariikh ah ayaa la hayaa.', '30 days of history retained.'), bi('Dhoofi xogtaada oo dhan wakhti kasta (Excel / CSV).', 'Export all your data anytime (Excel / CSV).')] },
]

/* ───────── Changelog ───────── */
export const CHANGELOG: { v: string; date: string; tag: 'new' | 'improved' | 'fixed'; title: Bi; items: Bi[] }[] = [
  { v: '3.4', date: '2026-12-18', tag: 'new', title: bi('App-ka milkiilaha (mobile)', 'Owner mobile app'), items: [bi('Ansixin swipe ah + Face ID', 'Swipe approvals + Face ID'), bi('Boorsada lacagta EVC/Zaad/eDahab', 'EVC/Zaad/eDahab wallet stack'), bi('Push notifications', 'Push notifications')] },
  { v: '3.3', date: '2026-12-02', tag: 'new', title: bi('Dukaanka online-ka', 'Online storefront'), items: [bi('Checkout USSD push', 'USSD-push checkout'), bi('Raadraac dalab + khariidad', 'Order tracking + map'), bi('Kuuboonno & loyalty', 'Coupons & loyalty')] },
  { v: '3.2', date: '2026-11-15', tag: 'improved', title: bi('POS 2× ka dheereeya', 'POS twice as fast'), items: [bi('Raadin alaab <50ms', 'Product search under 50ms'), bi('Offline mode la hagaajiyay', 'Improved offline mode'), bi('Shortcuts cusub F9 / F10', 'New F9 / F10 shortcuts')] },
  { v: '3.1', date: '2026-10-28', tag: 'new', title: bi('Xidhitaanka bil-dhammaadka', 'Month-end close'), items: [bi('Checklist xidhitaan', 'Close checklist'), bi('Quful muddo', 'Period locking'), bi('Zakat warbixin', 'Zakat report')] },
  { v: '3.0', date: '2026-10-01', tag: 'new', title: bi('Print Studio', 'Print Studio'), items: [bi('12 template oo laba-luqadood ah', '12 bilingual templates'), bi('Labels roll 50×30', '50×30 roll labels'), bi('Rasiid 58mm', '58mm receipts')] },
  { v: '2.9', date: '2026-09-12', tag: 'fixed', title: bi('Hagaajinno & xasillooni', 'Fixes & stability'), items: [bi('Isku-waafajinta Sahal', 'Sahal reconciliation'), bi('Dhoofinta Excel ee warbixinnada waaweyn', 'Excel export for large reports'), bi('Lacagta SOS ee rasiidka', 'SOS amounts on receipts')] },
  { v: '2.8', date: '2026-08-20', tag: 'improved', title: bi('Warbixinno cusub', 'New reports'), items: [bi('Waxqabadka khasnajiga', 'Cashier performance'), bi('Aging stock', 'Stock aging'), bi('Isbarbardhig laamo', 'Branch comparison')] },
]

/* ───────── Careers ───────── */
export const JOBS: { id: string; title: Bi; team: Bi; city: string; type: Bi; icon: LucideIcon }[] = [
  { id: 'fe', title: bi('Injineer Frontend (React)', 'Frontend Engineer (React)'), team: bi('Alaabta', 'Product'), city: 'Muqdisho / Remote', type: bi('Waqti buuxa', 'Full-time'), icon: Code2 },
  { id: 'be', title: bi('Injineer Backend (Node / Postgres)', 'Backend Engineer (Node / Postgres)'), team: bi('Alaabta', 'Product'), city: 'Hargeysa / Remote', type: bi('Waqti buuxa', 'Full-time'), icon: PlugZap },
  { id: 'cs', title: bi('Khabiir Taageero Macaamiil', 'Customer Success Specialist'), team: bi('Taageero', 'Support'), city: 'Muqdisho', type: bi('Waqti buuxa', 'Full-time'), icon: LifeBuoy },
  { id: 'sales', title: bi('Wakiil Iib (Puntland)', 'Sales Representative (Puntland)'), team: bi('Iib', 'Sales'), city: 'Garoowe', type: bi('Waqti buuxa', 'Full-time'), icon: Building2 },
  { id: 'trainer', title: bi('Tababare POS', 'POS Trainer'), team: bi('Taageero', 'Support'), city: 'Kismaayo', type: bi('Qandaraas', 'Contract'), icon: BookOpen },
]

/* ───────── System status ───────── */
export const SERVICES: { key: string; name: Bi; uptime: number }[] = [
  { key: 'web', name: bi('Dashboards & Website', 'Dashboards & Website'), uptime: 99.99 },
  { key: 'pos', name: bi('POS & Offline sync', 'POS & Offline sync'), uptime: 99.98 },
  { key: 'api', name: bi('API', 'API'), uptime: 99.97 },
  { key: 'mm', name: bi('Mobile Money (EVC / Zaad / Sahal / eDahab)', 'Mobile Money (EVC / Zaad / Sahal / eDahab)'), uptime: 99.91 },
  { key: 'wa', name: bi('WhatsApp & SMS', 'WhatsApp & SMS'), uptime: 99.95 },
  { key: 'backup', name: bi('Kayd & Dhoofin', 'Backups & Exports'), uptime: 100 },
]
