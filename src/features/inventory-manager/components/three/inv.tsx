import * as React from 'react'
import { motion } from 'framer-motion'
import { cn } from '@inventory/lib/utils'

/* ───────── iso helpers ───────── */
const C30 = Math.cos(Math.PI / 6)
const S30 = 0.5
type P3 = [number, number, number]
const iso = (s: number, ox: number, oy: number) => ([x, y, z]: P3) => [ox + (x - y) * C30 * s, oy + (x + y) * S30 * s - z * s] as const
const pts = (arr: readonly (readonly [number, number])[]) => arr.map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join(' ')
const shade = (hue: number, l: number, a = 1) => `hsl(${hue} 85% ${l}% / ${a})`

/** Extruded iso box → three faces. */
function IsoBox({ P, x, y, z, w, d, h, hue, light = 52, opacity = 1, stroke = 'rgba(0,0,0,.35)', glow }: { P: ReturnType<typeof iso>; x: number; y: number; z: number; w: number; d: number; h: number; hue: number; light?: number; opacity?: number; stroke?: string; glow?: boolean }) {
  const top = [P([x, y, z + h]), P([x + w, y, z + h]), P([x + w, y + d, z + h]), P([x, y + d, z + h])]
  const left = [P([x, y + d, z]), P([x + w, y + d, z]), P([x + w, y + d, z + h]), P([x, y + d, z + h])]
  const right = [P([x + w, y, z]), P([x + w, y + d, z]), P([x + w, y + d, z + h]), P([x + w, y, z + h])]
  return (
    <g opacity={opacity} style={glow ? { filter: `drop-shadow(0 0 10px ${shade(hue, 55, 0.8)})` } : undefined}>
      <polygon points={pts(left)} fill={shade(hue, light - 18)} stroke={stroke} strokeWidth={0.6} />
      <polygon points={pts(right)} fill={shade(hue, light - 30)} stroke={stroke} strokeWidth={0.6} />
      <polygon points={pts(top)} fill={shade(hue, light + 8)} stroke={stroke} strokeWidth={0.6} />
    </g>
  )
}

