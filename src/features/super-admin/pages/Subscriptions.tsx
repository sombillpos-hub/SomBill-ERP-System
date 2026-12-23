import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import type { ColumnDef } from '@tanstack/react-table'
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { AlarmClock, BellRing, CircleDollarSign, CreditCard, Download, FileText, Hourglass, Plus, Printer, Receipt, RefreshCcw, Send, Wallet } from 'lucide-react'
import { Card, CardHeader, ChartTooltip, KpiCard, PageHeader } from '@super-admin/components/three'
import { Avatar, Badge, Button, Field, Input, Meter, PillTabs, Select, StatusBadge } from '@super-admin/components/ui/primitives'
import { Dialog, SideSheet } from '@super-admin/components/ui/overlays'
import { DataTable } from '@super-admin/components/ui/data-table'
import { agingBuckets, invoices as seed, paymentMethods, planLabel, sparkline, tenants, type Invoice, type InvoiceStatus } from '@super-admin/data/mock'
import { useT } from '@super-admin/i18n'
import { fmtUSD } from '@super-admin/lib/utils'
import logo from '@super-admin/assets/sombill-logo.jpeg'
import { UniversalExportMenu } from '@/components/shared/ExportMenu'
import { exportLuxuryPDF } from '@/lib/export-engine'
import { sombillApi } from '@/lib/sombill-api'

