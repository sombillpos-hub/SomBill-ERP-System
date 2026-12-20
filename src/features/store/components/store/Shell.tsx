import * as React from 'react'
import { Link, NavLink, useLocation, useOutlet } from 'react-router'
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion'
import Lenis from 'lenis'
import { Heart, Home, LayoutGrid, Moon, Search, ShoppingBag, Sun, User, Store, Truck, ShieldCheck, RefreshCcw, Smartphone, Palette, MapPin, Phone, Mail, Clock, ArrowUpRight } from 'lucide-react'
import { useL } from '@store/i18n'
import { useUI } from '@store/store/ui'
import { useShop, cartTotals } from '@store/store/shop'
import { cn } from '@store/lib/utils'
import { BRANCHES, CATS, PAYMENTS, TENANT } from '@store/data/store'
import { ScrollProgress, Marquee } from '@store/components/web/motion'
import { TenantLogo, PayChip } from './bits'
import { CartSheet, QuickView, SearchPalette, BrandStudio, TenantTheme, WhatsAppFab } from './overlays'
import sombillLogo from '@store/assets/sombill-logo.jpeg'

let lenisRef: Lenis | null = null
function useLenis() {
  React.useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.webdriver) return
    const lenis = new Lenis({ duration: 1.1, smoothWheel: true })
    lenisRef = lenis
    let id = 0
    const raf = (t: number) => { lenis.raf(t); id = requestAnimationFrame(raf) }
    id = requestAnimationFrame(raf)
    return () => { cancelAnimationFrame(id); lenis.destroy(); lenisRef = null }
  }, [])
}
function ScrollToTop() {
  const { pathname } = useLocation()
  React.useEffect(() => {
    if (lenisRef) lenisRef.scrollTo(0, { immediate: true })
    else window.scrollTo(0, 0)
  }, [pathname])
  return null
}
/** Keeps the old page mounted during its exit animation (plain <Outlet/> swaps too early). */
function FrozenOutlet() {
  const o = useOutlet()
  const [f] = React.useState(o)
  return f
}

export function World() {
  const ref = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    const el = ref.current
    if (!el) return
    const on = (e: PointerEvent) => { el.style.setProperty('--mx', `${e.clientX}px`); el.style.setProperty('--my', `${e.clientY}px`) }
    window.addEventListener('pointermove', on)
    return () => window.removeEventListener('pointermove', on)
  }, [])
  return <div ref={ref} className="world" aria-hidden><div className="grid-floor" /><div className="cursor-glow" /><div className="noise" /></div>
}

