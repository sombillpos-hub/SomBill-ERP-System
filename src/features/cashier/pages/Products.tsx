import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { PackageSearch, ScanBarcode, Store, ShoppingCart, EyeOff, LayoutGrid, Rows3, Tag, Camera } from 'lucide-react'
import { PageHeader, Tilt3D } from '@cashier/components/three'
import { Barcode } from '@cashier/components/three/extra'
import { SideSheet } from '@cashier/components/ui/overlays'
import { Badge, Button, PillTabs, Switch } from '@cashier/components/ui/primitives'
import { ProductArt, SWATCH } from '@cashier/components/pos/VariantPicker'
import { ScanDialog } from '@cashier/components/pos/ScanDialog'
import { branches, categories, products, type Product } from '@cashier/data/mock'
import { useUI } from '@cashier/store/ui'
import { useL, useT } from '@cashier/i18n'
import { exportLuxuryPDF } from '@/lib/export-engine'
import { cn, fmtUSD } from '@cashier/lib/utils'

const stockAt = (p: Product, b: string) => p.variants.reduce((a, v) => a + (v.stock[b] ?? 0), 0)

export default function ProductsPage() {
  const L = useL()
  const t = useT()
  const nav = useNavigate()
  const [params] = useSearchParams()
  const branch = useUI((s) => (s.branch === 'all' ? 'hq' : s.branch))
  const [q, setQ] = useState(params.get('q') ?? '')
  const [cat, setCat] = useState('all')
  const [inStock, setInStock] = useState(false)
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [sel, setSel] = useState<Product | null>(null)
  const [scan, setScan] = useState(false)
  const list = useMemo(() => products.filter((p) => p.status === 'active' && (cat === 'all' || p.category === cat) && (!inStock || stockAt(p, branch) > 0) && `${p.name} ${p.brand} ${p.sku} ${p.variants.map((v) => v.barcode).join(' ')}`.toLowerCase().includes(q.toLowerCase())), [q, cat, inStock, branch])
  const onCode = (code: string) => { const p = products.find((x) => x.variants.some((v) => v.barcode === code)); if (p) { setSel(p); setQ('') } else toast.error('Unknown barcode') }

  return (
    <div className="space-y-5">
      <PageHeader crumbs={['Cashier', t('g.sales'), t('nav.products')]} title={t('nav.products')} subtitle={L('Hubi qiimaha iyo stock-ga laantaada iyo laamaha kale — degdeg.', 'Check price and stock at your branch and other branches — instantly.')} icon={<PackageSearch />}
        actions={<><Badge tone="neutral" className="!py-1.5"><EyeOff className="size-3.5" />{L('Qiimaha iibsiga waa qarsoon yahay', 'Cost price hidden')}</Badge><Button onClick={() => setScan(true)}><Camera />Scan</Button></>} />

      <div className="slab flex flex-wrap items-center gap-3 !p-3">
        <div className="relative min-w-[260px] flex-1">
          <ScanBarcode className="absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-accent" />
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && /^\d{8,}$/.test(q) && onCode(q)} placeholder={L('Magac, brand, SKU ama scan barcode…', 'Name, brand, SKU or scan a barcode…')} className="h-12 w-full rounded-xl border border-line bg-surface-3 pl-11 pr-3 outline-none focus:border-accent/60 focus:ring-4 focus:ring-accent/10" />
        </div>
        <label className="flex items-center gap-2 text-sm font-medium"><Switch checked={inStock} onCheckedChange={setInStock} />{L('Kaliya kuwa yaal', 'In stock only')}</label>
        <PillTabs id="pv" size="sm" value={view} onChange={setView} items={[{ value: 'grid', label: '', icon: <LayoutGrid /> }, { value: 'list', label: '', icon: <Rows3 /> }]} />
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {[{ id: 'all', name: L('Dhammaan', 'All'), icon: '✨', n: products.length }, ...categories.map((c) => ({ id: c.id, name: L(c.so, c.name), icon: c.icon, n: products.filter((p) => p.category === c.id).length }))].filter((c) => c.n > 0).map((c) => (
          <button key={c.id} onClick={() => setCat(c.id)} className={cn('flex h-9 shrink-0 items-center gap-2 rounded-xl border px-3 text-sm font-semibold cursor-pointer', cat === c.id ? 'border-transparent bg-brand-gradient text-white shadow-[0_2px_0_#8f0005]' : 'border-line bg-surface-3 text-fg-2')}>{c.icon} {c.name}<span className="mono text-[10px] opacity-70">{c.n}</span></button>
        ))}
      </div>

      {view === 'grid' ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {list.map((p, i) => {
            const n = stockAt(p, branch)
            return (
              <motion.div key={p.id} initial={{ opacity: 0, y: 24, rotateX: -20 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ delay: Math.min(i, 12) * 0.03 }} style={{ transformPerspective: 1000 }}>
                <Tilt3D max={8}>
                  <button onClick={() => setSel(p)} className="slab block h-full w-full !p-4 text-left cursor-pointer">
                    <div className="flex gap-4" style={{ transform: 'translateZ(30px)' }}>
                      <ProductArt p={p} size={84} />
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-semibold">{p.name}</div>
                        <div className="truncate text-xs text-muted">{p.brand} · <span className="mono">{p.sku}</span></div>
                        <div className="mono mt-2 text-2xl font-extrabold text-gradient">{fmtUSD(p.price, 2)}</div>
                      </div>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-1">
                      {p.sizes.map((sz) => { const c = p.variants.filter((v) => v.size === sz).reduce((a, v) => a + (v.stock[branch] ?? 0), 0); return <span key={sz} className={cn('mono rounded-md px-1.5 py-0.5 text-[10px] font-bold', c === 0 ? 'bg-danger/12 text-danger line-through' : c < 3 ? 'bg-warning/15 text-warning' : 'bg-success/12 text-success')}>{sz}</span> })}
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-line pt-3 text-xs">
                      <span className="flex items-center gap-1.5"><Store className="size-3.5 text-accent" />{L('Halkan', 'Here')}: <b className="mono">{n}</b></span>
                      <span className="text-muted">{L('Laamaha kale', 'Other branches')}: <b className="mono text-fg">{branches.filter((b) => b.id !== branch && !b.isWarehouse).reduce((a, b) => a + stockAt(p, b.id), 0)}</b></span>
                    </div>
                  </button>
                </Tilt3D>
              </motion.div>
            )
          })}
        </div>
      ) : (
        <div className="slab overflow-hidden !p-0">
          <table className="w-full text-sm">
            <thead className="bg-surface-3 text-left text-[11px] uppercase tracking-wider text-muted"><tr><th className="p-3">{L('Alaab', 'Product')}</th><th className="p-3">SKU</th><th className="p-3">{L('Cabbirro', 'Sizes')}</th><th className="p-3 text-right">{L('Halkan', 'Here')}</th><th className="p-3 text-right">{L('Qiime', 'Price')}</th></tr></thead>
            <tbody className="divide-y divide-line">
              {list.map((p) => (
                <tr key={p.id} onClick={() => setSel(p)} className="cursor-pointer hover:bg-surface-3/60">
                  <td className="p-3"><div className="flex items-center gap-3"><ProductArt p={p} size={36} className="!rounded-lg" /><div><div className="font-semibold">{p.name}</div><div className="text-xs text-muted">{p.brand}</div></div></div></td>
                  <td className="mono p-3 text-xs">{p.sku}</td>
                  <td className="mono p-3 text-xs">{p.sizes.join(' · ')}</td>
                  <td className="mono p-3 text-right font-bold">{stockAt(p, branch)}</td>
                  <td className="mono p-3 text-right font-bold">{fmtUSD(p.price, 2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ScanDialog open={scan} onOpenChange={setScan} onCode={onCode} />
      <SideSheet open={!!sel} onOpenChange={(v) => !v && setSel(null)} width={620} title={sel?.name} subtitle={sel && `${sel.brand} · ${sel.sku}`}
        footer={sel && <><Button onClick={() => { void exportLuxuryPDF({ title: `Price Tag — ${sel.name}`, subtitle: `SKU: ${sel.sku} · Category: ${sel.category}`, columns: ['Product', 'SKU', 'Price (USD)'], rows: [[sel.name, sel.sku, sel.price]] }, `PriceTag-${sel.sku}`); toast.success(L('Calaamadda qiimaha PDF waa la soo dejiyay', 'Price tag PDF downloaded'), { description: `${sel.name} · ${fmtUSD(sel.price, 2)}` }) }}><Tag />{L('Daabac calaamad qiime', 'Print price tag')}</Button><Button variant="primary" onClick={() => nav(`/cashier/pos?q=${encodeURIComponent(sel.name)}`)}><ShoppingCart />{L('U dir POS', 'Sell in POS')}</Button></>}>
        {sel && (
          <div className="space-y-6">
            <div className="flex items-center gap-5">
              <motion.div initial={{ rotateY: -40 }} animate={{ rotateY: 0 }} style={{ transformPerspective: 600 }}><ProductArt p={sel} size={130} className="!rounded-[28px]" /></motion.div>
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-muted">{L('Qiimaha tafaariiqda', 'Retail price')}</div>
                <div className="mono text-5xl font-extrabold text-gradient">{fmtUSD(sel.price, 2)}</div>
                <div className="mt-2 flex flex-wrap gap-2"><Badge tone="brand">{L(categories.find((c) => c.id === sel.category)?.so ?? '', categories.find((c) => c.id === sel.category)?.name ?? '')}</Badge><Badge tone="neutral">{sel.unit === 'pair' ? L('Lammaane', 'Pair') : L('Xabbo', 'Piece')}</Badge></div>
              </div>
            </div>
            <div>
              <div className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">{L('Stock-ga laantan · cabbir × midab', 'Stock here · size × colour')}</div>
              <div className="overflow-x-auto rounded-2xl border border-line">
                <table className="w-full text-center text-sm">
                  <thead className="bg-surface-3"><tr><th className="p-2 text-left text-xs text-muted">{L('Midab', 'Colour')}</th>{sel.sizes.map((s) => <th key={s} className="mono p-2 text-xs">{s}</th>)}</tr></thead>
                  <tbody>
                    {sel.colors.map((c) => (
                      <tr key={c} className="border-t border-line">
                        <td className="p-2 text-left"><span className="flex items-center gap-2 text-xs font-semibold"><span className="size-3 rounded-full ring-1 ring-white/20" style={{ background: SWATCH[c] }} />{c}</span></td>
                        {sel.sizes.map((s) => { const v = sel.variants.find((x) => x.color === c && x.size === s); const n = v?.stock[branch] ?? 0; return <td key={s} className="p-1.5"><span className={cn('mono inline-grid size-9 place-items-center rounded-lg text-xs font-bold', n === 0 ? 'bg-danger/10 text-danger' : n < 3 ? 'bg-warning/15 text-warning' : 'bg-success/12 text-success')} style={{ boxShadow: n ? '0 2px 0 rgba(0,0,0,.25)' : undefined }}>{n}</span></td> })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div>
              <div className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">{L('Laamaha kale', 'Other branches')}</div>
              <div className="grid grid-cols-2 gap-2">
                {branches.filter((b) => b.id !== branch).map((b) => { const n = stockAt(sel, b.id); return (
                  <div key={b.id} className="flex items-center gap-3 rounded-xl border border-line bg-surface-3 p-3"><Store className="size-4 text-accent" /><div className="flex-1"><div className="text-sm font-semibold">{b.name}</div><div className="text-[11px] text-muted">{b.city}</div></div><span className={cn('mono text-lg font-bold', n === 0 && 'text-muted')}>{n}</span></div>) })}
              </div>
              <div className="mt-2 text-xs text-muted">{L('Haddii macmiilku rabo cabbir aan halkan yaal, u sheeg laanta kale ama codso transfer maamulaha.', 'If the customer needs a size not here, point them to another branch or ask your manager for a transfer.')}</div>
            </div>
            <div className="rounded-2xl bg-white p-4"><Barcode value={sel.barcode} height={50} /></div>
          </div>
        )}
      </SideSheet>
    </div>
  )
}
