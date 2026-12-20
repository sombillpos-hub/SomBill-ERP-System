import * as React from 'react'
import { Link } from 'react-router'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowRight, PlayCircle, Sparkles, Star, MessageCircle, Building2, Check, FileSpreadsheet, FileText, FileDown, AlertTriangle, Skull, Scale, LineChart,
  Barcode, Keyboard, PauseCircle, Smartphone, Printer, ShieldCheck, Zap, Globe2,
} from 'lucide-react'
import { useL, useT } from '@website/i18n'
import { useUI } from '@website/store/ui'
import { cn } from '@website/lib/utils'
import { INDUSTRIES, MODULES, ROLES, SECURITY, STATS, TESTIMONIALS, CONTACT, type RoleKey } from '@website/data/site'
import { Reveal, StaggerContainer, StaggerItem, Magnetic, SpotlightCard, AnimatedIcon, Marquee, SectionHeading, BrowserFrame } from '@website/components/web/motion'
import { HeroLive, PosShowcase, ReportsFan, Vault, IsoStack } from '@website/components/web/visuals'
import { BillingToggle, PricingCards, type Billing } from '@website/components/web/pricing'
import { AnimatedNumber, Tilt3D } from '@website/components/three'
import { Avatar } from '@website/components/ui/primitives'
import { SolutionsCarousel, BeforeAfter, IntegrationsStrip, RoiTeaser } from '@website/components/web/extras'