/* ───────── Isometric warehouse floor with racks ───────── */
export interface IsoZone { id: string; label: string; x: number; y: number; w: number; d: number; h: number; fill: number; hue: number; kind: string }
export function IsoWarehouse({ zones, active, onPick, height = 340, showLabels = true }: { zones: IsoZone[]; active?: string; onPick?: (id: string) => void; height?: number; showLabels?: boolean }) {
  const W = 640, H = 380, s = 34
  const P = iso(s, W / 2 - 40, 70)
  const floor = [P([-0.6, -0.6, 0]), P([9.6, -0.6, 0]), P([9.6, 5.6, 0]), P([-0.6, 5.6, 0])]
  const sorted = [...zones].sort((a, b) => a.x + a.y - (b.x + b.y))
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full select-none" style={{ maxHeight: height }}>
      <defs>
        <linearGradient id="wh-floor" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="rgba(252,131,33,.10)" /><stop offset="1" stopColor="rgba(188,0,7,.06)" /></linearGradient>
      </defs>
      <polygon points={pts(floor)} fill="url(#wh-floor)" stroke="var(--line-strong)" />
      {Array.from({ length: 11 }).map((_, i) => <line key={`gx${i}`} x1={P([i - 0.6, -0.6, 0])[0]} y1={P([i - 0.6, -0.6, 0])[1]} x2={P([i - 0.6, 5.6, 0])[0]} y2={P([i - 0.6, 5.6, 0])[1]} stroke="var(--grid-line)" strokeWidth={1} />)}
      {Array.from({ length: 7 }).map((_, i) => <line key={`gy${i}`} x1={P([-0.6, i - 0.6, 0])[0]} y1={P([-0.6, i - 0.6, 0])[1]} x2={P([9.6, i - 0.6, 0])[0]} y2={P([9.6, i - 0.6, 0])[1]} stroke="var(--grid-line)" strokeWidth={1} />)}
      {/* forklift path */}
      <motion.polyline points={pts([P([-0.3, 1.5, 0.01]), P([6.6, 1.5, 0.01]), P([6.6, 3.7, 0.01]), P([-0.3, 3.7, 0.01])])} fill="none" stroke="#FC8321" strokeWidth={2} strokeDasharray="6 6" animate={{ strokeDashoffset: [0, -48] }} transition={{ duration: 2, repeat: Infinity, ease: 'linear' }} opacity={0.55} />
      {sorted.map((z, zi) => {
        const isActive = active === z.id
        const levels = z.kind === 'rack' ? z.h : 1
        const lh = z.kind === 'rack' ? 0.95 : z.kind === 'dock' ? 0.25 : z.h * 0.6
        const hue = z.kind === 'quarantine' ? 350 : z.kind === 'dock' ? 200 : z.fill > 85 ? 0 : z.fill > 65 ? 18 : z.fill > 40 ? 30 : 150
        return (
          <motion.g key={z.id} initial={{ opacity: 0, y: -30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: zi * 0.08, type: 'spring', stiffness: 120, damping: 14 }} onClick={() => onPick?.(z.id)} className={onPick ? 'cursor-pointer' : ''}>
            {Array.from({ length: levels }).map((_, l) => {
              const filled = z.kind !== 'rack' || l < Math.round((z.fill / 100) * levels + 0.3)
              return <IsoBox key={l} P={P} x={z.x} y={z.y} z={l * lh} w={z.w} d={z.d} h={lh * 0.86} hue={filled ? hue : 20} light={filled ? (isActive ? 62 : 50) : 18} opacity={filled ? 1 : 0.45} glow={isActive && l === levels - 1} />
            })}
            {z.kind === 'rack' && [0, z.w].map((dx) => <line key={dx} x1={P([z.x + dx, z.y + z.d, 0])[0]} y1={P([z.x + dx, z.y + z.d, 0])[1]} x2={P([z.x + dx, z.y + z.d, levels * lh])[0]} y2={P([z.x + dx, z.y + z.d, levels * lh])[1]} stroke="#FC8321" strokeWidth={2} opacity={0.75} />)}
            {showLabels && (() => { const [lx, ly] = P([z.x + z.w / 2, z.y + z.d / 2, levels * lh + 0.15]); return (
              <g>
                <rect x={lx - 22} y={ly - 22} width={44} height={18} rx={6} fill={isActive ? '#E94312' : 'rgba(0,0,0,.55)'} stroke="rgba(255,255,255,.2)" />
                <text x={lx} y={ly - 9} textAnchor="middle" fontSize={10} fontWeight={800} fill="#fff" fontFamily="var(--font-mono)">{z.id} · {z.fill}%</text>
              </g>
            ) })()}
          </motion.g>
        )
      })}
      {/* animated forklift */}
      <motion.g animate={{ x: [0, 150, 150, 0, 0], y: [0, 75, 140, 65, 0] }} transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}>
        {(() => { const [fx, fy] = P([-0.2, 1.3, 0]); return <g transform={`translate(${fx},${fy})`}><rect x={-7} y={-12} width={14} height={10} rx={2} fill="#FC8321" /><rect x={-4} y={-18} width={8} height={6} rx={1} fill="#BC0007" /><circle cx={-4} cy={-1} r={2.5} fill="#111" /><circle cx={4} cy={-1} r={2.5} fill="#111" /></g> })()}
      </motion.g>
    </svg>
  )
}

