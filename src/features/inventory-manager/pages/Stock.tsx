import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import type { ColumnDef } from '@tanstack/react-table'
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Boxes, ArrowDownToLine, ArrowUpFromLine, SlidersHorizontal, AlertOctagon, History, ArrowDownLeft, ArrowUpRight, ShieldAlert, Warehouse, Filter, Trash2, RotateCcw, CheckCircle2 } from 'lucide-react'
import { Card, CardHeader, ChartTooltip, KpiCard, PageHeader } from '@inventory/components/three'
import { StockTowers } from '@inventory/components/three/inv'
import { Badge, Button, PillTabs, Select } from '@inventory/components/ui/primitives'
import { DataTable } from '@inventory/components/ui/data-table'
import { MoveBadge, StockMoveDialog, type MoveMode, ExportMenu } from '@inventory/components/inv/bits'
import { useInv } from '@inventory/store/inv'
import { useUI } from '@inventory/store/ui'
import { useL, useT } from '@inventory/i18n'
import { recycleBinApi } from '@/lib/sombill-api'
import { branches, branchName, totalStock, type Movement, type MoveType, type Product } from '@inventory/data/mock'
import { binOf, TODAY } from '@inventory/data/inv'
import { cn, fmtNum, fmtUSD } from '@inventory/lib/utils'

type Tab = 'stock' | 'moves' | 'damaged'

