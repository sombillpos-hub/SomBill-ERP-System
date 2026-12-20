import { useState } from 'react'
import { motion } from 'framer-motion'
import { History, ShieldAlert, Info, AlertTriangle, Monitor } from 'lucide-react'
import { KpiCard, PageHeader } from '@manager/components/three'
import { Avatar, Badge, Input, PillTabs } from '@manager/components/ui/primitives'
import { useL, useT } from '@manager/i18n'
import { activity, employees, type Activity } from '@manager/data/mock'
import { cn } from '@manager/lib/utils'
import { UniversalExportMenu } from '@/components/shared/ExportMenu'

const SEV = { info: { icon: Info, cls: 'c-info', tone: 'info' as const }, warning: { icon: AlertTriangle, cls: 'c-warning', tone: 'warning' as const }, critical: { icon: ShieldAlert, cls: 'c-danger', tone: 'danger' as const } }

export default function ActivityPage() {
  const L = useL()
  const t = useT()
  const [sev, setSev] = useState<'all' | Activity['severity']>('all')
  const [q, setQ] = useState('')
  const list = activity.filter((a) => (sev === 'all' || a.severity === sev) && (!q || `${a.user} ${a.action} ${a.target} ${a.module}`.toLowerCase().includes(q.toLowerCase())))
  const days = Array.from(new Set(list.map((a) => a.date)))

  return (
    <div className="space-y-6">
      <PageHeader crumbs={['Manager', t('g.admin'), t('nav.activity')]} title={t('nav.activity')} icon={<History />}
        subtitle={L('Cid samaysay maxay, goorma iyo xagee — dhammaan laamaha.', 'Who did what, when and where — across every branch.')}
        actions={<UniversalExportMenu filename="activity-log" size="md" title="Manager Activity Log" getRows={() => list as unknown as Record<string, unknown>[]} />} />
      <div className="grid gap-4 sm:grid-cols-3">
        <KpiCard index={0} label={L('Dhacdooyin maanta', 'Events today')} value={activity.filter((a) => a.date === activity[0]!.date).length} icon={<History />} />
        <KpiCard index={1} label={L('Digniino', 'Warnings')} value={activity.filter((a) => a.severity === 'warning').length} tone="c-warning" icon={<AlertTriangle />} />
        <KpiCard index={2} label={L('Halis', 'Critical')} value={activity.filter((a) => a.severity === 'critical').length} tone="c-danger" icon={<ShieldAlert />} />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <PillTabs id="sev" value={sev} onChange={setSev} items={[{ value: 'all', label: t('c.all'), count: activity.length }, { value: 'info', label: 'Info' }, { value: 'warning', label: L('Digniin', 'Warning') }, { value: 'critical', label: L('Halis', 'Critical') }]} />
        <Input className="w-72" placeholder={L('Raadi qof, fal, rasiid…', 'Search user, action, invoice…')} value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="space-y-8">
        {days.map((d) => (
          <div key={d}>
            <div className="mb-3 flex items-center gap-3"><span className="mono rounded-lg bg-brand-gradient px-3 py-1 text-xs font-bold text-white shadow-[0_2px_0_#7f0005]">{d}</span><span className="h-px flex-1 bg-gradient-to-r from-line-strong to-transparent" /></div>
            <div className="relative space-y-3 pl-8 before:absolute before:inset-y-0 before:left-[15px] before:w-0.5 before:bg-gradient-to-b before:from-accent/60 before:to-transparent">
              {list.filter((a) => a.date === d).map((a, i) => { const S = SEV[a.severity]; const emp = employees.find((e) => e.name === a.user); return (
                <motion.div key={a.id} initial={{ opacity: 0, x: -30, rotateY: -20 }} animate={{ opacity: 1, x: 0, rotateY: 0 }} transition={{ delay: i * 0.03 }} style={{ transformPerspective: 800 }} className="relative">
                  <div className={cn('cube absolute -left-[33px] top-3 size-7 [&_svg]:size-3.5', S.cls)}><S.icon /></div>
                  <div className={cn('slab flex flex-wrap items-center gap-3 !p-3.5', a.severity === 'critical' && 'beam')}>
                    <Avatar name={a.user} hue={emp?.hue ?? 10} size={34} />
                    <div className="min-w-0 flex-1"><div className="text-sm"><b>{a.user}</b> <span className="text-fg-2">{a.action}</span> {a.target !== '—' && <span className="mono text-accent">{a.target}</span>}</div>
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted"><Badge>{a.module}</Badge><span className="flex items-center gap-1"><Monitor className="size-3" />{a.device}</span><span className="mono">{a.ip}</span></div></div>
                    <Badge tone={S.tone}>{a.severity}</Badge><span className="mono text-xs text-muted">{a.time}</span>
                  </div>
                </motion.div>
              ) })}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
