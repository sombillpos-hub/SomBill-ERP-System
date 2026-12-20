import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { motion } from 'framer-motion'
import type { ColumnDef } from '@tanstack/react-table'
import { Tags, Search, Calculator, Download, Megaphone, Warehouse, Store, Boxes, TrendingDown, AlertTriangle } from 'lucide-react'
import { PageHeader, Card, CardHeader } from '@sales/components/three'
import { CartonStack } from '@sales/components/three/sales'
import { DataTable } from '@sales/components/ui/data-table'
import { Badge, Button, Input, Select } from '@sales/components/ui/primitives'
import { categories, totalStock, type Product } from '@sales/data/mock'
import { TIERS, wsProducts, unitPrice, tierFor } from '@sales/data/sales'
import { useL, useT } from '@sales/i18n'
import { useUI } from '@sales/store/ui'
import { cn, fmtUSD } from '@sales/lib/utils'

async function pricePdf(list: Product[], lang: 'so' | 'en') {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([import('jspdf'), import('jspdf-autotable')])
  const pdf = new jsPDF({ unit: 'pt', format: 'a4', orientation: 'landscape' })
  pdf.setFillColor(188, 0, 7); pdf.rect(0, 0, 842, 6, 'F')
  pdf.setFont('helvetica', 'bold'); pdf.setFontSize(16); pdf.text(lang === 'so' ? 'LIISKA QIIMAHA JUMLADA · Hodan Fashion' : 'WHOLESALE PRICE LIST · Hodan Fashion', 40, 40)
  pdf.setFont('helvetica', 'normal'); pdf.setFontSize(9); pdf.text('Dec 2026 · USD · sombill.so', 40, 56)
  autoTable(pdf, {
    startY: 72,
    head: [['SKU', lang === 'so' ? 'Alaab' : 'Product', 'Brand', lang === 'so' ? 'Kartoon' : 'Ctn qty', ...TIERS.map((t) => (lang === 'so' ? t.so : t.en)), 'WH stock']],
    body: list.map((p) => [p.sku, p.name, p.brand, p.cartonQty, ...TIERS.map((t) => (p.wholesale * (1 - t.off)).toFixed(2)), totalStock(p, 'wh')]),
    headStyles: { fillColor: [188, 0, 7] }, alternateRowStyles: { fillColor: [251, 244, 241] }, styles: { fontSize: 8.5 },
  })
  pdf.save('SomBill-PriceList-Dec26.pdf')
}

