/* Extra marketing sections added to existing pages (Home, Pricing, Features, About, Contact). */
import * as React from 'react'
import { Link } from 'react-router'
import { motion, useMotionValue, useTransform, animate } from 'framer-motion'
import { ArrowLeftRight, ArrowRight, ArrowUpRight, Calculator, Check, ChevronLeft, ChevronRight, PlugZap, TrendingUp } from 'lucide-react'
import { useL } from '@website/i18n'
import { useUI } from '@website/store/ui'
import { cn } from '@website/lib/utils'
import { SOLUTIONS, INTEGRATIONS } from '@website/data/more'
import { PLANS } from '@website/data/site'
import { Marquee, Reveal } from '@website/components/web/motion'
import { AnimatedNumber } from '@website/components/three'

const wrap = 'relative mx-auto max-w-[1320px] px-5 py-24 md:px-8'

/* ───────── Solutions 3D carousel ───────── */
export function SolutionsCarousel() {
  const L = useL()
  const lang = useUI((s) => s.lang)
  const ref = React.useRef<HTMLDivElement>(null)
  const [, force] = React.useReducer((x: number) => x + 1, 0)
  React.useEffect(() => {
    const el = ref.current; if (!el) return
    const on = () => force()
    el.addEventListener('scroll', on, { passive: true }); window.addEventListener('resize', on)
    return () => { el.removeEventListener('scroll', on); window.removeEventListener('resize', on) }
  }, [])
  const by = (d: number) => ref.current?.scrollBy({ left: d * 320, behavior: 'smooth' })
  const tilt = (i: number) => {
    const el = ref.current; if (!el) return 0
    const card = el.children[i] as HTMLElement | undefined; if (!card) return 0
    const c = card.offsetLeft + card.offsetWidth / 2 - el.scrollLeft - el.clientWidth / 2
    return Math.max(-1, Math.min(1, c / (el.clientWidth / 2)))
  }
  return (
    <section className="relative py-24">
      <div className="mx-auto mb-10 flex max-w-[1320px] flex-wrap items-end justify-between gap-6 px-5 md:px-8">
        <div>
          <div className="x-kicker">{L('Xalal warshadeed', 'Built for your industry')}</div>
          <h2 className="mt-4 font-display text-4xl font-black leading-none tracking-tight md:text-6xl">{L('12 ganacsi.', '12 industries.')} <span className="x-grad-text">{L('Hal maskax.', 'One brain.')}</span></h2>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => by(-1)} aria-label="Previous" className="x-btn-ghost !size-12 cursor-pointer !p-0"><ChevronLeft className="size-5" /></button>
          <button onClick={() => by(1)} aria-label="Next" className="x-btn-ghost !size-12 cursor-pointer !p-0"><ChevronRight className="size-5" /></button>
          <Link to="/solutions" className="btn-3d ml-2 inline-flex h-12 items-center gap-2 rounded-2xl px-5 text-sm font-bold">{L('Dhammaan', 'All')}<ArrowRight className="size-4" /></Link>
        </div>
      </div>
      <div ref={ref} className="no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto px-[max(20px,calc((100vw-1320px)/2+32px))] py-6" style={{ perspective: 1400 }} data-lenis-prevent-wheel>
        {SOLUTIONS.map((s, i) => {
          const t = tilt(i)
          return (
            <Link key={s.slug} to={`/solutions/${s.slug}`} className="x-panel group relative flex h-[340px] w-[290px] flex-none snap-center flex-col overflow-hidden p-6 transition-transform duration-300"
              style={{ transform: `rotateY(${t * -18}deg) translateZ(${-Math.abs(t) * 60}px)`, opacity: 1 - Math.abs(t) * 0.25 }}>
              <div className="absolute -right-16 -top-16 size-48 rounded-full opacity-40 blur-3xl transition group-hover:opacity-70" style={{ background: `hsl(${s.hue} 90% 50%)` }} />
              <div className="relative flex items-center justify-between"><span className="x-ico"><s.icon /></span><span className="x-mono text-xs text-muted">{String(i + 1).padStart(2, '0')}/12</span></div>
              <div className="relative mt-6 font-display text-2xl font-bold leading-tight">{s.name[lang]}</div>
              <p className="relative mt-2 text-sm text-muted">{s.tagline[lang]}</p>
              <div className="relative mt-auto flex items-end justify-between">
                <div><div className="x-mono text-3xl font-bold x-grad-text">{s.metric.v}</div><div className="text-[11px] text-muted">{s.metric.l[lang]}</div></div>
                <span className="grid size-10 place-items-center rounded-xl border border-line bg-surface-3 transition group-hover:bg-[#E94312] group-hover:text-white"><ArrowUpRight className="size-4" /></span>
              </div>
            </Link>
          )
        })}
      </div>
    </section>
  )
}

