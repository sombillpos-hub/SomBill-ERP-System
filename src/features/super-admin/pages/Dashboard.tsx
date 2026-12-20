import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Activity, ArrowRight, Building2, CalendarClock, CircleDollarSign, Crown, Inbox, MapPin, Plus, Repeat, Server, TrendingDown, TrendingUp, Zap } from 'lucide-react'
import { KpiCard, Card, CardHeader, IsoBars, Reactor, ChartTooltip, Tilt3D, AnimatedNumber } from '@super-admin/components/three'
import { Avatar, Badge, Button, Meter, PillTabs, StatusBadge } from '@super-admin/components/ui/primitives'
import { useT } from '@super-admin/i18n'
import { useAuth } from '@super-admin/store/auth'
import { useSession } from '@/stores/session'
import { usePlatformOverview } from '@/hooks/useLiveErp'
import { inquiries, invoices, liveFeedTemplates, mrrSeries, newTenantsSeries, planLabel, plans, regionBreakdown, services, sparkline, tenants } from '@super-admin/data/mock'
import { notifIcon } from '@super-admin/components/layout/Topbar'
import { cn, fmtCompact, fmtUSD } from '@super-admin/lib/utils'

const PLAN_COLORS = { starter: '#FC8321', pro: '#E94312', enterprise: '#BC0007' }

