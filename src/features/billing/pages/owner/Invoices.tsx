import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { toast } from 'sonner'
import type { ColumnDef } from '@tanstack/react-table'
import { AlertTriangle, CircleDollarSign, Download, FileText, MessageCircle, Printer, Receipt, RotateCcw, Wallet } from 'lucide-react'
import { KpiCard, PageHeader } from '@billing/components/three'
import { Badge, Button, PillTabs, StatusBadge } from '@billing/components/ui/primitives'
import { SideSheet } from '@billing/components/ui/overlays'
import { DataTable } from '@billing/components/ui/data-table'
import { InvoiceDoc, PayDialog } from '@billing/components/billing/flows'
import { provider, type Invoice } from '@billing/data/billing'
import { useBilling } from '@billing/store/billing'
import { useUI } from '@billing/store/ui'
import { useL } from '@billing/i18n'
import { exportCSV } from '@billing/lib/export'
import { fmtUSD } from '@billing/lib/utils'

type F = 'all' | 'paid' | 'unpaid' | 'refunded'

export default function InvoicesPage() {
  const L = useL()
  const lang = useUI((s) => s.lang)
  const [params, setParams] = useSearchParams()
  const invoices = useBilling((s) => s.invoices)
  const payInvoice = useBilling((s) => s.payInvoice)
  const [f, setF] = useState<F>('all')
  const [view, setView] = useState<Invoice | null>(null)
  const [paying, setPaying] = useState<Invoice | null>(null)
  const unpaid = invoices.filter((i) => ['open', 'overdue', 'failed'].includes(i.status))

  useEffect(() => {
    const id = params.get('id'), pay = params.get('pay')
    if (id) { const inv = invoices.find((i) => i.id === id); if (inv) setView(inv); setParams({}, { replace: true }) }
    if (pay) { if (unpaid[0]) setPaying(unpaid[0]); setParams({}, { replace: true }) }
  }, [params, setParams, invoices, unpaid])

  const rows = invoices.filter((i) => f === 'all' || (f === 'paid' && i.status === 'paid') || (f === 'refunded' && i.status === 'refunded') || (f === 'unpaid' && ['open', 'overdue', 'failed'].includes(i.status)))
  const paid = invoices.filter((i) => i.status === 'paid').reduce((a, b) => a + b.total, 0)

  const columns = useMemo<ColumnDef<Invoice, any>[]>(() => [
    { accessorKey: 'number', header: L('Lambar', 'Number'), cell: ({ getValue }) => <span className="mono font-semibold">{getValue()}</span> },
    { accessorKey: 'issued', header: L('Taariikh', 'Issued'), cell: ({ getValue }) => <span className="mono text-xs">{getValue()}</span> },
    { id: 'desc', header: L('Faahfaahin', 'Description'), cell: ({ row: { original: i } }) => <span className="text-sm">{lang === 'so' ? i.lines[0]!.so : i.lines[0]!.en}{i.lines.length > 1 && <span className="text-muted"> +{i.lines.length - 1}</span>}</span> },
    { accessorKey: 'method', header: L('Hab', 'Method'), cell: ({ getValue }) => getValue() ? <span className="inline-flex items-center gap-1.5 text-xs"><span className="size-2.5 rounded-full" style={{ background: provider(getValue()).color }} />{provider(getValue()).name}</span> : <span className="text-muted">—</span> },
    { accessorKey: 'total', header: L('Wadar', 'Total'), cell: ({ getValue }) => <span className="mono font-bold">{fmtUSD(getValue(), 2)}</span> },
    { accessorKey: 'status', header: L('Xaalad', 'Status'), cell: ({ getValue }) => <StatusBadge status={getValue()} /> },
    { id: 'a', header: '', enableSorting: false, cell: ({ row: { original: i } }) => (
      <div className="flex justify-end gap-1">
        {['open', 'overdue', 'failed'].includes(i.status) && <Button size="sm" variant="primary" onClick={(e) => { e.stopPropagation(); setPaying(i) }}><Wallet />{L('Bixi', 'Pay')}</Button>}
        <Button size="icon-sm" variant="ghost" onClick={(e) => { e.stopPropagation(); setView(i) }}><FileText /></Button>
      </div>
    ) },
  ], [L, lang])

  return (
    <div className="space-y-5">
      <PageHeader crumbs={[L('Biilasha', 'Billing'), L('Biilasha', 'Invoices')]} title={L('Biilasha & rasiidyada', 'Invoices & receipts')} subtitle={L('Daabac, soo deji ama u dir WhatsApp. Biilasha aan la bixin hal riix ayaa lagu bixiyaa.', 'Print, download or send to WhatsApp. Pay any open invoice in one tap.')} icon={<Receipt />}
        actions={<Button onClick={() => exportCSV({ title: 'Invoices', columns: ['Number', 'Issued', 'Total', 'Status', 'Method'], rows: invoices.map((i) => [i.number, i.issued, i.total, i.status, i.method ?? '']) }, 'sombill-invoices')}><Download />CSV</Button>} />

      {unpaid.length > 0 && (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-danger/40 bg-danger/10 p-4">
          <div className="cube c-danger size-10 [&_svg]:size-5"><AlertTriangle /></div>
          <div className="flex-1"><div className="font-semibold">{unpaid.length} {L('biil oo aan la bixin', 'unpaid invoice(s)')} · {fmtUSD(unpaid.reduce((a, b) => a + b.total, 0), 2)}</div><div className="text-xs text-muted">{L('Bixi si aad uga fogaato hakinta akoonka.', 'Pay now to avoid account suspension.')}</div></div>
          <Button variant="primary" onClick={() => setPaying(unpaid[0]!)}><Wallet />{L('Hadda bixi', 'Pay now')}</Button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-5 xl:grid-cols-4">
        <KpiCard index={0} label={L('Wadarta la bixiyay', 'Total paid')} value={paid} format={(n) => fmtUSD(n, 2)} icon={<CircleDollarSign />} tone="c-success" />
        <KpiCard index={1} label={L('Biilal', 'Invoices')} value={invoices.length} icon={<Receipt />} />
        <KpiCard index={2} label={L('Aan la bixin', 'Unpaid')} value={unpaid.reduce((a, b) => a + b.total, 0)} format={(n) => fmtUSD(n, 2)} icon={<AlertTriangle />} tone={unpaid.length ? 'c-danger' : 'c-info'} />
        <KpiCard index={3} label={L('Lacag celin', 'Refunds')} value={invoices.filter((i) => i.status === 'refunded').reduce((a, b) => a + b.total, 0)} format={(n) => fmtUSD(n, 2)} icon={<RotateCcw />} tone="c-violet" />
      </div>

      <PillTabs id="inv-f" value={f} onChange={setF} items={[
        { value: 'all', label: L('Dhammaan', 'All'), count: invoices.length }, { value: 'paid', label: L('La bixiyay', 'Paid') },
        { value: 'unpaid', label: L('Aan la bixin', 'Unpaid'), count: unpaid.length }, { value: 'refunded', label: L('La celiyay', 'Refunded') },
      ]} />
      <DataTable data={rows} columns={columns} exportName="sombill-invoices" onRowClick={setView} />

      <SideSheet open={!!view} onOpenChange={(v) => !v && setView(null)} title={view?.number} subtitle={view ? <span className="flex items-center gap-2"><StatusBadge status={view.status} />{view.period}</span> as unknown as string : ''} width={640}
        footer={<>
          <Button onClick={() => { if (!view) return; const msg = encodeURIComponent(`SomBill ERP Invoice ${view.number}\nPeriod: ${view.period}\nTotal: ${fmtUSD(view.total, 2)}\nStatus: ${view.status.toUpperCase()}`); window.open(`https://wa.me/252638486667?text=${msg}`, '_blank', 'noopener,noreferrer'); toast.success(L('Biilka waxaa lagu furay WhatsApp', 'Invoice opened in WhatsApp')) }}><MessageCircle />WhatsApp</Button>
          <Button onClick={() => window.print()}><Printer />{L('Daabac / PDF', 'Print / PDF')}</Button>
          {view && ['open', 'overdue', 'failed'].includes(view.status) && <Button variant="primary" onClick={() => { setPaying(view); setView(null) }}><Wallet />{L('Bixi', 'Pay')} {fmtUSD(view.total, 2)}</Button>}
        </>}>
        {view && <InvoiceDoc inv={view} />}
        {view?.status === 'failed' && <Badge tone="danger" className="mt-3">{L('Isku day: EVC — haraaga kuma filna', 'Attempt: EVC — insufficient balance')}</Badge>}
      </SideSheet>

      {paying && <PayDialog open={!!paying} onOpenChange={(v) => !v && setPaying(null)} title={`${L('Bixi', 'Pay')} ${paying.number}`} lines={paying.lines} total={paying.total}
        onPaid={(m) => { payInvoice(paying.id, m); return { ...paying, status: 'paid', method: m } }} />}
    </div>
  )
}
