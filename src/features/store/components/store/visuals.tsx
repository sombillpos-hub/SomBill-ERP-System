import * as React from 'react'
import { Link } from 'react-router'
import { motion, useAnimationFrame, useMotionValue, useTransform, AnimatePresence } from 'framer-motion'
import { useL } from '@store/i18n'
import { cn } from '@store/lib/utils'
import { BRANCHES, type Product } from '@store/data/store'
import { ProductFigure } from './ProductFigure'
import { money } from './bits'

/* ───────── 3D showroom carousel: products on pedestals orbiting a stage ───────── */
export function Showroom({ items }: { items: Product[] }) {
  const L = useL()
  const rot = useMotionValue(0)
  const drag = React.useRef<{ x: number; r: number } | null>(null)
  const [paused, setPaused] = React.useState(false)
  const [front, setFront] = React.useState(0)
  const n = items.length
  const step = 360 / n
  const [R, setR] = React.useState(340)
  React.useEffect(() => {
    const on = () => setR(window.innerWidth < 640 ? 150 : window.innerWidth < 1024 ? 230 : 250)
    on(); window.addEventListener('resize', on); return () => window.removeEventListener('resize', on)
  }, [])
  useAnimationFrame((_, dt) => {
    if (!paused && !drag.current) rot.set(rot.get() - dt * 0.012)
    const idx = ((Math.round(-rot.get() / step) % n) + n) % n
    if (idx !== front) setFront(idx)
  })
  const ringRot = useTransform(rot, (v) => `rotateX(-6deg) rotateY(${v}deg)`)
  const rotVar = useTransform(rot, (v) => `${v}deg`)
  const p = items[front]!
  return (
    <div className="relative select-none" onPointerEnter={() => setPaused(true)} onPointerLeave={() => { setPaused(false); drag.current = null }}>
      <div className="stage relative mx-auto h-[360px] w-full sm:h-[440px] lg:h-[520px]" style={{ perspective: 1400 }}
        onPointerDown={(e) => { drag.current = { x: e.clientX, r: rot.get() }; (e.target as HTMLElement).setPointerCapture?.(e.pointerId) }}
        onPointerMove={(e) => { if (drag.current) rot.set(drag.current.r + (e.clientX - drag.current.x) * 0.35) }}
        onPointerUp={() => { drag.current = null }}>
        {/* floor disc */}
        <div className="absolute bottom-[4%] left-1/2 h-[26%] w-[92%] -translate-x-1/2 rounded-[50%]" style={{ background: 'radial-gradient(closest-side, rgb(var(--t2-rgb) / .35), transparent 75%)' }} />
        <div className="absolute bottom-[8%] left-1/2 h-[18%] w-[78%] -translate-x-1/2 rounded-[50%] border border-accent/30" style={{ boxShadow: 'inset 0 0 60px rgb(var(--t3-rgb) / .25), 0 0 80px rgb(var(--t1-rgb) / .25)' }} />
        <div className="vault-spin absolute bottom-[10%] left-1/2 h-[14%] w-[66%] -translate-x-1/2 rounded-[50%] border-2 border-dashed border-accent/25" />
        <motion.div className="absolute left-1/2 top-[54%] size-0" style={{ transform: ringRot, transformStyle: 'preserve-3d', ['--rot' as string]: rotVar }}>
          {items.map((it, i) => (
            <div key={it.id} className="absolute" style={{ transform: `rotateY(${i * step}deg) translateZ(${R}px) rotateY(calc(-1 * (var(--rot) + ${i * step}deg)))`, transformStyle: 'preserve-3d' }}>
              <div className={cn('-translate-x-1/2 -translate-y-1/2 transition-[filter,opacity] duration-500', i === front ? '' : 'opacity-80')} style={{ width: R < 200 ? 130 : 180 }}>
                <div className="relative">
                  <ProductFigure kind={it.kind} color={it.colors[0]!.hex} className="relative z-10 w-full drop-shadow-[0_26px_20px_rgba(0,0,0,.55)]" />
                  <div className="mx-auto -mt-6 h-8 w-[80%] rounded-[50%]" style={{ background: 'linear-gradient(180deg, var(--surface-2), var(--surface-3))', boxShadow: '0 5px 0 var(--slab-edge), 0 8px 0 var(--slab-edge-2), 0 22px 30px -10px rgba(0,0,0,.6)' }} />
                </div>
              </div>
            </div>
          ))}
        </motion.div>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={p.id} initial={{ opacity: 0, y: 10, rotateX: -40 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} exit={{ opacity: 0, y: -10 }} className="relative z-10 mx-auto -mt-10 w-fit" style={{ transformPerspective: 600 }}>
          <Link to={`/store/p/${p.slug}`} className="slab flex items-center gap-4 !rounded-2xl py-2.5 pl-4 pr-2.5">
            <div><div className="text-[10px] font-bold uppercase tracking-widest text-muted">{p.brand}</div><div className="font-display text-lg font-bold leading-tight">{p.name}</div></div>
            <span className="btn-3d mono rounded-xl px-3 py-2 text-sm font-black">{money(p.price)}</span>
          </Link>
        </motion.div>
      </AnimatePresence>
      <p className="mt-3 text-center text-[11px] font-semibold text-muted">{L('↔ Jiid si aad u wareejiso', '↔ Drag to spin the showroom')}</p>
    </div>
  )
}

/* ───────── 3D flip digit countdown ───────── */
function Flip({ v }: { v: string }) {
  return (
    <div className="relative h-14 w-11 md:h-16 md:w-12" style={{ perspective: 300 }}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div key={v} initial={{ rotateX: 90, opacity: 0 }} animate={{ rotateX: 0, opacity: 1 }} exit={{ rotateX: -90, opacity: 0 }} transition={{ duration: 0.35 }}
          className="mono absolute inset-0 grid place-items-center rounded-xl bg-surface-2 text-3xl font-black md:text-4xl"
          style={{ boxShadow: 'inset 0 1px 0 rgba(255,255,255,.08), 0 2px 0 var(--slab-edge), 0 4px 0 var(--slab-edge-2), 0 12px 20px -8px rgba(0,0,0,.6)' }}>
          {v}
          <span className="absolute inset-x-0 top-1/2 h-px bg-black/30" />
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
export function Countdown({ to }: { to: number }) {
  const L = useL()
  const [now, setNow] = React.useState(Date.now())
  React.useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t) }, [])
  const s = Math.max(0, Math.floor((to - now) / 1000))
  const parts = [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map((x) => String(x).padStart(2, '0'))
  const labels = [L('Saac', 'Hrs'), L('Daq', 'Min'), L('Ilb', 'Sec')]
  return (
    <div className="flex items-start gap-2">
      {parts.map((pp, i) => (
        <React.Fragment key={i}>
          {i > 0 && <span className="mt-3 font-display text-3xl font-black text-accent">:</span>}
          <div className="text-center">
            <div className="flex gap-1">{pp.split('').map((d, j) => <Flip key={j} v={d} />)}</div>
            <div className="mt-1.5 text-[10px] font-bold uppercase tracking-widest text-muted">{labels[i]}</div>
          </div>
        </React.Fragment>
      ))}
    </div>
  )
}

/* ───────── Somalia map with branch pins ───────── */
const SOMALIA = 'M19 7 L38 12 L60 7 L79 5 L99 1 L100 12 L92 22 L85 29 L78 40 L72 49 L58 62 L41 73 L33 81 L22 87 L14 90 L6 99 L0 93 L0 64 L10 57 L25 52 L38 51 L56 38 L67 29 L57 29 L38 23 L22 18 L17 10 Z'
export const mapXY = (lat: number, lng: number) => ({ x: ((lng - 41) / 10.4) * 100, y: ((12 - lat) / 13.7) * 100 })
export function SomaliaMap({ active, onPick, className }: { active?: string; onPick?: (id: string) => void; className?: string }) {
  return (
    <div className={cn('relative', className)} style={{ perspective: 1200 }}>
      <motion.div initial={{ rotateX: 50, opacity: 0 }} animate={{ rotateX: 38, opacity: 1 }} transition={{ type: 'spring', stiffness: 60, damping: 14 }} style={{ transformStyle: 'preserve-3d' }} className="relative aspect-square w-full">
        <svg viewBox="-4 -4 108 108" className="absolute inset-0 size-full overflow-visible">
          <defs>
            <linearGradient id="landg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="var(--surface-3)" /><stop offset="1" stopColor="var(--surface-2)" /></linearGradient>
            <pattern id="landdots" width="3" height="3" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r=".35" fill="var(--t-3)" opacity=".35" /></pattern>
          </defs>
          {[6, 5, 4, 3, 2, 1].map((d) => <path key={d} d={SOMALIA} transform={`translate(0 ${d * 0.6})`} fill="var(--slab-edge-2)" />)}
          <path d={SOMALIA} fill="url(#landg)" stroke="var(--t-3)" strokeOpacity=".55" strokeWidth=".5" />
          <path d={SOMALIA} fill="url(#landdots)" />
        </svg>
        {BRANCHES.map((b, i) => {
          const { x, y } = mapXY(b.lat, b.lng)
          const off = b.id === 'bakaara' ? { x: -5, y: 3 } : b.id === 'hq' ? { x: 3, y: -2 } : { x: 0, y: 0 }
          const on = active === b.id
          return (
            <button key={b.id} onClick={() => onPick?.(b.id)} className="absolute -translate-x-1/2 -translate-y-full cursor-pointer" style={{ left: `${((x + off.x + 4) / 108) * 100}%`, top: `${((y + off.y + 4) / 108) * 100}%`, transform: 'rotateX(-38deg)', transformOrigin: 'bottom center' }}>
              <motion.div initial={{ y: -40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.4 + i * 0.12, type: 'spring' }} className="flex flex-col items-center">
                <span className={cn('mb-1 whitespace-nowrap rounded-lg px-2 py-0.5 text-[10px] font-bold transition', on ? 'bg-brand-gradient text-white' : 'bg-surface-2/90 text-fg-2 opacity-0 sm:opacity-100')}>{b.name}</span>
                <span className={cn('cube grid size-7 !rounded-lg text-[10px] font-black transition', on && 'scale-125')}>{i + 1}</span>
                <span className="h-4 w-0.5 bg-gradient-to-b from-accent to-transparent" />
                <span className={cn('live-dot size-2 rounded-full bg-accent text-accent')} />
              </motion.div>
            </button>
          )
        })}
      </motion.div>
    </div>
  )
}

/* ───────── Isometric delivery map with moving rider ───────── */
export function DeliveryMap({ progress, from, to }: { progress: number; from: string; to: string }) {
  // route on a 12x8 iso grid
  const pts = [[1, 6], [1, 3], [5, 3], [5, 1], [9, 1], [9, 4], [11, 4]] as const
  const iso = (gx: number, gy: number) => ({ x: 200 + (gx - gy) * 26, y: 60 + (gx + gy) * 15 })
  const P = pts.map(([a, b]) => iso(a, b))
  const seg = P.slice(1).map((p, i) => Math.hypot(p.x - P[i]!.x, p.y - P[i]!.y))
  const total = seg.reduce((a, b) => a + b, 0)
  let d = progress * total
  let pos = P[0]!
  for (let i = 0; i < seg.length; i++) {
    if (d <= seg[i]!) { const t = d / seg[i]!; pos = { x: P[i]!.x + (P[i + 1]!.x - P[i]!.x) * t, y: P[i]!.y + (P[i + 1]!.y - P[i]!.y) * t }; break }
    d -= seg[i]!
    pos = P[i + 1]!
  }
  const blocks: [number, number, number][] = [[2, 1, 3], [3, 5, 2], [7, 2, 4], [7, 6, 2], [3, 0, 1], [10, 2, 3], [6, 5, 1], [11, 7, 2], [0, 1, 2], [9, 6, 3]]
  const cube = (gx: number, gy: number, h: number, k: number) => {
    const a = iso(gx, gy), b = iso(gx + 1, gy), c = iso(gx + 1, gy + 1), e = iso(gx, gy + 1)
    const H = h * 16
    return (
      <g key={k}>
        <path d={`M${e.x} ${e.y} L${c.x} ${c.y} L${c.x} ${c.y - H} L${e.x} ${e.y - H}Z`} fill="var(--slab-edge)" />
        <path d={`M${c.x} ${c.y} L${b.x} ${b.y} L${b.x} ${b.y - H} L${c.x} ${c.y - H}Z`} fill="var(--slab-edge-2)" />
        <path d={`M${a.x} ${a.y - H} L${b.x} ${b.y - H} L${c.x} ${c.y - H} L${e.x} ${e.y - H}Z`} fill="var(--surface-3)" stroke="var(--line-strong)" strokeWidth=".6" />
        {Array.from({ length: h }).map((_, j) => { const m = { x: (e.x + c.x) / 2, y: (e.y + c.y) / 2 - 10 - j * 16 }; return <path key={j} d={`M${m.x - 6} ${m.y - 3.5} L${m.x + 2} ${m.y + 1} L${m.x + 2} ${m.y - 4} L${m.x - 6} ${m.y - 8.5}Z`} fill="var(--t-3)" opacity=".55" /> })}
      </g>
    )
  }
  const A = P[0]!, B = P.at(-1)!
  return (
    <svg viewBox="-30 10 560 330" className="w-full">
      {/* ground grid */}
      {Array.from({ length: 13 }).map((_, i) => { const s = iso(i, 0), e = iso(i, 9); return <line key={`a${i}`} x1={s.x} y1={s.y} x2={e.x} y2={e.y} stroke="var(--line)" /> })}
      {Array.from({ length: 10 }).map((_, i) => { const s = iso(0, i), e = iso(12, i); return <line key={`b${i}`} x1={s.x} y1={s.y} x2={e.x} y2={e.y} stroke="var(--line)" /> })}
      <polyline points={P.map((p) => `${p.x},${p.y}`).join(' ')} fill="none" stroke="var(--line-strong)" strokeWidth="9" strokeLinejoin="round" strokeLinecap="round" />
      <polyline points={P.map((p) => `${p.x},${p.y}`).join(' ')} fill="none" stroke="var(--t-3)" strokeWidth="3" strokeDasharray="6 6" strokeLinejoin="round" className="[animation:floor_2s_linear_infinite]" style={{ strokeDashoffset: 0 }} />
      {blocks.map(([x, y, h], i) => cube(x, y, h, i))}
      {/* shop */}
      <g transform={`translate(${A.x} ${A.y})`}>
        <ellipse rx="16" ry="7" fill="rgb(var(--t1-rgb) / .35)" />
        <rect x="-11" y="-30" width="22" height="26" rx="3" fill="var(--t-1)" />
        <path d="M-14 -30 L14 -30 L10 -38 L-10 -38Z" fill="var(--t-3)" />
        <text y="-15" textAnchor="middle" fontSize="11" fontWeight="900" fill="#fff">H</text>
        <text y="16" textAnchor="middle" fontSize="8" fontWeight="700" fill="var(--muted)">{from}</text>
      </g>
      {/* home */}
      <g transform={`translate(${B.x} ${B.y})`}>
        <ellipse rx="16" ry="7" fill="rgba(34,211,154,.35)" />
        <rect x="-10" y="-24" width="20" height="20" rx="2" fill="#22D39A" />
        <path d="M-13 -24 L0 -36 L13 -24Z" fill="#0B7A55" />
        <text y="16" textAnchor="middle" fontSize="8" fontWeight="700" fill="var(--muted)">{to}</text>
      </g>
      {/* rider */}
      <g transform={`translate(${pos.x} ${pos.y})`}>
        <circle r="18" fill="rgb(var(--t3-rgb) / .18)"><animate attributeName="r" values="12;22;12" dur="1.6s" repeatCount="indefinite" /></circle>
        <g transform="translate(0 -14)">
          <rect x="-12" y="-12" width="24" height="18" rx="6" fill="var(--t-2)" stroke="#fff" strokeWidth="1.5" />
          <text y="2" textAnchor="middle" fontSize="12">🛵</text>
        </g>
      </g>
    </svg>
  )
}