/* ───────── Before / After: paper ledger vs SomBill ───────── */
export function BeforeAfter() {
  const L = useL()
  const box = React.useRef<HTMLDivElement>(null)
  const x = useMotionValue(50)
  const clip = useTransform(x, (v) => `inset(0 0 0 ${v}%)`)
  const left = useTransform(x, (v) => `${v}%`)
  const drag = (clientX: number) => { const r = box.current!.getBoundingClientRect(); x.set(Math.max(4, Math.min(96, ((clientX - r.left) / r.width) * 100))) }
  const [dragging, setDragging] = React.useState(false)
  React.useEffect(() => { const c = animate(x, [50, 30, 70, 50], { duration: 2.4, delay: 0.8, ease: 'easeInOut' }); return () => c.stop() }, [x])
  const rows = [['Hodan — kabo 2', '$46', '✓'], ['Cali (deyn)', '$120', '?'], ['EVC — ???', '$35', '✗'], ['Abaya M', '$68', '✓'], ['Celin…', '-$22', '?'], ['Wadarta', '$24?', '✗']]
  return (
    <section className={wrap}>
      <div className="mb-10 grid items-end gap-6 md:grid-cols-[1fr_auto]">
        <div>
          <div className="x-kicker">{L('Kahor & kadib', 'Before & after')}</div>
          <h2 className="mt-4 font-display text-4xl font-black leading-none tracking-tight md:text-6xl">{L('Buug gacmeed', 'Paper ledger')} <span className="text-muted">→</span> <span className="x-grad-text">SomBill</span></h2>
        </div>
        <p className="max-w-sm text-sm text-muted">{L('Jiid xariiqda si aad u aragto farqiga — khalad, deyn lumay iyo EVC aan la raadin karin, oo dhammaantood la xalliyay.', 'Drag the line to see the difference — mistakes, lost credit and untraceable EVC, all fixed.')}</p>
      </div>
      <Reveal>
        <div ref={box} className="x-ba x-panel h-[440px]" onPointerDown={(e) => { setDragging(true); (e.target as HTMLElement).setPointerCapture?.(e.pointerId); drag(e.clientX) }} onPointerMove={(e) => dragging && drag(e.clientX)} onPointerUp={() => setDragging(false)}>
          {/* BEFORE */}
          <div className="x-paper absolute inset-0 p-8 md:p-12">
            <div className="flex items-center justify-between"><div className="text-2xl font-bold" style={{ fontFamily: 'Georgia, serif' }}>{L('Buugga Iibka — Dukaanka', 'Sales Book — The Shop')}</div><div className="rotate-6 rounded border-2 border-[#b4231a] px-2 py-0.5 text-sm font-bold text-[#b4231a]">{L('KHALAD', 'ERROR')}</div></div>
            <div className="mt-6 max-w-md space-y-[3px] text-lg">
              {rows.map((r, i) => <div key={i} className="flex justify-between gap-6" style={{ transform: `rotate(${(i % 2 ? -0.6 : 0.5)}deg)` }}><span>{r[0]}</span><span className={r[2] === '✗' ? 'text-[#b4231a] line-through' : ''}>{r[1]}</span></div>)}
            </div>
            <div className="absolute bottom-8 left-8 max-w-xs text-sm text-[#7a5a3a] md:bottom-12 md:left-12">✗ {L('3 saacadood maalin kasta · lacag la waayay · deyn la illoobay', '3 hours a day · missing cash · forgotten credit')}</div>
          </div>
          {/* AFTER */}
          <motion.div style={{ clipPath: clip }} className="absolute inset-0 bg-surface-2 p-8 md:p-12">
            <div className="absolute inset-0" style={{ background: 'radial-gradient(80% 80% at 100% 0%, rgba(233,67,18,.18), transparent 60%)' }} />
            <div className="relative ml-auto max-w-lg">
              <div className="flex items-center justify-between"><div className="font-display text-2xl font-bold">{L('Iibka Maanta', 'Today\'s Sales')}</div><span className="rounded-full bg-success/15 px-2.5 py-1 text-xs font-bold text-success">● Live</span></div>
              <div className="mt-5 grid grid-cols-3 gap-3">
                {[['$2,962', L('Iib', 'Sales'), '+12%'], ['148', L('Rasiid', 'Receipts'), '+9%'], ['$0.00', L('Farqi khasnad', 'Drawer gap'), '✓']].map(([v, l, d]) => (
                  <div key={l} className="rounded-2xl border border-line bg-surface-3 p-3"><div className="x-mono text-xl font-bold">{v}</div><div className="text-[11px] text-muted">{l}</div><div className="mt-1 text-[11px] font-bold text-success">{d}</div></div>
                ))}
              </div>
              <div className="mt-4 space-y-2">
                {[['INV-264820', 'EVC Plus', '$46.00'], ['INV-264821', L('Deyn · Cali', 'Credit · Cali'), '$120.00'], ['INV-264822', 'Sahal', '$68.00']].map((r) => (
                  <div key={r[0]} className="flex items-center justify-between rounded-xl border border-line bg-surface-3 px-3 py-2.5 text-sm"><span className="x-mono text-xs text-muted">{r[0]}</span><span>{r[1]}</span><span className="x-mono font-bold">{r[2]}</span><Check className="size-4 text-success" /></div>
                ))}
              </div>
              <div className="mt-4 flex items-center gap-2 text-sm text-success"><TrendingUp className="size-4" />{L('Xisaabtu si toos ah ayay isu dheelitirtay', 'Books balanced automatically')}</div>
            </div>
          </motion.div>
          <motion.div className="x-ba-handle" style={{ left }}><span><ArrowLeftRight className="size-5" /></span></motion.div>
          <div className="pointer-events-none absolute left-4 top-4 rounded-full bg-black/60 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">{L('Kahor', 'Before')}</div>
          <div className="pointer-events-none absolute right-4 top-4 rounded-full bg-brand-gradient px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">{L('Kadib', 'After')}</div>
        </div>
      </Reveal>
    </section>
  )
}

