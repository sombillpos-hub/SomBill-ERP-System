import * as React from 'react'
import { motion } from 'framer-motion'
import { cn, fmtUSD, initials } from '@accountant/lib/utils'

/* ───────── Isometric carton stack (pure SVG) ───────── */
export function CartonStack({ count, max = 15, size = 26, className, label }: { count: number; max?: number; size?: number; className?: string; label?: React.ReactNode }) {
  const n = Math.min(count, max)
  const per = 5
  const cols = Math.min(per, Math.max(1, n))
  const rows = Math.ceil(n / per)
  const w = size, h = size * 0.58, d = size * 0.78
  const W = cols * w * 0.92 + d + 20
  const H = rows * d + h + 30
  const boxes = Array.from({ length: n }).map((_, i) => ({ i, col: i % per, row: Math.floor(i / per) }))
  return (
    <div className={cn('relative', className)}>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ maxHeight: H * 1.6 }}>
        <ellipse cx={W / 2} cy={H - 8} rx={W / 2.2} ry={6} fill="rgba(0,0,0,.35)" />
        {boxes.map(({ i, col, row }) => {
          const x = 10 + col * w * 0.92
          const y = H - 14 - (row + 1) * d
          return (
            <motion.g key={i} initial={{ y: -60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.04, type: 'spring', stiffness: 260, damping: 18 }}>
              {/* front */}
              <rect x={x} y={y + h * 0.5} width={w} height={d} fill="#C9823F" stroke="#7a4a1c" strokeWidth={0.6} />
              {/* top */}
              <polygon points={`${x},${y + h * 0.5} ${x + h * 0.6},${y} ${x + w + h * 0.6},${y} ${x + w},${y + h * 0.5}`} fill="#E3A866" stroke="#7a4a1c" strokeWidth={0.6} />
              {/* side */}
              <polygon points={`${x + w},${y + h * 0.5} ${x + w + h * 0.6},${y} ${x + w + h * 0.6},${y + d} ${x + w},${y + d + h * 0.5}`} fill="#9E6230" stroke="#7a4a1c" strokeWidth={0.6} />
              {/* tape */}
              <rect x={x + w * 0.42} y={y + h * 0.5} width={w * 0.16} height={d * 0.45} fill="#E94312" opacity={0.85} />
              <polygon points={`${x + w * 0.42},${y + h * 0.5} ${x + w * 0.42 + h * 0.6},${y} ${x + w * 0.58 + h * 0.6},${y} ${x + w * 0.58},${y + h * 0.5}`} fill="#FC8321" opacity={0.9} />
            </motion.g>
          )
        })}
      </svg>
      {count > max && <span className="mono absolute right-1 top-0 rounded-md bg-accent/20 px-1.5 text-[10px] font-bold text-accent">+{count - max}</span>}
      {label && <div className="mt-1 text-center text-xs text-muted">{label}</div>}
    </div>
  )
}

