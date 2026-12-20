import * as React from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring, useTransform } from 'framer-motion'
import {
  ArrowRight, ArrowUpRight, ChevronDown, Home, LayoutGrid, LogIn, Menu, Moon, Search, Sparkles, Sun, Tag, X, Zap, Radio,
  Store, CalendarClock, Phone, MessageCircle,
} from 'lucide-react'
import { useUI } from '@website/store/ui'
import { useL, useT } from '@website/i18n'
import { cn } from '@website/lib/utils'
import { Magnetic } from '@website/components/web/motion'
import { MODULES, CONTACT } from '@website/data/site'
import { SOLUTIONS, CHANGELOG, CITIES } from '@website/data/more'
import { RESOURCES } from '@website/data/nav'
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

/* ───────────────────────── live ticker rail ───────────────────────── */
function useEatClock() {
  const [now, setNow] = React.useState(() => new Date())
  React.useEffect(() => { const id = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(id) }, [])
  return new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: 'Africa/Mogadishu' }).format(now)
}

function Ticker() {
  const L = useL()
  const clock = useEatClock()
  const [sales, setSales] = React.useState(18432)
  React.useEffect(() => { const id = setInterval(() => setSales((s) => s + 1 + Math.floor(Math.random() * 3)), 1800); return () => clearInterval(id) }, [])
  const items = [
    <><Radio className="size-3.5 text-success" /><b className="x-mono">{sales.toLocaleString('en-US')}</b>{L('iib ayaa maanta la diiwaangeliyay', 'sales recorded today')}</>,
    <><Zap className="size-3.5 text-accent" />{L('Cusub', 'New')} v{CHANGELOG[0]!.v}: <b>{L(CHANGELOG[0]!.title.so, CHANGELOG[0]!.title.en)}</b></>,
    <><span className="size-1.5 rounded-full bg-success" />EVC Plus · Zaad · Sahal · eDahab <b>{L('waa shaqaynayaan', 'online')}</b></>,
    <><Store className="size-3.5 text-accent" /><b>{CITIES.reduce((a, c) => a + c.shops, 0)}+</b>{L(`ganacsi ${CITIES.length} magaalo`, `businesses in ${CITIES.length} cities`)}</>,
    <><MessageCircle className="size-3.5 text-[#25D366]" />WhatsApp <b className="x-mono">{CONTACT.whatsapp}</b></>,
  ]
  return (
    <div className="x-ticker">
      <div className="x-ticker-fade" />
      <div className="x-ticker-track">
        {[...items, ...items].map((it, i) => <span key={i} className="x-ticker-item">{it}</span>)}
      </div>
      <div className="x-ticker-fade r" />
      <div className="absolute right-0 top-0 z-[3] hidden h-full items-center gap-2 bg-bg/80 pl-3 pr-5 backdrop-blur md:flex">
        <span className="live-dot size-1.5 rounded-full bg-success text-success" />
        <span className="x-mono text-[11px] font-semibold text-fg">{clock}</span>
        <span className="text-[10px] font-bold uppercase tracking-wider text-muted">EAT · {L('Muqdisho', 'Mogadishu')}</span>
      </div>
    </div>
  )
}

/* ───────────────────────── mega menus ───────────────────────── */
type MegaKey = 'features' | 'solutions' | 'resources'

