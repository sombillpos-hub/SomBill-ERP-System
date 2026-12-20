import * as React from 'react'
import Papa from 'papaparse'
import { AnimatePresence, motion } from 'framer-motion'
import { AlertTriangle, Barcode, CheckCircle2, Download, FileSpreadsheet, Layers, PackagePlus, Plus, Sparkles, Tags, Trash2, XCircle, Wand2, Package } from 'lucide-react'
import { toast } from 'sonner'
import { useL } from '@onboarding/i18n'
import { useSetup, uid, variantsOf, type Product } from '@onboarding/store/setup'
import { BUSINESS_TYPES, SAMPLE_CSV } from '@onboarding/data/setup'
import { cn, fmtUSD } from '@onboarding/lib/utils'
import { Field, Input, Meter, PillTabs, Select } from '@onboarding/components/ui/primitives'
import { Chips, Dropzone, DropIcon, Hint, Panel, StepFooter, StepHeader } from '@onboarding/components/setup/bits'

type Row = Record<string, string>
const FIELDS = ['name', 'category', 'brand', 'cost', 'price', 'sizes', 'colors', 'barcode'] as const
type FieldKey = (typeof FIELDS)[number]

function BarcodeSvg({ code, className }: { code: string; className?: string }) {
  const bars = React.useMemo(() => code.split('').flatMap((d, i) => { const n = Number(d) || 0; return [1, 1 + (n % 3), 1, 1 + ((n * 7 + i) % 2), 2 - (n % 2), 1] }), [code])
  let x = 0
  return (
    <svg viewBox={`0 0 ${bars.reduce((a, b) => a + b, 0)} 20`} className={className} preserveAspectRatio="none">
      {bars.map((w, i) => { const r = i % 2 === 0 ? <rect key={i} x={x} y={0} width={w} height={20} fill="currentColor" /> : null; x += w; return r })}
    </svg>
  )
}

