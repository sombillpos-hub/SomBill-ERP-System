import { useState } from 'react'
import { motion } from 'framer-motion'
import { Area, Bar, CartesianGrid, Cell, ComposedChart, Line, Pie, PieChart, PolarAngleAxis, PolarGrid, Radar, RadarChart, ResponsiveContainer, Tooltip, XAxis, YAxis, BarChart } from 'recharts'
import { Activity, BarChart3, Cpu, Database, Grid3x3, MonitorSmartphone, Receipt, ShoppingBag, Users, Zap } from 'lucide-react'
import { Card, CardHeader, ChartTooltip, KpiCard, PageHeader, RingGauge } from '@super-admin/components/three'
import { Avatar, Meter, PillTabs } from '@super-admin/components/ui/primitives'
import { cohort, dauSeries, deviceSplit, moduleUsage, sparkline, tenants } from '@super-admin/data/mock'
import { useT } from '@super-admin/i18n'
import { fmtCompact, fmtUSD } from '@super-admin/lib/utils'
import { UniversalExportMenu } from '@/components/shared/ExportMenu'

const api = Array.from({ length: 24 }, (_, i) => ({ h: `${String(i).padStart(2, '0')}h`, req: Math.round(40 + Math.sin((i - 6) / 3.6) * 34 + (i > 7 && i < 21 ? 40 : 0) + (i % 3) * 6) }))

