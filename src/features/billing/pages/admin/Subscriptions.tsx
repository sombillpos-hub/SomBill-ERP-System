import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { toast } from 'sonner'
import type { ColumnDef } from '@tanstack/react-table'
import { Ban, Building2, CalendarPlus, CircleDollarSign, Gift, Hourglass, KeyRound, Play, RefreshCcw, TriangleAlert } from 'lucide-react'
import { KpiCard, PageHeader } from '@billing/components/three'
import { Avatar, Badge, Button, Field, Input, PillTabs, Select, StatusBadge } from '@billing/components/ui/primitives'
import { SideSheet } from '@billing/components/ui/overlays'
import { DataTable } from '@billing/components/ui/data-table'
import { PlanCrystal } from '@billing/components/billing/viz'
import { PLANS, planById, provider, type PlanId, type SubStatus, type TenantSub } from '@billing/data/billing'
import { useAdmin } from '@billing/store/admin'
import { sombillApi } from '@/lib/sombill-api'
import { useL } from '@billing/i18n'
import { fmtUSD } from '@billing/lib/utils'

export default function SubscriptionsPage() {
  const L = useL()
  const [params, setParams] = useSearchParams()
  const tenants = useAdmin((s) => s.tenants)
  const update = useAdmin((s) => s.updateTenant)
  const [f, setF] = useState<'all' | SubStatus>('all')
  const [sel, setSel] = useState<string | null>(null)
  const [credit, setCredit] = useState('10')
  const t = tenants.find((x) => x.id === sel)

  useEffect(() => { const id = params.get('id'); if (id) { setSel(id); setParams({}, { replace: true }) } }, [params, setParams])

  const count = (s: SubStatus) => tenants.filter((x) => x.status === s).length
  const rows = f === 'all' ? tenants : tenants.filter((x) => x.status === f)
  const columns = useMemo<ColumnDef<TenantSub, any>[]>(() => [
    { accessorKey: 'name', header: L('Macmiil', 'Tenant'), cell: ({ row: { original: x } }) => <div className="flex items-center gap-2.5"><Avatar name={x.name} hue={x.hue} size={32} /><div className="min-w-0"><div className="truncate font-medium">{x.name}</div><div className="mono text-[11px] text-muted">{x.id} · {x.city}</div></div></div> },
    { accessorKey: 'plan', header: L('Qorshe', 'Plan'), cell: ({ row: { original: x } }) => <div><span className="font-medium" style={{ color: planById(x.plan).color }}>{planById(x.plan).name}</span><div className="text-[11px] text-muted">{x.cycle}</div></div> },
    { accessorKey: 'status', header: L('Xaalad', 'Status'), cell: ({ row: { original: x } }) => <div className="flex items-center gap-1.5"><StatusBadge status={x.status} />{x.trialLeft && <span className="mono text-[10px] text-info">{x.trialLeft}d</span>}{x.failed && <span className="mono text-[10px] text-warning">×{x.failed}</span>}</div> },
    { accessorKey: 'branches', header: L('Liisamo', 'Licenses'), cell: ({ getValue }) => <span className="mono inline-flex items-center gap-1"><KeyRound className="size-3 text-accent" />{getValue()}</span> },
    { accessorKey: 'mrr', header: 'MRR', cell: ({ getValue }) => <span className="mono font-bold">{fmtUSD(getValue())}</span> },
    { accessorKey: 'method', header: L('Hab', 'Method'), cell: ({ getValue }) => <span className="inline-flex items-center gap-1.5 text-xs"><span className="size-2.5 rounded-full" style={{ background: provider(getValue()).color }} />{provider(getValue()).name}</span> },
    { accessorKey: 'renews', header: L('Cusboonaysiin', 'Renews'), cell: ({ getValue }) => <span className="mono text-xs">{getValue()}</span> },
  ], [L])

  return (
    <div className="space-y-5">
      <PageHeader crumbs={['Super Admin', L('Rukunnada', 'Subscriptions')]} title={L('Rukunnada macaamiisha', 'Tenant subscriptions')} subtitle={L('Beddel qorshe, kordhi tijaabo, sii credit, hakin ama dib u fur — hal meel.', 'Change plans, extend trials, grant credit, suspend or reactivate — in one place.')} icon={<Building2 />} />
      <div className="grid grid-cols-2 gap-5 xl:grid-cols-4">
        <KpiCard index={0} label={L('Firfircoon', 'Active')} value={count('active')} icon={<Play />} tone="c-success" />
        <KpiCard index={1} label={L('Tijaabo', 'Trialing')} value={count('trialing')} icon={<Hourglass />} tone="c-info" foot={L('Beddelka tijaabada 38%', 'Trial → paid 38%')} />
        <KpiCard index={2} label={L('Dib u dhac', 'Past due')} value={count('past_due')} icon={<TriangleAlert />} tone="c-warning" />
        <KpiCard index={3} label="MRR" value={tenants.reduce((a, b) => a + b.mrr, 0)} format={(n) => fmtUSD(n)} icon={<CircleDollarSign />} />
      </div>
      <PillTabs id="sf" value={f} onChange={setF} items={[
        { value: 'all', label: L('Dhammaan', 'All'), count: tenants.length }, { value: 'active', label: L('Firfircoon', 'Active'), count: count('active') },
        { value: 'trialing', label: L('Tijaabo', 'Trialing'), count: count('trialing') }, { value: 'past_due', label: L('Dib u dhac', 'Past due'), count: count('past_due') },
        { value: 'suspended', label: L('Hakad', 'Suspended'), count: count('suspended') }, { value: 'canceled', label: L('La joojiyay', 'Canceled'), count: count('canceled') },
      ]} />
      <DataTable data={rows} columns={columns} exportName="sombill-subscriptions" onRowClick={(x) => setSel(x.id)} />

      <SideSheet open={!!t} onOpenChange={(v) => !v && setSel(null)} title={t?.name} subtitle={t ? `${t.id} · ${t.owner} · ${t.city}` : ''} width={560}
        footer={t && <>
          {t.status === 'suspended' || t.status === 'canceled'
            ? <Button variant="success" onClick={() => { update(t.id, { status: 'active', failed: undefined }); toast.success(L('Dib waa loo furay', 'Reactivated'), { description: t.name }) }}><Play />{L('Dib u fur', 'Reactivate')}</Button>
            : <Button variant="danger" onClick={() => { update(t.id, { status: 'suspended' }); toast(L('Waa la hakiyay', 'Suspended'), { description: t.name }) }}><Ban />{L('Hakin', 'Suspend')}</Button>}
          <Button variant="primary" onClick={() => setSel(null)}>{L('Xir', 'Done')}</Button>
        </>}>
        {t && (
          <div className="space-y-4">
            <div className="flex items-center gap-4 rounded-2xl border border-line bg-surface-3 p-4">
              <PlanCrystal plan={planById(t.plan)} size={90} />
              <div className="flex-1">
                <div className="font-display text-xl font-bold">{planById(t.plan).name}</div>
                <div className="flex flex-wrap items-center gap-2 text-xs"><StatusBadge status={t.status} /><Badge>{t.cycle}</Badge><Badge tone="brand" className="mono">{fmtUSD(t.mrr)}/mo</Badge></div>
                <div className="mt-2 text-xs text-muted">{L('Tan iyo', 'Since')} {t.since} · {L('Cusboonaysiin', 'Renews')} {t.renews} · {t.branches} {L('liisan', 'licenses')} · {t.addons} {L('dheeri', 'add-ons')}</div>
              </div>
            </div>
            <Field label={L('Beddel qorshaha', 'Change plan')}>
              <Select value={t.plan} onChange={(e) => { const p = e.target.value as PlanId; update(t.id, { plan: p, mrr: t.status === 'active' || t.status === 'past_due' ? planById(p).monthly + t.addons * 9 : 0 }); toast.success(L('Qorshaha waa la beddelay', 'Plan changed'), { description: `${t.name} → ${planById(p).name}` }) }}>
                {PLANS.map((p) => <option key={p.id} value={p.id}>{p.name} · ${p.monthly}/mo</option>)}
              </Select>
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Button onClick={() => { update(t.id, { status: 'trialing', trialLeft: (t.trialLeft ?? 0) + 7 }); toast.success(L('Tijaabada +7 maalmood', 'Trial extended +7 days'), { description: t.name }) }}><CalendarPlus />{L('Tijaabo +7', 'Trial +7 days')}</Button>
              <Button onClick={() => { update(t.id, { failed: undefined, status: t.status === 'past_due' ? 'active' : t.status }); toast.success(L('Lacag-bixin ayaa dib loo isku dayay ✓', 'Payment retried ✓'), { description: `${provider(t.method).name} · ${fmtUSD(t.mrr)}` }) }}><RefreshCcw />{L('Isku day lacagta', 'Retry charge')}</Button>
            </div>
            <div className="rounded-2xl border border-line bg-surface-3 p-4">
              <div className="mb-2 flex items-center gap-2 text-sm font-semibold"><Gift className="size-4 text-accent" />{L('Sii credit akoon', 'Grant account credit')}</div>
              <div className="flex gap-2"><Input value={credit} onChange={(e) => setCredit(e.target.value)} className="mono" /><Button variant="primary" onClick={() => { const amt = Number(credit); if (!amt || amt <= 0) return; if (/^[0-9a-f-]{36}$/i.test(t.id)) { void sombillApi.patch(`/platform/billing/subscriptions/${t.id}`, { grantCredit: amt }).catch(() => {}) } toast.success(L(`$${amt} credit ayaa la siiyay`, `$${amt} credit granted`), { description: L('Waxaa laga jarayaa biilka xiga', 'Applied to next invoice') }) }}>{L('Sii', 'Grant')}</Button></div>
            </div>
          </div>
        )}
      </SideSheet>
    </div>
  )
}