export function ThemeLangControls({ className }: { className?: string }) {
  const { theme, toggleTheme, lang, setLang } = useUI()
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <div className="relative flex h-9 items-center rounded-xl border border-line bg-surface-3 p-0.5 shadow-[inset_0_2px_4px_rgba(0,0,0,.18)]">
        {(['so', 'en'] as const).map((l) => (
          <button key={l} onClick={() => setLang(l)} className={cn('relative z-0 h-8 w-9 cursor-pointer rounded-[10px] text-[11px] font-extrabold uppercase tracking-wider transition-colors', lang === l ? 'text-white' : 'text-muted hover:text-fg')} aria-label={`Language ${l}`}>
            {lang === l && <motion.span layoutId="lang-pill" className="absolute inset-0 -z-10 rounded-[10px] bg-brand-gradient shadow-[inset_0_1px_0_rgba(255,255,255,.3),0_2px_0_var(--t-deep)]" transition={{ type: 'spring', stiffness: 420, damping: 30 }} />}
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

function Announcement() {
  const L = useL()
  const items = [
    [Truck, L(`Keenis bilaash ah haddii dalabku ka badan yahay $${TENANT.freeDeliveryOver}`, `Free delivery on orders over $${TENANT.freeDeliveryOver}`)],
    [Smartphone, L('Ku bixi EVC Plus · Zaad · eDahab', 'Pay with EVC Plus · Zaad · eDahab')],
    [Store, L('Ka qaado 4 laamood — 2 saac gudahood', 'Pick up at 4 branches — ready in 2 hours')],
    [RefreshCcw, L('Beddel cabbir bilaash ah 7 maalmood', 'Free size exchange within 7 days')],
    [ShieldCheck, L('Alaab asal ah · rasiid rasmi ah', 'Genuine products · official receipt')],
  ] as const
  return (
    <div className="relative z-[51] h-8 overflow-hidden bg-brand-gradient text-[11px] font-bold text-white">
      <Marquee speed={38} className="h-8">
        {items.map(([I, t], i) => <span key={i} className="flex items-center gap-2 whitespace-nowrap px-6"><I className="size-3.5" />{t}</span>)}
      </Marquee>
    </div>
  )
}

const LINKS = [
  { to: '/store', so: 'Hoyga', en: 'Home', end: true },
  { to: '/store/shop', so: 'Dukaanka', en: 'Shop' },
  { to: '/store/shop?tag=new', so: 'Cusub', en: 'New in' },
  { to: '/store/shop?tag=sale', so: 'Dalacsiin', en: 'Sale' },
  { to: '/store/stores', so: 'Laamaha', en: 'Branches' },
  { to: '/store/track', so: 'Raadraac', en: 'Track order' },
]

function Header() {
  const L = useL()
  const lang = useUI((s) => s.lang)
  const { pathname, search } = useLocation()
  const { cart, wishlist, setCartOpen, setSearchOpen, customer } = useShop()
  const count = cartTotals(cart, null).count
  const { scrollY } = useScroll()
  const [scrolled, setScrolled] = React.useState(false)
  useMotionValueEvent(scrollY, 'change', (v) => setScrolled(v > 30))
  const isActive = (to: string, end?: boolean) => {
    const [p, q] = to.split('?')
    if (q) return pathname === p && search.includes(q)
    if (p === '/store/shop') return pathname === '/store/shop' && !search.includes('tag=')
    return end ? pathname === p : pathname === p || pathname.startsWith(`${p}/`)
  }
  return (
    <header className="sticky top-0 z-50 px-2 pt-2 md:px-5">
      <nav className={cn('nav-glass mx-auto flex h-[64px] max-w-[1400px] items-center gap-3 rounded-[22px] px-3 transition-all duration-500 md:px-4', scrolled && 'is-scrolled')}>
        <TenantLogo />
        <div className="mx-auto hidden items-center gap-0.5 xl:flex">
          {LINKS.map((l) => {
            const a = isActive(l.to, l.end)
            return (
              <NavLink key={l.to} to={l.to} className={cn('relative rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors', a ? 'text-fg' : 'text-muted hover:text-fg')}>
                {a && <motion.span layoutId="nav-active" className="absolute inset-0 -z-10 rounded-xl border border-line-strong bg-surface-3 shadow-[inset_0_1px_0_rgba(255,255,255,.06),0_2px_0_var(--slab-edge-2)]" transition={{ type: 'spring', stiffness: 380, damping: 30 }} />}
                {l.to.includes('sale') && <span className="mr-1.5 inline-block size-1.5 rounded-full bg-accent align-middle shadow-[0_0_8px_var(--t-3)]" />}
                {l[lang]}
              </NavLink>
            )
          })}
        </div>
        <div className="ml-auto flex items-center gap-1.5 xl:ml-0">
          <button onClick={() => setSearchOpen(true)} className="hidden h-10 w-56 cursor-pointer items-center gap-2 rounded-xl border border-line bg-surface-3 px-3 text-sm text-muted shadow-[inset_0_2px_4px_rgba(0,0,0,.12)] hover:text-fg lg:flex">
            <Search className="size-4" /><span className="flex-1 text-left">{L('Raadi…', 'Search…')}</span><kbd className="mono rounded-md border border-line-strong px-1.5 text-[10px]">Ctrl K</kbd>
          </button>
          <button onClick={() => setSearchOpen(true)} className="grid size-10 cursor-pointer place-items-center rounded-xl hover:bg-surface-3 lg:hidden" aria-label="search"><Search className="size-5" /></button>
          <ThemeLangControls className="hidden sm:flex" />
          <Link to="/store/wishlist" className="relative hidden size-10 place-items-center rounded-xl hover:bg-surface-3 md:grid" aria-label="wishlist">
            <Heart className="size-5" />{wishlist.length > 0 && <span className="mono absolute right-1 top-1 grid size-4 place-items-center rounded-full bg-accent text-[9px] font-black text-white">{wishlist.length}</span>}
          </Link>
          <Link to={customer ? '/store/account' : '/store/login'} className="hidden size-10 place-items-center rounded-xl hover:bg-surface-3 md:grid" aria-label="account"><User className="size-5" /></Link>
          <motion.button key={count} initial={{ scale: 1 }} animate={{ scale: [1, 1.18, 1] }} transition={{ duration: 0.4 }} onClick={() => setCartOpen(true)} className="btn-3d relative flex h-10 cursor-pointer items-center gap-2 rounded-xl px-3 text-sm font-bold" aria-label="bag">
            <ShoppingBag className="size-4" /><span className="mono">{count}</span>
          </motion.button>
        </div>
      </nav>
    </header>
  )
}

function MobileTabBar() {
  const L = useL()
  const { pathname } = useLocation()
  const { cart, setCartOpen, setSearchOpen, customer } = useShop()
  const count = cartTotals(cart, null).count
  const items = [
    { to: '/store', icon: Home, label: L('Hoyga', 'Home') },
    { to: '/store/shop', icon: LayoutGrid, label: L('Dukaan', 'Shop') },
    { act: () => setSearchOpen(true), icon: Search, label: L('Raadi', 'Search') },
    { act: () => setCartOpen(true), icon: ShoppingBag, label: L('Gaadhi', 'Bag'), badge: count },
    { to: customer ? '/store/account' : '/store/login', icon: User, label: L('Akoon', 'Account') },
  ]
  return (
    <div className="fixed inset-x-2 bottom-2 z-50 md:hidden">
      <div className="slab flex items-center justify-around !rounded-[22px] px-1 py-1.5 !bg-surface-2/90">
        {items.map((it, i) => {
          const active = it.to ? (it.to === '/store' ? pathname === '/store' : pathname.startsWith(it.to)) : false
          const inner = (
            <>
              {active && <motion.span layoutId="tab-pill" className="absolute inset-0 -z-10 rounded-2xl bg-brand-gradient shadow-[0_3px_0_var(--t-deep)]" />}
              <span className="relative"><it.icon className="size-5" />{!!it.badge && <span className="mono absolute -right-2 -top-1.5 grid size-4 place-items-center rounded-full bg-accent text-[9px] font-black text-white ring-2 ring-surface-2">{it.badge}</span>}</span>
              <span className="text-[10px] font-bold">{it.label}</span>
            </>
          )
          const cls = cn('relative z-0 flex w-16 cursor-pointer flex-col items-center gap-0.5 rounded-2xl py-1.5 transition-colors', active ? 'text-white' : 'text-muted')
          return it.to ? <Link key={i} to={it.to} className={cls}>{inner}</Link> : <button key={i} onClick={it.act} className={cls}>{inner}</button>
        })}
      </div>
    </div>
  )
}

function Footer() {
  const L = useL()
  const lang = useUI((s) => s.lang)
  const setStudioOpen = useShop((s) => s.setStudioOpen)
  return (
    <footer className="relative mt-16 overflow-hidden border-t border-line pb-28 md:pb-0">
      <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(60% 50% at 50% 0%, rgb(var(--t1-rgb) / .14), transparent 70%)' }} />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 select-none overflow-hidden"><div className="footer-word font-display font-black leading-[.8] tracking-tighter">Hodan</div></div>
      <div className="relative mx-auto max-w-[1400px] px-5 pb-40 pt-16 md:px-8 md:pb-64">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1.2fr]">
          <div>
            <TenantLogo />
            <p className="mt-4 max-w-xs text-sm text-fg-2">{TENANT.tagline[lang]}</p>
            <div className="mt-5 space-y-2 text-sm">
              <a href={`tel:${TENANT.phone.replace(/\s/g, '')}`} className="foot-row"><span className="foot-ico"><Phone /></span>{TENANT.phone}</a>
              <a href={`mailto:${TENANT.email}`} className="foot-row"><span className="foot-ico"><Mail /></span>{TENANT.email}</a>
              <div className="foot-row"><span className="foot-ico"><Clock /></span>{L('Online 24/7 · Keenis 8:00–21:00', 'Online 24/7 · Delivery 8:00–21:00')}</div>
            </div>
          </div>
          <div>
            <div className="foot-h">{L('Dukaanka', 'Shop')}</div>
            <ul className="space-y-2.5">{CATS.map((c) => <li key={c.key}><Link to={`/store/shop?cat=${c.key}`} className="foot-link">{c.name[lang]}</Link></li>)}</ul>
          </div>
          <div>
            <div className="foot-h">{L('Caawimaad', 'Help')}</div>
            <ul className="space-y-2.5">
              {[['/store/track', L('Raadraac dalabka', 'Track your order')], ['/store/account', L('Akoonkayga', 'My account')], ['/store/wishlist', L('Jeclaysiga', 'Wishlist')], ['/store/stores', L('Laamaha & saacadaha', 'Branches & hours')], ['/store/shop?guide=1', L('Hagaha cabbirka', 'Size guide')]].map(([to, t]) => <li key={to}><Link to={to!} className="foot-link">{t}</Link></li>)}
              <li><button onClick={() => setStudioOpen(true)} className="foot-link inline-flex cursor-pointer items-center gap-1.5"><Palette className="size-3.5" />{L('Midabada dukaanka (demo)', 'Brand colours (demo)')}</button></li>
            </ul>
          </div>
          <div>
            <div className="foot-h">{L('Laamahayaga', 'Our branches')}</div>
            <ul className="space-y-3">{BRANCHES.map((b) => <li key={b.id}><Link to="/store/stores" className="foot-row text-sm"><span className="foot-ico"><MapPin /></span><span><span className="font-semibold text-fg">{b.name}</span><span className="block text-xs text-muted">{b.area[lang]}</span></span></Link></li>)}</ul>
          </div>
        </div>
        <div className="mt-12 flex flex-col items-start justify-between gap-6 border-t border-line pt-6 md:flex-row md:items-center">
          <div className="flex flex-wrap items-center gap-2">
            {PAYMENTS.map((p) => <PayChip key={p.key} name={p.name[lang]} color={p.color} color2={p.color2} small />)}
            <PayChip name="Visa / MC" color="#5B6B8C" color2="#2E3A55" small />
          </div>
          <a href="https://sombill.so" target="_blank" rel="noreferrer" className="group flex items-center gap-3 rounded-2xl border border-line bg-surface-3 py-1.5 pl-1.5 pr-4 text-xs text-muted hover:text-fg">
            <img src={sombillLogo} alt="" className="size-8 rounded-[10px] object-cover" />
            <span>{L('Waxaa ku shaqeeya', 'Powered by')} <b className="text-fg">Som<span className="text-[#FC8321]">Bill</span></b> ERP</span>
            <ArrowUpRight className="size-3.5 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </a>
        </div>
        <p className="mt-6 text-xs text-muted">© {new Date().getFullYear()} {TENANT.full} · {TENANT.domain}</p>
      </div>
    </footer>
  )
}

export function StoreShell() {
  useLenis()
  const { pathname } = useLocation()
  const theme = useUI((s) => s.theme)
  const lang = useUI((s) => s.lang)
  React.useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    document.documentElement.lang = lang
  }, [theme, lang])
  return (
    <div className="relative min-h-screen overflow-x-clip">
      <TenantTheme />
      <World />
      <ScrollProgress />
      <ScrollToTop />
      <Announcement />
      <Header />
      <AnimatePresence mode="wait">
        <motion.main key={pathname} initial={{ opacity: 0, y: 18, filter: 'blur(8px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -12, filter: 'blur(6px)' }} transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }} className="relative z-10">
          <FrozenOutlet />
        </motion.main>
      </AnimatePresence>
      <div className="relative z-10"><Footer /></div>
      <MobileTabBar />
      <WhatsAppFab />
      <CartSheet />
      <QuickView />
      <SearchPalette />
      <BrandStudio />
    </div>
  )
}