export default function AnalyticsPage() {
  const t = useT()
  const [range, setRange] = useState<'7d' | '30d' | '90d' | '12m'>('30d')
  return (
    <div className="space-y-5">
      <PageHeader crumbs={['Super Admin', t('nav.monitoring'), t('a.title')]} title={t('a.title')} subtitle={t('a.sub')} icon={<BarChart3 />}
        actions={<><PillTabs id="an-range" value={range} onChange={setRange} items={[{ value: '7d', label: t('c.7d') }, { value: '30d', label: t('c.30d') }, { value: '90d', label: t('c.90d') }, { value: '12m', label: t('c.12m') }]} /><UniversalExportMenu filename={`sombill-analytics-${range}`} size="md" title={`Platform Analytics (${range.toUpperCase()})`} getRows={() => dauSeries as unknown as Record<string, unknown>[]} /></>} />

      <div className="grid grid-cols-2 gap-5 xl:grid-cols-4">
        <KpiCard index={0} label={t('a.dau')} value={4382} delta={6.2} icon={<Users />} spark={sparkline(21)} />
        <KpiCard index={1} label={t('a.mau')} value={11640} delta={9.8} icon={<Activity />} tone="c-violet" spark={sparkline(22)} sparkColor="#A98BFF" />
        <KpiCard index={2} label={t('a.transactions')} value={1184220} format={(n) => fmtCompact(n)} delta={14.1} icon={<Receipt />} tone="c-success" spark={sparkline(23)} sparkColor="#22D39A" />
        <KpiCard index={3} label={t('a.gmv')} value={18420000} format={(n) => `$${fmtCompact(n)}`} delta={11.3} icon={<ShoppingBag />} tone="c-info" spark={sparkline(24)} sparkColor="#5B9BFF" />
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title={t('a.engagement')} subtitle="Daily active users vs POS transactions · December 2026" icon={<Activity />} />
          <div className="h-80">
            <ResponsiveContainer>
              <ComposedChart data={dauSeries} margin={{ left: -6, right: 0 }}>
                <defs>
                  <linearGradient id="dau-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#E94312" stopOpacity={0.6} /><stop offset="100%" stopColor="#E94312" stopOpacity={0} /></linearGradient>
                  <linearGradient id="tx-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#FC8321" stopOpacity={0.5} /><stop offset="100%" stopColor="#BC0007" stopOpacity={0.15} /></linearGradient>
                </defs>
                <CartesianGrid vertical={false} strokeDasharray="3 6" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} interval={4} />
                <YAxis yAxisId="l" axisLine={false} tickLine={false} tickFormatter={(v) => fmtCompact(v)} />
                <YAxis yAxisId="r" orientation="right" axisLine={false} tickLine={false} tickFormatter={(v) => fmtCompact(v)} />
                <Tooltip content={<ChartTooltip />} />
                <Bar yAxisId="r" dataKey="tx" name="Transactions" fill="url(#tx-g)" radius={[6, 6, 0, 0]} barSize={10} />
                <Area yAxisId="l" type="monotone" dataKey="dau" name="DAU" stroke="#E94312" strokeWidth={2.5} fill="url(#dau-g)" />
                <Line yAxisId="l" type="monotone" dataKey="mau" name="MAU" stroke="#A98BFF" strokeDasharray="5 5" dot={false} strokeWidth={2} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card>
          <CardHeader title={t('a.modules')} subtitle="% of tenants using each module weekly" icon={<Cpu />} />
          <div className="h-80">
            <ResponsiveContainer>
              <RadarChart data={moduleUsage} outerRadius="72%">
                <defs><radialGradient id="radar-g"><stop offset="0%" stopColor="#FC8321" stopOpacity={0.8} /><stop offset="100%" stopColor="#BC0007" stopOpacity={0.35} /></radialGradient></defs>
                <PolarGrid stroke="var(--line-strong)" />
                <PolarAngleAxis dataKey="module" tick={{ fill: 'var(--muted)', fontSize: 11 }} />
                <Radar dataKey="value" name="Usage %" stroke="#FC8321" strokeWidth={2} fill="url(#radar-g)" />
                <Tooltip content={<ChartTooltip />} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2 overflow-hidden">
          <CardHeader title={t('a.retention')} subtitle="% of tenants still active N months after sign-up" icon={<Grid3x3 />} />
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] border-separate border-spacing-1.5 text-xs">
              <thead><tr><th className="text-left text-muted">Cohort</th><th className="text-muted">Size</th>{Array.from({ length: 8 }).map((_, i) => <th key={i} className="mono text-muted">M{i}</th>)}</tr></thead>
              <tbody>
                {cohort.map((c, ri) => (
                  <tr key={c.cohort}>
                    <td className="whitespace-nowrap pr-2 font-semibold">{c.cohort}</td>
                    <td className="mono text-center text-muted">{c.size}</td>
                    {Array.from({ length: 8 }).map((_, ci) => {
                      const v = c.values[ci]
                      return (
                        <td key={ci}>
                          {v !== undefined && (
                            <motion.div initial={{ opacity: 0, scale: 0.4, rotateX: 90 }} animate={{ opacity: 1, scale: 1, rotateX: 0 }} transition={{ delay: (ri + ci) * 0.03 }}
                              className="mono grid h-9 place-items-center rounded-lg font-bold text-white"
                              style={{ background: `rgba(${Math.round(188 + (100 - v) * 0.6)}, ${Math.round((100 - v) * 1.6)}, ${Math.round(7 + (100 - v) * 0.3)}, ${0.25 + (v / 100) * 0.75})`, boxShadow: v > 80 ? '0 3px 0 rgba(0,0,0,.25), 0 0 14px rgba(233,67,18,.35)' : '0 2px 0 rgba(0,0,0,.2)' }}>
                              {v}%
                            </motion.div>
                          )}
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        <Card>
          <CardHeader title={t('a.devices')} subtitle="Sessions by platform" icon={<MonitorSmartphone />} />
          <div className="relative h-52">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={deviceSplit} dataKey="value" innerRadius="60%" outerRadius="90%" paddingAngle={4} stroke="none" cornerRadius={8} startAngle={90} endAngle={-270}>
                  {deviceSplit.map((d) => <Cell key={d.name} fill={d.color} />)}
                </Pie>
                <Tooltip content={<ChartTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 grid place-items-center"><div className="text-center"><div className="mono text-2xl font-bold">46%</div><div className="text-[10px] uppercase tracking-widest text-muted">Desktop POS</div></div></div>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {deviceSplit.map((d) => <div key={d.name} className="flex items-center gap-2 rounded-xl bg-surface-3 px-3 py-2 text-xs"><span className="size-2.5 rounded-full" style={{ background: d.color }} />{d.name}<span className="mono ml-auto font-bold">{d.value}%</span></div>)}
          </div>
        </Card>
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <Card>
          <CardHeader title={t('a.api')} subtitle="Requests per hour (thousands) · today" icon={<Zap />} />
          <div className="h-56">
            <ResponsiveContainer>
              <BarChart data={api} margin={{ left: -24 }}>
                <defs><linearGradient id="api-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#FC8321" /><stop offset="100%" stopColor="#BC0007" /></linearGradient></defs>
                <XAxis dataKey="h" axisLine={false} tickLine={false} interval={3} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="req" name="k req" fill="url(#api-g)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card>
          <CardHeader title={t('a.storage')} subtitle="2.8 TB of 5 TB provisioned" icon={<Database />} />
          <div className="flex items-center justify-center py-2"><RingGauge value={56} size={150} stroke={14} label="2.8 TB" sub="used" /></div>
          <div className="mt-3 space-y-3 text-xs">
            {[['Product images', 1320, 'brand'], ['Receipts & PDFs', 760, 'warning'], ['Database', 540, 'info'], ['Backups', 180, 'success']].map(([l, v, tone]) => (
              <div key={String(l)}><div className="mb-1 flex justify-between"><span className="text-muted">{l}</span><span className="mono">{v} GB</span></div><Meter value={Number(v)} max={1500} height={6} tone={tone as 'brand'} /></div>
            ))}
          </div>
        </Card>
        <Card>
          <CardHeader title="Most engaged tenants" subtitle="Actions per user, last 30 days" icon={<Users />} />
          <div className="space-y-2">
            {tenants.slice(3, 10).map((tn, i) => (
              <div key={tn.id} className="flex items-center gap-3 rounded-xl p-1.5 hover:bg-surface-3">
                <Avatar name={tn.name} hue={tn.hue} size={32} />
                <div className="min-w-0 flex-1"><div className="truncate text-sm font-medium">{tn.name}</div><Meter value={100 - i * 9} height={4} className="mt-1" /></div>
                <span className="mono text-xs font-bold">{(980 - i * 87).toLocaleString()}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 text-center text-[11px] text-muted">Avg revenue per account: <span className="mono font-semibold text-fg">{fmtUSD(73.2, 2)}</span></div>
        </Card>
      </div>
    </div>
  )
}
