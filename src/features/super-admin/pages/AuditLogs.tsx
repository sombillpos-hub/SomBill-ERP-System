import { useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import type { ColumnDef } from '@tanstack/react-table'
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis } from 'recharts'
import { Fingerprint, KeyRound, Radio, ShieldAlert, ShieldCheck, UserX, Users, Copy, Globe2, MonitorSmartphone } from 'lucide-react'
import { Card, CardHeader, ChartTooltip, KpiCard, PageHeader } from '@super-admin/components/three'
import { Avatar, Badge, Button, PillTabs, StatusBadge, Switch } from '@super-admin/components/ui/primitives'
import { SideSheet } from '@super-admin/components/ui/overlays'
import { DataTable } from '@super-admin/components/ui/data-table'
import { auditLogs as seed, sparkline, type AuditLog, type Severity } from '@super-admin/data/mock'
import { useT } from '@super-admin/i18n'
import { cn } from '@super-admin/lib/utils'

const hist = Array.from({ length: 24 }, (_, i) => ({ h: `${String(i).padStart(2, '0')}`, info: 40 + Math.round(Math.sin(i / 3) * 18 + (i > 7 && i < 22 ? 50 : 0)), warning: 6 + (i * 7) % 11, critical: i % 6 === 0 ? 3 : i % 5 === 0 ? 1 : 0 }))

