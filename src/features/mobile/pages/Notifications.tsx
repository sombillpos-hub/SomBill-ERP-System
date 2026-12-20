import { useNavigate } from 'react-router'
import { motion } from 'framer-motion'
import { Receipt, Boxes, HandCoins, Stamp, Server, Wallet, CheckCheck, BellRing } from 'lucide-react'
import { useL } from '@mobile/i18n'
import { useApp } from '@mobile/store/app'
import type { NotifKind } from '@mobile/data/mobile'
import { cn } from '@mobile/lib/utils'

const ICON: Record<NotifKind, [typeof Receipt, string]> = { sale: [Receipt, 'c-success'], stock: [Boxes, 'c-info'], payment: [HandCoins, 'c-violet'], approval: [Stamp, ''], system: [Server, 'c-info'], cash: [Wallet, 'c-danger'] }

export default function NotificationsPage() {
  const L = useL()
  const nav = useNavigate()
  const notifs = useApp((s) => s.notifs)
  const readAll = useApp((s) => s.readAll)
  const read = useApp((s) => s.read)
  const unread = notifs.filter((n) => !n.read).length
  return (
    <div>
      <div className="mb-4 flex items-end justify-between px-1">
        <div><h1 className="font-display text-[26px] font-black leading-tight tracking-tight">{L('Ogeysiisyada', 'Notifications')}</h1><p className="text-sm text-muted">{unread} {L('aan la akhrin', 'unread')}</p></div>
        <button onClick={readAll} className="flex items-center gap-1.5 rounded-xl bg-surface-3 px-3 py-2 text-xs font-bold text-accent cursor-pointer"><CheckCheck className="size-4" />{L('Akhri dhammaan', 'Read all')}</button>
      </div>
      <div className="mb-4 flex items-center gap-3 rounded-[20px] border border-accent/30 bg-accent/8 p-3">
        <BellRing className="size-5 shrink-0 text-accent" />
        <p className="flex-1 text-xs text-fg-2">{L('Push notifications way shaqaynayaan. Waxaad beddeli kartaa waxa lagu soo diro Profile-ka.', 'Push notifications are on. Choose what you get in Profile.')}</p>
        <button onClick={() => nav('/mobile/profile')} className="text-xs font-bold text-accent cursor-pointer">{L('Dejin', 'Settings')}</button>
      </div>
      {(['today', 'yesterday'] as const).map((d) => (
        <div key={d} className="mb-5">
          <div className="mb-2 px-1 text-[10px] font-bold uppercase tracking-[.18em] text-muted">{d === 'today' ? L('Maanta', 'Today') : L('Shalay', 'Yesterday')}</div>
          <div className="space-y-2">
            {notifs.filter((n) => n.day === d).map((n, i) => {
              const [I, tone] = ICON[n.kind]
              return (
                <motion.button key={n.id} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }} onClick={() => { read(n.id); if (n.to) nav(n.to) }} className={cn('slab flex w-full items-start gap-3 !rounded-[20px] p-3.5 text-left cursor-pointer', !n.read && '!border-accent/40')}>
                  <span className={cn('cube size-10 shrink-0 !rounded-xl [&_svg]:size-[18px]', tone)}><I /></span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2"><span className="truncate text-sm font-bold">{L(n.title, n.titleEn)}</span><span className="shrink-0 text-[10px] text-muted">{n.time}</span></span>
                    <span className="mt-0.5 block text-xs text-fg-2">{L(n.body, n.bodyEn)}</span>
                  </span>
                  {!n.read && <span className="mt-1.5 size-2.5 shrink-0 rounded-full bg-accent shadow-[0_0_8px_#FC8321]" />}
                </motion.button>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}
