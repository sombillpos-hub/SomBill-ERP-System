import * as React from 'react'
import { useLocation, useNavigate, useOutlet, Navigate } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { Home, Store, Stamp, Wallet, Boxes, Bell, Search, ChevronDown, Check, Signal, Wifi, BatteryFull, Sun, Moon, Languages, BarChart3, Siren, User, ArrowRight, Smartphone, QrCode, Zap, ShieldCheck } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { cn } from '@mobile/lib/utils'
import { useUI } from '@mobile/store/ui'
import { useApp } from '@mobile/store/app'
import { useL } from '@mobile/i18n'
import { branches, OWNER, stockItems, pushPool } from '@mobile/data/mobile'
import { Avatar } from '@mobile/components/ui/primitives'
import { Sheet, money } from './bits'
import logo from '@mobile/assets/sombill-logo.jpeg'

/* ───────── device: full-screen on phones, 3D phone frame on desktop ───────── */
function useWide() {
  const q = '(min-width: 900px)'
  const [wide, set] = React.useState(() => window.matchMedia(q).matches)
  React.useEffect(() => { const m = window.matchMedia(q); const f = () => set(m.matches); m.addEventListener('change', f); return () => m.removeEventListener('change', f) }, [])
  return wide
}
const forceStatus = new URLSearchParams(window.location.search).has('sb') || sessionStorage.getItem('sb') === '1'
if (forceStatus) sessionStorage.setItem('sb', '1')

export function Device({ children }: { children: React.ReactNode }) {
  const wide = useWide()
  const theme = useUI((s) => s.theme)
  const lang = useUI((s) => s.lang)
  React.useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    document.documentElement.lang = lang
  }, [theme, lang])
  if (!wide) {
    return (
      <div className="phone-screen app-bg !fixed inset-0 !rounded-none">
        {forceStatus && <StatusBar />}
        {children}
      </div>
    )
  }
  return <Showcase>{children}</Showcase>
}

function Showcase({ children }: { children: React.ReactNode }) {
  const L = useL()
  const [scale, setScale] = React.useState(1)
  React.useEffect(() => { const f = () => setScale(Math.min(1, (window.innerHeight - 70) / 920)); f(); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f) }, [])
  const theme = useUI((s) => s.theme)
  const toggleTheme = useUI((s) => s.toggleTheme)
  const toggleLang = useUI((s) => s.toggleLang)
  const lang = useUI((s) => s.lang)
  return (
    <div className="relative grid min-h-screen place-items-center overflow-hidden">
      <div className="world"><div className="grid-floor" /><div className="noise" /></div>
      <div className="relative z-10 grid w-full max-w-[1400px] grid-cols-[1fr_auto_1fr] items-center gap-10 px-10">
        <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} className="max-w-sm justify-self-end">
          <img src={logo} alt="SomBill" className="mb-6 h-12 rounded-xl shadow-lg" />
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface-3 px-3 py-1 text-xs font-bold text-fg-2"><Smartphone className="size-3.5 text-accent" /> {L('App-ka Mulkiilaha', 'Owner App')} · iOS & Android</div>
          <h1 className="extrude font-display text-5xl font-black leading-[.95] tracking-tight">{L('Ganacsigaaga oo', 'Your whole business,')}<br /><span className="extrude-brand inline-block">{L('dhan, jeebkaaga.', 'in your pocket.')}</span></h1>
          <p className="mt-4 text-[15px] leading-relaxed text-fg-2">{L('Iibka maanta, isbarbardhigga laamaha, ansixinta, digniinaha, kaydka iyo lacagta — meel kasta oo aad joogto, waqti dhab ah.', 'Today’s sales, branch comparison, approvals, alerts, stock and cash — live, wherever you are.')}</p>
          <div className="mt-6 space-y-2.5">
            {[[Zap, L('Xog toos ah 5-tii ilbiriqsi kasta', 'Live data every 5 seconds')], [Stamp, L('Ku ansixi hal swipe + Face ID', 'Approve with one swipe + Face ID')], [ShieldCheck, L('Ogeysiis degdeg ah haddii lacag maqan tahay', 'Instant alerts on cash variance')]].map(([I, t], i) => {
              const Icon = I as typeof Zap
              return <div key={i} className="flex items-center gap-3 text-sm font-semibold"><span className="cube size-8 [&_svg]:size-4"><Icon /></span>{t as string}</div>
            })}
          </div>
        </motion.div>
        <div className="phone-stage" style={{ height: 900 * scale }}>
          <motion.div initial={{ opacity: 0, y: 40, rotateY: -18, rotateX: 6 }} animate={{ opacity: 1, y: 0, rotateY: -6, rotateX: 2 }} transition={{ type: 'spring', stiffness: 60, damping: 16 }} style={{ transformOrigin: 'top center', scale }} className="origin-top">
            <div className="phone" style={{ width: 412, height: 896 }}>
              <div className="phone-screen app-bg h-full w-full">
                <div className="island" />
                <StatusBar />
                {children}
              </div>
            </div>
          </motion.div>
        </div>
        <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }} className="max-w-xs justify-self-start space-y-4">
          <div className="slab p-5">
            <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted"><QrCode className="size-4 text-accent" /> {L('Ku fur telefoonkaaga', 'Open on your phone')}</div>
            <div className="grid place-items-center rounded-2xl bg-white p-3"><QRCodeSVG value="https://app.sombill.so/owner" size={150} fgColor="#1c0f0c" /></div>
            <p className="mt-3 text-center text-xs text-muted">app.sombill.so/owner</p>
          </div>
          <div className="slab flex gap-2 p-3">
            <button onClick={toggleTheme} className="flex h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-surface-3 text-xs font-bold cursor-pointer">{theme === 'dark' ? <Moon className="size-4" /> : <Sun className="size-4" />}{theme === 'dark' ? L('Mugdi', 'Dark') : L('Iftiin', 'Light')}</button>
            <button onClick={toggleLang} className="flex h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-surface-3 text-xs font-bold cursor-pointer"><Languages className="size-4" />{lang === 'so' ? 'Soomaali' : 'English'}</button>
          </div>
          <p className="px-2 text-xs leading-relaxed text-muted">{L('Talo: Ctrl+K si aad u raadiso. Jiid kaararka ansixinta bidix ama midig.', 'Tip: Ctrl+K to search. Drag approval cards left or right.')}</p>
        </motion.div>
      </div>
    </div>
  )
}

