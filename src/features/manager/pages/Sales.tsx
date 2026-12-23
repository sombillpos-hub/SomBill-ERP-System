import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import type { ColumnDef } from '@tanstack/react-table'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Receipt, ShoppingBag, Store, Truck, RotateCcw, Repeat, Printer, MessageCircle, Check, X, TrendingUp, Banknote } from 'lucide-react'
import { Card, CardHeader, ChartTooltip, KpiCard, PageHeader } from '@manager/components/three'
import { Barcode } from '@manager/components/three/extra'
import { Badge, Button, PillTabs, Select, StatusBadge } from '@manager/components/ui/primitives'
import { DataTable } from '@manager/components/ui/data-table'
import { SideSheet } from '@manager/components/ui/overlays'
import { useL, useT } from '@manager/i18n'
import { exportLuxuryPDF } from '@/lib/export-engine'
import { useUI } from '@manager/store/ui'
import { BUSINESS, branchName, daily, payMeta, sales as seed, shopBranches, type Sale } from '@manager/data/mock'
import { fmtUSD } from '@manager/lib/utils'

export function ReceiptPaper({ s }: { s: Sale }) {
  return (
    <div className="receipt-paper mx-auto w-full max-w-[320px] p-5 pb-8 font-mono text-[11px] shadow-[0_30px_60px_-20px_rgba(0,0,0,.7)]">
      <div className="text-center"><div className="text-sm font-black tracking-wider">HODAN FASHION & FOOTWEAR</div><div>{branchName(s.branch)} · {BUSINESS.phone}</div><div className="my-2 border-t border-dashed border-black/40" /></div>
      <div className="flex justify-between"><span>{s.id}</span><span>{s.date} {s.time}</span></div>
      <div className="flex justify-between"><span>Cashier: {s.cashier.split(' ')[0]}</span><span>{s.type.toUpperCase()}</span></div>
      <div>Customer: {s.customer}</div>
      <div className="my-2 border-t border-dashed border-black/40" />
      {s.lines.map((l, i) => (
        <div key={i} className="mb-1"><div className="font-bold">{l.product}</div><div className="flex justify-between"><span>{l.variant} · {l.qty} × {l.price.toFixed(2)}</span><span>{(l.qty * l.price).toFixed(2)}</span></div></div>
      ))}
      <div className="my-2 border-t border-dashed border-black/40" />
      <div className="flex justify-between text-sm font-black"><span>TOTAL USD</span><span>{s.total.toFixed(2)}</span></div>
      <div className="flex justify-between"><span>≈ SOS</span><span>{(s.total * BUSINESS.rate).toLocaleString()}</span></div>
      <div className="flex justify-between"><span>Paid · {payMeta[s.method].label}</span><span>{s.paid.toFixed(2)}</span></div>
      {s.paid < s.total && <div className="flex justify-between font-bold"><span>BALANCE</span><span>{(s.total - s.paid).toFixed(2)}</span></div>}
      <div className="mt-3"><Barcode value={s.id} height={34} /></div>
      <div className="mt-2 text-center">Mahadsanid! · Powered by SomBill</div>
    </div>
  )
}