export default function SubscriptionsPage() {
  const t = useT()
  const [data, setData] = useState(seed)
  const [tab, setTab] = useState<'invoices' | 'subs' | 'trials'>('invoices')
  const [status, setStatus] = useState<'all' | InvoiceStatus>('all')
  const [preview, setPreview] = useState<Invoice | null>(null)
  const [payOpen, setPayOpen] = useState(false)

  const collected = data.filter((i) => i.status === 'paid').reduce((a, b) => a + b.amount, 0)
  const overdue = data.filter((i) => i.status === 'overdue').reduce((a, b) => a + b.amount, 0)
  const rows = status === 'all' ? data : data.filter((i) => i.status === status)

  const columns = useMemo<ColumnDef<Invoice, any>[]>(() => [
    { accessorKey: 'id', header: 'Invoice', cell: ({ getValue }) => <span className="mono font-semibold">{getValue()}</span> },
    { accessorKey: 'tenant', header: 'Tenant', cell: ({ row: { original: i } }) => <div className="flex items-center gap-2.5"><Avatar name={i.tenant} size={30} hue={i.amount % 40} /><span className="font-medium">{i.tenant}</span></div> },
    { accessorKey: 'plan', header: t('c.plan'), cell: ({ row: { original: i } }) => <div><div className="text-sm">{planLabel[i.plan]}</div><div className="text-[11px] text-muted">{i.cycle}</div></div> },
    { accessorKey: 'amount', header: t('c.amount'), cell: ({ getValue }) => <span className="mono font-bold">{fmtUSD(getValue())}</span> },
    { accessorKey: 'method', header: 'Method', cell: ({ getValue }) => <Badge>{getValue()}</Badge> },
    { accessorKey: 'issued', header: 'Issued', cell: ({ getValue }) => <span className="mono text-xs text-muted">{getValue()}</span> },
    { accessorKey: 'due', header: 'Due', cell: ({ getValue }) => <span className="mono text-xs">{getValue()}</span> },
    { accessorKey: 'status', header: t('c.status'), cell: ({ getValue }) => <StatusBadge status={getValue()} /> },
    { id: 'a', header: '', enableSorting: false, cell: ({ row: { original: i } }) => (
      <div className="flex justify-end gap-1">
        {i.status === 'overdue' && <Button size="icon-sm" variant="ghost" title={t('s.sendReminder')} onClick={(e) => { e.stopPropagation(); toast.success(`Reminder sent to ${i.tenant}`, { description: 'via WhatsApp + Email' }) }}><BellRing /></Button>}
        <Button size="icon-sm" variant="ghost" onClick={(e) => { e.stopPropagation(); setPreview(i) }}><FileText /></Button>
      </div>
    ) },
  ], [t])

  const trials = tenants.filter((x) => x.status === 'trial')
  const subs = tenants.filter((x) => x.status === 'active')

  return (
    <div className="space-y-5">
      <PageHeader crumbs={['Super Admin', t('nav.tenants'), t('s.title')]} title={t('s.title')} subtitle={t('s.sub')} icon={<CreditCard />}
        actions={<><UniversalExportMenu filename="sombill-subscriptions" label={t('c.export')} size="md" getRows={() => rows as unknown as Record<string, unknown>[]} title="SomBill Subscriptions & Invoices" /><Button variant="primary" onClick={() => setPayOpen(true)}><Plus />{t('s.recordPayment')}</Button></>} />

      <div className="grid grid-cols-2 gap-5 xl:grid-cols-4">
        <KpiCard index={0} label={t('s.collected')} value={collected} format={(n) => fmtUSD(n)} delta={9.2} icon={<Wallet />} tone="c-success" spark={sparkline(11)} sparkColor="#22D39A" />
        <KpiCard index={1} label={t('s.overdue')} value={overdue} format={(n) => fmtUSD(n)} delta={-3.4} icon={<AlarmClock />} tone="c-danger" spark={sparkline(12, 16, -1)} sparkColor="#FF4D6A" />
        <KpiCard index={2} label={t('s.trialsEnding')} value={trials.length} delta={14} icon={<Hourglass />} tone="c-info" spark={sparkline(13)} sparkColor="#5B9BFF" />
        <KpiCard index={3} label={t('s.renewals')} value={data.filter((i) => i.status === 'pending').length} delta={4.8} icon={<RefreshCcw />} spark={sparkline(14)} />
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title={t('s.aging')} subtitle="Unpaid invoices by days past due" icon={<AlarmClock />} />
          <div className="h-60">
            <ResponsiveContainer>
              <BarChart data={agingBuckets} layout="vertical" margin={{ left: 20 }}>
                <defs><linearGradient id="ag" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stopColor="#BC0007" /><stop offset="100%" stopColor="#FC8321" /></linearGradient></defs>
                <CartesianGrid horizontal={false} strokeDasharray="3 6" />
                <XAxis type="number" axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}`} />
                <YAxis type="category" dataKey="bucket" axisLine={false} tickLine={false} width={80} />
                <Tooltip content={<ChartTooltip money />} />
                <Bar dataKey="amount" name="Overdue" fill="url(#ag)" radius={[4, 10, 10, 4]} barSize={26} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card>
          <CardHeader title={t('s.methods')} subtitle="Share of collected revenue" icon={<CircleDollarSign />} />
          <div className="flex items-center gap-4">
            <div className="h-44 w-44 shrink-0">
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={paymentMethods} dataKey="value" innerRadius={48} outerRadius={78} paddingAngle={3} stroke="none" cornerRadius={5}>
                    {paymentMethods.map((m) => <Cell key={m.name} fill={m.color} />)}
                  </Pie>
                  <Tooltip content={<ChartTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex-1 space-y-2.5">
              {paymentMethods.map((m) => (
                <div key={m.name}>
                  <div className="mb-1 flex justify-between text-xs"><span className="flex items-center gap-1.5"><span className="size-2 rounded-full" style={{ background: m.color }} />{m.name}</span><span className="mono font-semibold">{m.value}%</span></div>
                  <Meter value={m.value} max={45} height={4} />
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <PillTabs id="subs-tab" value={tab} onChange={setTab} items={[
          { value: 'invoices', label: t('s.invoices'), icon: <Receipt />, count: data.length },
          { value: 'subs', label: t('s.subscriptions'), icon: <RefreshCcw />, count: subs.length },
          { value: 'trials', label: t('s.trials'), icon: <Hourglass />, count: trials.length },
        ]} />
        {tab === 'invoices' && (
          <PillTabs id="inv-status" size="sm" value={status} onChange={setStatus} items={[
            { value: 'all', label: t('c.all') }, { value: 'paid', label: t('c.paid') }, { value: 'pending', label: t('c.pending') }, { value: 'overdue', label: t('c.overdue') },
          ]} />
        )}
      </div>

      {tab === 'invoices' && <DataTable data={rows} columns={columns} exportName="sombill-invoices" onRowClick={setPreview} />}

      {tab === 'subs' && (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {subs.slice(0, 12).map((s, i) => (
            <div key={s.id} className="slab flex items-center gap-3 !p-4">
              <Avatar name={s.name} hue={s.hue} size={42} />
              <div className="min-w-0 flex-1">
                <div className="truncate font-semibold">{s.name}</div>
                <div className="text-xs text-muted">{planLabel[s.plan]} · renews 2027-01-{String((i % 27) + 1).padStart(2, '0')}</div>
                <Meter value={(i * 7) % 30} max={30} height={4} className="mt-2" />
              </div>
              <div className="text-right"><div className="mono font-bold">{fmtUSD(s.mrr)}</div><div className="text-[10px] text-muted">/mo</div></div>
            </div>
          ))}
        </div>
      )}

      {tab === 'trials' && (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {trials.map((s, i) => {
            const left = 14 - ((i * 3) % 14)
            return (
              <div key={s.id} className="slab !p-5">
                <div className="flex items-center gap-3"><Avatar name={s.name} hue={s.hue} size={42} /><div className="min-w-0 flex-1"><div className="truncate font-semibold">{s.name}</div><div className="text-xs text-muted">{planLabel[s.plan]} trial · {s.city}</div></div><Badge tone={left <= 3 ? 'danger' : 'info'}>{left}d left</Badge></div>
                <Meter value={14 - left} max={14} className="mt-4" tone={left <= 3 ? 'danger' : 'info'} />
                <div className="mt-4 flex gap-2"><Button size="sm" variant="primary" className="flex-1" onClick={() => { const msg = encodeURIComponent(`Asc ${s.name}, waxaan kuu haynaa dalab gaar ah oo aad ugu beddelato SomBill ERP Business Pro!`) ; window.open(`https://wa.me/252638486667?text=${msg}`, '_blank', 'noopener,noreferrer'); toast.success(`Conversion offer opened for ${s.name}`) }}><Send />Convert offer</Button><Button size="sm" onClick={async () => { if (/^[0-9a-f-]{36}$/i.test(s.id)) { await sombillApi.post(`/platform/tenants/${s.id}/renew`, { days: 7 }).catch(() => {}) } toast.success(`Trial extended +7 days for ${s.name}`) }}>+7 days</Button></div>
              </div>
            )
          })}
        </div>
      )}

      <SideSheet open={!!preview} onOpenChange={(v) => !v && setPreview(null)} title={preview?.id} subtitle={preview?.tenant} width={560}
        footer={<><Button onClick={() => window.print()}><Printer />Print</Button><Button onClick={() => { if (!preview) return; void exportLuxuryPDF({ title: `Subscription Invoice ${preview.id}`, subtitle: `${preview.tenant} · ${planLabel[preview.plan]} · Status: ${preview.status.toUpperCase()}`, columns: ['Invoice ID', 'Organization', 'Plan', 'Amount (USD)', 'Issued', 'Due Date', 'Status'], rows: [[preview.id, preview.tenant, planLabel[preview.plan], preview.amount, preview.issued, preview.due, preview.status]], totals: ['Total Due', '', '', preview.amount, '', '', ''] }, preview.id) }}><Download />PDF</Button>{preview?.status !== 'paid' && <Button variant="primary" onClick={() => { setData((d) => d.map((x) => (x.id === preview!.id ? { ...x, status: 'paid' } : x))); setPreview(null); toast.success('Marked as paid') }}><Wallet />Mark paid</Button>}</>}>
        {preview && (
          <div className="rounded-3xl bg-white p-6 text-[#1C0F0C] shadow-2xl">
            <div className="flex items-start justify-between">
              <img src={logo} className="h-16 w-16 rounded-xl object-cover" />
              <div className="text-right"><div className="font-display text-2xl font-bold">INVOICE</div><div className="font-mono text-sm">{preview.id}</div><div className="mt-1"><StatusBadge status={preview.status} /></div></div>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-4 text-sm">
              <div><div className="text-[10px] font-bold uppercase tracking-wider text-[#8A706A]">From</div><div className="font-semibold">SomBill Technologies</div><div className="text-[#4A3430]">Maka Al-Mukarama Rd, Mogadishu</div></div>
              <div><div className="text-[10px] font-bold uppercase tracking-wider text-[#8A706A]">Bill to</div><div className="font-semibold">{preview.tenant}</div><div className="text-[#4A3430]">{preview.tenantId}</div></div>
              <div><div className="text-[10px] font-bold uppercase tracking-wider text-[#8A706A]">Issued</div><div className="font-mono">{preview.issued}</div></div>
              <div><div className="text-[10px] font-bold uppercase tracking-wider text-[#8A706A]">Due</div><div className="font-mono">{preview.due}</div></div>
            </div>
            <table className="mt-6 w-full text-sm">
              <thead><tr className="border-b-2 border-[#BC0007] text-left text-[10px] uppercase tracking-wider text-[#8A706A]"><th className="py-2">Description</th><th className="py-2 text-right">Amount</th></tr></thead>
              <tbody>
                <tr className="border-b border-[#eee]"><td className="py-3">{planLabel[preview.plan]} subscription — {preview.cycle}</td><td className="py-3 text-right font-mono">{fmtUSD(preview.amount, 2)}</td></tr>
                <tr className="border-b border-[#eee]"><td className="py-3 text-[#8A706A]">Tax (0%)</td><td className="py-3 text-right font-mono">$0.00</td></tr>
              </tbody>
            </table>
            <div className="mt-4 flex items-center justify-between rounded-2xl p-4 text-white" style={{ background: 'var(--sb-gradient)' }}><span className="font-semibold">Total due</span><span className="font-mono text-2xl font-bold">{fmtUSD(preview.amount, 2)}</span></div>
            <p className="mt-4 text-center text-xs text-[#8A706A]">Pay via {preview.method} · Thank you for choosing SomBill — Trusted Hospitality Partner</p>
          </div>
        )}
      </SideSheet>

      <Dialog open={payOpen} onOpenChange={setPayOpen} title={t('s.recordPayment')} description="Log a manual payment received outside the gateway." icon={<Wallet />}
        footer={<><Button onClick={() => setPayOpen(false)}>{t('c.cancel')}</Button><Button variant="primary" onClick={() => { setPayOpen(false); toast.success('Payment recorded', { description: 'Receipt sent via WhatsApp' }) }}>{t('c.save')}</Button></>}>
        <div className="space-y-4">
          <Field label="Invoice"><Select>{data.filter((i) => i.status !== 'paid').slice(0, 20).map((i) => <option key={i.id}>{i.id} — {i.tenant} — {fmtUSD(i.amount)}</option>)}</Select></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label={t('c.amount')}><Input type="number" defaultValue={79} /></Field>
            <Field label="Method"><Select>{paymentMethods.map((m) => <option key={m.name}>{m.name}</option>)}</Select></Field>
          </div>
          <Field label="Transaction reference"><Input placeholder="e.g. EVC-88213490" className="mono" /></Field>
        </div>
      </Dialog>
    </div>
  )
}
