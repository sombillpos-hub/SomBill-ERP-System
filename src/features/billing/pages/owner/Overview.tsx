import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ArrowRight, CalendarClock, CircleDollarSign, CreditCard, FlaskConical, Gauge, KeyRound, LayoutDashboard, PiggyBank, Receipt, RefreshCcw, Rocket, Undo2, Wallet, XCircle } from 'lucide-react'
import { Card, CardHeader, ChartTooltip, KpiCard, PageHeader, Tilt3D } from '@billing/components/three'
import { Badge, Button, StatusBadge, Switch } from '@billing/components/ui/primitives'
import { Dialog } from '@billing/components/ui/overlays'
import { MethodCard, PlanCrystal, RenewalDial, UsageOrb } from '@billing/components/billing/viz'
import { LIMIT_META, TENANT, planById, priceOf, spendSeries, type LimitKey } from '@billing/data/billing'
import { useBilling, daysLeft, PERIOD_END, type TenantStatus } from '@billing/store/billing'
import { useUI } from '@billing/store/ui'
import { useL } from '@billing/i18n'
import { fmtUSD } from '@billing/lib/utils'

const ORBS: LimitKey[] = ['branches', 'users', 'products', 'storageGb', 'whatsapp', 'terminals']

export default function OverviewPage() {
  const L = useL()
  const lang = useUI((s) => s.lang)
  const nav = useNavigate()
  const s = useBilling()
  const p = planById(s.planId)
  const next = s.nextInvoice()
  const spend = useMemo(() => spendSeries(s.invoices), [s.invoices])
  const paidYtd = s.invoices.filter((i) => i.status === 'paid' && i.issued.startsWith('2026')).reduce((a, b) => a + b.total, 0)
  const def = s.methods.find((m) => m.isDefault)
  const activeLic = s.licenses.filter((l) => l.status === 'active').length
  const [cancelOpen, setCancelOpen] = useState(false)

  return (
    <div className="space-y-5">
      <PageHeader crumbs={[TENANT.name, L('Biilasha', 'Billing')]} title={L('Rukunkaaga SomBill', 'Your SomBill subscription')} subtitle={L('Qorshaha, liisamada laamaha, isticmaalka iyo biilasha — hal meel.', 'Plan, branch licenses, usage and invoices — all in one place.')} icon={<LayoutDashboard />}
        actions={<><Button onClick={() => nav('/billing/invoices')}><Receipt />{L('Biilasha', 'Invoices')}</Button><Button variant="primary" onClick={() => nav('/billing/plans')}><Rocket />{L('Beddel qorshaha', 'Change plan')}</Button></>} />

      {/* Hero */}
      <div className="grid gap-5 xl:grid-cols-[1.35fr_1fr]">
        <Tilt3D max={4}>
          <div className="slab beam relative overflow-hidden !rounded-[28px] p-6">
            <div className="pointer-events-none absolute -left-20 -top-24 size-80 rounded-full opacity-50 blur-3xl" style={{ background: p.color }} />
            <div className="relative grid items-center gap-6 md:grid-cols-[170px_1fr_190px]" style={{ transform: 'translateZ(30px)' }}>
              <PlanCrystal plan={p} size={170} />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={s.status} />
                  <Badge tone="neutral" className="mono">{s.cycle === 'monthly' ? L('Bille', 'Monthly') : L('Sanadle', 'Yearly')}</Badge>
                  {s.cancelAtPeriodEnd && <Badge tone="danger">{L('Waa la joojinayaa', 'Cancels')} {PERIOD_END}</Badge>}
                </div>
                <h2 className="mt-2 font-display text-4xl font-extrabold tracking-tight">{L(p.so, p.name)}</h2>
                <p className="text-sm text-muted">{L(p.taglineSo, p.tagline)}</p>
                <div className="mt-4 flex items-end gap-2">
                  <span className="mono text-4xl font-extrabold">{fmtUSD(priceOf(p, s.cycle))}</span>
                  <span className="mb-1 text-sm text-muted">/{s.cycle === 'monthly' ? L('bil', 'mo') : L('sano', 'yr')}</span>
                  {s.recurring() > 0 && <span className="mb-1 ml-2 rounded-lg bg-surface-3 px-2 py-0.5 text-xs text-fg-2">+ {fmtUSD(s.recurring())} {L('dheeri', 'add-ons')}</span>}
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button size="sm" onClick={() => nav('/billing/addons')}><KeyRound />{L('Dheeri & liisamo', 'Add-ons & licenses')}</Button>
                  {s.cancelAtPeriodEnd
                    ? <Button size="sm" variant="success" onClick={() => { s.resume(); toast.success(L('Rukunka waa la sii wadaa', 'Subscription resumed')) }}><Undo2 />{L('Sii wad', 'Resume')}</Button>
                    : <Button size="sm" variant="ghost" onClick={() => setCancelOpen(true)}><XCircle />{L('Jooji rukunka', 'Cancel plan')}</Button>}
                </div>
              </div>
              <div className="grid place-items-center">
                {s.status === 'trialing'
                  ? <RenewalDial left={s.trialLeft} total={p.trialDays} label={L('maalmood tijaabo', 'trial days left')} sub={L('Kaarka looma baahna', 'No card needed')} />
                  : <RenewalDial left={daysLeft()} total={31} label={L('maalmood ilaa', 'days to renewal')} sub={PERIOD_END} />}
              </div>
            </div>
            {s.scheduled && (
              <div className="relative mt-5 flex flex-wrap items-center gap-3 rounded-2xl border border-warning/30 bg-warning/10 px-4 py-3 text-sm">
                <CalendarClock className="size-4 text-warning" />
                <span className="flex-1">{L(`Qorshaha wuxuu u beddelmayaa ${planById(s.scheduled.planId).so} ${PERIOD_END}.`, `Switching to ${planById(s.scheduled.planId).name} on ${PERIOD_END}.`)}</span>
                <Button size="sm" onClick={() => { s.cancelScheduled(); toast(L('Isbeddelka waa la joojiyay', 'Scheduled change cancelled')) }}>{L('Jooji isbeddelka', 'Keep current plan')}</Button>
              </div>
            )}
          </div>
        </Tilt3D>

        <Card className="flex flex-col">
          <CardHeader title={L('Biilka xiga', 'Next invoice')} subtitle={`${L('Taariikhda', 'Date')}: ${next.date}`} icon={<CalendarClock />} action={<Badge tone="brand" className="mono">{fmtUSD(next.total, 2)}</Badge>} />
          <div className="flex-1 space-y-2">
            {next.lines.map((l, i) => (
              <div key={i} className="flex items-center justify-between rounded-xl bg-surface-3 px-3 py-2 text-sm"><span className="truncate">{lang === 'so' ? l.so : l.en}{l.qty > 1 && <span className="mono text-muted"> ×{l.qty}</span>}</span><span className={`mono font-semibold ${l.amount < 0 ? 'text-success' : ''}`}>{fmtUSD(l.amount, 2)}</span></div>
            ))}
            {s.credit > 0 && <div className="flex items-center justify-between rounded-xl border border-success/25 bg-success/10 px-3 py-2 text-sm text-success"><span>{L('Deyn akoon (credit)', 'Account credit applied')}</span><span className="mono font-semibold">−{fmtUSD(s.credit, 2)}</span></div>}
          </div>
          <div className="mt-4 flex items-center gap-3 rounded-2xl border border-line bg-surface-3 p-3">
            {def && <MethodCard kind={def.kind} label={def.label} compact className="w-36 shrink-0" />}
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold">{L('Bixin otomaatig ah', 'Autopay')}</div>
              <div className="text-xs text-muted">{s.autopay ? L('Waxaan ka jaraynaa habka default-ka', 'We charge your default method') : L('Waxaad heli doontaa xasuusin WhatsApp', 'You will get a WhatsApp reminder')}</div>
            </div>
            <Switch checked={s.autopay} onCheckedChange={(v) => { s.setAutopay(v); toast.success(v ? L('Autopay waa shiday', 'Autopay on') : L('Autopay waa demiyay', 'Autopay off')) }} />
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-2 gap-5 xl:grid-cols-4">
        <KpiCard index={0} label={L('Bishan', 'This month')} value={next.total} format={(n) => fmtUSD(n, 2)} icon={<CircleDollarSign />} foot={L('Qiyaasta cusboonaysiinta', 'Estimated renewal')} />
        <KpiCard index={1} label={L('La bixiyay 2026', 'Paid in 2026')} value={paidYtd} format={(n) => fmtUSD(n, 2)} icon={<Wallet />} tone="c-success" delta={6.4} />
        <KpiCard index={2} label={L('Deyn akoon', 'Account credit')} value={s.credit} format={(n) => fmtUSD(n, 2)} icon={<PiggyBank />} tone="c-violet" foot={L('Laga jari doono biilka xiga', 'Applied to next invoice')} />
        <KpiCard index={3} label={L('Liisamo firfircoon', 'Active licenses')} value={activeLic} format={(n) => `${n} / ${s.licenses.length}`} icon={<KeyRound />} tone="c-info" foot={<Link to="/billing/licenses" className="text-accent">{L('Maamul liisamada', 'Manage licenses')} →</Link>} />
      </div>

      <Card>
        <CardHeader title={L('Isticmaalka vs xadka qorshaha', 'Usage vs plan limits')} subtitle={L('Bishan · cusboonaysiin toos ah', 'This month · live')} icon={<Gauge />} action={<Button size="sm" onClick={() => nav('/billing/usage')}>{L('Faahfaahin', 'Details')}<ArrowRight /></Button>} />
        <div className="grid grid-cols-2 gap-6 py-2 sm:grid-cols-3 xl:grid-cols-6">
          {ORBS.map((k, i) => (
            <motion.div key={k} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
              <UsageOrb value={s.used(k)} max={s.limit(k)} label={L(LIMIT_META[k].so, LIMIT_META[k].en)} sub={`${s.used(k).toLocaleString('en-US')}${s.limit(k) === null ? '' : ` / ${s.limit(k)!.toLocaleString('en-US')}`}`} />
            </motion.div>
          ))}
        </div>
      </Card>

      <div className="grid gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title={L('Kharashka SomBill', 'SomBill spend')} subtitle={L('12-kii bilood ee la soo dhaafay', 'Last 12 months')} icon={<CreditCard />} />
          <div className="h-64">
            <ResponsiveContainer>
              <BarChart data={spend} margin={{ left: -14 }}>
                <defs><linearGradient id="sp" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#FC8321" /><stop offset="100%" stopColor="#BC0007" /></linearGradient></defs>
                <CartesianGrid vertical={false} strokeDasharray="3 6" />
                <XAxis dataKey="m" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}`} />
                <Tooltip content={<ChartTooltip money />} />
                <Bar dataKey="v" name={L('La bixiyay', 'Paid')} radius={[10, 10, 3, 3]}>{spend.map((_, i) => <Cell key={i} fill={i === spend.length - 1 ? 'url(#sp)' : 'rgba(233,67,18,.45)'} />)}</Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card>
          <CardHeader title={L('Biilashii ugu dambeeyay', 'Recent invoices')} icon={<Receipt />} action={<Link to="/billing/invoices" className="text-xs font-semibold text-accent">{L('Dhammaan', 'All')} →</Link>} />
          <div className="space-y-2">
            {s.invoices.slice(0, 5).map((i) => (
              <button key={i.id} onClick={() => nav(`/billing/invoices?id=${i.id}`)} className="flex w-full items-center gap-3 rounded-xl border border-line bg-surface-3 px-3 py-2.5 text-left hover:border-line-strong cursor-pointer">
                <div className="cube size-8 shrink-0 [&_svg]:size-4"><Receipt /></div>
                <div className="min-w-0 flex-1"><div className="mono truncate text-sm font-semibold">{i.number}</div><div className="mono text-[11px] text-muted">{i.issued}</div></div>
                <div className="text-right"><div className="mono text-sm font-bold">{fmtUSD(i.total, 2)}</div><StatusBadge status={i.status} /></div>
              </button>
            ))}
          </div>
        </Card>
      </div>

      <DemoStates />

      <Dialog open={cancelOpen} onOpenChange={setCancelOpen} title={L('Ma hubtaa inaad joojinayso?', 'Cancel your subscription?')} icon={<XCircle />}
        description={L(`Wax walba way sii shaqeynayaan ilaa ${PERIOD_END}. Kadib akoonku wuxuu noqonayaa akhris-kaliya; xogtaada 90 maalmood ayaa la kaydinayaa.`, `Everything keeps working until ${PERIOD_END}. After that the account becomes read-only; your data is kept for 90 days.`)}
        footer={<><Button onClick={() => setCancelOpen(false)}>{L('Sii hayso', 'Keep my plan')}</Button><Button variant="danger" onClick={() => { s.cancel(); setCancelOpen(false); toast(L('Rukunka waa la joojin doonaa dhammaadka muddada', 'Plan will cancel at period end')) }}>{L('Haa, jooji', 'Yes, cancel')}</Button></>}>
        <div className="grid grid-cols-2 gap-2 text-sm">
          {[L('Downgrade u samee Bilow ($29)', 'Downgrade to Starter ($29)'), L('Hakad 1 bil (bilaash)', 'Pause 1 month (free)')].map((x, i) => (
            <button key={x} onClick={() => { setCancelOpen(false); if (i === 0) nav('/billing/plans?highlight=starter'); else toast.success(L('Rukunka waa la hakiyay 30 maalmood', 'Subscription paused for 30 days')) }} className="rounded-xl border border-line bg-surface-3 p-3 text-left hover:border-accent/40 cursor-pointer"><RefreshCcw className="mb-1 size-4 text-accent" />{x}</button>
          ))}
        </div>
      </Dialog>
    </div>
  )
}

/** Lets reviewers flip the tenant between trial / active / past-due / suspended to see each state. */
function DemoStates() {
  const L = useL()
  const status = useBilling((s) => s.status)
  const set = useBilling((s) => s.setScenario)
  const nav = useNavigate()
  const items: { v: TenantStatus; en: string; so: string }[] = [
    { v: 'trialing', en: 'Free trial', so: 'Tijaabo bilaash' }, { v: 'active', en: 'Active', so: 'Firfircoon' },
    { v: 'past_due', en: 'Payment failed', so: 'Lacag fashilantay' }, { v: 'suspended', en: 'Suspended', so: 'La hakiyay' },
  ]
  return (
    <div className="slab-flat flex flex-wrap items-center gap-3 rounded-2xl border border-dashed border-line-strong p-3">
      <FlaskConical className="size-4 text-violet" />
      <span className="text-xs font-semibold text-muted">{L('Demo: xaaladda akoonka', 'Demo: account state')}</span>
      <div className="flex flex-wrap gap-1.5">
        {items.map((x) => (
          <button key={x.v} onClick={() => { set(x.v); if (x.v === 'suspended') nav('/suspended') }} className={`rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer ${status === x.v ? 'bg-brand-gradient text-white' : 'bg-surface-3 text-fg-2 hover:text-fg'}`}>{L(x.so, x.en)}</button>
        ))}
      </div>
    </div>
  )
}