/* 1 ───────── Hero ───────── */
function Hero() {
  const t = useT()
  const L = useL()
  const ref = React.useRef<HTMLElement>(null)
  const words = L('Ganacsigaaga oo dhan,|hal nidaam|oo caqli badan.', 'Run your entire business|from one|brilliant system.').split('|')

  return (
    <section ref={ref} className="relative overflow-hidden pb-24 pt-32 md:pb-32 md:pt-40">
      <div className="spot-hero" />
      <svg className="pointer-events-none absolute left-1/2 top-[48%] w-[140%] max-w-none -translate-x-1/2 opacity-50" viewBox="0 0 1600 500" fill="none" aria-hidden>
        <path className="swoosh-path" d="M40 420 C 600 470, 1250 440, 1440 260 C 1560 140, 1400 60, 1180 40" stroke="url(#sw)" strokeWidth="26" strokeLinecap="round" />
        <defs><linearGradient id="sw" x1="0" x2="1"><stop offset="0" stopColor="#BC0007" stopOpacity="0" /><stop offset=".5" stopColor="#E94312" stopOpacity=".5" /><stop offset="1" stopColor="#FC8321" stopOpacity=".9" /></linearGradient></defs>
      </svg>

      <div className="relative mx-auto grid max-w-[1320px] items-center gap-16 px-5 md:px-8 lg:grid-cols-[1fr_1fr] lg:gap-12">
        <motion.div className="relative z-10">
          <motion.div initial={{ opacity: 0, y: 20, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: 0.1 }} className="eyebrow">
            <i>✦</i>{L('Cusub: 6 dashboard + Mobile Money POS', 'New: 6 role dashboards + Mobile Money POS')}<ArrowRight className="size-3.5 text-accent" />
          </motion.div>

          <h1 className="hero-title-split mt-7 font-display font-black">
            {words.map((w, i) => (
              <span key={i} className="block pb-[.04em]">
                <motion.span
                  className={cn('inline-block', i === 1 ? 'extrude-brand' : 'extrude')}
                  initial={{ y: '60%', rotateX: -80, opacity: 0 }}
                  animate={{ y: 0, rotateX: 0, opacity: 1 }}
                  transition={{ delay: 0.25 + i * 0.12, duration: 1, ease: [0.16, 1, 0.3, 1] }}
                  style={{ transformOrigin: 'bottom', transformPerspective: 800 }}
                >{w}</motion.span>
              </span>
            ))}
          </h1>

          <Reveal delay={0.6} className="mt-7 max-w-xl text-base leading-relaxed text-fg-2 md:text-lg">
            {L('SomBill ERP waa POS, stock laamo badan, xisaab double-entry, jumlad, HR iyo WhatsApp — oo loo dhisay ganacsiyada Soomaaliyeed, Af-Soomaali iyo Ingiriisi.',
              'SomBill ERP brings POS, multi-branch stock, double-entry accounting, wholesale, HR and WhatsApp together — built for Somali businesses, in Somali and English.')}
          </Reveal>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }} className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Magnetic>
              <Link to="/register" className="btn-3d group inline-flex h-14 items-center gap-3 whitespace-nowrap rounded-2xl px-5 text-sm font-bold sm:px-7 sm:text-base">
                <Sparkles className="size-5" />{t('cta.trial14')}<ArrowRight className="size-5 transition-transform group-hover:translate-x-1" />
              </Link>
            </Magnetic>
            <Magnetic>
              <Link to="/contact?type=demo" className="inline-flex h-14 items-center gap-3 whitespace-nowrap rounded-2xl border border-line-strong bg-surface-3/70 px-6 text-sm font-bold backdrop-blur hover:bg-surface-2 sm:text-base">
                <PlayCircle className="size-5 text-accent" />{t('cta.demo')}
              </Link>
            </Magnetic>
          </motion.div>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }} className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-muted">
            {[L('Kaadh looma baahna', 'No card required'), L('Diyaar 2 daqiiqo gudahood', 'Live in 2 minutes'), L('Af-Soomaali & English', 'Somali & English')].map((x) => (
              <span key={x} className="inline-flex items-center gap-1.5"><Check className="size-3.5 text-success" />{x}</span>
            ))}
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.15 }} className="mt-9 flex items-center gap-4 border-t border-line pt-6">
            <div className="flex -space-x-2.5">{['Hodan Abdi', 'Abdirahman Nuur', 'Ifrah Cali', 'Mahad Cabdi'].map((n, i) => <Avatar key={n} name={n} hue={[8, 24, 340, 200][i]} size={36} className="ring-2 ring-bg" />)}</div>
            <div className="text-sm"><div className="flex items-center gap-1 text-accent">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className="size-3.5 fill-current" />)}<span className="mono ml-1 font-bold text-fg">4.9</span></div><div className="text-muted">{L('312+ ganacsi ayaa ku kalsoon', 'Trusted by 312+ businesses')}</div></div>
          </motion.div>
        </motion.div>

        <div className="relative pb-14 lg:pb-0"><HeroLive /></div>
      </div>
    </section>
  )
}

/* 2 ───────── Industries marquee + stats ───────── */
function Industries() {
  const L = useL()
  const lang = useUI((s) => s.lang)
  const half = Math.ceil(INDUSTRIES.length / 2)
  const pill = (it: (typeof INDUSTRIES)[number]) => (
    <div key={it.label.en} className="slab-flat flex shrink-0 items-center gap-3 !rounded-2xl px-5 py-3.5">
      <span className="cube size-9 !rounded-xl"><it.icon className="size-4" /></span>
      <span className="whitespace-nowrap font-display text-lg font-semibold">{it.label[lang]}</span>
    </div>
  )
  return (
    <section className="relative py-16">
      <Reveal className="mb-8 text-center text-xs font-bold uppercase tracking-[.3em] text-muted">{L('Waxaa ku kalsoon ganacsiyo nooc kasta ah', 'Trusted by every kind of business')}</Reveal>
      <div className="space-y-4">
        <Marquee speed={46}>{INDUSTRIES.slice(0, half).concat(INDUSTRIES.slice(0, half)).map((it, i) => <React.Fragment key={i}>{pill(it)}</React.Fragment>)}</Marquee>
        <Marquee speed={52} reverse>{INDUSTRIES.slice(half).concat(INDUSTRIES.slice(half)).map((it, i) => <React.Fragment key={i}>{pill(it)}</React.Fragment>)}</Marquee>
      </div>
      <StaggerContainer className="mx-auto mt-16 grid max-w-[1200px] grid-cols-2 gap-4 px-5 md:grid-cols-4 md:px-8">
        {STATS.map((s) => (
          <StaggerItem key={s.l.en}>
            <div className="text-center">
              <div className="mono text-4xl font-black md:text-5xl">
                <AnimatedNumber value={s.v} format={(n) => (s.v % 1 ? n.toFixed(s.v > 10 ? 2 : 1) : Math.round(n).toLocaleString('en-US'))} /><span className="text-gradient">{s.suffix}</span>
              </div>
              <div className="mt-1 text-sm text-muted">{s.l[lang]}</div>
            </div>
          </StaggerItem>
        ))}
      </StaggerContainer>
    </section>
  )
}

