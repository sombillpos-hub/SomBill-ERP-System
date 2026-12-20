import { useEffect } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { toast } from 'sonner'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'
import { CommandPalette } from './CommandPalette'
import { useNotifications } from '@super-admin/store/notifications'
import { useAuth } from '@super-admin/store/auth'
import { useUI } from '@super-admin/store/ui'
import { liveFeedTemplates, tenants } from '@super-admin/data/mock'

export function World() {
  return (
    <div className="world">
      <div className="grid-floor" />
      <div className="noise" />
    </div>
  )
}

/** Simulates Supabase Realtime: pushes a platform event every ~40s */
function useRealtimeSimulation() {
  const push = useNotifications((s) => s.push)
  useEffect(() => {
    let i = 0
    const id = window.setInterval(() => {
      const tpl = liveFeedTemplates[i % liveFeedTemplates.length]!
      const tn = tenants[(i * 7) % tenants.length]!
      const body = tpl.text(tn.name)
      push({ kind: tpl.kind, title: tpl.kind === 'billing' ? 'Payment received' : tpl.kind === 'security' ? 'Security alert' : tpl.kind === 'inquiry' ? 'New inquiry' : tpl.kind === 'system' ? 'System event' : 'Tenant update', body })
      toast(body, { description: 'Supabase Realtime · just now' })
      i++
    }, 40000)
    return () => window.clearInterval(id)
  }, [push])
}

export function AppShell() {
  const loc = useLocation()
  const user = useAuth((s) => s.user)
  const theme = useUI((s) => s.theme)
  const lang = useUI((s) => s.lang)
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    document.documentElement.lang = lang
  }, [theme, lang])
  useRealtimeSimulation()
  if (!user) return <Navigate to="/login" replace />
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
    </div>
  )
}
