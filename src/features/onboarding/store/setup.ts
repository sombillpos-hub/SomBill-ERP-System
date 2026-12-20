/**
 * Onboarding state — a single persisted zustand store. Each slice maps 1:1 to the
 * tenant-setup API payloads (see src/lib/api.ts) so a real backend can be wired later.
 */
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { PayKey, RoleKey, StepKey } from '@onboarding/data/setup'

export const uid = (p = 'id') => `${p}_${Math.random().toString(36).slice(2, 9)}`
export const genPin = () => String(Math.floor(1000 + Math.random() * 9000))

export type BranchKind = 'shop' | 'warehouse' | 'both'
export interface Branch { id: string; code: string; name: string; kind: BranchKind; city: string; address: string; phone: string; terminals: number; main: boolean; hours: string }
export interface Staff { id: string; name: string; phone: string; email: string; role: RoleKey; branchId: string; pin: string; invite: 'whatsapp' | 'sms' | 'email'; status: 'draft' | 'sent' | 'active'; owner?: boolean }
export interface Product { id: string; name: string; category: string; brand: string; cost: number; price: number; sizes: string[]; colors: string[]; barcode: string; unit: 'pcs' | 'pair' | 'kg' | 'box'; carton: number; source: 'manual' | 'csv' | 'template' }
export interface PayMethod { key: PayKey; enabled: boolean; account: string; holder: string; branches: string[] }

export interface SetupState {
  company: { legalName: string; tradeName: string; type: string; regNo: string; tin: string; phone: string; email: string; website: string; city: string; address: string; logo: string | null; fiscalStart: number; timezone: string; language: 'so' | 'en'; owner: string; slug: string }
  branches: Branch[]
  currency: { base: 'USD' | 'SOS'; secondary: boolean; rate: number; rateMode: 'manual' | 'daily'; rounding: 0 | 100 | 500 | 1000; dual: boolean; priceEntry: 'USD' | 'SOS'; decimals: 0 | 2 }
  tax: { enabled: boolean; name: string; rate: number; inclusive: boolean; onReceipt: boolean; zakat: boolean; nisab: number; coa: string; taxId: string }
  team: Staff[]
  catalog: { categories: string[]; brands: string[]; products: Product[]; skuPattern: string; autoBarcode: boolean }
  stock: { qty: Record<string, Record<string, number>>; date: string; method: 'avg' | 'fifo' }
  payments: { methods: PayMethod[]; split: boolean; partial: boolean; creditLimit: number; floats: Record<string, number> }
  receipts: { paper: '58' | '80' | 'a4'; logo: boolean; header: string; footer: string; dual: boolean; qr: boolean; lang: 'so' | 'en' | 'both'; showTax: boolean; copies: number; returnDays: number }
  whatsapp: { number: string; connected: boolean; autoReceipt: boolean; reminders: boolean; reminderDays: number[]; lowStock: boolean; dailySummary: boolean; template: string }
  done: Partial<Record<StepKey, boolean>>
  skipped: Partial<Record<StepKey, boolean>>
  visited: Partial<Record<StepKey, boolean>>
  launched: boolean
  savedAt: number
  testSale: boolean
  // actions
  patch: <K extends keyof SetupState>(k: K, v: Partial<SetupState[K]>) => void
  set: <K extends keyof SetupState>(k: K, v: SetupState[K]) => void
  markDone: (k: StepKey, v?: boolean) => void
  skip: (k: StepKey) => void
  visit: (k: StepKey) => void
  reset: () => void
}

