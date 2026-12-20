import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { Command } from 'cmdk'
import { Languages, LayoutGrid, Moon, Search, Sun, Printer, Menu, X } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import logo from '@templates/assets/sombill-logo.jpeg'
import { GROUPS, TEMPLATES, type Group } from '@templates/docs/registry'
import { useL, useUI } from '@templates/store/ui'
import { cn } from '@templates/lib/utils'

export default function Shell() {
  const L = useL()
  const { lang, setLang, theme, toggleTheme } = useUI()
  const [k, setK] = useState(false)
  const [nav, setNav] = useState(false)
  const loc = useLocation()
  const go = useNavigate()
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    document.documentElement.lang = lang
  }, [theme, lang])
  useEffect(() => setNav(false), [loc.pathname])
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setK((v) => !v) }
      if (e.key === 'Escape') setK(false)
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [])

  const side = (
    <aside className="flex h-full w-[272px] shrink-0 flex-col border-r border-line bg-surface-2/80 backdrop-blur-xl">
      <div className="flex items-center gap-3 px-5 pt-5 pb-4">
        <img src={logo} alt="SomBill" className="size-11 rounded-xl object-cover shadow-[0_3px_0_#6E0004,0_10px_24px_-8px_rgba(188,0,7,.8)]" />
        <div>
          <div className="font-display text-[17px] font-extrabold leading-none"><span className="text-fg">Som</span><span className="text-accent">Bill</span></div>
          <div className="mt-1 text-[11px] font-semibold tracking-[.18em] text-muted uppercase">Print Studio</div>
        </div>
      </div>
      <NavLink to="/templates" end className={({ isActive }) => cn('mx-3 mb-2 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition', isActive ? 'bg-brand-gradient text-white shadow-[0_3px_0_#8f0005]' : 'text-fg-2 hover:bg-surface-3')}>
        <LayoutGrid className="size-4" /> {L('Dhammaan templates', 'All templates')}
        <span className="ml-auto rounded-md bg-black/20 px-1.5 text-[11px] mono">{TEMPLATES.length}</span>
      </NavLink>
      <div className="flex-1 overflow-y-auto px-3 pb-4">
        {(Object.keys(GROUPS) as Group[]).map((g) => (
          <div key={g} className="mt-3">
            <div className="px-3 pb-1.5 text-[10px] font-bold tracking-[.18em] text-muted uppercase">{L(GROUPS[g].so, GROUPS[g].en)}</div>
            {TEMPLATES.filter((t) => t.group === g).map((t) => (
              <NavLink key={t.id} to={`/templates/t/${t.id}`} className={({ isActive }) => cn('group relative flex items-center gap-3 rounded-xl px-2.5 py-2 text-[13px] font-medium transition', isActive ? 'bg-surface-3 text-fg' : 'text-fg-2 hover:bg-surface-3/70 hover:text-fg')}>
                {({ isActive }) => (
                  <>
                    {isActive && <motion.span layoutId="nav-pill" className="absolute inset-y-1.5 left-0 w-1 rounded-full bg-brand-gradient" />}
                    <span className={cn('cube size-7 !rounded-lg', t.tone)}><t.icon className="size-3.5" /></span>
                    <span className="truncate">{L(t.title.so, t.title.en)}</span>
                    <span className="ml-auto text-[10px] text-muted mono">{t.paper.split(' ')[0]}</span>
                  </>
                )}
              </NavLink>
            ))}
          </div>
        ))}
      </div>
      <div className="m-3 rounded-2xl border border-line bg-surface-3 p-3 text-[11px] text-muted">
        <div className="flex items-center gap-2 font-semibold text-fg-2"><Printer className="size-3.5 text-accent" /> {L('Diyaar u ah daabacaad', 'Print-ready')}</div>
        <div className="mt-1">{L('A4 · A5 · 80/58mm thermal · 100×150 · labels. PDF + Ctrl+P.', 'A4 · A5 · 80/58 mm thermal · 100×150 · labels. PDF + Ctrl+P.')}</div>
      </div>
    </aside>
  )

  return (
    <div className="relative flex h-screen overflow-hidden">
      <div className="hidden lg:flex">{side}</div>
      <AnimatePresence>
        {nav && (
          <motion.div className="fixed inset-0 z-50 flex lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }} transition={{ type: 'spring', damping: 26 }}>{side}</motion.div>
            <div className="flex-1 bg-black/50" onClick={() => setNav(false)} />
          </motion.div>
        )}
      </AnimatePresence>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 shrink-0 items-center gap-3 border-b border-line bg-surface-2/70 px-4 backdrop-blur-xl md:px-6">
          <button className="grid size-10 place-items-center rounded-xl border border-line bg-surface-3 lg:hidden" onClick={() => setNav(true)} aria-label="Menu"><Menu className="size-4" /></button>
          <button onClick={() => setK(true)} className="flex h-10 w-full max-w-md items-center gap-2 rounded-xl border border-line bg-surface-3 px-3 text-sm text-muted transition hover:border-line-strong">
            <Search className="size-4" /> <span className="truncate">{L('Raadi template…', 'Search templates…')}</span>
            <kbd className="ml-auto hidden rounded-md border border-line bg-surface-2 px-1.5 text-[11px] mono sm:block">Ctrl K</kbd>
          </button>
          <div className="ml-auto flex items-center gap-2">
            <div className="seg">
              <button data-on={lang === 'so'} onClick={() => setLang('so')}><Languages className="mr-1 inline size-3.5" />SO</button>
              <button data-on={lang === 'en'} onClick={() => setLang('en')}>EN</button>
            </div>
            <button onClick={toggleTheme} className="grid size-10 place-items-center rounded-xl border border-line bg-surface-3 text-fg-2 transition hover:text-fg" aria-label="Theme">
              {theme === 'dark' ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </button>
          </div>
        </header>
        <main className="relative min-h-0 flex-1"><Outlet /></main>
      </div>

      <AnimatePresence>
        {k && (
          <motion.div className="fixed inset-0 z-[60] grid place-items-start bg-black/55 px-4 pt-[14vh] backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setK(false)}>
            <motion.div initial={{ y: 16, scale: .97 }} animate={{ y: 0, scale: 1 }} className="slab mx-auto w-full max-w-xl overflow-hidden !rounded-2xl" onClick={(e) => e.stopPropagation()}>
              <Command label="Templates" className="text-fg">
                <div className="flex items-center gap-2 border-b border-line px-4"><Search className="size-4 text-muted" /><Command.Input autoFocus placeholder={L('Qor magaca template-ka…', 'Type a template name…')} className="h-14 w-full bg-transparent text-sm outline-none placeholder:text-muted" /><button onClick={() => setK(false)}><X className="size-4 text-muted" /></button></div>
                <Command.List className="max-h-[52vh] overflow-y-auto p-2">
                  <Command.Empty className="p-6 text-center text-sm text-muted">{L('Lama helin', 'No results')}</Command.Empty>
                  {(Object.keys(GROUPS) as Group[]).map((g) => (
                    <Command.Group key={g} heading={L(GROUPS[g].so, GROUPS[g].en)} className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-bold [&_[cmdk-group-heading]]:tracking-[.16em] [&_[cmdk-group-heading]]:text-muted [&_[cmdk-group-heading]]:uppercase">
                      {TEMPLATES.filter((t) => t.group === g).map((t) => (
                        <Command.Item key={t.id} value={`${t.title.so} ${t.title.en} ${t.paper}`} onSelect={() => { go(`/templates/t/${t.id}`); setK(false) }} className="flex cursor-pointer items-center gap-3 rounded-xl px-2 py-2 text-sm data-[selected=true]:bg-surface-3">
                          <span className={cn('cube size-8 !rounded-lg', t.tone)}><t.icon className="size-4" /></span>
                          <div className="min-w-0"><div className="font-semibold">{L(t.title.so, t.title.en)}</div><div className="truncate text-xs text-muted">{L(t.desc.so, t.desc.en)}</div></div>
                          <span className="ml-auto text-[11px] text-muted mono">{t.paper}</span>
                        </Command.Item>
                      ))}
                    </Command.Group>
                  ))}
                </Command.List>
              </Command>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
