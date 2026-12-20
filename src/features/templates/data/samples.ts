/** Sample data for every template. In the ERP these come from the API (same shapes). */

export interface Line { sku: string; name: string; so?: string; size?: string; color?: string; hex?: string; qty: number; price: number; disc?: number }

export const lineTotal = (l: Line) => l.qty * l.price * (1 - (l.disc ?? 0) / 100)
export const sum = (ls: Line[]) => ls.reduce((a, l) => a + lineTotal(l), 0)
export const r2 = (n: number) => Math.round(n * 100) / 100

/* ───────── thermal receipt (Cashier POS) ───────── */
export const receipt = {
  no: 'HQ02-260125',
  date: '2026-12-20',
  time: '10:42',
  branch: { name: 'Hodan HQ', addr: 'Maka Al-Mukarama, Hodan', phone: '+252 61 555 0142' },
  till: 'POS-HQ-02',
  cashier: 'Ayaan Xasan',
  customer: { name: 'Faadumo Cali Yuusuf', phone: '+252 61 734 2290', points: 1240, earned: 47 },
  lines: [
    { sku: 'NK-AF1-W-42', name: 'Nike Air Force 1', size: '42', color: 'White', qty: 1, price: 89 },
    { sku: 'AB-LIN-BG-L', name: 'Linen Abaya Premium', size: 'L', color: 'Beige', qty: 1, price: 54 },
    { sku: 'DR-CHF-BK', name: 'Chiffon Garbasaar', color: 'Black', qty: 2, price: 12.5 },
    { sku: 'SK-CTN-6P', name: 'Cotton Socks 6-pack', qty: 1, price: 9 },
  ] as Line[],
  discount: 10,
  tenders: [
    { m: 'EVC Plus', amt: 100, ref: 'TX84120577', phone: '61 734 2290' },
    { m: 'Cash', amt: 70, ref: '' },
  ],
}

/* ───────── invoice (wholesale) ───────── */
export const customer = {
  name: 'Barwaaqo Shoe Traders',
  contact: 'Cabdiraxmaan Xuseen',
  addr: { so: 'Suuqa Bakaara, Wadada 21-ka Oktoobar, Muqdisho', en: 'Bakaara Market, 21 October Rd, Mogadishu' },
  phone: '+252 61 220 9184',
  tin: 'TIN 100-913-2207',
  acct: 'C-0187',
}

export const invoice = {
  no: 'INV-2026-04818',
  date: '2026-12-20',
  due: '2027-01-19',
  terms: { so: 'Net 30 maalmood', en: 'Net 30 days' },
  rep: 'Mahad Cabdi Nuur (SP-07)',
  branch: 'Hodan HQ',
  order: 'SO-2026-1193',
  lines: [
    { sku: 'NK-AF1-W', name: 'Nike Air Force 1 Low', so: 'Kabo Nike AF1', size: '40–45 run', color: 'White', hex: '#f3f3f3', qty: 36, price: 64, disc: 5 },
    { sku: 'AD-SMB-BK', name: 'Adidas Samba OG', so: 'Kabo Adidas Samba', size: '39–44 run', color: 'Black/Gum', hex: '#1b1b1b', qty: 24, price: 58, disc: 5 },
    { sku: 'AB-LIN-BG', name: 'Linen Abaya Premium', so: 'Cabaayad Linen', size: 'S–XL', color: 'Beige', hex: '#d8c3a5', qty: 40, price: 31 },
    { sku: 'MC-THB-WH', name: 'Men\'s Qamiis Thobe', so: 'Qamiis Ragga', size: 'M–XXL', color: 'White', hex: '#ffffff', qty: 30, price: 22 },
    { sku: 'DR-CHF-MX', name: 'Chiffon Garbasaar (assorted)', so: 'Garbasaar Chiffon', color: 'Mixed', hex: 'linear-gradient(90deg,#BC0007,#FC8321,#2D6CDF)', qty: 120, price: 6.5 },
    { sku: 'SD-LTH-BR', name: 'Leather Sandals Handmade', so: 'Kabo Saandal Maqaar', size: '40–44 run', color: 'Brown', hex: '#7a4a24', qty: 20, price: 18 },
  ] as Line[],
  shipping: 45,
  paid: 3000,
}

