import { Fragment, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, Cell } from 'recharts'
import { Check, Crown, Layers, Minus, Pencil, Plus, Rocket, Sparkles, Store, Users, Package, HardDrive, MessageCircle } from 'lucide-react'
import { Card, CardHeader, ChartTooltip, PageHeader, Tilt3D, AnimatedNumber } from '@super-admin/components/three'
import { Badge, Button, Field, Input, PillTabs, Switch, Textarea } from '@super-admin/components/ui/primitives'
import { SideSheet } from '@super-admin/components/ui/overlays'
import { featureMatrix, plans as seed, type Plan } from '@super-admin/data/mock'
import { useT } from '@super-admin/i18n'
import { cn, fmtUSD } from '@super-admin/lib/utils'

const icons = { starter: Rocket, pro: Sparkles, enterprise: Crown }

function PlanCard({ p, cycle, i, onEdit }: { p: Plan; cycle: 'month' | 'year'; i: number; onEdit: () => void }) {
  const t = useT()
  const popular = p.id === 'pro'
  const Icon = icons[p.id]
  const price = cycle === 'month' ? p.monthly : p.yearly
  return (
    <motion.div initial={{ opacity: 0, y: 60, rotateX: -30 }} animate={{ opacity: 1, y: popular ? -14 : 0, rotateX: 0 }} transition={{ delay: i * 0.12, type: 'spring', stiffness: 100, damping: 15 }} style={{ transformPerspective: 1000 }}>
      <Tilt3D max={10}>
        <div className={cn('slab relative h-full overflow-hidden !rounded-[28px] p-7', popular && 'beam')} style={popular ? { boxShadow: 'var(--glow), 0 1px 0 var(--slab-edge), 0 2px 0 var(--slab-edge), 0 3px 0 var(--slab-edge-2), 0 4px 0 var(--slab-edge-2), var(--shadow-deep)' } : undefined}>
          <div className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full opacity-60 blur-3xl" style={{ background: p.color }} />
          {popular && <div className="absolute right-5 top-5"><Badge tone="brand" className="!bg-brand-gradient !text-white !border-transparent"><Sparkles className="size-3" />{t('p.popular')}</Badge></div>}
          <div className="relative" style={{ transform: 'translateZ(50px)' }}>
            <div className="cube size-14 [&_svg]:size-7" style={{ background: `linear-gradient(145deg, #FFC08A, ${p.color})` }}><Icon /></div>
            <h3 className="mt-5 font-display text-2xl font-bold">{p.name}</h3>
            <p className="text-sm text-muted">{p.tagline}</p>
            <div className="mt-5 flex items-end gap-1">
              <span className="mono text-5xl font-extrabold tracking-tight"><AnimatedNumber value={price} format={(n) => `$${Math.round(n)}`} /></span>
              <span className="mb-1.5 text-sm text-muted">{cycle === 'month' ? t('p.perMonth') : t('p.perYear')}</span>
            </div>
            {cycle === 'year' && <div className="mt-1 text-xs font-semibold text-success">Save {fmtUSD(p.monthly * 12 - p.yearly)} / year</div>}
          </div>
          <div className="relative mt-6 grid grid-cols-2 gap-2" style={{ transform: 'translateZ(30px)' }}>
            {[
              { i: Store, l: 'Branches', v: p.branches }, { i: Users, l: 'Users', v: p.users },
              { i: Package, l: 'Products', v: p.products }, { i: HardDrive, l: 'Storage', v: `${p.storageGb} GB` },
            ].map((x) => (
              <div key={x.l} className="rounded-xl border border-line bg-surface-3/70 p-2.5">
                <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-muted"><x.i className="size-3" />{x.l}</div>
                <div className="mono mt-0.5 text-sm font-bold">{typeof x.v === 'number' ? x.v.toLocaleString() : x.v}</div>
              </div>
            ))}
          </div>
          <ul className="relative mt-6 space-y-2.5" style={{ transform: 'translateZ(20px)' }}>
            {p.features.map((f) => (
              <li key={f} className="flex items-center gap-2.5 text-sm"><span className="grid size-5 place-items-center rounded-full bg-success/15 text-success"><Check className="size-3" /></span>{f}</li>
            ))}
          </ul>
          <div className="relative mt-7 flex items-center justify-between border-t border-line pt-5" style={{ transform: 'translateZ(30px)' }}>
            <div><div className="mono text-2xl font-bold">{p.subscribers}</div><div className="text-xs text-muted">{t('p.subscribers')}</div></div>
            <Button variant={popular ? 'primary' : 'secondary'} onClick={onEdit}><Pencil />{t('c.edit')}</Button>
          </div>
        </div>
      </Tilt3D>
    </motion.div>
  )
}

