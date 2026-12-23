import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { motion, AnimatePresence } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import type { ColumnDef } from '@tanstack/react-table'
import { Ban, Building2, Check, Eye, GitBranch, Layers, LayoutGrid, List, LogIn, MapPin, MoreHorizontal, Package, Play, Plus, Store, Users } from 'lucide-react'
import { PageHeader, Tilt3D } from '@super-admin/components/three'
import { Avatar, Badge, Button, Field, Input, Meter, PillTabs, Select, StatusBadge } from '@super-admin/components/ui/primitives'
import { Dialog, Dropdown, DropdownContent, DropdownItem, DropdownSeparator, DropdownTrigger } from '@super-admin/components/ui/overlays'
import { DataTable } from '@super-admin/components/ui/data-table'
import { useT } from '@super-admin/i18n'
import { cities, planLabel, plans, tenants as seed, type PlanId, type Tenant, type TenantStatus } from '@super-admin/data/mock'
import { cn, fmtUSD } from '@super-admin/lib/utils'
import { useCreatePlatformTenant, usePlatformTenants, useUpdateTenantStatus } from '@/hooks/useLiveErp'
import { queryClient } from '@/lib/query-client'
import { MultiBranchGroupModal } from '@super-admin/components/MultiBranchGroupModal'
import { TenantSubscriptionModal } from '@super-admin/components/TenantSubscriptionModal'

const limits: Record<PlanId, { b: number; u: number; p: number }> = {
  starter: { b: 1, u: 3, p: 500 }, pro: { b: 5, u: 15, p: 5000 }, enterprise: { b: 25, u: 150, p: 50000 },
}

function TenantActions({ tn, onSuspend, onActivate, onManage }: { tn: Tenant; onSuspend: () => void; onActivate: () => void; onManage: () => void }) {
  const t = useT()
  const nav = useNavigate()
  return (
    <Dropdown>
      <DropdownTrigger asChild>
        <button onClick={(e) => e.stopPropagation()} className="grid size-8 place-items-center rounded-lg text-muted hover:bg-surface-3 hover:text-fg cursor-pointer"><MoreHorizontal className="size-4" /></button>
      </DropdownTrigger>
      <DropdownContent onClick={(e) => e.stopPropagation()}>
        <DropdownItem onSelect={() => nav(`/super-admin/organizations/${tn.id}`)}><Eye />{t('c.details')}</DropdownItem>
        <DropdownItem onSelect={onManage}><Layers />Renew & Modules</DropdownItem>
        <DropdownItem onSelect={() => toast.success(`Impersonating ${tn.name}`, { description: 'Session is recorded in the audit log.' })}><LogIn />{t('o.impersonate')}</DropdownItem>
        <DropdownSeparator />
        {tn.status === 'suspended' || tn.status === 'pending'
          ? <DropdownItem onSelect={onActivate}><Play />{t('o.activate')}</DropdownItem>
          : <DropdownItem danger onSelect={onSuspend}><Ban />{t('o.suspend')}</DropdownItem>}
      </DropdownContent>
    </Dropdown>
  )
}