export const proforma = {
  no: 'PF-2026-0332',
  date: '2026-12-20',
  valid: '2027-01-03',
  customer: { name: 'Xamar Kids Boutique', contact: 'Hodan Maxamed', addr: { so: 'KM4, Degmada Hodan, Muqdisho', en: 'KM4, Hodan District, Mogadishu' }, phone: '+252 61 902 4471', acct: 'Lead L-552' },
  rep: 'Mahad Cabdi Nuur (SP-07)',
  lines: [
    { sku: 'KD-SNK-LED', name: 'Kids LED Sneakers', so: 'Kabo Carruur LED', size: '26–34 run', color: 'Pink/White', hex: '#f6a6c1', qty: 48, price: 14 },
    { sku: 'KD-DRS-EID', name: 'Eid Party Dress', so: 'Dharka Ciidda', size: '2–10y', color: 'Gold', hex: '#d4a017', qty: 36, price: 19 },
    { sku: 'KD-THB-BY', name: 'Boys Thobe Set', so: 'Qamiis Wiilal', size: '4–12y', color: 'White', hex: '#ffffff', qty: 36, price: 11 },
    { sku: 'KD-SND-SM', name: 'Summer Sandals', so: 'Saandal Xagaa', size: '24–32 run', color: 'Navy', hex: '#1c2c5b', qty: 60, price: 7.5 },
  ] as Line[],
  tiers: [ { min: 50, off: 3 }, { min: 100, off: 5 }, { min: 200, off: 8 } ],
  discountPct: 5,
}

export const creditNote = {
  no: 'CN-2026-0091',
  date: '2026-12-20',
  invoice: 'INV-2026-04755',
  reason: { so: 'Cabbir khaldan + 2 lammaane dhaawac ah oo la helay', en: 'Wrong size run + 2 pairs received damaged' },
  lines: [
    { sku: 'AD-SMB-BK-43', name: 'Adidas Samba OG', size: '43', color: 'Black/Gum', hex: '#1b1b1b', qty: 6, price: 58 },
    { sku: 'NK-AF1-W-41', name: 'Nike Air Force 1 Low', size: '41', color: 'White', hex: '#f3f3f3', qty: 2, price: 64 },
  ] as Line[],
  refund: { so: 'Lagu daray xisaabta macmiilka (credit)', en: 'Applied to customer account (credit)' },
}

/* ───────── purchasing / stock ───────── */
export const supplier = {
  name: 'Guangzhou Baiyun Footwear Co.',
  contact: 'Lily Chen',
  addr: { so: 'Baiyun District, Guangzhou, Shiinaha', en: 'Baiyun District, Guangzhou, China' },
  phone: '+86 20 8655 1420',
  email: 'export@baiyunfootwear.cn',
  code: 'SUP-014',
}

export const po = {
  no: 'PO-2026-0217',
  date: '2026-12-02',
  eta: '2027-01-08',
  incoterm: 'CIF Mogadishu',
  pay: { so: '30% hore, 70% markuu yimaado', en: '30% advance, 70% on arrival' },
  shipTo: 'Central Warehouse · Port Rd',
  lines: [
    { sku: 'NK-AF1-W', name: 'Nike Air Force 1 Low', size: '40–45', color: 'White', hex: '#f3f3f3', qty: 360, price: 38 },
    { sku: 'AD-SMB-BK', name: 'Adidas Samba OG', size: '39–44', color: 'Black/Gum', hex: '#1b1b1b', qty: 240, price: 35 },
    { sku: 'SD-LTH-BR', name: 'Leather Sandals Handmade', size: '40–44', color: 'Brown', hex: '#7a4a24', qty: 300, price: 9.5 },
    { sku: 'KD-SNK-LED', name: 'Kids LED Sneakers', size: '26–34', color: 'Pink/White', hex: '#f6a6c1', qty: 480, price: 6.8 },
  ] as Line[],
  cartons: [12, 12, 20, 24],
}

