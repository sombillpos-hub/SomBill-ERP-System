import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import type { ColumnDef } from '@tanstack/react-table'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { History, Banknote, Coins, Boxes, Receipt, TrendingUp, Package } from 'lucide-react'
import { PageHeader, KpiCard, Card, CardHeader, ChartTooltip, IsoBars } from '@sales/components/three'
import { Donut3D } from '@sales/components/three/extra'
import { DataTable } from '@sales/components/ui/data-table'
import { Avatar, Button, Meter, PillTabs, StatusBadge } from '@sales/components/ui/primitives'
import { DocDialog } from '@sales/components/sales/DocDialog'
import { orderDoc } from '@sales/components/sales/toDoc'
import type { DocData } from '@sales/components/sales/Proforma'
import { useSales } from '@sales/store/sales'
import { dayStr, myMonthly, type WOrder } from '@sales/data/sales'
import { payMeta, type PayMethod } from '@sales/data/mock'
import { useL, useT } from '@sales/i18n'
import { fmtUSD } from '@sales/lib/utils'
import { UniversalExportMenu } from '@/components/shared/ExportMenu'

export default function HistoryPage() {
  const L = useL()
  const t = useT()
  const nav = useNavigate()
  const { orders, customers } = useSales()
  const [range, setRange] = useState<'7' | '30' | '90' | 'all'>('30')
  const [doc, setDoc] = useState<DocData | null>(null)
  const done = orders.filter((o) => !['draft', 'cancelled'].includes(o.status))
  const list = range === 'all' ? done : done.filter((o) => o.date >= dayStr(Number(range)))
  const total = list.reduce((a, o) => a + o.total, 0)
  const paid = list.reduce((a, o) => a + o.paid, 0)
  const comm = list.reduce((a, o) => a + o.commission, 0)
  const ctn = list.reduce((a, o) => a + o.lines.reduce((x, l) => x + Math.floor(l.qty / l.cartonQty), 0), 0)

  const daily = useMemo(() => {
    const m = new Map<string, number>()
    list.forEach((o) => m.set(o.date, (m.get(o.date) ?? 0) + o.total))
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([d, v]) => ({ d: d.slice(5), v: Math.round(v) }))
  }, [list])
  const mix = useMemo(() => {
    const m: Partial<Record<PayMethod, number>> = {}
    list.forEach((o) => { m[o.method] = (m[o.method] ?? 0) + o.total })
    return (Object.entries(m) as [PayMethod, number][]).map(([k, v]) => ({ label: payMeta[k].label, value: Math.round(v), color: payMeta[k].color }))
  }, [list])
  const topProducts = useMemo(() => {
    const m = new Map<string, { name: string; emoji: string; qty: number; amt: number }>()
    list.forEach((o) => o.lines.forEach((l) => { const x = m.get(l.name) ?? { name: l.name, emoji: l.emoji, qty: 0, amt: 0 }; x.qty += l.qty; x.amt += l.qty * l.unit; m.set(l.name, x) }))
    return [...m.values()].sort((a, b) => b.amt - a.amt).slice(0, 7)
  }, [list])

  const cols = useMemo<ColumnDef<WOrder, any>[]>(() => [
    { accessorKey: 'date', header: t('c.date'), cell: ({ getValue }) => <span className="mono text-xs">{getValue()}</span> },
    { accessorKey: 'id', header: L('Dalab', 'Order'), cell: ({ getValue }) => <span className="mono font-semibold">{getValue()}</span> },
    { accessorKey: 'customer', header: L('Macmiil', 'Customer'), cell: ({ row }) => <div className="flex items-center gap-2"><Avatar name={row.original.customer} hue={customers.find((c) => c.id === row.original.customerId)?.hue ?? 10} size={26} /><span className="truncate">{row.original.customer}</span></div> },
    { id: 'items', header: L('Kartoon', 'Ctn'), accessorFn: (r) => r.lines.reduce((a, l) => a + Math.floor(l.qty / l.cartonQty), 0), cell: ({ getValue }) => <span className="mono">{getValue()}</span> },
    { accessorKey: 'total', header: L('Wadar', 'Total'), cell: ({ getValue }) => <span className="mono font-bold">{fmtUSD(getValue(), 2)}</span> },
    { accessorKey: 'paid', header: L('La bixiyay', 'Paid'), cell: ({ row }) => <div className="w-24"><span className="mono text-xs">{fmtUSD(row.original.paid)}</span><Meter value={row.original.paid} max={row.original.total} height={4} tone={row.original.payStatus === 'paid' ? 'success' : 'warning'} /></div> },
    { accessorKey: 'method', header: L('Hab', 'Method'), cell: ({ getValue }) => <span className="text-xs" style={{ color: payMeta[getValue() as PayMethod].color }}>● {payMeta[getValue() as PayMethod].label}</span> },
    { accessorKey: 'status', header: t('c.status'), cell: ({ getValue }) => <StatusBadge status={getValue()} /> },
    { accessorKey: 'commission', header: L('Komishan', 'Comm.'), cell: ({ getValue }) => <span className="mono text-success">+{fmtUSD(getValue(), 2)}</span> },
  ], [L, t, customers])

  return (
    <div className="space-y-6">
      <PageHeader crumbs={['Sales', t('g.selling'), t('nav.history')]} title={t('nav.history')} icon={<History />}
        subtitle={L('Kaliya iibkaaga — dalabyada, lacagaha la ururiyay iyo komishanka mid kasta.', 'Only your sales — orders, collections and the commission on each.')}
        actions={<><PillTabs id="hr" size="sm" value={range} onChange={setRange} items={[{ value: '7', label: '7D' }, { value: '30', label: '30D' }, { value: '90', label: '90D' }, { value: 'all', label: t('c.all') }]} /><UniversalExportMenu filename="my-sales-history" title="Sales Rep Order History" getRows={() => list.map((o) => ({ id: o.id, date: o.date, customer: o.customer, total: o.total, paid: o.paid, method: o.method, status: o.status, commission: o.commission }))} /></>} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard index={0} label={L('Iibka guud', 'Total sales')} value={total} format={(n) => fmtUSD(n)} icon={<Banknote />} delta={9.4} />
        <KpiCard index={1} label={L('La ururiyay', 'Collected')} value={paid} format={(n) => fmtUSD(n)} icon={<Receipt />} tone="c-success" foot={<Meter value={paid} max={total} tone="success" />} />
        <KpiCard index={2} label={L('Komishan', 'Commission')} value={comm} format={(n) => fmtUSD(n, 2)} icon={<Coins />} tone="c-violet" />
        <KpiCard index={3} label={L('Kartoonno la iibiyay', 'Cartons sold')} value={ctn} icon={<Boxes />} tone="c-info" foot={`${list.length} ${L('dalab', 'orders')}`} />
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title={L('Iibka maalinlaha', 'Daily sales')} icon={<TrendingUp />} />
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={daily} margin={{ left: -10, right: 8, top: 10 }}>
                <defs><linearGradient id="hg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#FC8321" stopOpacity={0.55} /><stop offset="100%" stopColor="#BC0007" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid vertical={false} /><XAxis dataKey="d" axisLine={false} tickLine={false} /><YAxis axisLine={false} tickLine={false} tickFormatter={(v) => `${v / 1000}k`} />
                <Tooltip content={<ChartTooltip money />} />
                <Area dataKey="v" name={L('Iib', 'Sales')} stroke="#FC8321" strokeWidth={2.5} fill="url(#hg)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card>
          <CardHeader title={L('Hababka bixinta', 'Payment methods')} icon={<Banknote />} />
          <Donut3D data={mix} size={230} center={<span className="mono text-lg font-black">{fmtUSD(total / 1000, 0)}k</span>} sub={L('wadar', 'total')} />
          <div className="mt-3 grid grid-cols-2 gap-1.5">{mix.map((x) => <div key={x.label} className="flex items-center gap-1.5 text-[11px]"><span className="size-2 rounded-full" style={{ background: x.color }} /><span className="flex-1 truncate text-muted">{x.label}</span><span className="mono">{fmtUSD(x.value)}</span></div>)}</div>
        </Card>
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title={L('Dalabyada bishii · 2026', 'Orders per month · 2026')} icon={<Boxes />} />
          <IsoBars data={myMonthly.map((x) => ({ m: x.m, v: x.orders }))} labelKey="m" valueKey="v" height={250} />
        </Card>
        <Card>
          <CardHeader title={L('Alaabta aan ugu iibiyay', 'My top products')} icon={<Package />} />
          <div className="space-y-2.5">
            {topProducts.map((p) => (
              <div key={p.name} className="flex items-center gap-3">
                <span className="text-xl">{p.emoji}</span>
                <div className="min-w-0 flex-1"><div className="truncate text-sm font-medium">{p.name}</div><Meter value={p.amt} max={topProducts[0]?.amt ?? 1} height={5} /></div>
                <div className="text-right"><div className="mono text-sm font-bold">{fmtUSD(p.amt)}</div><div className="mono text-[10px] text-muted">{p.qty} u</div></div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <DataTable data={list} columns={cols} onRowClick={(o) => setDoc(orderDoc(o, customers))} exportName="my-sales-history" />
      <DocDialog doc={doc} open={!!doc} onOpenChange={(v) => !v && setDoc(null)} extra={doc && <Button variant="ghost" onClick={() => { const id = doc.id; setDoc(null); nav(`/sales/wholesale?id=${id}`) }}>{L('Fur dalabka', 'Open order')}</Button>} />
    </div>
  )
}