export default function SalesPage() {
  const L = useL()
  const t = useT()
  const gBranch = useUI((s) => s.branch)
  const [data, setData] = useState(seed)
  const [type, setType] = useState<'all' | 'retail' | 'wholesale' | 'returns'>('all')
  const [branch, setBranch] = useState('all')
  const [open, setOpen] = useState<Sale | null>(null)
  const b = gBranch !== 'all' ? gBranch : branch
  const list = data.filter((s) => (b === 'all' || s.branch === b) && (type === 'all' || (type === 'returns' ? ['returned', 'return_pending', 'exchanged'].includes(s.status) : s.type === type)))
  const total = list.reduce((a, s) => a + s.total, 0)

  const cols = useMemo<ColumnDef<Sale, any>[]>(() => [
    { header: L('Rasiid', 'Invoice'), accessorKey: 'id', cell: ({ row }) => <div><div className="mono font-bold">{row.original.id}</div><div className="mono text-[10px] text-muted">{row.original.date} · {row.original.time}</div></div> },
    { header: L('Macmiil', 'Customer'), accessorKey: 'customer', cell: ({ row }) => <div><div className="font-semibold">{row.original.customer}</div><Badge tone={row.original.type === 'wholesale' ? 'violet' : 'neutral'}>{row.original.type === 'wholesale' ? L('Jumlo', 'Wholesale') : 'Retail'}</Badge></div> },
    { header: L('Laan', 'Branch'), accessorKey: 'branch', cell: ({ getValue }) => <span className="text-xs">{branchName(getValue())}</span> },
    { header: L('Khasnaji', 'Cashier'), accessorKey: 'cashier', cell: ({ getValue }) => <span className="text-xs">{getValue()}</span> },
    { header: L('Xabbo', 'Items'), accessorKey: 'items', cell: ({ getValue }) => <span className="mono">{getValue()}</span> },
    { header: L('Hab', 'Payment'), accessorKey: 'method', cell: ({ row }) => <span className="flex items-center gap-1.5 text-xs"><span className="size-2 rounded-full" style={{ background: payMeta[row.original.method].color }} />{payMeta[row.original.method].label}{row.original.split && <Badge tone="info">split</Badge>}</span> },
    { header: L('Wadar', 'Total'), accessorKey: 'total', cell: ({ row }) => <div className="text-right"><div className="mono font-bold">{fmtUSD(row.original.total)}</div>{row.original.paid < row.original.total && <div className="mono text-[10px] text-danger">-{fmtUSD(row.original.total - row.original.paid)}</div>}</div> },
    { header: L('Faa\'iido', 'Profit'), accessorKey: 'profit', cell: ({ getValue }) => <span className="mono text-success">{fmtUSD(getValue())}</span> },
    { header: t('c.status'), accessorKey: 'status', cell: ({ getValue }) => <StatusBadge status={getValue()} /> },
  ], [L, t])

  const decide = (s: Sale, ok: boolean) => {
    const u = { ...s, status: ok ? 'returned' as const : 'completed' as const }
    setData((d) => d.map((x) => (x.id === s.id ? u : x))); setOpen(u)
    toast[ok ? 'success' : 'error'](ok ? L('Celinta waa la ansixiyay · stock waa la soo celiyay', 'Return approved · stock restored') : L('Celinta waa la diiday', 'Return rejected'))
  }

  return (
    <div className="space-y-6">
      <PageHeader crumbs={['Manager', t('g.sales'), t('nav.sales')]} title={t('nav.sales')} icon={<Receipt />}
        subtitle={L('Dhammaan iibka Retail & Jumlada, ansixinta celinta, beddelka cabbirka iyo rasiidhada.', 'All retail & wholesale sales, return approvals, size exchanges and receipts.')}
        actions={gBranch === 'all' && <Select className="w-48" value={branch} onChange={(e) => setBranch(e.target.value)}><option value="all">{t('top.allBranches')}</option>{shopBranches.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</Select>} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard index={0} label={L('Iibka (la shaandheeyay)', 'Sales (filtered)')} value={total} format={(n) => fmtUSD(n)} icon={<Banknote />} delta={8.2} />
        <KpiCard index={1} label="Retail" value={list.filter((s) => s.type === 'retail').reduce((a, s) => a + s.total, 0)} format={(n) => fmtUSD(n)} tone="c-info" icon={<ShoppingBag />} />
        <KpiCard index={2} label={L('Jumlo', 'Wholesale')} value={list.filter((s) => s.type === 'wholesale').reduce((a, s) => a + s.total, 0)} format={(n) => fmtUSD(n)} tone="c-violet" icon={<Truck />} />
        <KpiCard index={3} label={L('Celin sugaysa', 'Returns pending')} value={data.filter((s) => s.status === 'return_pending').length} tone="c-danger" icon={<RotateCcw />} />
      </div>

      <div className="grid gap-5 xl:grid-cols-[2fr_1fr]">
        <Card>
          <CardHeader icon={<TrendingUp />} title={L('Iibka maalinlaha ah', 'Daily sales')} subtitle={L('30 maalmood · cash vs mobile', '30 days · cash vs mobile')} />
          <div className="h-[220px]"><ResponsiveContainer><BarChart data={daily} margin={{ left: -15 }}><CartesianGrid vertical={false} /><XAxis dataKey="d" tickLine={false} axisLine={false} interval={3} /><YAxis tickLine={false} axisLine={false} /><Tooltip content={<ChartTooltip money />} /><Bar dataKey="cash" stackId="a" name="Cash" fill="#22D39A" /><Bar dataKey="mobile" stackId="a" name="Mobile" fill="#E94312" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div>
        </Card>
        <Card>
          <CardHeader icon={<Store />} title={L('Iibka laamaha', 'Sales by branch')} />
          <div className="space-y-3">
            {shopBranches.map((x, i) => { const v = data.filter((s) => s.branch === x.id).reduce((a, s) => a + s.total, 0); const max = Math.max(...shopBranches.map((y) => data.filter((s) => s.branch === y.id).reduce((a, s) => a + s.total, 0))); return (
              <div key={x.id}><div className="mb-1 flex justify-between text-xs"><span className="font-semibold">{x.name}</span><span className="mono">{fmtUSD(v)}</span></div>
                <div className="h-3 overflow-hidden rounded-full bg-surface-3"><motion.div initial={{ width: 0 }} animate={{ width: `${(v / max) * 100}%` }} transition={{ delay: i * 0.1, duration: 1 }} className="h-full rounded-full bg-brand-gradient shadow-[inset_0_1px_0_rgba(255,255,255,.4)]" /></div></div>
            ) })}
          </div>
        </Card>
      </div>

      <PillTabs id="sty" value={type} onChange={setType} items={[{ value: 'all', label: t('c.all'), count: data.length }, { value: 'retail', label: 'Retail', icon: <ShoppingBag /> }, { value: 'wholesale', label: L('Jumlo', 'Wholesale'), icon: <Truck /> }, { value: 'returns', label: L('Celin & beddel', 'Returns & exchanges'), icon: <RotateCcw />, count: data.filter((s) => ['returned', 'return_pending', 'exchanged'].includes(s.status)).length }]} />
      <DataTable data={list} columns={cols} onRowClick={setOpen} exportName="sales" />

      <SideSheet open={!!open} onOpenChange={(v) => !v && setOpen(null)} width={560} title={open?.id ?? ''} subtitle={open ? `${open.customer} · ${branchName(open.branch)}` : ''}
        footer={open && <><Button onClick={() => { void exportLuxuryPDF({ title: `Invoice ${open.id}`, subtitle: `${open.customer} · ${open.date} · ${open.branch}`, columns: ['Metric', 'Value'], rows: [['Invoice #', open.id], ['Customer', open.customer], ['Items', open.items], ['Payment', open.method], ['Status', open.status]], totals: ['Total', open.total] }, open.id); toast.success(L('Rasiidka PDF waa la soo dejiyay', 'Receipt PDF downloaded')) }}><Printer />{L('Daabac / PDF', 'Print / PDF')}</Button><Button onClick={() => { const msg = encodeURIComponent(`SomBill ERP Receipt ${open.id}\nCustomer: ${open.customer}\nTotal: ${fmtUSD(open.total)}\nPayment: ${open.method}\nDate: ${open.date}`); window.open(`https://wa.me/252638486667?text=${msg}`, '_blank', 'noopener,noreferrer'); toast.success(L('Rasiidka WhatsApp waa la furay', 'Receipt opened in WhatsApp')) }}><MessageCircle />WhatsApp</Button></>}>
        {open && (
          <div className="space-y-5">
            <div className="flex flex-wrap gap-2"><StatusBadge status={open.status} /><Badge>{open.cashier}</Badge>{open.split && <Badge tone="info">Split: {payMeta[open.method].label} + {payMeta[open.split].label}</Badge>}</div>
            {open.status === 'return_pending' && (
              <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="slab beam p-4">
                <div className="flex items-center gap-3"><div className="cube c-danger size-10"><RotateCcw className="size-5" /></div><div className="flex-1"><div className="font-semibold">{L('Codsi celin ayaa sugaya', 'Return request pending')}</div><div className="text-xs text-muted">{L('Khasnajiga ayaa codsaday · alaabta waa la hubiyay', 'Requested by cashier · item inspected')}</div></div></div>
                <div className="mt-3 grid grid-cols-3 gap-2"><Button variant="danger" size="sm" onClick={() => decide(open, false)}><X />{L('Diid', 'Reject')}</Button><Button size="sm" onClick={() => { const u = { ...open, status: 'exchanged' as const }; setData((d) => d.map((x) => (x.id === open.id ? u : x))); setOpen(u); toast.success(L('Beddelka cabbirka waa la sameeyay (1-click)', '1-click size exchange done')) }}><Repeat />{L('Beddel', 'Exchange')}</Button><Button variant="primary" size="sm" onClick={() => decide(open, true)}><Check />{L('Ansixi', 'Approve')}</Button></div>
              </motion.div>
            )}
            <div style={{ perspective: 900 }}><motion.div initial={{ rotateX: -60, y: -40, opacity: 0 }} animate={{ rotateX: 0, y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 80, damping: 14 }} style={{ transformOrigin: 'top' }}><ReceiptPaper s={open} /></motion.div></div>
          </div>
        )}
      </SideSheet>
    </div>
  )
}
