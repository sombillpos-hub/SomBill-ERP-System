import { create } from 'zustand'
import { movements as seedMoves, products as seedProducts, purchases as seedPOs, transfers as seedTransfers, suppliers as seedSuppliers, type Movement, type MoveType, type PO, type Product, type Supplier, type Transfer } from '@inventory/data/mock'
import { ME, SEED_COUNTS, TODAY, type CountSession } from '@inventory/data/inv'
import { sombillApi } from '@/lib/sombill-api'

const now = () => new Date().toTimeString().slice(0, 5)
let seq = 500

interface MoveInput { productId: string; sku: string; branch: string; type: MoveType; qty: number; note?: string; ref?: string }

interface InvState {
  products: Product[]
  moves: Movement[]
  transfers: Transfer[]
  purchases: PO[]
  suppliers: Supplier[]
  counts: CountSession[]
  snoozed: string[]
  move: (m: MoveInput) => void
  moveMany: (ms: MoveInput[]) => void
  addProduct: (p: Product) => void
  updateProduct: (id: string, patch: Partial<Product>) => void
  addTransfer: (t: Transfer) => void
  setTransferStatus: (id: string, status: Transfer['status']) => void
  addPO: (po: PO) => void
  updatePO: (id: string, patch: Partial<PO>) => void
  receivePO: (id: string, qty: Record<number, number>) => void
  addSupplier: (s: Supplier) => void
  addCount: (c: CountSession) => void
  setCountLine: (id: string, sku: string, counted: number) => void
  setCountStatus: (id: string, status: CountSession['status']) => void
  postCount: (id: string) => number
  snooze: (id: string) => void
}

function apply(products: Product[], m: MoveInput) {
  let balance = 0
  let label = ''
  let name = ''
  const next = products.map((p) => {
    if (p.id !== m.productId) return p
    name = p.name
    return { ...p, variants: p.variants.map((v) => {
      if (v.sku !== m.sku) return v
      balance = Math.max(0, (v.stock[m.branch] ?? 0) + m.qty)
      label = `${v.color} / ${v.size}`
      return { ...v, stock: { ...v.stock, [m.branch]: balance } }
    }) }
  })
  const mv: Movement = { id: `MV-${++seq}${Date.now() % 1000}`, date: TODAY, time: now(), product: name, variant: label, branch: m.branch, type: m.type, qty: m.qty, balance, by: ME.name, ref: m.ref ?? `ADJ-${seq}`, note: m.note }
  return { next, mv }
}

const findVariant = (products: Product[], name: string, variant: string) => {
  const p = products.find((x) => x.name === name)
  const v = p?.variants.find((x) => `${x.color} / ${x.size}` === variant) ?? p?.variants[0]
  return p && v ? { p, v } : null
}

