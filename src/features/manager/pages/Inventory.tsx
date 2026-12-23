import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { useSearchParams } from 'react-router'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import type { ColumnDef } from '@tanstack/react-table'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Warehouse, PackageX, Hourglass, SlidersHorizontal, AlertOctagon, History, Boxes, ArrowDownLeft, ArrowUpRight, ShoppingCart, Ruler } from 'lucide-react'
import { Card, CardHeader, ChartTooltip, KpiCard, PageHeader } from '@manager/components/three'
import { Tank } from '@manager/components/three/extra'
import { Badge, Button, Field, Input, PillTabs, Select, Textarea } from '@manager/components/ui/primitives'
import { DataTable } from '@manager/components/ui/data-table'
import { Dialog } from '@manager/components/ui/overlays'
import { useL, useT } from '@manager/i18n'
import { useUI } from '@manager/store/ui'
import { branches, branchName, brokenSizeRun, isDead, isLow, movements as seedMoves, products, totalStock, type Movement, type Product } from '@manager/data/mock'
import { cn, fmtNum, fmtUSD } from '@manager/lib/utils'

type Tab = 'stock' | 'low' | 'dead' | 'sizes' | 'moves'
const MOVE_META: Record<Movement['type'], { so: string; en: string; tone: 'success' | 'danger' | 'info' | 'warning' | 'violet' | 'brand' }> = {
  sale: { so: 'Iib', en: 'Sale', tone: 'brand' }, purchase: { so: 'Iibsi', en: 'Purchase', tone: 'success' }, transfer_in: { so: 'Soo gal', en: 'Transfer in', tone: 'info' }, transfer_out: { so: 'U dir', en: 'Transfer out', tone: 'violet' },
  adjustment: { so: 'Hagaajin', en: 'Adjustment', tone: 'warning' }, damaged: { so: 'Dhaawac', en: 'Damaged', tone: 'danger' }, return: { so: 'Celin', en: 'Return', tone: 'info' },
}