export const grn = {
  no: 'GRN-2026-0388',
  date: '2026-12-19',
  po: 'PO-2026-0198',
  bl: 'MSKU 774 1026 3',
  container: 'MRKU 228 410-7 · 40ft HC',
  dock: 'Dock B · Bay 3',
  lines: [
    { sku: 'NK-AF1-W', name: 'Nike Air Force 1 Low', ordered: 240, received: 240, damaged: 2, cost: 38 },
    { sku: 'AD-SMB-BK', name: 'Adidas Samba OG', ordered: 180, received: 176, damaged: 0, cost: 35 },
    { sku: 'AB-LIN-BG', name: 'Linen Abaya Premium', ordered: 300, received: 300, damaged: 5, cost: 14 },
    { sku: 'DR-CHF-MX', name: 'Chiffon Garbasaar (assorted)', ordered: 800, received: 800, damaged: 0, cost: 2.1 },
  ],
  landed: [
    { so: 'Rarka badda (freight)', en: 'Sea freight', v: 2850 },
    { so: 'Canshuurta dekedda', en: 'Port duty', v: 1940 },
    { so: 'Clearing & gaadiid', en: 'Clearing & trucking', v: 610 },
    { so: 'Caymis', en: 'Insurance', v: 220 },
  ],
}

export const transfer = {
  no: 'TRF-2026-0642',
  date: '2026-12-20',
  from: { name: 'Central Warehouse', city: 'Mogadishu · Port Rd', who: 'Yusuf Daahir Warsame' },
  to: { name: 'Hargeisa Center', city: 'Hargeisa · Waheen', who: 'Khadar Muse' },
  vehicle: 'Isuzu FVR · SL 4471 B',
  driver: 'Cumar Jaamac (+252 63 418 0021)',
  eta: '2026-12-22',
  lines: [
    { sku: 'NK-AF1-W-41', name: 'Nike Air Force 1 Low', size: '41', qty: 24, cartons: 2, bin: 'A-03-2' },
    { sku: 'NK-AF1-W-42', name: 'Nike Air Force 1 Low', size: '42', qty: 36, cartons: 3, bin: 'A-03-3' },
    { sku: 'AD-SMB-BK-42', name: 'Adidas Samba OG', size: '42', qty: 24, cartons: 2, bin: 'A-05-1' },
    { sku: 'AB-LIN-BG-M', name: 'Linen Abaya Premium', size: 'M', qty: 40, cartons: 2, bin: 'C-01-4' },
    { sku: 'AB-LIN-BG-L', name: 'Linen Abaya Premium', size: 'L', qty: 40, cartons: 2, bin: 'C-01-5' },
    { sku: 'DR-CHF-MX', name: 'Chiffon Garbasaar (assorted)', size: '—', qty: 200, cartons: 1, bin: 'D-02-1' },
  ],
}

/* ───────── HR / finance ───────── */
export const payslip = {
  no: 'PAY-2026-12-E105',
  period: { so: 'Diseembar 2026', en: 'December 2026' },
  payDate: '2026-12-28',
  emp: { name: 'Ayaan Xasan Warsame', id: 'E-105', role: { so: 'Khasnaji Sare', en: 'Senior Cashier' }, branch: 'Hodan HQ', joined: '2022-04-11', bank: 'EVC Plus · 61 488 2031' },
  earnings: [
    { so: 'Mushahar aasaasi', en: 'Basic salary', v: 520 },
    { so: 'Gunno gaadiid', en: 'Transport allowance', v: 60 },
    { so: 'Gunno cunto', en: 'Meal allowance', v: 40 },
    { so: 'Saacado dheeraad (14h)', en: 'Overtime (14h)', v: 52.5 },
    { so: 'Abaalmarin iib (komishan)', en: 'Sales incentive', v: 75 },
  ],
  deductions: [
    { so: 'Canshuurta dakhliga', en: 'Income tax (PAYE)', v: 37.4 },
    { so: 'Hormaris mushahar', en: 'Salary advance', v: 50 },
    { so: 'Yaraan khasnad (Dis 09)', en: 'Till shortage (Dec 09)', v: 4.5 },
  ],
  attendance: { days: 26, present: 25, late: 2, leave: 1, ot: 14 },
  ytd: { gross: 8231.5, tax: 412.2, net: 7604.3 },
  leave: { so: 'Fasax hadhay: 11 maalmood', en: 'Leave balance: 11 days' },
}