function TenantCard({ tn, i, onSuspend, onActivate, onManage }: { tn: Tenant; i: number; onSuspend: () => void; onActivate: () => void; onManage: () => void }) {
  const nav = useNavigate()
  const t = useT()
  const l = limits[tn.plan]
  return (
    <motion.div layout initial={{ opacity: 0, y: 30, rotateX: -25 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ delay: (i % 12) * 0.04, type: 'spring', stiffness: 140, damping: 18 }} style={{ transformPerspective: 900 }}>
      <Tilt3D max={8}>
        <div onClick={() => nav(`/super-admin/organizations/${tn.id}`)} className={cn('slab group h-full cursor-pointer overflow-hidden p-5', tn.status === 'suspended' && 'opacity-75 grayscale-[.4]')}>
          <div className="absolute inset-x-0 top-0 h-20 opacity-70" style={{ background: `linear-gradient(120deg, hsl(${tn.hue} 90% 40% / .35), transparent 70%)` }} />
          <div className="relative flex items-start gap-3" style={{ transform: 'translateZ(30px)' }}>
            <Avatar name={tn.name} hue={tn.hue} size={48} />
            <div className="min-w-0 flex-1">
              <h3 className="truncate font-display text-base font-semibold">{tn.name}</h3>
              <div className="mono text-[11px] text-muted">{tn.id}</div>
            </div>
            <TenantActions tn={tn} onSuspend={onSuspend} onActivate={onActivate} onManage={onManage} />
          </div>
          <div className="relative mt-3 flex flex-wrap gap-1.5" style={{ transform: 'translateZ(20px)' }}>
            <StatusBadge status={tn.status} />
            <Badge tone={tn.plan === 'enterprise' ? 'brand' : tn.plan === 'pro' ? 'warning' : 'neutral'}>{planLabel[tn.plan]}</Badge>
            <Badge><MapPin className="size-3" />{tn.city}</Badge>
          </div>
          <div className="relative mt-4 space-y-2.5 text-xs" style={{ transform: 'translateZ(15px)' }}>
            {[
              { icon: Store, label: t('o.branches'), v: tn.branches, m: l.b },
              { icon: Users, label: t('o.users'), v: tn.users, m: l.u },
              { icon: Package, label: t('o.products'), v: tn.products, m: l.p },
            ].map((x) => (
              <div key={x.label}>
                <div className="mb-1 flex items-center justify-between text-muted">
                  <span className="flex items-center gap-1.5"><x.icon className="size-3.5" />{x.label}</span>
                  <span className="mono text-fg-2">{x.v.toLocaleString()} / {tn.plan === 'enterprise' ? '∞' : x.m.toLocaleString()}</span>
                </div>
                <Meter value={x.v} max={x.m} height={5} tone={x.v / x.m > 0.85 ? 'warning' : 'brand'} />
              </div>
            ))}
          </div>
          <div className="relative mt-4 flex items-center justify-between border-t border-line pt-3" style={{ transform: 'translateZ(25px)' }}>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-muted">MRR</div>
              <div className="mono text-lg font-bold">{fmtUSD(tn.mrr)}</div>
            </div>
            <div className="text-right">
              <div className="text-[10px] font-bold uppercase tracking-wider text-muted">{t('o.owner')}</div>
              <div className="text-sm font-medium">{tn.owner}</div>
            </div>
          </div>
        </div>
      </Tilt3D>
    </motion.div>
  )
}

const schema = z.object({
  name: z.string().min(3, 'Business name is required'),
  industry: z.string().min(1),
  city: z.string().min(1),
  owner: z.string().min(3, 'Owner name is required'),
  email: z.string().email('Enter a valid email'),
  phone: z.string().min(7, 'Enter a phone number'),
  plan: z.enum(['starter', 'pro', 'enterprise']),
  trial: z.boolean(),
})
type FormValues = z.infer<typeof schema>