export const useInv = create<InvState>((set, get) => ({
  products: seedProducts,
  moves: seedMoves,
  transfers: seedTransfers,
  purchases: seedPOs,
  suppliers: seedSuppliers,
  counts: SEED_COUNTS,
  snoozed: [],
  move: (m) => set((s) => { const { next, mv } = apply(s.products, m); return { products: next, moves: [mv, ...s.moves] } }),
  moveMany: (ms) => set((s) => {
    let products = s.products; const mvs: Movement[] = []
    ms.forEach((m) => { const r = apply(products, m); products = r.next; mvs.unshift(r.mv) })
    return { products, moves: [...mvs, ...s.moves] }
  }),
  addProduct: (p) => {
    set((s) => ({ products: [p, ...s.products] }))
    void sombillApi.post('/catalog/products', {
      name: p.name,
      sku: p.sku,
      cost: p.cost,
      price: p.price,
      wholesale: p.wholesale,
      cartonQty: p.cartonQty,
      reorderLevel: p.reorder,
      emoji: p.emoji,
      sizes: p.sizes,
      colors: p.colors,
    }).catch(() => {})
  },
  updateProduct: (id, patch) => set((s) => ({ products: s.products.map((p) => (p.id === id ? { ...p, ...patch } : p)) })),
  addTransfer: (t) => set((s) => ({ transfers: [t, ...s.transfers] })),
  setTransferStatus: (id, status) => {
    const tr = get().transfers.find((t) => t.id === id)
    if (!tr) return
    const ms: MoveInput[] = []
    tr.lines.forEach((l) => {
      const f = findVariant(get().products, l.product, l.variant)
      if (!f) return
      if (status === 'in_transit') ms.push({ productId: f.p.id, sku: f.v.sku, branch: tr.from, type: 'transfer_out', qty: -l.qty, ref: tr.id })
      if (status === 'received') ms.push({ productId: f.p.id, sku: f.v.sku, branch: tr.to, type: 'transfer_in', qty: l.qty, ref: tr.id })
    })
    if (ms.length) get().moveMany(ms)
    set((s) => ({ transfers: s.transfers.map((t) => (t.id === id ? { ...t, status, eta: status === 'in_transit' ? '3h 10m' : status === 'received' ? '—' : t.eta } : t)) }))
  },
  addPO: (po) => set((s) => ({ purchases: [po, ...s.purchases] })),
  updatePO: (id, patch) => set((s) => ({ purchases: s.purchases.map((p) => (p.id === id ? { ...p, ...patch } : p)) })),
  receivePO: (id, qty) => {
    const po = get().purchases.find((p) => p.id === id)
    if (!po) return
    const ms: MoveInput[] = []
    const lines = po.lines.map((l, i) => {
      const add = Math.max(0, Math.min(qty[i] ?? 0, l.qty - l.received))
      const p = get().products.find((x) => x.name === l.product)
      if (p && add) ms.push({ productId: p.id, sku: p.variants[0]!.sku, branch: po.branch, type: 'purchase', qty: add, ref: po.id })
      return { ...l, received: l.received + add }
    })
    if (ms.length) get().moveMany(ms)
    const full = lines.every((l) => l.received >= l.qty)
    set((s) => ({ purchases: s.purchases.map((p) => (p.id === id ? { ...p, lines, status: full ? 'received' : 'partial' } : p)) }))
  },
  addSupplier: (sp) => {
    set((s) => ({ suppliers: [sp, ...s.suppliers] }))
    void sombillApi.post('/suppliers', {
      name: sp.name,
      contact: sp.contact,
      phone: sp.phone,
      country: sp.country,
      leadTimeDays: sp.leadDays,
    }).catch(() => {})
  },
  addCount: (c) => set((s) => ({ counts: [c, ...s.counts] })),
  setCountLine: (id, sku, counted) => set((s) => ({ counts: s.counts.map((c) => (c.id === id ? { ...c, status: c.status === 'scheduled' ? 'running' : c.status, lines: c.lines.map((l) => (l.sku === sku ? { ...l, counted } : l)) } : c)) })),
  setCountStatus: (id, status) => set((s) => ({ counts: s.counts.map((c) => (c.id === id ? { ...c, status } : c)) })),
  postCount: (id) => {
    const c = get().counts.find((x) => x.id === id)
    if (!c) return 0
    const ms: MoveInput[] = []
    c.lines.forEach((l) => {
      if (l.counted === null || l.counted === l.expected) return
      const p = get().products.find((x) => x.variants.some((v) => v.sku === l.sku))
      if (p) ms.push({ productId: p.id, sku: l.sku, branch: c.branch, type: 'adjustment', qty: l.counted - l.expected, ref: c.id, note: `Cycle count ${c.id}` })
    })
    if (ms.length) get().moveMany(ms)
    const done = c.lines.filter((l) => l.counted !== null)
    const accuracy = done.length ? Math.round((done.filter((l) => l.counted === l.expected).length / done.length) * 1000) / 10 : 100
    set((s) => ({ counts: s.counts.map((x) => (x.id === id ? { ...x, status: 'done', accuracy } : x)) }))
    return ms.length
  },
  snooze: (id) => set((s) => ({ snoozed: [...s.snoozed, id] })),
}))