export const statement = {
  no: 'ST-C0187-2612',
  from: '2026-10-01',
  to: '2026-12-20',
  opening: 4120,
  rows: [
    { d: '2026-10-04', ref: 'INV-2026-03977', so: 'Qaansheeg', en: 'Invoice', dr: 6840, cr: 0 },
    { d: '2026-10-12', ref: 'RCT-EVC-55120', so: 'Lacag-bixin EVC', en: 'Payment · EVC Plus', dr: 0, cr: 5000 },
    { d: '2026-10-29', ref: 'INV-2026-04211', so: 'Qaansheeg', en: 'Invoice', dr: 9215.5, cr: 0 },
    { d: '2026-11-03', ref: 'RCT-BNK-8821', so: 'Lacag-bixin bangi', en: 'Payment · Premier Bank', dr: 0, cr: 4120 },
    { d: '2026-11-18', ref: 'INV-2026-04502', so: 'Qaansheeg', en: 'Invoice', dr: 4380, cr: 0 },
    { d: '2026-11-26', ref: 'CN-2026-0091', so: 'Credit note (celin)', en: 'Credit note (return)', dr: 0, cr: 476 },
    { d: '2026-12-02', ref: 'RCT-EVC-57004', so: 'Lacag-bixin EVC', en: 'Payment · EVC Plus', dr: 0, cr: 6840 },
    { d: '2026-12-20', ref: 'INV-2026-04818', so: 'Qaansheeg', en: 'Invoice', dr: 0, cr: 0, inv: true },
  ],
  limit: 25000,
}

export const report = {
  title: { so: 'Warbixinta Maaliyadeed', en: 'Financial Report' },
  period: { so: 'Rubuca 4aad · 2026', en: 'Fourth Quarter · 2026' },
  range: 'Okt 01 – Dis 31, 2026',
  prepared: 'Naima Shire (ACC-02)',
  approved: 'Hodan Abdi (Owner)',
  months: [
    { m: { so: 'Okt', en: 'Oct' }, rev: 118400, cogs: 70200, opex: 21800 },
    { m: { so: 'Nof', en: 'Nov' }, rev: 126900, cogs: 74100, opex: 22500 },
    { m: { so: 'Dis', en: 'Dec' }, rev: 141300, cogs: 81900, opex: 24100 },
  ],
  branches: [
    { n: 'Hodan HQ', v: 146200 }, { n: 'Bakaara Market', v: 118900 }, { n: 'Hargeisa Center', v: 77800 }, { n: 'Garowe Mall', v: 43700 },
  ],
  cash: 86420, ar: 38110, ap: 22940, stock: 553600, zakat: 14980,
}

/* ───────── labels ───────── */
export const labelItems = [
  { sku: 'NK-AF1-W-42', ean: '6291041500213', name: 'Nike Air Force 1 Low', size: '42', color: 'White', hex: '#f3f3f3', price: 89, was: 99, cat: { so: 'Kabo', en: 'Shoes' } },
  { sku: 'AD-SMB-BK-41', ean: '6291041500220', name: 'Adidas Samba OG', size: '41', color: 'Black/Gum', hex: '#1b1b1b', price: 82, cat: { so: 'Kabo', en: 'Shoes' } },
  { sku: 'AB-LIN-BG-L', ean: '6291041500237', name: 'Linen Abaya Premium', size: 'L', color: 'Beige', hex: '#d8c3a5', price: 54, cat: { so: 'Cabaayado', en: 'Abayas' } },
  { sku: 'MC-THB-WH-XL', ean: '6291041500244', name: 'Men\'s Qamiis Thobe', size: 'XL', color: 'White', hex: '#ffffff', price: 35, cat: { so: 'Ragga', en: 'Menswear' } },
  { sku: 'SD-LTH-BR-43', ean: '6291041500251', name: 'Leather Sandals', size: '43', color: 'Brown', hex: '#7a4a24', price: 29, was: 34, cat: { so: 'Kabo', en: 'Shoes' } },
  { sku: 'KD-SNK-LED-30', ean: '6291041500268', name: 'Kids LED Sneakers', size: '30', color: 'Pink', hex: '#f6a6c1', price: 24, cat: { so: 'Carruur', en: 'Kids' } },
]

export const carton = {
  no: 'CTN-0642-07',
  idx: 7, of: 12,
  transfer: 'TRF-2026-0642',
  sscc: '00362910415000064207',
  weight: '18.4 kg',
  dims: '60 × 40 × 35 cm',
  contents: [
    { sku: 'NK-AF1-W-42', name: 'Nike AF1 Low · 42 · White', qty: 12 },
    { sku: 'NK-AF1-W-43', name: 'Nike AF1 Low · 43 · White', qty: 6 },
  ],
}