/* ───────── Integrations strip ───────── */
export function IntegrationsStrip({ className }: { className?: string }) {
  const L = useL()
  return (
    <section className={cn('relative py-16', className)}>
      <div className="mx-auto mb-8 flex max-w-[1320px] flex-wrap items-center justify-between gap-4 px-5 md:px-8">
        <div className="flex items-center gap-3"><span className="x-ico"><PlugZap /></span><div><div className="font-display text-2xl font-bold">{L(`${INTEGRATIONS.length}+ isku-xidh`, `${INTEGRATIONS.length}+ integrations`)}</div><div className="text-sm text-muted">{L('Mobile Money, bangiyo, WhatsApp, printers & API', 'Mobile Money, banks, WhatsApp, printers & API')}</div></div></div>
        <Link to="/integrations" className="inline-flex items-center gap-1.5 text-sm font-bold text-accent hover:underline">{L('Eeg dhammaan', 'See all')}<ArrowUpRight className="size-4" /></Link>
      </div>
      <Marquee speed={45}>
        {INTEGRATIONS.map((it) => (
          <Link key={it.key} to="/integrations" className="flex items-center gap-3 rounded-2xl border border-line bg-surface-2 px-4 py-3 shadow-[0_2px_0_var(--slab-edge-2)] transition hover:-translate-y-0.5">
            <span className="grid size-9 place-items-center rounded-xl" style={{ background: `${it.color}22`, color: it.color }}><it.icon className="size-5" /></span>
            <span className="whitespace-nowrap text-sm font-bold">{it.name}</span>
          </Link>
        ))}
      </Marquee>
    </section>
  )
}

