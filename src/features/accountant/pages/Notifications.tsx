import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Bell, CheckCheck } from 'lucide-react'
import { PageHeader } from '@accountant/components/three'
import { Button, PillTabs } from '@accountant/components/ui/primitives'
import { useNotifications } from '@accountant/store/notifications'
import { notifIcon } from '@accountant/components/layout/Topbar'
import { useT, useL } from '@accountant/i18n'
import { cn } from '@accountant/lib/utils'
import type { NotifKind } from '@accountant/data/mock'

export default function NotificationsPage() {
  const t = useT()
  const L = useL()
  const { items, markAll, markRead, push } = useNotifications()
  const [f, setF] = useState<'all' | 'unread' | NotifKind>('all')
  const list = items.filter((n) => (f === 'all' ? true : f === 'unread' ? !n.read : n.kind === f))
  return (
    <div className="space-y-5">
      <PageHeader crumbs={[L('Xisaabiye', 'Accountant'), t('g.account'), t('nav.notifications')]} title={t('nav.notifications')} subtitle={L('Wax kasta oo u baahan feejignaantaada — iib, stock, lacag iyo ansixin.', 'Everything that needs your attention — sales, stock, payments and approvals.')} icon={<Bell />}
        actions={<><Button onClick={() => push({ kind: 'system', title: 'Test notification', body: 'Realtime pipeline is working ✓' })}>{L('Tijaabi','Send test')}</Button><Button variant="primary" onClick={markAll}><CheckCheck />{t('top.markAll')}</Button></>} />
      <PillTabs id="nf" value={f} onChange={setF} items={[
        { value: 'all', label: t('c.all'), count: items.length }, { value: 'unread', label: L('Aan la akhrin','Unread'), count: items.filter((i) => !i.read).length },
        { value: 'sale', label: L('Iib','Sales') }, { value: 'stock', label: 'Stock' }, { value: 'payment', label: L('Lacag','Payments') }, { value: 'approval', label: L('Ansixin','Approvals') }, { value: 'system', label: L('Nidaam','System') },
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