export function StatusBar() {
  const [t, setT] = React.useState(() => new Date())
  React.useEffect(() => { const i = setInterval(() => setT(new Date()), 30000); return () => clearInterval(i) }, [])
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-[75] flex h-12 items-center justify-between px-8 pt-1 text-[15px] font-semibold">
      <span className="mono tabular">{t.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</span>
      <span className="flex items-center gap-1.5"><Signal className="size-4" /><Wifi className="size-4" /><BatteryFull className="size-5" /></span>
    </div>
  )
}

/* ───────── route transitions (frozen outlet) ───────── */
function FrozenOutlet() {
  const o = useOutlet()
  const [f] = React.useState(o)
  return f
}

const TABS = [
  { to: '/mobile', icon: Home, so: 'Maanta', en: 'Today' },
  { to: '/mobile/branches', icon: Store, so: 'Laamaha', en: 'Branches' },
  { to: '/mobile/approvals', icon: Stamp, so: 'Ansixi', en: 'Approve', center: true },
  { to: '/mobile/cash', icon: Wallet, so: 'Lacagta', en: 'Cash' },
  { to: '/mobile/stock', icon: Boxes, so: 'Kaydka', en: 'Stock' },
]
const ORDER = ['/mobile', '/mobile/branches', '/mobile/approvals', '/mobile/cash', '/mobile/stock', '/mobile/alerts', '/mobile/reports', '/mobile/notifications', '/mobile/profile']

export function AppShell() {
  const authed = useApp((s) => s.authed)
  const loc = useLocation()
  const prev = React.useRef(loc.pathname)
  const dir = ORDER.indexOf(loc.pathname) >= ORDER.indexOf(prev.current) ? 1 : -1
  React.useEffect(() => { prev.current = loc.pathname; document.getElementById('scroller')?.scrollTo({ top: 0 }) }, [loc.pathname])
  useLive()
  if (!authed) return <Navigate to="/mobile/login" replace />
  return (
    <>
      <TopBar />
      <div id="scroller" className="no-scrollbar absolute inset-0 overflow-y-auto overflow-x-hidden">
        <AnimatePresence mode="popLayout" initial={false} custom={dir}>
          <motion.main
            key={loc.pathname}
            custom={dir}
            initial={{ opacity: 0, x: dir * 40, rotateY: dir * -8 }}
            animate={{ opacity: 1, x: 0, rotateY: 0 }}
            exit={{ opacity: 0, x: dir * -40, rotateY: dir * 8 }}
            transition={{ type: 'spring', stiffness: 260, damping: 30 }}
            style={{ transformPerspective: 1200 }}
            className="px-4 pb-36 pt-[118px]"
          >
            <FrozenOutlet />
          </motion.main>
        </AnimatePresence>
      </div>
      <TabBar />
      <PushBanner />
      <div id="layer" className="pointer-events-none absolute inset-0 z-[60]" />
    </>
  )
}