/* ───────── ROI teaser ───────── */
export function RoiTeaser() {
  const L = useL()
  const [revenue, setRevenue] = React.useState(25000)
  const [branches, setBranches] = React.useState(2)
  const plan = branches >= 6 ? PLANS[2]! : branches >= 2 ? PLANS[1]! : PLANS[0]!
  const gain = revenue * 0.03 * 0.6 + 12 * 4.3 * 0.7 * 3 + branches * 45
  const net = Math.max(0, gain - plan.price)
  return (
    <section className={wrap}>
      <Reveal className="x-panel beam grid overflow-hidden md:grid-cols-[1.1fr_1fr]">
        <div className="space-y-6 p-7 md:p-10">
          <div className="flex items-center gap-3"><span className="x-ico"><Calculator /></span><div className="x-kicker">{L('Xisaabiyaha faa\'iidada', 'ROI calculator')}</div></div>
          <h3 className="font-display text-3xl font-black leading-tight md:text-4xl">{L('SomBill wuxuu iska bixiyaa', 'SomBill pays for itself')} <span className="x-grad-text">{L('bisha ugu horreysa.', 'in the first month.')}</span></h3>
          <label className="block"><span className="flex justify-between text-sm"><span className="text-fg-2">{L('Iibka bishii', 'Monthly revenue')}</span><b className="x-mono">${revenue.toLocaleString()}</b></span><input type="range" min={2000} max={200000} step={1000} value={revenue} onChange={(e) => setRevenue(+e.target.value)} className="x-range mt-2" /></label>
          <label className="block"><span className="flex justify-between text-sm"><span className="text-fg-2">{L('Laamaha', 'Branches')}</span><b className="x-mono">{branches}</b></span><input type="range" min={1} max={20} value={branches} onChange={(e) => setBranches(+e.target.value)} className="x-range mt-2" /></label>
        </div>
        <div className="flex flex-col justify-between gap-6 border-t border-line p-7 md:border-l md:border-t-0 md:p-10" style={{ background: 'radial-gradient(100% 100% at 100% 0%, rgba(252,131,33,.2), transparent 60%)' }}>
          <div>
            <div className="x-foot-h">{L('Faa\'iido saafi ah bishii', 'Net gain per month')}</div>
            <div className="x-mono text-6xl font-bold"><span className="x-grad-text">$<AnimatedNumber value={net} duration={0.5} /></span></div>
            <div className="mt-2 text-sm text-muted">{L(`Qorshaha lagu taliyay: ${plan.name} ($${plan.price}/bil)`, `Recommended plan: ${plan.name} ($${plan.price}/mo)`)}</div>
          </div>
          <Link to="/roi" className="btn-3d inline-flex h-12 w-fit items-center gap-2 rounded-2xl px-6 text-sm font-bold">{L('Xisaab faahfaahsan', 'Full calculator')}<ArrowRight className="size-4" /></Link>
        </div>
      </Reveal>
    </section>
  )
}

/* ───────── "Explore more" link cards (About / Contact / Features) ───────── */
export function ExploreMore({ items }: { items: { to: string; title: string; desc: string; icon: React.ElementType }[] }) {
  return (
    <section className="relative mx-auto max-w-[1320px] px-5 py-16 md:px-8">
      <div className={cn('grid gap-4', items.length === 4 ? 'sm:grid-cols-2 lg:grid-cols-4' : 'md:grid-cols-3')}>
        {items.map((x, i) => (
          <Reveal key={x.to} delay={i * 0.06}>
            <Link to={x.to} className="x-panel x-panel-hover group flex h-full items-start gap-4 p-6">
              <span className="x-ico"><x.icon /></span>
              <span className="min-w-0 flex-1"><span className="block font-display text-lg font-bold">{x.title}</span><span className="mt-1 block text-sm text-muted">{x.desc}</span></span>
              <ArrowUpRight className="size-5 text-muted transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  )
}
