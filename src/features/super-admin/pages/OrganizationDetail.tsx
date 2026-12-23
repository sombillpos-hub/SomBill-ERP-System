import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ArrowLeft, Ban, Building2, CalendarDays, CreditCard, Layers, LogIn, Mail, MapPin, Phone, ShieldCheck, Store, Users, Activity, Receipt } from 'lucide-react'
import { Card, CardHeader, ChartTooltip, RingGauge, Tilt3D } from '@super-admin/components/three'
import { Avatar, Badge, Button, Meter, PillTabs, StatusBadge } from '@super-admin/components/ui/primitives'
import { Dialog } from '@super-admin/components/ui/overlays'
import { auditLogs, invoices, MONTHS, planLabel, plans, tenants, type PlanId } from '@super-admin/data/mock'
import { cn, fmtUSD, seeded } from '@super-admin/lib/utils'
import { useT } from '@super-admin/i18n'
import { sombillApi } from '@/lib/sombill-api'

export default function OrganizationDetailPage() {
  const { id } = useParams()
  const t = useT()
  const tn = tenants.find((x) => x.id === id) ?? tenants[0]!
  const [tab, setTab] = useState<'overview' | 'branches' | 'users' | 'billing' | 'activity'>('overview')
  const [planOpen, setPlanOpen] = useState(false)
  const [plan, setPlan] = useState<PlanId>(tn.plan)
  const r = seeded(tn.id.length * 991 + tn.hue)
  const sales = MONTHS.map((m, i) => ({ month: m, sales: Math.round(tn.gmv / 14 + i * 900 + r() * 6000) }))
  const lim = { starter: [1, 3, 500], pro: [5, 15, 5000], enterprise: [25, 150, 50000] }[tn.plan]
  const branchNames = ['Main Branch', 'KM4 Branch', 'Bakaara Market', 'Hodan', 'Waddada Makka', 'Airport', 'Wadajir', 'Hargeisa Center']
  const staff = ['Manager', 'Cashier', 'Cashier', 'Accountant', 'Inventory Manager', 'Sales Person', 'Cashier', 'Cashier']
  const people = ['Hodan Jama', 'Abdi Nur', 'Ifrah Aden', 'Omar Hersi', 'Sahra Ali', 'Khalid Egal', 'Naima Osman', 'Yusuf Farah']

  return (
    <div className="space-y-5">
      <Link to="/super-admin/organizations" className="inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-accent"><ArrowLeft className="size-4" />{t('o.title')}</Link>

      <Card beam className="relative overflow-hidden !p-0">
        <div className="relative h-36 overflow-hidden" style={{ background: `linear-gradient(120deg, hsl(${tn.hue} 95% 30%), #BC0007 40%, #E94312 70%, #FC8321)` }}>
          <div className="absolute inset-0 opacity-40" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,.25) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.25) 1px, transparent 1px)', backgroundSize: '30px 30px', transform: 'perspective(300px) rotateX(55deg) scale(2)', transformOrigin: 'bottom' }} />
          <div className="absolute -right-10 -top-10 size-60 rounded-full bg-white/10 blur-2xl" />
        </div>
        <div className="relative flex flex-wrap items-end gap-5 px-6 pb-6">
          <motion.div initial={{ rotateY: -90, y: 20 }} animate={{ rotateY: 0, y: 0 }} transition={{ type: 'spring', stiffness: 120 }} className="-mt-12" style={{ transformPerspective: 600 }}>
            <Avatar name={tn.name} hue={tn.hue} size={96} className="!rounded-3xl ring-4 ring-bg" />
          </motion.div>
          <div className="min-w-0 flex-1 pt-3">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-3xl font-bold">{tn.name}</h1>
              <StatusBadge status={tn.status} />
              <Badge tone="brand"><Layers className="size-3" />{planLabel[plan]}</Badge>
            </div>
            <div className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
              <span className="mono">{tn.id}</span>
              <span className="flex items-center gap-1.5"><MapPin className="size-3.5" />{tn.city}, {tn.region}</span>
              <span className="flex items-center gap-1.5"><Mail className="size-3.5" />{tn.email}</span>
              <span className="flex items-center gap-1.5"><Phone className="size-3.5" />{tn.phone}</span>
              <span className="flex items-center gap-1.5"><CalendarDays className="size-3.5" />Since {tn.created}</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => { toast.success(`Impersonating ${tn.name}`, { description: 'Opening Manager HQ workspace · recorded in audit log' }); window.location.assign('/manager/dashboard') }}><LogIn />{t('o.impersonate')}</Button>
            <Button onClick={() => setPlanOpen(true)}><Layers />{t('p.editPlan')}</Button>
            <Button variant="danger" onClick={async () => { if (/^[0-9a-f-]{36}$/i.test(tn.id)) { await sombillApi.patch(`/platform/tenants/${tn.id}`, { status: 'suspended' }).catch(() => {}) } toast.error(`${tn.name} suspended in Supabase`) }}><Ban />{t('o.suspend')}</Button>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { l: 'MRR', v: fmtUSD(tn.mrr), i: CreditCard, c: 'c-success' },
          { l: 'GMV (month)', v: fmtUSD(tn.gmv), i: Receipt, c: '' },
          { l: 'Health score', v: `${tn.health}/100`, i: ShieldCheck, c: 'c-info' },
          { l: t('o.lastActive'), v: tn.lastActive, i: Activity, c: 'c-violet' },
        ].map((s) => (
          <Tilt3D key={s.l} max={8}><div className="slab flex items-center gap-4 !p-4"><div className={cn('cube size-11 [&_svg]:size-5', s.c)}><s.i /></div><div><div className="mono text-xl font-bold">{s.v}</div><div className="text-xs text-muted">{s.l}</div></div></div></Tilt3D>
        ))}
      </div>

      <PillTabs id="org-detail" value={tab} onChange={setTab} items={[
        { value: 'overview', label: t('nav.overview'), icon: <Building2 /> },
        { value: 'branches', label: t('o.branches'), icon: <Store />, count: tn.branches },
        { value: 'users', label: t('o.users'), icon: <Users />, count: Math.min(tn.users, 8) },
        { value: 'billing', label: t('s.invoices'), icon: <CreditCard /> },
        { value: 'activity', label: 'Activity', icon: <Activity /> },
      ]} />

      {tab === 'overview' && (
        <div className="grid gap-5 xl:grid-cols-3">
          <Card className="xl:col-span-2">
            <CardHeader title="Sales volume processed" subtitle="Gross sales through SomBill POS, 2026" icon={<Receipt />} />
            <div className="h-72">
              <ResponsiveContainer>
                <BarChart data={sales} margin={{ left: -10 }}>
                  <defs><linearGradient id="org-bar" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#FC8321" /><stop offset="100%" stopColor="#BC0007" /></linearGradient></defs>
                  <CartesianGrid vertical={false} strokeDasharray="3 6" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} tickFormatter={(v) => `$${Math.round(v / 1000)}k`} />
                  <Tooltip content={<ChartTooltip money />} />
                  <Bar dataKey="sales" name="Sales" fill="url(#org-bar)" radius={[8, 8, 2, 2]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
          <Card>
            <CardHeader title={t('o.usage')} subtitle={`${planLabel[tn.plan]} limits`} icon={<Layers />} />
            <div className="flex justify-around">
              <RingGauge value={Math.round((tn.branches / lim[0]!) * 100)} size={96} stroke={9} label={tn.branches} sub={t('o.branches')} />
              <RingGauge value={Math.round((tn.users / lim[1]!) * 100)} size={96} stroke={9} label={tn.users} sub={t('o.users')} />
            </div>
            <div className="mt-5 space-y-3 text-sm">
              {[[t('o.products'), tn.products, lim[2]!], ['Storage (GB)', Math.round(tn.products / 900) + 1, plans.find((p) => p.id === tn.plan)!.storageGb], ['WhatsApp msgs', Math.round(tn.users * 31), tn.plan === 'starter' ? 300 : 3000]].map(([l, v, m]) => (
                <div key={String(l)}><div className="mb-1 flex justify-between text-xs"><span className="text-muted">{l}</span><span className="mono">{Number(v).toLocaleString()} / {Number(m).toLocaleString()}</span></div><Meter value={Number(v)} max={Number(m)} tone={Number(v) / Number(m) > 0.85 ? 'warning' : 'brand'} /></div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {tab === 'branches' && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: Math.min(tn.branches, 8) }).map((_, i) => (
            <Tilt3D key={i} max={8}>
              <div className="slab !p-5">
                <div className="flex items-center gap-3"><div className="cube size-10"><Store className="size-5" /></div><div><div className="font-semibold">{branchNames[i]}</div><div className="text-xs text-muted">{tn.city}</div></div>{i === 0 && <Badge tone="brand" className="ml-auto">HQ</Badge>}</div>
                <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                  {[['Staff', 3 + i], ['SKUs', Math.round(tn.products / (i + 1.4))], ['Today', `$${(1200 - i * 90).toLocaleString()}`]].map(([l, v]) => (
                    <div key={String(l)} className="rounded-xl bg-surface-3 p-2"><div className="mono text-sm font-bold">{v}</div><div className="text-[10px] text-muted">{l}</div></div>
                  ))}
                </div>
              </div>
            </Tilt3D>
          ))}
        </div>
      )}

      {tab === 'users' && (
        <Card className="!p-2">
          {people.slice(0, Math.min(tn.users, 8)).map((p, i) => (
            <div key={p} className="flex items-center gap-3 rounded-2xl p-3 hover:bg-surface-3">
              <Avatar name={p} hue={i * 9} size={38} />
              <div className="flex-1"><div className="font-semibold">{p}</div><div className="mono text-xs text-muted">{p.split(' ')[0]!.toLowerCase()}@{tn.email.split('@')[1]}</div></div>
              <Badge tone={i === 0 ? 'brand' : 'neutral'}>{i === 0 ? 'Owner / Manager' : staff[i]}</Badge>
              <span className="mono hidden w-28 text-right text-xs text-muted sm:block">{branchNames[i % tn.branches]}</span>
              <span className={cn('size-2 rounded-full', i % 3 === 0 ? 'bg-success' : 'bg-muted/40')} />
            </div>
          ))}
        </Card>
      )}

      {tab === 'billing' && (
        <Card className="!p-2">
          {invoices.filter((i) => i.tenantId === tn.id).concat(invoices.slice(0, 4)).slice(0, 6).map((inv) => (
            <div key={inv.id} className="flex items-center gap-4 rounded-2xl p-3 hover:bg-surface-3">
              <div className="cube size-9 c-info"><Receipt className="size-4" /></div>
              <div className="flex-1"><div className="mono text-sm font-semibold">{inv.id}</div><div className="text-xs text-muted">{inv.issued} · {inv.method} · {inv.cycle}</div></div>
              <StatusBadge status={inv.status} />
              <span className="mono w-20 text-right font-bold">{fmtUSD(inv.amount)}</span>
            </div>
          ))}
        </Card>
      )}

      {tab === 'activity' && (
        <Card>
          <div className="relative space-y-4 pl-6">
            <div className="absolute bottom-0 left-[7px] top-0 w-px bg-gradient-to-b from-accent via-line-strong to-transparent" />
            {auditLogs.slice(0, 10).map((l) => (
              <div key={l.id} className="relative">
                <span className={cn('absolute -left-6 top-1 size-3.5 rounded-full ring-4 ring-bg', l.severity === 'critical' ? 'bg-danger' : l.severity === 'warning' ? 'bg-warning' : 'bg-accent')} />
                <div className="flex flex-wrap items-center gap-2"><span className="mono text-sm font-semibold">{l.action}</span><StatusBadge status={l.severity} /></div>
                <div className="text-xs text-muted">{l.actor} ({l.actorRole}) · {l.time} · {l.ip}</div>
              </div>
            ))}
          </div>
        </Card>
      )}

      <Dialog open={planOpen} onOpenChange={setPlanOpen} title={t('p.editPlan')} description={`Change the subscription of ${tn.name}. Prorated automatically.`} icon={<Layers />}
        footer={<><Button onClick={() => setPlanOpen(false)}>{t('c.cancel')}</Button><Button variant="primary" onClick={() => { setPlanOpen(false); toast.success(`${tn.name} → ${planLabel[plan]}`) }}>{t('c.confirm')}</Button></>}>
        <div className="space-y-2">
          {plans.map((p) => (
            <button key={p.id} onClick={() => setPlan(p.id)} className={cn('flex w-full items-center gap-3 rounded-2xl border p-3 text-left cursor-pointer', plan === p.id ? 'border-accent bg-accent/10' : 'border-line bg-surface-3')}>
              <span className="size-3 rounded-full" style={{ background: p.color }} />
              <span className="flex-1 font-semibold">{p.name}</span>
              <span className="mono">${p.monthly}/mo</span>
            </button>
          ))}
        </div>
      </Dialog>
    </div>
  )
}
