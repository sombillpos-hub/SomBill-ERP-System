import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import type { ColumnDef } from '@tanstack/react-table'
import { motion } from 'framer-motion'
import { History, Printer, MessageCircle, Undo2, Receipt as ReceiptIcon, ShoppingBag, DollarSign, Percent, CalendarDays } from 'lucide-react'
import { KpiCard, PageHeader, Card, CardHeader } from '@cashier/components/three'
import { DataTable } from '@cashier/components/ui/data-table'
import { SideSheet } from '@cashier/components/ui/overlays'
import { Badge, Button, PillTabs, Select, StatusBadge } from '@cashier/components/ui/primitives'
import { Receipt, useReceiptPrinter, WhatsAppDialog } from '@cashier/components/pos/Receipt'
import { usePos } from '@cashier/store/pos'
import { dayStr, TODAY, type MySale } from '@cashier/data/cashier'
import { payMeta, branchName, type PayMethod } from '@cashier/data/mock'
import { useL, useT } from '@cashier/i18n'
import { cn, fmtUSD } from '@cashier/lib/utils'

export default function SalesHistoryPage() {
  const L = useL()
  const t = useT()
  const nav = useNavigate()
  const sales = usePos((s) => s.sales)
  const { print, node } = useReceiptPrinter()
  const [range, setRange] = useState<'today' | '7d' | '30d'>('7d')
  const [method, setMethod] = useState<'all' | PayMethod>('all')
  const [status, setStatus] = useState('all')
  const [sel, setSel] = useState<MySale | null>(null)
  const [wa, setWa] = useState(false)
  const from = range === 'today' ? TODAY : range === '7d' ? dayStr(6) : dayStr(29)
  const list = sales.filter((s) => s.date >= from && (method === 'all' || s.tenders.some((x) => x.method === method)) && (status === 'all' || s.status === status))
  const total = list.reduce((a, s) => a + s.total, 0)
  const items = list.reduce((a, s) => a + s.lines.reduce((x, l) => x + l.qty, 0), 0)
  const disc = list.reduce((a, s) => a + s.discount, 0)
  const days = useMemo(() => Array.from({ length: 21 }).map((_, i) => { const d = dayStr(20 - i); const ss = sales.filter((s) => s.date === d); return { d, v: ss.reduce((a, s) => a + s.total, 0), n: ss.length } }), [sales])
  const max = Math.max(...days.map((d) => d.v), 1)

  const cols = useMemo<ColumnDef<MySale, any>[]>(() => [
    { header: L('Rasiid', 'Receipt'), accessorKey: 'id', cell: ({ row }) => <div><div className="mono font-bold">{row.original.id}</div><div className="mono text-[10px] text-muted">{row.original.date} · {row.original.time}</div></div> },
    { header: L('Alaab', 'Items'), id: 'items', accessorFn: (s) => s.lines.map((l) => l.name).join(' '), cell: ({ row }) => <div className="flex items-center gap-2"><div className="flex -space-x-1.5">{row.original.lines.slice(0, 3).map((l, i) => <span key={i} className="grid size-7 place-items-center rounded-lg border border-line bg-surface-3 text-sm">{l.emoji}</span>)}</div><span className="max-w-44 truncate text-xs text-muted">{row.original.lines[0]!.name}{row.original.lines.length > 1 ? ` +${row.original.lines.length - 1}` : ''}</span></div> },
    { header: L('Macmiil', 'Customer'), accessorKey: 'customer', cell: ({ getValue }) => <span className="text-sm">{getValue() === 'Walk-in' ? <span className="text-muted">{L('Socod', 'Walk-in')}</span> : getValue()}</span> },
    { header: L('Hab', 'Payment'), id: 'pay', accessorFn: (s) => s.tenders.map((x) => x.method).join(','), cell: ({ row }) => <div className="flex flex-wrap gap-1">{row.original.tenders.map((x, i) => <span key={i} className="rounded-md px-1.5 py-0.5 text-[10px] font-bold" style={{ background: `${payMeta[x.method].color}22`, color: payMeta[x.method].color }}>{payMeta[x.method].label}</span>)}</div> },
    { header: L('Xaalad', 'Status'), accessorKey: 'status', cell: ({ getValue }) => <StatusBadge status={getValue()} /> },
    { header: L('Wadar', 'Total'), accessorKey: 'total', cell: ({ row }) => <div className="text-right"><div className="mono font-bold">{fmtUSD(row.original.total, 2)}</div>{row.original.discount > 0 && <div className="mono text-[10px] text-success">−{fmtUSD(row.original.discount, 2)}</div>}</div> },
  ], [L])

  return (
    <div className="space-y-5">
      {node}
      <PageHeader crumbs={['Cashier', t('g.sales'), t('nav.history')]} title={t('nav.history')} subtitle={L('Kaliya iibkaagii — rasiid kasta, dib u daabac, WhatsApp ama codso celin.', 'Only your own sales — reprint, WhatsApp or request a return on any receipt.')} icon={<History />}
        actions={<PillTabs id="rg" value={range} onChange={setRange} items={[{ value: 'today', label: L('Maanta', 'Today') }, { value: '7d', label: L('7 maalmood', '7 days') }, { value: '30d', label: L('30 maalmood', '30 days') }]} />} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard index={0} label={L('Iibka', 'Sales')} value={total} format={(n) => fmtUSD(n)} icon={<DollarSign />} />
        <KpiCard index={1} label={L('Rasiidyo', 'Receipts')} value={list.length} icon={<ReceiptIcon />} tone="c-info" />
        <KpiCard index={2} label={L('Xabbo la iibiyay', 'Items sold')} value={items} icon={<ShoppingBag />} tone="c-violet" />
        <KpiCard index={3} label={L('Dhimis la bixiyay', 'Discounts given')} value={disc} format={(n) => fmtUSD(n)} icon={<Percent />} tone="c-warning" />
      </div>
      <Card>
        <CardHeader title={L('21-kii maalmood ee la soo dhaafay', 'Last 21 days')} subtitle={L('Jimcaha waa fasax', 'Fridays off')} icon={<CalendarDays />} />
        <div className="flex h-36 items-end gap-1.5" style={{ perspective: 600 }}>
          {days.map((d, i) => (
            <div key={d.d} className="group relative flex flex-1 flex-col items-center gap-1">
              <motion.div initial={{ height: 0 }} animate={{ height: `${(d.v / max) * 100}px` }} transition={{ delay: i * 0.025, type: 'spring', stiffness: 80 }}
                className={cn('w-full rounded-t-md', d.d === TODAY ? 'bg-brand-gradient' : 'bg-gradient-to-t from-[#5a0003] to-[#E94312]')} style={{ boxShadow: 'inset 1px 1px 0 rgba(255,255,255,.25), 4px 0 0 rgba(0,0,0,.25)', opacity: d.v ? 1 : 0.2, minHeight: 3 }} />
              <span className="mono text-[9px] text-muted">{d.d.slice(8)}</span>
              <span className="mono pointer-events-none absolute -top-6 hidden rounded bg-surface-2 px-1.5 text-[10px] font-bold group-hover:block">{fmtUSD(d.v)} · {d.n}</span>
            </div>
          ))}
        </div>
      </Card>
      <DataTable data={list} columns={cols} onRowClick={setSel} exportName="my-sales" searchPlaceholder={L('Raadi rasiid, alaab, macmiil…', 'Search receipt, item, customer…')}
        toolbar={<><Select className="w-40" value={method} onChange={(e) => setMethod(e.target.value as 'all')}><option value="all">{L('Hab kasta', 'Any method')}</option>{(['cash', 'evc', 'zaad', 'edahab', 'sahal', 'credit'] as PayMethod[]).map((m) => <option key={m} value={m}>{payMeta[m].label}</option>)}</Select>
          <Select className="w-40" value={status} onChange={(e) => setStatus(e.target.value)}><option value="all">{L('Xaalad kasta', 'Any status')}</option>{['completed', 'partial', 'return_pending', 'returned', 'exchanged'].map((s) => <option key={s} value={s}>{s}</option>)}</Select></>} />

      <SideSheet open={!!sel} onOpenChange={(v) => !v && setSel(null)} title={sel?.id} subtitle={sel && `${sel.date} · ${sel.time} · ${branchName(sel.branch)} · ${sel.shiftId}`} width={480}
        footer={sel && <><Button onClick={() => setWa(true)}><MessageCircle />WhatsApp</Button><Button onClick={() => print(sel, true)}><Printer />{L('Dib u daabac', 'Reprint')}</Button><Button variant="primary" disabled={sel.status !== 'completed' && sel.status !== 'partial'} onClick={() => nav(`/cashier/returns?new=1&invoice=${sel.id}`)}><Undo2 />{L('Celin / Beddel', 'Return / Exchange')}</Button></>}>
        {sel && <div className="space-y-4"><div className="flex flex-wrap gap-2"><StatusBadge status={sel.status} /><Badge tone="neutral">{L('La daabacay', 'Printed')} {sel.prints}×</Badge>{sel.wa !== 'none' && <Badge tone="success">WhatsApp · {sel.wa}</Badge>}</div><Receipt sale={sel} /></div>}
      </SideSheet>
      <WhatsAppDialog sale={sel} open={wa} onOpenChange={setWa} />
    </div>
  )
}
