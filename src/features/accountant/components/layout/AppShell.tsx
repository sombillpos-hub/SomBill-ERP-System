import { useEffect } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { toast } from 'sonner'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'
import { CommandPalette } from './CommandPalette'
import { ShortcutsOverlay } from './ShortcutsOverlay'
import { useNotifications } from '@accountant/store/notifications'
import { useAcct } from '@accountant/store/acct'
import { useUI } from '@accountant/store/ui'

export function World() {
  return (
    <div className="world">
      <div className="grid-floor" />
      <div className="noise" />
    </div>
  )
}

/** Simulates Supabase Realtime: payments landing, shifts closing, expenses submitted. */
function useRealtimeSimulation() {
  const push = useNotifications((s) => s.push)
  useEffect(() => {
    let n = 0
    const id = window.setInterval(() => {
      const so = useUI.getState().lang === 'so'
      const st = useAcct.getState()
      const k = n++ % 3
      if (k === 0) {
        const inv = st.invoices.find((x) => x.kind === 'ar' && x.status !== 'paid')
        const title = so ? 'Lacag ayaa soo gashay 💸' : 'Payment landed 💸'
        const body = `${inv?.party ?? 'Customer'} · EVC Plus — ${so ? 'diyaar u ah waafajin' : 'ready to match'}`
        push({ kind: 'payment', title, body }); toast.success(title, { description: `${body} · Supabase Realtime` })
      } else if (k === 1) {
        const title = so ? 'Shift ayaa la xiray 🧾' : 'Shift closed 🧾'
        const body = so ? 'Sahra Nuur · POS-BA-02 — hubi lacagta' : 'Sahra Nuur · POS-BA-02 — review the count'
        push({ kind: 'approval', title, body }); toast(title, { description: body })
      } else {
        const title = so ? 'Kharash cusub ayaa la soo gudbiyay' : 'New expense submitted'
        const body = so ? 'Shidaal — Garowe Mall · $48 · rasiidh la sawiray' : 'Fuel — Garowe Mall · $48 · receipt photo attached'
        push({ kind: 'approval', title, body }); toast(title, { description: body })
      }
    }, 55000)
    return () => window.clearInterval(id)
  }, [push])
}

/** Single-key hotkeys (ignored while typing). */
function useGlobalKeys() {
  const nav = useNavigate()
  useEffect(() => {
    const map: Record<string, string> = { j: '/accountant/journals?new=1', e: '/accountant/expenses?new=1', r: '/accountant/reports', l: '/accountant/journals?tab=ledger', b: '/accountant/banking', d: '/accountant/dashboard' }
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement
      if (e.ctrlKey || e.metaKey || e.altKey || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el?.tagName) || el?.isContentEditable) return
      if (document.querySelector('[role="dialog"]')) return
      const to = map[e.key.toLowerCase()]
      if (to) { e.preventDefault(); nav(to) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [nav])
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
    </div>
  )
}