export default function AuditLogsPage() {
  const t = useT()
  const [logs, setLogs] = useState(seed)
  const [sev, setSev] = useState<'all' | Severity>('all')
  const [live, setLive] = useState(true)
  const [open, setOpen] = useState<AuditLog | null>(null)

  useEffect(() => {
    if (!live) return
    let n = 0
    const id = setInterval(() => {
      const base = seed[(n * 11) % seed.length]!
      const now = new Date()
      setLogs((l) => [{ ...base, id: `EVT-LIVE${(Date.now() % 1e6).toString(16).toUpperCase()}`, time: `2026-12-18 ${now.toTimeString().slice(0, 8)}` }, ...l].slice(0, 300))
      n++
    }, 5000)
    return () => clearInterval(id)
  }, [live])

  const rows = sev === 'all' ? logs : logs.filter((l) => l.severity === sev)
  const columns = useMemo<ColumnDef<AuditLog, any>[]>(() => [
    { accessorKey: 'time', header: 'Timestamp', cell: ({ getValue, row }) => <span className={cn('mono text-xs', row.original.id.startsWith('EVT-LIVE') && 'font-bold text-accent')}>{getValue()}</span> },
    { accessorKey: 'severity', header: t('l.severity'), cell: ({ getValue }) => <StatusBadge status={getValue()} /> },
    { accessorKey: 'action', header: t('l.action'), cell: ({ getValue }) => <code className="mono rounded-md bg-surface-3 px-2 py-0.5 text-xs text-fg">{getValue()}</code> },
    { accessorKey: 'actor', header: t('l.actor'), cell: ({ row: { original: l } }) => <div className="flex items-center gap-2"><Avatar name={l.actor} size={26} hue={l.actor.length * 3} /><div><div className="text-sm">{l.actor}</div><div className="text-[10px] text-muted">{l.actorRole}</div></div></div> },
    { accessorKey: 'tenant', header: 'Tenant', cell: ({ getValue }) => <span className="text-sm text-fg-2">{getValue()}</span> },
    { accessorKey: 'target', header: t('l.target'), cell: ({ getValue }) => <span className="mono text-xs text-muted">{getValue()}</span> },
    { accessorKey: 'ip', header: t('l.ip'), cell: ({ row: { original: l } }) => <div><div className="mono text-xs">{l.ip}</div><div className="text-[10px] text-muted">{l.location}</div></div> },
  ], [t])

  return (
    <div className="space-y-5">
      <PageHeader crumbs={['Super Admin', t('nav.monitoring'), t('l.title')]} title={t('l.title')} subtitle={t('l.sub')} icon={<ShieldCheck />}
        actions={<div className={cn('flex h-10 items-center gap-3 rounded-xl border px-3', live ? 'border-success/30 bg-success/10' : 'border-line bg-surface-3')}>
          <Radio className={cn('size-4', live ? 'text-success animate-pulse' : 'text-muted')} /><span className="text-sm font-semibold">{t('l.stream')}</span><Switch checked={live} onCheckedChange={setLive} />
        </div>} />

      <div className="grid grid-cols-2 gap-5 xl:grid-cols-4">
        <KpiCard index={0} label={t('l.events24')} value={14862} delta={3.1} icon={<Fingerprint />} spark={sparkline(31)} />
        <KpiCard index={1} label={t('l.critical')} value={logs.filter((l) => l.severity === 'critical').length} delta={-12} icon={<ShieldAlert />} tone="c-danger" spark={sparkline(32, 16, -1)} sparkColor="#FF4D6A" />
        <KpiCard index={2} label={t('l.failedLogins')} value={logs.filter((l) => l.action === 'auth.login.failed').length} delta={-4.2} icon={<UserX />} tone="c-warning" spark={sparkline(33)} sparkColor="#FFB547" />
        <KpiCard index={3} label={t('l.uniqueActors')} value={1284} delta={2.6} icon={<Users />} tone="c-info" spark={sparkline(34)} sparkColor="#5B9BFF" />
      </div>

      <Card>
        <CardHeader title="Event volume" subtitle="Events per hour by severity · last 24h" icon={<KeyRound />} action={
          <div className="flex gap-3 text-xs">{[['Info', '#5B9BFF'], ['Warning', '#FFB547'], ['Critical', '#FF4D6A']].map(([l, c]) => <span key={l} className="flex items-center gap-1.5"><span className="size-2 rounded-full" style={{ background: c }} />{l}</span>)}</div>
        } />
        <div className="h-40">
          <ResponsiveContainer>
            <BarChart data={hist} margin={{ left: 0, right: 0 }}>
              <XAxis dataKey="h" axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTooltip />} />
              <Bar dataKey="info" stackId="a" fill="#5B9BFF" fillOpacity={0.7} name="info" />
              <Bar dataKey="warning" stackId="a" fill="#FFB547" name="warning" />
              <Bar dataKey="critical" stackId="a" fill="#FF4D6A" radius={[4, 4, 0, 0]} name="critical" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <PillTabs id="sev" value={sev} onChange={setSev} items={[
        { value: 'all', label: t('c.all'), count: logs.length },
        { value: 'info', label: 'Info', count: logs.filter((l) => l.severity === 'info').length },
        { value: 'warning', label: 'Warning', count: logs.filter((l) => l.severity === 'warning').length },
        { value: 'critical', label: t('l.critical'), count: logs.filter((l) => l.severity === 'critical').length },
      ]} />

      <DataTable data={rows} columns={columns} exportName="sombill-audit-logs" onRowClick={setOpen} pageSize={12} dense />

      <SideSheet open={!!open} onOpenChange={(v) => !v && setOpen(null)} title={<span className="mono">{open?.action}</span>} subtitle={open?.id}>
        {open && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2"><StatusBadge status={open.severity} /><Badge>{open.actorRole}</Badge><Badge tone="brand">Immutable · SHA-256 chained</Badge></div>
            <div className="grid grid-cols-2 gap-3">
              {[[t('l.actor'), open.actor, Users], ['Tenant', open.tenant, ShieldCheck], [t('l.ip'), open.ip, Globe2], ['Device', open.device, MonitorSmartphone]].map(([l, v, I]) => {
                const Icon = I as typeof Users
                return <div key={String(l)} className="slab-flat p-3"><div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-muted"><Icon className="size-3" />{String(l)}</div><div className="mt-1 truncate text-sm font-semibold">{String(v)}</div></div>
              })}
            </div>
            <div>
              <div className="mb-2 flex items-center justify-between"><span className="text-xs font-bold uppercase tracking-wider text-muted">Payload</span><Button size="sm" variant="ghost" onClick={() => { navigator.clipboard?.writeText(JSON.stringify(open, null, 2)); toast.success('Copied') }}><Copy />Copy</Button></div>
              <pre className="mono overflow-x-auto rounded-2xl border border-line bg-[#0b0505] p-4 text-[12px] leading-relaxed text-[#FFD9C2]">
{JSON.stringify({ event_id: open.id, occurred_at: open.time + '+03:00', action: open.action, actor: { name: open.actor, role: open.actorRole }, tenant: open.tenant, target: open.target, context: { ip: open.ip, geo: open.location, user_agent: open.device }, prev_hash: '9f2c…a71e', hash: 'c41b…02fd' }, null, 2)}
              </pre>
            </div>
          </div>
        )}
      </SideSheet>
    </div>
  )
}
