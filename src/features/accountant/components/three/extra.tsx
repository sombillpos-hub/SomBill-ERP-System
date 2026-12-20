import * as React from 'react'
import { motion } from 'framer-motion'
import { cn } from '@accountant/lib/utils'

/* ───────── 3D extruded donut (pure SVG, layered depth) ───────── */
function sector(cx: number, cy: number, rx: number, ry: number, irx: number, iry: number, a0: number, a1: number) {
  const p = (a: number, x: number, y: number) => [cx + x * Math.cos(a), cy + y * Math.sin(a)] as const
  const [x0, y0] = p(a0, rx, ry); const [x1, y1] = p(a1, rx, ry)
  const [ix1, iy1] = p(a1, irx, iry); const [ix0, iy0] = p(a0, irx, iry)
  const large = a1 - a0 > Math.PI ? 1 : 0
  return `M ${x0} ${y0} A ${rx} ${ry} 0 ${large} 1 ${x1} ${y1} L ${ix1} ${iy1} A ${irx} ${iry} 0 ${large} 0 ${ix0} ${iy0} Z`
}
function shade(hex: string, f: number) {
  const n = parseInt(hex.slice(1), 16)
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v * f)))
  return `rgb(${c((n >> 16) & 255)},${c((n >> 8) & 255)},${c(n & 255)})`
}
export function Donut3D({ data, size = 260, depth = 22, center, sub }: { data: { label: string; value: number; color: string }[]; size?: number; depth?: number; center?: React.ReactNode; sub?: React.ReactNode }) {
  const [hover, setHover] = React.useState<number | null>(null)
  const total = data.reduce((a, d) => a + d.value, 0)
  const W = size; const cx = W / 2; const rx = W / 2 - 8; const ry = rx * 0.58; const cy = ry + 10
  const H = cy + ry + depth + 14
  let acc = -Math.PI / 2
  const slices = data.map((d, i) => { const a0 = acc; const a1 = acc + (d.value / total) * Math.PI * 2; acc = a1; return { ...d, a0, a1, i } })
  return (
    <div className="relative" style={{ width: W }}>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full overflow-visible">
        <ellipse cx={cx} cy={cy + depth + 8} rx={rx} ry={ry} fill="rgba(0,0,0,.35)" style={{ filter: 'blur(10px)' }} />
        {Array.from({ length: depth }).map((_, k) => (
          <g key={k} transform={`translate(0 ${depth - k})`}>
            {slices.map((s) => {
              const lift = hover === s.i ? -8 : 0
              const mid = (s.a0 + s.a1) / 2
              return <path key={s.i} d={sector(cx + Math.cos(mid) * (hover === s.i ? 6 : 0), cy + lift * 0.5 + Math.sin(mid) * (hover === s.i ? 4 : 0), rx, ry, rx * 0.56, ry * 0.56, s.a0, s.a1)} fill={shade(s.color, 0.45 + (k / depth) * 0.2)} />
            })}
          </g>
        ))}
        {slices.map((s) => {
          const mid = (s.a0 + s.a1) / 2
          const isH = hover === s.i
          return (
            <motion.path
              key={s.i}
              initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 + s.i * 0.08, type: 'spring', stiffness: 120, damping: 14 }}
              style={{ transformOrigin: `${cx}px ${cy}px`, cursor: 'pointer' }}
              d={sector(cx + Math.cos(mid) * (isH ? 6 : 0), cy + (isH ? -4 : 0) + Math.sin(mid) * (isH ? 4 : 0), rx, ry, rx * 0.56, ry * 0.56, s.a0, s.a1)}
              fill={s.color} stroke="rgba(255,255,255,.18)" strokeWidth={1}
              onMouseEnter={() => setHover(s.i)} onMouseLeave={() => setHover(null)}
            />
          )
        })}
        <ellipse cx={cx} cy={cy} rx={rx * 0.56} ry={ry * 0.56} fill="none" stroke="rgba(255,255,255,.12)" />
      </svg>
      <div className="pointer-events-none absolute inset-x-0 grid place-items-center text-center" style={{ top: cy - 26 }}>
        <div>
          <div className="mono text-xl font-bold leading-none">{hover !== null ? `${Math.round((data[hover]!.value / total) * 100)}%` : center}</div>
          <div className="mt-1 text-[10px] font-bold uppercase tracking-wider text-muted">{hover !== null ? data[hover]!.label : sub}</div>
        </div>
      </div>
    </div>
  )
}

