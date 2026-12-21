import { useEffect, useState } from 'react'
import { Navigate, useLocation, useNavigate, useOutlet } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { toast } from 'sonner'
import { AlertTriangle, Hourglass, X } from 'lucide-react'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'
import { CommandPalette } from './CommandPalette'
import { useNotifications } from '@billing/store/notifications'
import { useAuth, type Role } from '@billing/store/auth'
import { useBilling } from '@billing/store/billing'
import { useUI } from '@billing/store/ui'
import { useL } from '@billing/i18n'
import { Button } from '@billing/components/ui/primitives'

export function World() {
  return (
    <div className="world">
      <div className="grid-floor" />
      <div className="noise" />
    </div>
  )
}

/** Keeps the outgoing route's element mounted while it animates out (avoids blank pages with AnimatePresence). */
function FrozenOutlet() {
  const o = useOutlet()
  const [el] = useState(o)
  return el
}

/** Simulates realtime billing events (payment webhooks from EVC/Zaad, usage alerts). */
function useRealtimeSimulation(role: Role) {
  const push = useNotifications((s) => s.push)
  useEffect(() => {
    let n = 0
    const id = window.setInterval(() => {
      const so = useUI.getState().lang === 'so'
      const k = n++ % 3
      if (role === 'super_admin') {
        const title = k === 0 ? (so ? 'Lacag la helay 💸' : 'Payment received 💸') : k === 1 ? (so ? 'Lacag-bixin fashilantay' : 'Payment failed') : (so ? 'Macmiil cusub (tijaabo)' : 'New trial signup')
        const body = k === 0 ? 'Juba Supermarket · $79.00 · EVC Plus' : k === 1 ? 'Galkayo Auto Parts · $29.00 · Zaad — retry in 24h' : 'Shabelle Electronics · Business Pro trial'
        push({ kind: k === 1 ? 'billing' : 'payment', title, body }); (k === 1 ? toast.warning : toast.success)(title, { description: body })
      } else {
        const title = k === 0 ? (so ? 'Isticmaalka WhatsApp' : 'WhatsApp usage') : k === 1 ? (so ? 'Qalab cusub ayaa ku xirmay' : 'New device paired') : (so ? 'Rasiid la diray' : 'Receipt sent')
        const body = k === 0 ? (so ? '+120 fariimo maanta — 89% xadka' : '+120 messages today — 89% of limit') : k === 1 ? 'POS-HQ-04 · Hodan HQ' : (so ? 'Biilkaaga waxaa loo diray WhatsApp' : 'Your invoice was sent to WhatsApp')
        push({ kind: k === 0 ? 'limit' : k === 1 ? 'license' : 'billing', title, body }); toast(title, { description: body })
      }
    }, 60000)
    return () => window.clearInterval(id)
  }, [push, role])
}

function StatusBanner() {
  const L = useL()
  const nav = useNavigate()
  const status = useBilling((s) => s.status)
  const trialLeft = useBilling((s) => s.trialLeft)
  const [hidden, setHidden] = useState(false)
  if (hidden || status === 'active') return null
  const danger = status === 'past_due' || status === 'suspended'
  return (
    <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className={`relative mx-3 mt-3 flex flex-wrap items-center gap-3 overflow-hidden rounded-2xl border px-4 py-3 text-sm lg:ml-4 ${danger ? 'border-danger/40 bg-danger/12' : 'border-info/40 bg-info/10'}`}>
      <div className={`cube size-9 shrink-0 [&_svg]:size-4 ${danger ? 'c-danger' : 'c-info'}`}>{danger ? <AlertTriangle /> : <Hourglass />}</div>
      <div className="min-w-0 flex-1">
        <div className="font-semibold">{status === 'trialing' ? L(`Tijaabadaadu waxay dhammaanaysaa ${trialLeft} maalmood kadib`, `Your free trial ends in ${trialLeft} days`) : status === 'past_due' ? L('Lacag-bixintii ugu dambeysay way fashilantay', 'Your last payment failed') : L('Akoonkaaga waa la hakiyay — kaliya akhris', 'Your account is suspended — read-only')}</div>
        <div className="text-xs text-muted">{status === 'trialing' ? L('Dooro qorshe si xogtaadu u sii jirto. Wax lama tirtiri doono.', 'Pick a plan to keep everything. Nothing is deleted.') : status === 'past_due' ? L('Waxaan isku dayi doonnaa mar kale 24 saac gudahood. Bixi hadda si aadan u hakin.', 'We retry in 24h. Pay now to avoid suspension in 7 days.') : L('POS-ka iyo iibku waa xiran yihiin ilaa biilka la bixiyo.', 'POS and selling are locked until the invoice is paid.')}</div>
      </div>
      <Button size="sm" variant={danger ? 'danger' : 'primary'} onClick={() => nav(status === 'trialing' ? '/billing/plans' : '/billing/invoices?pay=latest')}>{status === 'trialing' ? L('Dooro qorshe', 'Choose plan') : L('Hadda bixi', 'Pay now')}</Button>
      <button onClick={() => setHidden(true)} className="rounded-lg p-1 text-muted hover:text-fg cursor-pointer"><X className="size-4" /></button>
    </motion.div>
  )
}

export function AppShell({ role }: { role: Role }) {
  const loc = useLocation()
  const user = useAuth((s) => s.user)
  useRealtimeSimulation(role)
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== role) return <Navigate to={user.role === 'owner' ? '/billing' : '/billing/admin/revenue'} replace />
  return (
    <div className="relative min-h-screen">
      <World />
      <div className="relative z-10 flex">
        <Sidebar />
        <div className="min-w-0 flex-1">
          <Topbar />
          {role === 'owner' && <StatusBanner />}
          <main className="px-3 pb-16 pt-6 sm:px-5 lg:pl-6 lg:pr-5">
            <AnimatePresence mode="wait">
              <motion.div
                key={loc.pathname}
                initial={{ opacity: 0, y: 18, rotateX: 4, filter: 'blur(6px)' }}
                animate={{ opacity: 1, y: 0, rotateX: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -10, filter: 'blur(4px)' }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformPerspective: 1400, transformOrigin: 'top center' }}
              >
                <FrozenOutlet />
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </div>
      <CommandPalette />
    </div>
  )
}
