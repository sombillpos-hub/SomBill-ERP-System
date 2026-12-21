import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { Area, AreaChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { AlertTriangle, Gauge, HardDrive, MessageCircle, MonitorSmartphone, Package, Plus, Store, TrendingUp, UserPlus, Users } from 'lucide-react'
import { Card, CardHeader, ChartTooltip, PageHeader } from '@billing/components/three'
import { Donut3D } from '@billing/components/three/extra'
import { Badge, Button } from '@billing/components/ui/primitives'
import { LimitBar } from '@billing/components/billing/viz'
import { useLimitGuard } from '@billing/components/billing/flows'
import { LIMIT_META, WA_BREAKDOWN, usageSeries, type LimitKey } from '@billing/data/billing'
import { useBilling } from '@billing/store/billing'
import { useUI } from '@billing/store/ui'
import { useL } from '@billing/i18n'
import { cn } from '@billing/lib/utils'

const KEYS: { k: LimitKey; icon: typeof Store }[] = [
  { k: 'branches', icon: Store }, { k: 'users', icon: Users }, { k: 'products', icon: Package },
  { k: 'storageGb', icon: HardDrive }, { k: 'whatsapp', icon: MessageCircle }, { k: 'terminals', icon: MonitorSmartphone },
]

export default function UsagePage() {
  const L = useL()
  const lang = useUI((s) => s.lang)
  const nav = useNavigate()
  const s = useBilling()
  const [sel, setSel] = useState<LimitKey>('products')
  const { guard, wall } = useLimitGuard()
  const series = useMemo(() => usageSeries(sel), [sel])
  const lim = s.limit(sel)
  const growth = (series[29]!.v - series[0]!.v) / 29
  const daysToLimit = lim === null || growth <= 0 ? null : Math.max(0, Math.round((lim - s.used(sel)) / growth))

  return (
    <div className="space-y-5">
      <PageHeader crumbs={[L('Biilasha', 'Billing'), L('Isticmaalka', 'Usage')]} title={L('Isticmaalka & xadka', 'Usage & limits')} subtitle={L('Arag meesha aad joogto, saadaasha goorta aad gaari doonto xadka, iyo sida loo kordhiyo.', 'See where you stand, when you will hit each limit, and how to raise it.')} icon={<Gauge />}
        actions={<>
          <Button onClick={() => guard('users', () => { s.bumpUsage('users', 1); toast.success(L('Isticmaale cusub waa la casuumay', 'Staff member invited'), { description: 'Ilhan Abdi · Cashier' }) })}><UserPlus />{L('Casuun shaqaale', 'Invite staff')}</Button>
          <Button variant="primary" onClick={() => guard('branches', () => nav('/billing/licenses'))}><Plus />{L('Ku dar laan', 'Add branch')}</Button>
        </>} />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {KEYS.map(({ k, icon: Icon }, i) => {
          const u = s.used(k), l = s.limit(k)
          const pct = l === null ? 0 : u / l
          return (
            <motion.button key={k} onClick={() => setSel(k)} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className={cn('slab group !p-5 text-left transition cursor-pointer', sel === k && 'ring-2 ring-accent')}>
              <div className="flex items-center gap-3">
                <div className={cn('cube size-11 [&_svg]:size-5', pct >= 0.95 ? 'c-danger' : pct >= 0.8 ? 'c-warning' : l === null ? 'c-success' : '')}><Icon /></div>
                <div className="min-w-0 flex-1"><div className="font-semibold">{L(LIMIT_META[k].so, LIMIT_META[k].en)}</div><div className="mono text-xs text-muted">{u.toLocaleString('en-US')}{LIMIT_META[k].unit ? ` ${LIMIT_META[k].unit}` : ''} / {l === null ? '∞' : l.toLocaleString('en-US')}</div></div>
                {pct >= 1 ? <Badge tone="danger">{L('Buuxa', 'Full')}</Badge> : pct >= 0.8 ? <Badge tone="warning">{Math.round(pct * 100)}%</Badge> : <Badge tone="success">{l === null ? '∞' : `${Math.round(pct * 100)}%`}</Badge>}
              </div>
              <LimitBar value={u} max={l} className="mt-4" />
            </motion.button>
          )
        })}
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title={`${L(LIMIT_META[sel].so, LIMIT_META[sel].en)} · 30 ${L('maalmood', 'days')}`} subtitle={L('Khadka cas = xadka qorshaha', 'Red line = plan limit')} icon={<TrendingUp />}
            action={daysToLimit !== null && daysToLimit < 120 ? <Badge tone={daysToLimit < 20 ? 'danger' : 'warning'}><AlertTriangle className="size-3" />{L(`Xadka ~${daysToLimit} maalmood`, `Limit in ~${daysToLimit} days`)}</Badge> : undefined} />
          <div className="h-72">
            <ResponsiveContainer>
              <AreaChart data={series} margin={{ left: -6, right: 10 }}>
                <defs><linearGradient id="ug" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#FC8321" stopOpacity={0.6} /><stop offset="100%" stopColor="#BC0007" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid vertical={false} strokeDasharray="3 6" />
                <XAxis dataKey="d" axisLine={false} tickLine={false} interval={4} />
                <YAxis axisLine={false} tickLine={false} domain={[0, (dataMax: number) => Math.max(dataMax, lim ?? 0) * 1.08]} />
                <Tooltip content={<ChartTooltip />} />
                {lim !== null && <ReferenceLine y={lim} stroke="#FF4D6A" strokeDasharray="6 4" strokeWidth={2} label={{ value: L('Xad', 'Limit'), fill: '#FF4D6A', fontSize: 11, position: 'insideTopRight' }} />}
                <Area type="monotone" dataKey="v" name={L(LIMIT_META[sel].so, LIMIT_META[sel].en)} stroke="#FC8321" strokeWidth={2.5} fill="url(#ug)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card>
          <CardHeader title={L('Fariimaha WhatsApp', 'WhatsApp messages')} subtitle={`${s.used('whatsapp').toLocaleString()} / ${s.limit('whatsapp')?.toLocaleString()}`} icon={<MessageCircle />} action={<Button size="sm" onClick={() => nav('/billing/addons?buy=wa1000')}><Plus />1,000</Button>} />
          <div className="grid place-items-center">
            <Donut3D data={WA_BREAKDOWN.map((w) => ({ label: lang === 'so' ? w.so : w.en, value: w.v, color: w.color }))} size={220} center={<span className="mono text-2xl font-extrabold">{Math.round((s.used('whatsapp') / (s.limit('whatsapp') ?? 1)) * 100)}%</span>} sub={L('la isticmaalay', 'used')} />
          </div>
          <div className="mt-3 space-y-1.5">
            {WA_BREAKDOWN.map((w) => <div key={w.en} className="flex items-center justify-between rounded-lg bg-surface-3 px-3 py-1.5 text-xs"><span className="flex items-center gap-2"><span className="size-2 rounded-full" style={{ background: w.color }} />{lang === 'so' ? w.so : w.en}</span><span className="mono font-semibold">{w.v.toLocaleString()}</span></div>)}
          </div>
        </Card>
      </div>
      {wall}
    </div>
  )
}
