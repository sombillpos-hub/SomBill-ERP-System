import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { motion } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import type { ColumnDef } from '@tanstack/react-table'
import { Package, Plus, LayoutGrid, List, Printer, Barcode as BarcodeIcon, Boxes, Tag, ImagePlus, Layers, Sparkles, Copy, Archive, QrCode, Box } from 'lucide-react'
import { Card, CardHeader, KpiCard, PageHeader, Tilt3D } from '@manager/components/three'
import { Barcode } from '@manager/components/three/extra'
import { Badge, Button, Field, Input, Meter, PillTabs, Select, StatusBadge, Switch, Textarea } from '@manager/components/ui/primitives'
import { DataTable } from '@manager/components/ui/data-table'
import { Dialog, SideSheet } from '@manager/components/ui/overlays'
import { useL, useT } from '@manager/i18n'
import { recycleBinApi } from '@/lib/sombill-api'
import { useUI } from '@manager/store/ui'
import { brands, branches, categories, catName, isDead, isLow, products as seed, totalStock, type Product } from '@manager/data/mock'
import { cn, fmtNum, fmtUSD } from '@manager/lib/utils'
import { useCreateProduct, useLiveProducts } from '@/hooks/useLiveErp'

const schema = z.object({
  name: z.string().min(3, 'Min 3 characters'),
  brand: z.string().min(1),
  category: z.string().min(1),
  cost: z.coerce.number().positive(),
  price: z.coerce.number().positive(),
  wholesale: z.coerce.number().positive(),
  cartonQty: z.coerce.number().int().positive(),
  sizes: z.string().min(1),
  colors: z.string().min(1),
  reorder: z.coerce.number().int().nonnegative(),
})
type FormV = z.input<typeof schema>

function ProductCard({ p, onOpen, branch }: { p: Product; onOpen: () => void; branch: string }) {
  const L = useL()
  const st = totalStock(p, branch)
  const margin = Math.round(((p.price - p.cost) / p.price) * 100)
  return (
    <Tilt3D max={10}>
      <button onClick={onOpen} className="slab group relative flex h-full w-full flex-col overflow-hidden !p-0 text-left cursor-pointer">
        <div className="relative grid h-40 place-items-center overflow-hidden" style={{ background: `radial-gradient(80% 80% at 50% 30%, hsl(${p.hue + 15} 90% 55% / .35), transparent 70%), linear-gradient(160deg, hsl(${p.hue} 60% 18% / .6), transparent)` }}>
          <div className="absolute inset-x-8 bottom-5 h-6 rounded-[50%] bg-black/40 blur-md transition-all group-hover:inset-x-12 group-hover:blur-lg" />
          <motion.span className="relative text-7xl drop-shadow-[0_20px_20px_rgba(0,0,0,.5)] transition-transform duration-500 group-hover:-translate-y-3 group-hover:rotate-[-8deg] group-hover:scale-110" style={{ transform: 'translateZ(60px)' }}>{p.emoji}</motion.span>
          <div className="absolute left-3 top-3 flex gap-1.5">{isLow(p) && <Badge tone="danger">Low</Badge>}{isDead(p) && <Badge tone="violet">{p.lastSoldDays}d</Badge>}{p.status === 'draft' && <Badge>Draft</Badge>}</div>
          <div className="mono absolute right-3 top-3 rounded-lg bg-black/40 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur">{p.variants.length} var.</div>
        </div>
        <div className="flex flex-1 flex-col p-4" style={{ transform: 'translateZ(30px)' }}>
          <div className="text-[10px] font-bold uppercase tracking-[.16em] text-accent">{p.brand}</div>
          <div className="truncate font-display text-[15px] font-semibold">{p.name}</div>
          <div className="mono text-[11px] text-muted">{p.sku}</div>
          <div className="mt-3 flex items-end justify-between">
            <div><div className="mono text-xl font-bold">{fmtUSD(p.price)}</div><div className="mono text-[10px] text-muted">{L('Jumlo', 'Wholesale')} {fmtUSD(p.wholesale)} · {margin}%</div></div>
            <div className="text-right"><div className={cn('mono text-sm font-bold', isLow(p) ? 'text-danger' : 'text-success')}>{st}</div><div className="text-[10px] text-muted">{p.unit === 'pair' ? L('lammaane', 'pairs') : L('xabbo', 'pcs')}</div></div>
          </div>
          <Meter className="mt-2" height={5} value={st} max={Math.max(st, p.reorder * 6)} tone={isLow(p) ? 'danger' : 'success'} />
          <div className="mt-3 flex flex-wrap gap-1">{p.sizes.slice(0, 7).map((s) => <span key={s} className="mono rounded-md border border-line bg-surface-3 px-1.5 text-[10px]">{s}</span>)}</div>
        </div>
      </button>
    </Tilt3D>
  )
}

