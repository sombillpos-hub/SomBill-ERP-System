import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Bell, CheckCheck } from 'lucide-react'
import { PageHeader } from '@super-admin/components/three'
import { Button, PillTabs } from '@super-admin/components/ui/primitives'
import { useNotifications } from '@super-admin/store/notifications'
import { notifIcon } from '@super-admin/components/layout/Topbar'
import { useT } from '@super-admin/i18n'
import { cn } from '@super-admin/lib/utils'
import type { NotifKind } from '@super-admin/data/mock'

export default function NotificationsPage() {
  const t = useT()
  const { items, markAll, markRead, push } = useNotifications()
  const [f, setF] = useState<'all' | 'unread' | NotifKind>('all')
  const list = items.filter((n) => (f === 'all' ? true : f === 'unread' ? !n.read : n.kind === f))
  return (
    <div className="space-y-5">
      <PageHeader crumbs={['Super Admin', t('nav.account'), t('n.title')]} title={t('n.title')} subtitle={t('n.sub')} icon={<Bell />}
        actions={<><Button onClick={() => push({ kind: 'tenant', title: 'Test notification', body: 'Realtime pipeline is working ✓' })}>Send test</Button><Button variant="primary" onClick={markAll}><CheckCheck />{t('top.markAll')}</Button></>} />
      <PillTabs id="nf" value={f} onChange={setF} items={[
        { value: 'all', label: t('c.all'), count: items.length }, { value: 'unread', label: 'Unread', count: items.filter((i) => !i.read).length },
        { value: 'tenant', label: 'Tenants' }, { value: 'billing', label: 'Billing' }, { value: 'security', label: 'Security' }, { value: 'system', label: 'System' }, { value: 'inquiry', label: 'Inquiries' },
      ]} />
      <div className="space-y-3" style={{ perspective: 1200 }}>
        <AnimatePresence initial={false}>
          {list.map((n, i) => {
            const I = notifIcon[n.kind]
            return (
              <motion.div layout key={n.id} initial={{ opacity: 0, rotateX: -50, y: -20 }} animate={{ opacity: 1, rotateX: 0, y: 0 }} exit={{ opacity: 0, x: 60 }} transition={{ delay: i * 0.03 }}
                onClick={() => markRead(n.id)} className={cn('slab flex cursor-pointer items-center gap-4 !p-4 transition hover:-translate-y-0.5', !n.read && 'beam')}>
                <div className={cn('cube size-12 [&_svg]:size-5', I.cls)}><I.icon /></div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2"><span className="font-semibold">{n.title}</span>{!n.read && <span className="size-2 rounded-full bg-accent shadow-[0_0_10px_#FC8321]" />}</div>
                  <div className="text-sm text-muted">{n.body}</div>
                </div>
                <span className="mono shrink-0 text-xs text-muted">{n.time}</span>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>
    </div>
  )
}
