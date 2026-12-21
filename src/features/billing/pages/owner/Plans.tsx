import { Fragment, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { ArrowDown, ArrowRight, ArrowUp, CalendarClock, Check, Crown, Layers, Minus, Rocket, ShieldCheck, Sparkles, Store, Users, Package, MonitorSmartphone } from 'lucide-react'
import { AnimatedNumber, Card, CardHeader, PageHeader, Tilt3D } from '@billing/components/three'
import { Badge, Button, PillTabs } from '@billing/components/ui/primitives'
import { Dialog } from '@billing/components/ui/overlays'
import { PlanCrystal } from '@billing/components/billing/viz'
import { PayDialog } from '@billing/components/billing/flows'
import { FEATURE_MATRIX, PLANS, planById, priceOf, type Cycle, type Plan, type PlanId } from '@billing/data/billing'
import { quoteChange, useBilling, PERIOD_END } from '@billing/store/billing'
import { useUI } from '@billing/store/ui'
import { useL } from '@billing/i18n'
import { cn, fmtUSD } from '@billing/lib/utils'

const icons = { starter: Rocket, pro: Sparkles, enterprise: Crown }
const rank = (p: PlanId) => ['starter', 'pro', 'enterprise'].indexOf(p)

function PlanCard({ p, cycle, i, onPick, highlight }: { p: Plan; cycle: Cycle; i: number; onPick: () => void; highlight?: boolean }) {
  const L = useL()
  const lang = useUI((s) => s.lang)
  const cur = useBilling((s) => s.planId)
  const curCycle = useBilling((s) => s.cycle)
  const status = useBilling((s) => s.status)
  const isCur = cur === p.id && curCycle === cycle && status !== 'trialing'
  const popular = p.id === 'pro'
  const Icon = icons[p.id]
  const price = priceOf(p, cycle)
  const dir = rank(p.id) > rank(cur) ? 'up' : rank(p.id) < rank(cur) ? 'down' : cycle !== curCycle ? (cycle === 'yearly' ? 'up' : 'down') : 'same'
  const lim = (v: number | null) => (v === null ? '∞' : v.toLocaleString('en-US'))
  return (
    <motion.div initial={{ opacity: 0, y: 60, rotateX: -30 }} animate={{ opacity: 1, y: popular ? -14 : 0, rotateX: 0 }} transition={{ delay: i * 0.12, type: 'spring', stiffness: 100, damping: 15 }} style={{ transformPerspective: 1000 }}>
      <Tilt3D max={9}>
        <div className={cn('slab relative h-full overflow-hidden !rounded-[28px] p-7', (popular || highlight) && 'beam', highlight && 'ring-2 ring-accent')}>
          <div className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full opacity-60 blur-3xl" style={{ background: p.color }} />
          <div className="absolute right-5 top-5 flex flex-col items-end gap-1.5">
            {isCur && <Badge tone="success"><Check className="size-3" />{L('Qorshahaaga', 'Current plan')}</Badge>}
            {popular && !isCur && <Badge tone="brand" className="!bg-brand-gradient !text-white !border-transparent"><Sparkles className="size-3" />{L('Ugu caansan', 'Most popular')}</Badge>}
          </div>
          <div className="relative flex items-center gap-4" style={{ transform: 'translateZ(50px)' }}>
            <PlanCrystal plan={p} size={92} />
            <div>
              <div className="cube mb-2 size-9 [&_svg]:size-4" style={{ background: `linear-gradient(145deg, #FFC08A, ${p.color})` }}><Icon /></div>
              <h3 className="font-display text-2xl font-bold">{L(p.so, p.name)}</h3>
              <p className="text-sm text-muted">{L(p.taglineSo, p.tagline)}</p>
            </div>
          </div>
          <div className="relative mt-5 flex items-end gap-1" style={{ transform: 'translateZ(40px)' }}>
            <span className="mono text-5xl font-extrabold tracking-tight"><AnimatedNumber value={price} format={(n) => `$${Math.round(n)}`} /></span>
            <span className="mb-1.5 text-sm text-muted">/{cycle === 'monthly' ? L('bil', 'month') : L('sano', 'year')}</span>
          </div>
          {cycle === 'yearly' ? <div className="mt-1 text-xs font-semibold text-success">{L('Badbaadi', 'Save')} {fmtUSD(p.monthly * 12 - p.yearly)} / {L('sano', 'year')} · 2 {L('bilood bilaash', 'months free')}</div> : <div className="mt-1 text-xs text-muted">{p.trialDays} {L('maalmood tijaabo bilaash ah', 'day free trial')}</div>}
          <div className="relative mt-5 grid grid-cols-2 gap-2" style={{ transform: 'translateZ(30px)' }}>
            {[{ i: Store, l: L('Laamo', 'Branches'), v: lim(p.limits.branches) }, { i: Users, l: L('Isticmaale', 'Users'), v: lim(p.limits.users) }, { i: Package, l: L('Alaab', 'Products'), v: lim(p.limits.products) }, { i: MonitorSmartphone, l: 'POS', v: lim(p.limits.terminals) }].map((x) => (
              <div key={x.l} className="rounded-xl border border-line bg-surface-3/70 p-2.5">
                <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-muted"><x.i className="size-3" />{x.l}</div>
                <div className="mono mt-0.5 text-sm font-bold">{x.v}</div>
              </div>
            ))}
          </div>
          <ul className="relative mt-5 space-y-2.5" style={{ transform: 'translateZ(20px)' }}>
            {p.features.map((f) => <li key={f.en} className="flex items-center gap-2.5 text-sm"><span className="grid size-5 shrink-0 place-items-center rounded-full bg-success/15 text-success"><Check className="size-3" /></span>{lang === 'so' ? f.so : f.en}</li>)}
          </ul>
          <div className="relative mt-6" style={{ transform: 'translateZ(30px)' }}>
            {isCur ? <Button className="w-full" disabled><Check />{L('Qorshahaaga hadda', 'Your current plan')}</Button>
              : <Button className="w-full" size="lg" variant={dir === 'up' || status === 'trialing' ? 'primary' : 'secondary'} onClick={onPick}>
                {status === 'trialing' ? <><Rocket />{L('Dooro qorshahan', 'Choose this plan')}</> : dir === 'up' ? <><ArrowUp />{L('Kor u qaad', 'Upgrade')}</> : <><ArrowDown />{L('Hoos u dhig', 'Downgrade')}</>}
              </Button>}
          </div>
        </div>
      </Tilt3D>
    </motion.div>
  )
}

export default function PlansPage() {
  const L = useL()
  const lang = useUI((s) => s.lang)
  const nav = useNavigate()
  const [params] = useSearchParams()
  const s = useBilling()
  const [cycle, setCycle] = useState<Cycle>(s.cycle)
  const [target, setTarget] = useState<PlanId | null>(null)
  const [payOpen, setPayOpen] = useState(false)
  const from = planById(s.planId)
  const to = target ? planById(target) : null
  const q = target ? quoteChange({ planId: s.planId, cycle: s.cycle }, { planId: target, cycle }, s.recurring()) : null
  const trial = s.status === 'trialing'
  const dueNow = trial && to ? priceOf(to, cycle) : q?.dueNow ?? 0
  const payLines = trial && to ? [{ en: `${to.name} — first ${cycle === 'monthly' ? 'month' : 'year'}`, so: `${to.so} — ${cycle === 'monthly' ? 'bisha koowaad' : 'sanadka koowaad'}`, qty: 1, unit: dueNow, amount: dueNow }] : q?.lines ?? []

  return (
    <div>
      <PageHeader crumbs={[L('Biilasha', 'Billing'), L('Qorshayaasha', 'Plans')]} title={L('Dooro qorshaha ku habboon', 'Pick the plan that fits')} subtitle={L('Kor u qaad hadda (qiimaha waa la qaybinayaa), hoos u dhig dhammaadka muddada. Xog lama tirtiro.', 'Upgrade now (prorated), downgrade at period end. No data is ever lost.')} icon={<Layers />}
        actions={<PillTabs id="cycle" value={cycle} onChange={setCycle} items={[{ value: 'monthly', label: L('Bille', 'Monthly') }, { value: 'yearly', label: <span className="flex items-center gap-1.5">{L('Sanadle', 'Yearly')} <span className="rounded bg-success/20 px-1 text-[10px] text-success">−17%</span></span> }]} />} />

      <div className="mb-8 grid items-start gap-6 pt-4 lg:grid-cols-3">
        {PLANS.map((p, i) => <PlanCard key={p.id} p={p} i={i} cycle={cycle} highlight={params.get('highlight') === p.id} onPick={() => setTarget(p.id)} />)}
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2 !p-0 overflow-hidden">
          <div className="p-5 pb-2"><CardHeader title={L('Isbarbardhig buuxa', 'Full comparison')} icon={<Layers />} /></div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] text-sm">
              <thead><tr className="border-b border-line"><th className="px-5 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-muted">{L('Astaan', 'Feature')}</th>{PLANS.map((p) => <th key={p.id} className="px-5 py-3 text-center font-display text-sm font-semibold" style={{ color: p.color }}>{L(p.so, p.name)}{p.id === s.planId && <span className="ml-1 text-[10px] text-success">●</span>}</th>)}</tr></thead>
              <tbody>
                {FEATURE_MATRIX.map((g) => (
                  <Fragment key={g.group.en}>
                    <tr><td colSpan={4} className="bg-surface-3/70 px-5 py-2 text-[10px] font-bold uppercase tracking-[.18em] text-accent">{lang === 'so' ? g.group.so : g.group.en}</td></tr>
                    {g.rows.map((r) => (
                      <tr key={r.en} className="border-b border-line hover:bg-surface-3/50">
                        <td className="px-5 py-2.5">{lang === 'so' ? r.so : r.en}</td>
                        {r.v.map((v, i) => <td key={i} className="px-5 py-2.5 text-center">{v === true ? <span className="inline-grid size-6 place-items-center rounded-full bg-success/15 text-success"><Check className="size-3.5" /></span> : v === false ? <Minus className="mx-auto size-4 text-muted/50" /> : <span className="mono font-semibold">{v}</span>}</td>)}
                      </tr>
                    ))}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        <Card>
          <CardHeader title={L('Sida biilku u shaqeeyo', 'How billing works')} icon={<ShieldCheck />} />
          <div className="space-y-3 text-sm">
            {[
              [L('Kor-u-qaad degdeg ah', 'Instant upgrades'), L('Waxaad bixinaysaa kaliya maalmaha harsan; waqtiga aan la isticmaalin waa credit.', 'You pay only for the days left; unused time becomes credit.')],
              [L('Hoos-u-dhig dhammaadka muddada', 'Downgrades at period end'), L('Wax walba way sii shaqeynayaan ilaa taariikhda cusboonaysiinta.', 'Everything keeps working until your renewal date.')],
              [L('Liisan laan kasta', 'Per-branch licensing'), L('Laan kasta waxay leedahay fure liisan iyo qalab POS ah oo ku xiran.', 'Each branch has its own license key and paired POS devices.')],
              [L('Lacag-bixin maxalli ah', 'Local payments'), 'EVC Plus · Zaad · e-Dahab · Sahal · Visa/Mastercard · ' + L('Bangi', 'Bank')],
            ].map(([a, b], i) => (
              <div key={i} className="flex gap-3 rounded-xl bg-surface-3 p-3"><span className="mono grid size-6 shrink-0 place-items-center rounded-lg bg-brand-gradient text-[11px] font-bold text-white">{i + 1}</span><div><div className="font-semibold">{a}</div><div className="text-xs text-muted">{b}</div></div></div>
            ))}
          </div>
        </Card>
      </div>

      <Dialog open={!!target && !payOpen} onOpenChange={(v) => !v && setTarget(null)} className="max-w-2xl" icon={q?.kind === 'downgrade' ? <ArrowDown /> : <Rocket />}
        title={trial ? L('Bilow rukunkaaga', 'Start your subscription') : q?.kind === 'downgrade' ? L('Jadwal hoos-u-dhig', 'Schedule a downgrade') : L('Xaqiiji kor-u-qaadka', 'Confirm upgrade')}
        description={q?.kind === 'downgrade' ? L(`Isbeddelku wuxuu dhaqan galayaa ${PERIOD_END}. Lacag hadda lagama jarayo.`, `Takes effect on ${PERIOD_END}. Nothing is charged today.`) : L('Waa la qaybiyay ilaa taariikhda cusboonaysiinta.', 'Prorated to your renewal date.')}
        footer={<><Button onClick={() => setTarget(null)}>{L('Jooji', 'Cancel')}</Button>
          {q?.kind === 'downgrade' && !trial
            ? <Button variant="primary" onClick={() => { s.changePlan(target!, cycle, 'evc'); setTarget(null); toast.success(L('Hoos-u-dhigga waa la jadwaleeyay', 'Downgrade scheduled'), { description: PERIOD_END }); nav('/billing') }}><CalendarClock />{L('Jadwal', 'Schedule')}</Button>
            : <Button variant="primary" onClick={() => setPayOpen(true)}>{L('U gudub bixinta', 'Continue to payment')} · {fmtUSD(dueNow, 2)}<ArrowRight /></Button>}</>}>
        {to && q && (
          <div>
            <div className="flex items-center justify-around rounded-2xl border border-line py-3" style={{ background: 'radial-gradient(80% 100% at 50% 100%, rgba(233,67,18,.18), transparent)' }}>
              <div className="text-center"><PlanCrystal plan={from} size={96} /><div className="mt-1 text-sm font-semibold">{L(from.so, from.name)}</div><div className="mono text-xs text-muted">{fmtUSD(priceOf(from, s.cycle))}/{s.cycle === 'monthly' ? 'mo' : 'yr'}</div></div>
              <motion.div animate={{ x: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 1.4 }}><ArrowRight className="size-8 text-accent" /></motion.div>
              <div className="text-center"><PlanCrystal plan={to} size={110} /><div className="mt-1 text-sm font-semibold">{L(to.so, to.name)}</div><div className="mono text-xs text-muted">{fmtUSD(priceOf(to, cycle))}/{cycle === 'monthly' ? 'mo' : 'yr'}</div></div>
            </div>
            {!trial && q.kind === 'upgrade' && (
              <div className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between rounded-xl bg-surface-3 px-3 py-2"><span>{lang === 'so' ? q.lines[0]!.so : q.lines[0]!.en}</span><span className="mono font-semibold">{fmtUSD(q.charge, 2)}</span></div>
                <div className="flex justify-between rounded-xl bg-success/10 px-3 py-2 text-success"><span>{lang === 'so' ? q.lines[1]!.so : q.lines[1]!.en}</span><span className="mono font-semibold">−{fmtUSD(q.credit, 2)}</span></div>
                <div className="flex justify-between rounded-xl border border-line px-3 py-2 font-bold"><span>{L('Hadda la bixinayo', 'Due today')}</span><span className="mono">{fmtUSD(q.dueNow, 2)}</span></div>
                <div className="flex justify-between px-3 text-xs text-muted"><span>{L('Cusboonaysiinta xigta', 'Next renewal')} · {PERIOD_END}</span><span className="mono">{fmtUSD(q.nextAmount, 2)}</span></div>
              </div>
            )}
            {(q.kind === 'downgrade' && !trial) && (
              <div className="mt-4 rounded-xl border border-warning/30 bg-warning/10 p-3 text-sm">
                {L('Hubi in isticmaalkaagu ku jiro xadka qorshaha cusub ka hor', 'Make sure usage fits the new plan by')} {PERIOD_END}: {to.limits.branches ?? '∞'} {L('laamood', 'branches')}, {to.limits.users ?? '∞'} {L('isticmaale', 'users')}. {L('Laamaha dheeriga ah waxay noqonayaan akhris-kaliya.', 'Extra branches become read-only.')}
              </div>
            )}
          </div>
        )}
      </Dialog>

      {to && <PayDialog open={payOpen} onOpenChange={(v) => { setPayOpen(v); if (!v) setTarget(null) }} title={`${L('Bixi', 'Pay for')} ${L(to.so, to.name)}`} lines={payLines} total={dueNow}
        onPaid={(m) => { const inv = s.changePlan(to.id, cycle, m); toast.success(L(`Hambalyo! Hadda waxaad ku jirtaa ${to.so}`, `You're now on ${to.name} 🎉`)); return inv }} />}
    </div>
  )
}