const HQ = 'br_hq'
const initial = () => ({
  company: {
    legalName: 'Hodan Fashion & Footwear Ltd', tradeName: 'Hodan Fashion & Footwear', type: 'shoes', regNo: 'MOCI-BN-2024-08817', tin: 'TIN 600-281-447',
    phone: '+252 61 774 2210', email: 'hodan@hodanfashion.so', website: 'hodanfashion.so', city: 'Muqdisho', address: 'Suuqa Bakaaraha, Wadada Wadnaha, Hodan',
    logo: null, fiscalStart: 0, timezone: 'Africa/Mogadishu (EAT, UTC+3)', language: 'so' as const, owner: 'Hodan Abdi Farah', slug: 'hodan-fashion',
  },
  branches: [
    { id: HQ, code: 'HQ', name: 'Hodan HQ — Bakaaraha', kind: 'shop' as const, city: 'Muqdisho', address: 'Suuqa Bakaaraha, Hodan', phone: '+252 61 774 2210', terminals: 2, main: true, hours: '08:00 – 21:00' },
  ],
  currency: { base: 'USD' as const, secondary: true, rate: 25700, rateMode: 'manual' as const, rounding: 500 as const, dual: true, priceEntry: 'USD' as const, decimals: 2 as const },
  tax: { enabled: false, name: 'Canshuurta Iibka', rate: 5, inclusive: true, onReceipt: true, zakat: true, nisab: 5960, coa: 'fashion', taxId: '' },
  team: [
    { id: 'st_owner', name: 'Hodan Abdi Farah', phone: '+252 61 774 2210', email: 'hodan@hodanfashion.so', role: 'manager' as const, branchId: HQ, pin: '1234', invite: 'email' as const, status: 'active' as const, owner: true },
  ],
  catalog: { categories: ['Sneakers', 'Kabo Rasmi ah', 'Sandal', 'Carruur'], brands: ['Nike', 'Adidas', 'Bata'], products: [] as Product[], skuPattern: '{BRAND}-{NAME}-{SIZE}-{COLOR}', autoBarcode: true },
  stock: { qty: {}, date: new Date().toISOString().slice(0, 10), method: 'avg' as const },
  payments: {
    methods: [
      { key: 'cash' as const, enabled: true, account: '', holder: '', branches: [] },
      { key: 'evc' as const, enabled: true, account: '617742210', holder: 'Hodan Fashion', branches: [] },
      { key: 'zaad' as const, enabled: false, account: '', holder: '', branches: [] },
      { key: 'edahab' as const, enabled: true, account: '627742210', holder: 'Hodan Fashion', branches: [] },
      { key: 'sahal' as const, enabled: false, account: '', holder: '', branches: [] },
      { key: 'premier' as const, enabled: true, account: '0102 4471 8820', holder: 'Hodan Fashion & Footwear Ltd', branches: [] },
      { key: 'dahabshiil' as const, enabled: false, account: '', holder: '', branches: [] },
      { key: 'salaam' as const, enabled: false, account: '', holder: '', branches: [] },
      { key: 'card' as const, enabled: false, account: '', holder: '', branches: [] },
      { key: 'credit' as const, enabled: true, account: '', holder: '', branches: [] },
    ],
    split: true, partial: true, creditLimit: 500, floats: { [HQ]: 100 },
  },
  receipts: { paper: '80' as const, logo: true, header: 'Mahadsanid! Ku soo dhawoow Hodan Fashion', footer: 'Alaabta waa la beddeli karaa 7 maalmood gudahood rasiid la’aan lama aqbalo.', dual: true, qr: true, lang: 'both' as const, showTax: true, copies: 1, returnDays: 7 },
  whatsapp: { number: '+252 61 774 2210', connected: false, autoReceipt: true, reminders: true, reminderDays: [3, 7, 14], lowStock: true, dailySummary: true, template: 'Salaan {customer} 👋\nMahadsanid iibsashadaada {business}!\nRasiid: {receipt_no}\nWadarta: {total}\nRasiidka PDF: {link}' },
  done: {}, skipped: {}, visited: {}, launched: false, savedAt: Date.now(), testSale: false,
})

export const useSetup = create<SetupState>()(
  persist(
    (set, get) => ({
      ...initial(),
      patch: (k, v) => set({ [k]: { ...(get()[k] as object), ...v }, savedAt: Date.now() } as Partial<SetupState>),
      set: (k, v) => set({ [k]: v, savedAt: Date.now() } as Partial<SetupState>),
      markDone: (k, v = true) => set({ done: { ...get().done, [k]: v }, skipped: { ...get().skipped, [k]: false }, savedAt: Date.now() }),
      skip: (k) => set({ skipped: { ...get().skipped, [k]: true }, savedAt: Date.now() }),
      visit: (k) => { if (!get().visited[k]) set({ visited: { ...get().visited, [k]: true } }) },
      reset: () => set({ ...initial() }),
    }),
    { name: 'sombill-onboarding', version: 1 },
  ),
)

/* ───────── derived helpers ───────── */
export interface Variant { sku: string; productId: string; name: string; size: string; color: string; cost: number; price: number; barcode: string }

const slug4 = (s: string, n = 4) => s.normalize('NFKD').replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, n) || 'X'

export function variantsOf(p: Product, pattern = '{BRAND}-{NAME}-{SIZE}-{COLOR}'): Variant[] {
  const sizes = p.sizes.length ? p.sizes : ['']
  const colors = p.colors.length ? p.colors : ['']
  const out: Variant[] = []
  let k = 0
  for (const s of sizes) for (const c of colors) {
    const sku = pattern.replace('{BRAND}', slug4(p.brand, 3)).replace('{NAME}', slug4(p.name, 4)).replace('{SIZE}', s ? slug4(s, 5) : '').replace('{COLOR}', c ? slug4(c, 3) : '').replace(/-+/g, '-').replace(/-$/, '')
    const bc = p.barcode || `629${String(Math.abs(hash(p.id)) % 1e6).padStart(6, '0')}${String(k).padStart(3, '0')}`
    out.push({ sku, productId: p.id, name: p.name, size: s, color: c, cost: p.cost, price: p.price, barcode: bc })
    k++
  }
  return out
}
export function allVariants(products: Product[], pattern?: string) { return products.flatMap((p) => variantsOf(p, pattern)) }
function hash(s: string) { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h }

/** Overall readiness: required steps weigh double. */
export function useProgress() {
  const done = useSetup((s) => s.done)
  const skipped = useSetup((s) => s.skipped)
  return { done, skipped }
}