/* ───────── CSS 3D cube (real faces) ───────── */
export function Cube3D({ size = 60, hue = 24, label, spin = false, className, kraft = true }: { size?: number; hue?: number; label?: React.ReactNode; spin?: boolean; className?: string; kraft?: boolean }) {
  const half = size / 2
  const faces: [string, string][] = [
    [`rotateY(0deg) translateZ(${half}px)`, kraft ? '#C9823F' : shade(hue, 48)],
    [`rotateY(90deg) translateZ(${half}px)`, kraft ? '#9E6230' : shade(hue, 34)],
    [`rotateY(180deg) translateZ(${half}px)`, kraft ? '#B57434' : shade(hue, 40)],
    [`rotateY(-90deg) translateZ(${half}px)`, kraft ? '#A86A2F' : shade(hue, 38)],
    [`rotateX(90deg) translateZ(${half}px)`, kraft ? '#E3A866' : shade(hue, 60)],
    [`rotateX(-90deg) translateZ(${half}px)`, kraft ? '#7a4a1c' : shade(hue, 22)],
  ]
  return (
    <div className={cn('relative', className)} style={{ width: size, height: size, perspective: size * 8 }}>
      <motion.div className="relative size-full" style={{ transformStyle: 'preserve-3d', rotateX: -22, rotateY: 35 }} animate={spin ? { rotateY: [35, 395] } : undefined} transition={spin ? { duration: 14, repeat: Infinity, ease: 'linear' } : undefined}>
        {faces.map(([t, bg], i) => (
          <div key={i} className="absolute inset-0 grid place-items-center overflow-hidden border border-black/25 text-[10px] font-black text-white/90" style={{ transform: t, background: bg, backfaceVisibility: 'hidden' }}>
            {kraft && i < 4 && <span className="absolute inset-y-0 left-[42%] w-[16%] bg-[#E94312]/85" />}
            {kraft && i === 4 && <span className="absolute inset-x-0 top-[42%] h-[16%] bg-[#FC8321]/90" />}
            {i === 0 && label && <span className="relative rounded bg-white/90 px-1 text-[9px] text-black">{label}</span>}
          </div>
        ))}
      </motion.div>
    </div>
  )
}

/* ───────── Pallet of floating cubes (hero) ───────── */
export function PalletHero({ className }: { className?: string }) {
  const boxes = [
    { x: 0, y: 0, s: 78, d: 0 }, { x: 84, y: 0, s: 78, d: 0.1 }, { x: 168, y: 0, s: 78, d: 0.2 },
    { x: 40, y: -82, s: 78, d: 0.3 }, { x: 124, y: -82, s: 78, d: 0.4 }, { x: 84, y: -164, s: 70, d: 0.5 },
  ]
  return (
    <div className={cn('relative mx-auto h-[300px] w-[300px]', className)}>
      <div className="absolute bottom-6 left-1/2 h-8 w-[280px] -translate-x-1/2 rounded-[50%] bg-black/45 blur-xl" />
      <div className="absolute bottom-10 left-1/2 h-4 w-[270px] -translate-x-1/2 rounded-md" style={{ background: 'linear-gradient(#8a5a2b,#5a3a1a)', boxShadow: '0 6px 0 #3a2410' }} />
      {boxes.map((b, i) => (
        <motion.div key={i} className="absolute" style={{ left: 16 + b.x, bottom: 56 - b.y }} initial={{ y: -200, opacity: 0 }} animate={{ y: [0, -6, 0], opacity: 1 }} transition={{ y: { duration: 3 + i * 0.3, repeat: Infinity, ease: 'easeInOut', delay: b.d }, opacity: { delay: b.d } }}>
          <Cube3D size={b.s} label={i === 5 ? 'SKU' : undefined} />
        </motion.div>
      ))}
      <motion.div className="absolute right-0 top-6 rounded-xl bg-brand-gradient px-2.5 py-1 text-[11px] font-black text-white shadow-[0_10px_24px_-6px_rgba(188,0,7,.9)]" animate={{ y: [0, -8, 0], rotate: [-4, 2, -4] }} transition={{ duration: 4, repeat: Infinity }}>IN ⇣</motion.div>
    </div>
  )
}

