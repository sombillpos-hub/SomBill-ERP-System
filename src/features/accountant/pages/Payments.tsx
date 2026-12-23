import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { toast } from 'sonner'
import type { ColumnDef } from '@tanstack/react-table'
import { ArrowLeftRight, HandCoins, Truck, Banknote, ListOrdered, Check, Flag, ArrowDownLeft, ArrowUpRight, Smartphone, AlertTriangle, CheckCircle2, MessageCircle, CalendarClock, Split } from 'lucide-react'
import { Card, CardHeader, KpiCard, PageHeader, Tilt3D } from '@accountant/components/three'
import { AgingBar3D } from '@accountant/components/three/acct'
import { Avatar, Badge, Button, Field, Input, PillTabs, StatusBadge, Textarea } from '@accountant/components/ui/primitives'
import { Dialog } from '@accountant/components/ui/overlays'
import { DataTable } from '@accountant/components/ui/data-table'
import { AccountSelect, ExportMenu, Money } from '@accountant/components/acct/bits'
import { useAcct } from '@accountant/store/acct'
import { BUCKETS, TODAY, bucketOf, daysBetween, shiftExpected, shiftVariance, type Invoice, type Shift } from '@accountant/data/acct'
import { branchName, payments, payMeta, type Payment } from '@accountant/data/mock'
import { useT, useL } from '@accountant/i18n'
import { cn, fmtUSD, fmtCompact } from '@accountant/lib/utils'

type Tab = 'ar' | 'ap' | 'shifts' | 'log'

