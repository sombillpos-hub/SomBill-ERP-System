import { seeded } from '@accountant/lib/utils'
import { customers, suppliers, employees, EXPENSE_CATS, expenses as baseExpenses, branches, type PayMethod, type ExpCat, type Employee } from './mock'

const r = seeded(40261218)
const pick = <T,>(arr: readonly T[]) => arr[Math.floor(r() * arr.length)]!
const between = (a: number, b: number) => Math.round(a + r() * (b - a))
const pad = (n: number, w = 4) => String(n).padStart(w, '0')
export const dayStr = (daysAgo: number) => {
  const d = new Date(2026, 11, 18)
  d.setDate(d.getDate() - daysAgo)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1, 2)}-${pad(d.getDate(), 2)}`
}
export const TODAY = dayStr(0)
export const daysBetween = (a: string, b: string) => Math.round((new Date(b).getTime() - new Date(a).getTime()) / 86400000)

/* ───────── the signed-in accountant ───────── */
export const ME = {
  id: 'E-112', name: 'Naima Shire', first: 'Naima', email: 'naima@hodanfashion.so', phone: '+252 61 448 2210',
  title: 'Senior Accountant', code: 'ACC-02', hue: 16, branches: ['all', 'hq', 'bakaara', 'hargeisa', 'garowe', 'wh'],
  expenseApproveUpTo: 1500, journalApproveUpTo: 25000, cpa: 'ACCA · Part-qualified', joined: '2022-01-09',
}

/* ───────── chart of accounts ───────── */
export type AccType = 'asset' | 'liability' | 'equity' | 'revenue' | 'expense'
export interface Acc { code: string; name: string; so: string; type: AccType; balance: number; parent?: string; group?: boolean; contra?: boolean; system?: boolean; active: boolean; currency: 'USD' | 'SOS'; desc?: string }

export const TYPE_META: Record<AccType, { en: string; so: string; color: string; normal: 'debit' | 'credit'; range: string; cube: string }> = {
  asset: { en: 'Assets', so: 'Hantida', color: '#FC8321', normal: 'debit', range: '1000–1999', cube: '' },
  liability: { en: 'Liabilities', so: 'Deymaha', color: '#FF4D6A', normal: 'credit', range: '2000–2999', cube: 'c-danger' },
  equity: { en: 'Equity', so: 'Raasumaalka', color: '#A98BFF', normal: 'credit', range: '3000–3999', cube: 'c-violet' },
  revenue: { en: 'Revenue', so: 'Dakhliga', color: '#22D39A', normal: 'credit', range: '4000–4999', cube: 'c-success' },
  expense: { en: 'Expenses', so: 'Kharashaadka', color: '#5B9BFF', normal: 'debit', range: '5000–6999', cube: 'c-info' },
}

const L = (code: string, name: string, so: string, type: AccType, balance: number, parent: string, extra: Partial<Acc> = {}): Acc => ({ code, name, so, type, balance, parent, active: true, currency: 'USD', ...extra })
const G = (code: string, name: string, so: string, type: AccType, parent?: string): Acc => ({ code, name, so, type, balance: 0, parent, group: true, active: true, currency: 'USD', system: true })

export const SEED_ACCOUNTS: Acc[] = (() => {
  const a: Acc[] = [
    G('1000', 'Assets', 'Hantida', 'asset'),
    G('1001', 'Cash & Cash Equivalents', 'Lacag & u dhigma', 'asset', '1000'),
    L('1010', 'Cash on Hand — POS Drawers', 'Lacagta khasnadaha POS', 'asset', 18450, '1001', { system: true, desc: 'Sum of all open cashier drawers' }),
    L('1011', 'Petty Cash', 'Lacag yar-yar', 'asset', 1250, '1001'),
    L('1020', 'EVC Plus — Hormuud', 'EVC Plus — Hormuud', 'asset', 24880, '1001', { system: true }),
    L('1021', 'Zaad — Telesom', 'Zaad — Telesom', 'asset', 9620, '1001', { system: true }),
    L('1022', 'eDahab — Somtel', 'eDahab — Somtel', 'asset', 7880, '1001', { system: true }),
    L('1030', 'Premier Bank — Current', 'Premier Bank — Jaari', 'asset', 96200, '1001'),
    L('1031', 'Salaam Somali Bank', 'Salaam Somali Bank', 'asset', 41300, '1001'),
    G('1100', 'Receivables', 'Lacagaha la leeyahay', 'asset', '1000'),
    L('1110', 'Accounts Receivable — Trade', 'Deymaha macaamiisha', 'asset', 61740, '1100', { system: true }),
    L('1150', 'Staff Advances', 'Horumarinta shaqaalaha', 'asset', 2400, '1100'),
    L('1300', 'Prepaid Rent', 'Kiro hore loo bixiyay', 'asset', 7200, '1100'),
    G('1200', 'Inventory', 'Alaabta bakhaarka', 'asset', '1000'),
    L('1210', 'Inventory — Shops', 'Alaabta dukaamada', 'asset', 340700, '1200', { system: true }),
    L('1220', 'Inventory — Central Warehouse', 'Alaabta bakhaarka dhexe', 'asset', 212900, '1200', { system: true }),
    G('1500', 'Fixed Assets', 'Hantida go’an', 'asset', '1000'),
    L('1510', 'Fixtures & Equipment', 'Qalabka & alaab-guri', 'asset', 38900, '1500'),
    L('1590', 'Accumulated Depreciation', 'Qiimo-dhaca la urursaday', 'asset', -9700, '1500', { contra: true }),

    G('2000', 'Liabilities', 'Deymaha', 'liability'),
    L('2010', 'Accounts Payable — Suppliers', 'Deymaha alaab-qeybiyeyaasha', 'liability', 70350, '2000', { system: true }),
    L('2100', 'Salaries Payable', 'Mushaar la bixin doono', 'liability', 9800, '2000'),
    L('2200', 'Customer Deposits', 'Dhigaalka macaamiisha', 'liability', 6500, '2000'),
    L('2300', 'Short-term Loan — Salaam Bank', 'Amaah gaaban — Salaam Bank', 'liability', 12000, '2000'),
    L('2400', 'Sales Tax Payable', 'Canshuurta iibka', 'liability', 4860, '2000'),
    L('2500', 'Accrued Expenses', 'Kharash la urursaday', 'liability', 3140, '2000'),

    G('3000', 'Equity', 'Raasumaalka', 'equity'),
    L('3010', "Owner's Capital", 'Raasumaalka milkiilaha', 'equity', 480000, '3000'),
    L('3020', 'Retained Earnings', 'Faa’iidada la hayo', 'equity', 0, '3000', { system: true }),
    L('3030', "Owner's Drawings", 'La-bixida milkiilaha', 'equity', -18000, '3000', { contra: true }),

    G('4000', 'Revenue', 'Dakhliga', 'revenue'),
    L('4010', 'Retail Sales', 'Iibka tafaariiqda', 'revenue', 962300, '4000', { system: true }),
    L('4020', 'Wholesale Sales', 'Iibka jumlada', 'revenue', 548700, '4000', { system: true }),
    L('4030', 'Other Income', 'Dakhli kale', 'revenue', 17400, '4000'),
    L('4040', 'Sales Returns & Allowances', 'Celinta iibka', 'revenue', -21600, '4000', { contra: true, system: true }),

    G('5000', 'Cost of Goods Sold', 'Qiimaha alaabta la iibiyay', 'expense'),
    L('5010', 'Cost of Goods Sold', 'Qiimaha alaabta (COGS)', 'expense', 884600, '5000', { system: true }),
    L('5020', 'Landed Costs (Freight & Customs)', 'Kharashka keenista (Rar & Kastam)', 'expense', 66600, '5000'),

    G('6000', 'Operating Expenses', 'Kharashaadka hawlgalka', 'expense'),
    L('6010', 'Rent', 'Kirada', 'expense', 86400, '6000'),
    L('6020', 'Salaries & Wages', 'Mushaharka', 'expense', 164200, '6000'),
    L('6030', 'Electricity & Water', 'Koronto & Biyo', 'expense', 28160, '6000'),
    L('6040', 'Marketing', 'Suuq-geyn', 'expense', 40000, '6000'),
    L('6050', 'Transport & Fuel', 'Gaadiid & Shidaal', 'expense', 22350, '6000'),
    L('6060', 'Internet & Telecom', 'Internet & Isgaarsiin', 'expense', 9840, '6000'),
    L('6070', 'Repairs & Maintenance', 'Dayactir', 'expense', 7420, '6000'),
    L('6080', 'Bank & Mobile Money Charges', 'Khidmadda bangiga & EVC', 'expense', 3960, '6000'),
    L('6090', 'Depreciation', 'Qiimo-dhac', 'expense', 9700, '6000'),
    L('6100', 'Miscellaneous', 'Kuwo kale', 'expense', 5230, '6000'),
  ]
  const sum = (t: AccType) => a.filter((x) => !x.group && x.type === t).reduce((s, x) => s + x.balance, 0)
  const re = sum('asset') + sum('expense') - (sum('liability') + sum('equity') + sum('revenue'))
  a.find((x) => x.code === '3020')!.balance = re
  return a
})()

export const accName = (accts: Acc[], code: string, lang: 'so' | 'en' = 'en') => { const x = accts.find((a) => a.code === code); return x ? (lang === 'so' ? x.so : x.name) : code }

/** Roll leaf balances up into group accounts */
export function rollup(accts: Acc[]): Acc[] {
  const total = (code: string): number => accts.filter((x) => x.parent === code).reduce((s, x) => s + (x.group ? total(x.code) : x.balance), 0)
  return accts.map((x) => (x.group ? { ...x, balance: total(x.code) } : x))
}
export const typeTotal = (accts: Acc[], t: AccType) => accts.filter((x) => !x.group && x.type === t).reduce((s, x) => s + x.balance, 0)

/* ───────── monthly distribution (Jan–Dec 2026; Dec is month-to-date) ───────── */
export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const
export const MONTHS_SO = ['Jan', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Lul', 'Ago', 'Seb', 'Okt', 'Nof', 'Dis'] as const
const W = (() => {
  const raw = [0.92, 0.9, 1.32, 1.38, 0.98, 1.2, 0.95, 0.97, 1.0, 1.04, 1.08, 0.62]
  const s = raw.reduce((a, b) => a + b, 0)
  return raw.map((x) => x / s)
})()
export const monthlyPL = MONTHS.map((m, i) => {
  const n = () => 0.94 + r() * 0.12
  const retail = Math.round(962300 * W[i]! * n())
  const wholesale = Math.round(548700 * W[i]! * n())
  const other = Math.round(17400 * W[i]! * n())
  const returns = Math.round(21600 * W[i]! * n())
  const revenue = retail + wholesale + other - returns
  const cogs = Math.round((884600 + 66600) * W[i]! * (0.97 + r() * 0.06))
  const opexBase = (86400 + 164200 + 28160 + 40000 + 22350 + 9840 + 7420 + 3960 + 9700 + 5230) / 11.6
  const opex = Math.round(opexBase * (i === 11 ? 0.6 : 1) * (0.92 + r() * 0.16))
  const cashIn = Math.round(revenue * (0.9 + r() * 0.07))
  const cashOut = Math.round((cogs + opex) * (0.93 + r() * 0.08))
  return { m, i, retail, wholesale, other, returns, revenue, cogs, gross: revenue - cogs, opex, net: revenue - cogs - opex, cashIn, cashOut, margin: +(((revenue - cogs - opex) / revenue) * 100).toFixed(1) }
})

export const dailyCash = Array.from({ length: 30 }).map((_, i) => {
  const d = new Date(2026, 11, 18); d.setDate(d.getDate() - (29 - i))
  const fri = d.getDay() === 5
  const inflow = Math.round((fri ? 3200 : 5600) * (0.8 + r() * 0.5))
  const outflow = Math.round((i % 7 === 3 ? 9800 : 3600) * (0.7 + r() * 0.5))
  return { d: `${d.getDate()}/${d.getMonth() + 1}`, inflow, outflow, net: inflow - outflow }
})

/* ───────── journals ───────── */
export type JStatus = 'posted' | 'draft' | 'pending_approval' | 'reversed'
export type JSource = 'pos' | 'sales' | 'purchase' | 'payroll' | 'expense' | 'bank' | 'manual' | 'inventory'
export interface JLine { account: string; debit: number; credit: number; memo?: string; branch?: string }
export interface Journal { id: string; date: string; memo: string; ref: string; lines: JLine[]; by: string; source: JSource; status: JStatus; attachments?: number; reversalOf?: string }

export const SOURCE_META: Record<JSource, { en: string; so: string; color: string }> = {
  pos: { en: 'POS', so: 'POS', color: '#FC8321' }, sales: { en: 'Sales', so: 'Iib', color: '#22D39A' }, purchase: { en: 'Purchase', so: 'Iibsi', color: '#5B9BFF' },
  payroll: { en: 'Payroll', so: 'Mushahar', color: '#A98BFF' }, expense: { en: 'Expense', so: 'Kharash', color: '#FF4D6A' }, bank: { en: 'Bank', so: 'Bangi', color: '#FFB547' },
  manual: { en: 'Manual', so: 'Gacan', color: '#E7CFC7' }, inventory: { en: 'Inventory', so: 'Bakhaar', color: '#F36A19' },
}

const SHOP_NAMES = customers.filter((c) => c.type === 'wholesale').map((c) => c.name)
const branchIds = ['hq', 'bakaara', 'hargeisa', 'garowe']
export const SEED_JOURNALS: Journal[] = (() => {
  const out: Journal[] = []
  let id = 1060
  for (let day = 0; day < 42; day++) {
    const date = dayStr(day)
    const b = branchIds[day % 4]!
    const bn = branches.find((x) => x.id === b)!.name
    const cash = between(900, 2600), evc = between(1400, 3900), zaad = b === 'hargeisa' ? between(600, 1600) : 0
    const tot = cash + evc + zaad
    out.push({ id: `JE-${id--}`, date, memo: `Daily POS sales — ${bn}`, ref: `Z-${date.slice(5).replace('-', '')}-${b.toUpperCase().slice(0, 3)}`, source: 'pos', status: 'posted', by: 'System',
      lines: [{ account: '1010', debit: cash, credit: 0, branch: b }, { account: '1020', debit: evc, credit: 0, branch: b }, ...(zaad ? [{ account: '1021', debit: zaad, credit: 0, branch: b }] : []), { account: '4010', debit: 0, credit: tot, branch: b }] })
    const cogs = Math.round(tot * 0.62)
    out.push({ id: `JE-${id--}`, date, memo: `COGS for POS sales — ${bn}`, ref: `Z-${date.slice(5).replace('-', '')}-${b.toUpperCase().slice(0, 3)}`, source: 'inventory', status: 'posted', by: 'System',
      lines: [{ account: '5010', debit: cogs, credit: 0, branch: b }, { account: '1210', debit: 0, credit: cogs, branch: b }] })
    if (day % 2 === 0) {
      const amt = between(2200, 9400); const shop = pick(SHOP_NAMES)
      out.push({ id: `JE-${id--}`, date, memo: `Wholesale invoice — ${shop}`, ref: `WO-26${pad(1460 - day, 4)}`, source: 'sales', status: 'posted', by: 'System', lines: [{ account: '1110', debit: amt, credit: 0 }, { account: '4020', debit: 0, credit: amt }] })
    }
    if (day % 3 === 1) {
      const amt = between(600, 4200); const shop = pick(SHOP_NAMES)
      out.push({ id: `JE-${id--}`, date, memo: `Debt collection — ${shop}`, ref: `PAY-${7790 - day}`, source: 'bank', status: 'posted', by: 'System', lines: [{ account: day % 2 ? '1030' : '1020', debit: amt, credit: 0 }, { account: '1110', debit: 0, credit: amt }] })
    }
    if (day % 5 === 2) {
      const s = suppliers[day % 6]!; const amt = between(2500, 9000)
      out.push({ id: `JE-${id--}`, date, memo: `Supplier payment — ${s.name}`, ref: `PO-26${pad(176 - day, 3)}`, source: 'purchase', status: 'posted', by: 'Mustafe Warsame', attachments: 1, lines: [{ account: '2010', debit: amt, credit: 0 }, { account: '1030', debit: 0, credit: amt }] })
    }
    if (day % 6 === 4) {
      const amt = between(80, 1900); const acct = pick(['6030', '6040', '6050', '6060', '6070'])
      out.push({ id: `JE-${id--}`, date, memo: `Expense — ${pick(['Banadir Electric bill', 'Facebook & TikTok ads', 'Truck hire Port → Warehouse', 'Hormuud fibre internet', 'AC repair'])}`, ref: `EXP-${330 - day}`, source: 'expense', status: 'posted', by: ME.name, attachments: 1, lines: [{ account: acct, debit: amt, credit: 0, branch: b }, { account: pick(['1011', '1020', '1030']), debit: 0, credit: amt }] })
    }
  }
  // manual and special entries
  out.splice(3, 0,
    { id: 'JE-1099', date: dayStr(0), memo: 'Accrue December rent — all shops', ref: 'ACR-1226', source: 'manual', status: 'pending_approval', by: ME.name, lines: [{ account: '6010', debit: 7200, credit: 0 }, { account: '2500', debit: 0, credit: 7200 }] },
    { id: 'JE-1098', date: dayStr(0), memo: 'Monthly depreciation — fixtures (straight-line, 5y)', ref: 'DEP-1226', source: 'manual', status: 'draft', by: ME.name, lines: [{ account: '6090', debit: 810, credit: 0 }, { account: '1590', debit: 0, credit: 810 }] },
    { id: 'JE-1097', date: dayStr(1), memo: 'EVC Plus merchant fees — November', ref: 'HRM-STMT-11', source: 'bank', status: 'posted', by: ME.name, attachments: 1, lines: [{ account: '6080', debit: 312, credit: 0 }, { account: '1020', debit: 0, credit: 312 }] },
    { id: 'JE-1096', date: dayStr(2), memo: 'Landed cost allocation — container GZ-118', ref: 'PO-26174', source: 'purchase', status: 'posted', by: 'Mustafe Warsame', attachments: 3, lines: [{ account: '1220', debit: 4260, credit: 0 }, { account: '5020', debit: 0, credit: 4260 }] },
    { id: 'JE-1095', date: dayStr(6), memo: 'Payroll run November 2026', ref: 'PR-2611', source: 'payroll', status: 'posted', by: ME.name, lines: [{ account: '6020', debit: 9640, credit: 0 }, { account: '1150', debit: 0, credit: 420 }, { account: '1030', debit: 0, credit: 9220 }] },
    { id: 'JE-1094', date: dayStr(7), memo: 'Loan repayment — Salaam Bank', ref: 'LN-07', source: 'bank', status: 'posted', by: 'Mustafe Warsame', lines: [{ account: '2300', debit: 1000, credit: 0 }, { account: '1031', debit: 0, credit: 1000 }] },
    { id: 'JE-1093', date: dayStr(9), memo: 'Damaged stock write-off — water damage', ref: 'ADJ-392', source: 'inventory', status: 'reversed', by: 'Yusuf Daahir', lines: [{ account: '6100', debit: 340, credit: 0 }, { account: '1220', debit: 0, credit: 340 }] },
  )
  return out
})()

export const journalTotal = (j: Journal) => j.lines.reduce((a, l) => a + l.debit, 0)
export const isBalanced = (lines: JLine[]) => Math.abs(lines.reduce((a, l) => a + l.debit - l.credit, 0)) < 0.005

/* ───────── treasury: banks & wallets ───────── */
export interface Wallet { code: string; name: string; kind: 'cash' | 'mobile' | 'bank'; institution: string; number: string; hue: number; grad: [string, string]; lastRecon: string; unreconciled: number; logo: string }
export const WALLETS: Wallet[] = [
  { code: '1030', name: 'Premier Bank', kind: 'bank', institution: 'Premier Bank Somalia', number: '0012 4471 8830', hue: 210, grad: ['#1B3B8F', '#4D7CFF'], lastRecon: dayStr(18), unreconciled: 6, logo: 'PB' },
  { code: '1031', name: 'Salaam Bank', kind: 'bank', institution: 'Salaam Somali Bank', number: '7720 0091 4415', hue: 150, grad: ['#0B6B4B', '#22D39A'], lastRecon: dayStr(4), unreconciled: 2, logo: 'SB' },
  { code: '1020', name: 'EVC Plus', kind: 'mobile', institution: 'Hormuud Telecom', number: 'Merchant 445 210', hue: 12, grad: ['#8F0005', '#FC8321'], lastRecon: dayStr(1), unreconciled: 14, logo: 'EVC' },
  { code: '1021', name: 'Zaad', kind: 'mobile', institution: 'Telesom', number: 'Merchant 63 772', hue: 140, grad: ['#0E5E2E', '#5CC86B'], lastRecon: dayStr(2), unreconciled: 5, logo: 'ZAAD' },
  { code: '1022', name: 'eDahab', kind: 'mobile', institution: 'Somtel', number: 'Merchant 66 019', hue: 45, grad: ['#8A5A00', '#FFB547'], lastRecon: dayStr(3), unreconciled: 3, logo: 'eD' },
  { code: '1010', name: 'POS Drawers', kind: 'cash', institution: '4 branches · 9 drawers', number: 'Cash', hue: 0, grad: ['#3A0D08', '#E94312'], lastRecon: dayStr(0), unreconciled: 3, logo: '$' },
  { code: '1011', name: 'Petty Cash', kind: 'cash', institution: 'Hodan HQ office safe', number: 'Safe #1', hue: 30, grad: ['#4A2A10', '#C9853A'], lastRecon: dayStr(7), unreconciled: 0, logo: '¢' },
]

export interface StmtLine { id: string; date: string; desc: string; amount: number; match?: string; suggested?: string; status: 'matched' | 'suggested' | 'unmatched' }
export const BANK_STATEMENT: StmtLine[] = [
  { id: 'BS-01', date: dayStr(1), desc: 'TRF IN XAMAR FASHION CTR REF 7789', amount: 3150, match: 'JE-1057', status: 'matched' },
  { id: 'BS-02', date: dayStr(1), desc: 'SERVICE CHARGE DEC', amount: -45, status: 'unmatched' },
  { id: 'BS-03', date: dayStr(2), desc: 'TT OUT DUBAI SPORTS HUB LLC', amount: -6500, suggested: 'JE-1044', status: 'suggested' },
  { id: 'BS-04', date: dayStr(3), desc: 'CASH DEPOSIT HODAN HQ', amount: 4800, suggested: 'JE-1041', status: 'suggested' },
  { id: 'BS-05', date: dayStr(4), desc: 'TRF IN BARWAAQO SHOES WS', amount: 2400, match: 'JE-1038', status: 'matched' },
  { id: 'BS-06', date: dayStr(5), desc: 'CHQ 000418 BANADIR ELECTRIC', amount: -612, status: 'unmatched' },
  { id: 'BS-07', date: dayStr(6), desc: 'PAYROLL BATCH NOV-26', amount: -9220, match: 'JE-1095', status: 'matched' },
  { id: 'BS-08', date: dayStr(7), desc: 'INTEREST CREDIT', amount: 18, status: 'unmatched' },
  { id: 'BS-09', date: dayStr(8), desc: 'TRF IN DAALLO TRADING', amount: 5200, suggested: 'JE-1022', status: 'suggested' },
  { id: 'BS-10', date: dayStr(9), desc: 'TT OUT GUANGZHOU FOOTWEAR', amount: -8400, match: 'JE-1019', status: 'matched' },
]

/* ───────── cashier shift reconciliation ───────── */
export interface Shift { id: string; cashier: string; branch: string; drawer: string; date: string; open: string; close: string; opening: number; cashSales: number; cashRefunds: number; payouts: number; counted: number; mobileExpected: number; mobileConfirmed: number; status: 'pending' | 'approved' | 'flagged'; note?: string }
export const SEED_SHIFTS: Shift[] = (() => {
  const cashiers = employees.filter((e) => e.role === 'cashier')
  return Array.from({ length: 16 }).map((_, i) => {
    const c = cashiers[i % cashiers.length]!
    const opening = pick([100, 150, 200])
    const cashSales = between(700, 2600), cashRefunds = i % 5 === 0 ? between(20, 90) : 0, payouts = i % 4 === 1 ? between(10, 60) : 0
    const expected = opening + cashSales - cashRefunds - payouts
    const variance = i === 0 ? -42 : i === 2 ? 15 : i === 5 ? -120 : i === 9 ? -6 : i % 3 === 0 ? between(-3, 3) : 0
    const mobileExpected = between(900, 3800)
    return {
      id: `SH-${pad(2680 - i)}`, cashier: c.name, branch: c.branch, drawer: `POS-${c.branch.toUpperCase().slice(0, 2)}-0${(i % 3) + 1}`, date: dayStr(Math.floor(i / 4)),
      open: '08:0' + (i % 6), close: i < 2 ? '—' : `${17 + (i % 4)}:${pad(between(0, 59), 2)}`, opening, cashSales, cashRefunds, payouts, counted: expected + variance,
      mobileExpected, mobileConfirmed: i === 3 ? mobileExpected - 25 : mobileExpected, status: i < 4 ? 'pending' : i === 5 ? 'flagged' : 'approved', note: i === 5 ? 'Recount requested — $120 short' : undefined,
    } as Shift
  })
})()
export const shiftExpected = (s: Shift) => s.opening + s.cashSales - s.cashRefunds - s.payouts
export const shiftVariance = (s: Shift) => s.counted - shiftExpected(s) + (s.mobileConfirmed - s.mobileExpected)

/* ───────── receivables (AR) & payables (AP) ───────── */
export interface Invoice { id: string; party: string; partyId: string; date: string; due: string; amount: number; paid: number; kind: 'ar' | 'ap'; ref: string; status: 'open' | 'partial' | 'paid' | 'overdue' }
export const SEED_INVOICES: Invoice[] = (() => {
  const out: Invoice[] = []
  customers.filter((c) => c.balance > 0 && c.type === 'wholesale').forEach((c, ci) => {
    let left = c.balance
    let k = 0
    while (left > 0 && k < 3) {
      const amt = k === 2 ? left : Math.min(left, between(1200, 6000))
      const age = c.overdueDays ? c.overdueDays + 30 - k * 18 : between(4, 26)
      const date = dayStr(Math.max(1, age)); const due = dayStr(Math.max(1, age) - 30)
      const paid = k === 0 && ci % 2 ? Math.round(amt * 0.3) : 0
      out.push({ id: `INV-26${pad(4890 - out.length, 4)}`, party: c.name, partyId: c.id, date, due, amount: amt + paid, paid, kind: 'ar', ref: `WO-26${pad(1400 - out.length, 4)}`, status: 'open' })
      left -= amt; k++
    }
  })
  const retailDebt = customers.filter((c) => c.balance > 0 && c.type === 'retail')
  retailDebt.forEach((c) => out.push({ id: `INV-26${pad(4890 - out.length, 4)}`, party: c.name, partyId: c.id, date: dayStr(c.overdueDays + 7), due: dayStr(c.overdueDays), amount: c.balance, paid: 0, kind: 'ar', ref: 'POS credit', status: 'open' }))
  suppliers.filter((s) => s.payable > 0).forEach((s, si) => {
    const parts = s.payable > 9000 ? [Math.round(s.payable * 0.6), s.payable - Math.round(s.payable * 0.6)] : [s.payable]
    parts.forEach((amt, k) => {
      const age = between(5, 60) - k * 15
      out.push({ id: `BILL-${pad(880 - out.length, 3)}`, party: s.name, partyId: s.id, date: dayStr(Math.max(2, age)), due: dayStr(Math.max(2, age) - (s.terms.includes('45') ? 45 : s.terms.includes('15') ? 15 : 30)), amount: amt, paid: 0, kind: 'ap', ref: `PO-26${pad(170 - si * 2 - k, 3)}`, status: 'open' })
    })
  })
  return out.map((x) => ({ ...x, status: x.paid >= x.amount ? 'paid' : daysBetween(x.due, TODAY) > 0 ? 'overdue' : x.paid > 0 ? 'partial' : 'open' }))
})()
export const BUCKETS = [
  { key: 'current', en: 'Current', so: 'Waqtigii', min: -9999, max: 0, color: '#22D39A' },
  { key: 'd30', en: '1–30 days', so: '1–30 maalmood', min: 1, max: 30, color: '#FFB547' },
  { key: 'd60', en: '31–60 days', so: '31–60 maalmood', min: 31, max: 60, color: '#FC8321' },
  { key: 'd90', en: '61–90 days', so: '61–90 maalmood', min: 61, max: 90, color: '#E94312' },
  { key: 'd90p', en: '90+ days', so: '90+ maalmood', min: 91, max: 99999, color: '#BC0007' },
] as const
export const bucketOf = (inv: Invoice) => { const late = daysBetween(inv.due, TODAY); return BUCKETS.find((b) => late >= b.min && late <= b.max)!.key }

/* ───────── expenses (with receipt verification) ───────── */
export interface AExpense { id: string; date: string; category: ExpCat; description: string; branch: string; amount: number; method: PayMethod; by: string; receipt: 'verified' | 'unverified' | 'missing'; status: 'approved' | 'pending' | 'rejected'; recurring: boolean; vendor: string; account: string; posted: boolean }
export const CAT_ACCOUNT: Record<ExpCat, string> = { rent: '6010', salaries: '6020', utilities: '6030', transport: '6050', marketing: '6040', telecom: '6060', maintenance: '6070', misc: '6100' }
const VENDORS: Record<ExpCat, string[]> = {
  rent: ['Landlord · Xaaji Cabdullaahi', 'Bakaara Properties'], salaries: ['Casual labour crew'], utilities: ['Banadir Electric (BECO)', 'Water tanker — Xamar'], transport: ['Port Trucking Co.', 'Shell KM4'],
  marketing: ['Meta Ads', 'Radio Kulmiye', 'Print House Hodan'], telecom: ['Hormuud Telecom', 'Somtel'], maintenance: ['CoolAir Services', 'Epson Somalia'], misc: ['Office Mart', 'Premier Bank'],
}
export const SEED_EXPENSES: AExpense[] = baseExpenses.map((e, i) => ({
  ...e, receipt: !e.receipt ? 'missing' : i % 4 === 0 && e.status !== 'rejected' ? 'unverified' : 'verified', status: e.status === 'approved' && i % 9 === 2 ? 'pending' : e.status,
  vendor: VENDORS[e.category][i % VENDORS[e.category].length]!, account: CAT_ACCOUNT[e.category], posted: e.status === 'approved' && i % 9 !== 2,
}))
export { EXPENSE_CATS }

/* ───────── budgets ───────── */
export const BUDGETS: { cat: ExpCat; monthly: number; ytd: number; actualYtd: number; actualMonth: number }[] = EXPENSE_CATS.map((c) => {
  const acc = SEED_ACCOUNTS.find((a) => a.code === CAT_ACCOUNT[c.id])!
  const monthly = Math.round((acc.balance / 11.6) * (c.id === 'marketing' ? 0.85 : c.id === 'utilities' ? 1.08 : 1.04) / 10) * 10
  return { cat: c.id, monthly, ytd: Math.round(monthly * 11.6), actualYtd: acc.balance, actualMonth: Math.round((acc.balance / 11.6) * 0.6 * (c.id === 'marketing' ? 1.45 : 0.9 + r() * 0.2)) }
})

/* ───────── payroll ───────── */
export interface PayLine { empId: string; name: string; role: Employee['role']; branch: string; base: number; allowance: number; overtime: number; bonus: number; advance: number; absentDays: number; deduction: number; net: number; method: 'bank' | 'evc' | 'zaad' | 'cash'; hue: number }
export function buildPayLines(): PayLine[] {
  return employees.filter((e) => e.status !== 'disabled').map((e, i) => {
    const allowance = e.role === 'manager' ? 120 : e.role === 'accountant' ? 80 : 40
    const overtime = i % 4 === 1 ? between(20, 90) : 0
    const bonus = e.role === 'sales' || e.role === 'cashier' ? (i % 3 === 0 ? between(30, 140) : 0) : 0
    const advance = i % 6 === 2 ? between(50, 150) : 0
    const absentDays = i % 7 === 3 ? 1 : i === 9 ? 0 : 0
    const deduction = Math.round((e.salary / 26) * absentDays)
    return { empId: e.id, name: e.name, role: e.role, branch: e.branch, base: e.salary, allowance, overtime, bonus, advance, absentDays, deduction, net: e.salary + allowance + overtime + bonus - advance - deduction, method: e.role === 'manager' || e.role === 'accountant' ? 'bank' : i % 3 === 0 ? 'zaad' : 'evc', hue: e.hue }
  })
}
export interface PayRun { id: string; period: string; employees: number; gross: number; deductions: number; net: number; status: 'draft' | 'pending_approval' | 'approved' | 'paid'; paidOn?: string; step: number }
export const PAY_HISTORY: PayRun[] = ['Nov 2026', 'Oct 2026', 'Sep 2026', 'Aug 2026', 'Jul 2026', 'Jun 2026'].map((p, i) => {
  const gross = 9640 - i * 140 + between(-80, 80); const ded = between(260, 520)
  return { id: `PR-26${pad(11 - i, 2)}`, period: p, employees: 17 - (i > 2 ? 1 : 0), gross, deductions: ded, net: gross - ded, status: 'paid', paidOn: dayStr(18 + i * 30 + 6), step: 4 }
})

/* ───────── period close ───────── */
export interface CloseTask { id: string; en: string; so: string; owner: string; done: boolean; auto?: boolean; to?: string }
export const SEED_CLOSE: CloseTask[] = [
  { id: 'c1', en: 'All POS shifts reconciled & approved', so: 'Dhammaan shift-yada POS waa la hubiyay', owner: ME.name, done: false, to: '/accountant/payments?tab=shifts' },
  { id: 'c2', en: 'Bank & mobile money reconciled', so: 'Bangiga & mobile money waa la isku-dheelitiray', owner: ME.name, done: false, to: '/accountant/banking' },
  { id: 'c3', en: 'Expense receipts verified', so: 'Rasiidhada kharashka waa la hubiyay', owner: ME.name, done: false, to: '/accountant/expenses' },
  { id: 'c4', en: 'Supplier bills & landed costs posted', so: 'Biilasha & landed costs waa la diiwaangeliyay', owner: 'Mustafe Warsame', done: true },
  { id: 'c5', en: 'Inventory valuation matches GL', so: 'Qiimaha bakhaarka = General Ledger', owner: 'Yusuf Daahir', done: true, auto: true },
  { id: 'c6', en: 'Depreciation journal posted', so: 'Qiimo-dhaca waa la diiwaangeliyay', owner: ME.name, done: false, to: '/accountant/journals' },
  { id: 'c7', en: 'Accruals & prepayments booked', so: 'Accruals & prepayments waa la galiyay', owner: ME.name, done: false, to: '/accountant/journals' },
  { id: 'c8', en: 'Payroll run paid & journalised', so: 'Mushaharka waa la bixiyay & la diiwaangeliyay', owner: ME.name, done: false, to: '/accountant/payroll' },
  { id: 'c9', en: 'Trial balance reviewed (Dr = Cr)', so: 'Trial balance waa la eegay (Dr = Cr)', owner: ME.name, done: true, auto: true },
  { id: 'c10', en: 'Owner sign-off on P&L', so: 'Milkiiluhu wuxuu saxiixay P&L', owner: 'Hodan Abdi Farah', done: false },
]
export const CLOSED_PERIODS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov']

/* ───────── tax & zakat ───────── */
export const TAX = { salesTaxRate: 0.05, zakatRate: 0.025, hawlYearStart: '2026-01-01', nisabUSD: 6120, goldPrice: 72 }
