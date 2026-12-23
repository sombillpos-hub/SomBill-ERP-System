import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Activity, AlertTriangle, CheckCircle2, Cloud, Cpu, Database, Gauge, HardDrive, RefreshCcw, Server, Siren } from 'lucide-react'
import { Card, CardHeader, ChartTooltip, PageHeader, Reactor, RingGauge, Tilt3D } from '@super-admin/components/three'
import { Badge, Button, Meter, StatusBadge } from '@super-admin/components/ui/primitives'
import { incidents, latencySeries, services } from '@super-admin/data/mock'
import { useT } from '@super-admin/i18n'
import { cn, seeded } from '@super-admin/lib/utils'

const dcs = [
  { name: 'Frankfurt', code: 'eu-central-1', load: 62, ok: true },
  { name: 'Cape Town', code: 'af-south-1', load: 48, ok: true },
  { name: 'Ireland', code: 'eu-west-1', load: 37, ok: true },
  { name: 'Virginia', code: 'us-east-1', load: 71, ok: false },
]

export default function HealthPage() {
  const t = useT()
  return (
    <div className="space-y-5">
      <PageHeader crumbs={['Super Admin', t('nav.monitoring'), t('h.title')]} title={t('h.title')} subtitle={t('h.sub')} icon={<Activity />}
        actions={<><Button onClick={async () => { const t0 = performance.now(); try { const r = await fetch('/api/health'); const ms = Math.round(performance.now() - t0); toast.success(`Live health check: ${r.ok ? '200 OK' : r.status}`, { description: `Vercel API & Supabase latency: ${ms} ms` }) } catch { toast.error('Health check failed') } }}><RefreshCcw />{t('c.refresh')}</Button><Button variant="primary" onClick={() => { window.open('/status', '_blank', 'noopener,noreferrer'); toast('Opened public Status page') }}><Siren />Status page</Button></>} />

      <Card beam className="relative overflow-hidden">
        <div className="absolute inset-0" style={{ background: 'radial-gradient(60% 120% at 15% 50%, rgba(34,211,154,.18), transparent 60%), radial-gradient(60% 120% at 90% 50%, rgba(233,67,18,.25), transparent 60%)' }} />
        <div className="relative flex flex-wrap items-center gap-8">
          <Reactor value="12/12" label="services" size={170} />
          <div className="min-w-0 flex-1">
            <Badge tone="success" dot className="mb-3">{t('h.allGood')}</Badge>
            <h2 className="font-display text-3xl font-bold">99.98% <span className="text-lg font-medium text-muted">uptime · last 90 days</span></h2>
            <p className="mt-1 text-sm text-muted">1 service degraded (Resend Email · EU) — monitoring since 08:42 EAT.</p>
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[['API p95', '84 ms', Gauge], ['DB connections', '412 / 1000', Database], ['CPU (avg)', '38%', Cpu], ['Queue depth', '17 jobs', HardDrive]].map(([l, v, I]) => {
                const Icon = I as typeof Gauge
                return <div key={String(l)} className="rounded-2xl border border-line bg-surface-3/70 p-3"><div className="flex items-center gap-1.5 text-[11px] text-muted"><Icon className="size-3.5" />{String(l)}</div><div className="mono mt-1 text-lg font-bold">{String(v)}</div></div>
              })}
            </div>
          </div>
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {services.map((s, si) => {
          const r = seeded(si + 7)
          return (
            <motion.div key={s.name} initial={{ opacity: 0, y: 20, rotateX: -20 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ delay: si * 0.04 }} style={{ transformPerspective: 800 }}>
              <Tilt3D max={6}>
                <div className="slab !p-4">
                  <div className="flex items-center gap-3">
                    <div className={cn('cube size-9 [&_svg]:size-4', s.status === 'operational' ? 'c-success' : 'c-warning')}><Server /></div>
                    <div className="min-w-0 flex-1"><div className="truncate text-sm font-semibold">{s.name}</div><div className="mono text-[10px] text-muted">{s.region} · {s.latency}ms</div></div>
                    <StatusBadge status={s.status} />
                  </div>
                  <div className="mt-3 flex h-8 items-end gap-[2px]">
                    {Array.from({ length: 60 }).map((_, i) => {
                      const v = r()
                      const bad = s.status === 'degraded' ? i > 56 : v > 0.975
                      return <div key={i} className={cn('flex-1 rounded-[2px]', bad ? 'bg-warning' : 'bg-success/80')} style={{ height: `${bad ? 55 : 70 + v * 30}%` }} />
                    })}
                  </div>
                  <div className="mt-1.5 flex justify-between text-[10px] text-muted"><span>60 days ago</span><span className="mono font-semibold text-fg-2">{s.uptime}%</span><span>today</span></div>
                </div>
              </Tilt3D>
            </motion.div>
          )
        })}
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title={t('h.latency')} subtitle="Last 24 hours (ms)" icon={<Gauge />} />
          <div className="h-72">
            <ResponsiveContainer>
              <LineChart data={latencySeries} margin={{ left: -16 }}>
                <CartesianGrid vertical={false} strokeDasharray="3 6" />
                <XAxis dataKey="t" axisLine={false} tickLine={false} interval={5} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTooltip />} />
                <Line type="monotone" dataKey="api" name="API gateway" stroke="#FC8321" strokeWidth={2.5} dot={false} />
                <Line type="monotone" dataKey="realtime" name="Realtime" stroke="#A98BFF" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="db" name="Postgres" stroke="#22D39A" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card>
          <CardHeader title="Data centers" subtitle="Load per region" icon={<Cloud />} />
          <div className="grid grid-cols-2 gap-4">
            {dcs.map((d) => (
              <div key={d.code} className="flex flex-col items-center rounded-2xl border border-line bg-surface-3/60 p-3">
                <RingGauge value={d.load} size={84} stroke={8} />
                <div className="mt-2 text-sm font-semibold">{d.name}</div>
                <div className="mono text-[10px] text-muted">{d.code}</div>
                <div className={cn('mt-1 text-[10px] font-bold', d.ok ? 'text-success' : 'text-warning')}>{d.ok ? '● healthy' : '● degraded'}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader title={t('h.incidents')} subtitle="Recent and ongoing" icon={<AlertTriangle />} />
        <div className="space-y-3">
          {incidents.map((i) => (
            <div key={i.id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-surface-3/60 p-4">
              <div className={cn('cube size-10', i.status === 'Resolved' ? 'c-success' : 'c-warning')}>{i.status === 'Resolved' ? <CheckCircle2 className="size-5" /> : <AlertTriangle className="size-5" />}</div>
              <div className="min-w-0 flex-1"><div className="font-semibold">{i.title}</div><div className="mono text-xs text-muted">{i.id} · {i.started} · {i.updates} updates</div></div>
              <Badge tone={i.severity === 'major' ? 'danger' : 'warning'}>{i.severity}</Badge>
              <Badge tone={i.status === 'Resolved' ? 'success' : 'info'} dot>{i.status}</Badge>
              <Meter value={i.status === 'Resolved' ? 100 : 65} className="w-full sm:w-32" tone={i.status === 'Resolved' ? 'success' : 'warning'} />
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