export default function PaymentsPage() {
  const t = useT()
  const L = useL()
  const [sp, setSp] = useSearchParams()
  const tab = (sp.get('tab') as Tab) ?? 'ar'
  const setTab = (v: Tab) => setSp((p) => { p.set('tab', v); p.delete('q'); return p })
  const { invoices, shifts } = useAcct()
  const open = (k: 'ar' | 'ap') => invoices.filter((i) => i.kind === k && i.status !== 'paid')
  return (
    <div className="space-y-5">
      <PageHeader crumbs={[L('Xisaabiye', 'Accountant'), t('g.cash'), t('nav.payments')]} title={t('nav.payments')} icon={<ArrowLeftRight />}
        subtitle={L('Deymaha macaamiisha (AR), biilasha alaab-qeybiyeyaasha (AP), iyo isku-dheelitirka lacagta shift-yada khasnajiyada.', 'Customer receivables, supplier payables and cashier shift cash reconciliation — in one place.')}
        actions={<PillTabs id="pt" value={tab} onChange={setTab} items={[
          { value: 'ar', label: L('La leeyahay', 'Receivables'), icon: <HandCoins />, count: open('ar').length },
          { value: 'ap', label: L('Lagu leeyahay', 'Payables'), icon: <Truck />, count: open('ap').length },
          { value: 'shifts', label: L('Shift-yada', 'Shifts'), icon: <Banknote />, count: shifts.filter((s) => s.status !== 'approved').length },
          { value: 'log', label: L('Diiwaanka', 'Payment log'), icon: <ListOrdered /> },
        ]} />} />
      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
          {tab === 'ar' || tab === 'ap' ? <InvoiceTab kind={tab} /> : tab === 'shifts' ? <ShiftsTab /> : <LogTab />}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

function InvoiceTab({ kind }: { kind: 'ar' | 'ap' }) {
  const L = useL()
  const [sp] = useSearchParams()
  const allInv = useAcct((s) => s.invoices)
  const invoices = useMemo(() => allInv.filter((i) => i.kind === kind), [allInv, kind])
  const recordSettlement = useAcct((s) => s.recordSettlement)
  const [pay, setPay] = useState<Invoice | null>(null)
  const [amt, setAmt] = useState(0)
  const [acc, setAcc] = useState('1030')
  const [f, setF] = useState<'open' | 'overdue' | 'paid' | 'all'>('open')
  const q = sp.get('q')
  const list = invoices.filter((i) => (f === 'all' ? true : f === 'open' ? i.status !== 'paid' : i.status === f) && (!q || i.party === q))
  const out = (i: Invoice) => i.amount - i.paid
  const openList = invoices.filter((i) => i.status !== 'paid')
  const total = openList.reduce((a, i) => a + out(i), 0)
  const aging = BUCKETS.map((b) => ({ label: L(b.so, b.en), color: b.color, value: openList.filter((i) => bucketOf(i) === b.key).reduce((a, i) => a + out(i), 0) }))
  const parties = useMemo(() => {
    const m = new Map<string, number>()
    openList.forEach((i) => m.set(i.party, (m.get(i.party) ?? 0) + out(i)))
    return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6)
  }, [openList])
  const upcoming = openList.filter((i) => { const d = daysBetween(TODAY, i.due); return d >= 0 && d <= 14 }).sort((a, b) => a.due.localeCompare(b.due))
  const cols = useMemo<ColumnDef<Invoice, any>[]>(() => [
    { accessorKey: 'id', header: kind === 'ar' ? 'Invoice' : 'Bill', cell: ({ row }) => <div><div className="mono text-xs font-bold text-accent">{row.original.id}</div><div className="mono text-[10px] text-muted">{row.original.ref}</div></div>, size: 110 },
    { accessorKey: 'party', header: kind === 'ar' ? L('Macmiil', 'Customer') : L('Alaab-qeybiye', 'Supplier'), cell: ({ getValue }) => <span className="font-medium">{getValue()}</span> },
    { accessorKey: 'due', header: L('Waqtiga', 'Due'), cell: ({ row }) => { const late = daysBetween(row.original.due, TODAY); return <div><div className="mono text-xs">{row.original.due}</div>{row.original.status !== 'paid' && <div className={cn('text-[10px] font-bold', late > 0 ? 'text-danger' : 'text-muted')}>{late > 0 ? `${late}d ${L('dib u dhac', 'late')}` : `${-late}d ${L('ka hor', 'to go')}`}</div>}</div> }, size: 110 },
    { accessorKey: 'amount', header: L('Qaddar', 'Amount'), cell: ({ getValue }) => <span className="mono">{fmtUSD(getValue(), 2)}</span>, size: 110 },
    { id: 'out', accessorFn: (i) => out(i), header: L('Haraag', 'Outstanding'), cell: ({ getValue }) => <span className="mono font-bold">{fmtUSD(getValue(), 2)}</span>, size: 120 },
    { accessorKey: 'status', header: L('Xaal', 'Status'), cell: ({ getValue }) => <StatusBadge status={getValue()} />, size: 110 },
    { id: 'act', header: '', enableSorting: false, size: 140, cell: ({ row }) => row.original.status !== 'paid' && (
      <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
        <Button size="sm" variant={kind === 'ar' ? 'success' : 'primary'} onClick={() => { setPay(row.original); setAmt(out(row.original)); setAcc(kind === 'ar' ? '1020' : '1030') }}>{kind === 'ar' ? <><ArrowDownLeft />{L('Qaado', 'Receive')}</> : <><ArrowUpRight />{L('Bixi', 'Pay')}</>}</Button>
        {kind === 'ar' && <Button size="icon-sm" variant="ghost" onClick={() => { const msg = encodeURIComponent(`Asc ${row.original.party}, xasuusin deynta baaqiga ah ee SomBill ERP: ${fmtUSD(out(row.original))}. Fadlan nagala soo xidhiidh bixinta.`); window.open(`https://wa.me/252638486667?text=${msg}`, '_blank', 'noopener,noreferrer'); toast.success(L('Xasuusin WhatsApp waa la furay', 'WhatsApp reminder opened'), { description: `${row.original.party} · ${fmtUSD(out(row.original))}` }) }}><MessageCircle /></Button>}
      </div>
    ) },
  ], [kind, L])
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard index={0} label={kind === 'ar' ? L('Wadarta la leeyahay', 'Total receivable') : L('Wadarta lagu leeyahay', 'Total payable')} value={total} format={(n) => fmtUSD(n)} icon={kind === 'ar' ? <HandCoins /> : <Truck />} tone={kind === 'ar' ? 'c-success' : 'c-danger'} foot={<span>{openList.length} {L('furan', 'open')}</span>} />
        <KpiCard index={1} label={L('Dib u dhacay', 'Overdue')} value={openList.filter((i) => i.status === 'overdue').reduce((a, i) => a + out(i), 0)} format={(n) => fmtUSD(n)} icon={<AlertTriangle />} tone="c-warning" foot={<span>{openList.filter((i) => i.status === 'overdue').length} {kind === 'ar' ? 'invoices' : 'bills'}</span>} />
        <KpiCard index={2} label={L('14-ka maalmood ee soo socda', 'Due next 14 days')} value={upcoming.reduce((a, i) => a + out(i), 0)} format={(n) => fmtUSD(n)} icon={<CalendarClock />} tone="c-info" />
        <KpiCard index={3} label={kind === 'ar' ? 'DSO' : 'DPO'} value={kind === 'ar' ? 34 : 41} format={(n) => `${Math.round(n)} ${L('maalmood', 'days')}`} icon={<ArrowLeftRight />} tone="c-violet" foot={<span>{kind === 'ar' ? L('celcelis ururinta', 'avg days to collect') : L('celcelis bixinta', 'avg days to pay')}</span>} />
      </div>
      <Card>
        <CardHeader title={kind === 'ar' ? L('Da’da deymaha (AR aging)', 'Receivables aging') : L('Da’da biilasha (AP aging)', 'Payables aging')} subtitle={`${fmtUSD(total)} · ${L('ilaa', 'as at')} 18 Dec 2026`} icon={<CalendarClock />}
          action={<ExportMenu size="sm" filename={`${kind}-aging`} table={() => ({ title: kind === 'ar' ? 'Accounts Receivable Aging' : 'Accounts Payable Aging', subtitle: 'As at 18 Dec 2026 · USD', columns: ['Party', ...BUCKETS.map((b) => b.en), 'Total'], rows: [...new Set(openList.map((i) => i.party))].map((p) => { const mine = openList.filter((i) => i.party === p); return [p, ...BUCKETS.map((b) => mine.filter((i) => bucketOf(i) === b.key).reduce((a, i) => a + out(i), 0).toFixed(2)), mine.reduce((a, i) => a + out(i), 0).toFixed(2)] }), totals: ['Total', ...aging.map((a) => a.value.toFixed(2)), total.toFixed(2)] })} />} />
        <AgingBar3D items={aging} />
      </Card>
      <div className="grid gap-5 xl:grid-cols-[1fr_320px]">
        <DataTable data={list} columns={cols} pageSize={10} exportName={`accountant-${kind}-invoices`} toolbar={<PillTabs id={`f-${kind}`} size="sm" value={f} onChange={setF} items={[{ value: 'open', label: L('Furan', 'Open') }, { value: 'overdue', label: L('Dib u dhac', 'Overdue') }, { value: 'paid', label: L('La bixiyay', 'Paid') }, { value: 'all', label: L('Dhammaan', 'All') }]} />} />
        <div className="space-y-5">
          <Card>
            <CardHeader title={kind === 'ar' ? L('Kuwa ugu badan', 'Top debtors') : L('Alaab-qeybiyeyaasha ugu badan', 'Top creditors')} icon={kind === 'ar' ? <HandCoins /> : <Truck />} />
            <div className="space-y-2.5">
              {parties.map(([p, v], i) => (
                <div key={p} className="flex items-center gap-3"><Avatar name={p} hue={i * 9} size={32} /><div className="min-w-0 flex-1"><div className="truncate text-sm font-medium">{p}</div><div className="mt-1 h-1.5 rounded-full bg-surface-3"><motion.div initial={{ width: 0 }} animate={{ width: `${(v / parties[0]![1]) * 100}%` }} className="h-full rounded-full bg-brand-gradient" /></div></div><span className="mono text-sm font-bold">{fmtCompact(v)}</span></div>
              ))}
            </div>
          </Card>
          <Card>
            <CardHeader title={L('Jadwalka 14 maalmood', 'Next 14 days')} icon={<CalendarClock />} />
            <div className="space-y-2">
              {upcoming.slice(0, 6).map((i) => <div key={i.id} className="flex items-center gap-3 rounded-xl bg-surface-3 p-2.5 text-sm"><div className="grid size-10 place-items-center rounded-lg bg-surface-2 text-center leading-none"><div><div className="mono text-sm font-bold">{i.due.slice(8)}</div><div className="text-[9px] uppercase text-muted">Dec</div></div></div><div className="min-w-0 flex-1 truncate">{i.party}</div><span className="mono font-semibold">{fmtCompact(out(i))}</span></div>)}
              {!upcoming.length && <p className="text-sm text-muted">{L('Wax ma jiraan', 'Nothing due')}</p>}
            </div>
          </Card>
        </div>
      </div>
      <Dialog open={!!pay} onOpenChange={(v) => !v && setPay(null)} icon={kind === 'ar' ? <ArrowDownLeft className="size-5" /> : <ArrowUpRight className="size-5" />}
        title={kind === 'ar' ? L('Qaado lacag macmiil', 'Receive customer payment') : L('Bixi biil alaab-qeybiye', 'Pay supplier bill')} description={pay ? `${pay.party} · ${pay.id} · ${L('haraag', 'outstanding')} ${fmtUSD(out(pay), 2)}` : ''}
        footer={<><Button onClick={() => setPay(null)}>{L('Jooji', 'Cancel')}</Button><Button variant="primary" disabled={!amt || amt <= 0 || (pay ? amt > out(pay) : true)} onClick={() => { if (!pay) return; recordSettlement(pay.id, amt, acc); toast.success(kind === 'ar' ? L('Lacagta waa la qaatay', 'Payment received') : L('Biilka waa la bixiyay', 'Bill paid'), { description: `${fmtUSD(amt, 2)} · ${kind === 'ar' ? `Dr ${acc} / Cr 1110` : `Dr 2010 / Cr ${acc}`}` }); setPay(null) }}><Check />{L('Xaqiiji & dhaji', 'Confirm & post')}</Button></>}>
        {pay && <div className="space-y-4">
          <Field label={L('Qaddar', 'Amount')}><Input type="number" step="0.01" value={amt} onChange={(e) => setAmt(+e.target.value)} className="mono text-lg" /></Field>
          <div className="flex gap-2">{[0.25, 0.5, 1].map((p) => <Button key={p} size="sm" onClick={() => setAmt(+(out(pay) * p).toFixed(2))}>{p * 100}%</Button>)}</div>
          <Field label={kind === 'ar' ? L('Lagu shubay', 'Deposited to') : L('Laga bixiyay', 'Paid from')}><AccountSelect value={acc} onChange={setAcc} filter={(a) => a.parent === '1001'} /></Field>
          <div className="rounded-xl border border-line bg-surface-3 p-3 text-xs text-muted"><b className="text-fg">Journal:</b> {kind === 'ar' ? `Dr ${acc} · Cr 1110 Accounts Receivable` : `Dr 2010 Accounts Payable · Cr ${acc}`} — {fmtUSD(amt || 0, 2)}{amt < out(pay) && amt > 0 && <> · <span className="text-warning">{L('lacag-bixin qayb ah', 'partial payment')}</span></>}</div>
        </div>}
      </Dialog>
    </div>
  )
}

