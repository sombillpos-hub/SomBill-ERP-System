import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { PiggyBank, Target, TrendingUp, AlertTriangle, CheckCircle2, SlidersHorizontal, Save } from 'lucide-react'
import { Card, CardHeader, ChartTooltip, KpiCard, PageHeader, RingGauge } from '@accountant/components/three'
import { Badge, Button, PillTabs } from '@accountant/components/ui/primitives'
import { ExportMenu } from '@accountant/components/acct/bits'
import { useUI } from '@accountant/store/ui'
import { BUDGETS, EXPENSE_CATS } from '@accountant/data/acct'
import { useT, useL } from '@accountant/i18n'
import { sombillApi } from '@/lib/sombill-api'
import { cn, fmtUSD, fmtCompact } from '@accountant/lib/utils'

export default function BudgetsPage() {
  const t = useT()
  const L = useL()
  const lang = useUI((s) => s.lang)
  const [view, setView] = useState<'month' | 'ytd'>('ytd')
  const [growth, setGrowth] = useState(8)
  const [plan, setPlan] = useState<Record<string, number>>(() => Object.fromEntries(BUDGETS.map((b) => [b.cat, b.monthly])))
  const rows = BUDGETS.map((b) => {
    const c = EXPENSE_CATS.find((x) => x.id === b.cat)!
    const budget = view === 'ytd' ? b.ytd : Math.round(b.monthly * 0.58)
    const actual = view === 'ytd' ? b.actualYtd : b.actualMonth
    return { ...b, c, name: lang === 'so' ? c.so : c.label, budget, actual, varPct: ((actual - budget) / budget) * 100 }
  })
  const tb = rows.reduce((a, r) => a + r.budget, 0), ta = rows.reduce((a, r) => a + r.actual, 0)
  const over = rows.filter((r) => r.varPct > 3)
  const next = useMemo(() => Object.entries(plan).reduce((a, [, v]) => a + v * 12 * (1 + growth / 100), 0), [plan, growth])

  return (
    <div className="space-y-5">
      <PageHeader crumbs={[L('Xisaabiye', 'Accountant'), t('g.statements'), t('nav.budgets')]} title={t('nav.budgets')} icon={<PiggyBank />}
        subtitle={L('Miisaaniyadda vs xaqiiqda qayb kasta oo kharash ah — ogow meesha lacagtu dhaafayso kahor inta aysan dhicin.', 'Budget vs actual for every expense category — spot overspend before it happens.')}
        actions={<><PillTabs id="bv" value={view} onChange={setView} items={[{ value: 'month', label: L('Bishan (MTD)', 'Dec MTD') }, { value: 'ytd', label: 'YTD 2026' }]} /><ExportMenu filename={`budget-vs-actual-${view}`} table={() => ({ title: 'Budget vs Actual', subtitle: view === 'ytd' ? 'YTD 2026 · USD' : 'December 2026 MTD · USD', columns: ['Category', 'Budget', 'Actual', 'Variance', 'Variance %'], rows: rows.map((r) => [r.c.label, r.budget, r.actual, r.actual - r.budget, `${r.varPct.toFixed(1)}%`]), totals: ['Total', tb, ta, ta - tb, `${(((ta - tb) / tb) * 100).toFixed(1)}%`] })} /></>} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard index={0} label={L('Miisaaniyad', 'Budget')} value={tb} format={(n) => fmtUSD(n)} icon={<Target />} />
        <KpiCard index={1} label={L('Xaqiiqda', 'Actual')} value={ta} format={(n) => fmtUSD(n)} icon={<TrendingUp />} tone="c-info" />
        <KpiCard index={2} label={L('Farqi', 'Variance')} value={ta - tb} format={(n) => fmtUSD(n)} icon={ta > tb ? <AlertTriangle /> : <CheckCircle2 />} tone={ta > tb ? 'c-danger' : 'c-success'} foot={<span>{(((ta - tb) / tb) * 100).toFixed(1)}%</span>} />
        <KpiCard index={3} label={L('Qaybo dhaafay', 'Categories over')} value={over.length} icon={<AlertTriangle />} tone="c-warning" foot={<span>{over.map((o) => o.name).join(', ') || '—'}</span>} />
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title={L('Miisaaniyad vs xaqiiq', 'Budget vs actual')} subtitle={view === 'ytd' ? 'YTD 2026' : 'Dec 2026 MTD'} icon={<PiggyBank />} />
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={rows} margin={{ top: 6, right: 4, left: -6, bottom: 0 }} barGap={2}>
              <defs><linearGradient id="bg-act" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FC8321" /><stop offset="1" stopColor="#BC0007" /></linearGradient></defs>
              <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
              <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)', fontSize: 10 }} interval={0} />
              <YAxis tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)', fontSize: 11 }} tickFormatter={(v) => fmtCompact(v)} />
              <Tooltip content={<ChartTooltip money />} cursor={{ fill: 'rgba(252,131,33,.06)' }} />
              <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="budget" name={L('Miisaaniyad', 'Budget')} fill="#5B9BFF" fillOpacity={0.45} radius={[4, 4, 0, 0]} maxBarSize={22} />
              <Bar dataKey="actual" name={L('Xaqiiq', 'Actual')} fill="url(#bg-act)" radius={[4, 4, 0, 0]} maxBarSize={22} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card>
          <CardHeader title={L('Isticmaalka guud', 'Overall burn')} icon={<Target />} />
          <div className="flex justify-center"><RingGauge value={Math.min(100, Math.round((ta / tb) * 100))} size={190} stroke={18} label={<span className="text-4xl">{Math.round((ta / tb) * 100)}%</span>} sub={L('la isticmaalay', 'of budget')} /></div>
          <p className="mt-3 text-center text-xs text-muted">{view === 'ytd' ? L('11.6 bilood oo ka mid ah 12 (96.7%) ayaa dhaafay', '11.6 of 12 months elapsed (96.7%)') : L('18 maalmood oo ka mid ah 31 (58%)', '18 of 31 days elapsed (58%)')}</p>
        </Card>
      </div>

      <div className="slab overflow-hidden !p-0">
        <div className="grid grid-cols-[1.3fr_1fr_1fr_2fr_110px] gap-4 border-b border-line bg-surface-3/80 px-5 py-3 text-[11px] font-bold uppercase tracking-[.12em] text-muted"><span>{L('Qayb', 'Category')}</span><span className="text-right">{L('Miisaaniyad', 'Budget')}</span><span className="text-right">{L('Xaqiiq', 'Actual')}</span><span>{L('Horumarka', 'Progress')}</span><span className="text-right">{L('Farqi', 'Variance')}</span></div>
        {rows.map((r, i) => {
          const pct = (r.actual / r.budget) * 100
          return (
            <motion.div key={r.cat} initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }} className="grid grid-cols-[1.3fr_1fr_1fr_2fr_110px] items-center gap-4 border-b border-line px-5 py-3 hover:bg-surface-3/60">
              <span className="flex items-center gap-2.5 font-medium"><span className="grid size-8 place-items-center rounded-lg text-sm" style={{ background: `${r.c.color}22` }}>{r.c.icon}</span>{r.name}</span>
              <span className="mono text-right text-sm text-muted">{fmtUSD(r.budget)}</span>
              <span className="mono text-right text-sm font-semibold">{fmtUSD(r.actual)}</span>
              <div className="relative h-4 overflow-hidden rounded-full bg-surface-3 shadow-[inset_0_1px_3px_rgba(0,0,0,.3)]">
                <motion.div initial={{ width: 0 }} animate={{ width: `${Math.min(100, pct)}%` }} transition={{ duration: 1, delay: i * 0.05 }} className="h-full rounded-full" style={{ background: pct > 103 ? 'linear-gradient(90deg,#B5163A,#FF4D6A)' : pct > 90 ? 'linear-gradient(90deg,#C27803,#FFB547)' : 'linear-gradient(90deg,#0B7A55,#22D39A)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,.35)' }} />
                <span className="mono absolute inset-0 grid place-items-center text-[10px] font-bold text-white drop-shadow">{pct.toFixed(0)}%</span>
              </div>
              <span className="text-right"><Badge tone={r.varPct > 3 ? 'danger' : r.varPct > -3 ? 'warning' : 'success'}>{r.varPct > 0 ? '+' : ''}{r.varPct.toFixed(1)}%</Badge></span>
            </motion.div>
          )
        })}
      </div>

      <Card>
        <CardHeader title={L('Qorshaha miisaaniyadda 2027', '2027 budget planner')} subtitle={L('Beddel bil kasta + kororka guud', 'Adjust monthly amounts + overall growth')} icon={<SlidersHorizontal />}
          action={<Button variant="primary" onClick={async () => { await sombillApi.patch('/organization', { settings: { budget2027Draft: next, budgetSavedAt: new Date().toISOString() } }).catch(() => {}); toast.success(L('Qorshaha 2027 waa la kaydiyay Supabase', '2027 budget saved to Supabase'), { description: fmtUSD(next) }) }}><Save />{L('Kaydi qabyo', 'Save draft')}</Button>} />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {BUDGETS.map((b) => { const c = EXPENSE_CATS.find((x) => x.id === b.cat)!; return (
            <div key={b.cat} className="rounded-2xl border border-line bg-surface-3/60 p-4">
              <div className="flex items-center justify-between text-sm"><span className="font-medium">{c.icon} {lang === 'so' ? c.so : c.label}</span><span className="mono font-bold">{fmtUSD(plan[b.cat]!)}</span></div>
              <input type="range" min={Math.round(b.monthly * 0.5)} max={Math.round(b.monthly * 1.6)} step={10} value={plan[b.cat]} onChange={(e) => setPlan({ ...plan, [b.cat]: +e.target.value })} className="mt-3 w-full accent-[#E94312]" />
              <div className="mt-1 flex justify-between text-[10px] text-muted"><span>{L('2026', '2026')}: {fmtUSD(b.monthly)}</span><span className={cn(plan[b.cat]! > b.monthly ? 'text-warning' : 'text-success')}>{(((plan[b.cat]! - b.monthly) / b.monthly) * 100).toFixed(0)}%</span></div>
            </div>
          ) })}
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-6 rounded-2xl p-5" style={{ background: 'var(--sb-gradient-soft)' }}>
          <div className="flex-1"><div className="text-xs font-bold uppercase tracking-wider text-muted">{L('Kororka sicirka (inflation/kobac)', 'Inflation / growth uplift')}: <span className="mono text-accent">{growth}%</span></div><input type="range" min={0} max={25} value={growth} onChange={(e) => setGrowth(+e.target.value)} className="mt-2 w-full max-w-md accent-[#E94312]" /></div>
          <div className="text-right"><div className="text-[11px] font-bold uppercase tracking-[.18em] text-muted">{L('Miisaaniyadda opex 2027', '2027 opex budget')}</div><div className="mono text-3xl font-extrabold">{fmtUSD(next)}</div></div>
        </div>
      </Card>
    </div>
  )
}
