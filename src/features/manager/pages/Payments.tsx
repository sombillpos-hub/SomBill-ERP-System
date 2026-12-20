import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import type { ColumnDef } from '@tanstack/react-table'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Wallet, ArrowDownLeft, ArrowUpRight, Split, Plus, Smartphone, Clock, Trash2 } from 'lucide-react'
import { Card, CardHeader, ChartTooltip, KpiCard, PageHeader, Tilt3D } from '@manager/components/three'
import { Badge, Button, Field, Input, PillTabs, Select, StatusBadge } from '@manager/components/ui/primitives'
import { DataTable } from '@manager/components/ui/data-table'
import { SideSheet } from '@manager/components/ui/overlays'
import { useL, useT } from '@manager/i18n'
import { accounts, customers, daily, payMeta, payments as seed, suppliers, type Payment, type PayMethod } from '@manager/data/mock'
import { cn, fmtUSD } from '@manager/lib/utils'

export default function PaymentsPage() {
  const L = useL()
  const t = useT()
  const [data, setData] = useState(seed)
  const [dir, setDir] = useState<'all' | 'in' | 'out'>('all')
  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState({ direction: 'in' as 'in' | 'out', party: customers[0]!.name, ref: 'INV-264820', parts: [{ method: 'cash' as PayMethod, amount: 400 }, { method: 'evc' as PayMethod, amount: 600 }] })
  const list = data.filter((p) => dir === 'all' || p.direction === dir)
  const inflow = data.filter((p) => p.direction === 'in' && p.status === 'completed').reduce((a, p) => a + p.amount, 0)
  const outflow = data.filter((p) => p.direction === 'out' && p.status === 'completed').reduce((a, p) => a + p.amount, 0)
  const wallets = [
    { name: 'Cash on hand', so: 'Lacag caddaan', v: accounts.find((a) => a.code === '1010')!.balance, m: 'cash' as PayMethod, icon: '💵' },
    { name: 'EVC Plus', so: 'EVC Plus', v: 24180, m: 'evc' as PayMethod, icon: '📱' },
    { name: 'Zaad', so: 'Zaad', v: 9820, m: 'zaad' as PayMethod, icon: '📲' },
    { name: 'eDahab', so: 'eDahab', v: 8380, m: 'edahab' as PayMethod, icon: '💳' },
    { name: 'Premier Bank', so: 'Premier Bank', v: accounts.find((a) => a.code === '1030')!.balance, m: 'bank' as PayMethod, icon: '🏦' },
  ]
  const flow = daily.map((d) => ({ d: d.d, in: d.total, out: d.expenses + Math.round(d.total * 0.55) }))

  const cols = useMemo<ColumnDef<Payment, any>[]>(() => [
    { header: '', id: 'dir', size: 40, cell: ({ row }) => <div className={cn('grid size-8 place-items-center rounded-xl', row.original.direction === 'in' ? 'bg-success/15 text-success' : 'bg-danger/15 text-danger')}>{row.original.direction === 'in' ? <ArrowDownLeft className="size-4" /> : <ArrowUpRight className="size-4" />}</div> },
    { header: 'ID', accessorKey: 'id', cell: ({ row }) => <div><div className="mono text-xs font-bold">{row.original.id}</div><div className="mono text-[10px] text-muted">{row.original.date}</div></div> },
    { header: L('Dhinaca', 'Party'), accessorKey: 'party', cell: ({ getValue }) => <span className="font-semibold">{getValue()}</span> },
    { header: L('Nooc', 'Kind'), accessorKey: 'kind', cell: ({ getValue }) => <Badge>{getValue()}</Badge> },
    { header: L('Hab', 'Method'), accessorKey: 'method', cell: ({ row }) => row.original.split ? <span className="flex items-center gap-1 text-xs"><Split className="size-3.5 text-info" />{row.original.split.map((s) => payMeta[s.method].label).join(' + ')}</span> : <span className="flex items-center gap-1.5 text-xs"><span className="size-2 rounded-full" style={{ background: payMeta[row.original.method].color }} />{payMeta[row.original.method].label}</span> },
    { header: 'Ref', accessorKey: 'ref', cell: ({ getValue }) => <span className="mono text-xs text-accent">{getValue()}</span> },
    { header: t('c.amount'), accessorKey: 'amount', cell: ({ row }) => <span className={cn('mono font-bold', row.original.direction === 'in' ? 'text-success' : 'text-danger')}>{row.original.direction === 'in' ? '+' : '-'}{fmtUSD(row.original.amount)}</span> },
    { header: t('c.status'), accessorKey: 'status', cell: ({ getValue }) => <StatusBadge status={getValue()} /> },
  ], [L, t])

  const total = form.parts.reduce((a, p) => a + Number(p.amount), 0)

  return (
    <div className="space-y-6">
      <PageHeader crumbs={['Manager', t('g.finance'), t('nav.payments')]} title={t('nav.payments')} icon={<Wallet />}
        subtitle={L('Lacagaha soo gala iyo kuwa baxa — qayb-bixin (partial) iyo kala-qaybin (split) EVC/Zaad/Cash.', 'Money in and out — partial and split payments across EVC, Zaad, cash and bank.')}
        actions={<Button variant="primary" onClick={() => setCreating(true)}><Plus />{L('Diiwaangeli lacag', 'Record payment')}</Button>} />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        {wallets.map((w, i) => (
          <motion.div key={w.name} initial={{ opacity: 0, y: 30, rotateX: -30 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ delay: i * 0.07 }} style={{ transformPerspective: 900 }}>
            <Tilt3D max={14}>
              <div className="relative h-40 overflow-hidden rounded-[22px] p-5 text-white" style={{ background: `linear-gradient(135deg, ${payMeta[w.m].color}, ${payMeta[w.m].color}88 60%, #1a0605)`, boxShadow: `inset 0 1px 0 rgba(255,255,255,.3), 0 2px 0 rgba(0,0,0,.3), 0 4px 0 rgba(0,0,0,.25), 0 24px 40px -14px ${payMeta[w.m].color}` }}>
                <div className="absolute -right-6 -top-10 size-36 rounded-full bg-white/10" /><div className="absolute -bottom-12 right-10 size-28 rounded-full bg-white/10" />
                <div className="relative flex items-start justify-between" style={{ transform: 'translateZ(30px)' }}><span className="text-2xl">{w.icon}</span><span className="text-[10px] font-bold uppercase tracking-[.2em] opacity-80">{L(w.so, w.name)}</span></div>
                <div className="relative mt-6" style={{ transform: 'translateZ(50px)' }}><div className="mono text-2xl font-black">{fmtUSD(w.v)}</div><div className="mono mt-1 text-[10px] tracking-[.3em] opacity-70">•••• {String(1000 + i * 1337).slice(-4)}</div></div>
              </div>
            </Tilt3D>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <KpiCard index={0} label={L('Soo galay (30d)', 'Inflow (30d)')} value={inflow} format={(n) => fmtUSD(n)} tone="c-success" icon={<ArrowDownLeft />} />
        <KpiCard index={1} label={L('Baxay (30d)', 'Outflow (30d)')} value={outflow} format={(n) => fmtUSD(n)} tone="c-danger" icon={<ArrowUpRight />} />
        <KpiCard index={2} label={L('Sugaya', 'Pending')} value={data.filter((p) => p.status === 'pending').length} tone="c-warning" icon={<Clock />} />
      </div>

      <Card>
        <CardHeader icon={<Smartphone />} title={L('Socodka lacagta', 'Cash flow')} subtitle={L('30 maalmood · soo gal vs bixid', '30 days · in vs out')} />
        <div className="h-[240px]"><ResponsiveContainer><AreaChart data={flow} margin={{ left: -10 }}><defs><linearGradient id="pin" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#22D39A" stopOpacity={0.45} /><stop offset="100%" stopColor="#22D39A" stopOpacity={0} /></linearGradient><linearGradient id="pout" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#FF4D6A" stopOpacity={0.4} /><stop offset="100%" stopColor="#FF4D6A" stopOpacity={0} /></linearGradient></defs><CartesianGrid vertical={false} /><XAxis dataKey="d" tickLine={false} axisLine={false} interval={3} /><YAxis tickLine={false} axisLine={false} /><Tooltip content={<ChartTooltip money />} /><Area dataKey="in" name="In" stroke="#22D39A" strokeWidth={2.5} fill="url(#pin)" /><Area dataKey="out" name="Out" stroke="#FF4D6A" strokeWidth={2.5} fill="url(#pout)" /></AreaChart></ResponsiveContainer></div>
      </Card>

      <PillTabs id="pd" value={dir} onChange={setDir} items={[{ value: 'all', label: t('c.all'), count: data.length }, { value: 'in', label: L('Soo gal', 'Inbound'), icon: <ArrowDownLeft /> }, { value: 'out', label: L('Bax', 'Outbound'), icon: <ArrowUpRight /> }]} />
      <DataTable data={list} columns={cols} exportName="payments" />

      <SideSheet open={creating} onOpenChange={setCreating} title={L('Diiwaangeli lacag', 'Record payment')} subtitle={L('Ku kala qaybi habab badan (split)', 'Split across multiple methods')}
        footer={<><Button onClick={() => setCreating(false)}>{t('c.cancel')}</Button><Button variant="primary" onClick={() => {
          const p: Payment = { id: `PAY-${7800 + data.length}`, date: '2026-12-18', direction: form.direction, party: form.party, method: form.parts[0]!.method, amount: total, ref: form.ref, kind: form.direction === 'in' ? 'debt' : 'supplier', status: 'completed', split: form.parts.length > 1 ? form.parts : undefined }
          setData((d) => [p, ...d]); setCreating(false); toast.success(L(`${fmtUSD(total)} waa la diiwaangeliyay`, `${fmtUSD(total)} recorded`), { description: L('Journal entry waa la sameeyay', 'Journal entry posted') })
        }}>{L('Kaydi', 'Save')} · {fmtUSD(total)}</Button></>}>
        <div className="space-y-4">
          <PillTabs id="fd" value={form.direction} onChange={(v) => setForm({ ...form, direction: v, party: v === 'in' ? customers[0]!.name : suppliers[0]!.name })} items={[{ value: 'in', label: L('Soo gal', 'Inbound'), icon: <ArrowDownLeft /> }, { value: 'out', label: L('Bax', 'Outbound'), icon: <ArrowUpRight /> }]} />
          <Field label={form.direction === 'in' ? L('Macmiil', 'Customer') : L('Alaab-qeybiye', 'Supplier')}><Select value={form.party} onChange={(e) => setForm({ ...form, party: e.target.value })}>{(form.direction === 'in' ? customers : suppliers).map((x) => <option key={x.id}>{x.name}</option>)}</Select></Field>
          <Field label={L('Tixraac', 'Reference')}><Input className="mono" value={form.ref} onChange={(e) => setForm({ ...form, ref: e.target.value })} /></Field>
          <div className="text-xs font-bold uppercase tracking-wider text-muted">{L('Qaybaha lacagta', 'Payment splits')}</div>
          {form.parts.map((p, i) => (
            <div key={i} className="slab-flat grid grid-cols-[1fr_120px_auto] items-end gap-2 p-3">
              <Field label={L('Hab', 'Method')}><Select value={p.method} onChange={(e) => { const parts = [...form.parts]; parts[i] = { ...p, method: e.target.value as PayMethod }; setForm({ ...form, parts }) }}>{(Object.keys(payMeta) as PayMethod[]).filter((m) => m !== 'credit').map((m) => <option key={m} value={m}>{payMeta[m].label}</option>)}</Select></Field>
              <Field label="$"><Input type="number" value={p.amount} onChange={(e) => { const parts = [...form.parts]; parts[i] = { ...p, amount: Number(e.target.value) }; setForm({ ...form, parts }) }} /></Field>
              <Button size="icon" variant="ghost" onClick={() => setForm({ ...form, parts: form.parts.filter((_, k) => k !== i) })}><Trash2 /></Button>
            </div>
          ))}
          <Button className="w-full" onClick={() => setForm({ ...form, parts: [...form.parts, { method: 'zaad', amount: 0 }] })}><Split />{L('Ku dar qayb', 'Add split')}</Button>
          <div className="flex h-4 overflow-hidden rounded-full">{form.parts.map((p, i) => <motion.div key={i} layout className="h-full" style={{ width: `${total ? (p.amount / total) * 100 : 0}%`, background: payMeta[p.method].color }} />)}</div>
          <div className="flex justify-between text-lg font-bold"><span>{L('Wadar', 'Total')}</span><span className="mono">{fmtUSD(total)}</span></div>
        </div>
      </SideSheet>
    </div>
  )
}