function ShiftsTab() {
  const L = useL()
  const { shifts, approveShift, flagShift } = useAcct()
  const [flag, setFlag] = useState<Shift | null>(null)
  const [note, setNote] = useState('')
  const pending = shifts.filter((s) => s.status !== 'approved')
  const totVar = shifts.reduce((a, s) => a + shiftVariance(s), 0)
  const cols = useMemo<ColumnDef<Shift, any>[]>(() => [
    { accessorKey: 'id', header: 'Shift', cell: ({ row }) => <div><div className="mono text-xs font-bold text-accent">{row.original.id}</div><div className="mono text-[10px] text-muted">{row.original.drawer}</div></div>, size: 110 },
    { accessorKey: 'cashier', header: L('Khasnaji', 'Cashier'), cell: ({ row }) => <div className="flex items-center gap-2"><Avatar name={row.original.cashier} size={28} /><div><div className="text-sm font-medium">{row.original.cashier}</div><div className="text-[10px] text-muted">{branchName(row.original.branch)} · {row.original.date}</div></div></div> },
    { id: 'exp', accessorFn: (s) => shiftExpected(s), header: L('La filayo', 'Expected'), cell: ({ getValue }) => <span className="mono">{fmtUSD(getValue(), 2)}</span>, size: 110 },
    { accessorKey: 'counted', header: L('La tiriyay', 'Counted'), cell: ({ getValue }) => <span className="mono">{fmtUSD(getValue(), 2)}</span>, size: 110 },
    { accessorKey: 'mobileExpected', header: 'Mobile', cell: ({ row }) => <span className="mono text-xs">{fmtUSD(row.original.mobileConfirmed, 2)}{row.original.mobileConfirmed !== row.original.mobileExpected && <span className="ml-1 text-danger">≠</span>}</span>, size: 110 },
    { id: 'var', accessorFn: (s) => shiftVariance(s), header: L('Farqi', 'Variance'), cell: ({ getValue }) => <Money v={getValue()} sign className="font-bold" />, size: 100 },
    { accessorKey: 'status', header: L('Xaal', 'Status'), cell: ({ getValue }) => <StatusBadge status={getValue()} />, size: 110 },
  ], [L])
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard index={0} label={L('Shift sugaya', 'Shifts to review')} value={pending.length} icon={<Banknote />} tone="c-warning" />
        <KpiCard index={1} label={L('Lacag caddaan la filayo', 'Expected cash (open)')} value={pending.reduce((a, s) => a + shiftExpected(s), 0)} format={(n) => fmtUSD(n)} icon={<HandCoins />} />
        <KpiCard index={2} label={L('Mobile money la xaqiijiyay', 'Mobile money confirmed')} value={pending.reduce((a, s) => a + s.mobileConfirmed, 0)} format={(n) => fmtUSD(n)} icon={<Smartphone />} tone="c-info" foot={<span>EVC · Zaad · eDahab API</span>} />
        <KpiCard index={3} label={L('Farqiga guud (16 shift)', 'Net variance (16 shifts)')} value={totVar} format={(n) => fmtUSD(n, 0)} icon={<AlertTriangle />} tone={totVar < 0 ? 'c-danger' : 'c-success'} />
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4" style={{ perspective: 1200 }}>
        {pending.map((s, i) => {
          const exp = shiftExpected(s), v = shiftVariance(s), ok = Math.abs(v) < 1
          return (
            <motion.div key={s.id} initial={{ opacity: 0, rotateY: -30, y: 20 }} animate={{ opacity: 1, rotateY: 0, y: 0 }} transition={{ delay: i * 0.08 }}>
              <Tilt3D max={8}>
                <div className={cn('slab relative h-full overflow-hidden p-5', !ok && 'beam')}>
                  <div className="flex items-start justify-between"><div className="flex items-center gap-2"><Avatar name={s.cashier} size={36} /><div><div className="text-sm font-semibold">{s.cashier}</div><div className="mono text-[10px] text-muted">{s.drawer} · {s.open}–{s.close}</div></div></div><StatusBadge status={s.status} /></div>
                  <div className="mt-4 space-y-1.5 text-xs">
                    {[[L('Furitaan', 'Opening float'), s.opening], [L('Iib caddaan', 'Cash sales'), s.cashSales], [L('Celin', 'Refunds'), -s.cashRefunds], [L('Bixin', 'Pay-outs'), -s.payouts]].map(([k, val]) => <div key={String(k)} className="flex justify-between text-muted"><span>{k}</span><span className="mono">{fmtUSD(Number(val), 2)}</span></div>)}
                    <div className="flex justify-between border-t border-line pt-1.5 font-semibold"><span>{L('La filayo', 'Expected')}</span><span className="mono">{fmtUSD(exp, 2)}</span></div>
                    <div className="flex justify-between font-semibold"><span>{L('La tiriyay', 'Counted')}</span><span className="mono">{fmtUSD(s.counted, 2)}</span></div>
                    <div className="flex justify-between text-muted"><span>EVC/Zaad API</span><span className="mono">{fmtUSD(s.mobileConfirmed, 2)} / {fmtUSD(s.mobileExpected, 2)}</span></div>
                  </div>
                  <div className={cn('mt-3 flex items-center justify-between rounded-xl px-3 py-2', ok ? 'bg-success/12 text-success' : v < 0 ? 'bg-danger/12 text-danger' : 'bg-warning/12 text-warning')}>
                    <span className="flex items-center gap-1.5 text-xs font-bold">{ok ? <CheckCircle2 className="size-4" /> : <AlertTriangle className="size-4" />}{ok ? L('Wuu ku habboon yahay', 'Balanced') : v < 0 ? L('Yaraan', 'Short') : L('Badasho', 'Over')}</span>
                    <Money v={v} sign className="text-lg font-black" />
                  </div>
                  {s.note && <p className="mt-2 text-[11px] text-danger">⚑ {s.note}</p>}
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <Button size="sm" variant="danger" onClick={() => { setFlag(s); setNote('') }}><Flag />{L('Calaamadee', 'Flag')}</Button>
                    <Button size="sm" variant="success" onClick={() => { approveShift(s.id); toast.success(L('Shift-ka waa la ansixiyay', 'Shift approved'), { description: v ? `${L('Journal farqi', 'Variance journal')} ${fmtUSD(v, 2)} → ${v < 0 ? '6100' : '4030'}` : s.id }) }}><Check />{L('Ansixi', 'Approve')}</Button>
                  </div>
                </div>
              </Tilt3D>
            </motion.div>
          )
        })}
        {!pending.length && <div className="slab col-span-full grid place-items-center p-10 text-center"><CheckCircle2 className="size-10 text-success" /><p className="mt-2 font-semibold">{L('Dhammaan shift-yada waa la hubiyay 🎉', 'All shifts reconciled 🎉')}</p></div>}
      </div>
      <DataTable data={shifts} columns={cols} pageSize={8} exportName="shift-reconciliation" />
      <Dialog open={!!flag} onOpenChange={(v) => !v && setFlag(null)} icon={<Flag className="size-5" />} title={L('Calaamadee shift-ka', 'Flag shift for recount')} description={flag ? `${flag.cashier} · ${flag.drawer}` : ''}
        footer={<><Button onClick={() => setFlag(null)}>{L('Jooji', 'Cancel')}</Button><Button variant="danger" onClick={() => { if (flag) { flagShift(flag.id, note || 'Recount requested'); toast(L('Maamulaha laanta waa la ogeysiiyay', 'Branch manager notified')) } setFlag(null) }}><Flag />{L('Calaamadee', 'Flag')}</Button></>}>
        <Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder={L('Sababta (tus. lacag $120 ayaa ka maqan)', 'Reason (e.g. $120 short — recount with manager)')} />
      </Dialog>
    </div>
  )
}

