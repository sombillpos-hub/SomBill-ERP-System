import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { motion } from 'framer-motion'
import { Area, AreaChart, Bar, CartesianGrid, ComposedChart, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { BookPlus, Receipt, Scale, FileBarChart, TrendingUp, TrendingDown, Wallet, Landmark, HandCoins, Truck, Sparkles, CalendarDays, ArrowRight, AlertTriangle, CheckCircle2, BookText, Banknote, Clock, LockKeyhole } from 'lucide-react'
import { KpiCard, Card, CardHeader, ChartTooltip, AnimatedNumber } from '@accountant/components/three'
import { Tank } from '@accountant/components/three/extra'
import { EquationTowers, Waterfall3D } from '@accountant/components/three/acct'
import { Badge, Button, Meter, PillTabs, StatusBadge } from '@accountant/components/ui/primitives'
import { JournalDialog, Money, SourceBadge, useAccName } from '@accountant/components/acct/bits'
import { useAcct } from '@accountant/store/acct'
import { useUI } from '@accountant/store/ui'
import { ME, TODAY, monthlyPL, dailyCash, WALLETS, MONTHS_SO, typeTotal, shiftVariance, daysBetween } from '@accountant/data/acct'
import { useL } from '@accountant/i18n'
import { cn, fmtUSD, fmtCompact } from '@accountant/lib/utils'
import { useLiveAccounts } from '@/hooks/useLiveErp'
import { useSession } from '@/stores/session'

export default function DashboardPage() {
  const L = useL()
  const nav = useNavigate()
  const lang = useUI((s) => s.lang)
  const sessionUser = useSession((s) => s.user)
  const { data: liveAccounts } = useLiveAccounts()
  const acctName = sessionUser?.name ?? ''
  const hour = new Date().getHours()
  const greet = hour < 12 ? L('Subax wanaagsan', 'Good morning') : hour < 17 ? L('Galab wanaagsan', 'Good afternoon') : L('Habeen wanaagsan', 'Good evening')
  const { accounts, journals, expenses, shifts, invoices, statement, close } = useAcct()
  const accName = useAccName()
  const [jOpen, setJOpen] = useState(false)
  const [range, setRange] = useState<'12m' | '6m'>('12m')

  const bal = (c: string) => accounts.find((a) => a.code === c)?.balance ?? 0
  const assets = typeTotal(accounts, 'asset'), liab = typeTotal(accounts, 'liability'), revenue = typeTotal(accounts, 'revenue'), expense = typeTotal(accounts, 'expense')
  const equity = typeTotal(accounts, 'equity') + (revenue - expense)
  const netYtd = revenue - expense
  const cash = WALLETS.reduce((a, w) => a + bal(w.code), 0)
  const ar = invoices.filter((i) => i.kind === 'ar').reduce((a, i) => a + i.amount - i.paid, 0)
  const ap = invoices.filter((i) => i.kind === 'ap').reduce((a, i) => a + i.amount - i.paid, 0)
  const arOver = invoices.filter((i) => i.kind === 'ar' && i.status === 'overdue').reduce((a, i) => a + i.amount - i.paid, 0)
  const apSoon = invoices.filter((i) => i.kind === 'ap' && i.status !== 'paid' && daysBetween(TODAY, i.due) <= 7).reduce((a, i) => a + i.amount - i.paid, 0)
  const dec = monthlyPL[11]!, nov = monthlyPL[10]!
  const mName = (i: number) => (lang === 'so' ? MONTHS_SO[i] : monthlyPL[i]!.m)!
  const chart = (range === '12m' ? monthlyPL : monthlyPL.slice(6)).map((m) => ({ m: mName(m.i), revenue: m.revenue, costs: m.cogs + m.opex, net: m.net }))

  const queue = [
    { n: journals.filter((j) => j.status === 'pending_approval' || j.status === 'draft').length, so: 'Journal qabyo / ansixin sugaya', en: 'Draft / pending journals', to: '/accountant/journals?status=open', icon: BookText, tone: 'c-violet' },
    { n: expenses.filter((e) => e.status === 'pending').length, so: 'Kharash ansixin sugaya', en: 'Expenses awaiting approval', to: '/accountant/expenses?f=pending', icon: Receipt, tone: 'c-danger' },
    { n: expenses.filter((e) => e.receipt !== 'verified' && e.status !== 'rejected').length, so: 'Rasiidh aan la hubin', en: 'Receipts to verify', to: '/accountant/expenses?f=receipts', icon: AlertTriangle, tone: 'c-warning' },
    { n: shifts.filter((s) => s.status !== 'approved').length, so: 'Shift POS oo la hubinayo', en: 'POS shifts to reconcile', to: '/accountant/payments?tab=shifts', icon: Banknote, tone: '' },
    { n: statement.filter((s) => s.status !== 'matched').length, so: 'Bank line aan la waafajin', en: 'Unmatched bank lines', to: '/accountant/banking', icon: Landmark, tone: 'c-info' },
  ]
  const steps = useMemo(() => {
    const ytd = monthlyPL.reduce((a, m) => ({ rev: a.rev + m.revenue, cogs: a.cogs + m.cogs, opex: a.opex + m.opex }), { rev: 0, cogs: 0, opex: 0 })
    return [
      { label: L('Dakhli', 'Revenue'), value: ytd.rev, kind: 'total' as const },
      { label: 'COGS', value: ytd.cogs, kind: 'down' as const },
      { label: L('Faa’iido guud', 'Gross'), value: ytd.rev - ytd.cogs, kind: 'total' as const },
      { label: L('Mushahar', 'Payroll'), value: Math.round(ytd.opex * 0.45), kind: 'down' as const },
      { label: L('Kiro', 'Rent'), value: Math.round(ytd.opex * 0.24), kind: 'down' as const },
      { label: L('Kale', 'Other opex'), value: ytd.opex - Math.round(ytd.opex * 0.45) - Math.round(ytd.opex * 0.24), kind: 'down' as const },
      { label: L('Faa’iido saafi', 'Net profit'), value: ytd.rev - ytd.cogs - ytd.opex, kind: 'total' as const },
    ]
  }, [L])
  const closeDone = close.filter((c) => c.done).length
  const variance = shifts.filter((s) => s.status !== 'approved').reduce((a, s) => a + shiftVariance(s), 0)

  return (
    <div className="space-y-6">
      <motion.section initial={{ opacity: 0, y: 20, rotateX: -8 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ type: 'spring', stiffness: 90, damping: 16 }} style={{ transformPerspective: 1400 }} className="slab beam relative overflow-hidden !rounded-[30px] p-6 md:p-8">
        <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(60% 120% at 100% 0%, rgba(233,67,18,.35), transparent 60%), radial-gradient(40% 80% at 0% 100%, rgba(188,0,7,.25), transparent 60%)' }} />
        <div className="relative grid items-center gap-8 xl:grid-cols-[1.25fr_1fr]">
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <Badge tone="brand"><Sparkles className="size-3" />{ME.code} · {L('Xisaabiye Sare', 'Senior Accountant')}</Badge>
              <Badge tone="success"><Clock className="size-3" />{L('Muddada furan', 'Open period')}: Dec 2026</Badge>
              {liveAccounts && <Badge tone="success" dot>Supabase DB · {liveAccounts.total} accounts</Badge>}
              <Badge tone="neutral"><CalendarDays className="size-3" />{new Date(2026, 11, 18).toLocaleDateString(L('so-SO', 'en-GB'), { weekday: 'long', day: 'numeric', month: 'long' })}</Badge>
            </div>
            <h1 className="font-display text-3xl font-bold tracking-tight md:text-[42px] md:leading-[1.05]">{greet}{acctName ? <>, <span className="text-gradient">{acctName}</span></> : null} 📒</h1>
            <p className="mt-2 max-w-xl text-sm text-muted md:text-base">{L(`Buugaagtu waa isku dheelitiran yihiin. Xiritaanka Disembar: ${closeDone}/${close.length} hawl ayaa dhammaatay — ${queue.reduce((a, q) => a + q.n, 0)} shay ayaa ku sugaya.`, `Your books are in balance. December close: ${closeDone}/${close.length} tasks done — ${queue.reduce((a, q) => a + q.n, 0)} items are waiting on you.`)}</p>
            <div className="mt-6 flex flex-wrap items-end gap-8">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-[.18em] text-muted">{L('Faa’iidada saafiga ah · YTD 2026', 'Net profit · YTD 2026')}</div>
                <div className="mono text-5xl font-extrabold tracking-tight md:text-6xl"><AnimatedNumber value={netYtd} format={(n) => fmtUSD(n)} /></div>
                <div className="mt-2 flex items-center gap-2 text-sm"><Badge tone="success"><TrendingUp className="size-3" />{((netYtd / revenue) * 100).toFixed(1)}% {L('faa’iido', 'margin')}</Badge><span className="text-muted">{L('dakhli', 'on revenue of')} <b className="mono text-fg">{fmtUSD(revenue)}</b></span></div>
              </div>
              <div className="flex gap-6 pb-2">
                <div><div className="text-[10px] font-bold uppercase tracking-wider text-muted">{L('Lacag & bangi', 'Cash & bank')}</div><div className="mono text-2xl font-bold">{fmtCompact(cash)}</div></div>
                <div><div className="text-[10px] font-bold uppercase tracking-wider text-muted">{L('Shaqo-raasumaal', 'Working capital')}</div><div className="mono text-2xl font-bold text-success">{fmtCompact(cash + ar - ap)}</div></div>
                <div><div className="text-[10px] font-bold uppercase tracking-wider text-muted">{L('Saamiga lacagta', 'Current ratio')}</div><div className="mono text-2xl font-bold">{((cash + ar + bal('1210') + bal('1220')) / liab).toFixed(1)}×</div></div>
              </div>
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              <Button variant="primary" size="lg" onClick={() => setJOpen(true)}><BookPlus />{L('Journal cusub', 'New journal')}</Button>
              <Button size="lg" onClick={() => nav('/accountant/expenses?new=1')}><Receipt />{L('Kharash', 'Expense')}</Button>
              <Button size="lg" onClick={() => nav('/accountant/payments?tab=shifts')}><Scale />{L('Isku-dheelitir', 'Reconcile')}</Button>
              <Button size="lg" onClick={() => nav('/accountant/reports')}><FileBarChart />{L('Warbixino', 'Reports')}</Button>
            </div>
          </div>
          <div className="relative">
            <div className="mb-1 text-center text-[11px] font-bold uppercase tracking-[.2em] text-muted">{L('Isla’egta xisaabaadka', 'The accounting equation')}</div>
            <EquationTowers assets={assets} liabilities={liab} equity={equity} labels={[L('Hanti', 'Assets'), L('Deyn', 'Liabilities'), L('Raasumaal', 'Equity')]} />
          </div>
        </div>
      </motion.section>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard index={0} label={L('Dakhliga Dis (MTD)', 'Revenue · Dec MTD')} value={dec.revenue} format={(n) => fmtUSD(n)} icon={<TrendingUp />} delta={+(((dec.revenue / 18) / (nov.revenue / 30) - 1) * 100).toFixed(1)} spark={dailyCash.slice(-14).map((d, i) => ({ i, v: d.inflow }))} foot={<span>{L('celcelis maalinle vs Nof', 'daily run-rate vs Nov')}</span>} />
        <KpiCard index={1} label={L('Kharashaadka (MTD)', 'Expenses · Dec MTD')} value={dec.cogs + dec.opex} format={(n) => fmtUSD(n)} icon={<TrendingDown />} tone="c-danger" spark={dailyCash.slice(-14).map((d, i) => ({ i, v: d.outflow }))} sparkColor="#FF4D6A" foot={<span>COGS {fmtCompact(dec.cogs)} · Opex {fmtCompact(dec.opex)}</span>} />
        <KpiCard index={2} label={L('Faa’iido saafi (MTD)', 'Net profit · Dec MTD')} value={dec.net} format={(n) => fmtUSD(n)} icon={<Sparkles />} tone="c-success" delta={dec.margin - nov.margin} sparkColor="#22D39A" spark={monthlyPL.map((m, i) => ({ i, v: m.net }))} foot={<span>{dec.margin}% {L('faa’iido', 'net margin')}</span>} />
        <KpiCard index={3} label={L('Lacag, bangi & EVC', 'Cash, bank & mobile')} value={cash} format={(n) => fmtUSD(n)} icon={<Wallet />} tone="c-info" foot={<span>{WALLETS.length} {L('xisaab', 'accounts')} · EVC {fmtCompact(bal('1020'))} · Bank {fmtCompact(bal('1030') + bal('1031'))}</span>} />
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title={L('Dakhli vs Kharash vs Faa’iido', 'Revenue vs costs vs net profit')} subtitle={L('2026 · USD · Dis waa ilaa 18-ka', '2026 · USD · Dec is month-to-date')} icon={<FileBarChart />}
            action={<PillTabs id="dr" size="sm" value={range} onChange={setRange} items={[{ value: '6m', label: '6M' }, { value: '12m', label: '12M' }]} />} />
          <ResponsiveContainer width="100%" height={300}>
            <ComposedChart data={chart} margin={{ top: 10, right: 8, left: -8, bottom: 0 }} barGap={2}>
              <defs>
                <linearGradient id="g-rev" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FC8321" /><stop offset="1" stopColor="#BC0007" /></linearGradient>
                <linearGradient id="g-cost" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5B9BFF" stopOpacity={0.9} /><stop offset="1" stopColor="#2350B8" stopOpacity={0.7} /></linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
              <XAxis dataKey="m" tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)', fontSize: 11 }} />
              <YAxis tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)', fontSize: 11 }} tickFormatter={(v) => fmtCompact(v)} />
              <Tooltip content={<ChartTooltip money />} cursor={{ fill: 'rgba(252,131,33,.06)' }} />
              <Legend iconType="circle" wrapperStyle={{ fontSize: 12, color: 'var(--muted)' }} />
              <Bar dataKey="revenue" name={L('Dakhli', 'Revenue')} fill="url(#g-rev)" radius={[4, 4, 0, 0]} maxBarSize={22} />
              <Bar dataKey="costs" name={L('Kharash (COGS+Opex)', 'Costs (COGS+Opex)')} fill="url(#g-cost)" radius={[4, 4, 0, 0]} maxBarSize={22} />
              <Line dataKey="net" name={L('Faa’iido saafi', 'Net profit')} type="monotone" stroke="#22D39A" strokeWidth={2} dot={{ r: 4, fill: '#22D39A', stroke: 'var(--surface-2)', strokeWidth: 2 }} />
            </ComposedChart>
          </ResponsiveContainer>
        </Card>

        <Card>
          <CardHeader title={L('Hawlaha ku sugaya', 'Waiting on you')} subtitle={L('Guji si aad u furto', 'Click to jump in')} icon={<AlertTriangle />} />
          <div className="space-y-2">
            {queue.map((q) => (
              <button key={q.en} onClick={() => nav(q.to)} className="group flex w-full items-center gap-3 rounded-2xl border border-line bg-surface-3/60 p-3 text-left transition hover:-translate-y-0.5 hover:border-accent/40 cursor-pointer">
                <div className={cn('cube size-10 shrink-0 [&_svg]:size-4', q.tone)}><q.icon /></div>
                <span className="flex-1 text-sm font-medium">{L(q.so, q.en)}</span>
                <span className={cn('mono grid h-7 min-w-7 place-items-center rounded-lg px-2 text-sm font-bold', q.n ? 'bg-accent/15 text-accent' : 'bg-success/15 text-success')}>{q.n || <CheckCircle2 className="size-4" />}</span>
                <ArrowRight className="size-4 text-muted transition group-hover:translate-x-1 group-hover:text-accent" />
              </button>
            ))}
          </div>
          <div className="mt-4 rounded-2xl border border-line p-3">
            <div className="flex items-center justify-between text-xs"><span className="flex items-center gap-1.5 font-semibold"><LockKeyhole className="size-3.5 text-accent" />{L('Xiritaanka Dis', 'Dec close')}</span><span className="mono text-muted">{closeDone}/{close.length}</span></div>
            <Meter value={closeDone} max={close.length} className="mt-2" />
          </div>
        </Card>
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title={L('Buundada Faa’iidada (P&L) · YTD', 'Profit bridge (P&L) · YTD')} subtitle={L('Dakhli → COGS → kharashaadka → faa’iido saafi', 'Revenue → COGS → operating costs → net profit')} icon={<TrendingUp />} action={<Button size="sm" onClick={() => nav('/accountant/reports?r=pl')}>P&L <ArrowRight /></Button>} />
          <Waterfall3D steps={steps} />
        </Card>
        <Card>
          <CardHeader title={L('Deymaha: la leeyahay vs lagu leeyahay', 'Receivables vs payables')} subtitle={L('AR vs AP · hadda', 'AR vs AP · today')} icon={<HandCoins />} />
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center"><Tank value={Math.round((ar / Math.max(ar, ap)) * 100)} tone="success" label={<span className="mono">{fmtCompact(ar)}</span>} sub="AR" height={150} /><div className="mt-2 text-xs text-muted">{L('Macaamiisha', 'Customers owe us')}</div><div className="mt-1 text-xs font-semibold text-danger">{fmtUSD(arOver)} {L('dib u dhac', 'overdue')}</div></div>
            <div className="text-center"><Tank value={Math.round((ap / Math.max(ar, ap)) * 100)} tone="danger" label={<span className="mono">{fmtCompact(ap)}</span>} sub="AP" height={150} /><div className="mt-2 text-xs text-muted">{L('Alaab-qeybiyeyaasha', 'We owe suppliers')}</div><div className="mt-1 text-xs font-semibold text-warning">{fmtUSD(apSoon)} {L('7 maalmood gudahood', 'due ≤ 7 days')}</div></div>
          </div>
          <div className="mt-4 flex items-center justify-between rounded-2xl bg-surface-3 p-3 text-sm"><span className="text-muted">{L('Farqiga (AR − AP)', 'Net position (AR − AP)')}</span><Money v={ar - ap} sign className="text-base font-bold" digits={0} /></div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <Button size="sm" onClick={() => nav('/accountant/payments?tab=ar')}><HandCoins />{L('Ururi', 'Collect')}</Button>
            <Button size="sm" onClick={() => nav('/accountant/payments?tab=ap')}><Truck />{L('Bixi', 'Pay')}</Button>
          </div>
        </Card>
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <Card>
          <CardHeader title={L('Haraaga lacagta & bangiga', 'Cash & bank balances')} subtitle={L('Bangi, EVC, Zaad, eDahab, khasnado', 'Banks, EVC, Zaad, eDahab, drawers')} icon={<Landmark />} action={<Button size="sm" variant="ghost" onClick={() => nav('/accountant/banking')}><ArrowRight /></Button>} />
          <div className="space-y-3">
            {WALLETS.map((w) => {
              const v = bal(w.code)
              return (
                <div key={w.code} className="flex items-center gap-3">
                  <div className="grid size-9 shrink-0 place-items-center rounded-xl text-[10px] font-extrabold text-white" style={{ background: `linear-gradient(135deg, ${w.grad[0]}, ${w.grad[1]})`, boxShadow: `0 2px 0 ${w.grad[0]}` }}>{w.logo}</div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between text-sm"><span className="truncate font-medium">{w.name}</span><span className="mono font-bold">{fmtUSD(v)}</span></div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface-3"><motion.div initial={{ width: 0 }} animate={{ width: `${(v / cash) * 100}%` }} transition={{ duration: 1 }} className="h-full rounded-full" style={{ background: `linear-gradient(90deg, ${w.grad[0]}, ${w.grad[1]})` }} /></div>
                  </div>
                </div>
              )
            })}
          </div>
        </Card>
        <Card>
          <CardHeader title={L('Socodka lacagta · 30 maalmood', 'Cash flow · 30 days')} subtitle={L('Soo gal vs ka bax', 'Inflow vs outflow')} icon={<Wallet />} />
          <ResponsiveContainer width="100%" height={230}>
            <AreaChart data={dailyCash} margin={{ top: 6, right: 4, left: -18, bottom: 0 }}>
              <defs>
                <linearGradient id="ci" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#22D39A" stopOpacity={0.45} /><stop offset="1" stopColor="#22D39A" stopOpacity={0} /></linearGradient>
                <linearGradient id="co" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FF4D6A" stopOpacity={0.35} /><stop offset="1" stopColor="#FF4D6A" stopOpacity={0} /></linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
              <XAxis dataKey="d" tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)', fontSize: 10 }} interval={5} />
              <YAxis tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)', fontSize: 10 }} tickFormatter={(v) => fmtCompact(v)} />
              <Tooltip content={<ChartTooltip money />} />
              <Legend iconType="circle" wrapperStyle={{ fontSize: 11 }} />
              <Area dataKey="inflow" name={L('Soo gal', 'Inflow')} type="monotone" stroke="#22D39A" strokeWidth={2} fill="url(#ci)" />
              <Area dataKey="outflow" name={L('Ka bax', 'Outflow')} type="monotone" stroke="#FF4D6A" strokeWidth={2} fill="url(#co)" />
            </AreaChart>
          </ResponsiveContainer>
        </Card>
        <Card>
          <CardHeader title={L('Journal-yadii u dambeeyay', 'Latest journal entries')} subtitle={`${journals.length} ${L('guud ahaan', 'total')}`} icon={<BookText />} action={<Button size="sm" variant="ghost" onClick={() => nav('/accountant/journals')}><ArrowRight /></Button>} />
          <div className="space-y-1">
            {journals.slice(0, 7).map((j) => (
              <button key={j.id} onClick={() => nav(`/accountant/journals?id=${j.id}`)} className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left hover:bg-surface-3 cursor-pointer">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2"><span className="mono text-xs font-bold text-accent">{j.id}</span><SourceBadge s={j.source} /></div>
                  <div className="truncate text-xs text-muted">{j.memo} · {accName(j.lines[0]!.account)}</div>
                </div>
                <div className="text-right"><div className="mono text-sm font-semibold">{fmtUSD(j.lines.reduce((a, l) => a + l.debit, 0))}</div>{j.status !== 'posted' && <StatusBadge status={j.status} />}</div>
              </button>
            ))}
          </div>
          {variance !== 0 && <div className="mt-3 flex items-center gap-2 rounded-xl border border-warning/30 bg-warning/10 p-2.5 text-xs text-warning"><AlertTriangle className="size-4" />{L('Farqiga shift-yada furan', 'Open shift variance')}: <b className="mono">{fmtUSD(variance, 2)}</b></div>}
        </Card>
      </div>
      <JournalDialog open={jOpen} onOpenChange={setJOpen} />
    </div>
  )
}