/* ───────── CSV importer ───────── */
function Importer() {
  const L = useL()
  const cat = useSetup((s) => s.catalog)
  const patch = useSetup((s) => s.patch)
  const [rows, setRows] = React.useState<Row[] | null>(null)
  const [cols, setCols] = React.useState<string[]>([])
  const [map, setMap] = React.useState<Record<FieldKey, string>>({} as Record<FieldKey, string>)
  const [fname, setFname] = React.useState('')
  const [importing, setImporting] = React.useState(0)

  const load = (text: string, name: string) => {
    const res = Papa.parse<Row>(text.trim(), { header: true, skipEmptyLines: true })
    const c = res.meta.fields ?? []
    setCols(c); setRows(res.data); setFname(name)
    const m = {} as Record<FieldKey, string>
    FIELDS.forEach((f) => { m[f] = c.find((x) => x.toLowerCase().replace(/[^a-z]/g, '').includes(f)) ?? '' })
    setMap(m)
  }
  const onFile = (f: File) => { const r = new FileReader(); r.onload = () => load(String(r.result), f.name); r.readAsText(f) }

  const checked = React.useMemo(() => (rows ?? []).map((r) => {
    const g = (k: FieldKey) => (map[k] ? (r[map[k]] ?? '').trim() : '')
    const issues: { lvl: 'err' | 'warn'; msg: [string, string] }[] = []
    const cost = Number(g('cost')); const price = Number(g('price'))
    if (!g('name')) issues.push({ lvl: 'err', msg: ['Magac ma jiro', 'Missing name'] })
    if (!g('price') || !(price > 0)) issues.push({ lvl: 'err', msg: ['Qiimaha iibka ma jiro', 'Missing selling price'] })
    if (cost < 0) issues.push({ lvl: 'err', msg: ['Kharashku waa taban', 'Negative cost'] })
    if (!g('category')) issues.push({ lvl: 'warn', msg: ['Qayb la’aan → “Kale”', 'No category → “Other”'] })
    if (price > 0 && cost > 0 && price < cost) issues.push({ lvl: 'warn', msg: ['Qiimaha < kharashka', 'Price below cost'] })
    const sizes = g('sizes').split(/[|;/]/).map((x) => x.trim()).filter(Boolean)
    const colors = g('colors').split(/[|;/]/).map((x) => x.trim()).filter(Boolean)
    return { r, g, issues, ok: !issues.some((i) => i.lvl === 'err'), sizes, colors, cost, price }
  }), [rows, map])
  const good = checked.filter((c) => c.ok)
  const variants = good.reduce((a, c) => a + Math.max(1, c.sizes.length) * Math.max(1, c.colors.length), 0)

  const doImport = () => {
    setImporting(1)
    const t = setInterval(() => setImporting((p) => { if (p >= 100) { clearInterval(t); return 100 } return p + 9 }), 70)
    setTimeout(() => {
      const products: Product[] = good.map((c) => ({ id: uid('pr'), name: c.g('name'), category: c.g('category') || 'Kale', brand: c.g('brand') || '—', cost: c.cost || 0, price: c.price, sizes: c.sizes, colors: c.colors, barcode: c.g('barcode'), unit: 'pair', carton: 12, source: 'csv' }))
      const cats = Array.from(new Set([...cat.categories, ...products.map((p) => p.category)]))
      const brands = Array.from(new Set([...cat.brands, ...products.map((p) => p.brand).filter((b) => b !== '—')]))
      patch('catalog', { products: [...cat.products, ...products], categories: cats, brands })
      toast.success(L(`${products.length} alaab · ${variants} variants ayaa la soo geliyay`, `${products.length} products · ${variants} variants imported`))
      setRows(null); setImporting(0)
    }, 900)
  }

  if (!rows) {
    return (
      <div className="grid gap-4 md:grid-cols-[1fr_260px]">
        <Dropzone accept=".csv,text/csv" onFile={onFile} className="py-10">
          <DropIcon />
          <div className="font-display text-lg font-bold">{L('Halkan ku tuur faylka CSV / Excel', 'Drop your CSV / Excel export here')}</div>
          <div className="mt-1 text-xs text-muted">{L('Waxaan si toos ah u aqoonsanaynaa tiirarka (columns)', 'We auto-detect your columns')}</div>
        </Dropzone>
        <div className="space-y-2.5">
          <button onClick={() => load(SAMPLE_CSV, 'hodan-products.csv')} className="slab flex w-full cursor-pointer items-center gap-3 p-3.5 text-left"><span className="cube c-success size-10"><Sparkles className="size-4" /></span><div><div className="text-sm font-bold">{L('Isticmaal fayl tusaale', 'Use sample file')}</div><div className="text-[11px] text-muted">11 {L('saf · kabo & dhar', 'rows · shoes & apparel')}</div></div></button>
          <button onClick={() => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([SAMPLE_CSV.split('\n')[0] + '\n'], { type: 'text/csv' })); a.download = 'sombill-products-template.csv'; a.click() }} className="flex w-full cursor-pointer items-center gap-3 rounded-2xl border border-line p-3.5 text-left text-sm font-bold hover:border-accent/40"><Download className="size-4 text-accent" />{L('Soo deji template-ka', 'Download template')}</button>
          <div className="rounded-2xl border border-line p-3 text-[11px] text-muted"><b className="text-fg-2">{L('Tiirarka', 'Columns')}:</b> <span className="mono">name, category, brand, cost, price, sizes, colors, barcode</span><br />{L('Cabbirrada ku kala saar', 'Separate sizes with')} <span className="mono">|</span></div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <span className="flex items-center gap-2 rounded-xl bg-success/12 px-3 py-1.5 text-xs font-bold text-success"><FileSpreadsheet className="size-4" />{fname}</span>
        <span className="text-xs text-muted">{rows.length} {L('saf', 'rows')} · {cols.length} {L('tiir', 'columns')}</span>
        <button onClick={() => setRows(null)} className="ml-auto cursor-pointer text-xs font-bold text-muted hover:text-danger">{L('Ka noqo', 'Cancel')}</button>
      </div>
      <div>
        <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">{L('1 · Isku aadi tiirarka', '1 · Map columns')}</div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {FIELDS.map((f) => (
            <div key={f} className={cn('rounded-xl border p-2', map[f] ? 'border-success/30 bg-success/[.05]' : f === 'name' || f === 'price' ? 'border-danger/40' : 'border-line')}>
              <div className="mono mb-1 flex items-center justify-between text-[10px] font-bold text-muted">{f}{map[f] && <CheckCircle2 className="size-3 text-success" />}</div>
              <Select className="!h-8 !text-xs" value={map[f]} onChange={(e) => setMap({ ...map, [f]: e.target.value })}><option value="">—</option>{cols.map((c) => <option key={c}>{c}</option>)}</Select>
            </div>
          ))}
        </div>
      </div>
      <div>
        <div className="mb-2 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-muted"><span>{L('2 · Hubi xogta', '2 · Review rows')}</span><span className="normal-case tracking-normal"><b className="text-success">{good.length}</b> ok · <b className="text-warning">{checked.filter((c) => c.ok && c.issues.length).length}</b> {L('digniin', 'warnings')} · <b className="text-danger">{checked.length - good.length}</b> {L('khalad', 'errors')}</span></div>
        <div className="max-h-72 overflow-auto rounded-2xl border border-line">
          <table className="w-full min-w-[640px] text-xs">
            <thead className="sticky top-0 bg-surface-2 text-left text-[10px] uppercase tracking-wider text-muted"><tr><th className="p-2.5" /><th className="p-2.5">{L('Alaabta', 'Product')}</th><th className="p-2.5">{L('Qayb', 'Category')}</th><th className="p-2.5 text-right">Cost</th><th className="p-2.5 text-right">Price</th><th className="p-2.5">Variants</th><th className="p-2.5">{L('Xaalad', 'Status')}</th></tr></thead>
            <tbody>
              {checked.map((c, i) => (
                <motion.tr key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }} className={cn('border-t border-line', !c.ok && 'bg-danger/[.06]')}>
                  <td className="p-2.5">{c.ok ? (c.issues.length ? <AlertTriangle className="size-4 text-warning" /> : <CheckCircle2 className="size-4 text-success" />) : <XCircle className="size-4 text-danger" />}</td>
                  <td className="p-2.5 font-semibold">{c.g('name') || <i className="text-muted">—</i>}<div className="text-[10px] text-muted">{c.g('brand')}</div></td>
                  <td className="p-2.5">{c.g('category') || <span className="text-muted">Kale</span>}</td>
                  <td className="mono p-2.5 text-right">{c.g('cost')}</td>
                  <td className="mono p-2.5 text-right">{c.g('price') || '—'}</td>
                  <td className="mono p-2.5">{Math.max(1, c.sizes.length) * Math.max(1, c.colors.length)}</td>
                  <td className="p-2.5">{c.issues.map((x, k) => <div key={k} className={x.lvl === 'err' ? 'text-danger' : 'text-warning'}>{L(...x.msg)}</div>)}</td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {importing > 0 ? (
        <div className="rounded-2xl border border-accent/30 bg-accent/[.06] p-4"><div className="mb-2 flex justify-between text-xs font-bold"><span>{L('Waa la soo gelinayaa…', 'Importing…')}</span><span className="mono">{Math.min(100, importing)}%</span></div><Meter value={importing} /></div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface-3/60 p-3">
          <span className="text-xs text-muted">{L(`Safafka khaladka leh (${checked.length - good.length}) waa laga boodayaa — waad hagaajin kartaa goor dambe.`, `Rows with errors (${checked.length - good.length}) will be skipped — fix and re-import later.`)}</span>
          <button onClick={doImport} disabled={!good.length} className="btn-3d inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl px-4 text-sm font-bold"><PackagePlus className="size-4" />{L(`Soo geli ${good.length} alaab (${variants} variants)`, `Import ${good.length} products (${variants} variants)`)}</button>
        </div>
      )}
    </div>
  )
}