/* ───────── isometric branch map with 3D revenue pillars ───────── */
export function BranchCity({ items, height = 300, onPick, active }: { items: { id: string; name: string; value: number; x: number; y: number; hue: number; warehouse?: boolean }[]; height?: number; onPick?: (id: string) => void; active?: string }) {
  const W = 640; const H = height
  const max = Math.max(...items.map((i) => i.value || 1))
  const iso = (x: number, y: number) => { const X = (x - 50) / 50; const Y = (y - 50) / 50; return [W / 2 + (X - Y) * 150, H / 2 + 30 + (X + Y) * 62] as const }
  const plate = [iso(0, 0), iso(100, 0), iso(100, 100), iso(0, 100)]
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full overflow-visible">
      <defs>
        <linearGradient id="plate" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="rgba(233,67,18,.20)" /><stop offset="100%" stopColor="rgba(188,0,7,.05)" /></linearGradient>
        <radialGradient id="pin-glow"><stop offset="0%" stopColor="#FC8321" stopOpacity=".8" /><stop offset="100%" stopColor="#FC8321" stopOpacity="0" /></radialGradient>
      </defs>
      <path d={`M ${plate.map((p) => p.join(' ')).join(' L ')} Z`} fill="url(#plate)" stroke="var(--line-strong)" />
      <path d={`M ${plate[3]![0]} ${plate[3]![1]} L ${plate[2]![0]} ${plate[2]![1]} L ${plate[2]![0]} ${plate[2]![1] + 14} L ${plate[3]![0]} ${plate[3]![1] + 14} Z`} fill="rgba(120,10,0,.55)" />
      <path d={`M ${plate[1]![0]} ${plate[1]![1]} L ${plate[2]![0]} ${plate[2]![1]} L ${plate[2]![0]} ${plate[2]![1] + 14} L ${plate[1]![0]} ${plate[1]![1] + 14} Z`} fill="rgba(70,5,0,.65)" />
      {Array.from({ length: 9 }).map((_, k) => {
        const t = (k + 1) * 10
        const a = iso(t, 0); const b = iso(t, 100); const c = iso(0, t); const d = iso(100, t)
        return <g key={k} stroke="var(--grid-line)" strokeWidth={1}><line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} /><line x1={c[0]} y1={c[1]} x2={d[0]} y2={d[1]} /></g>
      })}
      {[...items].sort((a, b) => a.x + a.y - (b.x + b.y)).map((it, i) => {
        const [px, py] = iso(it.x, it.y)
        const h = it.warehouse ? 60 : 30 + (it.value / max) * 140
        const rx = 18; const ry = 9
        const isA = active === it.id
        const c1 = `hsl(${it.hue + 20} 95% 60%)`; const c2 = `hsl(${it.hue} 92% 40%)`; const c3 = `hsl(${it.hue} 90% 24%)`
        return (
          <g key={it.id} onClick={() => onPick?.(it.id)} style={{ cursor: 'pointer' }}>
            <ellipse cx={px} cy={py} rx={rx * 2.6} ry={ry * 2.6} fill="url(#pin-glow)" opacity={isA ? 1 : 0.5} />
            <motion.g initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ delay: 0.2 + i * 0.1, type: 'spring', stiffness: 80, damping: 12 }} style={{ transformOrigin: `${px}px ${py}px`, transformBox: 'view-box' }}>
              <path d={`M ${px - rx} ${py} L ${px - rx} ${py - h} A ${rx} ${ry} 0 0 0 ${px + rx} ${py - h} L ${px + rx} ${py} A ${rx} ${ry} 0 0 1 ${px - rx} ${py} Z`} fill={it.warehouse ? 'hsl(210 50% 30%)' : c2} />
              <path d={`M ${px} ${py + ry} L ${px} ${py - h + ry} A ${rx} ${ry} 0 0 0 ${px + rx} ${py - h} L ${px + rx} ${py} A ${rx} ${ry} 0 0 1 ${px} ${py + ry} Z`} fill={it.warehouse ? 'hsl(210 50% 20%)' : c3} />
              <ellipse cx={px} cy={py - h} rx={rx} ry={ry} fill={it.warehouse ? 'hsl(205 80% 65%)' : c1} stroke={isA ? '#fff' : 'rgba(255,255,255,.3)'} strokeWidth={isA ? 2 : 1} />
              {Array.from({ length: Math.floor(h / 14) }).map((_, k) => <line key={k} x1={px - rx + 4} x2={px - 2} y1={py - 8 - k * 14} y2={py - 8 - k * 14 + 2} stroke="rgba(255,220,180,.25)" strokeWidth={2} />)}
            </motion.g>
            <motion.g initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 + i * 0.1 }}>
              <rect x={px - 62} y={py - h - 44} width={124} height={30} rx={9} fill="var(--surface-2)" stroke={isA ? '#FC8321' : 'var(--line-strong)'} />
              <text x={px} y={py - h - 31} textAnchor="middle" fontSize="10.5" fontWeight={700} fill="var(--fg)">{it.name}</text>
              <text x={px} y={py - h - 19} textAnchor="middle" fontSize="10" className="mono" fill="#FC8321">{it.warehouse ? 'WAREHOUSE' : `$${(it.value / 1000).toFixed(1)}k`}</text>
            </motion.g>
          </g>
        )
      })}
    </svg>
  )
}

