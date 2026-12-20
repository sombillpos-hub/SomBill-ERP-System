import { useEffect } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { toast } from 'sonner'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'
import { CommandPalette } from './CommandPalette'
import { ShortcutsOverlay } from './ShortcutsOverlay'
import { useNotifications } from '@sales/store/notifications'
import { useSales, tickWa } from '@sales/store/sales'
import { useUI } from '@sales/store/ui'

export function World() {
  return (
    <div className="world">
      <div className="grid-floor" />
      <div className="noise" />
    </div>
  )
}

/** Simulates Supabase Realtime: customers viewing quotes, payments landing, WhatsApp receipts. */
function useRealtimeSimulation() {
  const push = useNotifications((s) => s.push)
  useEffect(() => {
    let n = 0
    const id = window.setInterval(() => {
      tickWa()
      const lang = useUI.getState().lang
      const st = useSales.getState()
      const q = st.quotes.find((x) => x.status === 'sent')
      if (n++ % 2 === 0 && q) {
        st.setQuoteStatus(q.id, 'viewed')
        const title = lang === 'so' ? 'Qiimo-sheeg la furay 👀' : 'Quotation opened 👀'
        const body = `${q.customer} · ${q.id} — ${lang === 'so' ? 'hadda wac!' : 'call them now!'}`
        push({ kind: 'sale', title, body })
        toast(title, { description: `${body} · Supabase Realtime` })
      } else {
        const body = lang === 'so' ? 'Macmiil ayaa ka jawaabay WhatsApp-ka 💬' : 'A customer replied on WhatsApp 💬'
        push({ kind: 'system', title: 'WhatsApp', body })
        toast.success(body, { description: 'WhatsApp Cloud API · just now' })
      }
    }, 50000)
    return () => window.clearInterval(id)
  }, [push])
}

/** Single-key hotkeys (ignored while typing). */
function useGlobalKeys() {
  const nav = useNavigate()
  useEffect(() => {
    const map: Record<string, string> = { n: '/sales/wholesale?new=1', q: '/sales/quotations?new=1', c: '/sales/customers', w: '/sales/whatsapp', p: '/sales/pipeline' }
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