/* 3 ───────── Modules bento ───────── */
function ModulesBento() {
  const L = useL()
  const lang = useUI((s) => s.lang)
  const pick = ['pos', 'branch', 'accounting', 'wholesale', 'hr', 'whatsapp'] as const
  const spans = ['md:col-span-4 md:row-span-2', 'md:col-span-2', 'md:col-span-2', 'md:col-span-2', 'md:col-span-2', 'md:col-span-2']
  const mods = pick.map((k) => MODULES.find((m) => m.key === k)!)
  return (
    <section className="relative mx-auto max-w-[1320px] px-5 py-24 md:px-8">
      <SectionHeading
        eyebrow={<><i>⬢</i>{L('Qaybaha ERP-ga', 'ERP modules')}</>}
        title={<>{L('Hal platform. ', 'One platform. ')}<span className="text-gradient">{L('Lix awood oo waaweyn.', 'Six superpowers.')}</span></>}
        sub={L('Ka bilow POS-ka, kor ugu kac laamo, xisaab iyo jumlad — dhammaan isku xidhan, xog keliya.', 'Start with the POS, grow into branches, accounting and wholesale — all connected, one source of truth.')}
      />
      <StaggerContainer className="bento-grid">
        {mods.map((m, i) => (
          <StaggerItem key={m.key} className={spans[i]}>
            <SpotlightCard className="h-full !rounded-[26px] p-6 md:p-7">
              <div className="flex h-full flex-col">
                <div className="flex items-start justify-between gap-3">
                  <AnimatedIcon icon={m.icon} tone={m.tone} size={i === 0 ? 60 : 50} />
                  <div className="text-right"><div className="mono text-2xl font-black text-gradient">{m.stat.v}</div><div className="text-[10px] font-bold uppercase tracking-wider text-muted">{m.stat.l[lang]}</div></div>
                </div>
                <h3 className={cn('mt-5 font-display font-bold', i === 0 ? 'text-3xl md:text-4xl' : 'text-xl')}>{m.title[lang]}</h3>
                <p className="mt-2 text-sm leading-relaxed text-fg-2">{i === 0 ? m.long[lang] : m.short[lang]}</p>
                {i === 0 && (
                  <div className="mt-6 flex flex-wrap gap-2">
                    {[['Cash', '#FC8321'], ['EVC Plus', '#22D39A'], ['Sahal', '#5B9BFF'], ['eDahab', '#FFB547'], ['Premier', '#A98BFF'], [L('Deyn', 'Credit'), '#FF4D6A']].map(([n, c], j) => (
                      <motion.span key={n} initial={{ opacity: 0, y: 14, rotateX: -60 }} whileInView={{ opacity: 1, y: 0, rotateX: 0 }} viewport={{ once: true }} transition={{ delay: 0.3 + j * 0.07 }}
                        className="mono rounded-xl border px-3 py-2 text-xs font-extrabold" style={{ color: c, borderColor: `${c}55`, background: `${c}14`, boxShadow: `0 3px 0 ${c}33` }}>{n}</motion.span>
                    ))}
                  </div>
                )}
                {i === 0 ? (
                  <div className="mt-6 grid flex-1 items-end gap-6 md:grid-cols-[1fr_1.1fr]">
                    <ul className="grid gap-2.5">
                      {m.points.map((p) => <li key={p.en} className="flex items-center gap-2.5 text-sm"><span className="grid size-5 place-items-center rounded-full bg-brand-gradient text-white"><Check className="size-3" strokeWidth={3} /></span>{p[lang]}</li>)}
                    </ul>
                    <div className="flex flex-wrap items-end justify-center gap-3 pb-2">
                      {['F2', 'F4', 'F8', 'F12'].map((k, j) => (
                        <motion.span key={k} className="key-3d" animate={{ y: [0, 4, 0] }} transition={{ delay: j * 0.35, duration: 0.4, repeat: Infinity, repeatDelay: 1.6 }}>{k}</motion.span>
                      ))}
                      <div className="w-full text-center text-[11px] text-muted">{L('F2 raadi · F4 hayso · F8 bixi · F12 xidh', 'F2 search · F4 hold · F8 pay · F12 lock')}</div>
                    </div>
                  </div>
                ) : (
                  <div className="mt-auto flex flex-wrap gap-1.5 pt-5">
                    {m.points.slice(0, 3).map((p) => <span key={p.en} className="rounded-lg border border-line bg-surface-3/70 px-2 py-1 text-[11px] font-semibold text-fg-2">{p[lang]}</span>)}
                  </div>
                )}
                <Link to={`/features#${m.key}`} className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-accent hover:gap-3 transition-all">{L('Faahfaahin', 'Explore')}<ArrowRight className="size-4" /></Link>
              </div>
            </SpotlightCard>
          </StaggerItem>
        ))}
      </StaggerContainer>
    </section>
  )
}

