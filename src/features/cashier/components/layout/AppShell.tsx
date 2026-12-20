import { useEffect } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { toast } from 'sonner'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'
import { CommandPalette } from './CommandPalette'
import { LockScreen } from './LockScreen'
import { ShortcutsOverlay } from './ShortcutsOverlay'
import { useNotifications } from '@cashier/store/notifications'
import { usePos } from '@cashier/store/pos'
import { useUI } from '@cashier/store/ui'

export function World() {
  return (
    <div className="world">
      <div className="grid-floor" />
      <div className="noise" />
    </div>
  )
}

/** Simulates Supabase Realtime: manager decisions + system events reach the cashier live. */
function useRealtimeSimulation() {
  const push = useNotifications((s) => s.push)
  useEffect(() => {
    const id = window.setInterval(() => {
      const st = usePos.getState()
      const lang = useUI.getState().lang
      const pending = st.returns.find((r) => r.status === 'pending')
      if (pending) {
        const ok = pending.amount < 120
        st.setReturnStatus(pending.id, ok ? 'approved' : 'rejected', 'Hodan Abdi')
        const title = ok ? (lang === 'so' ? 'Celin la ansixiyay ✓' : 'Return approved ✓') : (lang === 'so' ? 'Celin la diiday' : 'Return rejected')
        const body = `${pending.id} · ${pending.invoice} — ${ok ? (lang === 'so' ? 'lacag-celin waa la oggol yahay' : 'refund authorised') : (lang === 'so' ? 'la xiriir maamulaha' : 'see manager')}`
        push({ kind: 'approval', title, body })
        toast[ok ? 'success' : 'error'](title, { description: `${body} · Supabase Realtime` })
      } else {
        const body = lang === 'so' ? 'Qiimaha Stan Smith waa la cusbooneysiiyay POS-ka' : 'Stan Smith price updated on POS'
        push({ kind: 'stock', title: lang === 'so' ? 'Isbeddel qiime' : 'Price update', body })
        toast(body, { description: 'Supabase Realtime · just now' })
      }
    }, 45000)
    return () => window.clearInterval(id)
  }, [push])
}

/** Global POS hotkeys available from any page. */
function useGlobalKeys() {
  const nav = useNavigate()
  const loc = useLocation()
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (usePos.getState().locked) return
      if (e.key === 'F2' && !loc.pathname.endsWith('/pos')) { e.preventDefault(); nav('/cashier/pos') }
      if (e.key === 'F12') { e.preventDefault(); usePos.getState().setLocked(true) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [nav, loc.pathname])
}

export function AppShell() {
  const loc = useLocation()
  const theme = useUI((s) => s.theme)
  const lang = useUI((s) => s.lang)
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    document.documentElement.lang = lang
  }, [theme, lang])
  useRealtimeSimulation()
  useGlobalKeys()
  // DEV MODE: auth redirect bypassed during development; re-enable with Supabase Auth.
  return (
    <div className="relative min-h-screen">
      <World />
      <div className="relative z-10 flex">
        <Sidebar />
        <div className="min-w-0 flex-1">
          <Topbar />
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
                <Outlet />
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </div>
      <CommandPalette />
      <ShortcutsOverlay />
      <LockScreen />
    </div>
  )
}
