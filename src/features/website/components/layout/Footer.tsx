import * as React from 'react'
import { Link } from 'react-router'
import { motion } from 'framer-motion'
import { ArrowUpRight, Clock, Mail, MapPin, MessageCircle, Phone, Send, ArrowUp, CalendarClock, Sparkles, Apple, Play, ShieldCheck, Activity } from 'lucide-react'
import { toast } from 'sonner'
import { useL, useT } from '@website/i18n'
import { CONTACT, MODULES, PLANS } from '@website/data/site'
import { CITIES, SOLUTIONS } from '@website/data/more'
import { RESOURCES } from '@website/data/nav'
import { useUI } from '@website/store/ui'
import { AnimatedNumber } from '@website/components/three'
import { SomaliaMap3D } from '@website/components/web/somalia'
import { getLenis } from './WebsiteLayout'
import { Logo, ThemeLangControls } from './Navbar'

function Portal() {
  const L = useL()
  const t = useT()
  return (
    <motion.div initial={{ opacity: 0, y: 60, rotateX: 14 }} whileInView={{ opacity: 1, y: 0, rotateX: 0 }} viewport={{ once: true, margin: '-80px' }} transition={{ type: 'spring', stiffness: 70, damping: 16 }} style={{ transformPerspective: 1400 }} className="x-foot-portal">
      <div className="grid-lines" /><div className="orb" /><div className="orb b" />
      <div className="grid items-end gap-10 lg:grid-cols-[1.3fr_1fr]">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-[.18em] backdrop-blur"><Sparkles className="size-3.5" />{L('14 maalmood bilaash', '14 days free')}</div>
          <h2 className="mt-5 font-display text-4xl font-black leading-[.95] tracking-tight md:text-6xl">{L('Berri subax, ganacsigaagu', 'Tomorrow morning, your business')}<br /><span className="text-white/70">{L('wuxuu ku shaqayn karaa SomBill.', 'can run on SomBill.')}</span></h2>
          <p className="mt-4 max-w-xl text-white/80">{L('Diiwaangelin 2 daqiiqo, tababar bilaash ah, iyo koox taageero oo Af-Soomaali ku hadasha — 7 maalmood toddobaadkii.', 'Two-minute sign-up, free onboarding, and a support team that speaks Somali — 7 days a week.')}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to="/register" className="inline-flex h-12 items-center gap-2 rounded-2xl bg-white px-6 text-sm font-black text-[#BC0007] shadow-[0_2px_0_#e9c9c0,0_4px_0_#d4a99c,0_16px_30px_-10px_rgba(0,0,0,.5)] transition hover:-translate-y-0.5"><Sparkles className="size-4" />{t('cta.trial14')}</Link>
            <Link to="/demo" className="inline-flex h-12 items-center gap-2 rounded-2xl border border-white/30 bg-white/10 px-5 text-sm font-bold backdrop-blur transition hover:bg-white/20"><CalendarClock className="size-4" />{t('cta.demo')}</Link>
            <a href={CONTACT.whatsappHref} target="_blank" rel="noreferrer" className="inline-flex h-12 items-center gap-2 rounded-2xl border border-white/30 bg-[#25D366]/90 px-5 text-sm font-bold transition hover:bg-[#25D366]"><MessageCircle className="size-4" />WhatsApp</a>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {[{ v: 312, s: '+', l: L('ganacsi', 'businesses') }, { v: 1.8, s: 'M+', l: L('rasiid', 'receipts'), d: 1 }, { v: 99.98, s: '%', l: 'uptime', d: 2 }].map((x) => (
            <div key={x.l} className="rounded-2xl border border-white/20 bg-black/15 p-4 backdrop-blur">
              <div className="x-mono text-2xl font-bold md:text-3xl"><AnimatedNumber value={x.v} format={(n) => n.toFixed(x.d ?? 0)} />{x.s}</div>
              <div className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-white/70">{x.l}</div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  )
}

function LiveMap() {
  const L = useL()
  const [city, setCity] = React.useState<string | null>('mgq')
  const c = CITIES.find((x) => x.key === city) ?? CITIES[0]!
  const total = CITIES.reduce((a, x) => a + x.shops, 0)
  return (
    <div className="x-panel grid overflow-hidden md:grid-cols-[1fr_1.1fr]">
      <div className="flex flex-col p-6 md:p-8">
        <span className="x-kicker">{L('Khariidad live', 'Live map')}</span>
        <h3 className="mt-3 font-display text-3xl font-black leading-tight">{L('Ka shaqeeya', 'Running across')} <span className="x-grad-text">{L('Soomaaliya oo dhan.', 'all of Somalia.')}</span></h3>
        <p className="mt-2 text-sm text-muted">{L('Taagan kasta waa magaalo; dhererkiisu waa tirada ganacsiyada isticmaala SomBill.', 'Each pillar is a city; its height is the number of businesses on SomBill.')}</p>
        <div className="mt-5 flex items-end gap-3">
          <div className="x-mono text-5xl font-bold"><AnimatedNumber value={total} /></div>
          <div className="pb-1.5 text-sm text-muted">{L(`ganacsi · ${CITIES.length} magaalo`, `businesses · ${CITIES.length} cities`)}</div>
        </div>
        <div className="mt-5 flex flex-wrap gap-1.5">
          {CITIES.map((x) => (
            <button key={x.key} onMouseEnter={() => setCity(x.key)} onClick={() => setCity(x.key)} className={x.key === city ? 'x-chip !border-transparent !bg-[#E94312] !text-white' : 'x-chip cursor-pointer hover:text-fg'}>
              {x.name}<span className="x-mono opacity-70">{x.shops}</span>
            </button>
          ))}
        </div>
        <div className="mt-auto pt-6 text-xs text-muted">
          <span className="live-dot mr-2 inline-block size-1.5 rounded-full bg-success text-success" />
          {c.name}: <b className="text-fg">{c.shops}</b> {L('ganacsi ayaa hadda online ah', 'businesses online now')}
        </div>
      </div>
      <div className="relative grid min-h-[440px] place-items-center overflow-hidden border-t border-line md:border-l md:border-t-0" style={{ background: 'radial-gradient(60% 60% at 50% 55%, rgba(233,67,18,.18), transparent 70%)' }}>
        <SomaliaMap3D scale={0.95} labels activeCity={city} onCity={setCity} />
      </div>
    </div>
  )
}

export function Footer() {
  const t = useT()
  const L = useL()
  const lang = useUI((s) => s.lang)
  const [email, setEmail] = React.useState('')
  const year = new Date().getFullYear()
  const wordRef = React.useRef<HTMLDivElement>(null)
  const onMove = (e: React.PointerEvent) => {
    const el = wordRef.current; if (!el) return
    const r = el.getBoundingClientRect()
    el.style.setProperty('--fx', `${e.clientX - r.left}px`); el.style.setProperty('--fy', `${e.clientY - r.top}px`)
  }
  const toTop = () => { const l = getLenis(); if (l) l.scrollTo(0); else window.scrollTo({ top: 0, behavior: 'smooth' }) }

  return (
    <footer className="x-foot" onPointerMove={onMove}>
      <div className="x-foot-horizon" />
      <div className="relative mx-auto max-w-[1320px] px-5 pt-24 md:px-8">
        <Portal />

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          <LiveMap />
          <div className="flex flex-col gap-6">
            {/* newsletter */}
            <div className="slab beam !rounded-[26px] p-6">
              <h3 className="font-display text-2xl font-bold">{L('Hel war-cusbooneysiinta SomBill', 'Get SomBill product updates')}</h3>
              <p className="mt-1 text-sm text-muted">{L('Astaamo cusub, talooyin ganacsi iyo dalacsiin — bishii hal mar.', 'New features, business tips and offers — once a month.')}</p>
              <form onSubmit={(e) => { e.preventDefault(); if (!/\S+@\S+\.\S+/.test(email)) return toast.error(L('Geli email sax ah', 'Enter a valid email')); toast.success(L('Waad ku biirtay! 🎉', 'You\'re subscribed! 🎉')); setEmail('') }} className="mt-4 flex gap-2">
                <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@business.so" className="x-input" aria-label="Email" />
                <button className="btn-3d inline-flex h-[46px] flex-none cursor-pointer items-center gap-2 rounded-2xl px-5 text-sm font-bold"><Send className="size-4" />{L('Ku biir', 'Subscribe')}</button>
              </form>
            </div>
            {/* apps */}
            <div className="slab !rounded-[26px] p-6">
              <div className="x-foot-h !mb-3">{L('App-ka milkiilaha', 'Owner app')}</div>
              <div className="grid grid-cols-2 gap-2">
                {[{ i: Apple, a: 'App Store', s: L('Dhawaan', 'Coming soon') }, { i: Play, a: 'Google Play', s: L('Dhawaan', 'Coming soon') }].map((x) => (
                  <button key={x.a} onClick={() => toast.info(L('App-ku wuxuu soo baxayaa dhawaan — ku biir war-cusbooneysiinta.', 'The app is launching soon — subscribe for updates.'))} className="flex cursor-pointer items-center gap-3 rounded-2xl border border-line bg-surface-3 px-3 py-2.5 text-left transition hover:border-line-strong">
                    <x.i className="size-6" /><span className="leading-tight"><span className="block text-[10px] text-muted">{x.s}</span><span className="block text-sm font-bold">{x.a}</span></span>
                  </button>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {['EVC Plus', 'Sahal', 'eDahab', 'Premier', 'Visa'].map((p) => <span key={p} className="mono rounded-lg border border-line bg-surface-3 px-2.5 py-1 text-[11px] font-semibold text-fg-2">{p}</span>)}
              </div>
              <div className="mt-4 flex items-center gap-2 text-xs text-muted"><ShieldCheck className="size-4 text-success" />{L('AES-256 · OTP · kayd saacad kasta', 'AES-256 · OTP · hourly backups')}</div>
            </div>
          </div>
        </div>

        {/* sitemap */}
        <div className="mt-16 grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1fr_1.3fr]">
          <div>
            <Logo />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-fg-2">{t('footer.tag')}</p>
            <a href={CONTACT.whatsappHref} target="_blank" rel="noreferrer" className="mt-6 inline-flex items-center gap-3 rounded-2xl border border-[#25D366]/30 bg-[#25D366]/10 px-4 py-3 text-sm font-bold text-[#25D366] transition hover:bg-[#25D366]/20">
              <MessageCircle className="size-5" />{t('cta.whatsapp')}<ArrowUpRight className="size-4" />
            </a>
            <div className="mt-6"><ThemeLangControls /></div>
          </div>

          <div>
            <h4 className="x-foot-h">{t('footer.modules')}</h4>
            <ul className="space-y-2.5">
              {MODULES.slice(0, 7).map((m) => <li key={m.key}><Link to={`/features#${m.key}`} className="x-foot-a">{m.title[lang]}</Link></li>)}
            </ul>
          </div>

          <div>
            <h4 className="x-foot-h">{L('Xalal', 'Solutions')}</h4>
            <ul className="space-y-2.5">
              {SOLUTIONS.slice(0, 6).map((s) => <li key={s.slug}><Link to={`/solutions/${s.slug}`} className="x-foot-a">{s.name[lang]}</Link></li>)}
              <li><Link to="/solutions" className="x-foot-a !text-accent">{L('Dhammaan →', 'All →')}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="x-foot-h">{t('nav.pricing')} & {t('footer.company')}</h4>
            <ul className="space-y-2.5">
              {PLANS.map((p) => <li key={p.key}><Link to="/pricing" className="x-foot-a">{p.name} <span className="mono text-muted">${p.price}{t('common.mo')}</span></Link></li>)}
              <li><Link to="/about" className="x-foot-a">{t('nav.about')}</Link></li>
              <li><Link to="/collection" className="x-foot-a">{L('Bakhaarka Online (demo)', 'Online Storefront (demo)')}</Link></li>
              <li><Link to="/register" className="x-foot-a">{t('cta.register')}</Link></li>
              <li><Link to="/login" className="x-foot-a">{t('nav.login')}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="x-foot-h">{L('Agab', 'Resources')}</h4>
            <ul className="space-y-2.5">
              {RESOURCES.flatMap((g) => g.items).filter((x) => x.to !== '/about').map((x) => <li key={x.to}><Link to={x.to} className="x-foot-a">{x.title[lang]}</Link></li>)}
              <li><Link to="/demo" className="x-foot-a">{L('Qabso Demo', 'Book a Demo')}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="x-foot-h">{t('footer.contact')}</h4>
            <ul className="space-y-3.5 text-sm">
              <li><a href={CONTACT.whatsappHref} target="_blank" rel="noreferrer" className="foot-row"><span className="foot-ico bg-[#25D366]/15 text-[#25D366]"><MessageCircle /></span>WhatsApp · <span className="mono">{CONTACT.whatsapp}</span></a></li>
              <li><a href={CONTACT.phoneHref} className="foot-row"><span className="foot-ico"><Phone /></span><span className="mono">{CONTACT.phone}</span></a></li>
              <li><a href={`mailto:${CONTACT.email}`} className="foot-row"><span className="foot-ico"><Mail /></span>{CONTACT.email}</a></li>
              <li className="foot-row"><span className="foot-ico"><MapPin /></span>{CONTACT.address[lang]}</li>
              <li className="foot-row"><span className="foot-ico"><Clock /></span>{CONTACT.hours[lang]}</li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-line pt-6 text-xs text-muted md:flex-row">
          <p>© {year} SomBill ERP · {t('footer.rights')} · <span className="text-fg-2">{L('Lagu sameeyay Soomaaliya 🇸🇴', 'Made in Somalia 🇸🇴')}</span></p>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <Link to="/privacy" className="hover:text-fg">{L('Qaanuunka Asturnaanta', 'Privacy Policy')}</Link>
            <Link to="/terms" className="hover:text-fg">{L('Shuruudaha', 'Terms')}</Link>
            <Link to="/status" className="inline-flex items-center gap-1.5 hover:text-fg"><span className="live-dot size-1.5 rounded-full bg-success text-success" />{L('Dhammaan nidaamyadu way shaqaynayaan', 'All systems operational')}<Activity className="size-3.5" /></Link>
          </div>
          <motion.button whileHover={{ y: -4 }} whileTap={{ scale: 0.92 }} onClick={toTop} className="btn-3d grid size-11 cursor-pointer place-items-center rounded-xl" aria-label="Back to top"><ArrowUp className="size-4" /></motion.button>
        </div>
      </div>

      {/* giant extruded wordmark with cursor glow */}
      <div ref={wordRef} className="relative mt-4 overflow-hidden" aria-hidden>
        <div className="x-foot-word">SomBill<div className="x-foot-word-glow">SomBill</div></div>
      </div>
    </footer>
  )
}
