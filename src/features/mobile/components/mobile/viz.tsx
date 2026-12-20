import * as React from 'react'
import { motion } from 'framer-motion'
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid, ReferenceLine } from 'recharts'
import { ChartTooltip } from '@mobile/components/three'

/* ───────── 3D pie: same SVG layered to fake thickness, tilted in CSS ───────── */
function arc(cx: number, cy: number, r: number, ir: number, a0: number, a1: number) {
  const p = (a: number, rr: number) => [cx + rr * Math.cos(a), cy + rr * Math.sin(a)]
  const [x0, y0] = p(a0, r), [x1, y1] = p(a1, r), [x2, y2] = p(a1, ir), [x3, y3] = p(a0, ir)
  const large = a1 - a0 > Math.PI ? 1 : 0
  return `M${x0} ${y0} A${r} ${r} 0 ${large} 1 ${x1} ${y1} L${x2} ${y2} A${ir} ${ir} 0 ${large} 0 ${x3} ${y3} Z`
}
export function Pie3D({ data, size = 170, depth = 14, center }: { data: { v: number; color: string; label: string }[]; size?: number; depth?: number; center?: React.ReactNode }) {
  const [hover, setHover] = React.useState<number | null>(null)
  const total = data.reduce((a, d) => a + d.v, 0)
  let acc = -Math.PI / 2
  const slices = data.map((d, i) => { const a0 = acc; const a1 = acc + (d.v / total) * Math.PI * 2; acc = a1; return { ...d, a0, a1, i } })
  const c = size / 2
  const layer = (dark: boolean, key: React.Key, dy: number) => (
    <svg key={key} width={size} height={size} className="absolute left-0" style={{ top: dy }}>
      {slices.map((s) => {
        const mid = (s.a0 + s.a1) / 2
        const off = hover === s.i ? 7 : 0
        return (
          <path key={s.i} d={arc(c, c, c - 8, c * 0.5, s.a0 + 0.012, s.a1 - 0.012)} fill={s.color} transform={`translate(${Math.cos(mid) * off} ${Math.sin(mid) * off})`}
            style={{ filter: dark ? 'brightness(.45) saturate(1.2)' : undefined, transition: 'transform .25s' }}
            onMouseEnter={dark ? undefined : () => setHover(s.i)} onMouseLeave={dark ? undefined : () => setHover(null)} onClick={dark ? undefined : () => setHover(hover === s.i ? null : s.i)} />
        )
      })}
    </svg>
  )
  return (
    <div className="relative" style={{ width: size, height: size * 0.62 + depth }}>
      <div className="absolute left-0 top-0" style={{ width: size, height: size, transform: `scaleY(.6)`, transformOrigin: 'top' }}>
        {Array.from({ length: depth }).map((_, i) => layer(true, i, depth - i))}
        {layer(false, 'top', 0)}
      </div>
      {center && <div className="pointer-events-none absolute left-0 right-0 grid place-items-center" style={{ top: size * 0.3 - 18 }}>{hover !== null ? <div className="text-center"><div className="mono text-lg font-black">{slices[hover]!.v}%</div><div className="text-[10px] font-bold text-muted">{slices[hover]!.label}</div></div> : center}</div>}
    </div>
  )
}

/* ───────── hourly pulse chart: today vs yesterday ───────── */
export function PulseChart({ data, height = 160, nowLabel }: { data: { h: string; today: number | null; yesterday: number }[]; height?: number; nowLabel?: string }) {
  const last = [...data].reverse().find((d) => d.today !== null)
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 10, right: 4, left: -22, bottom: 0 }}>
        <defs>
          <linearGradient id="pulse-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#FC8321" stopOpacity={0.55} /><stop offset="100%" stopColor="#BC0007" stopOpacity={0} /></linearGradient>
          <filter id="pulse-glow"><feGaussianBlur stdDeviation="3" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        </defs>
        <CartesianGrid vertical={false} strokeDasharray="3 6" />
        <XAxis dataKey="h" tickLine={false} axisLine={false} interval={2} tickFormatter={(v: string) => v.replace(':00', '')} />
        <YAxis tickLine={false} axisLine={false} tickFormatter={(v: number) => `${Math.round(v / 100) / 10}k`} />
        <Tooltip content={<ChartTooltip money />} />
        <Area type="monotone" dataKey="yesterday" name="Shalay" stroke="var(--muted)" strokeDasharray="4 4" strokeWidth={1.5} fill="transparent" dot={false} />
        <Area type="monotone" dataKey="today" name="Maanta" stroke="#FC8321" strokeWidth={3} fill="url(#pulse-g)" filter="url(#pulse-glow)" dot={false} activeDot={{ r: 5, fill: '#FC8321', stroke: '#fff', strokeWidth: 2 }} />
        {last && <ReferenceLine x={last.h} stroke="#FC8321" strokeDasharray="2 3" label={{ value: nowLabel ?? 'now', position: 'top', fill: '#FC8321', fontSize: 10 }} />}
      </AreaChart>
    </ResponsiveContainer>
  )
}