/* ───────── Conveyor belt with moving boxes ───────── */
export function Conveyor({ items, from, to, className }: { items: { id: string; label?: string; tone?: string }[]; from: React.ReactNode; to: React.ReactNode; className?: string }) {
  return (
    <div className={cn('relative', className)}>
      <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-muted"><span>{from}</span><span>{to}</span></div>
      <div className="relative mt-8 h-14" style={{ perspective: 700 }}>
        <div className="absolute inset-x-0 bottom-0 h-7 overflow-hidden rounded-xl border border-line-strong" style={{ transform: 'rotateX(55deg)', transformOrigin: 'bottom', background: 'repeating-linear-gradient(90deg, #2a1612 0 18px, #3a1f19 18px 20px)', boxShadow: '0 10px 20px -6px rgba(0,0,0,.6)' }}>
          <motion.div className="absolute inset-0" style={{ background: 'repeating-linear-gradient(90deg, transparent 0 18px, rgba(252,131,33,.35) 18px 20px)' }} animate={{ backgroundPositionX: ['0px', '40px'] }} transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }} />
        </div>
        <div className="absolute inset-x-1 -bottom-2 flex justify-between">{Array.from({ length: 12 }).map((_, i) => <motion.span key={i} className="size-3 rounded-full border-2 border-[#5a3a1a] bg-[#2a1612]" animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} />)}</div>
        {items.slice(0, 6).map((it, i) => (
          <motion.div key={it.id} className="absolute bottom-4" initial={{ left: '-8%' }} animate={{ left: ['-8%', '100%'] }} transition={{ duration: 9, repeat: Infinity, ease: 'linear', delay: i * (9 / Math.min(6, items.length)) }}>
            <div className="flex flex-col items-center gap-1">
              <span className="mono whitespace-nowrap rounded-md bg-black/60 px-1.5 text-[9px] font-bold text-white">{it.label ?? it.id}</span>
              <Cube3D size={30} />
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

/* ───────── Size-run 3D columns (holes = missing sizes) ───────── */
export function SizeRun3D({ sizes, height = 170, target }: { sizes: { size: string; qty: number }[]; height?: number; target?: number }) {
  const max = Math.max(target ?? 0, ...sizes.map((s) => s.qty), 1)
  const W = Math.max(260, sizes.length * 46 + 40)
  const base = height - 30
  return (
    <svg viewBox={`0 0 ${W} ${height}`} className="w-full" style={{ maxHeight: height }}>
      {target && <line x1={10} x2={W - 10} y1={base - (target / max) * (base - 30)} y2={base - (target / max) * (base - 30)} stroke="#FFB547" strokeDasharray="4 4" strokeWidth={1.2} />}
      {sizes.map((s, i) => {
        const x = 24 + i * 46
        const h = (s.qty / max) * (base - 30)
        const hue = s.qty === 0 ? 350 : s.qty < 3 ? 36 : 18
        return (
          <g key={s.size}>
            <ellipse cx={x + 14} cy={base + 4} rx={18} ry={6} fill={s.qty === 0 ? 'rgba(255,77,106,.25)' : 'rgba(0,0,0,.3)'} stroke={s.qty === 0 ? '#FF4D6A' : 'none'} strokeDasharray="3 3" />
            {s.qty > 0 && (
              <motion.g initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ delay: i * 0.06, type: 'spring', stiffness: 120 }} style={{ transformOrigin: `${x}px ${base}px` }}>
                <rect x={x} y={base - h} width={22} height={h} fill={shade(hue, 46)} />
                <polygon points={`${x + 22},${base - h} ${x + 32},${base - h - 7} ${x + 32},${base - 7} ${x + 22},${base}`} fill={shade(hue, 30)} />
                <polygon points={`${x},${base - h} ${x + 10},${base - h - 7} ${x + 32},${base - h - 7} ${x + 22},${base - h}`} fill={shade(hue, 62)} />
              </motion.g>
            )}
            {s.qty === 0 && <motion.text x={x + 14} y={base - 14} textAnchor="middle" fontSize={16} animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 1.4, repeat: Infinity }}>⚠</motion.text>}
            <text x={x + 14} y={base - h - 12} textAnchor="middle" fontSize={10} fontWeight={800} fill="var(--fg)" fontFamily="var(--font-mono)">{s.qty || ''}</text>
            <text x={x + 14} y={height - 4} textAnchor="middle" fontSize={11} fontWeight={700} fill={s.qty === 0 ? '#FF4D6A' : 'var(--muted)'} fontFamily="var(--font-mono)">{s.size}</text>
          </g>
        )
      })}
    </svg>
  )
}