/* ───────── 3D funnel (stacked elliptical layers) ───────── */
export function Funnel3D({ stages, height = 300 }: { stages: { label: string; value: number; count?: number; color: string }[]; height?: number }) {
  const W = 360
  const layer = (height - 30) / stages.length
  const maxW = W - 40
  return (
    <svg viewBox={`0 0 ${W + 150} ${height}`} className="w-full" style={{ maxHeight: height }}>
      <defs>
        {stages.map((s, i) => (
          <linearGradient key={i} id={`fn-${i}`} x1="0" x2="1">
            <stop offset="0%" stopColor={s.color} stopOpacity={0.55} />
            <stop offset="45%" stopColor={s.color} />
            <stop offset="100%" stopColor={s.color} stopOpacity={0.5} />
          </linearGradient>
        ))}
      </defs>
      {stages.map((s, i) => {
        const top = maxW * (1 - i * (0.62 / stages.length))
        const bot = maxW * (1 - (i + 1) * (0.62 / stages.length))
        const y = 14 + i * layer
        const cx = W / 2
        const ry = 9
        return (
          <motion.g key={s.label} initial={{ opacity: 0, y: -30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.12, type: 'spring', stiffness: 120, damping: 16 }}>
            <path d={`M ${cx - top / 2} ${y} L ${cx - bot / 2} ${y + layer - 6} A ${bot / 2} ${ry} 0 0 0 ${cx + bot / 2} ${y + layer - 6} L ${cx + top / 2} ${y} Z`} fill={`url(#fn-${i})`} />
            <ellipse cx={cx} cy={y} rx={top / 2} ry={ry} fill={s.color} opacity={0.95} stroke="rgba(255,255,255,.35)" />
            <ellipse cx={cx} cy={y} rx={top / 2 - 6} ry={ry - 3} fill="rgba(0,0,0,.18)" />
            <text x={cx} y={y + layer / 2 + 6} textAnchor="middle" className="mono" style={{ fontSize: 15, fontWeight: 800, fill: '#fff', fontFamily: 'var(--font-mono)' }}>{fmtUSD(s.value)}</text>
            <line x1={cx + top / 2 + 4} y1={y + layer / 2} x2={W + 6} y2={y + layer / 2} stroke="var(--line-strong)" strokeDasharray="3 3" />
            <text x={W + 12} y={y + layer / 2 - 2} style={{ fontSize: 12, fontWeight: 700, fill: 'var(--fg)', fontFamily: 'var(--font-sans)' }}>{s.label}</text>
            {s.count !== undefined && <text x={W + 12} y={y + layer / 2 + 13} style={{ fontSize: 10.5, fill: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>{s.count} deals</text>}
          </motion.g>
        )
      })}
    </svg>
  )
}

/* ───────── Leaderboard race (extruded horizontal bars) ───────── */
export function RaceBars({ items }: { items: { name: string; value: number; target: number; hue: number; me?: boolean; sub?: string }[] }) {
  const max = Math.max(...items.map((i) => Math.max(i.value, i.target))) * 1.05
  const sorted = [...items].sort((a, b) => b.value - a.value)
  return (
    <div className="space-y-3">
      {sorted.map((it, i) => (
        <div key={it.name} className="flex items-center gap-3">
          <div className={cn('mono grid size-7 shrink-0 place-items-center rounded-lg text-xs font-black', i === 0 ? 'bg-[#FFD36A] text-[#5a3a00]' : i === 1 ? 'bg-[#D9DDE3] text-[#333]' : i === 2 ? 'bg-[#E0A06A] text-[#4a2200]' : 'bg-surface-3 text-muted')}>{i + 1}</div>
          <div className="grid size-8 shrink-0 place-items-center rounded-full text-[11px] font-bold text-white" style={{ background: `linear-gradient(145deg,hsl(${it.hue} 80% 60%),hsl(${it.hue} 70% 38%))` }}>{initials(it.name)}</div>
          <div className="min-w-0 flex-1">
            <div className="mb-1 flex items-center justify-between text-xs">
              <span className={cn('truncate font-semibold', it.me && 'text-accent')}>{it.name}{it.me && ' ★'}</span>
              <span className="mono text-muted">{fmtUSD(it.value)}</span>
            </div>
            <div className="relative h-4 rounded-md bg-surface-3 shadow-[inset_0_2px_4px_rgba(0,0,0,.25)]">
              <motion.div initial={{ width: 0 }} animate={{ width: `${(it.value / max) * 100}%` }} transition={{ duration: 1.2, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-y-0 left-0 rounded-md"
                style={{ background: it.me ? 'var(--sb-gradient)' : `linear-gradient(90deg,hsl(${it.hue} 60% 35%),hsl(${it.hue} 70% 55%))`, boxShadow: `inset 0 1px 0 rgba(255,255,255,.35), 0 3px 0 ${it.me ? '#7f0005' : `hsl(${it.hue} 60% 22%)`}` }} />
              <div className="absolute inset-y-[-3px] w-0.5 rounded bg-fg/70" style={{ left: `${(it.target / max) * 100}%` }} title="target" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

/* ───────── Floating 3D coin (commission) ───────── */
export function Coin3D({ value, size = 150 }: { value: string; size?: number }) {
  return (
    <div className="float-y relative" style={{ width: size, height: size, perspective: 600 }}>
      <motion.div animate={{ rotateY: [0, 360] }} transition={{ duration: 7, repeat: Infinity, ease: 'linear' }} className="relative size-full" style={{ transformStyle: 'preserve-3d' }}>
        {Array.from({ length: 10 }).map((_, i) => (
          <div key={i} className="absolute inset-0 rounded-full" style={{ transform: `translateZ(${i - 5}px)`, background: i === 9 || i === 0 ? undefined : '#B25A0C' }} />
        ))}
        <div className="absolute inset-0 grid place-items-center rounded-full" style={{ transform: 'translateZ(5px)', background: 'radial-gradient(circle at 35% 30%, #FFE3B0, #FC8321 45%, #E94312 75%, #8f2a00)', boxShadow: 'inset 0 0 0 6px rgba(255,255,255,.25), inset 0 -8px 16px rgba(0,0,0,.3), 0 0 50px rgba(252,131,33,.55)' }}>
          <div className="text-center leading-none text-white drop-shadow"><div className="text-[10px] font-bold uppercase tracking-[.2em] opacity-90">$</div><div className="mono text-xl font-black">{value}</div></div>
        </div>
        <div className="absolute inset-0 grid place-items-center rounded-full" style={{ transform: 'translateZ(-5px) rotateY(180deg)', background: 'radial-gradient(circle at 35% 30%, #FFE3B0, #FC8321 45%, #E94312 75%, #8f2a00)' }}>
          <div className="font-display text-lg font-black text-white">SomBill</div>
        </div>
      </motion.div>
    </div>
  )
}

/* ───────── credit utilisation gauge (half donut) ───────── */
export function CreditGauge({ used, limit, adding = 0, size = 200 }: { used: number; limit: number; adding?: number; size?: number }) {
  const r = size / 2 - 14
  const c = Math.PI * r
  const pctUsed = limit ? Math.min(1, used / limit) : used > 0 ? 1 : 0
  const pctAdd = limit ? Math.min(1 - pctUsed, adding / limit) : 0
  const over = used + adding > limit
  return (
    <div className="relative mx-auto" style={{ width: size, height: size / 2 + 26 }}>
      <svg width={size} height={size / 2 + 16} viewBox={`0 0 ${size} ${size / 2 + 16}`}>
        <defs><linearGradient id="cg" x1="0" x2="1"><stop offset="0%" stopColor="#22D39A" /><stop offset="60%" stopColor="#FFB547" /><stop offset="100%" stopColor="#FF4D6A" /></linearGradient></defs>
        <path d={`M 14 ${size / 2} A ${r} ${r} 0 0 1 ${size - 14} ${size / 2}`} fill="none" stroke="var(--surface-3)" strokeWidth={18} strokeLinecap="round" />
        <motion.path d={`M 14 ${size / 2} A ${r} ${r} 0 0 1 ${size - 14} ${size / 2}`} fill="none" stroke="url(#cg)" strokeWidth={18} strokeLinecap="round" strokeDasharray={c} initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - pctUsed) }} transition={{ duration: 1.1 }} />
        {adding > 0 && <motion.path d={`M 14 ${size / 2} A ${r} ${r} 0 0 1 ${size - 14} ${size / 2}`} fill="none" stroke={over ? '#FF4D6A' : '#FC8321'} strokeOpacity={0.55} strokeWidth={18} strokeDasharray={`0 ${c * pctUsed} ${c * pctAdd} ${c}`} animate={{ strokeDasharray: `0 ${c * pctUsed} ${c * pctAdd} ${c}` }} />}
      </svg>
      <div className="absolute inset-x-0 bottom-0 text-center leading-tight">
        <div className={cn('mono text-xl font-black', over ? 'text-danger' : 'text-fg')}>{limit ? Math.round(((used + adding) / limit) * 100) : '—'}%</div>
        <div className="text-[10px] text-muted">{fmtUSD(used + adding)} / {limit ? fmtUSD(limit) : 'cash only'}</div>
      </div>
    </div>
  )
}