/* ───────── 3D race bars (extruded horizontal) ───────── */
export function RaceBars({ rows }: { rows: { label: string; v: number; target: number; color: string; sub?: string }[] }) {
  const max = Math.max(...rows.map((r) => Math.max(r.v, r.target)))
  return (
    <div className="space-y-3.5">
      {rows.map((r, i) => {
        const w = (r.v / max) * 100
        const tw = (r.target / max) * 100
        return (
          <div key={r.label}>
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="flex items-center gap-2 font-bold"><span className="mono grid size-5 place-items-center rounded-md bg-surface-3 text-[10px]">{i + 1}</span>{r.label}</span>
              <span className="mono font-bold">${r.v.toLocaleString()}<span className="font-normal text-muted"> / {Math.round((r.v / r.target) * 100)}%</span></span>
            </div>
            <div className="relative h-4">
              <div className="absolute inset-0 rounded-md bg-surface-3 shadow-[inset_0_2px_4px_rgba(0,0,0,.35)]" />
              <motion.div initial={{ width: 0 }} animate={{ width: `${w}%` }} transition={{ delay: 0.1 + i * 0.08, duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-y-0 left-0 rounded-md"
                style={{ background: `linear-gradient(180deg, ${r.color}, color-mix(in oklab, ${r.color} 55%, #3d0002))`, boxShadow: `inset 0 1px 0 rgba(255,255,255,.45), 0 1px 0 color-mix(in oklab, ${r.color} 40%, #000), 0 2px 0 color-mix(in oklab, ${r.color} 30%, #000), 0 3px 0 color-mix(in oklab, ${r.color} 22%, #000), 0 8px 14px -6px ${r.color}` }} />
              <div className="absolute -inset-y-1 w-0.5 rounded bg-fg/70" style={{ left: `${tw}%` }} title="target" />
            </div>
          </div>
        )
      })}
    </div>
  )
}

/* ───────── 3D coin orb with orbit rings ───────── */
export function CoinOrb({ size = 110, children }: { size?: number; children?: React.ReactNode }) {
  return (
    <div className="relative" style={{ width: size, height: size, perspective: 500 }}>
      <div className="absolute inset-[-14%] rounded-full border border-accent/30" style={{ transform: 'rotateX(72deg)', animation: 'spinA 9s linear infinite' }} />
      <div className="absolute inset-[-4%] rounded-full border border-dashed border-brand/50" style={{ transform: 'rotateY(70deg)', animation: 'spinB 7s linear infinite' }} />
      <div className="coin-3d core-pulse absolute inset-[12%] grid place-items-center text-white">{children}</div>
    </div>
  )
}

/* ───────── semicircle speedometer ───────── */
export function Speedo({ value, size = 150, label }: { value: number; size?: number; label?: React.ReactNode }) {
  const r = size / 2 - 12
  const c = Math.PI * r
  const v = Math.min(value, 120)
  const ang = -90 + (v / 120) * 180
  return (
    <div className="relative" style={{ width: size, height: size / 2 + 26 }}>
      <svg width={size} height={size / 2 + 12} className="overflow-visible">
        <defs><linearGradient id="sp-g" x1="0" x2="1"><stop offset="0%" stopColor="#BC0007" /><stop offset="60%" stopColor="#FC8321" /><stop offset="100%" stopColor="#22D39A" /></linearGradient></defs>
        <path d={`M12 ${size / 2} A${r} ${r} 0 0 1 ${size - 12} ${size / 2}`} fill="none" stroke="var(--surface-3)" strokeWidth={14} strokeLinecap="round" />
        <motion.path d={`M12 ${size / 2} A${r} ${r} 0 0 1 ${size - 12} ${size / 2}`} fill="none" stroke="url(#sp-g)" strokeWidth={14} strokeLinecap="round" strokeDasharray={c} initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c - (v / 120) * c }} transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }} style={{ filter: 'drop-shadow(0 0 6px rgba(252,131,33,.6))' }} />
        {Array.from({ length: 13 }).map((_, i) => { const a = Math.PI + (i / 12) * Math.PI; return <line key={i} x1={size / 2 + Math.cos(a) * (r - 14)} y1={size / 2 + Math.sin(a) * (r - 14)} x2={size / 2 + Math.cos(a) * (r - 20)} y2={size / 2 + Math.sin(a) * (r - 20)} stroke="var(--muted)" strokeWidth={i % 3 === 0 ? 2 : 1} /> })}
      </svg>
      <motion.div className="absolute left-1/2 origin-bottom" style={{ bottom: 26, width: 4, height: r - 18, marginLeft: -2 }} initial={{ rotate: -90 }} animate={{ rotate: ang }} transition={{ type: 'spring', stiffness: 50, damping: 9, delay: 0.2 }}>
        <div className="h-full w-full rounded-full bg-gradient-to-t from-fg to-accent shadow-[0_0_10px_rgba(252,131,33,.8)]" />
      </motion.div>
      <div className="absolute left-1/2 size-5 -translate-x-1/2 rounded-full bg-brand-gradient shadow-[0_2px_0_#7f0005,0_0_0_4px_var(--surface-2)]" style={{ bottom: 18 }} />
      {label && <div className="absolute inset-x-0 bottom-[-6px] text-center">{label}</div>}
    </div>
  )
}