function LogTab() {
  const L = useL()
  const [dir, setDir] = useState<'all' | 'in' | 'out'>('all')
  const list = payments.filter((p) => dir === 'all' || p.direction === dir)
  const cols = useMemo<ColumnDef<Payment, any>[]>(() => [
    { accessorKey: 'id', header: 'ID', cell: ({ getValue }) => <span className="mono text-xs font-bold text-accent">{getValue()}</span>, size: 100 },
    { accessorKey: 'date', header: L('Taariikh', 'Date'), cell: ({ getValue }) => <span className="mono text-xs text-muted">{getValue()}</span>, size: 100 },
    { accessorKey: 'direction', header: '', cell: ({ getValue }) => getValue() === 'in' ? <span className="grid size-7 place-items-center rounded-lg bg-success/15 text-success"><ArrowDownLeft className="size-4" /></span> : <span className="grid size-7 place-items-center rounded-lg bg-danger/15 text-danger"><ArrowUpRight className="size-4" /></span>, size: 44 },
    { accessorKey: 'party', header: L('Dhinac', 'Party'), cell: ({ row }) => <div><div className="font-medium">{row.original.party}</div><div className="text-[10px] uppercase text-muted">{row.original.kind} · <span className="mono">{row.original.ref}</span></div></div> },
    { accessorKey: 'method', header: L('Hab', 'Method'), cell: ({ row }) => row.original.split ? <span className="flex items-center gap-1 text-xs"><Split className="size-3 text-violet" />{row.original.split.map((s) => payMeta[s.method].label).join(' + ')}</span> : <span className="flex items-center gap-1.5 text-xs"><span className="size-2 rounded-full" style={{ background: payMeta[row.original.method].color }} />{payMeta[row.original.method].label}</span>, size: 150 },
    { accessorKey: 'amount', header: L('Qaddar', 'Amount'), cell: ({ row }) => <Money v={row.original.direction === 'in' ? row.original.amount : -row.original.amount} sign className="font-semibold" />, size: 120 },
    { accessorKey: 'status', header: L('Xaal', 'Status'), cell: ({ getValue }) => <StatusBadge status={getValue()} />, size: 110 },
  ], [L])
  const tin = payments.filter((p) => p.direction === 'in' && p.status === 'completed').reduce((a, p) => a + p.amount, 0)
  const tout = payments.filter((p) => p.direction === 'out' && p.status === 'completed').reduce((a, p) => a + p.amount, 0)
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <KpiCard index={0} label={L('Soo galay', 'Inbound')} value={tin} format={(n) => fmtUSD(n)} icon={<ArrowDownLeft />} tone="c-success" />
        <KpiCard index={1} label={L('Ka baxay', 'Outbound')} value={tout} format={(n) => fmtUSD(n)} icon={<ArrowUpRight />} tone="c-danger" />
        <KpiCard index={2} label={L('Lacag-bixin la qaybiyay', 'Split payments')} value={payments.filter((p) => p.split).length} icon={<Split />} tone="c-violet" foot={<span>{L('Caddaan + EVC iwm', 'Cash + EVC etc.')}</span>} />
      </div>
      <DataTable data={list} columns={cols} pageSize={12} exportName="payments-log" toolbar={<PillTabs id="pd" size="sm" value={dir} onChange={setDir} items={[{ value: 'all', label: L('Dhammaan', 'All') }, { value: 'in', label: L('Soo gal', 'Inbound') }, { value: 'out', label: L('Ka bax', 'Outbound') }]} />} />
      <Badge tone="neutral">{L('Xog: payments table · Supabase', 'Source: payments table · Supabase')}</Badge>
    </div>
  )
}