/* live data: new sale every 6s, push banner occasionally */
function useLive() {
  const tick = useApp((s) => s.tick)
  const showPush = useApp((s) => s.showPush)
  const prefs = useApp((s) => s.prefs)
  const lang = useUI((s) => s.lang)
  React.useEffect(() => {
    const i = setInterval(() => tick(), 6000)
    const p = setTimeout(() => {
      const x = pushPool[0]!
      if (prefs.bigSale) showPush({ title: lang === 'so' ? x.title : x.titleEn, body: lang === 'so' ? x.body : x.bodyEn, to: x.to, kind: 'sale' })
    }, 9000)
    return () => { clearInterval(i); clearTimeout(p) }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
}

function TopBar() {
  const L = useL()
  const nav = useNavigate()
  const loc = useLocation()
  const unread = useApp((s) => s.notifs.filter((n) => !n.read).length)
  const branch = useUI((s) => s.branch)
  const setBranch = useUI((s) => s.setBranch)
  const [bOpen, setBOpen] = React.useState(false)
  const [sOpen, setSOpen] = React.useState(false)
  const [scrolled, setScrolled] = React.useState(false)
  React.useEffect(() => {
    const el = document.getElementById('scroller')
    const f = () => setScrolled((el?.scrollTop ?? 0) > 8)
    el?.addEventListener('scroll', f)
    return () => el?.removeEventListener('scroll', f)
  }, [loc.pathname])
  React.useEffect(() => {
    const f = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setSOpen(true) } }
    window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f)
  }, [])
  const bName = branch === 'all' ? L('Dhammaan laamaha', 'All branches') : branches.find((b) => b.id === branch)?.name
  return (
    <>
      <div className={cn('absolute inset-x-0 top-0 z-40 px-4 pb-3 pt-[52px] transition-all', scrolled && 'topbar-glass border-b border-line')}>
        <div className="flex items-center gap-2.5">
          <button onClick={() => nav('/mobile/profile')} className="cursor-pointer" aria-label="Profile"><Avatar name={OWNER.name} hue={OWNER.hue} size={40} className="!rounded-2xl" ring={loc.pathname === '/mobile/profile'} /></button>
          <button onClick={() => setBOpen(true)} className="flex min-w-0 flex-1 flex-col items-start cursor-pointer">
            <span className="text-[10px] font-bold uppercase tracking-[.16em] text-muted">Hodan Fashion</span>
            <span className="flex max-w-full items-center gap-1 truncate font-display text-[15px] font-bold">{bName}<ChevronDown className="size-4 shrink-0 text-accent" /></span>
          </button>
          <button onClick={() => setSOpen(true)} className="grid size-10 place-items-center rounded-2xl border border-line bg-surface-3 cursor-pointer" aria-label="Search"><Search className="size-[18px]" /></button>
          <button onClick={() => nav('/mobile/notifications')} className="relative grid size-10 place-items-center rounded-2xl border border-line bg-surface-3 cursor-pointer" aria-label="Notifications">
            <Bell className="size-[18px]" />
            {unread > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-brand-gradient px-1 mono text-[10px] font-bold text-white shadow-[0_0_0_2px_var(--bg)]">{unread}</span>}
          </button>
        </div>
      </div>
      <Sheet open={bOpen} onClose={() => setBOpen(false)} title={L('Dooro laanta', 'Switch branch')} subtitle={L('Xogta app-ka oo dhan way isbeddeli doontaa', 'All figures in the app will follow this')} icon={<Store />}>
        <div className="space-y-2">
          {[{ id: 'all', name: L('Dhammaan laamaha', 'All branches'), city: L('4 laamood + bakhaar', '4 branches + warehouse'), color: '#FC8321', today: branches.reduce((a, b) => a + b.today, 0) }, ...branches].map((b) => (
            <button key={b.id} onClick={() => { setBranch(b.id); setBOpen(false) }} className={cn('slab-flat flex w-full items-center gap-3 p-3 text-left cursor-pointer', branch === b.id && '!border-accent/60 ring-4 ring-accent/10')}>
              <span className="grid size-10 place-items-center rounded-xl text-white" style={{ background: `linear-gradient(145deg, ${b.color}, #5a0003)` }}><Store className="size-5" /></span>
              <span className="min-w-0 flex-1"><span className="block truncate text-sm font-bold">{b.name}</span><span className="block truncate text-xs text-muted">{b.city}</span></span>
              <span className="mono text-sm font-bold">{money(b.today)}</span>
              {branch === b.id && <Check className="size-4 text-accent" />}
            </button>
          ))}
        </div>
      </Sheet>
      <SearchSheet open={sOpen} onClose={() => setSOpen(false)} />
    </>
  )
}

function SearchSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const L = useL()
  const nav = useNavigate()
  const [q, setQ] = React.useState('')
  const pending = useApp((s) => s.pending)
  const go = (to: string) => { onClose(); setQ(''); nav(to) }
  const pages = [
    { to: '/mobile', icon: Home, t: L('Iibka maanta', 'Today’s sales') }, { to: '/mobile/branches', icon: Store, t: L('Isbarbardhig laamaha', 'Branch comparison') },
    { to: '/mobile/approvals', icon: Stamp, t: L('Ansixinta', 'Approvals') }, { to: '/mobile/alerts', icon: Siren, t: L('Digniinaha', 'Alerts') },
    { to: '/mobile/stock', icon: Boxes, t: L('Kaydka', 'Stock') }, { to: '/mobile/cash', icon: Wallet, t: L('Lacagta', 'Cash position') },
    { to: '/mobile/reports', icon: BarChart3, t: L('Warbixinnada', 'Reports') }, { to: '/mobile/profile', icon: User, t: L('Profile & dejinta', 'Profile & settings') },
  ]
  const ql = q.toLowerCase()
  const fp = pages.filter((p) => p.t.toLowerCase().includes(ql))
  const fs = q ? stockItems.filter((s) => s.name.toLowerCase().includes(ql)).slice(0, 4) : []
  const fa = q ? pending.filter((a) => (a.title + a.titleEn + a.by).toLowerCase().includes(ql)).slice(0, 3) : []
  const fb = q ? branches.filter((b) => b.name.toLowerCase().includes(ql)) : []
  return (
    <Sheet open={open} onClose={onClose} full>
      <div className="sticky top-0 z-10 -mx-5 bg-surface-2 px-5 pb-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-muted" />
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder={L('Raadi alaab, laan, ansixin…', 'Search products, branches, approvals…')} className="h-12 w-full rounded-2xl border border-line bg-surface-3 pl-11 pr-3 text-[15px] outline-none focus:border-accent/60 focus:ring-4 focus:ring-accent/10" />
        </div>
      </div>
      {fb.length > 0 && <Group t={L('Laamaha', 'Branches')}>{fb.map((b) => <Item key={b.id} icon={<Store />} t={b.name} s={b.city} onClick={() => go('/mobile/branches')} />)}</Group>}
      {fa.length > 0 && <Group t={L('Ansixin', 'Approvals')}>{fa.map((a) => <Item key={a.id} icon={<Stamp />} t={L(a.title, a.titleEn)} s={`${a.by} · ${money(a.amount)}`} onClick={() => go('/mobile/approvals')} />)}</Group>}
      {fs.length > 0 && <Group t={L('Alaabta', 'Products')}>{fs.map((p) => <Item key={p.id} icon={<span className="text-lg">{p.emoji}</span>} t={p.name} s={`${p.brand} · $${p.price}`} onClick={() => go('/mobile/stock')} />)}</Group>}
      <Group t={L('Bogagga', 'Pages')}>{fp.map((p) => <Item key={p.to} icon={<p.icon />} t={p.t} onClick={() => go(p.to)} />)}</Group>
    </Sheet>
  )
}
const Group = ({ t, children }: { t: string; children: React.ReactNode }) => (
  <div className="mt-3"><div className="mb-1.5 px-1 text-[10px] font-bold uppercase tracking-[.16em] text-muted">{t}</div><div className="slab-flat divide-y divide-line overflow-hidden">{children}</div></div>
)
const Item = ({ icon, t, s, onClick }: { icon: React.ReactNode; t: string; s?: string; onClick: () => void }) => (
  <button onClick={onClick} className="flex w-full items-center gap-3 px-3 py-2.5 text-left active:bg-surface-2 cursor-pointer">
    <span className="grid size-9 place-items-center rounded-xl bg-accent/12 text-accent [&_svg]:size-4">{icon}</span>
    <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{t}</span>{s && <span className="block truncate text-xs text-muted">{s}</span>}</span>
    <ArrowRight className="size-4 text-muted" />
  </button>
)