/* ───────── liquid tank gauge ───────── */
export function Tank({ value, label, sub, tone = 'brand', height = 150 }: { value: number; label: React.ReactNode; sub?: React.ReactNode; tone?: 'brand' | 'success' | 'warning' | 'danger' | 'info'; height?: number }) {
  const col = { brand: ['#FC8321', '#BC0007'], success: ['#4BF0B8', '#0B7A55'], warning: ['#FFD98A', '#C27803'], danger: ['#FF9AAB', '#B5163A'], info: ['#8DB8FF', '#2350B8'] }[tone]
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative w-[84px] overflow-hidden rounded-[26px] border border-line-strong bg-surface-3" style={{ height, boxShadow: 'inset 0 6px 16px rgba(0,0,0,.35), 0 2px 0 var(--slab-edge), 0 4px 0 var(--slab-edge-2)' }}>
        <motion.div className="absolute inset-x-0 bottom-0" initial={{ height: 0 }} animate={{ height: `${value}%` }} transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }} style={{ background: `linear-gradient(180deg, ${col[0]}, ${col[1]})` }}>
          <div className="tank-wave absolute -top-3 left-0 h-6 w-[200%]" style={{ ['--wc' as string]: col[0] }} />
        </motion.div>
        <div className="absolute inset-y-0 left-2 w-2 rounded-full bg-white/15" />
        <div className="absolute inset-0 grid place-items-center"><span className="mono text-lg font-bold text-white drop-shadow-[0_2px_4px_rgba(0,0,0,.6)]">{value}%</span></div>
      </div>
      <div className="text-center leading-tight"><div className="text-xs font-semibold">{label}</div>{sub && <div className="mono text-[10px] text-muted">{sub}</div>}</div>
    </div>
  )
}

/* ───────── 3D podium ───────── */
export function Podium({ items }: { items: { name: string; value: string; emoji: string; sub?: string }[] }) {
  const order = [1, 0, 2]
  const hs = [150, 112, 86]
  const medals = ['🥇', '🥈', '🥉']
  return (
    <div className="flex items-end justify-center gap-3 pt-6" style={{ perspective: 900 }}>
      {order.map((idx, k) => {
        const it = items[idx]
        if (!it) return null
        return (
          <motion.div key={idx} initial={{ opacity: 0, y: 40, rotateX: 30 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ delay: 0.15 * k, type: 'spring', stiffness: 110, damping: 14 }} className="flex w-[30%] flex-col items-center">
            <motion.div animate={{ y: [0, -6, 0] }} transition={{ duration: 3 + idx, repeat: Infinity, ease: 'easeInOut' }} className="mb-2 text-4xl drop-shadow-[0_10px_10px_rgba(0,0,0,.4)]">{it.emoji}</motion.div>
            <div className="relative z-10 mb-8 w-full truncate text-center text-xs font-semibold">{it.name}</div>
            <div className="relative w-full" style={{ height: hs[idx] }}>
              <div className="absolute inset-x-0 top-0 h-4 -translate-y-full rounded-t-xl" style={{ background: 'linear-gradient(180deg,#FFC08A,#FC8321)', transform: 'translateY(-100%) skewX(-20deg)', transformOrigin: 'bottom', marginLeft: 8 }} />
              <div className="absolute inset-0 rounded-b-md rounded-tl-md" style={{ background: idx === 0 ? 'linear-gradient(180deg,#F36A19,#BC0007)' : idx === 1 ? 'linear-gradient(180deg,#E94312,#8a0005)' : 'linear-gradient(180deg,#D8170B,#6a0004)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,.35), 0 20px 30px -10px rgba(188,0,7,.6)' }}>
                <div className="flex h-full flex-col items-center justify-start gap-1 pt-3 text-white">
                  <span className="text-xl">{medals[idx]}</span>
                  <span className="mono text-sm font-bold">{it.value}</span>
                  {it.sub && <span className="text-[10px] opacity-80">{it.sub}</span>}
                </div>
              </div>
              <div className="absolute -right-2 top-0 bottom-0 w-2 rounded-r-sm" style={{ background: 'linear-gradient(180deg,#8a0005,#3d0002)', transform: 'skewY(-40deg)', transformOrigin: 'left top' }} />
            </div>
          </motion.div>
        )
      })}
    </div>
  )
}