export default function InventoryPage() {
  const L = useL()
  const t = useT()
  const nav = useNavigate()
  const branch = useUI((s) => s.branch)
  const [sp] = useSearchParams()
  const [tab, setTab] = useState<Tab>((sp.get('tab') as Tab) ?? 'stock')
  const [moves, setMoves] = useState(seedMoves)
  const [adj, setAdj] = useState<Product | null>(null)
  const [adjForm, setAdjForm] = useState({ variant: '', branch: 'hq', type: 'adjustment' as 'adjustment' | 'damaged', qty: -1, note: '' })

  const low = products.filter(isLow); const dead = products.filter(isDead); const broken = products.filter(brokenSizeRun)
  const shops = branches
  const value = products.reduce((a, p) => a + totalStock(p, branch) * p.cost, 0)
  const retailValue = products.reduce((a, p) => a + totalStock(p, branch) * p.price, 0)

  const trend = useMemo(() => Array.from({ length: 12 }).map((_, i) => ({ w: `W${i + 1}`, in: 900 + ((i * 137) % 500), out: 780 + ((i * 211) % 560) })), [])

  const stockCols = useMemo<ColumnDef<Product, any>[]>(() => [
    { header: L('Alaab', 'Product'), accessorKey: 'name', cell: ({ row }) => <div className="flex items-center gap-2.5"><span className="text-xl">{row.original.emoji}</span><div><div className="font-semibold">{row.original.name}</div><div className="mono text-[10px] text-muted">{row.original.sku}</div></div></div> },
    ...shops.map((b): ColumnDef<Product, any> => ({ header: b.name.split(' ')[0], id: b.id, accessorFn: (p) => totalStock(p, b.id), cell: ({ getValue, row }) => { const v = getValue() as number; return <span className={cn('mono inline-grid h-7 min-w-10 place-items-center rounded-lg px-1 text-xs font-bold', v === 0 ? 'bg-danger/15 text-danger' : v < row.original.reorder ? 'bg-warning/15 text-warning' : 'bg-surface-3')}>{v}</span> } })),
    { header: L('Wadar', 'Total'), id: 'total', accessorFn: (p) => totalStock(p), cell: ({ getValue }) => <span className="mono font-bold">{getValue()}</span> },
    { header: L('Qiime', 'Value'), id: 'val', accessorFn: (p) => totalStock(p) * p.cost, cell: ({ getValue }) => <span className="mono">{fmtUSD(getValue())}</span> },
    { header: '', id: 'act', cell: ({ row }) => <Button size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); setAdj(row.original); setAdjForm((f) => ({ ...f, variant: row.original.variants[0]!.sku })) }}><SlidersHorizontal />{L('Hagaaji', 'Adjust')}</Button> },
  ], [L, shops])

  const moveCols = useMemo<ColumnDef<Movement, any>[]>(() => [
    { header: L('Waqti', 'Time'), accessorKey: 'date', cell: ({ row }) => <div className="mono text-xs">{row.original.date}<div className="text-muted">{row.original.time}</div></div> },
    { header: L('Nooc', 'Type'), accessorKey: 'type', cell: ({ getValue }) => { const m = MOVE_META[getValue() as Movement['type']]; return <Badge tone={m.tone}>{L(m.so, m.en)}</Badge> } },
    { header: L('Alaab', 'Product'), accessorKey: 'product', cell: ({ row }) => <div><div className="font-semibold">{row.original.product}</div><div className="text-[11px] text-muted">{row.original.variant}</div></div> },
    { header: L('Laan', 'Branch'), accessorKey: 'branch', cell: ({ getValue }) => <span className="text-xs">{branchName(getValue())}</span> },
    { header: 'Qty', accessorKey: 'qty', cell: ({ getValue }) => { const v = getValue() as number; return <span className={cn('mono inline-flex items-center gap-1 font-bold', v > 0 ? 'text-success' : 'text-danger')}>{v > 0 ? <ArrowDownLeft className="size-3" /> : <ArrowUpRight className="size-3" />}{v > 0 ? `+${v}` : v}</span> } },
    { header: L('Haraaga', 'Balance'), accessorKey: 'balance', cell: ({ getValue }) => <span className="mono">{getValue()}</span> },
    { header: 'Ref', accessorKey: 'ref', cell: ({ getValue }) => <span className="mono text-xs text-accent">{getValue()}</span> },
    { header: L('Qofka', 'By'), accessorKey: 'by', cell: ({ getValue }) => <span className="text-xs">{getValue()}</span> },
  ], [L])

  return (
    <div className="space-y-6">
      <PageHeader crumbs={['Manager', t('g.catalog'), t('nav.inventory')]} title={t('nav.inventory')} icon={<Warehouse />}
        subtitle={L('Stock-ga laan kasta, hagaajinta, alaabta dhaawacantay, digniinaha stock yar & fadhiya, iyo taariikhda dhaqdhaqaaqa.', 'Stock per branch, adjustments, damaged stock, low & dead stock alerts and movement history.')}
        actions={<><Button onClick={() => { setAdj(products[0]!); setAdjForm((f) => ({ ...f, variant: products[0]!.variants[0]!.sku, type: 'damaged' })) }}><AlertOctagon />{L('Diiwaangeli dhaawac', 'Record damage')}</Button><Button variant="primary" onClick={() => nav('/inventory/stock-count')}><Boxes />{L('Tirin stock', 'Start stock count')}</Button></>} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard index={0} label={L('Qiimaha stock-ga', 'Stock value (cost)')} value={value} format={(n) => fmtUSD(n)} icon={<Warehouse />} foot={`${L('Qiimaha iibka', 'Retail value')} ${fmtUSD(retailValue)}`} />
        <KpiCard index={1} label={L('Stock yar', 'Low stock')} value={low.length} tone="c-danger" icon={<PackageX />} />
        <KpiCard index={2} label={L('Cabbirro jaban', 'Broken size-runs')} value={broken.length} tone="c-warning" icon={<Ruler />} />
        <KpiCard index={3} label={L('Fadhiya 30d+', 'Dead stock 30d+')} value={dead.length} tone="c-violet" icon={<Hourglass />} foot={`${fmtUSD(dead.reduce((a, p) => a + totalStock(p) * p.cost, 0))} ${L('xidhan', 'tied up')}`} />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_1.3fr]">
        <Card>
          <CardHeader icon={<Boxes />} title={L('Heerka buuxsanka bakhaarada', 'Storage fill level')} subtitle={L('Awoodda laan kasta', 'Capacity per location')} />
          <div className="flex flex-wrap justify-around gap-4">
            {branches.map((b, i) => { const pct = [72, 58, 41, 33, 86][i]!; return <Tank key={b.id} value={pct} label={b.name.split(' ')[0]} sub={fmtUSD(b.stockValue)} tone={pct > 80 ? 'danger' : pct < 40 ? 'warning' : i === 4 ? 'info' : 'brand'} /> })}
          </div>
        </Card>
        <Card>
          <CardHeader icon={<History />} title={L('Stock soo galay vs ka baxay', 'Stock in vs out')} subtitle={L('12 toddobaad · xabbo', '12 weeks · units')} />
          <div className="h-[220px]">
            <ResponsiveContainer>
              <AreaChart data={trend} margin={{ left: -15, right: 5 }}>
                <defs><linearGradient id="gin" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#22D39A" stopOpacity={0.5} /><stop offset="100%" stopColor="#22D39A" stopOpacity={0} /></linearGradient><linearGradient id="gout" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#E94312" stopOpacity={0.5} /><stop offset="100%" stopColor="#E94312" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid vertical={false} /><XAxis dataKey="w" tickLine={false} axisLine={false} /><YAxis tickLine={false} axisLine={false} /><Tooltip content={<ChartTooltip />} />
                <Area dataKey="in" name={L('Soo galay', 'In')} stroke="#22D39A" strokeWidth={2.5} fill="url(#gin)" />
                <Area dataKey="out" name={L('Ka baxay', 'Out')} stroke="#E94312" strokeWidth={2.5} fill="url(#gout)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <PillTabs id="inv" value={tab} onChange={setTab} items={[
        { value: 'stock', label: L('Stock-ga laamaha', 'Branch stock'), icon: <Warehouse /> },
        { value: 'low', label: L('Stock yar', 'Low stock'), icon: <PackageX />, count: low.length },
        { value: 'sizes', label: L('Cabbirro jaban', 'Broken sizes'), icon: <Ruler />, count: broken.length },
        { value: 'dead', label: L('Fadhiya', 'Dead stock'), icon: <Hourglass />, count: dead.length },
        { value: 'moves', label: L('Dhaqdhaqaaqa', 'Movement ledger'), icon: <History />, count: moves.length },
      ]} />

      <motion.div key={tab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        {tab === 'stock' && <DataTable data={products} columns={stockCols} exportName="branch-stock" pageSize={12} />}
        {tab === 'moves' && <DataTable data={moves} columns={moveCols} exportName="stock-movements" pageSize={12} dense />}
        {(tab === 'low' || tab === 'dead' || tab === 'sizes') && (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {(tab === 'low' ? low : tab === 'dead' ? dead : broken).map((p, i) => {
              const st = totalStock(p)
              const missing = p.variants.filter((v) => ['hq', 'bakaara', 'hargeisa', 'garowe'].some((b) => v.stock[b] === 0)).slice(0, 6)
              return (
                <motion.div key={p.id} initial={{ opacity: 0, rotateX: -30 }} animate={{ opacity: 1, rotateX: 0 }} transition={{ delay: i * 0.04 }} style={{ transformPerspective: 800 }} className="slab flex flex-col gap-3 p-4">
                  <div className="flex items-center gap-3">
                    <div className="grid size-12 place-items-center rounded-2xl bg-surface-3 text-2xl">{p.emoji}</div>
                    <div className="min-w-0 flex-1"><div className="truncate font-semibold">{p.name}</div><div className="mono text-[11px] text-muted">{p.sku}</div></div>
                    {tab === 'low' && <Badge tone="danger">{st} / {p.reorder * 5}</Badge>}
                    {tab === 'dead' && <Badge tone="violet">{p.lastSoldDays} {L('maalmood', 'days')}</Badge>}
                    {tab === 'sizes' && <Badge tone="warning">{missing.length} {L('cabbir', 'sizes')}</Badge>}
                  </div>
                  {tab === 'sizes' ? (
                    <div className="flex flex-wrap gap-1.5">{p.sizes.map((s) => { const gone = missing.some((m) => m.size === s); return <span key={s} className={cn('mono rounded-lg px-2 py-1 text-xs font-bold', gone ? 'bg-danger/15 text-danger line-through' : 'bg-success/12 text-success')}>{s}</span> })}</div>
                  ) : tab === 'dead' ? (
                    <div className="text-xs text-muted">{L('Lacag xidhan', 'Capital tied')}: <span className="mono font-bold text-fg">{fmtUSD(st * p.cost)}</span> · {L('Talo: qiimo-dhimis 15% ama u wareeji laan kale', 'Tip: 15% markdown or move to another branch')}</div>
                  ) : (
                    <div className="text-xs text-muted">{L('Iibka 30d', 'Sold 30d')}: <span className="mono font-bold text-fg">{p.sold30}</span> · {L('Wuxuu dhammaanayaa', 'Runs out in')} ~<span className="mono font-bold text-danger">{Math.max(1, Math.round(st / Math.max(1, p.sold30 / 30)))}d</span></div>
                  )}
                  <div className="mt-auto flex gap-2">
                    {tab === 'dead' ? <Button size="sm" className="flex-1" onClick={() => { nav('/manager/approvals'); toast.success(L('Qiimo-dhimis 15% waxaa loo gudbiyay Approvals', '15% markdown sent to Approvals')) }}>{L('Qiimo dhimis', 'Markdown')}</Button> : <Button size="sm" variant="primary" className="flex-1" onClick={() => { nav('/manager/purchases'); toast.success(L(`${p.name} waxaa loo furay Purchase Order`, `Opened Purchases to reorder ${p.name}`)) }}><ShoppingCart />{L('Dib u dalbo', 'Reorder')}</Button>}
                    <Button size="sm" className="flex-1" onClick={() => nav('/manager/stock-transfers')}>{L('U wareeji', 'Transfer')}</Button>
                  </div>
                </motion.div>
              )
            })}
          </div>
        )}
      </motion.div>

      <Dialog open={!!adj} onOpenChange={(v) => !v && setAdj(null)} icon={<SlidersHorizontal className="size-5" />} title={L('Hagaajinta stock-ga', 'Stock adjustment')} description={adj?.name}
        footer={<><Button onClick={() => setAdj(null)}>{t('c.cancel')}</Button><Button variant="primary" onClick={() => {
          if (!adj) return
          const v = adj.variants.find((x) => x.sku === adjForm.variant)!
          setMoves((m) => [{ id: `MV-${Date.now()}`, date: '2026-12-18', time: new Date().toTimeString().slice(0, 5), product: adj.name, variant: `${v.color} / ${v.size}`, branch: adjForm.branch, type: adjForm.type, qty: adjForm.type === 'damaged' ? -Math.abs(adjForm.qty) : adjForm.qty, balance: Math.max(0, (v.stock[adjForm.branch] ?? 0) + adjForm.qty), by: 'Hodan Abdi Farah', ref: `ADJ-${Math.floor(Math.random() * 900 + 100)}`, note: adjForm.note }, ...m])
          setAdj(null); setTab('moves'); toast.success(L('Hagaajinta waa la diiwaangeliyay', 'Adjustment recorded'))
        }}>{t('c.save')}</Button></>}>
        {adj && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2"><Field label={L('Nooca', 'Variant')}><Select value={adjForm.variant} onChange={(e) => setAdjForm({ ...adjForm, variant: e.target.value })}>{adj.variants.map((v) => <option key={v.sku} value={v.sku}>{v.color} / {v.size} — {v.sku}</option>)}</Select></Field></div>
            <Field label={L('Laanta', 'Branch')}><Select value={adjForm.branch} onChange={(e) => setAdjForm({ ...adjForm, branch: e.target.value })}>{branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</Select></Field>
            <Field label={L('Nooca', 'Type')}><Select value={adjForm.type} onChange={(e) => setAdjForm({ ...adjForm, type: e.target.value as 'adjustment' | 'damaged' })}><option value="adjustment">{L('Hagaajin (tirin)', 'Adjustment (count)')}</option><option value="damaged">{L('Dhaawac / lumay', 'Damaged / lost')}</option></Select></Field>
            <Field label={L('Tirada (+/-)', 'Quantity (+/-)')}><Input type="number" value={adjForm.qty} onChange={(e) => setAdjForm({ ...adjForm, qty: Number(e.target.value) })} /></Field>
            <Field label={L('Stock-ga hadda', 'Current stock')}><div className="mono flex h-10 items-center rounded-xl bg-surface-3 px-3 font-bold">{fmtNum(adj.variants.find((v) => v.sku === adjForm.variant)?.stock[adjForm.branch] ?? 0)}</div></Field>
            <div className="sm:col-span-2"><Field label={L('Sababta', 'Reason')}><Textarea value={adjForm.note} onChange={(e) => setAdjForm({ ...adjForm, note: e.target.value })} placeholder={L('Tusaale: biyo ayaa ku dhacay', 'e.g. water damage in storage')} /></Field></div>
          </div>
        )}
      </Dialog>
    </div>
  )
}
