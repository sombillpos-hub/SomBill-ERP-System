import { useState } from 'react'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { FileBarChart, FileText, FileSpreadsheet, FileDown, CalendarClock, Receipt, Warehouse, ShoppingCart, LineChart, Scale, Users, HandCoins, Truck, Clock, Mail, MessageCircle, Sparkles } from 'lucide-react'
import { Card, CardHeader, PageHeader, Tilt3D } from '@manager/components/three'
import { Badge, Button, Field, Input, PillTabs, Select, Switch } from '@manager/components/ui/primitives'
import { Dialog } from '@manager/components/ui/overlays'
import { useL, useT } from '@manager/i18n'
import { expenses, monthly, products, purchases, sales, totalStock, shopBranches } from '@manager/data/mock'
import { recordsToExportTable, runLuxuryExport } from '@/lib/export-engine'

type Fmt = 'pdf' | 'xlsx' | 'csv'
const REPORTS = [
  { id: 'sales-daily', icon: Receipt, so: 'Iibka maalinlaha', en: 'Daily sales', d: ['Z-report laan kasta, cashier, habka lacag-bixinta', 'Per branch Z-report, cashier & payment method'], group: 'sales', rows: () => sales.slice(0, 40) },
  { id: 'sales-weekly', icon: Receipt, so: 'Iibka toddobaadka', en: 'Weekly sales', d: ['Isbarbardhig toddobaad kasta & alaabta ugu sarreysa', 'Week-over-week & top products'], group: 'sales', rows: () => sales },
  { id: 'sales-monthly', icon: LineChart, so: 'Iibka bisha', en: 'Monthly sales', d: ['Retail vs jumlo, laamaha, hadafyada', 'Retail vs wholesale, branches, targets'], group: 'sales', rows: () => monthly },
  { id: 'inventory', icon: Warehouse, so: 'Warbixinta bakhaarka', en: 'Inventory valuation', d: ['Qiimaha stock-ga laan kasta (cost & retail)', 'Stock value per branch (cost & retail)'], group: 'inventory', rows: () => products.map((p) => ({ sku: p.sku, name: p.name, stock: totalStock(p), cost: p.cost, value: totalStock(p) * p.cost })) },
  { id: 'dead-stock', icon: Clock, so: 'Alaabta fadhida', en: 'Dead & slow stock', d: ['Alaabta 30+ maalmood aan dhaqaaqin', 'Items idle 30+ days'], group: 'inventory', rows: () => products.filter((p) => p.lastSoldDays > 30) },
  { id: 'purchases', icon: ShoppingCart, so: 'Iibsiga', en: 'Purchases & landed cost', d: ['PO-yada, alaab-qeybiyeyaasha, landed cost', 'POs, suppliers, landed cost'], group: 'purchasing', rows: () => purchases.map(({ lines, ...p }) => p) },
  { id: 'suppliers', icon: Truck, so: 'Deymaha alaab-qeybiyeyaasha', en: 'Supplier payables (AP)', d: ['AP aging iyo lacag-bixinta soo socota', 'AP aging and upcoming payments'], group: 'purchasing', rows: () => purchases.map(({ lines, ...p }) => p) },
  { id: 'pl', icon: Scale, so: 'Faa\'iido & Khasaare', en: 'Profit & loss', d: ['P&L bil kasta iyo YTD', 'Monthly & YTD P&L'], group: 'finance', rows: () => monthly },
  { id: 'expenses', icon: HandCoins, so: 'Kharashaadka', en: 'Expenses', d: ['Qayb kasta, laan kasta, miisaaniyad', 'By category, branch & budget'], group: 'finance', rows: () => expenses },
  { id: 'customers', icon: Users, so: 'Deymaha macaamiisha', en: 'Customer receivables (AR)', d: ['AR aging & macaamiisha ugu sarreeya', 'AR aging & top customers'], group: 'finance', rows: () => sales.filter((s) => s.paid < s.total).map(({ lines, ...s }) => s) },
] as const