/* ───────── manual builder ───────── */
function Manual() {
  const L = useL()
  const cat = useSetup((s) => s.catalog)
  const type = useSetup((s) => s.company.type)
  const patch = useSetup((s) => s.patch)
  const preset = BUSINESS_TYPES.find((b) => b.key === type)
  const blank = (): Product => ({ id: uid('pr'), name: '', category: cat.categories[0] ?? '', brand: cat.brands[0] ?? '', cost: 0, price: 0, sizes: preset?.sizes.slice(1, 5) ?? [], colors: preset?.colors.slice(0, 2) ?? [], barcode: '', unit: 'pair', carton: 12, source: 'manual' })
  const [p, setP] = React.useState<Product>(blank)
  const vs = variantsOf({ ...p, name: p.name || 'ITEM' }, cat.skuPattern)
  const margin = p.price > 0 ? ((p.price - p.cost) / p.price) * 100 : 0
  const save = () => {
    if (p.name.trim().length < 2 || !(p.price > 0)) { toast.error(L('Geli magaca iyo qiimaha', 'Enter a name and price')); return }
    patch('catalog', { products: [...cat.products, p], categories: cat.categories.includes(p.category) ? cat.categories : [...cat.categories, p.category] })
    toast.success(L(`${p.name} · ${vs.length} variants waa lagu daray`, `${p.name} · ${vs.length} variants added`))
    setP(blank())
  }
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1fr]">
      <div className="space-y-3">
        <Field label={L('Magaca alaabta', 'Product name')}><Input icon={<Package />} placeholder="Nike Air Force 1" value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label={L('Qaybta', 'Category')}><Select value={p.category} onChange={(e) => setP({ ...p, category: e.target.value })}>{cat.categories.map((c) => <option key={c}>{c}</option>)}</Select></Field>
          <Field label="Brand"><Input value={p.brand} list="brands" onChange={(e) => setP({ ...p, brand: e.target.value })} /><datalist id="brands">{cat.brands.map((b) => <option key={b} value={b} />)}</datalist></Field>
          <Field label={L('Kharashka ($)', 'Cost ($)')}><Input type="number" value={p.cost || ''} onChange={(e) => setP({ ...p, cost: Number(e.target.value) })} /></Field>
          <Field label={L('Qiimaha iibka ($)', 'Selling price ($)')}><Input type="number" value={p.price || ''} onChange={(e) => setP({ ...p, price: Number(e.target.value) })} /></Field>
        </div>
        <div className="rounded-2xl border border-line bg-surface-3/60 p-3">
          <div className="flex items-center justify-between text-xs font-bold"><span className="text-muted">{L('Faa’iidada (margin)', 'Margin')}</span><span className={cn('mono', margin >= 35 ? 'text-success' : margin >= 15 ? 'text-warning' : 'text-danger')}>{margin.toFixed(1)}% · {fmtUSD(p.price - p.cost, 2)}</span></div>
          <Meter className="mt-2" value={Math.max(0, margin)} tone={margin >= 35 ? 'success' : margin >= 15 ? 'warning' : 'danger'} />
        </div>
        <Field label={L('Cabbirrada', 'Sizes')}><Chips value={p.sizes} onChange={(v) => setP({ ...p, sizes: v })} placeholder={L('Qor + Enter', 'Type + Enter')} /></Field>
        <Field label={L('Midabada', 'Colours')}><Chips tone="info" value={p.colors} onChange={(v) => setP({ ...p, colors: v })} placeholder={L('Qor + Enter', 'Type + Enter')} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label={L('Cutubka', 'Unit')}><Select value={p.unit} onChange={(e) => setP({ ...p, unit: e.target.value as Product['unit'] })}><option value="pair">{L('Lammaane', 'Pair')}</option><option value="pcs">{L('Xabbo', 'Piece')}</option><option value="box">{L('Sanduuq', 'Box')}</option><option value="kg">Kg</option></Select></Field>
          <Field label={L('Kartoon = ? xabbo', 'Carton = ? units')}><Input type="number" value={p.carton} onChange={(e) => setP({ ...p, carton: Number(e.target.value) })} /></Field>
        </div>
      </div>
      <div className="flex flex-col">
        <div className="mb-2 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-muted"><span className="flex items-center gap-1.5"><Layers className="size-3.5" />{L('Variant matrix', 'Variant matrix')}</span><span className="mono normal-case">{vs.length} SKU</span></div>
        <div className="flex-1 overflow-auto rounded-2xl border border-line bg-surface-3/50 p-3" style={{ perspective: 900 }}>
          <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${Math.max(1, Math.min(p.colors.length || 1, 3))}, minmax(0,1fr))` }}>
            <AnimatePresence>
              {vs.slice(0, 24).map((v, i) => (
                <motion.div key={v.sku + i} layout initial={{ opacity: 0, rotateX: -70, y: -10 }} animate={{ opacity: 1, rotateX: 0, y: 0 }} exit={{ opacity: 0, scale: 0.8 }} transition={{ delay: i * 0.02 }} className="rounded-xl border border-line bg-surface-2 p-2 shadow-[0_2px_0_var(--slab-edge),0_3px_0_var(--slab-edge-2)]">
                  <div className="flex items-center justify-between text-[11px] font-bold"><span>{v.size || '—'}</span><span className="text-muted">{v.color}</span></div>
                  <div className="mono mt-0.5 truncate text-[9.5px] text-accent">{v.sku}</div>
                  <BarcodeSvg code={v.barcode} className="mt-1 h-4 w-full text-fg-2" />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
        <button onClick={save} className="btn-3d mt-3 inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl text-sm font-bold"><Plus className="size-4" />{L(`Ku dar alaabta (${vs.length} SKU)`, `Add product (${vs.length} SKUs)`)}</button>
      </div>
    </div>
  )
}

export default function CatalogPage() {
  const L = useL()
  const cat = useSetup((s) => s.catalog)
  const patch = useSetup((s) => s.patch)
  const [tab, setTab] = React.useState<'csv' | 'manual'>('csv')
  const nVariants = cat.products.reduce((a, p) => a + variantsOf(p).length, 0)
  const value = cat.products.reduce((a, p) => a + p.price * variantsOf(p).length, 0)

  return (
    <>
      <StepHeader step="catalog" />
      <Panel title={L('Sidee rabtaa inaad alaabta u geliso?', 'How do you want to add products?')} icon={<PackagePlus />} action={<PillTabs id="cat" value={tab} onChange={setTab} items={[{ value: 'csv', label: L('Soo geli CSV', 'Import CSV'), icon: <FileSpreadsheet /> }, { value: 'manual', label: L('Gacan', 'Manual'), icon: <Wand2 /> }]} />}>
        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
            {tab === 'csv' ? <Importer /> : <Manual />}
          </motion.div>
        </AnimatePresence>
      </Panel>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.4fr_1fr]">
        <Panel title={L('Alaabtaada', 'Your catalog')} sub={`${cat.products.length} ${L('alaab', 'products')} · ${nVariants} SKU`} icon={<Barcode />} tone="c-info">
          {cat.products.length === 0 ? (
            <div className="grid place-items-center rounded-2xl border border-dashed border-line py-10 text-center"><motion.div animate={{ rotateY: [0, 360] }} transition={{ repeat: Infinity, duration: 5, ease: 'linear' }} className="text-5xl">📦</motion.div><div className="mt-2 text-sm font-bold">{L('Weli alaab ma jirto', 'No products yet')}</div><div className="text-xs text-muted">{L('Soo geli CSV ama gacan ku dar', 'Import a CSV or add one by hand')}</div></div>
          ) : (
            <div className="max-h-80 space-y-1.5 overflow-y-auto pr-1">
              {cat.products.map((p) => {
                const m = p.price ? ((p.price - p.cost) / p.price) * 100 : 0
                return (
                  <motion.div layout key={p.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3 rounded-xl border border-line bg-surface-3/70 px-3 py-2">
                    <span className="grid size-9 place-items-center rounded-lg bg-accent/12 text-lg">👟</span>
                    <div className="min-w-0 flex-1"><div className="truncate text-sm font-bold">{p.name}</div><div className="truncate text-[11px] text-muted">{p.brand} · {p.category} · {p.sizes.join('/') || '—'}</div></div>
                    <span className="mono hidden text-xs text-muted sm:block">{variantsOf(p).length} SKU</span>
                    <span className={cn('mono hidden rounded-md px-1.5 py-0.5 text-[10px] font-bold sm:block', m >= 35 ? 'bg-success/12 text-success' : 'bg-warning/12 text-warning')}>{m.toFixed(0)}%</span>
                    <span className="mono w-16 text-right text-sm font-black">{fmtUSD(p.price, 2)}</span>
                    <span className="rounded bg-surface-2 px-1.5 py-0.5 text-[9px] font-bold uppercase text-muted">{p.source}</span>
                    <button onClick={() => patch('catalog', { products: cat.products.filter((x) => x.id !== p.id) })} className="cursor-pointer text-muted hover:text-danger"><Trash2 className="size-4" /></button>
                  </motion.div>
                )
              })}
            </div>
          )}
          {cat.products.length > 0 && <div className="mt-3 flex justify-between rounded-xl bg-surface-3 px-3 py-2 text-xs"><span className="text-muted">{L('Qiimaha iibka (1 xabbo SKU kasta)', 'Retail value (1 unit per SKU)')}</span><span className="mono font-black">{fmtUSD(value)}</span></div>}
        </Panel>
        <div className="space-y-5">
          <Panel title={L('Qaybaha & Brands', 'Categories & brands')} icon={<Tags />} tone="c-violet">
            <div className="space-y-3">
              <Field label={L('Qaybaha', 'Categories')}><Chips value={cat.categories} onChange={(v) => patch('catalog', { categories: v })} placeholder="+" /></Field>
              <Field label="Brands"><Chips tone="info" value={cat.brands} onChange={(v) => patch('catalog', { brands: v })} placeholder="+" /></Field>
            </div>
          </Panel>
          <Panel title={L('Qaabka SKU & barcode', 'SKU & barcode format')} icon={<Barcode />} tone="c-warning">
            <Input value={cat.skuPattern} onChange={(e) => patch('catalog', { skuPattern: e.target.value })} className="mono" />
            <div className="mono mt-2 text-[11px] text-muted">→ NIK-AIRM-42-MAD</div>
            <label className="mt-3 flex items-center gap-2 text-xs font-semibold"><input type="checkbox" checked={cat.autoBarcode} onChange={(e) => patch('catalog', { autoBarcode: e.target.checked })} className="size-4 accent-[#E94312]" />{L('Samee barcode EAN-13 si toos ah', 'Auto-generate EAN-13 barcodes')}</label>
          </Panel>
        </div>
      </div>
      <div className="mt-4"><Hint>{L('Variants-ka (cabbir × midab) mid kasta wuxuu helayaa SKU iyo barcode u gaar ah — POS-ka wuu iskaan garayn karaa, box labels-na waa la daabici karaa.', 'Each variant (size × colour) gets its own SKU and barcode — scannable at the POS and printable on box labels.')}</Hint></div>
      <StepFooter step="catalog" validate={() => (cat.products.length === 0 ? L('Ku dar ugu yaraan hal alaab', 'Add at least one product') : null)} summary={<>{cat.products.length} {L('alaab', 'products')} · {nVariants} SKU · {cat.categories.length} {L('qayb', 'categories')}</>} />
    </>
  )
}