export default function StockPage() {
  const L = useL()
  const t = useT()
  const branch = useUI((s) => s.branch)
  const [sp, setSp] = useSearchParams()
  const { products, moves, move } = useInv()
  const [tab, setTab] = useState<Tab>((sp.get('tab') as Tab) ?? 'stock')
  const [dlg, setDlg] = useState<{ mode: MoveMode; p?: Product | null } | null>(null)
  const [typeF, setTypeF] = useState<'all' | MoveType>('all')
  const [locF, setLocF] = useState('all')

  useEffect(() => {
    const m = sp.get('move') as MoveMode | null
    if (m) { setDlg({ mode: m }); sp.delete('move'); setSp(sp, { replace: true }) }
  }, [sp, setSp])

  const value = products.reduce((a, p) => a + totalStock(p, branch) * p.cost, 0)
  const units = products.reduce((a, p) => a + totalStock(p, branch), 0)
  const today = moves.filter((m) => m.date === TODAY)
  const inToday = today.filter((m) => m.qty > 0).reduce((a, m) => a + m.qty, 0)
  const outToday = today.filter((m) => m.qty < 0).reduce((a, m) => a - m.qty, 0)
  const damaged = moves.filter((m) => m.type === 'damaged')
  const damagedValue = damaged.reduce((a, m) => a + Math.abs(m.qty) * (products.find((p) => p.name === m.product)?.cost ?? 20), 0)
  const filteredMoves = useMemo(() => moves.filter((m) => (typeF === 'all' || m.type === typeF) && (locF === 'all' || m.branch === locF)), [moves, typeF, locF])
  const towers = branches.map((b) => ({ label: b.name.split(' ')[0]!, value: products.reduce((a, p) => a + totalStock(p, b.id), 0), capacity: b.isWarehouse ? 8000 : 3000, hue: b.hue }))
  const byType = useMemo(() => (['purchase', 'sale', 'transfer_in', 'transfer_out', 'adjustment', 'damaged', 'return'] as MoveType[]).map((k) => ({ k, label: k.replace('_', ' '), in: moves.filter((m) => m.type === k && m.qty > 0).reduce((a, m) => a + m.qty, 0), out: moves.filter((m) => m.type === k && m.qty < 0).reduce((a, m) => a - m.qty, 0) })), [moves])

  const stockCols = useMemo<ColumnDef<Product, any>[]>(() => [
    { header: L('Alaab', 'Product'), accessorKey: 'name', cell: ({ row }) => <div className="flex items-center gap-2.5"><span className="text-xl">{row.original.emoji}</span><div><div className="font-semibold">{row.original.name}</div><div className="mono text-[10px] text-muted">{row.original.sku} · Bin {binOf(row.original)}</div></div></div> },
    ...branches.map((b): ColumnDef<Product, any> => ({ header: b.isWarehouse ? 'WH' : b.name.split(' ')[0], id: b.id, accessorFn: (p) => totalStock(p, b.id), cell: ({ getValue, row }) => { const v = getValue() as number; return <span className={cn('mono inline-grid h-7 min-w-10 place-items-center rounded-lg px-1 text-xs font-bold', v === 0 ? 'bg-danger/15 text-danger' : v < row.original.reorder ? 'bg-warning/15 text-warning' : 'bg-surface-3')}>{v}</span> } })),
    { header: L('Wadar', 'Total'), id: 'total', accessorFn: (p) => totalStock(p), cell: ({ getValue }) => <span className="mono font-bold">{getValue()}</span> },
    { header: L('Qiime', 'Value'), id: 'val', accessorFn: (p) => totalStock(p) * p.cost, cell: ({ getValue }) => <span className="mono">{fmtUSD(getValue())}</span> },
    { header: '', id: 'act', cell: ({ row }) => (
      <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
        <Button size="sm" variant="ghost" title="Stock in" onClick={() => setDlg({ mode: 'in', p: row.original })}><ArrowDownToLine className="text-success" /></Button>
        <Button size="sm" variant="ghost" title="Stock out" onClick={() => setDlg({ mode: 'out', p: row.original })}><ArrowUpFromLine className="text-accent" /></Button>
        <Button size="sm" variant="ghost" title="Adjust" onClick={() => setDlg({ mode: 'adjust', p: row.original })}><SlidersHorizontal /></Button>
        <Button size="sm" variant="ghost" title="Damage" onClick={() => setDlg({ mode: 'damaged', p: row.original })}><AlertOctagon className="text-danger" /></Button>
      </div>
    ) },
  ], [L])

  const moveCols = useMemo<ColumnDef<Movement, any>[]>(() => [
    { header: L('Waqti', 'Time'), accessorKey: 'date', cell: ({ row }) => <div className="mono text-xs">{row.original.date}<div className="text-muted">{row.original.time}</div></div> },
    { header: L('Nooc', 'Type'), accessorKey: 'type', cell: ({ getValue }) => <MoveBadge t={getValue()} /> },
    { header: L('Alaab', 'Product'), accessorKey: 'product', cell: ({ row }) => <div><div className="font-semibold">{row.original.product}</div><div className="text-[11px] text-muted">{row.original.variant}</div></div> },
    { header: L('Goob', 'Location'), accessorKey: 'branch', cell: ({ getValue }) => <span className="text-xs">{branchName(getValue())}</span> },
    { header: 'Qty', accessorKey: 'qty', cell: ({ getValue }) => { const v = getValue() as number; return <span className={cn('mono inline-flex items-center gap-1 font-bold', v > 0 ? 'text-success' : 'text-danger')}>{v > 0 ? <ArrowDownLeft className="size-3" /> : <ArrowUpRight className="size-3" />}{v > 0 ? `+${v}` : v}</span> } },
    { header: L('Haraaga', 'Balance'), accessorKey: 'balance', cell: ({ getValue }) => <span className="mono">{getValue()}</span> },
    { header: 'Ref', accessorKey: 'ref', cell: ({ getValue }) => <span className="mono text-xs text-accent">{getValue()}</span> },
    { header: L('Qofka', 'By'), accessorKey: 'by', cell: ({ getValue }) => <span className="text-xs">{getValue()}</span> },
    { header: L('Faallo', 'Note'), accessorKey: 'note', cell: ({ getValue }) => <span className="text-xs text-muted">{getValue() ?? '—'}</span> },
  ], [L])

  return (
    <div className="space-y-6">
      <PageHeader crumbs={[L('Bakhaarka', 'Inventory'), t('g.catalog'), t('nav.stock')]} title={t('nav.stock')} icon={<Boxes />}
        subtitle={L('Stock geli / bixi, hagaajinta tirinta, alaabta dhaawacantay iyo ledger-ka dhaqdhaqaaqa stock-ga.', 'Stock in / out, count adjustments, damaged stock and the stock movement ledger.')}
        actions={<>
          <Button onClick={() => setDlg({ mode: 'damaged' })}><AlertOctagon />{L('Dhaawac', 'Damage')}</Button>
          <Button onClick={() => setDlg({ mode: 'adjust' })}><SlidersHorizontal />{L('Hagaaji', 'Adjust')}</Button>
          <Button onClick={() => setDlg({ mode: 'out' })}><ArrowUpFromLine />{L('Stock bixi', 'Stock out')}</Button>
          <Button variant="primary" onClick={() => setDlg({ mode: 'in' })}><ArrowDownToLine />{L('Stock geli', 'Stock in')}</Button>
        </>} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard index={0} label={L('Qiimaha stock-ga', 'Stock value (cost)')} value={value} format={(n) => fmtUSD(n)} icon={<Warehouse />} foot={`${fmtNum(units)} ${L('xabbo', 'units')}`} />
        <KpiCard index={1} label={L('Soo galay maanta', 'Stock in today')} value={inToday} icon={<ArrowDownToLine />} tone="c-success" foot={`${today.filter((m) => m.qty > 0).length} ${L('dhaqdhaqaaq', 'movements')}`} />
        <KpiCard index={2} label={L('Ka baxay maanta', 'Stock out today')} value={outToday} icon={<ArrowUpFromLine />} tone="c-warning" foot={`${today.filter((m) => m.qty < 0).length} ${L('dhaqdhaqaaq', 'movements')}`} />
        <KpiCard index={3} label={L('Dhaawac (bishan)', 'Damaged (this month)')} value={damagedValue} format={(n) => fmtUSD(n)} icon={<ShieldAlert />} tone="c-danger" foot={`${damaged.length} ${L('diiwaan', 'records')} · Q-zone`} />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_1.3fr]">
        <Card>
          <CardHeader icon={<Warehouse />} title={L('Stock-ga goob kasta', 'Stock per location')} subtitle={L('Xabbo vs awoodda kaydinta', 'Units vs storage capacity')} />
          <StockTowers items={towers} height={230} />
        </Card>
        <Card>
          <CardHeader icon={<History />} title={L('Dhaqdhaqaaqa nooc kasta', 'Movement by type')} subtitle={L('Soo gal vs ka bax · xabbo', 'In vs out · units')} />
          <ResponsiveContainer width="100%" height={230}>
            <BarChart data={byType} margin={{ left: -15, right: 5 }}>
              <defs><linearGradient id="s-in" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#22D39A" /><stop offset="1" stopColor="#0F9D6B" /></linearGradient><linearGradient id="s-out" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FC8321" /><stop offset="1" stopColor="#BC0007" /></linearGradient></defs>
              <CartesianGrid vertical={false} stroke="var(--chart-grid)" /><XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)', fontSize: 10 }} /><YAxis tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)', fontSize: 10 }} /><Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(252,131,33,.06)' }} /><Legend iconType="circle" wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="in" name={L('Soo gal', 'In')} fill="url(#s-in)" radius={[5, 5, 0, 0]} maxBarSize={26} />
              <Bar dataKey="out" name={L('Ka bax', 'Out')} fill="url(#s-out)" radius={[5, 5, 0, 0]} maxBarSize={26} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <PillTabs id="stk" value={tab} onChange={setTab} items={[
          { value: 'stock', label: L('Stock-ga goobaha', 'Stock by location'), icon: <Warehouse /> },
          { value: 'moves', label: L('Ledger-ka dhaqdhaqaaqa', 'Movement ledger'), icon: <History />, count: moves.length },
          { value: 'damaged', label: L('Dhaawac & karantiil', 'Damaged & quarantine'), icon: <ShieldAlert />, count: damaged.length },
        ]} />
        {tab === 'moves' && (
          <div className="ml-auto flex flex-wrap items-center gap-2">
            <Filter className="size-4 text-muted" />
            <Select className="w-40" value={typeF} onChange={(e) => setTypeF(e.target.value as 'all' | MoveType)}><option value="all">{L('Noocyada oo dhan', 'All types')}</option>{['purchase', 'sale', 'transfer_in', 'transfer_out', 'adjustment', 'damaged', 'return'].map((k) => <option key={k} value={k}>{k.replace('_', ' ')}</option>)}</Select>
            <Select className="w-44" value={locF} onChange={(e) => setLocF(e.target.value)}><option value="all">{L('Goobaha oo dhan', 'All locations')}</option>{branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</Select>
            <ExportMenu size="sm" filename="stock-movement-ledger" table={() => ({ title: 'Stock movement ledger', subtitle: 'Hodan Fashion & Footwear', columns: ['Date', 'Time', 'Type', 'Product', 'Variant', 'Location', 'Qty', 'Balance', 'Ref', 'By'], rows: filteredMoves.map((m) => [m.date, m.time, m.type, m.product, m.variant, branchName(m.branch), m.qty, m.balance, m.ref, m.by]) })} />
          </div>
        )}
      </div>

      <motion.div key={tab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        {tab === 'stock' && <DataTable data={products} columns={stockCols} exportName="stock-by-location" pageSize={12} />}
        {tab === 'moves' && <DataTable data={filteredMoves} columns={moveCols} exportName="stock-movements" pageSize={14} dense />}
        {tab === 'damaged' && (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {damaged.map((m, i) => {
              const p = products.find((x) => x.name === m.product)
              return (
                <motion.div key={m.id} initial={{ opacity: 0, rotateX: -30 }} animate={{ opacity: 1, rotateX: 0 }} transition={{ delay: i * 0.05 }} style={{ transformPerspective: 800 }} className="slab flex flex-col gap-3 p-4">
                  <div className="flex items-center gap-3">
                    <div className="relative grid size-12 place-items-center rounded-2xl bg-danger/10 text-2xl">{p?.emoji ?? '📦'}<span className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-danger text-[10px] text-white">!</span></div>
                    <div className="min-w-0 flex-1"><div className="truncate font-semibold">{m.product}</div><div className="text-[11px] text-muted">{m.variant} · {branchName(m.branch)}</div></div>
                    <span className="mono text-lg font-bold text-danger">{m.qty}</span>
                  </div>
                  <div className="rounded-xl bg-surface-3 p-2.5 text-xs text-muted">{m.note ?? L('Dhaawac lagu arkay bakhaarka', 'Damage found in storage')} · <span className="mono">{m.ref}</span></div>
                  <div className="flex items-center justify-between text-xs"><Badge tone="danger">{L('Karantiil Q-1', 'Quarantine Q-1')}</Badge><span className="mono font-bold">{fmtUSD(Math.abs(m.qty) * (p?.cost ?? 20), 2)}</span></div>
                  <div className="mt-auto grid grid-cols-3 gap-2">
                    <Button size="sm" onClick={() => { const msg = encodeURIComponent(`SomBill ERP RMA Return Request — Damaged stock return to supplier.`); window.open(`https://wa.me/252638486667?text=${msg}`, '_blank', 'noopener,noreferrer'); toast.success(L('RMA WhatsApp waa la furay', 'Supplier RMA opened in WhatsApp')) }}><RotateCcw />RMA</Button>
                    <Button size="sm" onClick={() => { if (p) move({ productId: p.id, sku: p.variants[0]!.sku, branch: m.branch, type: 'adjustment', qty: Math.abs(m.qty), ref: m.ref, note: 'Repaired — back to sellable' }); toast.success(L('Waa la dayactiray — dib ayaa loo iibin karaa', 'Repaired — back to sellable stock')) }}><CheckCircle2 />{L('Hagaag', 'Repaired')}</Button>
                    <Button size="sm" variant="danger" onClick={async () => { await recycleBinApi.archive({ entityType: 'product', entityId: `writeoff-${Date.now()}`, label: 'Damaged Stock Write-Off', subtitle: 'GL Shrinkage Journal', module: 'Stock' }).catch(() => {}); toast.success(L('Waa la tuuray (Recycle Bin) · journal ayaa loo diray xisaabiyaha', 'Written off to Recycle Bin · journal queued')) }}><Trash2 /></Button>
                  </div>
                </motion.div>
              )
            })}
          </div>
        )}
      </motion.div>

      <StockMoveDialog open={!!dlg} onOpenChange={(v) => !v && setDlg(null)} mode={dlg?.mode ?? 'in'} product={dlg?.p ?? null} />
    </div>
  )
}