function MegaFeatures({ close }: { close: () => void }) {
  const L = useL()
  const lang = useUI((s) => s.lang)
  return (
    <div className="grid md:grid-cols-[1fr_320px]">
      <div className="p-4">
        <div className="mb-1 flex items-center justify-between px-3 pt-1">
          <span className="x-kicker">{L('9 qaybood · hal nidaam', '9 modules · one system')}</span>
          <Link onClick={close} to="/features" className="inline-flex items-center gap-1 text-xs font-bold text-accent hover:underline">{L('Dhammaan astaamaha', 'All features')}<ArrowRight className="size-3.5" /></Link>
        </div>
        <div className="grid grid-cols-3 gap-1">
          {MODULES.map((m, i) => (
            <motion.div key={m.key} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.025 }}>
              <Link onClick={close} to={`/features#${m.key}`} className="x-mega-item">
                <span className="x-ico-soft"><m.icon /></span>
                <span className="min-w-0">
                  <span className="block text-sm font-bold text-fg">{m.title[lang]}</span>
                  <span className="mt-0.5 line-clamp-2 block text-xs leading-snug text-muted">{m.short[lang]}</span>
                </span>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
      <div className="x-mega-side flex flex-col p-6">
        <span className="x-kicker">{L('Live hadda', 'Live right now')}</span>
        <div className="mt-4 rounded-2xl border border-line bg-surface-2/70 p-4">
          <div className="flex items-center justify-between text-xs text-muted"><span>{L('Iibka maanta', 'Today\'s sales')}</span><span className="text-success">+12.4%</span></div>
          <div className="x-mono mt-1 text-2xl font-bold">$2,962</div>
          <div className="mt-3 flex h-16 items-end gap-1.5">
            {[38, 52, 44, 66, 58, 80, 72, 94, 86].map((h, i) => (
              <motion.span key={i} initial={{ height: 0 }} animate={{ height: `${h}%` }} transition={{ delay: 0.1 + i * 0.04, type: 'spring', stiffness: 120 }} className="flex-1 rounded-t-md bg-brand-gradient opacity-90" />
            ))}
          </div>
        </div>
        <p className="mt-4 text-sm text-fg-2">{L('Arag sida SomBill u shaqeeyo 20 daqiiqo gudahood — si toos ah, Af-Soomaali.', 'See SomBill in action in 20 minutes — live, in Somali or English.')}</p>
        <Link onClick={close} to="/demo" className="btn-3d mt-auto inline-flex h-11 items-center justify-center gap-2 rounded-xl text-sm font-bold"><CalendarClock className="size-4" />{L('Qabso demo', 'Book a demo')}</Link>
      </div>
    </div>
  )
}

function MegaSolutions({ close }: { close: () => void }) {
  const L = useL()
  const lang = useUI((s) => s.lang)
  return (
    <div className="grid md:grid-cols-[1fr_300px]">
      <div className="p-4">
        <div className="mb-1 flex items-center justify-between px-3 pt-1">
          <span className="x-kicker">{L('Ganacsi kasta', 'Every kind of business')}</span>
          <Link onClick={close} to="/solutions" className="inline-flex items-center gap-1 text-xs font-bold text-accent hover:underline">{L('Dhammaan xalalka', 'All solutions')}<ArrowRight className="size-3.5" /></Link>
        </div>
        <div className="grid grid-cols-3 gap-1">
          {SOLUTIONS.map((s, i) => (
            <motion.div key={s.slug} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.02 }}>
              <Link onClick={close} to={`/solutions/${s.slug}`} className="x-mega-item items-center !py-2.5">
                <span className="x-ico-soft !size-9"><s.icon /></span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-bold text-fg">{s.name[lang]}</span>
                  <span className="block truncate text-[11px] text-muted">{s.tagline[lang]}</span>
                </span>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
      <div className="x-mega-side flex flex-col p-6">
        <span className="x-kicker">{L('Sheeko guul', 'Success story')}</span>
        <div className="mt-4 font-display text-xl font-bold leading-tight">“{L('Hadda waxaan ka arkaa telefoonkayga iibka laan kasta.', 'I now see every branch\'s sales on my phone.')}”</div>
        <div className="mt-3 text-xs text-muted">Hodan Abdi Farah · Hodan Fashion, {L('Muqdisho', 'Mogadishu')}</div>
        <div className="mt-5 grid grid-cols-2 gap-2">
          <div className="rounded-xl border border-line bg-surface-2/70 p-3"><div className="x-mono text-lg font-bold text-success">+38%</div><div className="text-[11px] text-muted">{L('iib', 'sales')}</div></div>
          <div className="rounded-xl border border-line bg-surface-2/70 p-3"><div className="x-mono text-lg font-bold text-accent">-41%</div><div className="text-[11px] text-muted">dead stock</div></div>
        </div>
        <Link onClick={close} to="/customers" className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-bold text-accent hover:underline">{L('Dhammaan sheekooyinka', 'All customer stories')}<ArrowUpRight className="size-4" /></Link>
      </div>
    </div>
  )
}

function MegaResources({ close }: { close: () => void }) {
  const L = useL()
  const lang = useUI((s) => s.lang)
  const latest = CHANGELOG[0]!
  return (
    <div className="grid md:grid-cols-[1fr_300px]">
      <div className="grid grid-cols-3 gap-2 p-4">
        {RESOURCES.map((g) => (
          <div key={g.group.en}>
            <div className="x-foot-h px-3 pt-2">{g.group[lang]}</div>
            {g.items.map((it) => (
              <Link key={it.to} onClick={close} to={it.to} className="x-mega-item !py-2.5">
                <span className="x-ico-soft !size-9"><it.icon /></span>
                <span className="min-w-0">
                  <span className="block text-sm font-bold text-fg">{it.title[lang]}</span>
                  <span className="block truncate text-[11px] text-muted">{it.desc[lang]}</span>
                </span>
              </Link>
            ))}
          </div>
        ))}
      </div>
      <div className="x-mega-side flex flex-col p-6">
        <span className="x-kicker">{L('Ugu dambeeyay', 'Latest release')}</span>
        <div className="mt-4 inline-flex w-fit items-center gap-2 rounded-full bg-brand-gradient px-2.5 py-1 text-[11px] font-bold text-white">v{latest.v} · {latest.date}</div>
        <div className="mt-3 font-display text-xl font-bold">{latest.title[lang]}</div>
        <ul className="mt-3 space-y-1.5 text-sm text-fg-2">
          {latest.items.map((x) => <li key={x.en} className="flex items-center gap-2"><span className="size-1.5 rounded-full bg-accent" />{x[lang]}</li>)}
        </ul>
        <Link onClick={close} to="/changelog" className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-bold text-accent hover:underline">{L('Eeg waxa cusub oo dhan', 'See everything new')}<ArrowUpRight className="size-4" /></Link>
      </div>
    </div>
  )
}

/* ───────────────────────── navbar ───────────────────────── */
const LINKS = [
  { to: '/', key: 'nav.home' },
  { to: '/features', key: 'nav.features' },
  { to: '/pricing', key: 'nav.pricing' },
  { to: '/about', key: 'nav.about' },
  { to: '/contact', key: 'nav.contact' },
] as const

function LogoRing({ progress }: { progress: ReturnType<typeof useSpring> }) {
  const dash = useTransform(progress, (v) => `${(v as number) * 132} 132`)
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label="SomBill home">
      <span className="x-logo-ring">
        <svg className="x-ring-svg" viewBox="0 0 46 46" width="46" height="46" aria-hidden>
          <defs><linearGradient id="x-ring" x1="0" x2="1"><stop offset="0" stopColor="#BC0007" /><stop offset="1" stopColor="#FC8321" /></linearGradient></defs>
          <circle cx="23" cy="23" r="21" fill="none" stroke="var(--line-strong)" strokeWidth="2" />
          <motion.circle cx="23" cy="23" r="21" fill="none" stroke="url(#x-ring)" strokeWidth="2.5" strokeLinecap="round" style={{ strokeDasharray: dash }} />
        </svg>
        <motion.img src={logo} alt="" className="relative z-[1] size-9 rounded-[11px] object-cover" style={{ boxShadow: '0 1px 0 #8a0005,0 2px 0 #7a0005,0 3px 0 #6a0004,0 8px 18px -6px rgba(188,0,7,.8)' }} whileHover={{ rotateY: 25, rotateX: -10, scale: 1.08 }} />
      </span>
      <span className="leading-none">
        <span className="block font-display text-[21px] font-extrabold tracking-tight"><span className="text-fg">Som</span><span className="text-accent">Bill</span></span>
        <span className="mt-1 hidden whitespace-nowrap text-[8px] font-bold uppercase tracking-[.2em] text-muted 2xl:block">Trusted Hospitality Partner</span>
      </span>
    </Link>
  )
}

export function Navbar() {
  const t = useT()
  const L = useL()
  const lang = useUI((s) => s.lang)
  const setCmdOpen = useUI((s) => s.setCmdOpen)
  const { pathname } = useLocation()
  const { scrollY, scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30 })
  const [scrolled, setScrolled] = React.useState(false)
  const [hidden, setHidden] = React.useState(false)
  const [open, setOpen] = React.useState(false)
  const [mega, setMega] = React.useState<MegaKey | null>(null)
  const timer = React.useRef<number>(0)
  const last = React.useRef(0)
  useMotionValueEvent(scrollY, 'change', (v) => {
    setScrolled(v > 24)
    setHidden(v > 400 && v > last.current && !open && !mega)
    last.current = v
  })
  React.useEffect(() => { setOpen(false); setMega(null) }, [pathname])
  React.useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setMega(null) }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [])

  const enter = (k: MegaKey) => { window.clearTimeout(timer.current); timer.current = window.setTimeout(() => setMega(k), 90) }
  const leave = () => { window.clearTimeout(timer.current); timer.current = window.setTimeout(() => setMega(null), 160) }
  const close = () => setMega(null)
  const isActive = (to: string) => (to === '/' ? pathname === '/' : pathname === to || pathname.startsWith(to + '/'))

  const MegaTrigger = ({ k, to, label }: { k: MegaKey; to: string; label: string }) => (
    <div onMouseEnter={() => enter(k)} onMouseLeave={leave} className="relative">
      <Link
        to={to}
        data-open={mega === k}
        onClick={(e) => { if (mega !== k && window.matchMedia('(hover: none)').matches) { e.preventDefault(); setMega(k) } }}
        onFocus={() => setMega(k)}
        className={cn('x-link', isActive(to) && 'is-active')}
      >
        {isActive(to) && <motion.span layoutId="x-nav-bg" className="x-link-bg" transition={{ type: 'spring', stiffness: 380, damping: 30 }} />}
        {isActive(to) && <motion.span layoutId="x-nav-ember" className="x-link-ember" />}
        {label}<ChevronDown className="chev" />
      </Link>
    </div>
  )
  const Plain = ({ to, label, icon }: { to: string; label: string; icon?: React.ReactNode }) => (
    <NavLink to={to} end={to === '/'} className={({ isActive: a }) => cn('x-link', a && 'is-active', icon && '!px-3')} aria-label={label} onMouseEnter={() => setMega(null)}>
      {({ isActive: a }) => (
        <>
          {a && <motion.span layoutId="x-nav-bg" className="x-link-bg" transition={{ type: 'spring', stiffness: 380, damping: 30 }} />}
          {a && <motion.span layoutId="x-nav-ember" className="x-link-ember" />}
          {icon ?? label}
        </>
      )}
    </NavLink>
  )

  return (
    <>
      <motion.header animate={{ y: hidden ? -140 : 0 }} transition={{ type: 'spring', stiffness: 260, damping: 30 }} className={cn('x-bridge', scrolled && 'is-docked')}>
        <motion.div animate={{ height: scrolled ? 0 : 34, opacity: scrolled ? 0 : 1 }} transition={{ duration: 0.35 }} className="overflow-hidden">
          <Ticker />
        </motion.div>
        <div className="x-bridge-row" onMouseLeave={leave}>
          <span className="x-rail" />
          <div className="x-pod l flex"><LogoRing progress={progress} /></div>

          <nav className="x-pod c hidden lg:flex" aria-label="Main">
            <Plain to="/" label={t('nav.home')} icon={<Home className="size-[18px]" />} />
            <MegaTrigger k="features" to="/features" label={t('nav.features')} />
            <MegaTrigger k="solutions" to="/solutions" label={L('Xalal', 'Solutions')} />
            <Plain to="/pricing" label={t('nav.pricing')} />
            <MegaTrigger k="resources" to="/help" label={L('Agab', 'Resources')} />
            <Plain to="/about" label={t('nav.about')} />
            <Plain to="/contact" label={t('nav.contact')} />
          </nav>

          <div className="x-pod r ml-auto flex lg:ml-0">
            <button onClick={() => setCmdOpen(true)} className="x-search-btn" aria-label={L('Raadi', 'Search')}>
              <Search className="size-4" /><span className="hidden 2xl:inline">{L('Raadi…', 'Search…')}</span><span className="x-kbd hidden whitespace-nowrap 2xl:inline-grid">Ctrl K</span>
            </button>
            <ThemeLangControls className="hidden sm:flex" />
            <Link to="/login" title={t('nav.login')} className="hidden h-10 items-center gap-2 whitespace-nowrap rounded-xl px-2.5 text-sm font-semibold text-fg-2 hover:text-fg xl:inline-flex"><LogIn className="size-4" /><span className="hidden 2xl:inline">{t('nav.login')}</span></Link>
            <Magnetic className="hidden md:inline-block">
              <Link to="/register" className="btn-3d x-cta inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-xl px-4 text-sm font-bold">
                <Sparkles className="relative z-[2] size-4" /><span className="relative z-[2]">{t('nav.trial')}</span>
              </Link>
            </Magnetic>
            <button onClick={() => setOpen(!open)} className="grid size-10 cursor-pointer place-items-center rounded-xl border border-line bg-surface-3 lg:hidden" aria-label="Menu">
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>

          <AnimatePresence>
            {mega && (
              <div className="x-mega-wrap hidden lg:flex" onMouseEnter={() => window.clearTimeout(timer.current)} onMouseLeave={leave}>
                <motion.div key="mega" initial={{ opacity: 0, rotateX: -14, y: -10, scale: 0.98 }} animate={{ opacity: 1, rotateX: 0, y: 0, scale: 1 }} exit={{ opacity: 0, rotateX: -10, y: -8, scale: 0.98 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 28 }} style={{ transformPerspective: 1200 }} className="x-mega">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div key={mega} initial={{ opacity: 0, x: 14 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -14 }} transition={{ duration: 0.18 }}>
                      {mega === 'features' && <MegaFeatures close={close} />}
                      {mega === 'solutions' && <MegaSolutions close={close} />}
                      {mega === 'resources' && <MegaResources close={close} />}
                    </motion.div>
                  </AnimatePresence>
                </motion.div>
              </div>
            )}
          </AnimatePresence>
        </div>
      </motion.header>

      {/* mobile full-screen sheet */}
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="x-sheet !fixed lg:hidden" data-lenis-prevent>
            <motion.div initial={{ y: -30, rotateX: -20, opacity: 0 }} animate={{ y: 0, rotateX: 0, opacity: 1 }} exit={{ y: -20, opacity: 0 }} transition={{ type: 'spring', stiffness: 160, damping: 20 }} className="mx-3 mb-28 mt-24 space-y-3" style={{ transformPerspective: 900 }}>
              <button onClick={() => { setOpen(false); setCmdOpen(true) }} className="slab flex w-full items-center gap-3 p-4 text-left text-sm font-semibold text-muted">
                <Search className="size-5 text-accent" />{L('Raadi bog, astaan ama su\'aal…', 'Search pages, features, questions…')}
              </button>
              <div className="slab p-3">
                {LINKS.map((l, i) => (
                  <motion.div key={l.to} initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.04 * i }}>
                    <NavLink to={l.to} end={l.to === '/'} className={({ isActive: a }) => cn('flex items-center justify-between rounded-2xl px-4 py-3 font-display text-2xl font-bold', a ? 'bg-surface-3 text-fg' : 'text-fg-2')}>
                      {t(l.key)}<ArrowRight className="size-5 text-accent" />
                    </NavLink>
                  </motion.div>
                ))}
                <NavLink to="/solutions" className={({ isActive: a }) => cn('flex items-center justify-between rounded-2xl px-4 py-3 font-display text-2xl font-bold', a ? 'bg-surface-3 text-fg' : 'text-fg-2')}>
                  {L('Xalal', 'Solutions')}<ArrowRight className="size-5 text-accent" />
                </NavLink>
              </div>
              <div className="slab grid grid-cols-2 gap-1 p-3">
                {RESOURCES.flatMap((g) => g.items).map((it) => (
                  <Link key={it.to} to={it.to} className="flex items-center gap-2.5 rounded-xl p-2.5 text-sm font-semibold text-fg-2 hover:bg-surface-3">
                    <span className="x-ico-soft !size-8"><it.icon /></span>{it.title[lang]}
                  </Link>
                ))}
              </div>
              <div className="slab p-4">
                <div className="flex items-center justify-between gap-2">
                  <ThemeLangControls />
                  <Link to="/login" className="inline-flex h-10 items-center gap-2 rounded-xl border border-line px-4 text-sm font-semibold"><LogIn className="size-4" />{t('nav.login')}</Link>
                </div>
                <Link to="/register" className="btn-3d mt-3 flex h-12 items-center justify-center gap-2 rounded-2xl font-bold"><Sparkles className="size-4" />{t('nav.trial')}</Link>
                <a href={CONTACT.phoneHref} className="mt-2 flex h-11 items-center justify-center gap-2 rounded-2xl border border-line text-sm font-semibold"><Phone className="size-4" />{CONTACT.phone}</a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <MobileDock onMenu={() => setOpen((o) => !o)} menuOpen={open} />
    </>
  )
}

/* ───────────────────────── mobile bottom dock ───────────────────────── */
function MobileDock({ onMenu, menuOpen }: { onMenu: () => void; menuOpen: boolean }) {
  const L = useL()
  const t = useT()
  const { pathname } = useLocation()
  const item = (to: string, icon: React.ReactNode, label: string) => (
    <Link to={to} className={cn(pathname === to && 'is-active')}>{icon}<span>{label}</span></Link>
  )
  return (
    <nav className="x-dock" aria-label="Quick">
      {item('/', <Home />, t('nav.home'))}
      {item('/features', <LayoutGrid />, t('nav.features'))}
      <Link to="/register" className="x-dock-cta" aria-label={t('nav.trial')}><Sparkles /></Link>
      {item('/pricing', <Tag />, t('nav.pricing'))}
      <button onClick={onMenu} className={cn(menuOpen && 'is-active')} aria-label="Menu">
        {menuOpen ? <X /> : <Menu />}<span>{menuOpen ? L('Xidh', 'Close') : L('Menu', 'Menu')}</span>
      </button>
    </nav>
  )
}
