import * as React from 'react'
import { Link, NavLink, useLocation, useNavigate, useOutlet } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Cloud as CloudCheck, HelpCircle, LogOut, Moon, Sun, RotateCcw, Save, MessageCircle, PlayCircle, BookOpen, Phone, Lock, Boxes, GitBranch, Users, Wallet, Eye } from 'lucide-react'
import { toast } from 'sonner'
import { useUI } from '@onboarding/store/ui'
import { useSetup } from '@onboarding/store/setup'
import { STEPS } from '@onboarding/data/setup'
import { useReadiness } from '@onboarding/lib/progress'
import { useL } from '@onboarding/i18n'
import { cn } from '@onboarding/lib/utils'
import { Avatar, Meter } from '@onboarding/components/ui/primitives'
import { Dropdown, DropdownContent, DropdownItem, DropdownLabel, DropdownSeparator, DropdownTrigger, SideSheet } from '@onboarding/components/ui/overlays'
import { RingGauge } from '@onboarding/components/three'
import { Blueprint } from '@onboarding/components/setup/Blueprint'
import logo from '@onboarding/assets/sombill-logo.jpeg'

export function Logo({ compact }: { compact?: boolean }) {
  return (
    <Link to="/onboarding/welcome" className="group flex items-center gap-3" aria-label="SomBill">
      <motion.img src={logo} alt="" className="size-10 rounded-[13px] object-cover" whileHover={{ rotateY: 25, rotateX: -10, scale: 1.08 }} style={{ boxShadow: '0 1px 0 #8a0005,0 2px 0 #7a0005,0 3px 0 #6a0004,0 10px 22px -6px rgba(188,0,7,.8)' }} />
      {!compact && (
        <div className="leading-none">
          <div className="font-display text-[21px] font-extrabold tracking-tight"><span className="text-fg">Som</span><span className="text-accent">Bill</span></div>
          <div className="mt-1 hidden text-[8.5px] font-bold uppercase tracking-[.26em] text-muted sm:block">Trusted Hospitality Partner</div>
        </div>
      )}
    </Link>
  )
}

export function ThemeLangControls({ className }: { className?: string }) {
  const { theme, toggleTheme, lang, setLang } = useUI()
  React.useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    document.documentElement.lang = lang
  }, [theme, lang])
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

function SavedPill() {
  const L = useL()
  const savedAt = useSetup((s) => s.savedAt)
  const [, tick] = React.useState(0)
  React.useEffect(() => { const t = setInterval(() => tick((x) => x + 1), 5000); return () => clearInterval(t) }, [])
  const sec = Math.max(1, Math.round((Date.now() - savedAt) / 1000))
  const txt = sec < 60 ? L(`${sec}s kahor`, `${sec}s ago`) : L(`${Math.round(sec / 60)} daqiiqo kahor`, `${Math.round(sec / 60)}m ago`)
  return (
    <motion.div key={savedAt} initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="hidden items-center gap-2 rounded-xl border border-success/25 bg-success/8 px-3 py-1.5 text-xs font-bold text-success md:flex">
      <CloudCheck className="size-4" />{L('Si toos ah ayaa loo kaydiyay', 'Auto-saved')} <span className="font-medium text-success/70">· {txt}</span>
    </motion.div>
  )
}

function HelpSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const L = useL()
  const { pathname } = useLocation()
  const key = pathname.split('/')[2]
  const st = STEPS.find((s) => s.key === key)
  return (
    <SideSheet open={open} onOpenChange={onOpenChange} title={L('Caawimaad & Tababar', 'Help & training')} subtitle={st ? L(`Tallaabada: ${st.title.so}`, `Step: ${st.title.en}`) : L('Hagaha dejinta', 'Setup guide')}>
      <div className="space-y-4">
        <div className="relative overflow-hidden rounded-2xl border border-line bg-[#120604] p-0">
          <div className="grid aspect-video place-items-center" style={{ background: 'radial-gradient(70% 90% at 30% 20%, rgba(233,67,18,.5), transparent), radial-gradient(60% 60% at 90% 90%, rgba(252,131,33,.3), transparent)' }}>
            <motion.button whileHover={{ scale: 1.08 }} onClick={() => toast(L('Muuqaalka tababarka wuu furmayaa…', 'Opening training video…'))} className="grid size-16 cursor-pointer place-items-center rounded-full bg-white/15 text-white backdrop-blur"><PlayCircle className="size-9" /></motion.button>
          </div>
          <div className="absolute bottom-2 left-3 text-xs font-bold text-white">{L('Sida loo dejiyo SomBill — 6:40', 'How to set up SomBill — 6:40')}</div>
        </div>
        {[
          [BookOpen, L('Hagaha qoraalka ah ee tallaabo kasta', 'Written guide for every step')],
          [MessageCircle, L('Kala hadal kooxda taageerada WhatsApp', 'Chat with support on WhatsApp')],
          [Phone, L('Qabso tababar bilaash ah (30 daqiiqo)', 'Book a free 30-min training call')],
        ].map(([I, t], i) => {
          const Icon = I as typeof BookOpen
          return <button key={i} onClick={() => toast.success(L('Codsigaaga waa la diray', 'Request sent'))} className="flex w-full cursor-pointer items-center gap-3 rounded-2xl border border-line bg-surface-3 p-3.5 text-left text-sm font-bold hover:border-accent/40"><span className="cube size-9 [&_svg]:size-4"><Icon /></span>{t as string}</button>
        })}
        <div className="rounded-2xl border border-line p-4 text-xs text-muted">
          <div className="mb-2 font-bold text-fg">{L('Su\'aalaha badanaa la isweydiiyo', 'FAQ')}</div>
          <p className="mb-2"><b className="text-fg-2">{L('Ma beddeli karaa goor dambe?', 'Can I change this later?')}</b> {L('Haa — wax walba waxaa laga beddeli karaa Settings-ka Manager-ka.', 'Yes — everything is editable later in Manager → Settings.')}</p>
          <p><b className="text-fg-2">{L('Xogtaydu ma ammaan baa?', 'Is my data safe?')}</b> {L('Haa — waxaa la kaydiyaa si qarsoon (encrypted), RLS tenant kasta.', 'Yes — encrypted at rest with per-tenant row-level security.')}</p>
        </div>
      </div>
    </SideSheet>
  )
}

export function Topbar({ onHelp }: { onHelp?: () => void }) {
  const L = useL()
  const nav = useNavigate()
  const { pct } = useReadiness()
  const owner = useSetup((s) => s.company.owner)
  const trade = useSetup((s) => s.company.tradeName)
  const reset = useSetup((s) => s.reset)
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-[color-mix(in_oklab,var(--bg)_70%,transparent)] backdrop-blur-xl">
      <div className="flex h-16 items-center gap-4 px-4 md:px-6">
        <Logo />
        <div className="hidden h-8 w-px bg-line lg:block" />
        <div className="hidden min-w-0 lg:block">
          <div className="text-[10px] font-bold uppercase tracking-[.2em] text-muted">{L('Dejinta shirkadda', 'Company setup')}</div>
          <div className="truncate text-sm font-bold">{trade || '—'}</div>
        </div>
        <div className="mx-auto hidden w-full max-w-xs items-center gap-3 md:flex">
          <Meter value={pct} height={8} />
          <span className="mono text-xs font-black text-accent">{pct}%</span>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <SavedPill />
          {onHelp && <button onClick={onHelp} className="grid size-9 cursor-pointer place-items-center rounded-xl border border-line bg-surface-3 text-fg-2 hover:text-fg" aria-label="Help"><HelpCircle className="size-4" /></button>}
          <ThemeLangControls />
          <Dropdown>
            <DropdownTrigger asChild>
              <button className="flex cursor-pointer items-center gap-2 rounded-xl p-0.5 outline-none"><Avatar name={owner} size={36} /></button>
            </DropdownTrigger>
            <DropdownContent>
              <DropdownLabel>{owner} · {L('Milkiile', 'Owner')}</DropdownLabel>
              <DropdownItem onSelect={() => { toast.success(L('Waa la kaydiyay — waad ka sii wadan kartaa meesha aad joogtay', 'Saved — you can resume where you left off')); nav('/onboarding/welcome') }}><Save />{L('Kaydi & ka bax', 'Save & exit')}</DropdownItem>
              <DropdownItem onSelect={() => nav('/onboarding/join/HDN-7Q2K')}><Eye />{L('Horu-eeg casuumaadda shaqaalaha', 'Preview staff invite')}</DropdownItem>
              <DropdownItem onSelect={() => { reset(); toast(L('Dejinta dib ayaa loo bilaabay', 'Setup restarted')); nav('/onboarding/welcome') }}><RotateCcw />{L('Dib u bilow dejinta', 'Restart setup')}</DropdownItem>
              <DropdownSeparator />
              <DropdownItem danger onSelect={() => toast(L('Waad ka baxday', 'Signed out'))}><LogOut />{L('Ka bax', 'Log out')}</DropdownItem>
            </DropdownContent>
          </Dropdown>
        </div>
      </div>
    </header>
  )
}

