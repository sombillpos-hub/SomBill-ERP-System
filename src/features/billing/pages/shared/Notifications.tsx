import { motion } from 'framer-motion'
import { Bell, Check } from 'lucide-react'
import { PageHeader } from '@billing/components/three'
import { Button } from '@billing/components/ui/primitives'
import { notifIcon } from '@billing/components/layout/Topbar'
import { useNotifications } from '@billing/store/notifications'
import { useL } from '@billing/i18n'
import { cn } from '@billing/lib/utils'

export default function NotificationsPage() {
  const L = useL()
  const { items, markAll, markRead } = useNotifications()
  return (
    <div>
      <PageHeader crumbs={['SomBill', L('Ogeysiisyada', 'Notifications')]} title={L('Ogeysiisyada', 'Notifications')} subtitle={L('Biilal, lacag-bixin, xadka qorshaha iyo liisamada — toos.', 'Invoices, payments, plan limits and licenses — live.')} icon={<Bell />}
        actions={<Button onClick={markAll}><Check />{L('Dhammaan akhri', 'Mark all read')}</Button>} />
      <div className="space-y-3">
        {items.map((n, i) => {
          const I = notifIcon[n.kind]
          return (
            <motion.button key={n.id} onClick={() => markRead(n.id)} initial={{ opacity: 0, x: -20, rotateY: -12 }} animate={{ opacity: 1, x: 0, rotateY: 0 }} transition={{ delay: i * 0.04 }}
              className={cn('slab flex w-full items-start gap-4 !p-4 text-left cursor-pointer', !n.read && 'ring-1 ring-accent/40')}>
              <div className={cn('cube size-11 shrink-0 [&_svg]:size-5', I.cls)}><I.icon /></div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-3"><div className="font-semibold">{n.title}</div><div className="mono shrink-0 text-[11px] text-muted">{n.time}</div></div>
                <div className="mt-0.5 text-sm text-muted">{n.body}</div>
              </div>
              {!n.read && <span className="mt-2 size-2.5 shrink-0 rounded-full bg-accent shadow-[0_0_10px_#FC8321]" />}
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}