function NewTenantWizard({ open, onOpenChange, onCreate }: { open: boolean; onOpenChange: (v: boolean) => void; onCreate: (v: FormValues) => void }) {
  const t = useT()
  const [step, setStep] = useState(0)
  const { register, handleSubmit, formState: { errors }, trigger, watch, setValue, reset } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', industry: 'Retail', city: 'Mogadishu', owner: '', email: '', phone: '', plan: 'pro', trial: true },
  })
  const plan = watch('plan')
  const steps = [t('o.step1'), t('o.step2'), t('o.step3')]
  const next = async () => {
    const ok = await trigger(step === 0 ? ['name', 'industry', 'city'] : ['owner', 'email', 'phone'])
    if (ok) setStep((s) => s + 1)
  }
  const submit = handleSubmit((v) => { onCreate(v); reset(); setStep(0) })
  return (
    <Dialog open={open} onOpenChange={(v) => { onOpenChange(v); if (!v) setStep(0) }} title={t('o.wizardTitle')} description="Provision a new SomBill workspace in seconds." icon={<Building2 />} className="max-w-xl"
      footer={<>
        {step > 0 && <Button onClick={() => setStep(step - 1)}>{t('c.back')}</Button>}
        {step < 2 ? <Button variant="primary" onClick={next}>{t('c.continue')}</Button> : <Button variant="primary" onClick={submit}><Check />{t('c.create')}</Button>}
      </>}>
      <div className="mb-6 flex items-center gap-2">
        {steps.map((s, i) => (
          <div key={s} className="flex flex-1 items-center gap-2">
            <div className={cn('mono grid size-8 shrink-0 place-items-center rounded-xl text-xs font-bold transition', i <= step ? 'btn-3d' : 'border border-line bg-surface-3 text-muted')}>{i < step ? <Check className="size-4" /> : i + 1}</div>
            <span className={cn('text-xs font-semibold', i <= step ? 'text-fg' : 'text-muted')}>{s}</span>
            {i < 2 && <div className="h-px flex-1 bg-line-strong" />}
          </div>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={step} initial={{ opacity: 0, x: 30, rotateY: -15 }} animate={{ opacity: 1, x: 0, rotateY: 0 }} exit={{ opacity: 0, x: -30, rotateY: 15 }} className="space-y-4" style={{ transformPerspective: 800 }}>
          {step === 0 && <>
            <Field label="Business name" error={errors.name?.message}><Input placeholder="e.g. Hayat Supermarket" {...register('name')} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label={t('o.industry')}><Select {...register('industry')}>{['Retail', 'Hospitality', 'Restaurant', 'Pharmacy', 'Electronics', 'Fashion', 'Wholesale', 'Hardware'].map((x) => <option key={x}>{x}</option>)}</Select></Field>
              <Field label={t('o.city')}><Select {...register('city')}>{cities.map((c) => <option key={c.city}>{c.city}</option>)}</Select></Field>
            </div>
          </>}
          {step === 1 && <>
            <Field label="Owner full name" error={errors.owner?.message}><Input placeholder="e.g. Hodan Jama" {...register('owner')} /></Field>
            <Field label="Email" error={errors.email?.message}><Input type="email" placeholder="owner@business.so" {...register('email')} /></Field>
            <Field label="Phone / WhatsApp" error={errors.phone?.message}><Input placeholder="+252 61 ..." {...register('phone')} /></Field>
          </>}
          {step === 2 && <>
            <div className="grid gap-3 sm:grid-cols-3">
              {plans.map((p) => (
                <button key={p.id} type="button" onClick={() => setValue('plan', p.id)} className={cn('rounded-2xl border p-4 text-left transition cursor-pointer', plan === p.id ? 'border-accent bg-accent/10 ring-glow' : 'border-line bg-surface-3 hover:border-line-strong')}>
                  <div className="font-display font-semibold">{p.name}</div>
                  <div className="mono mt-1 text-xl font-bold">${p.monthly}<span className="text-xs text-muted">/mo</span></div>
                  <div className="mt-1 text-[11px] text-muted">{String(p.branches)} branches · {String(p.users)} users</div>
                </button>
              ))}
            </div>
            <label className="flex items-center gap-3 rounded-xl border border-line bg-surface-3 p-3 text-sm cursor-pointer">
              <input type="checkbox" className="size-4 accent-[#E94312]" {...register('trial')} /> Start with a 14-day free trial
            </label>
          </>}
        </motion.div>
      </AnimatePresence>
    </Dialog>
  )
}

export default function OrganizationsPage() {
  const t = useT()
  const nav = useNavigate()
  const [params, setParams] = useSearchParams()
  const { data: liveTenants } = usePlatformTenants()
  const updateStatusMut = useUpdateTenantStatus()
  const createTenantMut = useCreatePlatformTenant()
  const [data, setData] = useState<Tenant[]>(seed)
  const [view, setView] = useState<'grid' | 'table'>('grid')
  const [status, setStatus] = useState<'all' | TenantStatus>('all')
  const [plan, setPlan] = useState<'all' | PlanId>('all')
  const [q, setQ] = useState('')
  const [confirm, setConfirm] = useState<Tenant | null>(null)
  const [wizard, setWizard] = useState(false)
  const [groupOpen, setGroupOpen] = useState(false)
  const [manageTenant, setManageTenant] = useState<{ id: string; name: string } | null>(null)

  useEffect(() => { if (params.get('new')) { setWizard(true); setParams({}, { replace: true }) } }, [params, setParams])

  useEffect(() => {
    if (liveTenants?.items?.length) {
      const mapped: Tenant[] = liveTenants.items.map((org, idx) => {
        const raw = org as unknown as Record<string, unknown>
        return {
          id: org.id,
          name: org.name,
          owner: String(raw.ownerName ?? org.slug),
          email: String(raw.email ?? `${org.slug}@sombill.so`),
          phone: String(raw.phone ?? '+252 61 000 0000'),
          city: org.city ?? 'Mogadishu',
          region: org.city ?? 'Mogadishu',
          industry: org.industry ?? 'Retail',
          plan: org.planId ?? 'pro',
          status: (org.status as TenantStatus) ?? 'active',
          users: Number(raw.users ?? org.usersCount ?? 1),
          branches: Number(raw.branches ?? org.branchesCount ?? 1),
          products: Number(raw.products ?? org.productsCount ?? 0),
          mrr: Number(org.mrr ?? 0),
          created: org.createdAt ? org.createdAt.slice(0, 10) : '2026-12-18',
          lastActive: 'live',
          health: Number(raw.health ?? 98),
          hue: (idx * 29) % 360,
          gmv: Number(raw.mrr ?? 0) * 18,
        }
      })
      setData(mapped)
    }
  }, [liveTenants])

  const setTenantStatus = (id: string, s: TenantStatus) => {
    setData((d) => d.map((x) => (x.id === id ? { ...x, status: s } : x)))
    if (liveTenants?.items?.some((x) => x.id === id)) {
      updateStatusMut.mutate(
        { id, status: s },
        {
          onError: () => toast.error('Failed to update tenant status in database'),
        }
      )
    }
  }
  const filtered = useMemo(() => data.filter((x) => (status === 'all' || x.status === status) && (plan === 'all' || x.plan === plan) && (!q || `${x.name} ${x.owner} ${x.city} ${x.id}`.toLowerCase().includes(q.toLowerCase()))), [data, status, plan, q])
  const count = (s: TenantStatus) => data.filter((x) => x.status === s).length

  const columns = useMemo<ColumnDef<Tenant, any>[]>(() => [
    { accessorKey: 'name', header: 'Organization', cell: ({ row: { original: tn } }) => (
      <div className="flex items-center gap-3"><Avatar name={tn.name} hue={tn.hue} size={34} /><div><div className="font-semibold">{tn.name}</div><div className="mono text-[11px] text-muted">{tn.id} · {tn.industry}</div></div></div>
    ) },
    { accessorKey: 'owner', header: t('o.owner'), cell: ({ row: { original: tn } }) => <div><div>{tn.owner}</div><div className="mono text-[11px] text-muted">{tn.phone}</div></div> },
    { accessorKey: 'plan', header: t('c.plan'), cell: ({ getValue }) => <Badge tone={getValue() === 'enterprise' ? 'brand' : getValue() === 'pro' ? 'warning' : 'neutral'}>{planLabel[getValue() as PlanId]}</Badge> },
    { accessorKey: 'status', header: t('c.status'), cell: ({ getValue }) => <StatusBadge status={getValue()} /> },
    { accessorKey: 'city', header: t('o.city') },
    { accessorKey: 'branches', header: t('o.branches'), cell: ({ getValue }) => <span className="mono">{getValue()}</span> },
    { accessorKey: 'users', header: t('o.users'), cell: ({ getValue }) => <span className="mono">{getValue()}</span> },
    { accessorKey: 'mrr', header: 'MRR', cell: ({ getValue }) => <span className="mono font-semibold">{fmtUSD(getValue())}</span> },
    { accessorKey: 'created', header: t('c.created'), cell: ({ getValue }) => <span className="mono text-xs text-muted">{getValue()}</span> },
    { id: 'actions', header: '', enableSorting: false, cell: ({ row: { original: tn } }) => <TenantActions tn={tn} onSuspend={() => setConfirm(tn)} onActivate={() => { setTenantStatus(tn.id, 'active'); toast.success(`${tn.name} activated`) }} onManage={() => setManageTenant({ id: tn.id, name: tn.name })} /> },
  ], [t])

  const statusTabs: { value: 'all' | TenantStatus; label: string; count: number }[] = [
    { value: 'all', label: t('c.all'), count: data.length },
    { value: 'active', label: t('c.active'), count: count('active') },
    { value: 'trial', label: t('c.trial'), count: count('trial') },
    { value: 'suspended', label: t('c.suspended'), count: count('suspended') },
    { value: 'pending', label: t('c.pending'), count: count('pending') },
  ]

  return (
    <div>
      <PageHeader crumbs={['Super Admin', t('nav.tenants'), t('o.title')]} title={t('o.title')} subtitle={t('o.sub')} icon={<Building2 />}
        actions={<>
          <Button onClick={() => setGroupOpen(true)}><GitBranch />Multi-Branch Group</Button>
          <Button variant="primary" onClick={() => setWizard(true)}><Plus />{t('o.new')}</Button>
        </>} />

      <div className="mb-5 grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          { l: t('o.total'), v: data.length, c: '', i: Building2 },
          { l: t('c.active'), v: count('active'), c: 'c-success', i: Check },
          { l: t('c.trial'), v: count('trial'), c: 'c-info', i: Play },
          { l: t('c.suspended'), v: count('suspended'), c: 'c-danger', i: Ban },
        ].map((s, i) => (
          <motion.div key={s.l} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} className="slab flex items-center gap-4 !p-4">
            <div className={cn('cube size-11 [&_svg]:size-5', s.c)}><s.i /></div>
            <div><div className="mono text-2xl font-bold">{s.v}</div><div className="text-xs text-muted">{s.l}</div></div>
          </motion.div>
        ))}
      </div>

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <PillTabs id="org-status" value={status} onChange={setStatus} items={statusTabs} />
        <Select value={plan} onChange={(e) => setPlan(e.target.value as 'all' | PlanId)} className="w-44">
          <option value="all">{t('c.plan')}: {t('c.all')}</option>
          {plans.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </Select>
        {view === 'grid' && <Input placeholder={t('c.search')} value={q} onChange={(e) => setQ(e.target.value)} className="w-60" />}
        <div className="ml-auto">
          <PillTabs id="org-view" value={view} onChange={setView} items={[{ value: 'grid', label: t('c.grid'), icon: <LayoutGrid /> }, { value: 'table', label: t('c.table'), icon: <List /> }]} />
        </div>
      </div>

      {view === 'grid' ? (
        <motion.div layout className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {filtered.slice(0, 24).map((tn, i) => (
              <TenantCard key={tn.id} tn={tn} i={i} onSuspend={() => setConfirm(tn)} onActivate={() => { setTenantStatus(tn.id, 'active'); toast.success(`${tn.name} activated`) }} onManage={() => setManageTenant({ id: tn.id, name: tn.name })} />
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <DataTable data={filtered} columns={columns} exportName="sombill-tenants" selectable onRowClick={(r) => nav(`/super-admin/organizations/${r.id}`)}
          bulkActions={(rows, clear) => <>
            <Button size="sm" variant="success" onClick={() => { rows.forEach((r) => setTenantStatus(r.id, 'active')); clear(); toast.success(`${rows.length} tenants activated`) }}><Play />{t('o.activate')}</Button>
            <Button size="sm" variant="danger" onClick={() => { rows.forEach((r) => setTenantStatus(r.id, 'suspended')); clear(); toast.error(`${rows.length} tenants suspended`) }}><Ban />{t('o.suspend')}</Button>
          </>} />
      )}

      <Dialog open={!!confirm} onOpenChange={(v) => !v && setConfirm(null)} title={t('o.suspendConfirm')} description={t('o.suspendBody')} icon={<Ban />}
        footer={<>
          <Button onClick={() => setConfirm(null)}>{t('c.cancel')}</Button>
          <Button variant="primary" onClick={() => { if (confirm) { setTenantStatus(confirm.id, 'suspended'); toast.error(`${confirm.name} suspended`) } setConfirm(null) }}><Ban />{t('o.suspend')}</Button>
        </>}>
        {confirm && (
          <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface-3 p-3">
            <Avatar name={confirm.name} hue={confirm.hue} size={40} />
            <div><div className="font-semibold">{confirm.name}</div><div className="mono text-xs text-muted">{confirm.id} · {confirm.users} users · {confirm.branches} branches</div></div>
          </div>
        )}
      </Dialog>

      <NewTenantWizard open={wizard} onOpenChange={setWizard} onCreate={(v) => {
        createTenantMut.mutate(
          {
            name: v.name,
            industry: v.industry,
            city: v.city,
            plan: v.plan,
            ownerName: v.owner,
            ownerEmail: v.email,
            ownerPhone: v.phone,
            tempPassword: 'SomBill@2026',
            status: v.trial ? 'trial' : 'active',
          },
          {
            onSuccess: (created) => {
              setWizard(false)
              toast.success(`${created.name} created in Supabase DB`, {
                description: `${created.slug} · ${planLabel[v.plan]} · Password: SomBill@2026`,
              })
            },
            onError: (err) => {
              toast.error(err instanceof Error ? err.message : 'Failed to create organization')
            },
          }
        )
      }} />
      <MultiBranchGroupModal
        open={groupOpen}
        onOpenChange={setGroupOpen}
        onCreated={() => {
          void queryClient.invalidateQueries({ queryKey: ['platform', 'tenants'] })
        }}
      />
      <TenantSubscriptionModal
        tenant={manageTenant}
        onClose={() => setManageTenant(null)}
        onUpdated={() => {
          void queryClient.invalidateQueries({ queryKey: ['platform', 'tenants'] })
        }}
      />
    </div>
  )
}
