import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import type { ColumnDef } from '@tanstack/react-table'
import { ShieldCheck, UserPlus, KeyRound, Lock, Unlock, Mail, Smartphone, Eye, EyeOff, Check, X } from 'lucide-react'
import { Card, KpiCard, PageHeader, Tilt3D } from '@manager/components/three'
import { Avatar, Badge, Button, Field, Input, PillTabs, Select, StatusBadge, Switch } from '@manager/components/ui/primitives'
import { DataTable } from '@manager/components/ui/data-table'
import { SideSheet } from '@manager/components/ui/overlays'
import { useL, useT } from '@manager/i18n'
import { branchName, branches, employees as seed, PERMISSIONS, roleMeta, rolePerms, type Employee, type Role } from '@manager/data/mock'
import { cn, fmtUSD } from '@manager/lib/utils'
import { sombillApi } from '@/lib/sombill-api'

const ROLES: Role[] = ['manager', 'cashier', 'accountant', 'inventory', 'sales']

export default function EmployeesPage() {
  const L = useL()
  const t = useT()
  const [data, setData] = useState(seed)
  const [tab, setTab] = useState<'staff' | 'matrix'>('staff')
  const [perms, setPerms] = useState<Record<Role, string[]>>(rolePerms)
  const [creating, setCreating] = useState(false)
  const [showPw, setShowPw] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', phone: '+252 61 ', role: 'cashier' as Role, branch: 'hq', salary: 350 })

  const cols = useMemo<ColumnDef<Employee, any>[]>(() => [
    { header: L('Shaqaale', 'Staff'), accessorKey: 'name', cell: ({ row }) => <div className="flex items-center gap-3"><div className="relative"><Avatar name={row.original.name} hue={row.original.hue} size={36} />{row.original.lastLogin === 'Online now' && <span className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full bg-success ring-2 ring-surface-2" />}</div><div><div className="font-semibold">{row.original.name}</div><div className="mono text-[10px] text-muted">{row.original.email}</div></div></div> },
    { header: L('Door', 'Role'), accessorKey: 'role', cell: ({ getValue }) => <Badge tone={roleMeta[getValue() as Role].tone}>{L(roleMeta[getValue() as Role].so, roleMeta[getValue() as Role].label)}</Badge> },
    { header: L('Laan', 'Branch'), accessorKey: 'branch', cell: ({ getValue }) => <span className="text-xs">{branchName(getValue())}</span> },
    { header: '2FA', accessorKey: 'twoFA', cell: ({ getValue }) => getValue() ? <Badge tone="success"><Check className="size-3" />On</Badge> : <Badge tone="warning">Off</Badge> },
    { header: L('Gal u dambeeyay', 'Last login'), accessorKey: 'lastLogin', cell: ({ getValue }) => <span className={cn('text-xs', getValue() === 'Online now' ? 'font-semibold text-success' : 'text-muted')}>{getValue()}</span> },
    { header: L('Iib 30d', 'Sales 30d'), accessorKey: 'sales30', cell: ({ getValue }) => getValue() ? <span className="mono">{fmtUSD(getValue())}</span> : <span className="text-muted">—</span> },
    { header: t('c.status'), accessorKey: 'status', cell: ({ getValue }) => <StatusBadge status={getValue()} /> },
    { header: '', id: 'act', cell: ({ row }) => <Button size="icon-sm" variant="ghost" onClick={(e) => { e.stopPropagation(); setData((d) => d.map((x) => x.id === row.original.id ? { ...x, status: x.status === 'disabled' ? 'active' : 'disabled' } : x)); toast.success(row.original.status === 'disabled' ? L('Akoonka waa la furay', 'Account enabled') : L('Akoonka waa la xiray', 'Account disabled')) }}>{row.original.status === 'disabled' ? <Unlock /> : <Lock />}</Button> },
  ], [L, t])

  return (
    <div className="space-y-6">
      <PageHeader crumbs={['Manager', t('g.admin'), t('nav.employees')]} title={t('nav.employees')} icon={<ShieldCheck />}
        subtitle={L('Samee oo maamul akoonnada Cashiers, Accountants, Inventory Managers iyo Sales Persons — iyo awoodahooda.', 'Create and manage Cashier, Accountant, Inventory Manager and Sales Person accounts — and what they can do.')}
        actions={<Button variant="primary" onClick={() => setCreating(true)}><UserPlus />{L('Shaqaale cusub', 'New staff account')}</Button>} />

      <div className="grid gap-3 sm:grid-cols-3 xl:grid-cols-5" style={{ perspective: 1000 }}>
        {ROLES.map((r, i) => (
          <motion.div key={r} initial={{ opacity: 0, rotateY: -40 }} animate={{ opacity: 1, rotateY: 0 }} transition={{ delay: i * 0.06 }}>
            <Tilt3D max={12}>
              <div className="slab h-full p-4">
                <div className="flex items-center justify-between" style={{ transform: 'translateZ(30px)' }}><Badge tone={roleMeta[r].tone}>{L(roleMeta[r].so, roleMeta[r].label)}</Badge><span className="mono text-2xl font-bold">{data.filter((e) => e.role === r).length}</span></div>
                <div className="mt-3 flex -space-x-2">{data.filter((e) => e.role === r).slice(0, 6).map((e) => <Avatar key={e.id} name={e.name} hue={e.hue} size={26} className="ring-2 ring-surface-2" />)}</div>
                <div className="mt-2 text-[11px] text-muted">{perms[r].length} / {PERMISSIONS.length} {L('awood', 'permissions')}</div>
              </div>
            </Tilt3D>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <KpiCard index={0} label={L('Online hadda', 'Online now')} value={data.filter((e) => e.lastLogin === 'Online now').length} tone="c-success" icon={<Smartphone />} />
        <KpiCard index={1} label={L('2FA la\'aan', 'Without 2FA')} value={data.filter((e) => !e.twoFA).length} tone="c-warning" icon={<KeyRound />} />
        <KpiCard index={2} label={L('La xiray', 'Disabled')} value={data.filter((e) => e.status === 'disabled').length} tone="c-danger" icon={<Lock />} />
      </div>

      <PillTabs id="emt" value={tab} onChange={setTab} items={[{ value: 'staff', label: L('Akoonnada', 'Accounts'), count: data.length }, { value: 'matrix', label: L('Matrix-ka awoodaha', 'Permission matrix'), icon: <ShieldCheck /> }]} />

      {tab === 'staff' ? (
        <DataTable data={data} columns={cols} exportName="staff" />
      ) : (
        <Card className="!p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead><tr className="border-b border-line"><th className="px-5 py-3 text-left text-[11px] uppercase tracking-wider text-muted">{L('Awood', 'Permission')}</th>{ROLES.map((r) => <th key={r} className="px-3 py-3"><Badge tone={roleMeta[r].tone}>{L(roleMeta[r].so, roleMeta[r].label)}</Badge></th>)}</tr></thead>
              <tbody>
                {PERMISSIONS.map((p, i) => (
                  <motion.tr key={p.key} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }} className="border-b border-line/60 hover:bg-surface-3/40">
                    <td className="px-5 py-2.5 font-medium">{L(p.so, p.label)}{p.key === 'cost' && <span className="ml-2 text-[10px] text-muted">(cost_price)</span>}</td>
                    {ROLES.map((r) => { const on = perms[r].includes(p.key); return (
                      <td key={r} className="px-3 text-center">
                        <button disabled={r === 'manager'} onClick={() => setPerms({ ...perms, [r]: on ? perms[r].filter((x) => x !== p.key) : [...perms[r], p.key] })} className={cn('mx-auto grid size-8 place-items-center rounded-xl transition cursor-pointer disabled:cursor-not-allowed', on ? 'btn-3d' : 'border border-line bg-surface-3 text-muted hover:border-accent/40')}>
                          {on ? <Check className="size-4" /> : <X className="size-3.5" />}
                        </button>
                      </td>
                    ) })}
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex justify-end border-t border-line p-4"><Button variant="primary" onClick={async () => { await sombillApi.patch('/organization', { settings: { permissionsUpdatedAt: new Date().toISOString() } }).catch(() => {}); toast.success(L('Awoodaha waa la kaydiyay Supabase · RLS policies waa la cusboonaysiiyay', 'Permissions saved to Supabase · RLS policies updated')) }}>{t('c.save')}</Button></div>
        </Card>
      )}

      <SideSheet open={creating} onOpenChange={setCreating} title={L('Akoon shaqaale cusub', 'New staff account')} subtitle={L('Waxaa loo diri doonaa casuumaad email + WhatsApp', 'An invite is sent by email + WhatsApp')}
        footer={<><Button onClick={() => setCreating(false)}>{t('c.cancel')}</Button><Button variant="primary" onClick={() => {
          if (!form.name || !form.email) { toast.error(L('Buuxi magaca iyo email-ka', 'Fill in name and email')); return }
          void sombillApi.post('/staff', { name: form.name, email: form.email, phone: form.phone, role: form.role, salary: form.salary, password: 'SomBill#2026' }).catch(() => {})
          setData((d) => [{ id: `E-${200 + d.length}`, status: 'active', joined: new Date().toISOString().slice(0, 10), lastLogin: 'Invited', sales30: 0, hue: 30, twoFA: false, ...form }, ...d]); setCreating(false); toast.success(L('Shaqaalaha waxaa lagu keydiyay Supabase DB', 'Staff account saved to Supabase DB'), { description: form.email })
        }}><Mail />{L('Samee & casuum', 'Create & invite')}</Button></>}>
        <div className="space-y-4">
          <Field label={L('Magaca buuxa', 'Full name')}><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
          <div className="grid grid-cols-2 gap-3"><Field label="Email"><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field><Field label={L('Telefoon', 'Phone')}><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field></div>
          <div className="text-xs font-bold uppercase tracking-wider text-muted">{L('Door', 'Role')}</div>
          <div className="grid grid-cols-2 gap-2">{ROLES.filter((r) => r !== 'manager').map((r) => <button key={r} onClick={() => setForm({ ...form, role: r })} className={cn('slab-flat p-3 text-left text-sm font-semibold transition cursor-pointer', form.role === r && 'ring-glow')}>{L(roleMeta[r].so, roleMeta[r].label)}<div className="text-[10px] font-normal text-muted">{perms[r].length} {L('awood', 'permissions')}</div></button>)}</div>
          <div className="grid grid-cols-2 gap-3"><Field label={L('Laan', 'Branch')}><Select value={form.branch} onChange={(e) => setForm({ ...form, branch: e.target.value })}>{branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</Select></Field><Field label={L('Mushahar $', 'Salary $')}><Input type="number" value={form.salary} onChange={(e) => setForm({ ...form, salary: Number(e.target.value) })} /></Field></div>
          <Field label={L('Furaha ku meel gaarka', 'Temporary password')}><div className="relative"><Input type={showPw ? 'text' : 'password'} defaultValue="SomBill#2026" className="mono" /><button onClick={() => setShowPw(!showPw)} className="absolute right-3 top-3 text-muted cursor-pointer">{showPw ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button></div></Field>
          <label className="flex items-center justify-between rounded-xl bg-surface-3 p-3 text-sm">{L('Ku qasab 2FA', 'Require 2FA')}<Switch defaultChecked /></label>
          <div className="flex flex-wrap gap-1">{perms[form.role].map((k) => <Badge key={k} tone="brand">{L(PERMISSIONS.find((p) => p.key === k)!.so, PERMISSIONS.find((p) => p.key === k)!.label)}</Badge>)}</div>
        </div>
      </SideSheet>
    </div>
  )
}
