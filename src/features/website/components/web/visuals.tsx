/* Hand-built 3D product visuals used across the marketing site (no images needed). */
import * as React from 'react'
import { motion, useMotionValue, useSpring, useTransform, AnimatePresence } from 'framer-motion'
import { BarChart3, Bell, Boxes, CheckCircle2, CreditCard, LayoutDashboard, Package, QrCode, Receipt, ShoppingCart, Smartphone, TrendingUp, Users, Wallet, Building2, Calculator, ScanLine } from 'lucide-react'
import { useL } from '@website/i18n'
import { cn } from '@website/lib/utils'
import logo from '@website/assets/sombill-logo.jpeg'

/* ───────── Mini dashboard (left of hero stage) ───────── */
function MiniDashboard({ sales = 2805, bump = 0 }: { sales?: number; bump?: number }) {
  const L = useL()
  const bars = [38, 52, 44, 68, 59, 77, 64, 88, 72, 95, 81, Math.min(100, 70 + bump * 6)]
  const nav = [LayoutDashboard, ShoppingCart, Package, Building2, Calculator, Users, BarChart3]
  return (
    <div className="slab !rounded-[26px] overflow-hidden p-0" style={{ transformStyle: 'preserve-3d' }}>
      <div className="flex">
        <div className="hidden w-14 flex-col items-center gap-3 border-r border-line bg-surface-3/60 py-4 sm:flex">
          <img src={logo} alt="" className="size-8 rounded-[10px]" />
          {nav.map((I, i) => (
            <div key={i} className={cn('grid size-8 place-items-center rounded-[10px]', i === 0 ? 'bg-brand-gradient text-white shadow-[0_2px_0_#7f0005]' : 'text-muted')}><I className="size-4" /></div>
          ))}
        </div>
        <div className="min-w-0 flex-1 p-4">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <div className="text-[9px] font-bold uppercase tracking-[.2em] text-muted">/manager</div>
              <div className="font-display text-sm font-bold">{L('Subax wanaagsan, Hodan 👋', 'Good morning, Hodan 👋')}</div>
            </div>
            <div className="flex items-center gap-1.5 rounded-full bg-success/12 px-2 py-0.5 text-[9px] font-bold text-success"><span className="live-dot size-1.5 rounded-full bg-success" />REALTIME</div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[
              { l: L('Iibka maanta', 'Sales today'), v: `$${sales.toLocaleString('en-US')}`, c: 'text-fg', d: '+12.4%' },
              { l: L('Faa\'iido', 'Margin'), v: '36.2%', c: 'text-success', d: '+3.1%' },
              { l: 'EVC Plus', v: '$1,412', c: 'text-accent', d: '48%' },
            ].map((k) => (
              <div key={k.l} className="rounded-xl border border-line bg-surface-3/70 p-2.5">
                <div className="truncate text-[8px] font-bold uppercase tracking-wider text-muted">{k.l}</div>
                <div className={cn('mono mt-1 text-[15px] font-extrabold', k.c)}>{k.v}</div>
                <div className="mono text-[8px] text-success">↗ {k.d}</div>
              </div>
            ))}
          </div>
          <div className="mt-3 rounded-xl border border-line bg-surface-3/50 p-3">
            <div className="mb-2 flex items-center justify-between text-[9px] font-bold text-muted"><span>{L('Dakhliga 2026', 'Revenue 2026')}</span><span className="mono text-accent">$1.5M</span></div>
            <div className="flex h-24 items-end gap-1.5">
              {bars.map((h, i) => (
                <motion.div key={i} initial={{ height: 0 }} animate={{ height: `${h}%` }} transition={{ delay: 0.6 + i * 0.05, type: 'spring', stiffness: 90, damping: 14 }}
                  className="relative flex-1 rounded-t-[4px]" style={{ background: i === 11 ? 'var(--sb-gradient)' : 'linear-gradient(180deg, rgba(252,131,33,.55), rgba(188,0,7,.25))', boxShadow: i === 11 ? '0 0 16px rgba(252,131,33,.6)' : undefined }} />
              ))}
            </div>
          </div>
          <div className="mt-3 space-y-1.5">
            {[
              ['INV-264820', 'Barwaaqo Shoes', '$5,543', 'bg-warning'],
              ['INV-264819', 'Walk-in', '$342', 'bg-success'],
              ['INV-264818', 'Hargeisa Center', '$195', 'bg-info'],
            ].map(([a, b, c, d]) => (
              <div key={a} className="flex items-center gap-2 rounded-lg bg-surface-3/40 px-2.5 py-1.5 text-[10px]">
                <span className={cn('size-1.5 rounded-full', d)} /><span className="mono font-bold">{a}</span><span className="truncate text-muted">{b}</span><span className="mono ml-auto font-bold">{c}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ───────── POS terminal device ───────── */
export function PosDevice({ className, compact }: { className?: string; compact?: boolean }) {
  const L = useL()
  const items = [
    { n: 'Air Max 270 · 42', p: 89, e: '👟' },
    { n: 'Silk Abaya · M', p: 68, e: '🧕' },
    { n: 'Chrono Watch', p: 129, e: '⌚' },
  ]
  return (
    <div className={cn('relative', className)} style={{ transformStyle: 'preserve-3d' }}>
      <div className="rounded-[26px] border border-line-strong bg-gradient-to-b from-[#2a1512] to-[#120807] p-2.5 shadow-[0_1px_0_#3a1a16,0_2px_0_#2a100d,0_3px_0_#1f0b09,0_4px_0_#150706,0_5px_0_#0d0403,0_40px_60px_-20px_rgba(0,0,0,.85)]">
        <div className="overflow-hidden rounded-[18px] bg-[#0c0605] text-[#fff4ef]">
          <div className="flex items-center justify-between bg-brand-gradient px-3 py-2">
            <div className="flex items-center gap-1.5 text-[10px] font-extrabold"><ShoppingCart className="size-3.5" />POS-HQ-02</div>
            <div className="mono text-[9px] font-bold opacity-90">F2 · F4 · F8</div>
          </div>
          <div className="space-y-1.5 p-3">
            {items.slice(0, compact ? 2 : 3).map((it, i) => (
              <motion.div key={it.n} initial={{ x: 30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 1 + i * 0.25 }} className="flex items-center gap-2 rounded-lg bg-white/[.04] px-2 py-1.5 text-[10px]">
                <span className="text-sm">{it.e}</span><span className="truncate font-semibold">{it.n}</span><span className="mono ml-auto font-bold text-[#FC8321]">${it.p}</span>
              </motion.div>
            ))}
            <div className="mt-2 flex items-end justify-between border-t border-dashed border-white/15 pt-2">
              <span className="text-[9px] font-bold uppercase tracking-wider text-white/50">{L('Wadarta', 'Total')}</span>
              <span className="mono text-xl font-black">${compact ? '157' : '286'}.00</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5 pt-1">
              {['Cash', 'EVC', 'Sahal'].map((m, i) => (
                <div key={m} className={cn('rounded-md py-1.5 text-center text-[9px] font-extrabold', i === 1 ? 'bg-[#22D39A] text-[#062b1e]' : 'bg-white/[.07] text-white/70')}>{m}</div>
              ))}
            </div>
          </div>
        </div>
      </div>
      {/* stand */}
      <div className="mx-auto h-5 w-16 rounded-b-xl bg-gradient-to-b from-[#1d0d0b] to-[#0a0403]" />
      <div className="mx-auto h-2.5 w-32 rounded-full bg-gradient-to-b from-[#2a1512] to-[#0a0403] shadow-[0_14px_20px_-6px_rgba(0,0,0,.8)]" />
    </div>
  )
}

/* ───────── Receipt paper ───────── */
export function ReceiptPaper({ className, animate = true }: { className?: string; animate?: boolean }) {
  return (
    <div className={cn('receipt-paper w-44 rounded-t-md px-3 pb-5 pt-3 text-[9px] shadow-2xl', animate && 'receipt-print', className)}>
      <div className="text-center font-display text-sm font-extrabold">Som<span className="text-[#F36A19]">Bill</span></div>
      <div className="text-center text-[8px] text-[#8a706a]">Hodan HQ · Muqdisho</div>
      <div className="my-1.5 border-t border-dashed border-[#c9b5ae]" />
      {[['Air Max 270', '89.00'], ['Silk Abaya', '68.00']].map(([a, b]) => <div key={a} className="mono flex justify-between"><span>{a}</span><span>{b}</span></div>)}
      <div className="my-1.5 border-t border-dashed border-[#c9b5ae]" />
      <div className="mono flex justify-between font-extrabold"><span>TOTAL</span><span>$157.00</span></div>
      <div className="mono flex justify-between text-[#0f9d6b]"><span>EVC Plus</span><span>157.00</span></div>
      <div className="mt-2 flex justify-center gap-[1.5px]">
        {Array.from({ length: 34 }).map((_, i) => <span key={i} className="h-5 bg-[#1c0f0c]" style={{ width: (i * 7) % 3 === 0 ? 2 : 1 }} />)}
      </div>
      <div className="mono mt-1 text-center text-[7px] text-[#8a706a]">INV-264821 · {new Date().toLocaleDateString('en-GB')}</div>
    </div>
  )
}

/* ───────── Floating notification chip ───────── */
export function Chip({ icon: Icon, title, sub, tone = 'accent', className }: { icon: React.ElementType; title: string; sub: string; tone?: 'accent' | 'success' | 'danger' | 'info'; className?: string }) {
  const c = { accent: 'bg-accent/15 text-accent', success: 'bg-success/15 text-success', danger: 'bg-danger/15 text-danger', info: 'bg-info/15 text-info' }[tone]
  return (
    <div className={cn('flex items-center gap-2.5 rounded-2xl border border-line-strong bg-surface-2/90 py-2 pl-2 pr-4 shadow-[0_20px_40px_-14px_rgba(0,0,0,.6)] backdrop-blur-xl', className)}>
      <span className={cn('grid size-8 place-items-center rounded-xl', c)}><Icon className="size-4" /></span>
      <div className="leading-tight"><div className="text-[11px] font-bold">{title}</div><div className="mono text-[10px] text-muted">{sub}</div></div>
    </div>
  )
}

/* ───────── Hero 3D stage ───────── */
export function HeroStage() {
  const L = useL()
  const ref = React.useRef<HTMLDivElement>(null)
  const mx = useMotionValue(0.5)
  const my = useMotionValue(0.5)
  const sx = useSpring(mx, { stiffness: 70, damping: 18 })
  const sy = useSpring(my, { stiffness: 70, damping: 18 })
  const rotY = useTransform(sx, [0, 1], [-16, 6])
  const rotX = useTransform(sy, [0, 1], [16, 4])

  React.useEffect(() => {
    const on = (e: PointerEvent) => { mx.set(e.clientX / window.innerWidth); my.set(e.clientY / window.innerHeight) }
    window.addEventListener('pointermove', on)
    return () => window.removeEventListener('pointermove', on)
  }, [mx, my])

  return (
    <div ref={ref} className="stage relative mx-auto w-full max-w-[1100px]">
      <motion.div
        initial={{ opacity: 0, y: 120, rotateX: 50 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ duration: 1.4, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
        style={{ transformStyle: 'preserve-3d' }}
      >
        <motion.div style={{ rotateX: rotX, rotateY: rotY, transformStyle: 'preserve-3d' }} className="relative">
          {/* glow plate */}
          <div className="absolute inset-x-[8%] -bottom-10 h-24 rounded-[50%] bg-[#E94312]/40 blur-3xl" style={{ transform: 'translateZ(-80px)' }} />
          <div className="relative grid grid-cols-12 items-end gap-4" style={{ transformStyle: 'preserve-3d' }}>
            <div className="col-span-12 md:col-span-9" style={{ transform: 'translateZ(0px)' }}>
              <MiniDashboard />
            </div>
            <div className="float-b absolute -right-2 bottom-[-30px] w-[42%] sm:w-[34%] md:right-[-10px] md:w-[30%]" style={{ transform: 'translateZ(140px)' }}>
              <PosDevice />
              <div className="absolute -left-16 top-[42%] hidden md:block" style={{ transform: 'translateZ(40px)' }}><ReceiptPaper /></div>
            </div>
            <div className="float-a absolute -left-8 top-[40%] hidden md:block" style={{ transform: 'translateZ(110px)' }}>
              <Chip icon={Smartphone} tone="success" title={L('EVC Plus waa la helay', 'EVC Plus received')} sub="+$157.00 · INV-264821" />
            </div>
            <div className="float-c absolute -left-12 bottom-[6%] hidden lg:block" style={{ transform: 'translateZ(170px)' }}>
              <Chip icon={Bell} tone="danger" title={L('Stock yar: Air Max 42', 'Low stock: Air Max 42')} sub={L('3 haray · dib u dalbo', '3 left · reorder')} />
            </div>
            <div className="float-b absolute right-[24%] -top-8 hidden md:block" style={{ transform: 'translateZ(90px)' }}>
              <Chip icon={TrendingUp} tone="accent" title={L('Hadafka maanta 93%', 'Today\'s target 93%')} sub="$2,805 / $3,000" />
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  )
}

/* ───────── POS highlight: scanner + device + receipt + payment methods ───────── */
export function PosShowcase() {
  const L = useL()
  const [step, setStep] = React.useState(0)
  React.useEffect(() => { const id = setInterval(() => setStep((s) => (s + 1) % 4), 2200); return () => clearInterval(id) }, [])
  const steps = [
    { icon: ScanLine, t: L('Scan barcode', 'Scan barcode') },
    { icon: ShoppingCart, t: L('Cart-ka ku dar', 'Add to cart') },
    { icon: Smartphone, t: L('Ku bixi EVC Plus', 'Pay with EVC Plus') },
    { icon: Receipt, t: L('Rasiid → WhatsApp', 'Receipt → WhatsApp') },
  ]
  return (
    <div className="relative grid h-full place-items-center" style={{ perspective: 1400 }}>
      <div className="relative w-full max-w-[520px]" style={{ transformStyle: 'preserve-3d', transform: 'rotateX(14deg) rotateY(-14deg)' }}>
        <div className="slab !rounded-[30px] p-5">
          <div className="mb-4 flex items-center gap-2">
            {steps.map((s, i) => (
              <div key={i} className={cn('flex flex-1 items-center gap-2 rounded-xl border px-2 py-2 text-[10px] font-bold transition-all duration-500', i === step ? 'border-accent/60 bg-accent/12 text-fg shadow-[0_0_24px_-6px_rgba(252,131,33,.7)]' : i < step ? 'border-success/30 text-success' : 'border-line text-muted')}>
                {i < step ? <CheckCircle2 className="size-3.5 shrink-0" /> : <s.icon className="size-3.5 shrink-0" />}<span className="hidden truncate sm:inline">{s.t}</span>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-5 gap-4">
            <div className="col-span-2">
              <div className="relative aspect-[3/4] overflow-hidden rounded-2xl border border-line bg-surface-3">
                <div className="absolute inset-4 grid place-items-center rounded-xl border-2 border-dashed border-accent/40">
                  <div className="flex gap-[2px]">{Array.from({ length: 22 }).map((_, i) => <span key={i} className="h-14 bg-fg" style={{ width: i % 3 === 0 ? 3 : 1.5 }} />)}</div>
                </div>
                <div className="scan-line absolute inset-x-3 h-0.5 bg-[#FF2A2A] shadow-[0_0_14px_3px_rgba(255,42,42,.7)]" />
                <div className="absolute bottom-2 left-2 right-2 rounded-lg bg-bg/70 px-2 py-1 text-center text-[9px] font-bold backdrop-blur"><QrCode className="mr-1 inline size-3" />6 291 041 500 213</div>
              </div>
            </div>
            <div className="col-span-3 space-y-2">
              <AnimatePresence mode="popLayout">
                {[{ n: 'Air Max 270 · 42', p: '$89.00', e: '👟' }, { n: 'Silk Abaya · M', p: '$68.00', e: '🧕' }].slice(0, step >= 1 ? 2 : 1).map((it) => (
                  <motion.div layout key={it.n} initial={{ opacity: 0, x: 30, rotateY: -30 }} animate={{ opacity: 1, x: 0, rotateY: 0 }} className="flex items-center gap-2 rounded-xl border border-line bg-surface-3 p-2.5 text-xs">
                    <span className="text-lg">{it.e}</span><span className="truncate font-semibold">{it.n}</span><span className="mono ml-auto font-bold text-accent">{it.p}</span>
                  </motion.div>
                ))}
              </AnimatePresence>
              <div className="rounded-xl border border-line bg-surface-3 p-3">
                <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-muted"><span>{L('Wadarta', 'Total')}</span><span className="mono text-fg">{step >= 1 ? '$157.00' : '$89.00'}</span></div>
                <div className="mt-2 grid grid-cols-2 gap-1.5">
                  {[{ m: 'Cash', i: Wallet }, { m: 'EVC Plus', i: Smartphone }, { m: 'Sahal', i: Smartphone }, { m: 'Card', i: CreditCard }].map(({ m, i: I }) => (
                    <div key={m} className={cn('flex items-center gap-1.5 rounded-lg border px-2 py-1.5 text-[10px] font-bold transition-all', m === 'EVC Plus' && step >= 2 ? 'border-success/50 bg-success/15 text-success' : 'border-line text-muted')}><I className="size-3" />{m}</div>
                  ))}
                </div>
              </div>
              <AnimatePresence>
                {step === 3 && (
                  <motion.div initial={{ opacity: 0, y: 10, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-2 rounded-xl bg-[#25D366]/15 p-2.5 text-[11px] font-bold text-[#25D366]">
                    <CheckCircle2 className="size-4" />{L('Rasiidka WhatsApp waa la diray ✓✓', 'Receipt sent on WhatsApp ✓✓')}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
        <div className="absolute -bottom-24 -right-4 md:-right-12" style={{ transform: 'translateZ(80px)' }}><ReceiptPaper /></div>
      </div>
    </div>
  )
}

/* ───────── Reports visual: 3D docs fanning out ───────── */
export function ReportsFan() {
  const docs = [
    { t: 'PDF', c: '#F0435F', i: 0 },
    { t: 'XLSX', c: '#22D39A', i: 1 },
    { t: 'CSV', c: '#5B9BFF', i: 2 },
  ]
  return (
    <div className="relative flex h-56 items-center justify-center" style={{ perspective: 900 }}>
      {docs.map((d) => (
        <motion.div
          key={d.t}
          initial={{ rotateY: 0, x: 0, rotateZ: 0 }}
          whileInView={{ rotateY: -18, x: (d.i - 1) * 110, rotateZ: (d.i - 1) * 8, y: d.i === 1 ? -14 : 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 + d.i * 0.12, type: 'spring', stiffness: 80, damping: 12 }}
          whileHover={{ y: -24, scale: 1.06 }}
          className="absolute w-36 rounded-2xl border border-line-strong bg-surface-2 p-3 shadow-[0_30px_40px_-16px_rgba(0,0,0,.7)]"
          style={{ zIndex: d.i === 1 ? 3 : 1 }}
        >
          <div className="mb-2 flex items-center justify-between">
            <span className="rounded-md px-1.5 py-0.5 text-[10px] font-black text-white" style={{ background: d.c }}>{d.t}</span>
            <span className="mono text-[9px] text-muted">P&L · Dec</span>
          </div>
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="mb-1.5 flex gap-1.5"><span className="h-1.5 flex-1 rounded bg-line-strong" /><span className="h-1.5 w-8 rounded" style={{ background: i === 5 ? d.c : 'var(--line-strong)' }} /></div>
          ))}
          <div className="mt-2 flex h-10 items-end gap-1">{[40, 70, 55, 90, 65, 100].map((h, i) => <span key={i} className="flex-1 rounded-t" style={{ height: `${h}%`, background: `${d.c}${i === 5 ? '' : '66'}` }} />)}</div>
        </motion.div>
      ))}
    </div>
  )
}

/* ───────── Security vault ───────── */
export function Vault() {
  return (
    <div className="relative mx-auto grid aspect-square w-full max-w-[420px] place-items-center">
      <div className="vault-ring vault-spin absolute inset-0" />
      <div className="vault-ring vault-spin-r absolute inset-[9%] !border-solid !border-[rgba(188,0,7,.35)]" />
      <div className="vault-ring vault-spin absolute inset-[18%] !border-dotted" />
      {['RLS', 'OTP', 'AES-256', 'AUDIT', 'BACKUP', 'TLS 1.3'].map((t, i) => {
        const a = (i / 6) * Math.PI * 2
        return (
          <motion.div key={t} className="mono absolute rounded-lg border border-line-strong bg-surface-2 px-2 py-1 text-[10px] font-bold text-accent shadow-lg"
            style={{ left: `${50 + Math.cos(a) * 46}%`, top: `${50 + Math.sin(a) * 46}%`, translateX: '-50%', translateY: '-50%' }}
            animate={{ y: [0, -6, 0] }} transition={{ duration: 3, delay: i * 0.4, repeat: Infinity }}>
            {t}
          </motion.div>
        )
      })}
      <motion.div
        className="relative grid size-[52%] place-items-center rounded-full"
        style={{ background: 'radial-gradient(circle at 35% 30%, #3a1a16, #120807 70%)', boxShadow: 'inset 0 2px 0 rgba(255,255,255,.08), 0 1px 0 #2a100d, 0 3px 0 #1f0b09, 0 6px 0 #150706, 0 40px 60px -20px rgba(0,0,0,.9), 0 0 80px -10px rgba(233,67,18,.5)' }}
        whileHover={{ rotate: 90 }} transition={{ type: 'spring', stiffness: 50 }}
      >
        <div className="absolute inset-[10%] rounded-full border-4 border-[#2a100d]" />
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="absolute h-[44%] w-2.5 rounded-full bg-gradient-to-b from-[#FC8321] to-[#BC0007]" style={{ transform: `rotate(${i * 60}deg)` }} />
        ))}
        <div className="cube relative grid size-[38%] place-items-center !rounded-full"><Boxes className="size-1/2" /></div>
      </motion.div>
    </div>
  )
}

/* ───────── Big isometric stacked bars (BI) ───────── */
export function IsoStack({ values = [46, 72, 58, 90, 66, 100], labels }: { values?: number[]; labels?: string[] }) {
  return (
    <div className="flex h-48 items-end justify-center gap-4" style={{ perspective: 800 }}>
      {values.map((v, i) => (
        <motion.div key={i} className="relative w-9" initial={{ height: 0 }} whileInView={{ height: `${v}%` }} viewport={{ once: true }} transition={{ delay: i * 0.08, type: 'spring', stiffness: 70, damping: 13 }}>
          <div className="absolute inset-0 rounded-sm" style={{ background: 'linear-gradient(180deg,#FC8321,#BC0007)', boxShadow: 'inset -8px 0 0 rgba(0,0,0,.25)' }} />
          <div className="absolute -top-2 left-0 right-0 h-4 origin-bottom rounded-sm" style={{ background: 'linear-gradient(90deg,#FFB070,#FC8321)', transform: 'skewX(-40deg) translateX(4px) scaleY(.5)' }} />
          {labels && <div className="mono absolute -bottom-6 left-1/2 -translate-x-1/2 text-[10px] text-muted">{labels[i]}</div>}
        </motion.div>
      ))}
    </div>
  )
}

/* ───────── Hero LIVE: the system working in real time ───────── */
export function HeroLive() {
  const L = useL()
  const mx = useMotionValue(0.5)
  const my = useMotionValue(0.5)
  const sx = useSpring(mx, { stiffness: 70, damping: 18 })
  const sy = useSpring(my, { stiffness: 70, damping: 18 })
  const rotY = useTransform(sx, [0, 1], [-18, -2])
  const rotX = useTransform(sy, [0, 1], [12, 2])
  React.useEffect(() => {
    const on = (e: PointerEvent) => { mx.set(e.clientX / window.innerWidth); my.set(e.clientY / window.innerHeight) }
    window.addEventListener('pointermove', on)
    return () => window.removeEventListener('pointermove', on)
  }, [mx, my])

  const events = React.useMemo(() => [
    { icon: Smartphone, tone: 'success' as const, t: L('EVC Plus waa la helay', 'EVC Plus received'), s: '+$157.00 · INV-264821', amt: 157 },
    { icon: Receipt, tone: 'info' as const, t: L('Rasiid WhatsApp la diray ✓✓', 'Receipt sent on WhatsApp ✓✓'), s: '+252 61 •••• 344', amt: 0 },
    { icon: Bell, tone: 'danger' as const, t: L('Stock yar: Air Max 42', 'Low stock: Air Max 42'), s: L('3 haray · dib u dalbo', '3 left · reorder'), amt: 0 },
    { icon: Wallet, tone: 'success' as const, t: L('Cash iib: Silk Abaya', 'Cash sale: Silk Abaya'), s: '+$68.00 · POS-HQ-02', amt: 68 },
    { icon: Boxes, tone: 'accent' as const, t: L('U-wareejin waa gaadhay', 'Transfer arrived'), s: 'TR-0412 · 48 pcs → Hargeysa', amt: 0 },
    { icon: Calculator, tone: 'info' as const, t: L('Journal si toos ah ayuu u galay', 'Journal auto-posted'), s: 'JE-2026-1205 · Dr = Cr ✓', amt: 0 },
    { icon: Smartphone, tone: 'success' as const, t: L('Sahal waa la helay', 'Sahal received'), s: '+$342.00 · INV-264822', amt: 342 },
  ], [L])
  const [i, setI] = React.useState(0)
  const [sales, setSales] = React.useState(2805)
  const [bump, setBump] = React.useState(0)
  React.useEffect(() => {
    const id = setInterval(() => setI((x) => (x + 1) % events.length), 2400)
    return () => clearInterval(id)
  }, [events.length])
  React.useEffect(() => { const a = events[i]!.amt; if (a) { setSales((s) => s + a); setBump((b) => (b + 1) % 6) } }, [i, events])
  const ev = events[i]!
  const feed = [0, 1, 2].map((k) => events[(i - k + events.length) % events.length]!)

  return (
    <div className="stage relative w-full">
      <motion.div initial={{ opacity: 0, x: 80, rotateY: -40 }} animate={{ opacity: 1, x: 0, rotateY: 0 }} transition={{ duration: 1.3, delay: 0.35, ease: [0.16, 1, 0.3, 1] }} style={{ transformStyle: 'preserve-3d' }}>
        <motion.div style={{ rotateX: rotX, rotateY: rotY, transformStyle: 'preserve-3d' }} className="relative">
          <div className="absolute inset-x-[6%] -bottom-12 h-24 rounded-[50%] bg-[#E94312]/40 blur-3xl" style={{ transform: 'translateZ(-80px)' }} />
          {/* dashboard */}
          <div style={{ transform: 'translateZ(0px)' }} className="w-[88%]"><MiniDashboard sales={sales} bump={bump} /></div>

          {/* live event toast */}
          <div className="absolute -bottom-6 left-2 z-20 md:left-6" style={{ transform: 'translateZ(150px)' }}>
            <AnimatePresence mode="popLayout">
              <motion.div key={i} initial={{ opacity: 0, y: -24, rotateX: 70, scale: 0.9 }} animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }} exit={{ opacity: 0, y: 20, scale: 0.92 }} transition={{ type: 'spring', stiffness: 200, damping: 20 }}>
                <Chip icon={ev.icon} tone={ev.tone} title={ev.t} sub={ev.s} />
              </motion.div>
            </AnimatePresence>
          </div>

          {/* POS device */}
          <div className="float-b absolute -bottom-10 right-0 w-[40%]" style={{ transform: 'translateZ(130px)' }}><PosDevice compact /></div>


          {/* activity feed */}
          <div className="absolute -right-2 top-[6%] hidden w-[46%] rounded-2xl border border-line-strong bg-surface-2/90 p-2.5 shadow-[0_30px_50px_-20px_rgba(0,0,0,.7)] backdrop-blur-xl md:block" style={{ transform: 'translateZ(70px)' }}>
            <div className="mb-1.5 flex items-center justify-between px-1 text-[9px] font-extrabold uppercase tracking-[.18em] text-muted"><span>{L('Dhaqdhaqaaq live', 'Live activity')}</span><span className="live-dot size-1.5 rounded-full bg-success text-success" /></div>
            <div className="space-y-1">
              <AnimatePresence initial={false}>
                {feed.map((f, k) => (
                  <motion.div layout key={`${(i - k + events.length) % events.length}`} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1 - k * 0.28, x: 0 }} exit={{ opacity: 0 }} className="flex items-center gap-2 rounded-lg bg-surface-3/60 px-2 py-1.5">
                    <f.icon className={cn('size-3 shrink-0', { success: 'text-success', info: 'text-info', danger: 'text-danger', accent: 'text-accent' }[f.tone])} />
                    <span className="truncate text-[10px] font-semibold">{f.t}</span>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  )
}