/* ───────── Shipping container with landed-cost segments ───────── */
export function ShipContainer({ segments, height = 190, label }: { segments: { label: string; value: number; color: string }[]; height?: number; label?: string }) {
  const total = segments.reduce((a, s) => a + s.value, 0) || 1
  const W = 460, s = 26
  const P = iso(s, 70, 40)
  const L = 11, D = 3.6, Hh = 3.4
  let acc = 0
  return (
    <svg viewBox={`0 0 ${W} ${height + 40}`} className="w-full" style={{ maxHeight: height + 40 }}>
      <ellipse cx={W / 2 + 20} cy={P([L / 2, D / 2, 0])[1] + 18} rx={200} ry={20} fill="rgba(0,0,0,.35)" />
      {segments.map((seg, i) => {
        const len = (seg.value / total) * L
        const x0 = acc
        acc += len
        const top = [P([x0, 0, Hh]), P([x0 + len, 0, Hh]), P([x0 + len, D, Hh]), P([x0, D, Hh])]
        const front = [P([x0, D, 0]), P([x0 + len, D, 0]), P([x0 + len, D, Hh]), P([x0, D, Hh])]
        const [tx, ty] = P([x0 + len / 2, D, Hh / 2])
        return (
          <motion.g key={seg.label} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.12 }}>
            <polygon points={pts(front)} fill={seg.color} stroke="rgba(0,0,0,.35)" />
            {Array.from({ length: Math.max(1, Math.floor(len * 2.2)) }).map((_, k) => { const xx = x0 + (k + 0.5) * (len / Math.max(1, Math.floor(len * 2.2))); const a = P([xx, D, 0.15]); const b = P([xx, D, Hh - 0.15]); return <line key={k} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="rgba(0,0,0,.22)" strokeWidth={2} /> })}
            <polygon points={pts(top)} fill={seg.color} opacity={0.75} stroke="rgba(0,0,0,.3)" />
            {len > 1.2 && <text x={tx} y={ty} textAnchor="middle" fontSize={10} fontWeight={800} fill="#fff" style={{ paintOrder: 'stroke', stroke: 'rgba(0,0,0,.5)', strokeWidth: 3 }}>{seg.label}</text>}
            {len > 1.2 && <text x={tx} y={ty + 13} textAnchor="middle" fontSize={9} fontWeight={700} fill="#fff" fontFamily="var(--font-mono)" style={{ paintOrder: 'stroke', stroke: 'rgba(0,0,0,.5)', strokeWidth: 3 }}>{Math.round((seg.value / total) * 100)}%</text>}
          </motion.g>
        )
      })}
      {(() => { const side = [P([L, 0, 0]), P([L, D, 0]), P([L, D, Hh]), P([L, 0, Hh])]; return <polygon points={pts(side)} fill="#3a1f19" stroke="rgba(0,0,0,.4)" /> })()}
      {(() => { const a = P([L, D * 0.5, 0.2]); const b = P([L, D * 0.5, Hh - 0.2]); return <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#FC8321" strokeWidth={2} /> })()}
      {label && (() => { const [lx, ly] = P([0.4, 0, Hh + 0.4]); return <text x={lx} y={ly} fontSize={11} fontWeight={800} fill="var(--muted)" fontFamily="var(--font-mono)">{label}</text> })()}
    </svg>
  )
}

/* ───────── Stock "health" columns per branch (iso bars with water-line) ───────── */
export function StockTowers({ items, height = 240 }: { items: { label: string; value: number; capacity: number; hue: number; warehouse?: boolean }[]; height?: number }) {
  const s = 18
  const fullH = (height - 80) / s
  const W = items.length * 6 * C30 * s + 60
  const P = iso(s, 40, height - 46)
  return (
    <svg viewBox={`0 0 ${W} ${height}`} className="w-full" style={{ maxHeight: height }}>
      {items.map((it, i) => {
        const x = i * 3.2, y = -i * 3.2
        const pct = Math.min(100, Math.round((it.value / it.capacity) * 100))
        const valH = Math.max(0.15, (pct / 100) * fullH)
        const hue = pct > 85 ? 0 : pct < 35 ? 40 : it.hue
        const [lx, ly] = P([x + 1, y + 1, fullH + 0.5])
        const [bx, by] = P([x + 2, y + 2, 0])
        return (
          <g key={it.label}>
            <IsoBox P={P} x={x} y={y} z={0} w={2} d={2} h={fullH} hue={20} light={24} opacity={0.3} stroke="rgba(255,255,255,.15)" />
            <motion.g initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1, type: 'spring', stiffness: 110 }}>
              <IsoBox P={P} x={x} y={y} z={0} w={2} d={2} h={valH} hue={hue} light={50} />
            </motion.g>
            <text x={lx} y={ly} textAnchor="middle" fontSize={12} fontWeight={800} fill="var(--fg)" fontFamily="var(--font-mono)">{pct}%</text>
            <text x={bx} y={by + 16} textAnchor="middle" fontSize={10} fontWeight={700} fill="var(--muted)">{it.label}</text>
            <text x={bx} y={by + 28} textAnchor="middle" fontSize={9} fill="var(--muted)" fontFamily="var(--font-mono)">{it.value.toLocaleString('en-US')}</text>
          </g>
        )
      })}
    </svg>
  )
}