function Rail() {
  const L = useL()
  const lang = useUI((s) => s.lang)
  const { pct, minsLeft, done, skipped, doneCount } = useReadiness()
  return (
    <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-[300px] shrink-0 flex-col overflow-y-auto border-r border-line px-4 py-6 lg:flex">
      <div className="slab flex items-center gap-4 p-4">
        <RingGauge value={pct} size={86} stroke={10} />
        <div>
          <div className="text-[10px] font-bold uppercase tracking-[.16em] text-muted">{L('Diyaar-garowga', 'Readiness')}</div>
          <div className="font-display text-lg font-bold leading-tight">{doneCount}/{STEPS.length} {L('tallaabo', 'steps')}</div>
          <div className="text-xs text-muted">~{minsLeft} {L('daqiiqo ayaa haray', 'min left')}</div>
        </div>
      </div>
      <nav className="relative mt-6">
        <div className="absolute bottom-6 left-[21px] top-6 w-0.5 rounded-full bg-line" />
        {STEPS.map((s, i) => {
          const isDone = !!done[s.key]
          const isSkip = !!skipped[s.key] && !isDone
          return (
            <NavLink key={s.key} to={`/setup/${s.key}`} className={({ isActive }) => cn('group relative flex items-center gap-3 rounded-2xl px-2 py-2 transition', isActive ? 'bg-surface-3' : 'hover:bg-surface-3/60')}>
              {({ isActive }) => (
                <>
                  {isActive && <motion.span layoutId="rail-active" className="absolute inset-0 -z-0 rounded-2xl border border-accent/30 bg-accent/[.07] shadow-[0_0_30px_-12px_rgba(252,131,33,.8)]" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
                  <span className={cn('relative z-10 grid size-[30px] shrink-0 place-items-center rounded-[10px] text-xs font-black transition', isDone ? 'cube c-success !size-[30px] !rounded-[10px] !translate-y-0' : isActive ? 'cube !size-[30px] !rounded-[10px] !translate-y-0' : isSkip ? 'border border-dashed border-info/50 bg-surface-2 text-info' : 'border border-line bg-surface-2 text-muted')}>
                    {isDone ? <Check className="size-4" strokeWidth={3} /> : <s.icon className="size-3.5" />}
                  </span>
                  <div className="relative z-10 min-w-0 flex-1">
                    <div className={cn('truncate text-sm font-bold', isActive ? 'text-fg' : isDone ? 'text-fg-2' : 'text-muted group-hover:text-fg')}>{s.title[lang]}</div>
                    <div className="text-[10.5px] text-muted">{isDone ? L('Dhammaystiran', 'Complete') : isSkip ? L('La booday', 'Skipped') : `${String(i + 1).padStart(2, '0')} · ~${s.mins} ${L('daq', 'min')}${s.required ? '' : ' · ' + L('ikhtiyaari', 'optional')}`}</div>
                  </div>
                </>
              )}
            </NavLink>
          )
        })}
      </nav>
      <div className="mt-auto pt-6">
        <div className="relative overflow-hidden rounded-2xl border border-line bg-surface-3 p-4">
          <div className="absolute -right-6 -top-6 size-24 rounded-full bg-[#25D366]/20 blur-2xl" />
          <div className="flex items-center gap-2 text-sm font-bold"><MessageCircle className="size-4 text-[#25D366]" />{L('Ma u baahan tahay caawimaad?', 'Need a hand?')}</div>
          <p className="mt-1 text-xs text-muted">{L('Kooxdayadu waxay kuu dejin karaan bilaash — WhatsApp +252 61 555 0100', 'Our team can set it up for you free — WhatsApp +252 61 555 0100')}</p>
        </div>
        <div className="mt-3 flex items-center gap-1.5 text-[10px] text-muted"><Lock className="size-3" />{L('Xogtaada waa qarsoon tahay · AES-256 · RLS', 'Your data is encrypted · AES-256 · RLS')}</div>
      </div>
    </aside>
  )
}

function MobileSteps() {
  const lang = useUI((s) => s.lang)
  const done = useSetup((s) => s.done)
  return (
    <div className="no-scrollbar flex gap-2 overflow-x-auto border-b border-line px-4 py-3 lg:hidden">
      {STEPS.map((s, i) => (
        <NavLink key={s.key} to={`/setup/${s.key}`} className={({ isActive }) => cn('flex shrink-0 items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-bold', isActive ? 'border-accent/50 bg-accent/10 text-fg' : done[s.key] ? 'border-success/30 text-success' : 'border-line text-muted')}>
          {done[s.key] ? <Check className="size-3.5" /> : <span className="mono">{i + 1}</span>}{s.short[lang]}
        </NavLink>
      ))}
    </div>
  )
}

function PreviewPanel() {
  const L = useL()
  const s = useSetup()
  const stats = [
    { i: GitBranch, v: s.branches.length, l: L('Laamo', 'Locations') },
    { i: Users, v: s.team.length, l: L('Shaqaale', 'Staff') },
    { i: Boxes, v: s.catalog.products.length, l: L('Alaab', 'Products') },
    { i: Wallet, v: s.payments.methods.filter((m) => m.enabled).length, l: L('Lacag-bixin', 'Pay methods') },
  ]
  return (
    <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-[420px] shrink-0 flex-col overflow-y-auto border-l border-line px-5 py-6 2xl:flex">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-[.2em] text-accent">{L('Naqshad toos ah', 'Live blueprint')}</div>
          <div className="font-display text-lg font-bold">{L('Shirkaddaada oo la dhisayo', 'Your company, building up')}</div>
        </div>
        <span className="flex items-center gap-1.5 rounded-full bg-success/12 px-2 py-1 text-[10px] font-extrabold text-success"><span className="live-dot size-1.5 rounded-full bg-success" />LIVE</span>
      </div>
      <div className="relative mt-3 rounded-3xl border border-line bg-[radial-gradient(80%_60%_at_50%_30%,rgba(233,67,18,.14),transparent)] p-2">
        <Blueprint />
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        {stats.map((x) => (
          <div key={x.l} className="slab-flat flex items-center gap-3 p-3">
            <span className="grid size-9 place-items-center rounded-xl bg-accent/12 text-accent"><x.i className="size-4" /></span>
            <div><div className="mono text-lg font-black leading-none">{x.v}</div><div className="text-[10.5px] text-muted">{x.l}</div></div>
          </div>
        ))}
      </div>
      <p className="mt-4 text-center text-[11px] text-muted">{L('Tallaabo kasta oo aad dhammayso, dhismaha HQ-ga dabaq ayuu ku kordhaa 🏗️', 'Every finished step adds a floor to your HQ tower 🏗️')}</p>
    </aside>
  )
}

/** Freezes the routed element for its keyed wrapper so exit animations never re-render the next page. */
function FrozenOutlet() {
  const o = useOutlet()
  const [f] = React.useState(o)
  return f
}

export function SetupShell() {
  const [help, setHelp] = React.useState(false)
  const { pathname } = useLocation()
  React.useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return (
    <div className="relative min-h-screen">
      <World />
      <div className="relative z-10">
        <Topbar onHelp={() => setHelp(true)} />
        <MobileSteps />
        <div className="flex">
          <Rail />
          <main className="min-w-0 flex-1 px-4 pb-10 pt-8 md:px-8 xl:px-10">
            <div className="mx-auto max-w-[980px]">
              <AnimatePresence mode="wait">
                <motion.div key={pathname} initial={{ opacity: 0, x: 40, rotateY: 6 }} animate={{ opacity: 1, x: 0, rotateY: 0 }} exit={{ opacity: 0, x: -40, rotateY: -6 }} transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }} style={{ transformPerspective: 1400 }}>
                  <FrozenOutlet />
                </motion.div>
              </AnimatePresence>
            </div>
          </main>
          <PreviewPanel />
        </div>
      </div>
      <HelpSheet open={help} onOpenChange={setHelp} />
    </div>
  )
}