function TabBar() {
  const L = useL()
  const loc = useLocation()
  const nav = useNavigate()
  const pending = useApp((s) => s.pending.length)
  return (
    <div className="absolute inset-x-3 bottom-4 z-40 pb-safe">
      <nav className="tabbar relative flex h-[70px] items-center rounded-[26px] px-1.5">
        {TABS.map((t) => {
          const active = loc.pathname === t.to
          if (t.center) {
            return (
              <div key={t.to} className="relative flex flex-1 justify-center">
                <motion.button whileTap={{ scale: 0.9, y: 3 }} onClick={() => nav(t.to)} className="fab-3d relative -mt-9 grid size-[62px] place-items-center rounded-[22px] text-white cursor-pointer" aria-label={L(t.so, t.en)}>
                  <t.icon className="size-7" strokeWidth={2.2} />
                  {pending > 0 && <motion.span key={pending} initial={{ scale: 1.6 }} animate={{ scale: 1 }} className="absolute -right-1.5 -top-1.5 grid h-6 min-w-6 place-items-center rounded-full bg-white px-1 mono text-[11px] font-black text-brand shadow-[0_2px_0_#d6c1b8]">{pending}</motion.span>}
                  {active && <span className="absolute -bottom-3 h-1 w-6 rounded-full bg-accent" />}
                </motion.button>
              </div>
            )
          }
          return (
            <button key={t.to} onClick={() => nav(t.to)} className={cn('relative z-0 flex h-[58px] flex-1 flex-col items-center justify-center gap-1 rounded-[20px] text-[10px] font-bold cursor-pointer', active ? 'text-fg' : 'text-muted')}>
              {active && <motion.span layoutId="tab-pill" className="absolute inset-0 -z-10 rounded-[20px] bg-gradient-to-b from-accent/20 to-brand/5 ring-1 ring-accent/30" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
              <motion.span animate={{ y: active ? -1 : 0, scale: active ? 1.12 : 1 }}><t.icon className={cn('size-[22px]', active && 'text-accent drop-shadow-[0_0_8px_rgba(252,131,33,.7)]')} /></motion.span>
              {L(t.so, t.en)}
            </button>
          )
        })}
      </nav>
    </div>
  )
}

function PushBanner() {
  const push = useApp((s) => s.push)
  const clear = useApp((s) => s.clearPush)
  const nav = useNavigate()
  React.useEffect(() => { if (!push) return; const t = setTimeout(clear, 5200); return () => clearTimeout(t) }, [push, clear])
  return (
    <AnimatePresence>
      {push && (
        <motion.button
          key={push.id}
          initial={{ y: -140, scale: 0.9 }} animate={{ y: 0, scale: 1 }} exit={{ y: -140, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 26 }}
          drag="y" dragConstraints={{ top: 0, bottom: 0 }} onDragEnd={(_, i) => { if (i.offset.y < -30) clear() }}
          onClick={() => { clear(); if (push.to) nav(push.to) }}
          className="push-glass absolute inset-x-3 top-12 z-[90] flex items-center gap-3 rounded-[22px] p-3 text-left cursor-pointer"
        >
          <img src={logo} alt="" className="size-10 rounded-xl object-cover" />
          <span className="min-w-0 flex-1">
            <span className="flex items-center justify-between text-[11px] font-semibold text-muted"><span>SOMBILL</span><span>hadda</span></span>
            <span className="block truncate text-sm font-bold">{push.title}</span>
            <span className="block truncate text-xs text-fg-2">{push.body}</span>
          </span>
        </motion.button>
      )}
    </AnimatePresence>
  )
}