/* ───────── Dusty shelf (dead stock age stack) ───────── */
export function AgeShelf({ buckets }: { buckets: { label: string; value: number; color: string; count: number }[] }) {
  const total = buckets.reduce((a, b) => a + b.value, 0) || 1
  return (
    <div className="space-y-3">
      <div className="relative h-14 overflow-hidden rounded-2xl" style={{ perspective: 600 }}>
        <div className="absolute inset-0 flex" style={{ transform: 'rotateX(28deg)', transformOrigin: 'bottom' }}>
          {buckets.map((b, i) => (
            <motion.div key={b.label} initial={{ width: 0 }} animate={{ width: `${(b.value / total) * 100}%` }} transition={{ delay: i * 0.12, duration: 0.9, ease: [0.22, 1, 0.36, 1] }} className="relative h-full border-r border-black/30" style={{ background: `linear-gradient(180deg, ${b.color}, color-mix(in oklab, ${b.color} 55%, black))`, boxShadow: 'inset 0 2px 0 rgba(255,255,255,.35), inset 0 -6px 0 rgba(0,0,0,.25)' }}>
              {i >= 2 && Array.from({ length: 8 }).map((_, k) => <motion.span key={k} className="absolute size-1 rounded-full bg-white/50" style={{ left: `${(k * 13) % 100}%`, top: `${(k * 29) % 80}%` }} animate={{ y: [0, -6, 0], opacity: [0.2, 0.7, 0.2] }} transition={{ duration: 2 + k * 0.3, repeat: Infinity }} />)}
            </motion.div>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {buckets.map((b) => <div key={b.label} className="rounded-xl border border-line bg-surface-3/60 p-2"><div className="flex items-center gap-1.5 text-[11px] text-muted"><span className="size-2 rounded-full" style={{ background: b.color }} />{b.label}</div><div className="mono text-sm font-bold">${Math.round(b.value).toLocaleString('en-US')}</div><div className="text-[10px] text-muted">{b.count} SKU</div></div>)}
      </div>
    </div>
  )
}

/* ───────── Handheld scanner graphic ───────── */
export function ScannerGun({ className, beam = true }: { className?: string; beam?: boolean }) {
  return (
    <svg viewBox="0 0 220 200" className={cn('w-full', className)}>
      <defs><linearGradient id="sg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#E94312" /><stop offset="1" stopColor="#BC0007" /></linearGradient></defs>
      {beam && <motion.polygon points="40,60 2,30 2,96" fill="rgba(255,59,47,.35)" animate={{ opacity: [0.2, 0.8, 0.2] }} transition={{ duration: 1.2, repeat: Infinity }} />}
      <path d="M40 40 h120 a24 24 0 0 1 24 24 v12 a24 24 0 0 1 -24 24 h-46 l-14 76 a10 10 0 0 1 -10 8 h-24 a8 8 0 0 1 -8 -10 l18 -74 h-36 a14 14 0 0 1 -14 -14 v-32 a14 14 0 0 1 14 -14 z" fill="url(#sg)" stroke="#5a0003" strokeWidth={2} />
      <path d="M44 46 h112 a18 18 0 0 1 18 18 v4 h-130 z" fill="rgba(255,255,255,.25)" />
      <rect x={96} y={58} width={56} height={22} rx={4} fill="#111" /><motion.rect x={100} y={62} width={20} height={14} rx={2} fill="#22D39A" animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 1, repeat: Infinity }} />
      <rect x={30} y={54} width={10} height={36} rx={3} fill="#ff3b2f" />
    </svg>
  )
}