/* 4 ───────── Role dashboards tabs ───────── */
function RoleTabs() {
  const L = useL()
  const lang = useUI((s) => s.lang)
  const [active, setActive] = React.useState<RoleKey>('manager')
  const role = ROLES.find((r) => r.key === active)!
  return (
    <section className="relative overflow-hidden py-24">
      <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(50% 40% at 50% 40%, rgba(188,0,7,.12), transparent 70%)' }} />
      <div className="relative mx-auto max-w-[1320px] px-5 md:px-8">
        <SectionHeading
          eyebrow={<><i>6</i>{L('Dashboard door kasta', 'A dashboard for every role')}</>}
          title={<>{L('Qof kasta wuxuu helaa ', 'Everyone gets ')}<span className="text-gradient">{L('xarun u gaar ah.', 'their own cockpit.')}</span></>}
          sub={L('Lix dashboard oo kala duwan — mid walba wuxuu muujiyaa kaliya waxa qofkaas u baahan yahay, ogolaansho adag leh.', 'Six purpose-built dashboards — each shows exactly what that person needs, with strict permissions.')}
        />
        <Reveal className="mb-10 flex justify-center">
          <div className="no-scrollbar flex max-w-full gap-1 overflow-x-auto rounded-[20px] border border-line bg-surface-3/70 p-1.5 shadow-[inset_0_2px_6px_rgba(0,0,0,.2)] backdrop-blur" data-lenis-prevent>
            {ROLES.map((r) => (
              <button key={r.key} onClick={() => setActive(r.key)} className={cn('relative z-0 flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-2xl px-4 text-sm font-bold transition-colors', active === r.key ? 'text-white' : 'text-muted hover:text-fg')}>
                {active === r.key && <motion.span layoutId="role-pill" className="absolute inset-0 -z-10 rounded-2xl bg-brand-gradient shadow-[inset_0_1px_0_rgba(255,255,255,.3),0_2px_0_#7f0005,0_10px_20px_-8px_rgba(188,0,7,.8)]" transition={{ type: 'spring', stiffness: 380, damping: 30 }} />}
                <r.icon className="size-4" />{r.title[lang]}
              </button>
            ))}
          </div>
        </Reveal>
        <AnimatePresence mode="wait">
          <motion.div key={active} initial={{ opacity: 0, y: 30, rotateX: -10 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} exit={{ opacity: 0, y: -20, rotateX: 8 }} transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }} style={{ transformPerspective: 1400 }} className="grid items-center gap-10 lg:grid-cols-[.8fr_1.4fr]">
            <div>
              <div className="flex items-center gap-4">
                <AnimatedIcon icon={role.icon} size={60} />
                <div><div className="text-xs font-bold uppercase tracking-[.2em] text-accent">{role.who[lang]}</div><h3 className="font-display text-4xl font-bold">{role.title[lang]}</h3></div>
              </div>
              <p className="mt-5 text-lg leading-relaxed text-fg-2">{role.desc[lang]}</p>
              <div className="mt-6 grid grid-cols-2 gap-2.5">
                {role.caps.map((c) => <div key={c.en} className="slab-flat flex items-center gap-2 px-3 py-2.5 text-sm font-semibold"><Check className="size-4 shrink-0 text-success" />{c[lang]}</div>)}
              </div>
              <div className="mt-6 grid grid-cols-3 gap-3">
                {role.kpi.map((k) => <div key={k.l.en} className="rounded-2xl border border-line bg-surface-3/60 p-3"><div className="mono text-xl font-black">{k.v}</div><div className="text-[10px] font-bold uppercase tracking-wider text-muted">{k.l[lang]}</div></div>)}
              </div>
              <p className="mt-5 text-xs text-muted">↓ {L('Dul mar sawirka si aad u aragto bogga oo dhan', 'Hover the screenshot to scroll the full page')}</p>
            </div>
            <Tilt3D max={6}>
              <div className="relative">
                <div className="absolute -inset-6 -z-10 rounded-[40px] bg-[#E94312]/25 blur-3xl" />
                <BrowserFrame src={role.shot} url={`app.sombill.so/${role.key === 'super-admin' ? 'admin' : role.key}/dashboard`} alt={`${role.title.en} dashboard`} height={520} />
              </div>
            </Tilt3D>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  )
}