/* ───────── isometric stacked cubes (stock value per location) ───────── */
export function CubeCity({ data }: { data: { label: string; v: number; color: string }[] }) {
  const max = Math.max(...data.map((d) => d.v))
  const W = 340, H = 190, s = 22
  const cos = Math.cos(Math.PI / 6)
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full overflow-visible">
      {data.map((d, i) => {
        const n = Math.max(1, Math.round((d.v / max) * 6))
        const cx = 40 + i * ((W - 80) / (data.length - 1))
        const base = H - 36
        return (
          <g key={d.label}>
            <ellipse cx={cx} cy={base + s * 0.5 + 4} rx={s * cos + 6} ry={s * 0.5} fill="rgba(0,0,0,.35)" />
            {Array.from({ length: n }).map((_, k) => {
              const y = base - k * s
              const top = `M${cx} ${y - s - s / 2} L${cx + s * cos} ${y - s} L${cx} ${y - s + s / 2} L${cx - s * cos} ${y - s} Z`
              const left = `M${cx - s * cos} ${y - s} L${cx} ${y - s + s / 2} L${cx} ${y + s / 2} L${cx - s * cos} ${y} Z`
              const right = `M${cx + s * cos} ${y - s} L${cx} ${y - s + s / 2} L${cx} ${y + s / 2} L${cx + s * cos} ${y} Z`
              return (
                <motion.g key={k} initial={{ opacity: 0, y: -40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.08 + k * 0.07, type: 'spring', stiffness: 200, damping: 14 }}>
                  <path d={left} fill={d.color} style={{ filter: 'brightness(.75)' }} />
                  <path d={right} fill={d.color} style={{ filter: 'brightness(.5)' }} />
                  <path d={top} fill={d.color} style={{ filter: 'brightness(1.2)' }} />
                  <path d={`M${cx - s * cos * 0.5} ${y - s * 0.75} L${cx + s * cos * 0.5} ${y - s * 1.25}`} stroke="rgba(255,255,255,.35)" strokeWidth={1.5} />
                </motion.g>
              )
            })}
            <text x={cx} y={base - n * s - s - 6} textAnchor="middle" fontSize="11" fontWeight={800} className="mono" fill="var(--fg)">${Math.round(d.v / 1000)}k</text>
            <text x={cx} y={H - 4} textAnchor="middle" fontSize="9.5" fontWeight={700} fill="var(--muted)">{d.label}</text>
          </g>
        )
      })}
    </svg>
  )
}

/* ───────── cash waterfall (3D) ───────── */
export function Waterfall({ rows }: { rows: { k: string; v: number; type: 'base' | 'in' | 'out' | 'total' }[] }) {
  let run = 0
  const bars = rows.map((r) => {
    if (r.type === 'base' || r.type === 'total') { run = r.v; return { ...r, from: 0, to: r.v } }
    const from = run; run += r.v; return { ...r, from, to: run }
  })
  const lo = Math.min(...bars.filter((b) => b.type !== 'base' && b.type !== 'total').map((b) => Math.min(b.from, b.to))) * 0.97
  const hi = Math.max(...bars.map((b) => Math.max(b.from, b.to))) * 1.005
  const H = 150
  const y = (v: number) => H - ((Math.max(v, lo) - lo) / (hi - lo)) * H
  const color = { base: '#9C7F77', in: '#22D39A', out: '#FF4D6A', total: '#FC8321' }
  return (
    <div className="flex items-end gap-2" style={{ height: H + 34 }}>
      {bars.map((b, i) => {
        const top = y(Math.max(b.from, b.to))
        const h = Math.max(4, y(Math.min(b.from, b.to)) - top)
        return (
          <div key={b.k} className="relative flex h-full flex-1 flex-col items-center">
            <div className="relative w-full" style={{ height: H }}>
              <motion.div initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ delay: i * 0.09, type: 'spring', stiffness: 120, damping: 16 }} className="absolute inset-x-0.5 origin-bottom rounded-md"
                style={{ top, height: h, background: `linear-gradient(90deg, ${color[b.type]}, color-mix(in oklab, ${color[b.type]} 50%, #000))`, boxShadow: `inset 0 1px 0 rgba(255,255,255,.4), 3px 3px 0 color-mix(in oklab, ${color[b.type]} 35%, #000), 0 10px 16px -8px ${color[b.type]}` }} />
              <div className="absolute inset-x-0 text-center mono text-[9px] font-bold" style={{ top: top - 14, color: color[b.type] }}>{b.type === 'base' || b.type === 'total' ? `${Math.round(b.v / 1000)}k` : `${b.v > 0 ? '+' : '−'}${Math.abs(b.v) >= 1000 ? (Math.abs(b.v) / 1000).toFixed(1) + 'k' : Math.abs(b.v)}`}</div>
            </div>
            <div className="mt-2 w-full truncate text-center text-[9px] font-bold text-muted">{b.k}</div>
          </div>
        )
      })}
    </div>
  )
}
