import { useMemo, useState } from 'react'
import { Area, Bar, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Activity, BadgePercent, CircleDollarSign, Grid3x3, Layers, TrendingDown, TrendingUp, Users, Wallet, Waves } from 'lucide-react'
import { Card, CardHeader, ChartTooltip, KpiCard, PageHeader } from '@billing/components/three'
import { CoinStacks, Donut3D } from '@billing/components/three/extra'
import { Avatar, Badge, PillTabs, StatusBadge } from '@billing/components/ui/primitives'
import { CohortGrid, Waterfall } from '@billing/components/billing/viz'
import { COHORTS, MRR_MOVES, PLANS, PROVIDERS, planById } from '@billing/data/billing'
import { useAdmin } from '@billing/store/admin'
import { useL } from '@billing/i18n'
import { fmtCompact, fmtUSD } from '@billing/lib/utils'

export default function RevenuePage() {
  const L = useL()
  const tenants = useAdmin((s) => s.tenants)
  const [month, setMonth] = useState(11)
  const cur = MRR_MOVES[month]!
  const mrr = cur.end
  const prev = MRR_MOVES[Math.max(0, month - 1)]!.end
  const paying = tenants.filter((t) => t.mrr > 0).length
  const nrr = ((cur.start + cur.expansion + cur.contraction + cur.churn) / cur.start) * 100
  const churnRate = (-cur.churn / cur.start) * 100
  const scale = mrr / tenants.reduce((a, t) => a + t.mrr, 0)
  const mix = useMemo(() => PLANS.map((p) => ({ label: L(p.so, p.name), value: Math.round(tenants.filter((t) => t.plan === p.id).reduce((a, t) => a + t.mrr, 0) * scale), color: p.color })), [tenants, scale, L])
  const methodMix = [41, 22, 12, 6, 10, 9].map((v, i) => ({ label: PROVIDERS[i]!.name.split(' ')[0]!, value: Math.round((mrr * v) / 100), color: PROVIDERS[i]!.color }))
  const series = MRR_MOVES.map((m) => ({ ...m, churnAbs: m.churn + m.contraction }))
  const top = [...tenants].sort((a, b) => b.mrr - a.mrr).slice(0, 6)

  return (
    <div className="space-y-5">
      <PageHeader crumbs={['Super Admin', L('Dakhliga', 'Revenue')]} title={L('Dakhliga SaaS-ka', 'SaaS revenue')} subtitle={L('MRR, ARR, NRR iyo dhaqdhaqaaqa bil kasta — macaamiisha SomBill oo dhan.', 'MRR, ARR, NRR and monthly movement across every SomBill tenant.')} icon={<TrendingUp />}
        actions={<PillTabs id="m" value={String(month)} onChange={(v) => setMonth(+v)} size="sm" items={[8, 9, 10, 11].map((i) => ({ value: String(i), label: MRR_MOVES[i]!.m }))} />} />

      <div className="grid grid-cols-2 gap-5 xl:grid-cols-4">
        <KpiCard index={0} label="MRR" value={mrr} format={(n) => fmtUSD(n)} delta={((mrr - prev) / prev) * 100} icon={<CircleDollarSign />} spark={MRR_MOVES.map((m, i) => ({ i, v: m.end }))} />
        <KpiCard index={1} label="ARR" value={mrr * 12} format={(n) => `$${fmtCompact(n)}`} icon={<Wallet />} tone="c-success" foot={L('MRR × 12', 'MRR × 12')} />
        <KpiCard index={2} label="NRR" value={nrr} format={(n) => `${n.toFixed(1)}%`} icon={<Activity />} tone="c-info" foot={L('Dakhliga la hayo + ballaarin', 'Retained + expansion')} />
        <KpiCard index={3} label={L('Churn (bil)', 'Revenue churn')} value={churnRate} format={(n) => `${n.toFixed(2)}%`} icon={<TrendingDown />} tone="c-danger" foot={`ARPA ${fmtUSD(mrr / Math.max(1, paying * 12))}`} />
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title={`${L('Biyo-dhaca MRR', 'MRR waterfall')} · ${cur.m} 2026`} subtitle={L('Bilow → cusub → ballaarin → yarayn → churn → dhammaad', 'Start → new → expansion → contraction → churn → end')} icon={<Waves />} />
          <Waterfall steps={[
            { label: L('Bilow', 'Start'), value: cur.start, total: true }, { label: L('Cusub', 'New'), value: cur.new }, { label: L('Ballaarin', 'Expansion'), value: cur.expansion },
            { label: L('Yarayn', 'Contraction'), value: cur.contraction }, { label: 'Churn', value: cur.churn }, { label: L('Dhammaad', 'End'), value: cur.end, total: true },
          ]} />
        </Card>
        <Card>
          <CardHeader title={L('MRR qorshe kasta', 'MRR by plan')} icon={<Layers />} />
          <div className="grid place-items-center"><Donut3D data={mix} size={230} center={<span className="mono text-xl font-extrabold">${fmtCompact(mrr)}</span>} sub="MRR" /></div>
          <div className="mt-3 space-y-1.5">{mix.map((m) => <div key={m.label} className="flex items-center justify-between rounded-lg bg-surface-3 px-3 py-1.5 text-xs"><span className="flex items-center gap-2"><span className="size-2 rounded-full" style={{ background: m.color }} />{m.label}</span><span className="mono font-semibold">{fmtUSD(m.value)}</span></div>)}</div>
        </Card>
      </div>

      <Card>
        <CardHeader title={L('Dhaqdhaqaaqa MRR 12 bilood', 'MRR movement, 12 months')} subtitle={L('Tiirarka: cusub + ballaarin vs churn · Khadka: MRR', 'Bars: new + expansion vs churn · Line: MRR')} icon={<TrendingUp />} />
        <div className="h-72">
          <ResponsiveContainer>
            <ComposedChart data={series} margin={{ left: -4, right: 8 }}>
              <defs>
                <linearGradient id="mrr-a" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#FC8321" stopOpacity={0.35} /><stop offset="100%" stopColor="#BC0007" stopOpacity={0} /></linearGradient>
              </defs>
              <CartesianGrid vertical={false} strokeDasharray="3 6" />
              <XAxis dataKey="m" axisLine={false} tickLine={false} />
              <YAxis yAxisId="l" axisLine={false} tickLine={false} tickFormatter={(v) => `$${fmtCompact(v)}`} />
              <YAxis yAxisId="r" orientation="right" axisLine={false} tickLine={false} tickFormatter={(v) => `$${fmtCompact(v)}`} />
              <Tooltip content={<ChartTooltip money />} />
              <Bar yAxisId="r" dataKey="new" stackId="a" name={L('Cusub', 'New')} fill="#22D39A" radius={[0, 0, 0, 0]} />
              <Bar yAxisId="r" dataKey="expansion" stackId="a" name={L('Ballaarin', 'Expansion')} fill="#5B9BFF" radius={[6, 6, 0, 0]} />
              <Bar yAxisId="r" dataKey="churnAbs" stackId="b" name="Churn" fill="#FF4D6A" radius={[0, 0, 6, 6]} />
              <Area yAxisId="l" dataKey="end" name="MRR" stroke="#FC8321" strokeWidth={3} fill="url(#mrr-a)" />
              <Line yAxisId="l" dataKey="end" stroke="#FC8321" strokeWidth={0} dot={{ r: 3, fill: '#FC8321' }} legendType="none" />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <div className="grid gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title={L('Hayn kooxeed (cohort)', 'Cohort retention')} subtitle={L('% macaamiisha weli bixiya, bil kasta oo ay bilaabeen', '% of tenants still paying, by signup month')} icon={<Grid3x3 />} />
          <CohortGrid rows={COHORTS} />
        </Card>
        <Card>
          <CardHeader title={L('Habka lacag-bixinta', 'Collected by method')} icon={<BadgePercent />} />
          <CoinStacks items={methodMix} height={220} />
        </Card>
      </div>

      <Card>
        <CardHeader title={L('Macaamiisha ugu sarreeya MRR', 'Top tenants by MRR')} icon={<Users />} />
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {top.map((t) => (
            <div key={t.id} className="flex items-center gap-3 rounded-2xl border border-line bg-surface-3 p-3">
              <Avatar name={t.name} hue={t.hue} size={40} />
              <div className="min-w-0 flex-1"><div className="truncate font-semibold">{t.name}</div><div className="flex items-center gap-2 text-xs text-muted"><Badge tone="neutral">{L(planById(t.plan).so, planById(t.plan).name)}</Badge>{t.branches} {L('laamood', 'branches')}</div></div>
              <div className="text-right"><div className="mono font-bold">{fmtUSD(t.mrr)}</div><StatusBadge status={t.status} /></div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