export default function PriceListPage() {
  const L = useL()
  const t = useT()
  const nav = useNavigate()
  const lang = useUI((s) => s.lang)
  const [sp] = useSearchParams()
  const [q, setQ] = useState(sp.get('q') ?? '')
  const [cat, setCat] = useState('all')
  const [calcId, setCalcId] = useState(wsProducts[0]!.id)
  const [cartons, setCartons] = useState(6)
  const list = useMemo(() => wsProducts.filter((p) => (cat === 'all' || p.category === cat) && `${p.name} ${p.brand} ${p.sku}`.toLowerCase().includes(q.toLowerCase())), [q, cat])
  const cp = wsProducts.find((p) => p.id === calcId)!
  const qty = cartons * cp.cartonQty
  const unit = unitPrice(cp, qty)

  const cols = useMemo<ColumnDef<Product, any>[]>(() => [
    { accessorKey: 'name', header: L('Alaab', 'Product'), cell: ({ row }) => <div className="flex items-center gap-2.5"><span className="text-2xl">{row.original.emoji}</span><div><div className="font-medium">{row.original.name}</div><div className="mono text-[11px] text-muted">{row.original.sku} · {row.original.brand}</div></div></div> },
    { accessorKey: 'price', header: L('Tafaariiq', 'Retail'), cell: ({ getValue }) => <span className="mono text-muted line-through decoration-1">{fmtUSD(getValue(), 2)}</span> },
    { accessorKey: 'wholesale', header: L('Jumlo', 'Wholesale'), cell: ({ getValue }) => <span className="mono font-bold text-accent">{fmtUSD(getValue(), 2)}</span> },
    { accessorKey: 'cartonQty', header: L('Kartoon', 'Ctn'), cell: ({ getValue }) => <span className="mono flex items-center gap-1"><Boxes className="size-3.5 text-muted" />{getValue()}</span> },
    ...TIERS.slice(1).map((tr): ColumnDef<Product, any> => ({ id: tr.key, header: L(tr.so, tr.en), accessorFn: (p) => p.wholesale * (1 - tr.off), cell: ({ getValue }) => <span className="mono">{fmtUSD(getValue(), 2)}</span> })),
    { id: 'wh', header: 'WH', accessorFn: (p) => totalStock(p, 'wh'), cell: ({ row, getValue }) => <span className={cn('mono font-semibold', getValue() < row.original.cartonQty * 2 ? 'text-danger' : 'text-success')}>{getValue()}</span> },
    { id: 'shops', header: L('Laamaha', 'Shops'), accessorFn: (p) => ['hq', 'bakaara', 'hargeisa', 'garowe'].reduce((a, b) => a + totalStock(p, b), 0), cell: ({ getValue }) => <span className="mono text-muted">{getValue()}</span> },
  ], [L])

  return (
    <div className="space-y-6">
      <PageHeader crumbs={['Sales', t('g.outreach'), t('nav.pricelist')]} title={t('nav.pricelist')} icon={<Tags />}
        subtitle={L('Qiimaha jumlada, heerarka kartoonka/bulk iyo stock-ga bakhaarka — cost price lama muujiyo.', 'Wholesale prices, carton/bulk tiers and warehouse stock — cost price is never shown.')}
        actions={<><Button onClick={() => pricePdf(list, lang)}><Download />PDF</Button><Button variant="primary" onClick={() => nav('/sales/whatsapp?broadcast=1')}><Megaphone />{L('U dir macaamiisha', 'Share with customers')}</Button></>} />

      <div className="grid gap-5 xl:grid-cols-[1.1fr_1fr]">
        <Card beam>
          <CardHeader title={L('Xisaabiyaha qiimaha bulk', 'Bulk price calculator')} subtitle={L('Tus macmiilka inta uu keydinayo', 'Show customers what they save')} icon={<Calculator />} />
          <div className="grid items-center gap-5 md:grid-cols-[1fr_220px]">
            <div className="space-y-4">
              <Select value={calcId} onChange={(e) => setCalcId(e.target.value)}>{wsProducts.map((p) => <option key={p.id} value={p.id}>{p.emoji} {p.name} · {p.cartonQty}/ctn</option>)}</Select>
              <div>
                <div className="mb-1 flex justify-between text-xs"><span className="text-muted">{L('Kartoonno', 'Cartons')}</span><span className="mono font-bold">{cartons} ctn · {qty} u</span></div>
                <input type="range" min={1} max={20} value={cartons} onChange={(e) => setCartons(Number(e.target.value))} className="w-full accent-[#E94312]" />
              </div>
              <div className="grid grid-cols-4 gap-2">
                {TIERS.map((tr) => {
                  const active = tierFor(cp, qty).key === tr.key
                  return <motion.div key={tr.key} animate={{ y: active ? -6 : 0, scale: active ? 1.04 : 1 }} className={cn('rounded-xl border p-2 text-center', active ? 'border-accent bg-accent/12 shadow-[0_8px_20px_-8px_rgba(252,131,33,.7)]' : 'border-line bg-surface-3 opacity-60')}><div className="text-[10px] font-semibold">{L(tr.so, tr.en)}</div><div className="mono text-sm font-black">{fmtUSD(cp.wholesale * (1 - tr.off), 2)}</div></motion.div>
                })}
              </div>
              <div className="rounded-2xl p-4 text-white" style={{ background: 'var(--sb-gradient)', boxShadow: '0 3px 0 #7f0005' }}>
                <div className="flex items-end justify-between"><span className="text-sm">{qty} × {fmtUSD(unit, 2)}</span><span className="mono text-3xl font-black">{fmtUSD(qty * unit, 2)}</span></div>
                <div className="mt-1 flex items-center gap-1 text-xs opacity-90"><TrendingDown className="size-3.5" />{L('Keyd vs saldhig', 'Saving vs base')}: <b className="mono">{fmtUSD(qty * (cp.wholesale - unit), 2)}</b> · {L('vs tafaariiq', 'vs retail')}: <b className="mono">{fmtUSD(qty * (cp.price - unit), 2)}</b></div>
              </div>
            </div>
            <CartonStack count={cartons} size={26} max={20} label={`${cp.emoji} ${cp.name}`} />
          </div>
        </Card>
        <Card>
          <CardHeader title={L('Stock-ga bakhaarka (WH) — ugu yar', 'Warehouse stock — lowest')} subtitle={L('Ka digtoonow inaad u ballan qaaddo', 'Mind these before promising delivery')} icon={<Warehouse />} />
          <div className="space-y-2">
            {[...wsProducts].sort((a, b) => totalStock(a, 'wh') / a.cartonQty - totalStock(b, 'wh') / b.cartonQty).slice(0, 7).map((p) => {
              const ctn = Math.floor(totalStock(p, 'wh') / p.cartonQty)
              return (
                <div key={p.id} className="flex items-center gap-3 rounded-xl bg-surface-3 p-2.5">
                  <span className="text-xl">{p.emoji}</span>
                  <div className="min-w-0 flex-1"><div className="truncate text-sm font-medium">{p.name}</div><div className="mono text-[10px] text-muted">{p.sku}</div></div>
                  {ctn < 3 && <AlertTriangle className="size-4 text-warning" />}
                  <Badge tone={ctn < 3 ? 'danger' : ctn < 8 ? 'warning' : 'success'}>{ctn} ctn</Badge>
                  <span className="mono flex items-center gap-1 text-[11px] text-muted"><Store className="size-3" />{['hq', 'bakaara', 'hargeisa', 'garowe'].reduce((a, b) => a + totalStock(p, b), 0)}</span>
                </div>
              )
            })}
          </div>
        </Card>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Input icon={<Search />} className="w-full max-w-xs" value={q} onChange={(e) => setQ(e.target.value)} placeholder={L('Raadi alaab, brand, SKU…', 'Search product, brand, SKU…')} />
        {[{ id: 'all', name: t('c.all'), so: t('c.all'), icon: '✨' }, ...categories.slice(0, 10)].map((x) => (
          <button key={x.id} onClick={() => setCat(x.id)} className={cn('rounded-xl border px-3 py-1.5 text-xs font-semibold cursor-pointer', cat === x.id ? 'border-transparent bg-brand-gradient text-white shadow-[0_2px_0_#7f0005]' : 'border-line bg-surface-3 text-fg-2')}>{x.icon} {lang === 'so' ? x.so : x.name}</button>
        ))}
      </div>
      <DataTable data={list} columns={cols} exportName="wholesale-price-list" pageSize={12} />
    </div>
  )
}