function Hero({ liveConnected }: { liveConnected: boolean }) {
  const t = useT()
  const nav = useNavigate()
  const authUser = useAuth((s) => s.user)
  const sessionUser = useSession((s) => s.user)
  const userName = sessionUser?.name ?? authUser?.name ?? ''
  const hour = new Date().getHours()
  const greet = hour < 12 ? t('d.greeting') : hour < 17 ? 'Good afternoon' : 'Good evening'
  return (
    <Card beam className="relative col-span-12 overflow-hidden !p-0">
      <div className="absolute inset-0" style={{ background: 'radial-gradient(70% 120% at 85% 50%, rgba(233,67,18,.35), transparent 60%), radial-gradient(50% 90% at 0% 0%, rgba(188,0,7,.35), transparent 60%)' }} />
      <div className="absolute inset-x-0 bottom-0 h-40 opacity-60" style={{
        backgroundImage: 'linear-gradient(rgba(252,131,33,.18) 1px, transparent 1px), linear-gradient(90deg, rgba(252,131,33,.18) 1px, transparent 1px)',
        backgroundSize: '40px 40px', transform: 'perspective(400px) rotateX(60deg)', transformOrigin: 'bottom', maskImage: 'linear-gradient(to top, black, transparent)',
      }} />
      <div className="relative grid items-center gap-6 p-6 md:grid-cols-[1fr_auto] md:p-8">
        <div>
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <Badge tone="brand"><Zap className="size-3" /> SomBill SaaS · Production · v4.12</Badge>
            {liveConnected && <Badge tone="success" dot>Supabase PostgreSQL · Live</Badge>}
          </div>
          <h1 className="font-display text-3xl font-bold leading-tight md:text-[44px]">
            {greet}{userName ? <>, <span className="shimmer-text">{userName}</span></> : null} 👋
          </h1>
          <p className="mt-2 max-w-xl text-sm text-fg-2 md:text-base">{t('d.heroSub')}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            {[
              { k: '+6', l: 'new tenants today', c: 'text-success' },
              { k: '$2,340', l: 'collected today', c: 'text-accent' },
              { k: '1.2M', l: 'POS transactions / 24h', c: 'text-fg' },
              { k: '3', l: 'overdue > 60d', c: 'text-danger' },
            ].map((s, i) => (
              <motion.div key={s.l} initial={{ opacity: 0, y: 10, rotateX: -40 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ delay: 0.3 + i * 0.08 }} className="rounded-2xl border border-line bg-surface-3/70 px-4 py-2.5 backdrop-blur shadow-[0_2px_0_var(--slab-edge-2)]">
                <div className={cn('mono text-lg font-bold', s.c)}>{s.k}</div>
                <div className="text-[11px] text-muted">{s.l}</div>
              </motion.div>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            <Button variant="primary" onClick={() => nav('/super-admin/organizations?new=1')}><Plus /> {t('d.addTenant')}</Button>
            <Button onClick={() => nav('/super-admin/analytics')}>{t('d.viewReport')} <ArrowRight /></Button>
          </div>
        </div>
        <div className="relative mx-auto hidden md:block">
          <Reactor value="99.98%" label={t('d.uptime')} size={220} />
          <div className="absolute -left-16 top-6 rounded-xl border border-line bg-surface-2/90 px-3 py-2 text-xs shadow-xl backdrop-blur">
            <div className="text-muted">API p95</div><div className="mono font-bold text-success">84 ms</div>
          </div>
          <div className="absolute -right-10 bottom-8 rounded-xl border border-line bg-surface-2/90 px-3 py-2 text-xs shadow-xl backdrop-blur">
            <div className="text-muted">Realtime conns</div><div className="mono font-bold text-accent">18,402</div>
          </div>
        </div>
      </div>
    </Card>
  )
}

function LiveActivity() {
  const t = useT()
  const [feed, setFeed] = useState(() =>
    Array.from({ length: 6 }, (_, i) => {
      const tpl = liveFeedTemplates[i % liveFeedTemplates.length]!
      return { id: i, kind: tpl.kind, text: tpl.text(tenants[i * 3]!.name), ago: `${(i + 1) * 2}m` }
    }),
  )
  useEffect(() => {
    let n = 100
    const id = setInterval(() => {
      const tpl = liveFeedTemplates[n % liveFeedTemplates.length]!
      const tn = tenants[(n * 5) % tenants.length]!
      setFeed((f) => [{ id: n, kind: tpl.kind, text: tpl.text(tn.name), ago: 'now' }, ...f].slice(0, 7))
      n++
    }, 3800)
    return () => clearInterval(id)
  }, [])
  return (
    <Card className="col-span-12 xl:col-span-5">
      <CardHeader title={t('d.liveActivity')} subtitle="Supabase Realtime · channel platform:*" icon={<Activity />} action={<Badge tone="success" dot className="live-dot">LIVE</Badge>} />
      <div className="relative space-y-2" style={{ perspective: 800 }}>
        <div className="absolute bottom-2 left-[22px] top-2 w-px bg-gradient-to-b from-accent/60 via-line-strong to-transparent" />
        <AnimatePresence initial={false}>
          {feed.map((f) => {
            const I = notifIcon[f.kind]
            return (
              <motion.div
                key={f.id}
                layout
                initial={{ opacity: 0, rotateX: -80, y: -20 }}
                animate={{ opacity: 1, rotateX: 0, y: 0 }}
                exit={{ opacity: 0, x: 40 }}
                transition={{ type: 'spring', stiffness: 200, damping: 22 }}
                className="relative flex items-center gap-3 rounded-2xl border border-transparent p-2 hover:border-line hover:bg-surface-3"
              >
                <div className={cn('cube size-[30px] shrink-0 !rounded-[10px] [&_svg]:size-3.5', I.cls)}><I.icon /></div>
                <p className="min-w-0 flex-1 truncate text-sm">{f.text}</p>
                <span className={cn('mono text-[11px]', f.ago === 'now' ? 'font-bold text-accent' : 'text-muted')}>{f.ago}</span>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>
    </Card>
  )
}

export default function DashboardPage() {
  const t = useT()
  const nav = useNavigate()
  const [range, setRange] = useState<'6m' | '12m'>('12m')
  const { data: live } = usePlatformOverview()
  const liveTenantTotal = live
    ? Object.values(live.tenants).reduce((sum, n) => sum + Number(n || 0), 0)
    : 487
  const totalMrr = live?.mrr ?? mrrSeries[11]!.total
  const totalArr = live?.arr ?? totalMrr * 12
  const chartData = range === '12m' ? mrrSeries : mrrSeries.slice(6)
  const planMix = live?.plans?.length
    ? live.plans.map((p) => ({
        name: planLabel[p.plan as keyof typeof planLabel] ?? p.plan,
        value: Number(p.n),
        color: PLAN_COLORS[p.plan as keyof typeof PLAN_COLORS] ?? '#FC8321',
      }))
    : plans.map((p) => ({ name: p.name, value: p.subscribers, color: PLAN_COLORS[p.id] }))
  const totalSubs = planMix.reduce((a, b) => a + b.value, 0)
  const topTenants = [...tenants].filter((x) => x.status === 'active').sort((a, b) => b.gmv - a.gmv).slice(0, 6)
  const maxRegion = Math.max(...regionBreakdown.map((r) => r.tenants))

  return (
    <div className="grid grid-cols-12 gap-5">
      <Hero liveConnected={Boolean(live)} />

      <div className="col-span-12 grid grid-cols-2 gap-5 md:grid-cols-3 2xl:grid-cols-6">
        <KpiCard index={0} label={t('d.tenants')} value={liveTenantTotal} delta={8.4} icon={<Building2 />} spark={sparkline(1)} />
        <KpiCard index={1} label={t('d.mrr')} value={totalMrr} format={(n) => fmtUSD(n)} delta={12.6} icon={<CircleDollarSign />} tone="c-success" spark={sparkline(2)} sparkColor="#22D39A" />
        <KpiCard index={2} label={t('d.arr')} value={totalArr} format={(n) => `$${fmtCompact(n)}`} delta={12.6} icon={<TrendingUp />} tone="c-violet" spark={sparkline(3)} sparkColor="#A98BFF" />
        <KpiCard index={3} label={t('d.activeSubs')} value={totalSubs} delta={5.1} icon={<Repeat />} tone="c-info" spark={sparkline(4)} sparkColor="#5B9BFF" />
        <KpiCard index={4} label={t('d.churn')} value={1.8} format={(n) => `${n.toFixed(1)}%`} delta={-0.4} icon={<TrendingDown />} tone="c-warning" spark={sparkline(5, 16, -1)} sparkColor="#FFB547" />
        <KpiCard index={5} label={t('d.health')} value={99.98} format={(n) => `${n.toFixed(2)}%`} delta={0.02} icon={<Server />} tone="c-danger" spark={sparkline(6)} sparkColor="#FF4D6A" />
      </div>

      {/* MRR growth */}
      <Card className="col-span-12 xl:col-span-8">
        <CardHeader
          title={t('d.mrrGrowth')}
          subtitle={t('d.mrrGrowthSub')}
          icon={<CircleDollarSign />}
          action={<PillTabs id="mrr" size="sm" value={range} onChange={setRange} items={[{ value: '6m', label: '6M' }, { value: '12m', label: '12M' }]} />}
        />
        <div className="mb-3 flex flex-wrap items-end gap-6">
          <div>
            <div className="mono text-3xl font-bold"><AnimatedNumber value={totalMrr} format={(n) => fmtUSD(n)} /></div>
            <div className="text-xs text-success">▲ 12.6% {t('c.vsLast')}</div>
          </div>
          {(['starter', 'pro', 'enterprise'] as const).map((p) => (
            <div key={p} className="flex items-center gap-2 text-xs">
              <span className="size-3 rounded" style={{ background: PLAN_COLORS[p], boxShadow: `0 0 10px ${PLAN_COLORS[p]}` }} />
              <span className="text-muted">{planLabel[p]}</span>
              <span className="mono font-semibold">{fmtUSD(mrrSeries[11]![p])}</span>
            </div>
          ))}
        </div>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 6, left: -8, bottom: 0 }}>
              <defs>
                {(['starter', 'pro', 'enterprise'] as const).map((p) => (
                  <linearGradient key={p} id={`g-${p}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={PLAN_COLORS[p]} stopOpacity={0.75} />
                    <stop offset="100%" stopColor={PLAN_COLORS[p]} stopOpacity={0.05} />
                  </linearGradient>
                ))}
                <filter id="glow-line"><feGaussianBlur stdDeviation="3" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
              </defs>
              <CartesianGrid vertical={false} strokeDasharray="3 6" />
              <XAxis dataKey="month" axisLine={false} tickLine={false} />
              <YAxis axisLine={false} tickLine={false} tickFormatter={(v) => `$${fmtCompact(v)}`} />
              <Tooltip content={<ChartTooltip money />} />
              <Area type="monotone" dataKey="enterprise" name="Enterprise" stackId="1" stroke="#BC0007" strokeWidth={2} fill="url(#g-enterprise)" filter="url(#glow-line)" />
              <Area type="monotone" dataKey="pro" name="Business Pro" stackId="1" stroke="#E94312" strokeWidth={2} fill="url(#g-pro)" filter="url(#glow-line)" />
              <Area type="monotone" dataKey="starter" name="Starter" stackId="1" stroke="#FC8321" strokeWidth={2.5} fill="url(#g-starter)" filter="url(#glow-line)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Plan mix donut with 3D stacked effect */}
      <Card className="col-span-12 md:col-span-6 xl:col-span-4">
        <CardHeader title={t('d.planMix')} subtitle={t('d.planMixSub')} icon={<Crown />} />
        <div className="relative mx-auto h-[270px]" style={{ perspective: 700 }}>
          <div className="absolute inset-0" style={{ transform: 'rotateX(38deg)', transformStyle: 'preserve-3d' }}>
            {[14, 10, 6].map((z, i) => (
              <div key={z} className="absolute inset-0" style={{ transform: `translateZ(-${z}px)`, opacity: 0.25 + i * 0.12, filter: 'brightness(.45)' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={planMix} dataKey="value" innerRadius="58%" outerRadius="92%" paddingAngle={3} stroke="none" isAnimationActive={false}>
                      {planMix.map((p) => <Cell key={p.name} fill={p.color} />)}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ))}
            <div className="absolute inset-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={planMix} dataKey="value" innerRadius="58%" outerRadius="92%" paddingAngle={3} stroke="none" cornerRadius={6}>
                    {planMix.map((p) => <Cell key={p.name} fill={p.color} />)}
                  </Pie>
                  <Tooltip content={<ChartTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="pointer-events-none absolute inset-0 grid place-items-center">
            <div className="text-center">
              <div className="mono text-3xl font-bold">{totalSubs}</div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-muted">subscriptions</div>
            </div>
          </div>
        </div>
        <div className="mt-2 space-y-2.5">
          {planMix.map((p) => (
            <div key={p.name} className="flex items-center gap-3 text-sm">
              <span className="size-3 rounded-[4px]" style={{ background: p.color, boxShadow: `0 2px 0 rgba(0,0,0,.35), 0 0 12px ${p.color}` }} />
              <span className="flex-1">{p.name}</span>
              <span className="mono text-muted">{((p.value / totalSubs) * 100).toFixed(1)}%</span>
              <span className="mono w-10 text-right font-semibold">{p.value}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Iso 3D new tenants */}
      <Card className="col-span-12 md:col-span-6 xl:col-span-7 overflow-hidden">
        <CardHeader title={t('d.newTenants')} subtitle={t('d.newTenantsSub')} icon={<Building2 />} action={<Badge tone="success">+{newTenantsSeries.reduce((a, b) => a + b.value, 0)} in 2026</Badge>} />
        <div className="-mx-2 -mb-2">
          <IsoBars data={newTenantsSeries} labelKey="month" valueKey="value" height={300} />
        </div>
      </Card>

      <LiveActivity />

      {/* Top tenants */}
      <Card className="col-span-12 xl:col-span-7 !p-0 overflow-hidden">
        <div className="p-5 pb-0"><CardHeader title={t('d.topTenants')} subtitle="Ranked by gross merchandise value (GMV) this month" icon={<Crown />} action={<Button size="sm" variant="ghost" onClick={() => nav('/super-admin/organizations')}>{t('c.view')} <ArrowRight /></Button>} /></div>
        <div className="space-y-1 px-3 pb-3">
          {topTenants.map((tn, i) => (
            <motion.button
              key={tn.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 + i * 0.05 }}
              onClick={() => nav(`/super-admin/organizations/${tn.id}`)}
              className="group flex w-full items-center gap-3 rounded-2xl p-2.5 text-left transition hover:bg-surface-3 cursor-pointer"
            >
              <span className={cn('mono grid size-7 place-items-center rounded-lg text-xs font-bold', i === 0 ? 'bg-brand-gradient text-white shadow-[0_2px_0_#7f0005]' : 'bg-surface-3 text-muted')}>{i + 1}</span>
              <Avatar name={tn.name} hue={tn.hue} size={38} />
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold">{tn.name}</div>
                <div className="flex items-center gap-2 text-[11px] text-muted"><MapPin className="size-3" />{tn.city} · {tn.branches} branches · {tn.users} users</div>
              </div>
              <Badge tone={tn.plan === 'enterprise' ? 'brand' : tn.plan === 'pro' ? 'warning' : 'neutral'}>{planLabel[tn.plan]}</Badge>
              <div className="w-28 text-right">
                <div className="mono text-sm font-bold">{fmtUSD(tn.gmv)}</div>
                <Meter value={tn.gmv} max={topTenants[0]!.gmv} height={4} className="mt-1" />
              </div>
            </motion.button>
          ))}
        </div>
      </Card>

      {/* Regions — 3D horizontal bars */}
      <Card className="col-span-12 md:col-span-6 xl:col-span-5">
        <CardHeader title={t('d.regions')} subtitle="Somalia + diaspora markets" icon={<MapPin />} />
        <div className="space-y-3">
          {regionBreakdown.map((r, i) => (
            <div key={r.city} className="flex items-center gap-3">
              <span className="w-24 truncate text-sm">{r.city}</span>
              <div className="relative h-6 flex-1" style={{ perspective: 300 }}>
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(r.tenants / maxRegion) * 100}%` }}
                  transition={{ delay: i * 0.06, duration: 1, ease: [0.22, 1, 0.36, 1] }}
                  className="relative h-full rounded-md"
                  style={{ background: 'linear-gradient(90deg,#BC0007,#E94312,#FC8321)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,.4), inset 0 -2px 0 rgba(0,0,0,.25), 0 3px 0 #6f0004, 0 8px 14px -6px rgba(188,0,7,.8)' }}
                >
                  <span className="absolute -top-[5px] left-[3px] right-[-3px] h-[5px] rounded-t-sm" style={{ background: 'linear-gradient(90deg,#ff8a7a,#FFC08A)', transform: 'skewX(-45deg)', transformOrigin: 'bottom' }} />
                </motion.div>
              </div>
              <span className="mono w-10 text-right text-sm font-semibold">{r.tenants}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Services */}
      <Card className="col-span-12 md:col-span-6 xl:col-span-4">
        <CardHeader title={t('d.services')} subtitle="12 services · 5 regions" icon={<Server />} action={<Button size="sm" variant="ghost" onClick={() => nav('/super-admin/system-health')}><ArrowRight /></Button>} />
        <div className="space-y-1.5">
          {services.slice(0, 7).map((s) => (
            <div key={s.name} className="flex items-center gap-3 rounded-xl px-2 py-1.5 hover:bg-surface-3">
              <span className={cn('live-dot size-2 rounded-full', s.status === 'operational' ? 'bg-success text-success' : 'bg-warning text-warning')} />
              <span className="flex-1 truncate text-sm">{s.name}</span>
              <span className="mono text-[11px] text-muted">{s.latency}ms</span>
              <span className={cn('mono w-14 text-right text-[11px] font-semibold', s.uptime >= 99.95 ? 'text-success' : 'text-warning')}>{s.uptime}%</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Renewals */}
      <Card className="col-span-12 md:col-span-6 xl:col-span-4">
        <CardHeader title={t('d.renewals')} subtitle="Next 14 days" icon={<CalendarClock />} action={<Button size="sm" variant="ghost" onClick={() => nav('/super-admin/subscriptions')}><ArrowRight /></Button>} />
        <div className="space-y-2">
          {invoices.filter((i) => i.status === 'pending').slice(0, 6).map((inv) => (
            <div key={inv.id} className="flex items-center gap-3 rounded-xl p-2 hover:bg-surface-3">
              <Avatar name={inv.tenant} size={32} hue={inv.amount % 40} />
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium">{inv.tenant}</div>
                <div className="mono text-[11px] text-muted">{inv.due} · {inv.method}</div>
              </div>
              <span className="mono text-sm font-bold">{fmtUSD(inv.amount)}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Inquiries */}
      <Card className="col-span-12 xl:col-span-4">
        <CardHeader title={t('d.inquiries')} subtitle="From sombill.so" icon={<Inbox />} action={<Button size="sm" variant="ghost" onClick={() => nav('/super-admin/inquiries')}><ArrowRight /></Button>} />
        <div className="space-y-2">
          {inquiries.filter((i) => i.stage === 'new').slice(0, 5).map((q) => (
            <Tilt3D key={q.id} max={5} glare={false}>
              <div className="rounded-2xl border border-line bg-surface-3/70 p-3">
                <div className="flex items-center justify-between">
                  <span className="truncate text-sm font-semibold">{q.company}</span>
                  <Badge tone={q.type === 'Wholesale' ? 'violet' : 'info'}>{q.type}</Badge>
                </div>
                <p className="mt-1 line-clamp-1 text-xs text-muted">{q.message}</p>
                <div className="mono mt-1.5 text-[10px] text-muted">{q.name} · {q.city} · {q.received}</div>
              </div>
            </Tilt3D>
          ))}
        </div>
      </Card>
    </div>
  )
}

export { StatusBadge }
