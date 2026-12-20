import * as React from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion'
import { ArrowRight, LogIn, Menu, Moon, Sun, X, Sparkles } from 'lucide-react'
import { useUI } from '@website/store/ui'
import { useT } from '@website/i18n'
import { cn } from '@website/lib/utils'
import { Magnetic } from '@website/components/web/motion'
import logo from '@website/assets/sombill-logo.jpeg'

export function Logo({ className, compact }: { className?: string; compact?: boolean }) {
  return (
    <Link to="/" className={cn('group flex items-center gap-3', className)} aria-label="SomBill home">
      <motion.img
        src={logo}
        alt=""
        className="size-10 rounded-[13px] object-cover"
        whileHover={{ rotateY: 25, rotateX: -10, scale: 1.08 }}
        style={{ boxShadow: '0 1px 0 #8a0005,0 2px 0 #7a0005,0 3px 0 #6a0004,0 10px 22px -6px rgba(188,0,7,.8)' }}
      />
      {!compact && (
        <div className="leading-none">
          <div className="font-display text-[22px] font-extrabold tracking-tight"><span className="text-fg">Som</span><span className="text-accent">Bill</span></div>
          <div className="mt-1 hidden text-[9px] font-bold uppercase tracking-[.26em] text-muted sm:block">Trusted Hospitality Partner</div>
        </div>
      )}
    </Link>
  )
}

export function ThemeLangControls({ className }: { className?: string }) {
  const { theme, toggleTheme, lang, setLang } = useUI()
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <div className="relative flex h-9 items-center rounded-xl border border-line bg-surface-3 p-0.5 shadow-[inset_0_2px_4px_rgba(0,0,0,.18)]">
        {(['so', 'en'] as const).map((l) => (
          <button key={l} onClick={() => setLang(l)} className={cn('relative z-0 h-8 w-10 cursor-pointer rounded-[10px] text-[11px] font-extrabold uppercase tracking-wider transition-colors', lang === l ? 'text-white' : 'text-muted hover:text-fg')} aria-label={`Language ${l}`}>
            {lang === l && <motion.span layoutId="lang-pill" className="absolute inset-0 -z-10 rounded-[10px] bg-brand-gradient shadow-[inset_0_1px_0_rgba(255,255,255,.3),0_2px_0_#7f0005]" transition={{ type: 'spring', stiffness: 420, damping: 30 }} />}
            {l}
          </button>
        ))}
      </div>
      <button onClick={toggleTheme} aria-label="Toggle theme" className="relative grid size-9 cursor-pointer place-items-center overflow-hidden rounded-xl border border-line bg-surface-3 text-fg-2 hover:text-fg">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={theme} initial={{ y: 18, rotate: -90, opacity: 0 }} animate={{ y: 0, rotate: 0, opacity: 1 }} exit={{ y: -18, rotate: 90, opacity: 0 }} transition={{ duration: 0.25 }}>
            {theme === 'dark' ? <Moon className="size-4" /> : <Sun className="size-4 text-accent" />}
          </motion.span>
        </AnimatePresence>
      </button>
    </div>
  )
}

const LINKS = [
  { to: '/', key: 'nav.home' },
  { to: '/features', key: 'nav.features' },
  { to: '/pricing', key: 'nav.pricing' },
  { to: '/about', key: 'nav.about' },
  { to: '/contact', key: 'nav.contact' },
] as const

export function Navbar() {
  const t = useT()
  const { pathname } = useLocation()
  const { scrollY } = useScroll()
  const [scrolled, setScrolled] = React.useState(false)
  const [hidden, setHidden] = React.useState(false)
  const [open, setOpen] = React.useState(false)
  const last = React.useRef(0)
  useMotionValueEvent(scrollY, 'change', (v) => {
    setScrolled(v > 24)
    setHidden(v > 400 && v > last.current && !open)
    last.current = v
  })
  React.useEffect(() => setOpen(false), [pathname])

  return (
    <>
      <motion.header
        animate={{ y: hidden ? -110 : 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 30 }}
        className="fixed inset-x-0 top-0 z-50 px-3 pt-3 md:px-6"
      >
        <nav className={cn('nav-glass mx-auto flex h-[68px] max-w-[1320px] items-center gap-4 rounded-[22px] px-3 pl-4 transition-all duration-500 md:px-4', scrolled && 'is-scrolled')}>
          <Logo />
          <div className="mx-auto hidden items-center gap-1 lg:flex">
            {LINKS.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.to === '/'} className={({ isActive }) => cn('relative rounded-xl px-4 py-2 text-sm font-semibold transition-colors', isActive ? 'text-fg' : 'text-muted hover:text-fg')}>
                {({ isActive }) => (
                  <>
                    {isActive && <motion.span layoutId="nav-active" className="absolute inset-0 -z-10 rounded-xl border border-line-strong bg-surface-3 shadow-[inset_0_1px_0_rgba(255,255,255,.06),0_2px_0_var(--slab-edge-2)]" transition={{ type: 'spring', stiffness: 380, damping: 30 }} />}
                    {isActive && <motion.span layoutId="nav-dot" className="absolute -bottom-1 left-1/2 size-1 -translate-x-1/2 rounded-full bg-accent shadow-[0_0_10px_#FC8321]" />}
                    {t(l.key)}
                  </>
                )}
              </NavLink>
            ))}
          </div>
          <div className="ml-auto flex items-center gap-2 lg:ml-0">
            <ThemeLangControls className="hidden sm:flex" />
            <Link to="/login" className="hidden h-10 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-fg-2 hover:text-fg md:inline-flex"><LogIn className="size-4" />{t('nav.login')}</Link>
            <Magnetic className="hidden md:inline-block">
              <Link to="/register" className="btn-3d inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-bold">
                <Sparkles className="size-4" />{t('nav.trial')}
              </Link>
            </Magnetic>
            <button onClick={() => setOpen(!open)} className="grid size-10 cursor-pointer place-items-center rounded-xl border border-line bg-surface-3 lg:hidden" aria-label="Menu">
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </nav>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-40 bg-bg/80 backdrop-blur-xl lg:hidden">
            <motion.div initial={{ y: -30, rotateX: -20, opacity: 0 }} animate={{ y: 0, rotateX: 0, opacity: 1 }} exit={{ y: -20, opacity: 0 }} transition={{ type: 'spring', stiffness: 160, damping: 20 }} className="slab mx-3 mt-24 p-4" style={{ transformPerspective: 900 }}>
              {LINKS.map((l, i) => (
                <motion.div key={l.to} initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.05 * i }}>
                  <NavLink to={l.to} end={l.to === '/'} className={({ isActive }) => cn('flex items-center justify-between rounded-2xl px-4 py-3.5 font-display text-2xl font-bold', isActive ? 'bg-surface-3 text-fg' : 'text-fg-2')}>
                    {t(l.key)}<ArrowRight className="size-5 text-accent" />
                  </NavLink>
                </motion.div>
              ))}
              <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-4">
                <ThemeLangControls />
                <Link to="/login" className="inline-flex h-10 items-center gap-2 rounded-xl border border-line px-4 text-sm font-semibold"><LogIn className="size-4" />{t('nav.login')}</Link>
              </div>
              <Link to="/register" className="btn-3d mt-3 flex h-12 items-center justify-center gap-2 rounded-2xl font-bold"><Sparkles className="size-4" />{t('nav.trial')}</Link>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