export default function PlansPage() {
  const t = useT()
  const [params, setParams] = useSearchParams()
  const [cycle, setCycle] = useState<'month' | 'year'>('month')
  const [data, setData] = useState(seed)
  const [editing, setEditing] = useState<Plan | null>(null)
  const [draft, setDraft] = useState<Plan | null>(null)

  useEffect(() => {
    if (params.get('new')) {
      const blank: Plan = { id: 'starter', name: 'New plan', tagline: '', monthly: 49, yearly: 490, branches: 2, users: 6, products: 1500, storageGb: 5, whatsapp: 1000, subscribers: 0, color: '#FC8321', features: [], active: false }
      setEditing(blank); setDraft(blank); setParams({}, { replace: true })
    }
  }, [params, setParams])

  const revenue = data.map((p) => ({ name: p.name, value: p.subscribers * p.monthly, color: p.color }))

  return (
    <div>
      <PageHeader crumbs={['Super Admin', t('nav.tenants'), t('p.title')]} title={t('p.title')} subtitle={t('p.sub')} icon={<Layers />}
        actions={<>
          <PillTabs id="cycle" value={cycle} onChange={setCycle} items={[{ value: 'month', label: t('c.month') }, { value: 'year', label: <span className="flex items-center gap-1.5">{t('c.year')} <span className="rounded bg-success/20 px-1 text-[10px] text-success">-17%</span></span> }]} />
          <Button variant="primary" onClick={() => { const b = { ...data[0]!, name: 'New plan', subscribers: 0 }; setEditing(b); setDraft(b) }}><Plus />{t('p.new')}</Button>
        </>} />

      <div className="mb-8 grid items-start gap-6 pt-4 lg:grid-cols-3">
        {data.map((p, i) => <PlanCard key={p.id} p={p} i={i} cycle={cycle} onEdit={() => { setEditing(p); setDraft({ ...p }) }} />)}
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2 !p-0 overflow-hidden">
          <div className="p-5 pb-2"><CardHeader title={t('p.compare')} subtitle="What each package unlocks" icon={<Layers />} /></div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] text-sm">
              <thead>
                <tr className="border-b border-line">
                  <th className="px-5 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-muted">Feature</th>
                  {data.map((p) => <th key={p.id} className="px-5 py-3 text-center font-display text-sm font-semibold" style={{ color: p.color }}>{p.name}</th>)}
                </tr>
              </thead>
              <tbody>
                {featureMatrix.map((g) => (
                  <Fragment key={g.group}>
                    <tr><td colSpan={4} className="bg-surface-3/70 px-5 py-2 text-[10px] font-bold uppercase tracking-[.18em] text-accent">{g.group}</td></tr>
                    {g.rows.map((r) => (
                      <tr key={r.label} className="border-b border-line hover:bg-surface-3/50">
                        <td className="px-5 py-2.5">{r.label}</td>
                        {r.v.map((v, i) => (
                          <td key={i} className="px-5 py-2.5 text-center">
                            {v === true ? <span className="inline-grid size-6 place-items-center rounded-full bg-success/15 text-success"><Check className="size-3.5" /></span>
                              : v === false ? <Minus className="mx-auto size-4 text-muted/50" />
                              : <span className="mono font-semibold">{v}</span>}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        <Card>
          <CardHeader title={t('p.distribution')} subtitle="Monthly recurring revenue" icon={<MessageCircle />} />
          <div className="h-64">
            <ResponsiveContainer>
              <BarChart data={revenue} margin={{ left: -10 }}>
                <CartesianGrid vertical={false} strokeDasharray="3 6" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} tickFormatter={(v) => `$${v / 1000}k`} />
                <Tooltip content={<ChartTooltip money />} />
                <Bar dataKey="value" name="MRR" radius={[10, 10, 2, 2]}>{revenue.map((r) => <Cell key={r.name} fill={r.color} />)}</Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 space-y-2">
            {revenue.map((r) => (
              <div key={r.name} className="flex items-center justify-between rounded-xl bg-surface-3 px-3 py-2 text-sm"><span className="flex items-center gap-2"><span className="size-2.5 rounded-full" style={{ background: r.color }} />{r.name}</span><span className="mono font-bold">{fmtUSD(r.value)}</span></div>
            ))}
          </div>
        </Card>
      </div>

      <SideSheet open={!!editing} onOpenChange={(v) => !v && setEditing(null)} title={editing?.subscribers === 0 ? t('p.new') : `${t('p.editPlan')} · ${editing?.name}`} subtitle="Changes apply to new subscriptions and renewals."
        footer={<><Button onClick={() => setEditing(null)}>{t('c.cancel')}</Button><Button variant="primary" onClick={() => { if (draft) setData((d) => d.map((p) => (p.id === draft.id && editing?.subscribers ? draft : p))); setEditing(null); toast.success(t('st.saved')) }}>{t('c.save')}</Button></>}>
        {draft && (
          <div className="space-y-4">
            <Field label="Plan name"><Input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></Field>
            <Field label="Tagline"><Input value={draft.tagline} onChange={(e) => setDraft({ ...draft, tagline: e.target.value })} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Monthly price (USD)"><Input type="number" value={draft.monthly} onChange={(e) => setDraft({ ...draft, monthly: +e.target.value })} /></Field>
              <Field label="Yearly price (USD)"><Input type="number" value={draft.yearly} onChange={(e) => setDraft({ ...draft, yearly: +e.target.value })} /></Field>
              <Field label="Max branches"><Input value={String(draft.branches)} onChange={(e) => setDraft({ ...draft, branches: +e.target.value || 'Unlimited' })} /></Field>
              <Field label="Max users"><Input value={String(draft.users)} onChange={(e) => setDraft({ ...draft, users: +e.target.value || 'Unlimited' })} /></Field>
              <Field label="Max products"><Input value={String(draft.products)} onChange={(e) => setDraft({ ...draft, products: +e.target.value || 'Unlimited' })} /></Field>
              <Field label="Storage (GB)"><Input type="number" value={draft.storageGb} onChange={(e) => setDraft({ ...draft, storageGb: +e.target.value })} /></Field>
            </div>
            <Field label="Features (one per line)"><Textarea rows={6} value={draft.features.join('\n')} onChange={(e) => setDraft({ ...draft, features: e.target.value.split('\n') })} /></Field>
            <div className="flex items-center justify-between rounded-2xl border border-line bg-surface-3 p-4">
              <div><div className="font-semibold">Visible on pricing page</div><div className="text-xs text-muted">Show this plan on sombill.so/pricing</div></div>
              <Switch checked={draft.active} onCheckedChange={(v) => setDraft({ ...draft, active: v })} />
            </div>
            <div className="flex items-center justify-between rounded-2xl border border-line bg-surface-3 p-4">
              <div><div className="font-semibold">14-day free trial</div><div className="text-xs text-muted">New tenants can trial this plan</div></div>
              <Switch defaultChecked />
            </div>
          </div>
        )}
      </SideSheet>
    </div>
  )
}