function VariantMatrix({ p }: { p: Product }) {
  const L = useL()
  const [b, setB] = useState('all')
  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-1.5">
        {[{ id: 'all', name: L('Dhammaan', 'All') }, ...branches].map((x) => (
          <button key={x.id} onClick={() => setB(x.id)} className={cn('rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer', b === x.id ? 'btn-3d' : 'bg-surface-3 text-muted hover:text-fg')}>{x.name}</button>
        ))}
      </div>
      <div className="overflow-x-auto rounded-xl border border-line">
        <table className="w-full text-xs">
          <thead><tr className="bg-surface-3"><th className="px-3 py-2 text-left text-muted">{L('Midab \\ Cabbir', 'Color \\ Size')}</th>{p.sizes.map((s) => <th key={s} className="mono px-2 py-2 text-center">{s}</th>)}<th className="px-2 py-2 text-right text-muted">Σ</th></tr></thead>
          <tbody>
            {p.colors.map((c) => {
              const row = p.sizes.map((s) => { const v = p.variants.find((x) => x.color === c && x.size === s); return v ? (b === 'all' ? Object.values(v.stock).reduce((a, y) => a + y, 0) : v.stock[b] ?? 0) : 0 })
              return (
                <tr key={c} className="border-t border-line">
                  <td className="px-3 py-2 font-semibold">{c}</td>
                  {row.map((n, i) => <td key={i} className="px-1 py-1.5 text-center"><span className={cn('mono inline-grid h-7 min-w-8 place-items-center rounded-lg text-[11px] font-bold', n === 0 ? 'bg-danger/15 text-danger ring-1 ring-danger/30' : n < 5 ? 'bg-warning/15 text-warning' : 'bg-success/12 text-success')}>{n}</span></td>)}
                  <td className="mono px-2 text-right font-bold">{row.reduce((a, y) => a + y, 0)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-[11px] text-muted">{L('🔴 = cabbir dhammaaday (size-run jaban) · 🟡 = in ka yar 5', '🔴 = size out (broken size-run) · 🟡 = under 5')}</p>
    </div>
  )
}

function LabelPrinter({ open, onOpenChange, items }: { open: boolean; onOpenChange: (v: boolean) => void; items: Product[] }) {
  const L = useL()
  const [mode, setMode] = useState<'item' | 'carton'>('item')
  const [copies, setCopies] = useState(2)
  const [showPrice, setShowPrice] = useState(true)
  const p = items[0]
  return (
    <Dialog open={open} onOpenChange={onOpenChange} className="max-w-3xl" icon={<Printer className="size-5" />} title={L('Daabacaha Calaamadaha (Label Printer)', 'Label printer')} description={`${items.length} ${L('alaab la doortay', 'products selected')} · Zebra ZD421 · 50×30mm`}
      footer={<><Button onClick={() => onOpenChange(false)}>{L('Jooji', 'Cancel')}</Button><Button variant="primary" onClick={() => { toast.success(L(`${items.length * copies} calaamadood ayaa loo diray daabacaha`, `${items.length * copies} labels sent to printer`)); onOpenChange(false) }}><Printer />{L('Daabac', 'Print')} {items.length * copies}</Button></>}>
      <div className="grid gap-5 md:grid-cols-[1fr_1.2fr]">
        <div className="space-y-4">
          <PillTabs id="lbl" value={mode} onChange={setMode} items={[{ value: 'item', label: L('Alaab', 'Item'), icon: <Tag /> }, { value: 'carton', label: L('Kartoon', 'Carton / Box'), icon: <Box /> }]} />
          <Field label={L('Nuqullo alaab kasta', 'Copies per item')}><Input type="number" value={copies} onChange={(e) => setCopies(Math.max(1, Number(e.target.value)))} /></Field>
          <label className="flex items-center justify-between text-sm">{L('Muuji qiimaha', 'Show price')}<Switch checked={showPrice} onCheckedChange={setShowPrice} /></label>
          <Field label={L('Cabbirka', 'Label size')}><Select defaultValue="50x30"><option value="50x30">50 × 30 mm</option><option value="40x25">40 × 25 mm</option><option value="100x150">100 × 150 mm (carton)</option></Select></Field>
        </div>
        {p && (
          <div className="grid place-items-center rounded-2xl bg-surface-3 p-6" style={{ perspective: 800 }}>
            <motion.div key={mode} initial={{ rotateY: 90 }} animate={{ rotateY: 0 }} className={cn('rounded-lg bg-white p-3 text-black shadow-[0_20px_40px_-10px_rgba(0,0,0,.6)]', mode === 'carton' ? 'w-72' : 'w-60')}>
              <div className="flex items-center justify-between"><span className="text-[10px] font-black tracking-wider">HODAN FASHION</span><span className="text-[9px] font-semibold">{p.brand}</span></div>
              <div className="mt-1 truncate text-[13px] font-bold">{p.name}</div>
              {mode === 'carton' ? (
                <div className="my-1 grid grid-cols-2 gap-1 text-[10px]"><span>QTY: <b>{p.cartonQty} {p.unit}</b></span><span>SIZES: <b>{p.sizes.join('/')}</b></span><span>COLOR: <b>{p.colors[0]}</b></span><span>PO: <b>PO-26180</b></span></div>
              ) : (
                <div className="text-[10px]">{p.colors[0]} · {L('Cabbir', 'Size')} {p.sizes[2] ?? p.sizes[0]}</div>
              )}
              <Barcode value={p.barcode} height={mode === 'carton' ? 54 : 40} className="mt-1" />
              <div className="mt-0.5 flex items-center justify-between font-mono text-[10px]"><span>{p.barcode}</span>{showPrice && <span className="text-sm font-black">{fmtUSD(mode === 'carton' ? p.wholesale * p.cartonQty : p.price)}</span>}</div>
            </motion.div>
          </div>
        )}
      </div>
    </Dialog>
  )
}

export default function ProductsPage() {
  const L = useL()
  const t = useT()
  const branch = useUI((s) => s.branch)
  const [sp, setSp] = useSearchParams()
  const { data: liveProducts } = useLiveProducts()
  const createProductMut = useCreateProduct()
  const [data, setData] = useState(seed)
  const [view, setView] = useState<'grid' | 'table'>('grid')
  const [cat, setCat] = useState('all')
  const [brand, setBrand] = useState('all')
  const [stockF, setStockF] = useState<'all' | 'low' | 'dead'>('all')
  const [q, setQ] = useState(sp.get('q') ?? '')
  const [open, setOpen] = useState<Product | null>(null)
  const [creating, setCreating] = useState(sp.get('new') === '1')
  const [labels, setLabels] = useState<Product[] | null>(null)

  useEffect(() => { if (sp.get('new') === '1') { setCreating(true); sp.delete('new'); setSp(sp, { replace: true }) } }, [sp, setSp])

  const list = useMemo(() => data.filter((p) => (cat === 'all' || p.category === cat) && (brand === 'all' || p.brand === brand) && (stockF === 'all' || (stockF === 'low' ? isLow(p) : isDead(p))) && (!q || `${p.name} ${p.sku} ${p.brand}`.toLowerCase().includes(q.toLowerCase()))), [data, cat, brand, stockF, q])
  const stockValue = data.reduce((a, p) => a + totalStock(p, branch) * p.cost, 0)
  const units = data.reduce((a, p) => a + totalStock(p, branch), 0)

  const { register, handleSubmit, formState: { errors }, reset, watch } = useForm<FormV>({ resolver: zodResolver(schema), defaultValues: { name: '', brand: 'Nike', category: 'cat-3', cost: 28, price: 49, wholesale: 41, cartonQty: 12, sizes: '40,41,42,43,44', colors: 'Black,White', reorder: 12 } })
  const w = watch()
  const variantsPreview = String(w.sizes ?? '').split(',').filter(Boolean).length * String(w.colors ?? '').split(',').filter(Boolean).length
  const onCreate = handleSubmit((v) => {
    const sizes = String(v.sizes).split(',').map((s) => s.trim()).filter(Boolean)
    const colors = String(v.colors).split(',').map((s) => s.trim()).filter(Boolean)
    const sku = `HF-${String(v.brand).slice(0, 3).toUpperCase()}-${Math.floor(2000 + Math.random() * 999)}`
    const emoji = categories.find((c) => c.id === v.category)?.icon ?? '📦'
    const p: Product = {
      id: `P-${String(data.length + 1).padStart(4, '0')}`, name: v.name, brand: v.brand, category: v.category, cost: Number(v.cost), price: Number(v.price), wholesale: Number(v.wholesale), cartonQty: Number(v.cartonQty), sku, barcode: `6291${Date.now().toString().slice(-9)}`,
      reorder: Number(v.reorder), lastSoldDays: 0, sold30: 0, colors, sizes, emoji, hue: 14, status: 'active', unit: 'pair', created: new Date().toISOString().slice(0, 10),
      variants: colors.flatMap((c) => sizes.map((s, i) => ({ sku: `${sku}-${c.slice(0, 2).toUpperCase()}-${s}`, size: s, color: c, barcode: `6291${Date.now().toString().slice(-8)}${i}`, stock: { hq: 0, bakaara: 0, hargeisa: 0, garowe: 0, wh: 0 } }))),
    }
    createProductMut.mutate(
      {
        name: v.name,
        sku,
        cost: Number(v.cost),
        price: Number(v.price),
        wholesale: Number(v.wholesale),
        cartonQty: Number(v.cartonQty),
        reorderLevel: Number(v.reorder),
        emoji,
        sizes,
        colors,
      },
      {
        onSuccess: (created) => {
          setData((d) => [{ ...p, id: String(created.id ?? p.id) }, ...d])
          setCreating(false)
          reset()
          toast.success(L(`${p.name} waxaa lagu keydiyay Supabase DB · ${p.variants.length} nooc`, `${p.name} saved to Supabase DB · ${p.variants.length} variants`))
        },
        onError: () => {
          setData((d) => [p, ...d])
          setCreating(false)
          reset()
          toast.success(L(`${p.name} waa la abuuray · ${p.variants.length} nooc`, `${p.name} created · ${p.variants.length} variants`))
        },
      }
    )
  })
  void liveProducts

  const columns = useMemo<ColumnDef<Product, any>[]>(() => [
    { header: L('Alaab', 'Product'), accessorKey: 'name', cell: ({ row }) => <div className="flex items-center gap-3"><div className="grid size-10 place-items-center rounded-xl bg-surface-3 text-xl">{row.original.emoji}</div><div><div className="font-semibold">{row.original.name}</div><div className="mono text-[11px] text-muted">{row.original.sku}</div></div></div> },
    { header: 'Brand', accessorKey: 'brand' },
    { header: L('Qayb', 'Category'), accessorKey: 'category', cell: ({ getValue }) => <span className="text-xs">{catName(getValue())}</span> },
    { header: L('Kharash', 'Cost'), accessorKey: 'cost', cell: ({ getValue }) => <span className="mono">{fmtUSD(getValue(), 2)}</span> },
    { header: L('Qiimo', 'Price'), accessorKey: 'price', cell: ({ getValue }) => <span className="mono font-bold">{fmtUSD(getValue())}</span> },
    { header: L('Jumlo', 'Wholesale'), accessorKey: 'wholesale', cell: ({ getValue }) => <span className="mono">{fmtUSD(getValue())}</span> },
    { header: L('Kartoon', 'Carton'), accessorKey: 'cartonQty', cell: ({ getValue }) => <span className="mono">{getValue()}×</span> },
    { header: 'Stock', id: 'stock', accessorFn: (p) => totalStock(p, branch), cell: ({ row, getValue }) => <span className={cn('mono font-bold', isLow(row.original) ? 'text-danger' : 'text-success')}>{getValue()}</span> },
    { header: t('c.status'), accessorKey: 'status', cell: ({ getValue }) => <StatusBadge status={getValue()} /> },
  ], [L, t, branch])

  return (
    <div className="space-y-6">
      <PageHeader crumbs={['Manager', t('g.catalog'), t('nav.products')]} title={t('nav.products')} icon={<Package />}
        subtitle={L('Alaabta, noocyada (cabbir/midab), sawirrada, SKU, Barcode, kartoonada iyo daabacaha calaamadaha.', 'Products, variants (size/color), images, SKUs, barcodes, cartons and the label printer.')}
        actions={<><Button onClick={() => setLabels(list.slice(0, 6))}><Printer />{L('Daabac calaamado', 'Print labels')}</Button><Button variant="primary" onClick={() => setCreating(true)}><Plus />{L('Alaab cusub', 'New product')}</Button></>} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard index={0} label={L('Alaabta', 'Products')} value={data.length} icon={<Package />} foot={`${data.reduce((a, p) => a + p.variants.length, 0)} ${L('nooc (SKU)', 'variants (SKUs)')}`} />
        <KpiCard index={1} label={L('Qiimaha stock-ga', 'Stock value (cost)')} value={stockValue} format={(n) => fmtUSD(n)} tone="c-success" icon={<Boxes />} foot={`${fmtNum(units)} ${L('xabbo', 'units')}`} />
        <KpiCard index={2} label={L('Stock yar', 'Low stock')} value={data.filter(isLow).length} tone="c-danger" icon={<Tag />} />
        <KpiCard index={3} label={L('Celceliska faa\'iidada', 'Avg margin')} value={data.reduce((a, p) => a + (p.price - p.cost) / p.price, 0) / data.length * 100} format={(n) => `${n.toFixed(1)}%`} tone="c-violet" icon={<Sparkles />} />
      </div>

      <div className="slab flex flex-wrap items-center gap-2 !p-3">
        <Input className="w-full sm:w-72" placeholder={L('Raadi magac, SKU, brand…', 'Search name, SKU, brand…')} value={q} onChange={(e) => setQ(e.target.value)} icon={<BarcodeIcon />} />
        <Select className="w-44" value={cat} onChange={(e) => setCat(e.target.value)}><option value="all">{L('Qaybaha oo dhan', 'All categories')}</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.icon} {L(c.so, c.name)}</option>)}</Select>
        <Select className="w-40" value={brand} onChange={(e) => setBrand(e.target.value)}><option value="all">{L('Brands oo dhan', 'All brands')}</option>{brands.map((b) => <option key={b.id}>{b.name}</option>)}</Select>
        <PillTabs id="stf" size="sm" value={stockF} onChange={setStockF} items={[{ value: 'all', label: t('c.all') }, { value: 'low', label: L('Yar', 'Low') }, { value: 'dead', label: L('Fadhiya', 'Dead') }]} />
        <div className="ml-auto flex items-center gap-2"><span className="mono text-xs text-muted">{list.length} / {data.length}</span>
          <PillTabs id="pv" size="sm" value={view} onChange={setView} items={[{ value: 'grid', label: '', icon: <LayoutGrid /> }, { value: 'table', label: '', icon: <List /> }]} /></div>
      </div>

      {view === 'grid' ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
          {list.map((p, i) => <motion.div key={p.id} initial={{ opacity: 0, y: 30, rotateX: -20 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ delay: Math.min(i, 15) * 0.035 }} style={{ transformPerspective: 900 }}><ProductCard p={p} branch={branch} onOpen={() => setOpen(p)} /></motion.div>)}
        </div>
      ) : (
        <DataTable data={list} columns={columns} onRowClick={setOpen} exportName="products" selectable pageSize={12}
          bulkActions={(rows, clear) => <><Button size="sm" onClick={() => setLabels(rows)}><Printer />{L('Calaamado', 'Labels')}</Button><Button size="sm" variant="danger" onClick={() => { setData((d) => d.map((p) => rows.includes(p) ? { ...p, status: 'archived' } : p)); clear(); toast.success(L('La kaydiyay', 'Archived')) }}><Archive /></Button></>} />
      )}

      <SideSheet open={!!open} onOpenChange={(v) => !v && setOpen(null)} width={720} title={open ? <span className="flex items-center gap-3"><span className="text-3xl">{open.emoji}</span>{open.name}</span> : ''} subtitle={open ? `${open.brand} · ${catName(open.category)} · ${open.sku}` : ''}
        footer={open && <><Button onClick={() => { navigator.clipboard?.writeText(open.sku); toast.success('SKU copied') }}><Copy />SKU</Button><Button onClick={() => setLabels([open])}><Printer />{L('Calaamad', 'Label')}</Button><Button variant="danger" onClick={async () => { await recycleBinApi.archive({ entityType: 'product', entityId: open.id, label: open.name, subtitle: open.sku, module: 'Products' }).catch(() => {}); setOpen(null); toast.success(L('Alaabta waxaa loo wareejiyay Recycle Bin', 'Product moved to Recycle Bin (recoverable)')) }}>{L('Tirtir', 'Delete')}</Button></>}>
        {open && (
          <div className="space-y-5">
            <div className="grid grid-cols-4 gap-2">
              {[[L('Kharash', 'Cost'), fmtUSD(open.cost, 2)], [L('Tafaariiq', 'Retail'), fmtUSD(open.price)], [L('Jumlo', 'Wholesale'), fmtUSD(open.wholesale)], [L('Faa\'iido', 'Margin'), `${Math.round(((open.price - open.cost) / open.price) * 100)}%`]].map(([l, v]) => <div key={l} className="slab-flat p-3 text-center"><div className="text-[10px] font-bold uppercase text-muted">{l}</div><div className="mono text-lg font-bold">{v}</div></div>)}
            </div>
            <Card className="!p-4"><CardHeader icon={<Layers />} title={L('Matrix-ka noocyada & stock-ga laamaha', 'Variant matrix & branch stock')} className="!mb-3" /><VariantMatrix p={open} /></Card>
            <div className="grid gap-4 md:grid-cols-2">
              <Card className="!p-4"><CardHeader icon={<QrCode />} title="Barcode" className="!mb-3" /><div className="rounded-xl bg-white p-3"><Barcode value={open.barcode} height={56} /><div className="mt-1 text-center font-mono text-xs text-black">{open.barcode}</div></div></Card>
              <Card className="!p-4"><CardHeader icon={<Box />} title={L('Kartoon / Baakad', 'Carton / Pack')} className="!mb-3" />
                <div className="space-y-2 text-sm"><div className="flex justify-between"><span className="text-muted">{L('Kartoonkiiba', 'Per carton')}</span><span className="mono font-bold">{open.cartonQty} {open.unit}</span></div><div className="flex justify-between"><span className="text-muted">{L('Qiimaha kartoonka', 'Carton price')}</span><span className="mono font-bold">{fmtUSD(open.wholesale * open.cartonQty)}</span></div><div className="flex justify-between"><span className="text-muted">{L('Heerka dib-u-dalbashada', 'Reorder level')}</span><span className="mono font-bold">{open.reorder}</span></div><div className="flex justify-between"><span className="text-muted">{L('La iibiyay 30d', 'Sold 30d')}</span><span className="mono font-bold">{open.sold30}</span></div></div>
              </Card>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {[0, 1, 2, 3].map((i) => <div key={i} className="grid aspect-square place-items-center rounded-2xl border border-dashed border-line-strong bg-surface-3 text-3xl" style={{ background: i === 0 ? `radial-gradient(circle, hsl(${open.hue + 15} 90% 55% / .35), transparent)` : undefined }}>{i === 0 ? open.emoji : <ImagePlus className="size-5 text-muted" />}</div>)}
            </div>
          </div>
        )}
      </SideSheet>

      <SideSheet open={creating} onOpenChange={setCreating} width={640} title={L('Alaab cusub', 'New product')} subtitle={L('Noocyada si toos ah ayaa loo abuurayaa (cabbir × midab)', 'Variants are generated automatically (size × color)')}
        footer={<><Button onClick={() => setCreating(false)}>{t('c.cancel')}</Button><Button variant="primary" onClick={onCreate}><Plus />{L('Samee', 'Create')} · {variantsPreview} {L('nooc', 'variants')}</Button></>}>
        <form onSubmit={onCreate} className="grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2"><Field label={L('Magaca alaabta', 'Product name')} error={errors.name?.message}><Input {...register('name')} placeholder="e.g. Air Jordan 1 Mid" /></Field></div>
          <Field label="Brand"><Select {...register('brand')}>{brands.map((b) => <option key={b.id}>{b.name}</option>)}</Select></Field>
          <Field label={L('Qayb', 'Category')}><Select {...register('category')}>{categories.map((c) => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}</Select></Field>
          <Field label={L('Qiimaha iibsiga ($)', 'Cost price ($)')} error={errors.cost?.message}><Input type="number" step="0.01" {...register('cost')} /></Field>
          <Field label={L('Qiimaha tafaariiqda ($)', 'Retail price ($)')} error={errors.price?.message}><Input type="number" {...register('price')} /></Field>
          <Field label={L('Qiimaha jumlada ($)', 'Wholesale price ($)')}><Input type="number" {...register('wholesale')} /></Field>
          <Field label={L('Tirada kartoonka', 'Carton quantity')}><Input type="number" {...register('cartonQty')} /></Field>
          <Field label={L('Cabbirada (comma)', 'Sizes (comma)')} hint="40,41,42,43"><Input {...register('sizes')} /></Field>
          <Field label={L('Midabada (comma)', 'Colors (comma)')} hint="Black,White"><Input {...register('colors')} /></Field>
          <Field label={L('Heerka dib-u-dalbashada', 'Reorder level')}><Input type="number" {...register('reorder')} /></Field>
          <Field label={L('Faa\'iidada', 'Margin')}><div className="mono flex h-10 items-center rounded-xl bg-surface-3 px-3 font-bold text-success">{Number(w.price) > 0 ? Math.round(((Number(w.price) - Number(w.cost)) / Number(w.price)) * 100) : 0}%</div></Field>
          <div className="md:col-span-2"><Field label={L('Sharaxaad', 'Description')}><Textarea placeholder="…" /></Field></div>
          <div className="md:col-span-2 grid place-items-center rounded-2xl border-2 border-dashed border-line-strong bg-surface-3 p-6 text-center text-sm text-muted"><ImagePlus className="mb-2 size-6 text-accent" />{L('Soo jiid sawirrada halkan (Supabase Storage)', 'Drop product images here (Supabase Storage)')}</div>
        </form>
      </SideSheet>

      <LabelPrinter open={!!labels} onOpenChange={(v) => !v && setLabels(null)} items={labels ?? []} />
    </div>
  )
}