/* ───────── coin stacks (cash vs mobile money) ───────── */
export function CoinStacks({ items, height = 200 }: { items: { label: string; value: number; color: string }[]; height?: number }) {
  const max = Math.max(...items.map((i) => i.value))
  const W = 120 * items.length
  return (
    <svg viewBox={`0 0 ${W} ${height + 40}`} className="w-full overflow-visible">
      {items.map((it, i) => {
        const n = Math.max(2, Math.round((it.value / max) * 16))
        const cx = 60 + i * 120; const base = height
        return (
          <g key={it.label}>
            <ellipse cx={cx} cy={base + 6} rx={42} ry={12} fill="rgba(0,0,0,.35)" style={{ filter: 'blur(6px)' }} />
            {Array.from({ length: n }).map((_, k) => (
              <motion.g key={k} initial={{ opacity: 0, y: -60 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.15 + k * 0.04, type: 'spring', stiffness: 200, damping: 16 }}>
                <path d={`M ${cx - 34} ${base - k * 10} v 6 a 34 11 0 0 0 68 0 v -6`} fill={shade(it.color, 0.55)} />
                <ellipse cx={cx} cy={base - k * 10} rx={34} ry={11} fill={it.color} stroke="rgba(255,255,255,.35)" />
                {k === n - 1 && <ellipse cx={cx} cy={base - k * 10} rx={24} ry={7} fill="none" stroke="rgba(255,255,255,.5)" strokeDasharray="3 3" />}
              </motion.g>
            ))}
            <text x={cx} y={base + 30} textAnchor="middle" fontSize="11" fontWeight={700} fill="var(--fg-2)">{it.label}</text>
            <text x={cx} y={base - n * 10 - 10} textAnchor="middle" fontSize="12" fontWeight={800} className="mono" fill={it.color}>${(it.value / 1000).toFixed(1)}k</text>
          </g>
        )
      })}
    </svg>
  )
}

/* ───────── barcode (visual Code-128-like) ───────── */
export function Barcode({ value, height = 46, className }: { value: string; height?: number; className?: string }) {
  const bars: number[] = []
  for (const ch of `*${value}*`) { const c = ch.charCodeAt(0); for (let k = 0; k < 4; k++) bars.push(((c >> k) & 3) + 1) }
  let x = 0
  const rects = bars.map((w, i) => { const r = { x, w, on: i % 2 === 0 }; x += w; return r })
  return (
    <svg viewBox={`0 0 ${x} ${height}`} preserveAspectRatio="none" className={cn('w-full', className)} style={{ height }}>
      <rect width={x} height={height} fill="#fff" />
      {rects.filter((r) => r.on).map((r, i) => <rect key={i} x={r.x} y={0} width={r.w} height={height} fill="#111" />)}
    </svg>
  )
}

/* ───────── heatmap ───────── */
export function Heatmap({ rows, cols }: { rows: { d: string; v: number[] }[]; cols: string[] }) {
  const max = Math.max(...rows.flatMap((r) => r.v))
  return (
    <div className="overflow-x-auto">
      <div className="inline-grid min-w-full gap-1" style={{ gridTemplateColumns: `34px repeat(${cols.length}, minmax(12px,1fr))` }}>
        <div />
        {cols.map((c) => <div key={c} className="mono text-center text-[9px] text-muted">{c}</div>)}
        {rows.map((r, ri) => (
          <React.Fragment key={r.d}>
            <div className="text-[11px] font-semibold text-muted">{r.d}</div>
            {r.v.map((v, i) => {
              const t = v / max
              return <motion.div key={i} initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: (ri * r.v.length + i) * 0.004 }} title={`${r.d} ${cols[i]} · ${v} sales`} className="aspect-square rounded-[6px] transition-transform hover:scale-125" style={{ background: `rgba(${Math.round(188 + t * 64)},${Math.round(t * 131)},${Math.round(7 + t * 26)},${0.12 + t * 0.88})`, boxShadow: t > 0.7 ? '0 0 12px rgba(252,131,33,.6), inset 0 1px 0 rgba(255,255,255,.3)' : 'inset 0 1px 0 rgba(255,255,255,.08)' }} />
            })}
          </React.Fragment>
        ))}
      </div>
    </div>
  )
}

/* ───────── 3D flip stat (front/back) ───────── */
export function FlipStat({ front, back, className }: { front: React.ReactNode; back: React.ReactNode; className?: string }) {
  const [f, setF] = React.useState(false)
  return (
    <div className={cn('relative h-full cursor-pointer', className)} style={{ perspective: 1000 }} onClick={() => setF(!f)}>
      <motion.div animate={{ rotateY: f ? 180 : 0 }} transition={{ type: 'spring', stiffness: 120, damping: 16 }} className="relative h-full" style={{ transformStyle: 'preserve-3d' }}>
        <div className="slab h-full p-5" style={{ backfaceVisibility: 'hidden' }}>{front}</div>
        <div className="slab absolute inset-0 p-5" style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}>{back}</div>
      </motion.div>
    </div>
  )
}
