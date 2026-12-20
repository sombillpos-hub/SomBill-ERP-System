import * as React from 'react'
import { Link } from 'react-router'
import { motion, useScroll, useSpring } from 'framer-motion'
import { ArrowRight, Check, CheckCheck, FileText, Truck, ClipboardCheck, AlertTriangle, TrendingUp, Bell, ShieldAlert, Wallet } from 'lucide-react'
import { useL } from '@website/i18n'
import { useUI } from '@website/store/ui'
import { cn } from '@website/lib/utils'
import { MODULES, type ModuleKey } from '@website/data/site'
import { Reveal, AnimatedIcon, BrowserFrame, SectionHeading, StaggerContainer, StaggerItem } from '@website/components/web/motion'
import { ReportsFan } from '@website/components/web/visuals'
import { Tilt3D } from '@website/components/three'
import { getLenis } from '@website/components/layout/WebsiteLayout'
import { FinalCTA } from './Home'
import { IntegrationsStrip, ExploreMore } from '@website/components/web/extras'
import { Store, PlugZap, ShieldCheck, CalendarClock } from 'lucide-react'

function PurchasingVisual() {
  const L = useL()
  const steps = [
    { i: FileText, t: 'PO-2026-118', s: L('La ansixiyay', 'Approved'), c: 'text-info' },
    { i: Truck, t: L('Jidka · Berbera', 'In transit · Berbera'), s: 'ETA 3d', c: 'text-violet' },
    { i: ClipboardCheck, t: 'GRN-0412', s: L('480/480 la helay', '480/480 received'), c: 'text-success' },
    { i: Wallet, t: 'Landed cost', s: '+$1,240 · 6.2%', c: 'text-accent' },
  ]
  return (
    <div className="slab !rounded-[28px] p-6">
      <div className="relative space-y-3">
        <div className="timeline-line absolute bottom-6 left-[23px] top-6 w-0.5" />
        {steps.map((s, i) => (
          <motion.div key={s.t} initial={{ opacity: 0, x: 40 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.15 }} className="relative flex items-center gap-4 rounded-2xl border border-line bg-surface-3/60 p-3">
            <span className="cube size-10 !rounded-xl"><s.i className="size-4" /></span>
            <div className="mono text-sm font-bold">{s.t}</div>
            <div className={cn('ml-auto text-xs font-bold', s.c)}>{s.s}</div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

function WholesaleVisual() {
  const L = useL()
  return (
    <div className="relative grid h-[340px] place-items-center" style={{ perspective: 1000 }}>
      {[
        { t: L('Qiimo-sheeg', 'Quotation'), n: 'QT-0931', c: '#F5A524', x: -150, r: -10 },
        { t: 'Proforma', n: 'PF-0931', c: '#3D7BEA', x: 0, r: 0 },
        { t: L('Dalab', 'Order'), n: 'SO-2207', c: '#0F9D6B', x: 150, r: 10 },
      ].map((d, i) => (
        <motion.div key={d.n} initial={{ x: 0, rotateY: 0, opacity: 0 }} whileInView={{ x: d.x, rotateY: d.r * -2, rotateZ: d.r / 2, opacity: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.2, type: 'spring', stiffness: 70 }}
          className="paper-doc absolute w-44 rounded-2xl p-4 shadow-[0_30px_50px_-20px_rgba(0,0,0,.8)]" style={{ zIndex: i === 1 ? 2 : 1 }}>
          <div className="flex items-center justify-between"><span className="rounded-md px-2 py-0.5 text-[10px] font-black text-white" style={{ background: d.c }}>{d.t}</span><span className="mono text-[9px] text-[#8a706a]">{d.n}</span></div>
          <div className="mt-3 space-y-1.5 text-[10px]">
            {[['Air Max ×12 ctn', '$6,408'], ['Silk Abaya ×6', '$2,448'], ['Tote Bag ×4', '$1,104']].map(([a, b]) => <div key={a} className="mono flex justify-between gap-2"><span className="truncate">{a}</span><span>{b}</span></div>)}
          </div>
          <div className="mono mt-3 flex justify-between border-t border-dashed border-[#c9b5ae] pt-2 text-xs font-black"><span>TOTAL</span><span>$9,960</span></div>
        </motion.div>
      ))}
      <div className="absolute bottom-2 flex items-center gap-2 rounded-full bg-success/15 px-4 py-2 text-xs font-bold text-success"><CheckCheck className="size-4" />{L('U beddelay dalab 1-click', 'Converted to order in 1 click')}</div>
    </div>
  )
}

function HrVisual() {
  return (
    <div className="paper-doc mx-auto max-w-sm rounded-3xl p-6 shadow-[0_40px_60px_-20px_rgba(0,0,0,.8)]">
      <div className="flex items-center justify-between"><div className="font-display text-lg font-extrabold">Payslip · Dec 2026</div><span className="rounded-md bg-[#0F9D6B] px-2 py-0.5 text-[10px] font-bold text-white">PAID</span></div>
      <div className="mt-1 text-xs text-[#8a706a]">Ayaan Xasan · Cashier · Hodan HQ</div>
      <div className="mono mt-4 space-y-1.5 text-xs">
        {[['Basic salary', '$450.00'], ['Overtime 12h', '$54.00'], ['Sales bonus', '$40.00'], ['Advance (Nov)', '−$60.00']].map(([a, b]) => <div key={a} className="flex justify-between"><span>{a}</span><span className={b!.startsWith('−') ? 'text-[#D21F3C]' : ''}>{b}</span></div>)}
      </div>
      <div className="mono mt-3 flex justify-between border-t-2 border-dashed border-[#c9b5ae] pt-3 text-lg font-black"><span>NET</span><span className="text-[#BC0007]">$484.00</span></div>
      <div className="mt-3 text-[10px] text-[#8a706a]">→ EVC Plus 61 555 •••• · JE-2026-1204</div>
    </div>
  )
}

function WhatsAppVisual() {
  const L = useL()
  const msgs = [
    { me: true, t: L('Salaan Barwaaqo 👋 Rasiidkaaga INV-264820 waa kan: $5,543.00', 'Hi Barwaaqo 👋 Here is your receipt INV-264820: $5,543.00') },
    { me: true, t: '📄 INV-264820.pdf' },
    { me: false, t: L('Mahadsanid! Haraaga goorma?', 'Thanks! When is the balance due?') },
    { me: true, t: L('Haraaga $1,200 wuxuu dhacayaa 25 Dec. EVC 61 555 0100 ✅', 'The $1,200 balance is due 25 Dec. EVC 61 555 0100 ✅') },
  ]
  return (
    <div className="mx-auto max-w-sm overflow-hidden rounded-[32px] border-[6px] border-[#1d0d0b] bg-[#0b141a] shadow-[0_40px_60px_-20px_rgba(0,0,0,.8)]">
      <div className="flex items-center gap-3 bg-[#1f2c34] px-4 py-3 text-white"><div className="grid size-9 place-items-center rounded-full bg-brand-gradient text-xs font-black">SB</div><div><div className="text-sm font-bold">SomBill · Hodan Fashion</div><div className="text-[10px] text-[#8696a0]">online</div></div></div>
      <div className="space-y-2 p-4" style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,.04) 1px, transparent 1px)', backgroundSize: '14px 14px' }}>
        {msgs.map((m, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 14, scale: 0.9 }} whileInView={{ opacity: 1, y: 0, scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.3 + i * 0.35 }} className={cn('max-w-[82%] rounded-xl px-3 py-2 text-[12px] text-[#e9edef]', m.me ? 'ml-auto rounded-tr-none bg-[#005c4b]' : 'rounded-tl-none bg-[#202c33]')}>
            {m.t}{m.me && <span className="ml-2 text-[9px] text-[#53bdeb]">✓✓</span>}
          </motion.div>
        ))}
      </div>
    </div>
  )
}

function AlertsVisual() {
  const L = useL()
  const alerts = [
    { i: AlertTriangle, t: L('Stock yar: Air Max 270 · 42', 'Low stock: Air Max 270 · 42'), s: L('3 haray · Hodan HQ', '3 left · Hodan HQ'), c: 'c-warning' },
    { i: ShieldAlert, t: L('Ansixin: 18% jumlad discount', 'Approval: 18% wholesale discount'), s: 'Ismaaciil · $1,240', c: 'c-violet' },
    { i: TrendingUp, t: L('Iib weyn: $5,543', 'Big sale: $5,543'), s: 'Bakaara Market', c: 'c-success' },
    { i: Bell, t: L('Khasnad farqi: −$12', 'Drawer variance: −$12'), s: 'POS-HGS-01', c: 'c-danger' },
  ]
  return (
    <div className="relative mx-auto h-[330px] max-w-md">
      {alerts.map((a, i) => (
        <motion.div key={a.t} initial={{ opacity: 0, y: -40, rotateX: 40 }} whileInView={{ opacity: 1, y: i * 80, rotateX: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.18, type: 'spring', stiffness: 90 }}
          className="slab absolute inset-x-0 flex items-center gap-3 !rounded-2xl p-3.5" style={{ transformPerspective: 900 }}>
          <span className={cn('cube size-10 !rounded-xl', a.c)}><a.i className="size-4" /></span>
          <div className="min-w-0"><div className="truncate text-sm font-bold">{a.t}</div><div className="mono text-[11px] text-muted">{a.s}</div></div>
          <span className="mono ml-auto text-[10px] text-muted">{i + 1}m</span>
        </motion.div>
      ))}
    </div>
  )
}

function ModuleVisual({ k }: { k: ModuleKey }) {
  switch (k) {
    case 'pos': return <BrowserFrame src="/shots/pos-checkout.jpg" url="app.sombill.so/cashier/pos" alt="POS checkout" height={400} />
    case 'branch': return <BrowserFrame src="/shots/warehouse.jpg" url="app.sombill.so/inventory/warehouse" alt="Warehouse map" height={400} />
    case 'purchasing': return <PurchasingVisual />
    case 'wholesale': return <WholesaleVisual />
    case 'accounting': return <BrowserFrame src="/shots/pl.jpg" url="app.sombill.so/accountant/profit-loss" alt="Profit and loss" height={400} />
    case 'hr': return <HrVisual />
    case 'whatsapp': return <WhatsAppVisual />
    case 'notifications': return <AlertsVisual />
    case 'reports': return <div className="space-y-6"><ReportsFan /><BrowserFrame src="/shots/alerts.jpg" url="app.sombill.so/inventory/alerts" alt="Reorder alerts" height={240} /></div>
  }
}

export default function FeaturesPage() {
  const L = useL()
  const lang = useUI((s) => s.lang)
  const [active, setActive] = React.useState<ModuleKey>('pos')
  const { scrollYProgress } = useScroll()
  const prog = useSpring(scrollYProgress, { stiffness: 100, damping: 24 })

  React.useEffect(() => {
    const obs = new IntersectionObserver((entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id as ModuleKey)), { rootMargin: '-45% 0px -50% 0px' })
    MODULES.forEach((m) => { const el = document.getElementById(m.key); if (el) obs.observe(el) })
    return () => obs.disconnect()
  }, [])

  const go = (k: string) => { const el = document.getElementById(k); if (!el) return; const l = getLenis(); if (l) l.scrollTo(el, { offset: -110 }); else el.scrollIntoView({ behavior: 'smooth' }) }

  return (
    <>
      <section className="relative overflow-hidden px-5 pb-10 pt-36 text-center md:px-8 md:pt-44">
        <div className="spot-hero" />
        <Reveal className="eyebrow mx-auto"><i>⬢</i>{L('9 qaybood · hal xog', '9 modules · one source of truth')}</Reveal>
        <Reveal delay={0.1}><h1 className="mx-auto mt-6 max-w-5xl font-display text-5xl font-black leading-[.95] tracking-tight md:text-8xl"><span className="extrude">{L('Wax kasta oo ', 'Everything your ')}</span><span className="extrude-brand">{L('ganacsigaagu', 'business')}</span><span className="extrude">{L(' u baahan yahay.', ' needs.')}</span></h1></Reveal>
        <Reveal delay={0.2} className="mx-auto mt-6 max-w-2xl text-lg text-fg-2">{L('Laga bilaabo miiska iibka ilaa buugaagta xisaabta — qayb kasta waxay si toos ah ula hadashaa tan kale.', 'From the sales counter to the books — every module talks to every other one automatically.')}</Reveal>
        <StaggerContainer className="mx-auto mt-12 grid max-w-5xl grid-cols-3 gap-3 md:grid-cols-9">
          {MODULES.map((m) => (
            <StaggerItem key={m.key}>
              <button onClick={() => go(m.key)} className="group flex w-full cursor-pointer flex-col items-center gap-2 rounded-2xl p-2 transition hover:bg-surface-3">
                <span className={cn('cube size-12 transition group-hover:-translate-y-1', m.tone)}><m.icon className="size-5" /></span>
                <span className="line-clamp-2 text-[11px] font-bold leading-tight text-fg-2">{m.title[lang]}</span>
              </button>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </section>

      <section className="relative mx-auto grid max-w-[1320px] gap-10 px-5 py-16 md:px-8 lg:grid-cols-[230px_1fr]">
        <aside className="hidden lg:block">
          <div className="slab !sticky top-28 !rounded-[22px] p-3">
            <div className="mb-2 px-2 text-[10px] font-bold uppercase tracking-[.2em] text-muted">{L('Qaybaha', 'Modules')}</div>
            {MODULES.map((m) => (
              <button key={m.key} onClick={() => go(m.key)} className={cn('relative z-0 flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[13px] font-semibold transition-colors', active === m.key ? 'text-white' : 'text-muted hover:text-fg')}>
                {active === m.key && <motion.span layoutId="feat-pill" className="absolute inset-0 -z-10 rounded-xl bg-brand-gradient shadow-[inset_0_1px_0_rgba(255,255,255,.3),0_2px_0_#7f0005]" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
                <m.icon className="size-4 shrink-0" /><span className="truncate">{m.title[lang]}</span>
              </button>
            ))}
            <div className="mx-2 mt-3 h-1 overflow-hidden rounded-full bg-surface-3"><motion.div className="h-full origin-left bg-brand-gradient" style={{ scaleX: prog }} /></div>
          </div>
        </aside>

        <div className="space-y-28">
          {MODULES.map((m, idx) => (
            <article key={m.key} id={m.key} className="scroll-mt-28">
              <div className={cn('grid items-center gap-10 xl:grid-cols-2', idx % 2 === 1 && 'xl:[&>*:first-child]:order-2')}>
                <div>
                  <Reveal className="flex items-center gap-4">
                    <AnimatedIcon icon={m.icon} tone={m.tone} size={58} />
                    <div className="mono text-sm font-bold text-muted">0{idx + 1} / 0{MODULES.length}</div>
                  </Reveal>
                  <Reveal delay={0.05}><h2 className="mt-5 font-display text-4xl font-bold leading-[1.02] md:text-5xl">{m.title[lang]}</h2></Reveal>
                  <Reveal delay={0.1}><p className="mt-4 text-base leading-relaxed text-fg-2 md:text-lg">{m.long[lang]}</p></Reveal>
                  <StaggerContainer className="mt-6 grid gap-2.5 sm:grid-cols-2">
                    {m.points.map((p) => (
                      <StaggerItem key={p.en}><div className="flex items-center gap-2.5 rounded-xl border border-line bg-surface-3/50 px-3 py-2.5 text-sm font-semibold"><span className="grid size-5 shrink-0 place-items-center rounded-full bg-brand-gradient text-white"><Check className="size-3" strokeWidth={3} /></span>{p[lang]}</div></StaggerItem>
                    ))}
                  </StaggerContainer>
                  <Reveal delay={0.1} className="mt-6 flex items-center gap-4">
                    <div className="rounded-2xl border border-line bg-surface-3/60 px-4 py-3"><div className="mono text-2xl font-black text-gradient">{m.stat.v}</div><div className="text-[10px] font-bold uppercase tracking-wider text-muted">{m.stat.l[lang]}</div></div>
                    <Link to="/register" className="inline-flex items-center gap-2 text-sm font-bold text-accent">{L('Isku day bilaash', 'Try it free')}<ArrowRight className="size-4" /></Link>
                  </Reveal>
                </div>
                <Reveal delay={0.15}><Tilt3D max={5} glare={false}><ModuleVisual k={m.key} /></Tilt3D></Reveal>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1320px] px-5 py-16 md:px-8">
        <SectionHeading eyebrow={<><i>+</i>{L('Iyo weliba', 'And also')}</>} title={<>{L('Faahfaahinta yar ee ', 'The little things that ')}<span className="text-gradient">{L('farqiga sameeya.', 'make the difference.')}</span></>} />
        <StaggerContainer className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            [L('Af-Soomaali & English 1-click', 'Somali & English in 1 click'), '🌍'], [L('Dark / Light mode', 'Dark / Light mode'), '🌗'], ['Ctrl + K · ' + L('raadin degdeg ah', 'command palette'), '⌘'], [L('USD + Shilin Soomaali', 'USD + Somali Shilling'), '💱'],
            [L('Offline POS sync', 'Offline POS sync'), '📶'], [L('Daabacaad barcode & labels', 'Barcode & label printing'), '🏷️'], [L('Soo gelin Excel/CSV', 'Excel/CSV import'), '📥'], [L('Taleefan & tablet', 'Phone & tablet ready'), '📱'],
          ].map(([t, e]) => (
            <StaggerItem key={t}><div className="slab-flat flex items-center gap-3 p-4 text-sm font-bold"><span className="text-2xl">{e}</span>{t}</div></StaggerItem>
          ))}
        </StaggerContainer>
      </section>
      <IntegrationsStrip />
      <ExploreMore items={[
        { to: '/solutions', icon: Store, title: L('Xalal warshadeed', 'Solutions by industry'), desc: L('12 nooc oo ganacsi', '12 kinds of business') },
        { to: '/integrations', icon: PlugZap, title: L('Isku-xidhka', 'Integrations'), desc: 'EVC · Zaad · WhatsApp · API' },
        { to: '/security', icon: ShieldCheck, title: L('Amniga', 'Security'), desc: L('Shan lakab oo ilaalin ah', 'Five layers of protection') },
        { to: '/demo', icon: CalendarClock, title: L('Qabso demo', 'Book a demo'), desc: L('20 daqiiqo, bilaash', '20 minutes, free') },
      ]} />
      <FinalCTA />
    </>
  )
}