/* 5 ───────── POS & Mobile Money ───────── */
function PosHighlight() {
  const L = useL()
  const feats = [
    { i: Barcode, t: L('Barcode & QR scan', 'Barcode & QR scanning'), d: L('Scanner USB ama kamaradda taleefanka.', 'USB scanner or phone camera.') },
    { i: Keyboard, t: L('F2 / F4 / F8 shortcuts', 'F2 / F4 / F8 shortcuts'), d: L('Iib dhammaystiran adigoon mouse taaban.', 'Complete a sale without touching the mouse.') },
    { i: PauseCircle, t: L('Hold / Resume cart', 'Hold / Resume carts'), d: L('Hayso macmiil, adeeg kan xiga.', 'Park a customer, serve the next one.') },
    { i: Smartphone, t: L('Cash + Mobile Money', 'Cash + Mobile Money'), d: 'EVC Plus · Sahal · eDahab · Premier · split' },
    { i: Printer, t: L('Daabac ama WhatsApp', 'Print or WhatsApp'), d: L('Rasiid 80mm ama WhatsApp hal click.', '80mm thermal or WhatsApp in one click.') },
    { i: Zap, t: L('Offline-first', 'Offline-first'), d: L('Internet la\'aan sii iibi, sync dambe.', 'Keep selling offline, sync later.') },
  ]
  return (
    <section className="relative mx-auto max-w-[1320px] px-5 py-24 md:px-8">
      <div className="grid items-center gap-14 lg:grid-cols-2">
        <div>
          <SectionHeading center={false} className="!mb-8"
            eyebrow={<><i>⚡</i>POS & Mobile Money</>}
            title={<>{L('Safka dheer? ', 'Long queue? ')}<span className="text-gradient">{L('3 ilbiriqsi.', '3 seconds.')}</span></>}
            sub={L('POS-ka SomBill wuxuu u dhisan yahay xawaare: scan, bixi, rasiid — kadibna kan xiga.', 'The SomBill POS is built for speed: scan, pay, receipt — next customer.')}
          />
          <StaggerContainer className="grid gap-3 sm:grid-cols-2">
            {feats.map((f) => (
              <StaggerItem key={f.t}>
                <div className="slab-flat flex h-full gap-3 p-4 transition hover:border-accent/40">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent/12 text-accent"><f.i className="size-5" /></span>
                  <div><div className="text-sm font-bold">{f.t}</div><div className="mt-0.5 text-xs text-muted">{f.d}</div></div>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
        <Reveal><PosShowcase /></Reveal>
      </div>
    </section>
  )
}

/* 6 ───────── Reports & BI ───────── */
function ReportsBI() {
  const L = useL()
  const items = [
    { i: LineChart, t: L('Faa\'iido & Khasaare', 'Profit & Loss'), c: '' },
    { i: Scale, t: L('Balance Sheet', 'Balance Sheet'), c: 'c-info' },
    { i: AlertTriangle, t: L('Digniin stock yar', 'Low-stock alerts'), c: 'c-warning' },
    { i: Skull, t: L('Dead-stock', 'Dead-stock'), c: 'c-danger' },
  ]
  return (
    <section className="relative py-24">
      <div className="mx-auto max-w-[1320px] px-5 md:px-8">
        <SpotlightCard className="!rounded-[36px] p-8 md:p-14">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <div className="eyebrow mb-5"><i>📊</i>{L('Warbixinno & BI caqli leh', 'Smart reports & BI')}</div>
              <h2 className="font-display text-4xl font-bold leading-[1.02] md:text-6xl">{L('Go\'aan ku gaadh ', 'Decide with ')}<span className="text-gradient">{L('xog, ma aha qiyaas.', 'data, not guesses.')}</span></h2>
              <p className="mt-5 text-lg text-fg-2">{L('40+ warbixinood oo diyaar ah — hal click ku dhoofi PDF, Excel ama CSV, ama u dir email jadwal leh.', '40+ ready reports — export to PDF, Excel or CSV in one click, or schedule them by email.')}</p>
              <div className="mt-8 grid grid-cols-2 gap-3">
                {items.map((x) => (
                  <div key={x.t} className="flex items-center gap-3 rounded-2xl border border-line bg-surface-3/60 p-3"><span className={cn('cube size-10 !rounded-xl', x.c)}><x.i className="size-4" /></span><span className="text-sm font-bold">{x.t}</span></div>
                ))}
              </div>
              <div className="mt-6 flex flex-wrap gap-2">
                {[{ i: FileDown, l: 'PDF', c: '#F0435F' }, { i: FileSpreadsheet, l: 'Excel', c: '#22D39A' }, { i: FileText, l: 'CSV', c: '#5B9BFF' }].map((x) => (
                  <motion.span whileHover={{ y: -3 }} key={x.l} className="inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-bold" style={{ borderColor: `${x.c}55`, color: x.c, background: `${x.c}14` }}><x.i className="size-4" />{x.l}</motion.span>
                ))}
              </div>
            </div>
            <div className="space-y-6">
              <ReportsFan />
              <div className="rounded-3xl border border-line bg-surface-3/50 p-6">
                <div className="mb-4 flex items-center justify-between text-xs font-bold text-muted"><span>{L('Faa\'iidada laamaha', 'Branch profit')} · Q4</span><span className="mono text-success">+18.4%</span></div>
                <IsoStack labels={['HQ', 'BKR', 'HGS', 'GRW', 'KSM', 'WH']} />
              </div>
            </div>
          </div>
        </SpotlightCard>
      </div>
    </section>
  )
}

/* 7 ───────── Pricing preview ───────── */
function PricingPreview() {
  const L = useL()
  const [billing, setBilling] = React.useState<Billing>('monthly')
  return (
    <section className="relative mx-auto max-w-[1320px] px-5 py-24 md:px-8">
      <SectionHeading
        eyebrow={<><i>$</i>{L('Qiimo cad', 'Simple pricing')}</>}
        title={<>{L('Qiime u habboon ', 'Pricing that fits ')}<span className="text-gradient">{L('heer kasta.', 'every stage.')}</span></>}
        sub={L('14 maalmood bilaash. Kaadh looma baahna. Jooji goor kasta.', '14 days free. No card. Cancel anytime.')}
      />
      <Reveal className="mb-14"><BillingToggle value={billing} onChange={setBilling} /></Reveal>
      <PricingCards billing={billing} />
      <Reveal className="mt-10 text-center"><Link to="/pricing" className="inline-flex items-center gap-2 text-sm font-bold text-accent">{L('Isbarbardhig buuxa & su\'aalaha', 'Full comparison & FAQ')}<ArrowRight className="size-4" /></Link></Reveal>
    </section>
  )
}

/* 8 ───────── Security ───────── */
function Security() {
  const L = useL()
  const lang = useUI((s) => s.lang)
  return (
    <section className="relative mx-auto max-w-[1320px] px-5 py-24 md:px-8">
      <div className="grid items-center gap-14 lg:grid-cols-[1fr_1.1fr]">
        <Reveal><Vault /></Reveal>
        <div>
          <SectionHeading center={false} className="!mb-8"
            eyebrow={<><i><ShieldCheck className="size-3" /></i>{L('Amni heer shirkadeed', 'Enterprise-grade security')}</>}
            title={<>{L('Xogtaadu waa ', 'Your data is ')}<span className="text-gradient">{L('qasnad xidhan.', 'a sealed vault.')}</span></>}
            sub={L('Laga soo bilaabo go\'doominta shirkad kasta ilaa backup saacad kasta — amnigu waa aasaaska SomBill.', 'From per-tenant isolation to continuous backups — security is SomBill\'s foundation.')}
          />
          <StaggerContainer className="grid gap-3 sm:grid-cols-2">
            {SECURITY.map((s) => (
              <StaggerItem key={s.title.en}>
                <SpotlightCard className="h-full !rounded-[22px] p-5">
                  <div className="flex items-center gap-3"><span className="cube size-10 !rounded-xl c-success"><s.icon className="size-4" /></span><h3 className="font-display text-lg font-bold leading-tight">{s.title[lang]}</h3></div>
                  <p className="mt-3 text-sm text-fg-2">{s.desc[lang]}</p>
                  <code className="mono mt-3 inline-block rounded-lg bg-surface-3 px-2 py-1 text-[11px] text-accent">{s.code}</code>
                </SpotlightCard>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </div>
    </section>
  )
}

/* ✦ ───────── Testimonials (bonus) ───────── */
function Testimonials() {
  const L = useL()
  const lang = useUI((s) => s.lang)
  return (
    <section className="relative mx-auto max-w-[1320px] px-5 py-20 md:px-8">
      <SectionHeading eyebrow={<><i>★</i>{L('Macaamiisheenna', 'Our customers')}</>} title={<>{L('Ganacsato ', 'Business owners ')}<span className="text-gradient">{L('ku qanacsan.', 'who love it.')}</span></>} />
      <StaggerContainer className="grid gap-5 md:grid-cols-3">
        {TESTIMONIALS.map((tm) => (
          <StaggerItem key={tm.name}>
            <Tilt3D max={7}>
              <div className="slab h-full !rounded-[26px] p-7">
                <div className="flex gap-0.5 text-accent">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className="size-4 fill-current" />)}</div>
                <p className="mt-4 font-display text-xl leading-snug">“{tm.quote[lang]}”</p>
                <div className="mt-6 flex items-center gap-3"><Avatar name={tm.name} hue={tm.hue} size={44} /><div><div className="text-sm font-bold">{tm.name}</div><div className="text-xs text-muted">{tm.role[lang]}</div></div></div>
              </div>
            </Tilt3D>
          </StaggerItem>
        ))}
      </StaggerContainer>
    </section>
  )
}

/* 9 ───────── Final CTA ───────── */
export function FinalCTA() {
  const t = useT()
  const L = useL()
  return (
    <section className="relative mx-auto max-w-[1320px] px-5 py-24 md:px-8">
      <Reveal>
        <div className="relative overflow-hidden rounded-[40px] bg-brand-gradient p-10 text-white shadow-[0_1px_0_#8f0005,0_2px_0_#7f0005,0_3px_0_#6f0004,0_4px_0_#5f0004,0_6px_0_#4f0003,0_50px_80px_-30px_rgba(188,0,7,.8)] md:p-16">
          <div className="pointer-events-none absolute inset-0 opacity-25 dotgrid" />
          <svg className="pointer-events-none absolute -right-20 -top-10 h-[130%] opacity-30" viewBox="0 0 600 500" fill="none"><path d="M20 470 C 300 490, 520 420, 560 260 C 590 140, 480 50, 360 20" stroke="white" strokeWidth="34" strokeLinecap="round" /></svg>
          <div className="pointer-events-none absolute right-0 top-0 size-0 border-l-[120px] border-t-[120px] border-l-transparent border-t-[#FC8321]" />
          <div className="relative grid items-center gap-10 lg:grid-cols-[1.4fr_1fr]">
            <div>
              <h2 className="font-display text-4xl font-black leading-[1] md:text-6xl">{L('Diyaar ma u tahay inaad ganacsigaaga kor u qaaddo?', 'Ready to level up your business?')}</h2>
              <p className="mt-5 max-w-xl text-lg text-white/85">{L('Diiwaangeli ganacsigaaga maanta — shirkaddaada, laanta koowaad iyo akoonka maamulaha waxaa la abuurayaa 2 daqiiqo gudahood.', 'Register today — your organization, main branch and manager account are created in under two minutes.')}</p>
            </div>
            <div className="flex flex-col gap-3">
              <Magnetic className="w-full">
                <a href={CONTACT.whatsappHref} target="_blank" rel="noreferrer" className="wa-fab relative flex h-16 w-full items-center justify-center gap-3 rounded-2xl text-lg font-extrabold"><MessageCircle className="size-6" />{t('cta.whatsapp')}</a>
              </Magnetic>
              <Magnetic className="w-full">
                <Link to="/register" className="flex h-16 w-full items-center justify-center gap-3 rounded-2xl bg-white text-lg font-extrabold text-[#BC0007] shadow-[0_2px_0_#e7cfc7,0_4px_0_#d6c1b8,0_20px_30px_-10px_rgba(0,0,0,.4)]"><Building2 className="size-6" />{t('cta.register')}<ArrowRight className="size-5" /></Link>
              </Magnetic>
              <p className="flex items-center justify-center gap-2 text-sm text-white/80"><Globe2 className="size-4" />{L('Taageero Af-Soomaali ah 7 maalmood', 'Somali-speaking support 7 days a week')}</p>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  )
}

export default function HomePage() {
  return (
    <>
      <Hero />
      <Industries />
      <ModulesBento />
      <SolutionsCarousel />
      <RoleTabs />
      <PosHighlight />
      <BeforeAfter />
      <ReportsBI />
      <IntegrationsStrip />
      <PricingPreview />
      <RoiTeaser />
      <Security />
      <Testimonials />
      <FinalCTA />
    </>
  )
}
