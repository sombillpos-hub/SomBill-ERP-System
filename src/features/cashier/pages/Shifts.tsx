import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import type { ColumnDef } from '@tanstack/react-table'
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis, ReferenceLine } from 'recharts'
import { Vault, LockOpen, Lock, ArrowDownToLine, ArrowUpFromLine, FileText, Minus, Plus, Eye, EyeOff, CheckCircle2, AlertTriangle, Clock, Printer, Banknote, Smartphone, CreditCard, Scale, MessageCircle } from 'lucide-react'
import { PageHeader, Card, CardHeader, KpiCard, ChartTooltip } from '@cashier/components/three'
import { CashDrawer3D } from '@cashier/components/pos/CashDrawer3D'
import { DataTable } from '@cashier/components/ui/data-table'
import { Dialog } from '@cashier/components/ui/overlays'
import { Badge, Button, Input, Switch, StatusBadge } from '@cashier/components/ui/primitives'
import { usePos, drawer } from '@cashier/store/pos'
import { DENOMS_SOS, DENOMS_USD, ME, SOS_RATE, TODAY, type ShiftRec } from '@cashier/data/cashier'
import { branchName } from '@cashier/data/mock'
import { useL, useT } from '@cashier/i18n'
import { cn, fmtUSD } from '@cashier/lib/utils'
import { exportLuxuryPDF } from '@/lib/export-engine'
import { useSession } from '@/stores/session'

type Counts = Record<string, number>
const usdTotal = (c: Counts) => DENOMS_USD.reduce((a, d) => a + d * (c[`u${d}`] ?? 0), 0) + (c.coins ?? 0) + DENOMS_SOS.reduce((a, d) => a + (d * (c[`s${d}`] ?? 0)) / SOS_RATE, 0)

function DenomCounter({ counts, setCounts }: { counts: Counts; setCounts: (c: Counts) => void }) {
  const L = useL()
  const row = (key: string, label: string, value: number, color: string) => {
    const n = counts[key] ?? 0
    return (
      <div key={key} className="flex items-center gap-3 rounded-xl border border-line bg-surface-3 p-2">
        <div className="relative h-8 w-14 shrink-0 rounded-md" style={{ background: color, boxShadow: '0 2px 0 rgba(0,0,0,.3), 0 3px 0 rgba(0,0,0,.2)' }}><span className="mono absolute inset-0 grid place-items-center text-[11px] font-black text-black/65">{label}</span></div>
        <div className="flex items-center rounded-lg border border-line bg-surface-2">
          <button onClick={() => setCounts({ ...counts, [key]: Math.max(0, n - 1) })} className="grid size-8 place-items-center text-muted hover:text-fg cursor-pointer"><Minus className="size-3.5" /></button>
          <input value={n || ''} onChange={(e) => setCounts({ ...counts, [key]: Number(e.target.value.replace(/\D/g, '')) })} placeholder="0" className="mono w-12 bg-transparent text-center font-bold outline-none" />
          <button onClick={() => setCounts({ ...counts, [key]: n + 1 })} className="grid size-8 place-items-center text-muted hover:text-fg cursor-pointer"><Plus className="size-3.5" /></button>
        </div>
        <span className="mono ml-auto text-sm font-bold">{fmtUSD(value * n, value < 1 ? 2 : 0)}</span>
      </div>
    )
  }
  const colors: Record<number, string> = { 100: 'linear-gradient(135deg,#9fd3b5,#3e8a63)', 50: 'linear-gradient(135deg,#f3c58a,#b0702a)', 20: 'linear-gradient(135deg,#a8d8a0,#4c8f43)', 10: 'linear-gradient(135deg,#f0a98f,#b9532f)', 5: 'linear-gradient(135deg,#b9b3e6,#5f56a8)', 1: 'linear-gradient(135deg,#d6e2c2,#7d9160)' }
  return (
    <div className="space-y-2">
      <div className="grid gap-2 sm:grid-cols-2">{DENOMS_USD.map((d) => row(`u${d}`, `$${d}`, d, colors[d]!))}</div>
      <div className="grid gap-2 sm:grid-cols-2">
        {DENOMS_SOS.map((d) => row(`s${d}`, `${d} Sh`, d / SOS_RATE, 'linear-gradient(135deg,#e9d9b0,#9c7f4a)'))}
      </div>
      <div className="flex items-center gap-3 rounded-xl border border-line bg-surface-3 p-2"><span className="w-14 text-center text-xs font-bold text-muted">{L('Qadaadiic', 'Coins')}</span><Input className="mono flex-1" inputMode="decimal" value={counts.coins || ''} onChange={(e) => setCounts({ ...counts, coins: Number(e.target.value.replace(/[^\d.]/g, '')) })} placeholder="0.00" /></div>
    </div>
  )
}