export default function ReportsPage() {
  const L = useL()
  const t = useT()
  const [g, setG] = useState<'all' | 'sales' | 'inventory' | 'purchasing' | 'finance'>('all')
  const [busy, setBusy] = useState<string | null>(null)
  const [sched, setSched] = useState<(typeof REPORTS)[number] | null>(null)
  const list = REPORTS.filter((r) => g === 'all' || r.group === g)

  const exp = async (r: (typeof REPORTS)[number], f: Fmt) => {
    setBusy(`${r.id}-${f}`)
    try {
      const table = recordsToExportTable(r.rows() as unknown as Record<string, unknown>[], r.en, `${r.group.toUpperCase()} Report · SomBill ERP`)
      await runLuxuryExport(f, table, r.id)
      toast.success(`${r.id}.${f}`, { description: L('Warbixinta waa la soo dejiyay', 'Executive report downloaded') })
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Export failed')
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader crumbs={['Manager', t('g.admin'), t('nav.reports')]} title={t('nav.reports')} icon={<FileBarChart />}
        subtitle={L('Warbixinada maalinlaha/toddobaadka/bisha — Iib, Bakhaar, Iibsi, Maaliyad, P&L — PDF, Excel, CSV.', 'Daily/weekly/monthly reports — sales, inventory, purchases, finance, P&L — as PDF, Excel or CSV.')} />

      <div className="grid gap-5 lg:grid-cols-[1fr_2fr]">
        <Card className="beam">
          <CardHeader icon={<Sparkles />} title={L('Warbixin degdeg ah', 'Quick report builder')} />
          <div className="space-y-3">
            <Field label={L('Warbixin', 'Report')}><Select>{REPORTS.map((r) => <option key={r.id}>{L(r.so, r.en)}</option>)}</Select></Field>
            <div className="grid grid-cols-2 gap-2"><Field label={L('Laga bilaabo', 'From')}><Input type="date" defaultValue="2026-12-01" /></Field><Field label={L('Ilaa', 'To')}><Input type="date" defaultValue="2026-12-18" /></Field></div>
            <Field label={L('Laan', 'Branch')}><Select><option>{t('top.allBranches')}</option>{shopBranches.map((b) => <option key={b.id}>{b.name}</option>)}</Select></Field>
            <div className="grid grid-cols-3 gap-2 pt-1">
              <Button variant="primary" onClick={() => exp(REPORTS[0], 'pdf')}><FileText />PDF</Button>
              <Button onClick={() => exp(REPORTS[0], 'xlsx')}><FileSpreadsheet />Excel</Button>
              <Button onClick={() => exp(REPORTS[0], 'csv')}><FileDown />CSV</Button>
            </div>
          </div>
        </Card>
        <Card>
          <CardHeader icon={<CalendarClock />} title={L('Warbixinada la jadwaleeyay', 'Scheduled reports')} />
          {[[L('Z-report maalinlaha', 'Daily Z-report'), L('Maalin kasta 22:00', 'Daily 22:00'), 'WhatsApp', true], [L('Iibka toddobaadka', 'Weekly sales'), L('Sabti 08:00', 'Saturday 08:00'), 'Email', true], ['P&L', L('1-da bil kasta', '1st of month'), 'Email + WhatsApp', true], [L('Stock yar', 'Low stock'), L('Maalin kasta 07:00', 'Daily 07:00'), 'WhatsApp', false]].map(([n, w, c, on]) => (
            <div key={String(n)} className="flex items-center gap-3 border-b border-line py-3 last:border-0">
              <div className="cube c-info size-9 [&_svg]:size-4"><CalendarClock /></div>
              <div className="flex-1"><div className="text-sm font-semibold">{String(n)}</div><div className="text-xs text-muted">{String(w)}</div></div>
              <Badge>{String(c) === 'WhatsApp' ? <MessageCircle className="size-3" /> : <Mail className="size-3" />}{String(c)}</Badge>
              <Switch defaultChecked={Boolean(on)} />
            </div>
          ))}
        </Card>
      </div>

      <PillTabs id="rg" value={g} onChange={setG} items={[{ value: 'all', label: t('c.all') }, { value: 'sales', label: L('Iib', 'Sales') }, { value: 'inventory', label: L('Bakhaar', 'Inventory') }, { value: 'purchasing', label: L('Iibsi', 'Purchasing') }, { value: 'finance', label: L('Maaliyad', 'Finance') }]} />

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
        {list.map((r, i) => (
          <motion.div key={r.id} initial={{ opacity: 0, y: 30, rotateX: -25 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ delay: i * 0.05 }} style={{ transformPerspective: 900 }}>
            <Tilt3D max={10}>
              <div className="slab group relative flex h-full flex-col overflow-hidden p-5">
                <div className="absolute -right-4 -top-4 size-24 rotate-12 rounded-2xl border border-line-strong bg-surface-3 opacity-60 transition group-hover:rotate-[24deg]" />
                <div className="absolute -right-1 top-3 size-20 rotate-6 rounded-2xl border border-line-strong bg-surface-2 opacity-80 transition group-hover:rotate-[14deg]" />
                <div className="relative cube size-12 [&_svg]:size-5" style={{ transform: 'translateZ(40px)' }}><r.icon /></div>
                <div className="relative mt-4 flex-1" style={{ transform: 'translateZ(25px)' }}>
                  <h3 className="font-display text-base font-semibold">{L(r.so, r.en)}</h3>
                  <p className="mt-1 text-xs text-muted">{L(r.d[0], r.d[1])}</p>
                </div>
                <div className="relative mt-4 grid grid-cols-3 gap-1.5">
                  {(['pdf', 'xlsx', 'csv'] as Fmt[]).map((f) => (
                    <button key={f} onClick={() => exp(r, f)} className="mono flex h-8 items-center justify-center rounded-lg border border-line bg-surface-3 text-[10px] font-bold uppercase transition hover:border-accent hover:text-accent cursor-pointer">
                      {busy === `${r.id}-${f}` ? <span className="size-3 animate-spin rounded-full border-2 border-accent/30 border-t-accent" /> : f === 'xlsx' ? 'excel' : f}
                    </button>
                  ))}
                </div>
                <button onClick={() => setSched(r)} className="relative mt-2 flex items-center justify-center gap-1 text-[11px] font-semibold text-muted hover:text-accent cursor-pointer"><CalendarClock className="size-3" />{L('Jadwalee', 'Schedule')}</button>
              </div>
            </Tilt3D>
          </motion.div>
        ))}
      </div>

      <Dialog open={!!sched} onOpenChange={(v) => !v && setSched(null)} icon={<CalendarClock className="size-5" />} title={L('Jadwalee warbixinta', 'Schedule report')} description={sched ? L(sched.so, sched.en) : ''}
        footer={<><Button onClick={() => setSched(null)}>{t('c.cancel')}</Button><Button variant="primary" onClick={() => { setSched(null); toast.success(L('Jadwalka waa la kaydiyay', 'Schedule saved')) }}>{t('c.save')}</Button></>}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={L('Inta jeer', 'Frequency')}><Select><option>{L('Maalin kasta', 'Daily')}</option><option>{L('Toddobaad kasta', 'Weekly')}</option><option>{L('Bil kasta', 'Monthly')}</option></Select></Field>
          <Field label={L('Saacadda', 'Time')}><Input type="time" defaultValue="22:00" /></Field>
          <Field label={L('Qaabka', 'Format')}><Select><option>PDF</option><option>Excel</option><option>CSV</option></Select></Field>
          <Field label={L('U dir', 'Deliver via')}><Select><option>WhatsApp</option><option>Email (Resend)</option><option>{L('Labadaba', 'Both')}</option></Select></Field>
        </div>
      </Dialog>
    </div>
  )
}
