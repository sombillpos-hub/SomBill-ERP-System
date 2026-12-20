import { useEffect } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { toast } from 'sonner'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'
import { CommandPalette } from './CommandPalette'
import { ShortcutsOverlay } from './ShortcutsOverlay'
import { useNotifications } from '@inventory/store/notifications'
import { useInv } from '@inventory/store/inv'
import { isLow } from '@inventory/data/mock'
import { useUI } from '@inventory/store/ui'

export function World() {
  return (
    <div className="world">
      <div className="grid-floor" />
      <div className="noise" />
    </div>
  )
}

/** Simulates Supabase Realtime: low stock, transfer requests, trucks at the dock. */
function useRealtimeSimulation() {
  const push = useNotifications((s) => s.push)
  useEffect(() => {
    let n = 0
    const id = window.setInterval(() => {
      const so = useUI.getState().lang === 'so'
      const st = useInv.getState()
      const k = n++ % 3
      if (k === 0) {
        const p = st.products.filter(isLow)[n % 5] ?? st.products[0]!
        const title = so ? 'Stock yar ⚠️' : 'Low stock ⚠️'
        const body = `${p.name} — ${so ? 'iib degdeg ah ayaa dhacay, dib u dalbo' : 'fast sell-through, reorder now'}`
        push({ kind: 'stock', title, body }); toast.warning(title, { description: `${body} · Supabase Realtime` })
      } else if (k === 1) {
        const title = so ? 'Codsi u-wareejin cusub 🚚' : 'New transfer request 🚚'
        const body = so ? 'Garowe Mall · 24 xabbo ka bakhaarka dhexe' : 'Garowe Mall · 24 units from Central Warehouse'
        push({ kind: 'approval', title, body }); toast(title, { description: body })
      } else {
        const title = so ? 'Gaadiid ayaa yimid albaabka 📦' : 'Truck at the receiving dock 📦'
        const body = so ? 'Nairobi Leather Works · 6 kartoon — diyaar GRN' : 'Nairobi Leather Works · 6 cartons — ready for GRN'
        push({ kind: 'system', title, body }); toast(title, { description: body })
      }
    }, 55000)
    return () => window.clearInterval(id)
  }, [push])
}

/** Single-key hotkeys (ignored while typing). */
function useGlobalKeys() {
  const nav = useNavigate()
  useEffect(() => {
    const map: Record<string, string> = { d: '/inventory/dashboard', p: '/inventory/products', s: '/inventory/stock', t: '/inventory/transfers', c: '/inventory/stock-count', g: '/inventory/purchases?tab=receive', a: '/inventory/alerts', r: '/inventory/reports', i: '/inventory/stock?move=in', o: '/inventory/stock?move=out' }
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
