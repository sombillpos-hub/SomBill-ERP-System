import { useState } from 'react'
import { motion } from 'framer-motion'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, Cell } from 'recharts'
import { Trophy, Coins, Target, Rocket, Wallet, Medal, BadgePercent, Sparkles, CalendarCheck } from 'lucide-react'
import { PageHeader, Card, CardHeader, ChartTooltip, AnimatedNumber, RingGauge } from '@sales/components/three'
import { Podium, Tank } from '@sales/components/three/extra'
import { Coin3D, RaceBars } from '@sales/components/three/sales'
import { Badge, StatusBadge } from '@sales/components/ui/primitives'
import { useSales, orderTotals } from '@sales/store/sales'
import { ME, TODAY, COMMISSION_PLAN, myMonthly, payouts, team } from '@sales/data/sales'
import { useL, useT } from '@sales/i18n'
import { fmtUSD } from '@sales/lib/utils'
import { UniversalExportMenu } from '@/components/shared/ExportMenu'

export default function CommissionsPage() {
  const L = useL()
  const t = useT()
  const orders = useSales((s) => s.orders)
  const m = orderTotals(orders.filter((o) => o.date.slice(0, 7) === TODAY.slice(0, 7)))
  const [extra, setExtra] = useState(8000)
  const base = m.total * 0.025
  const accel = Math.max(0, m.total - ME.monthTarget) * 0.02
  const projTotal = m.total + extra
  const projComm = projTotal * 0.025 + Math.max(0, projTotal - ME.monthTarget) * 0.02 + 50
  const q4 = myMonthly.slice(9).reduce((a, x) => a + x.sales, 0) - myMonthly[11]!.sales + m.total
  const ranked = [...team.map((x) => (x.me ? { ...x, sales: m.total } : x))].sort((a, b) => b.sales - a.sales)
  const myRank = ranked.findIndex((x) => x.me) + 1

  return (
    <div className="space-y-6">
      <PageHeader crumbs={['Sales', t('g.performance'), t('nav.commissions')]} title={t('nav.commissions')} icon={<Trophy />}
        subtitle={L('Hadafkaaga, komishanka la helay, bonus-ka iyo kaalintaada kooxda dhexdeeda.', 'Your targets, earned commission, accelerators and where you rank in the team.')}
        actions={<UniversalExportMenu filename="commission-statement" label={L('Bayaan', 'Statement')} size="md" title="Sales Commission Statement" getRows={() => payouts as unknown as Record<string, unknown>[]} />} />

      <motion.section initial={{ opacity: 0, rotateX: -10 }} animate={{ opacity: 1, rotateX: 0 }} style={{ transformPerspective: 1400 }} className="slab beam relative overflow-hidden !rounded-[30px] p-6 md:p-8">
        <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(50% 100% at 85% 20%, rgba(252,131,33,.35), transparent 60%), radial-gradient(40% 80% at 0% 100%, rgba(34,211,154,.15), transparent 60%)' }} />
        <div className="relative grid items-center gap-8 lg:grid-cols-[auto_1fr_auto]">
          <Coin3D value={fmtUSD(m.commission).replace('$', '')} size={190} />
          <div>
            <Badge tone="success"><Sparkles className="size-3" />{L('Komishanka December', 'December commission')}</Badge>
            <div className="mono mt-2 text-5xl font-black tracking-tight md:text-6xl"><AnimatedNumber value={m.commission} format={(n) => fmtUSD(n, 2)} /></div>
            <div className="mt-4 grid max-w-xl grid-cols-2 gap-3 md:grid-cols-4">
              {[[L('Saldhig 2.5%', 'Base 2.5%'), base], [L('Bonus +2%', 'Accelerator'), accel], [L('Macmiil cusub', 'New logos'), 50], [L('Ururin deyn', 'Debt recovery'), 18]].map(([k, v]) => (
                <div key={k as string} className="rounded-2xl border border-line bg-surface-3/80 p-3"><div className="text-[10px] font-bold uppercase tracking-wider text-muted">{k}</div><div className="mono text-lg font-bold">{fmtUSD(v as number, 2)}</div></div>
              ))}
            </div>
            <div className="mt-3 flex items-center gap-2 text-xs text-muted"><CalendarCheck className="size-4 text-success" />{L('Bixinta: 5 Jan 2027 · mushaharka la socda', 'Payout: 5 Jan 2027 · with payroll')}</div>
          </div>
          <div className="flex gap-5">
            <div className="text-center"><RingGauge value={Math.min(100, Math.round((m.total / ME.monthTarget) * 100))} size={150} stroke={14} label={<span className="text-2xl">{Math.round((m.total / ME.monthTarget) * 100)}%</span>} sub={L('bishan', 'month')} /></div>
            <div className="w-28"><Tank value={Math.round((q4 / ME.quarterTarget) * 100)} label="Q4" sub={fmtUSD(ME.quarterTarget)} tone="success" height={150} /></div>
          </div>
        </div>
      </motion.section>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {COMMISSION_PLAN.map((p, i) => {
          const I = [Coins, Rocket, Medal, Wallet][i]!
          return (
            <motion.div key={p.en} initial={{ opacity: 0, rotateY: -40 }} animate={{ opacity: 1, rotateY: 0 }} transition={{ delay: i * 0.08 }} style={{ transformPerspective: 800 }} className="slab p-5">
              <div className="flex items-center justify-between"><div className={`cube size-11 [&_svg]:size-5 ${['', 'c-violet', 'c-info', 'c-success'][i]}`}><I /></div><span className="mono text-2xl font-black text-accent">{p.rate}</span></div>
              <div className="mt-3 text-sm font-medium">{L(p.so, p.en)}</div>
            </motion.div>
          )
        })}
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title={L('Komishanka bil kasta', 'Commission by month')} subtitle={L('Bilaha hadafka la dhaafay waa cagaar', 'Months above target in green')} icon={<Coins />} />
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={myMonthly} margin={{ left: -10, right: 8, top: 10 }}>
                <defs><linearGradient id="cb" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#FC8321" /><stop offset="100%" stopColor="#BC0007" /></linearGradient><linearGradient id="cg2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#4BF0B8" /><stop offset="100%" stopColor="#0B7A55" /></linearGradient></defs>
                <CartesianGrid vertical={false} /><XAxis dataKey="m" axisLine={false} tickLine={false} /><YAxis axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}`} />
                <Tooltip content={<ChartTooltip money />} />
                <Bar dataKey="commission" name={L('Komishan', 'Commission')} radius={[8, 8, 2, 2]} barSize={26}>{myMonthly.map((x) => <Cell key={x.m} fill={x.sales >= x.target ? 'url(#cg2)' : 'url(#cb)'} />)}</Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card beam>
          <CardHeader title={L('Haddii aan iibiyo…', 'What if I sell…')} subtitle={L('Saadaasha komishanka', 'Commission simulator')} icon={<BadgePercent />} />
          <div className="mono text-center text-sm text-muted">+{fmtUSD(extra)} {L('iib dheeraad ah', 'more sales')}</div>
          <input type="range" min={0} max={30000} step={500} value={extra} onChange={(e) => setExtra(Number(e.target.value))} className="mt-2 w-full accent-[#E94312]" />
          <div className="mt-4 grid grid-cols-2 gap-3 text-center">
            <div className="rounded-2xl bg-surface-3 p-3"><div className="text-[10px] uppercase tracking-wider text-muted">{L('Iibka bisha', 'Month sales')}</div><div className="mono text-xl font-black">{fmtUSD(projTotal)}</div></div>
            <div className="rounded-2xl bg-success/10 p-3"><div className="text-[10px] uppercase tracking-wider text-muted">{L('Komishan', 'Commission')}</div><div className="mono text-xl font-black text-success">{fmtUSD(projComm, 0)}</div></div>
          </div>
          <div className="mt-3 rounded-xl border border-line bg-surface-3 p-3 text-xs text-muted">{projTotal >= ME.monthTarget ? L(`🔥 Bonus-ka +2% waa furmayaa — ${fmtUSD((projTotal - ME.monthTarget) * 0.02)} dheeraad ah.`, `🔥 Accelerator unlocked — ${fmtUSD((projTotal - ME.monthTarget) * 0.02)} extra.`) : L(`${fmtUSD(ME.monthTarget - projTotal)} kale ayaa kaa dhiman bonus-ka.`, `${fmtUSD(ME.monthTarget - projTotal)} more to unlock the accelerator.`)}</div>
        </Card>
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <Card>
          <CardHeader title={L('Kaalinta kooxda', 'Team ranking')} subtitle={L(`Adiga: kaalinta #${myRank}`, `You: #${myRank}`)} icon={<Medal />} />
          <Podium items={ranked.slice(0, 3).map((x, i) => ({ name: x.name.split(' ')[0]!, value: fmtUSD(x.sales), emoji: x.me ? '🚀' : ['🏆', '⭐', '🔥'][i]!, sub: x.branch }))} />
          <div className="mt-4"><RaceBars items={team.map((x) => ({ name: x.name, value: x.me ? m.total : x.sales, target: x.target, hue: x.hue, me: x.me }))} /></div>
        </Card>
        <Card>
          <CardHeader title={L('Taariikhda bixinta', 'Payout history')} icon={<Wallet />} />
          <div className="space-y-2">
            {payouts.map((p, i) => (
              <motion.div key={p.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }} className="rounded-2xl border border-line bg-surface-3 p-3">
                <div className="flex items-center justify-between"><div><div className="font-semibold">{p.period}</div><div className="mono text-[11px] text-muted">{p.id} · {L('la bixiyay', 'paid')} {p.paidOn}</div></div><div className="text-right"><div className="mono text-lg font-black text-success">{fmtUSD(p.total)}</div><StatusBadge status={p.status} /></div></div>
                <div className="mt-2 flex h-2.5 overflow-hidden rounded-full">{[[p.base, '#E94312'], [p.bonus, '#A98BFF'], [p.newLogo, '#5B9BFF'], [p.collection, '#22D39A']].map(([v, c], j) => <div key={j} style={{ width: `${((v as number) / p.total) * 100}%`, background: c as string }} />)}</div>
                <div className="mt-1 flex gap-3 text-[10px] text-muted"><span>Base {fmtUSD(p.base)}</span><span>Bonus {fmtUSD(p.bonus)}</span><span>New {fmtUSD(p.newLogo)}</span><span>Debt {fmtUSD(p.collection)}</span></div>
              </motion.div>
            ))}
          </div>
          <div className="mt-3 flex items-center gap-2 rounded-xl bg-surface-3 p-3 text-xs text-muted"><Target className="size-4 text-accent" />{L('2026 wadarta komishanka', '2026 total commission')}: <b className="mono text-fg">{fmtUSD(myMonthly.reduce((a, x) => a + x.commission, 0))}</b></div>
        </Card>
      </div>
    </div>
  )
}
