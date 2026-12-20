import * as React from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, CornerDownLeft, HelpCircle, Languages, MessageCircle, Moon, Phone, Search, Sun, type LucideIcon } from 'lucide-react'
import { useUI } from '@website/store/ui'
import { useL } from '@website/i18n'
import { MODULES, FAQS, CONTACT } from '@website/data/site'
import { SOLUTIONS, ARTICLES } from '@website/data/more'
import { PAGES } from '@website/data/nav'

type Cmd = { id: string; group: string; icon: LucideIcon; label: string; hint?: string; run: () => void; haystack: string }

/** Site-wide search & actions (Ctrl/⌘ + K). */
export function CommandPalette() {
  const L = useL()
  const navigate = useNavigate()
  const { cmdOpen: open, setCmdOpen: setOpen, lang, theme, toggleTheme, setLang } = useUI()
  const [q, setQ] = React.useState('')
  const [active, setActive] = React.useState(0)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const listRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setOpen(!useUI.getState().cmdOpen) }
      else if (e.key === '/' && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) { e.preventDefault(); setOpen(true) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [setOpen])
  React.useEffect(() => { if (open) { setQ(''); setActive(0); setTimeout(() => inputRef.current?.focus(), 30) } }, [open])

  const go = React.useCallback((to: string) => () => { setOpen(false); navigate(to) }, [navigate, setOpen])
  const all = React.useMemo<Cmd[]>(() => {
    const g = { pages: L('Bogagga', 'Pages'), feat: L('Astaamaha', 'Features'), sol: L('Xalal', 'Solutions'), help: L('Caawin', 'Help'), act: L('Ficillo', 'Actions') }
    return [
      ...PAGES.map((p) => ({ id: 'p' + p.to, group: g.pages, icon: p.icon, label: p.title[lang], hint: p.to, run: go(p.to), haystack: `${p.title.so} ${p.title.en} ${p.keywords ?? ''}` })),
      ...MODULES.map((m) => ({ id: 'm' + m.key, group: g.feat, icon: m.icon, label: m.title[lang], hint: m.short[lang], run: go(`/features#${m.key}`), haystack: `${m.title.so} ${m.title.en} ${m.short.so} ${m.short.en}` })),
      ...SOLUTIONS.map((s) => ({ id: 's' + s.slug, group: g.sol, icon: s.icon, label: s.name[lang], hint: s.tagline[lang], run: go(`/solutions/${s.slug}`), haystack: `${s.name.so} ${s.name.en} ${s.tagline.en}` })),
      ...ARTICLES.map((a) => ({ id: 'a' + a.slug, group: g.help, icon: HelpCircle, label: a.title[lang], hint: `${a.mins} min`, run: go(`/help/${a.slug}`), haystack: `${a.title.so} ${a.title.en}` })),
      ...FAQS.map((f, i) => ({ id: 'f' + i, group: g.help, icon: HelpCircle, label: f.q[lang], hint: 'FAQ', run: go('/help#faq'), haystack: `${f.q.so} ${f.q.en}` })),
      { id: 'x-theme', group: g.act, icon: theme === 'dark' ? Sun : Moon, label: L('Beddel muuqaalka (iftiin / mugdi)', 'Toggle light / dark theme'), run: () => toggleTheme(), haystack: 'theme dark light mugdi iftiin' },
      { id: 'x-lang', group: g.act, icon: Languages, label: lang === 'so' ? 'Switch to English' : 'U beddel Af-Soomaali', run: () => setLang(lang === 'so' ? 'en' : 'so'), haystack: 'language luqad english somali' },
      { id: 'x-wa', group: g.act, icon: MessageCircle, label: L('Nagala hadal WhatsApp', 'Chat on WhatsApp'), hint: CONTACT.whatsapp, run: () => window.open(CONTACT.whatsappHref, '_blank'), haystack: 'whatsapp chat' },
      { id: 'x-call', group: g.act, icon: Phone, label: L('Na wac', 'Call us'), hint: CONTACT.phone, run: () => { window.location.href = CONTACT.phoneHref }, haystack: 'call phone wac' },
    ]
  }, [lang, theme, L, go, toggleTheme, setLang])

  const results = React.useMemo(() => {
    const s = q.trim().toLowerCase()
    if (!s) return all.filter((c) => c.id.startsWith('p') || c.id.startsWith('x')).slice(0, 14)
    const words = s.split(/\s+/)
    return all.filter((c) => { const h = (c.label + ' ' + c.haystack).toLowerCase(); return words.every((w) => h.includes(w)) }).slice(0, 30)
  }, [q, all])
  React.useEffect(() => setActive(0), [q])
  React.useEffect(() => { listRef.current?.querySelector(`[data-idx="${active}"]`)?.scrollIntoView({ block: 'nearest' }) }, [active])

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(results.length - 1, a + 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(0, a - 1)) }
    else if (e.key === 'Enter') { e.preventDefault(); results[active]?.run(); if (results[active]?.id.startsWith('x-')) setOpen(false) }
    else if (e.key === 'Escape') setOpen(false)
  }

  let lastGroup = ''
  return createPortal(
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="x-cmd-back" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
          <motion.div className="x-cmd" role="dialog" aria-modal aria-label="Search" initial={{ opacity: 0, y: -20, rotateX: 18, scale: 0.97 }} animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }} exit={{ opacity: 0, y: -10, scale: 0.98 }} transition={{ type: 'spring', stiffness: 320, damping: 28 }} style={{ transformPerspective: 1200 }}>
            <div className="flex items-center gap-3 border-b border-line px-5">
              <Search className="size-5 text-accent" />
              <input ref={inputRef} value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={onKey} placeholder={L('Raadi bog, astaan, warshad ama su\'aal…', 'Search pages, features, industries or questions…')} />
              <span className="x-kbd inline-grid">Esc</span>
            </div>
            <div ref={listRef} className="max-h-[56vh] overflow-y-auto p-2" data-lenis-prevent>
              {results.length === 0 && (
                <div className="grid place-items-center gap-2 px-6 py-12 text-center text-sm text-muted">
                  <Search className="size-8 opacity-40" />
                  {L(`Wax lama helin "${q}"`, `Nothing found for "${q}"`)}
                  <button onClick={go('/contact')} className="mt-2 inline-flex items-center gap-1 font-bold text-accent">{L('Na weydii si toos ah', 'Ask us directly')}<ArrowRight className="size-4" /></button>
                </div>
              )}
              {results.map((c, i) => {
                const head = c.group !== lastGroup ? (lastGroup = c.group) : null
                return (
                  <React.Fragment key={c.id}>
                    {head && <div className="x-cmd-group">{head}</div>}
                    <div data-idx={i} data-active={i === active} onMouseMove={() => setActive(i)} onClick={() => { c.run(); if (c.id.startsWith('x-')) setOpen(false) }} className="x-cmd-item">
                      <span className="x-ico-soft !size-9"><c.icon /></span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-fg">{c.label}</span>
                        {c.hint && <span className="block truncate text-xs text-muted">{c.hint}</span>}
                      </span>
                      {i === active && <CornerDownLeft className="size-4 text-muted" />}
                    </div>
                  </React.Fragment>
                )
              })}
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-2.5 text-[11px] text-muted">
              <span className="flex items-center gap-2"><span className="x-kbd inline-grid">↑</span><span className="x-kbd inline-grid">↓</span>{L('dhex mar', 'navigate')}<span className="x-kbd inline-grid">↵</span>{L('fur', 'open')}</span>
              <span className="x-mono">SomBill · Ctrl K</span>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body,
  )
}
