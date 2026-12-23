import * as React from 'react'
import { useLocation, useOutlet } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import Lenis from 'lenis'
import { MessageCircle } from 'lucide-react'
import { Navbar } from './Navbar'
import { Footer } from './Footer'
import { CommandPalette } from './CommandPalette'
import { WebsiteAiChatbot } from './AiChatbot'
import '@website/styles/website.css'
import { ScrollProgress } from '@website/components/web/motion'
import { CONTACT } from '@website/data/site'
import { useL } from '@website/i18n'

let lenisRef: Lenis | null = null
export const getLenis = () => lenisRef

/** Lenis silky-smooth scrolling for the whole website. */
function useLenis() {
  React.useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true })
    lenisRef = lenis
    let id = 0
    const raf = (time: number) => { lenis.raf(time); id = requestAnimationFrame(raf) }
    id = requestAnimationFrame(raf)
    return () => { cancelAnimationFrame(id); lenis.destroy(); lenisRef = null }
  }, [])
}

function ScrollToTop() {
  const { pathname, hash } = useLocation()
  React.useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1))
      if (el) { setTimeout(() => (lenisRef ? lenisRef.scrollTo(el, { offset: -100 }) : el.scrollIntoView()), 250); return }
    }
    if (lenisRef) {
      lenisRef.scrollTo(0, { immediate: true })
    } else {
      window.scrollTo(0, 0)
    }
  }, [pathname, hash])
  return null
}

/** Ambient background: ember glows, perspective grid floor, cursor spotlight, noise. */
export function World() {
  const ref = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    const el = ref.current
    if (!el) return
    const on = (e: PointerEvent) => { el.style.setProperty('--mx', `${e.clientX}px`); el.style.setProperty('--my', `${e.clientY}px`) }
    window.addEventListener('pointermove', on)
    return () => window.removeEventListener('pointermove', on)
  }, [])
  return (
    <div ref={ref} className="world" aria-hidden>
      <div className="grid-floor" />
      <div className="cursor-glow" />
      <div className="noise" />
    </div>
  )
}

function WhatsAppFab() {
  const L = useL()
  return (
    <motion.a
      href={CONTACT.whatsappHref} target="_blank" rel="noreferrer"
      initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: 1.2, type: 'spring' }}
      whileHover={{ scale: 1.08, y: -4 }}
      className="wa-fab fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full py-3 pl-3 pr-4 text-sm font-bold text-white"
      aria-label="WhatsApp"
    >
      <span className="grid size-9 place-items-center rounded-full bg-white/20"><MessageCircle className="size-5" /></span>
      <span className="hidden sm:inline">{L('Su\'aal? WhatsApp', 'Questions? WhatsApp')}</span>
    </motion.a>
  )
}

/** Keeps the outgoing page rendered during its exit animation (plain <Outlet/> can blank out). */
function FrozenOutlet() {
  const outlet = useOutlet()
  const [frozen] = React.useState(outlet)
  return frozen
}

export function WebsiteLayout() {
  useLenis()
  const { pathname } = useLocation()
  return (
    <div className="x-has-dock relative min-h-screen overflow-x-clip">
      <World />
      <ScrollProgress />
      <ScrollToTop />
      <Navbar />
      <AnimatePresence mode="wait">
        <motion.main
          key={pathname}
          initial={{ opacity: 0, y: 18, filter: 'blur(8px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: -12, filter: 'blur(6px)' }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10"
        >
          <FrozenOutlet />
        </motion.main>
      </AnimatePresence>
      <div className="relative z-10"><Footer /></div>
      <WebsiteAiChatbot />
      <WhatsAppFab />
      <CommandPalette />
    </div>
  )
}