export default function ShiftsPage() {
  const L = useL()
  const t = useT()
  const sessionOrg = useSession((s) => s.organization)
  const sessionUser = useSession((s) => s.user)
  const orgName = (sessionOrg?.name || 'SomBill ERP').toUpperCase()
  const cashierName = sessionUser?.name || ME.first
  const shareZReportWhatsApp = (rec: ShiftRec) => {
    const totalSales = rec.cashSales + rec.mobileSales + rec.creditSales
    const slshTotal = Math.round(totalSales * 8600).toLocaleString('en-US')
    const varianceStr = `${(rec.variance ?? 0) >= 0 ? '+' : ''}${(rec.variance ?? 0).toFixed(2)}`
    const msg = [
      `*${orgName} — Z-REPORT (${rec.id})*`,
      `Branch: ${branchName(rec.branch)} · ${rec.terminal}`,
      `Cashier: ${cashierName}`,
      `Date: ${rec.date} (${rec.openedAt}–${rec.closedAt ?? 'Now'})`,
      `--------------------`,
      `Transactions: ${rec.sales}`,
      `Total Sales: $${totalSales.toFixed(2)} (≈ ${slshTotal} SLSH)`,
      `Cash Sales: $${rec.cashSales.toFixed(2)}`,
      `Mobile Money (ZAAD/eDahab/EVC): $${rec.mobileSales.toFixed(2)}`,
      `Credit (Deyn): $${rec.creditSales.toFixed(2)}`,
      `Refunds: -$${rec.refunds.toFixed(2)}`,
      `Safe Drops: -$${rec.drops.toFixed(2)}`,
      `--------------------`,
      `Expected Cash: $${rec.expected.toFixed(2)}`,
      `Counted Cash: $${(rec.counted ?? 0).toFixed(2)}`,
      `Variance: $${varianceStr}`,
      `_Powered by SomBill ERP_`,
    ].join('\n')
    window.open(`https://wa.me/252638486667?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer')
    toast.success('Z-Report opened in WhatsApp')
  }
  const [params, setParams] = useSearchParams()
  const { shift, sales, shifts, openShift, closeShift, cashDrop, payIn } = usePos()
  const d = shift ? drawer(sales, shift) : null
  const [openDlg, setOpenDlg] = useState(false)
  const [closeDlg, setCloseDlg] = useState(false)
  const [move, setMove] = useState<null | 'drop' | 'payin'>(null)
  const [amt, setAmt] = useState('')
  const [note, setNote] = useState('')
  const [counts, setCounts] = useState<Counts>({})
  const [blind, setBlind] = useState(true)
  const [z, setZ] = useState<ShiftRec | null>(null)
  const counted = Math.round(usdTotal(counts) * 100) / 100

  useEffect(() => {
    if (params.get('close') === '1' && shift) { setCounts({}); setCloseDlg(true) }
    if (params.get('open') === '1' && !shift) { setCounts({ u20: 5, u10: 3, u5: 4 }); setOpenDlg(true) }
    if (params.get('close') || params.get('open')) setParams({}, { replace: true })
  }, [params]) // eslint-disable-line

  const variances = useMemo(() => [...shifts].slice(0, 14).reverse().map((s) => ({ d: s.date.slice(5), v: s.variance ?? 0 })), [shifts])
  const totalShort = shifts.filter((s) => (s.variance ?? 0) < 0).reduce((a, s) => a + (s.variance ?? 0), 0)
  const perfect = shifts.filter((s) => s.variance === 0).length

  const cols = useMemo<ColumnDef<ShiftRec, any>[]>(() => [
    { header: 'Shift', accessorKey: 'id', cell: ({ row }) => <div><div className="mono font-bold">{row.original.id}</div><div className="mono text-[10px] text-muted">{row.original.date} · {row.original.openedAt}–{row.original.closedAt}</div></div> },
    { header: L('Laan', 'Branch'), accessorKey: 'branch', cell: ({ row }) => <div className="text-xs">{branchName(row.original.branch)}<div className="mono text-[10px] text-muted">{row.original.terminal}</div></div> },
    { header: L('Iib', 'Sales'), accessorKey: 'sales', cell: ({ getValue }) => <span className="mono">{getValue()}</span> },
    { header: L('Bilow', 'Float'), accessorKey: 'opening', cell: ({ getValue }) => <span className="mono">{fmtUSD(getValue())}</span> },
    { header: 'Cash', accessorKey: 'cashSales', cell: ({ getValue }) => <span className="mono">{fmtUSD(getValue())}</span> },
    { header: 'Mobile', accessorKey: 'mobileSales', cell: ({ getValue }) => <span className="mono">{fmtUSD(getValue())}</span> },
    { header: L('La filayay', 'Expected'), accessorKey: 'expected', cell: ({ getValue }) => <span className="mono font-bold">{fmtUSD(getValue(), 2)}</span> },
    { header: L('La tiriyay', 'Counted'), accessorKey: 'counted', cell: ({ getValue }) => <span className="mono">{fmtUSD(getValue() ?? 0, 2)}</span> },
    { header: L('Farqi', 'Variance'), accessorKey: 'variance', cell: ({ getValue }) => { const v = getValue() ?? 0; return <span className={cn('mono rounded-md px-2 py-0.5 text-xs font-bold', v === 0 ? 'bg-success/12 text-success' : v < 0 ? 'bg-danger/12 text-danger' : 'bg-warning/15 text-warning')}>{v === 0 ? '✓ 0.00' : `${v > 0 ? '+' : ''}${v.toFixed(2)}`}</span> } },
    { header: L('Ansixiye', 'Approved by'), accessorKey: 'approvedBy', cell: ({ getValue }) => getValue() ? <span className="text-xs">{getValue()}</span> : <StatusBadge status="pending" /> },
  ], [L])

  const flow = d && shift ? [
    { l: L('Lacagta bilowga', 'Opening float'), v: shift.opening, I: LockOpen, c: 'text-info' },
    { l: L('Iib caddaan ah', 'Cash sales'), v: d.cash, I: Banknote, c: 'text-success' },
    { l: L('Lacag la soo geliyay', 'Pay-ins'), v: d.payIns, I: ArrowDownToLine, c: 'text-success' },
    { l: L('Lacag-celin', 'Cash refunds'), v: -shift.refunds, I: ArrowUpFromLine, c: 'text-danger' },
    { l: L('Safe drop', 'Safe drops'), v: -d.drops, I: Vault, c: 'text-warning' },
  ] : []

  return (
    <div className="space-y-5">
      <PageHeader crumbs={['Cashier', t('g.ops'), t('nav.shifts')]} title={t('nav.shifts')} subtitle={L('Fur shift-ka adiga oo tiraya lacagta bilowga, kadibna xidh adiga oo tiraya khasnadda — farqi kasta waa la diiwaangeliyaa.', 'Open with a counted float, close with a counted drawer — every variance is recorded.')} icon={<Vault />}
        actions={shift ? <><Button onClick={() => { setMove('payin'); setAmt(''); setNote('') }}><ArrowDownToLine />{L('Lacag geli', 'Pay-in')}</Button><Button onClick={() => { setMove('drop'); setAmt(''); setNote(L('U dir safe-ka', 'Safe drop')) }}><ArrowUpFromLine />Safe drop</Button><Button onClick={() => { void exportLuxuryPDF({ title: `POS X-Report · ${shift.id}`, subtitle: `${shift.terminal} · Opened ${shift.openedAt}`, columns: ['Item', 'Amount (USD)'], rows: [['Opening Float', shift.opening], ['Cash Sales', d!.cash], ['Mobile Money Sales', d!.mobile], ['Credit Sales', d!.credit], ['Pay-ins', d!.payIns], ['Safe Drops', -d!.drops], ['Refunds', -shift.refunds]], totals: ['Expected Drawer Cash', d!.expected] }, `X-Report-${shift.id}`); toast.success(L('X-Report PDF waa la soo dejiyay', 'X-Report PDF downloaded'), { description: `${shift.id} · ${fmtUSD(d!.expected, 2)}` }) }}><FileText />X-Report</Button><Button variant="primary" onClick={() => { setCounts({}); setBlind(true); setCloseDlg(true) }}><Lock />{L('Xidh shift-ka', 'Close shift')}</Button></>
          : <Button variant="primary" size="lg" onClick={() => { setCounts({ u20: 5, u10: 3, u5: 4 }); setOpenDlg(true) }}><LockOpen />{L('Fur shift cusub', 'Open new shift')}</Button>} />

      {shift && d ? (
        <motion.section initial={{ opacity: 0, rotateX: -10 }} animate={{ opacity: 1, rotateX: 0 }} style={{ transformPerspective: 1400 }} className="slab beam relative grid gap-6 overflow-hidden !rounded-[30px] p-6 lg:grid-cols-[1fr_1.1fr]">
          <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(60% 120% at 0% 0%, rgba(34,211,154,.12), transparent 60%), radial-gradient(60% 120% at 100% 100%, rgba(233,67,18,.25), transparent 60%)' }} />
          <div className="relative">
            <div className="flex flex-wrap items-center gap-2"><Badge tone="success" dot>{L('Furan', 'Open')}</Badge><Badge tone="neutral" className="mono">{shift.id}</Badge><Badge tone="brand">{branchName(shift.branch)} · {shift.terminal}</Badge></div>
            <div className="mt-4 text-[11px] font-bold uppercase tracking-[.2em] text-muted">{L('Lacagta khasnadda ee la filayo', 'Expected cash in drawer')}</div>
            <div className="mono text-6xl font-extrabold tracking-tight">{fmtUSD(d.expected, 2)}</div>
            <div className="mono text-sm text-muted">≈ {Math.round(d.expected * SOS_RATE).toLocaleString()} SOS · {L('laga furay', 'opened')} {shift.openedAt}</div>
            <div className="mt-6 space-y-2">
              {flow.map((f, i) => (
                <motion.div key={f.l} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.07 }} className="flex items-center gap-3 rounded-xl border border-line bg-surface-3/70 px-3 py-2.5">
                  <f.I className={cn('size-4', f.c)} /><span className="flex-1 text-sm">{f.l}</span><span className={cn('mono font-bold', f.v < 0 && 'text-danger')}>{f.v < 0 ? '−' : '+'}{fmtUSD(Math.abs(f.v), 2)}</span>
                </motion.div>
              ))}
              <div className="flex items-center gap-3 rounded-xl bg-brand-gradient px-3 py-3 text-white shadow-[0_2px_0_#8f0005,0_3px_0_#7f0005]"><Scale className="size-4" /><span className="flex-1 text-sm font-bold">{L('La filayo', 'Expected')}</span><span className="mono text-lg font-extrabold">{fmtUSD(d.expected, 2)}</span></div>
            </div>
          </div>
          <div className="relative flex flex-col justify-center">
            <CashDrawer3D amount={d.expected} height={260} />
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              {[[Smartphone, 'Mobile', d.mobile], [CreditCard, L('Deyn', 'Credit'), d.credit], [Clock, L('Iib', 'Sales'), d.count]].map(([I, l, v]) => { const Icon = I as typeof Clock; return <div key={String(l)} className="rounded-2xl bg-surface-3 p-3"><Icon className="mx-auto size-4 text-accent" /><div className="mono mt-1 font-bold">{typeof v === 'number' && l !== L('Iib', 'Sales') ? fmtUSD(v) : String(v)}</div><div className="text-[10px] text-muted">{String(l)}</div></div> })}
            </div>
            {shift.drops.length > 0 && <div className="mt-3 text-xs text-muted">{L('Safe drops', 'Safe drops')}: {shift.drops.map((x) => `${x.time} ${fmtUSD(x.amount)}`).join(' · ')}</div>}
          </div>
        </motion.section>
      ) : (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="slab beam grid place-items-center !rounded-[30px] p-12 text-center">
          <div className="cube c-danger size-16 [&_svg]:size-8"><Lock /></div>
          <h2 className="mt-4 font-display text-2xl font-bold">{L('Shift furan ma jiro', 'No open shift')}</h2>
          <p className="mt-1 max-w-md text-sm text-muted">{L('POS-ku wuu xiran yahay ilaa aad furto shift oo aad tiriso lacagta bilowga.', 'The POS stays locked until you open a shift and count your opening float.')}</p>
          <Button variant="primary" size="lg" className="mt-5" onClick={() => { setCounts({ u20: 5, u10: 3, u5: 4 }); setOpenDlg(true) }}><LockOpen />{L('Fur shift', 'Open shift')}</Button>
        </motion.div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <KpiCard index={0} label={L('Shift-yada bishan', 'Shifts this month')} value={shifts.filter((s) => s.date.slice(0, 7) === TODAY.slice(0, 7)).length} icon={<Clock />} tone="c-info" />
        <KpiCard index={1} label={L('Shift saxan (farqi 0)', 'Perfect closes (0 variance)')} value={perfect} icon={<CheckCircle2 />} tone="c-success" foot={<span>{Math.round((perfect / Math.max(1, shifts.length)) * 100)}% {L('saxnaan', 'accuracy')}</span>} />
        <KpiCard index={2} label={L('Wadarta yaraanta', 'Total shortages')} value={Math.abs(totalShort)} format={(n) => fmtUSD(n, 2)} icon={<AlertTriangle />} tone="c-danger" />
      </div>

      <Card>
        <CardHeader title={L('Farqiga shift kasta', 'Variance per shift')} subtitle={L('Cagaar = saxan · Casaan = yaraan', 'Green = exact · Red = short')} icon={<Scale />} />
        <div className="h-[200px]">
          <ResponsiveContainer>
            <BarChart data={variances} margin={{ left: -20, right: 6 }}>
              <CartesianGrid vertical={false} strokeDasharray="3 6" />
              <XAxis dataKey="d" tickLine={false} axisLine={false} />
              <YAxis tickLine={false} axisLine={false} />
              <ReferenceLine y={0} stroke="var(--line-strong)" />
              <Tooltip content={<ChartTooltip money />} />
              <Bar dataKey="v" name={L('Farqi', 'Variance')} radius={[6, 6, 6, 6]} minPointSize={4}>
                {variances.map((v, i) => <Cell key={i} fill={v.v === 0 ? '#22D39A' : v.v < 0 ? '#FF4D6A' : '#FFB547'} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
      <DataTable data={shifts} columns={cols} exportName="my-shifts" pageSize={8} onRowClick={setZ} />

      {/* open */}
      <Dialog open={openDlg} onOpenChange={setOpenDlg} icon={<LockOpen className="size-5" />} title={L('Fur shift — tiri lacagta bilowga', 'Open shift — count opening float')} description={`${ME.terminal} · ${branchName(ME.homeBranch)}`} className="max-w-2xl"
        footer={<Button variant="primary" size="lg" disabled={counted <= 0} onClick={() => { openShift(counted); setOpenDlg(false); toast.success(L('Shift-ka waa la furay', 'Shift opened'), { description: `${fmtUSD(counted, 2)} float` }) }}><LockOpen />{L('Fur', 'Open')} · {fmtUSD(counted, 2)}</Button>}>
        <DenomCounter counts={counts} setCounts={setCounts} />
      </Dialog>

      {/* close */}
      <Dialog open={closeDlg} onOpenChange={setCloseDlg} icon={<Lock className="size-5" />} title={L('Xidh shift — tiri khasnadda', 'Close shift — count the drawer')} description={L('Tiri lacag kasta oo khasnadda ku jirta. Farqiga waxaa arki doona maamulaha.', 'Count every note in the drawer. Your manager sees the variance.')} className="max-w-3xl"
        footer={<>
          <label className="mr-auto flex items-center gap-2 text-sm"><Switch checked={!blind} onCheckedChange={(v) => setBlind(!v)} />{blind ? <EyeOff className="size-4" /> : <Eye className="size-4" />}{L('Muuji lacagta la filayo', 'Show expected')}</label>
          <Button variant="primary" size="lg" disabled={counted <= 0} onClick={() => { const rec = closeShift(counted); setCloseDlg(false); if (rec) { setZ(rec); toast[rec.variance === 0 ? 'success' : 'warning'](L('Shift-ka waa la xidhay', 'Shift closed'), { description: `${L('Farqi', 'Variance')} ${rec.variance! >= 0 ? '+' : ''}${rec.variance!.toFixed(2)}` }) } }}><Lock />{L('Xidh & daabac Z-Report', 'Close & print Z-Report')}</Button>
        </>}>
        <div className="grid gap-5 md:grid-cols-[1fr_230px]">
          <DenomCounter counts={counts} setCounts={setCounts} />
          <div className="space-y-3">
            <div className="rounded-2xl border border-line bg-surface-3 p-4 text-center"><div className="text-xs font-bold uppercase text-muted">{L('La tiriyay', 'Counted')}</div><div className="mono text-3xl font-extrabold">{fmtUSD(counted, 2)}</div></div>
            <div className="rounded-2xl border border-line bg-surface-3 p-4 text-center"><div className="text-xs font-bold uppercase text-muted">{L('La filayo', 'Expected')}</div><div className="mono text-2xl font-bold">{blind ? '•••••' : fmtUSD(d?.expected ?? 0, 2)}</div></div>
            {!blind && d && counted > 0 && (() => { const v = Math.round((counted - d.expected) * 100) / 100; return <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className={cn('rounded-2xl border p-4 text-center', v === 0 ? 'border-success/40 bg-success/10' : v < 0 ? 'border-danger/40 bg-danger/10' : 'border-warning/40 bg-warning/10')}><div className="text-xs font-bold uppercase text-muted">{L('Farqi', 'Variance')}</div><div className={cn('mono text-3xl font-extrabold', v === 0 ? 'text-success' : v < 0 ? 'text-danger' : 'text-warning')}>{v > 0 ? '+' : ''}{v.toFixed(2)}</div></motion.div> })()}
            <Button size="sm" variant="ghost" className="w-full" onClick={() => { if (!d) return; let left = Math.floor(d.expected); const c: Counts = {}; DENOMS_USD.forEach((x) => { c[`u${x}`] = Math.floor(left / x); left -= c[`u${x}`]! * x }); c.coins = Math.round((d.expected % 1) * 100) / 100; setCounts(c) }}>{L('Buuxi demo', 'Demo fill')}</Button>
          </div>
        </div>
      </Dialog>

      {/* movement */}
      <Dialog open={!!move} onOpenChange={(v) => !v && setMove(null)} icon={move === 'drop' ? <ArrowUpFromLine className="size-5" /> : <ArrowDownToLine className="size-5" />} title={move === 'drop' ? L('Safe drop — lacag u dir safe-ka', 'Safe drop — move cash to safe') : L('Pay-in — lacag ku dar khasnadda', 'Pay-in — add float to drawer')} description={L('Maamulaha ayaa xaqiijin doona dhaqdhaqaaqan.', 'Your manager will verify this movement.')}
        footer={<Button variant="primary" disabled={!Number(amt)} onClick={() => { (move === 'drop' ? cashDrop : payIn)(Number(amt), note); toast.success(`${move === 'drop' ? 'Safe drop' : 'Pay-in'} · ${fmtUSD(Number(amt), 2)}`); setMove(null) }}><CheckCircle2 />{L('Xaqiiji', 'Confirm')}</Button>}>
        <div className="space-y-3"><Input autoFocus className="mono" inputMode="decimal" value={amt} onChange={(e) => setAmt(e.target.value.replace(/[^\d.]/g, ''))} placeholder="0.00" /><div className="flex gap-2">{[100, 200, 300, 500].map((a) => <Button key={a} size="sm" onClick={() => setAmt(String(a))}>${a}</Button>)}</div><Input value={note} onChange={(e) => setNote(e.target.value)} placeholder={L('Qoraal', 'Note')} /></div>
      </Dialog>

      {/* Z report */}
      <Dialog open={!!z} onOpenChange={(v) => !v && setZ(null)} icon={<FileText className="size-5" />} title={`Z-Report · ${z?.id ?? ''}`} description={z ? `${z.date} · ${z.openedAt}–${z.closedAt} · ${z.terminal}` : ''} footer={<>
        <Button variant="success" onClick={() => { if (z) shareZReportWhatsApp(z) }}><MessageCircle />{L('U dir WhatsApp', 'WhatsApp Z-Report')}</Button>
        <Button variant="primary" onClick={() => { if (z) { void exportLuxuryPDF({ title: `POS Z-Report · ${z.id}`, subtitle: `${z.date} · ${z.openedAt}–${z.closedAt} · ${z.terminal}`, columns: ['Metric', 'Amount (USD)'], rows: [['Opening Float', z.opening], ['Cash Sales', z.cashSales], ['Mobile Money Sales', z.mobileSales], ['Credit Sales', z.creditSales], ['Refunds', -z.refunds], ['Safe Drops', -z.drops], ['Expected Cash', z.expected], ['Counted Cash', z.counted ?? 0]], totals: ['Variance', z.variance ?? 0] }, `Z-Report-${z.id}`) } toast.success('Z-Report PDF downloaded'); setZ(null) }}><Printer />{L('Daabac / PDF', 'Print / PDF')}</Button>
      </>}>
        {z && (
          <div className="receipt-paper mx-auto max-w-[320px] p-5 pb-8 font-mono text-[11px]">
            <div className="text-center font-black">Z-REPORT · END OF SHIFT</div>
            <div className="text-center">{orgName} · {branchName(z.branch)}</div>
            <div className="my-2 border-t border-dashed border-black/40" />
            {[['Cashier', cashierName], ['Shift', z.id], ['Opened', z.openedAt], ['Closed', z.closedAt ?? ''], ['Transactions', String(z.sales)]].map(([a, b]) => <div key={a} className="flex justify-between"><span>{a}</span><span>{b}</span></div>)}
            <div className="my-2 border-t border-dashed border-black/40" />
            {[['Opening float', z.opening], ['Cash sales', z.cashSales], ['Mobile money', z.mobileSales], ['On credit', z.creditSales], ['Cash refunds', -z.refunds], ['Safe drops', -z.drops]].map(([a, b]) => <div key={String(a)} className="flex justify-between"><span>{a}</span><span>{(b as number).toFixed(2)}</span></div>)}
            <div className="my-2 border-t border-dashed border-black/40" />
            <div className="flex justify-between font-bold"><span>EXPECTED</span><span>{z.expected.toFixed(2)}</span></div>
            <div className="flex justify-between font-bold"><span>COUNTED</span><span>{(z.counted ?? 0).toFixed(2)}</span></div>
            <div className="flex justify-between text-sm font-black"><span>VARIANCE</span><span>{(z.variance ?? 0) >= 0 ? '+' : ''}{(z.variance ?? 0).toFixed(2)}</span></div>
            <div className="mt-6 flex justify-between text-[10px]"><span>Cashier sign ________</span><span>Mgr ________</span></div>
          </div>
        )}
      </Dialog>
    </div>
  )
}
