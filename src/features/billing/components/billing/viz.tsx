/* 3D visual pieces for the Subscription & Billing module (pure CSS/SVG, no WebGL). */
import * as React from 'react'
import { motion } from 'framer-motion'
import { Cpu, Nfc, Wifi, Landmark, CreditCard as CardIcon, Smartphone } from 'lucide-react'
import { provider, type MethodKind, type Plan } from '@billing/data/billing'
import { cn } from '@billing/lib/utils'

/* ───────── Plan crystal: a slowly turning 3D prism tinted with the plan colour ───────── */
export function PlanCrystal({ plan, size = 150, label }: { plan: Plan; size?: number; label?: React.ReactNode }) {
  const faces = 6
  const r = size * 0.32
  const h = size * 0.62
  const w = 2 * r * Math.tan(Math.PI / faces)
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size, perspective: 700 }}>
      <div className="absolute bottom-1 h-6 w-3/4 rounded-[50%] blur-md" style={{ background: `radial-gradient(closest-side, ${plan.color}aa, transparent)` }} />
      <div className="crystal-spin relative" style={{ width: w, height: h, transformStyle: 'preserve-3d' }}>
        {Array.from({ length: faces }, (_, i) => (
          <div key={i} className="absolute inset-0 rounded-[3px] border border-white/25" style={{
            transform: `rotateY(${(360 / faces) * i}deg) translateZ(${r}px)`,
            background: `linear-gradient(${160 + i * 25}deg, rgba(255,255,255,${0.55 - i * 0.06}), ${plan.color}dd 45%, #3a0002 120%)`,
            boxShadow: `inset 0 0 18px rgba(255,255,255,.18)`,
            backfaceVisibility: 'visible',
          }} />
        ))}
        <div className="absolute left-1/2 top-0 size-0" style={{ transform: `translateX(-50%) translateY(-${h * 0.02}px) rotateX(90deg)` }} />
      </div>
      <div className="absolute inset-0 grid place-items-center">
        <div className="core-pulse size-8 rounded-full" style={{ background: `radial-gradient(circle at 35% 30%, #fff, ${plan.color} 55%, transparent 72%)`, filter: 'blur(1px)', opacity: 0.9 }} />
      </div>
      {label && <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap">{label}</div>}
    </div>
  )
}

/* ───────── Usage orb: liquid-filled sphere showing % of a plan limit ───────── */
export function UsageOrb({ value, max, size = 120, label, sub }: { value: number; max: number | null; size?: number; label: React.ReactNode; sub?: React.ReactNode }) {
  const pct = max === null ? 18 : Math.min(100, (value / max) * 100)
  const tone = max === null ? '#22D39A' : pct >= 95 ? '#FF4D6A' : pct >= 80 ? '#FFB547' : '#FC8321'
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative overflow-hidden rounded-full" style={{ width: size, height: size, background: 'radial-gradient(circle at 30% 25%, rgba(255,255,255,.18), rgba(0,0,0,.35) 70%)', boxShadow: `inset 0 -8px 20px rgba(0,0,0,.45), inset 0 6px 14px rgba(255,255,255,.12), 0 14px 30px -12px ${tone}` }}>
        <motion.div initial={{ height: 0 }} animate={{ height: `${pct}%` }} transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }} className="absolute inset-x-0 bottom-0" style={{ background: `linear-gradient(180deg, ${tone}, ${tone}88)` }}>
          <div className="absolute -top-2.5 left-[-5%] h-5 w-[110%] rounded-[50%]" style={{ background: `radial-gradient(ellipse at 50% 40%, rgba(255,255,255,.55), ${tone} 70%)`, boxShadow: `0 2px 6px rgba(0,0,0,.25)` }} />
        </motion.div>
        <div className="absolute inset-0 grid place-items-center text-center leading-none text-white drop-shadow-[0_2px_4px_rgba(0,0,0,.6)]">
          <div>
            <div className="mono text-xl font-extrabold">{max === null ? '∞' : `${Math.round(pct)}%`}</div>
            {sub && <div className="mono mt-1 text-[10px] font-semibold opacity-90">{sub}</div>}
          </div>
        </div>
        <div className="pointer-events-none absolute left-[18%] top-[12%] h-[22%] w-[34%] rotate-[-25deg] rounded-full bg-white/25 blur-[2px]" />
      </div>
      <div className="text-center text-xs font-semibold text-fg-2">{label}</div>
    </div>
  )
}

/* ───────── Segmented 3D limit bar ───────── */
export function LimitBar({ value, max, segments = 20, className }: { value: number; max: number | null; segments?: number; className?: string }) {
  const filled = max === null ? Math.round(segments * 0.18) : Math.min(segments, Math.round((value / max) * segments))
  const pct = max === null ? 0 : value / max
  const color = pct >= 0.95 ? 'from-[#FF8095] to-[#D21F3C]' : pct >= 0.8 ? 'from-[#FFD98A] to-[#C27803]' : 'from-[#FFC08A] to-[#E94312]'
  return (
    <div className={cn('flex h-4 gap-[3px]', className)}>
      {Array.from({ length: segments }, (_, i) => (
        <motion.span key={i} initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ delay: i * 0.025 }} className={cn('flex-1 origin-bottom rounded-[3px]', i < filled ? `bg-gradient-to-b ${max === null ? 'from-[#4BF0B8] to-[#0B7A55]' : color} shadow-[inset_0_1px_0_rgba(255,255,255,.4),0_2px_0_rgba(0,0,0,.35)]` : 'bg-surface-3 shadow-[inset_0_1px_2px_rgba(0,0,0,.35)]')} />
      ))}
    </div>
  )
}

/* ───────── Payment method card (wallet/card/bank) with 3D tilt + holo shine ───────── */
export function MethodCard({ kind, label, holder, expiry, isDefault, className, compact, onClick, selected }: { kind: MethodKind; label: string; holder?: string; expiry?: string; isDefault?: boolean; className?: string; compact?: boolean; onClick?: () => void; selected?: boolean }) {
  const p = provider(kind)
  const ref = React.useRef<HTMLDivElement>(null)
  const [rot, setRot] = React.useState({ x: 0, y: 0, gx: 50, gy: 50 })
  const Icon = kind === 'card' ? CardIcon : kind === 'bank' ? Landmark : Smartphone
  return (
    <div style={{ perspective: 900 }} className={className}>
      <motion.div
        ref={ref}
        onClick={onClick}
        onMouseMove={(e) => { const r = ref.current!.getBoundingClientRect(); const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height; setRot({ x: (0.5 - py) * 16, y: (px - 0.5) * 20, gx: px * 100, gy: py * 100 }) }}
        onMouseLeave={() => setRot({ x: 0, y: 0, gx: 50, gy: 50 })}
        animate={{ rotateX: rot.x, rotateY: rot.y, scale: selected ? 1.03 : 1 }}
        transition={{ type: 'spring', stiffness: 220, damping: 18 }}
        className={cn('relative overflow-hidden rounded-[20px] text-white', compact ? 'aspect-[1.75] p-3.5' : 'aspect-[1.6] p-5', onClick && 'cursor-pointer', selected && 'ring-2 ring-accent ring-offset-2 ring-offset-bg')}
        style={{
          background: `linear-gradient(135deg, ${p.color} 0%, ${p.color2} 100%)`,
          boxShadow: `inset 0 1px 0 rgba(255,255,255,.35), 0 1px 0 ${p.color2}, 0 2px 0 ${p.color2}, 0 3px 0 #0006, 0 4px 0 #0007, 0 24px 40px -18px ${p.color}`,
          transformStyle: 'preserve-3d',
        }}
      >
        <div className="pointer-events-none absolute inset-0 opacity-60 mix-blend-overlay" style={{ background: `radial-gradient(circle at ${rot.gx}% ${rot.gy}%, rgba(255,255,255,.7), transparent 45%)` }} />
        <div className="pointer-events-none absolute -right-10 -top-16 size-48 rounded-full border-[18px] border-white/10" />
        <div className="pointer-events-none absolute -bottom-20 -left-10 size-48 rounded-full border-[18px] border-white/5" />
        <div className="relative flex h-full flex-col justify-between" style={{ transform: 'translateZ(30px)' }}>
          <div className="flex items-start justify-between">
            <div>
              <div className={cn('font-display font-extrabold tracking-tight', compact ? 'text-sm' : 'text-lg')}>{p.name}</div>
              <div className="text-[10px] font-semibold uppercase tracking-[.18em] opacity-75">{p.operator}</div>
            </div>
            <div className="flex items-center gap-1.5">
              {isDefault && <span className="rounded-full bg-white/20 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider backdrop-blur">Default</span>}
              <Icon className={compact ? 'size-4' : 'size-5'} />
            </div>
          </div>
          {!compact && (
            <div className="flex items-center gap-2 opacity-90">
              {kind === 'card' ? <Cpu className="size-8 rounded-md bg-gradient-to-br from-[#F7E08A] to-[#B8892B] p-1 text-[#6b4c10]" /> : <Nfc className="size-6" />}
              <Wifi className="size-4 rotate-90 opacity-70" />
            </div>
          )}
          <div>
            <div className={cn('mono font-bold tracking-[.12em]', compact ? 'text-xs' : 'text-lg')}>{label}</div>
            {!compact && (
              <div className="mt-1 flex items-end justify-between text-[10px] uppercase tracking-wider opacity-80">
                <span className="truncate">{holder}</span>
                {expiry && <span className="mono">{expiry}</span>}
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  )
}

/* ───────── Phone showing a USSD push prompt (EVC / Zaad / e-Dahab / Sahal) ───────── */
export function UssdPhone({ kind, amount, merchant = 'SomBill Technologies', phase, pinLen = 0 }: { kind: MethodKind; amount: number; merchant?: string; phase: 'push' | 'pin' | 'ok' | 'fail'; pinLen?: number }) {
  const p = provider(kind)
  return (
    <div className="float-y mx-auto" style={{ perspective: 1000 }}>
      <div className="relative h-[330px] w-[170px] rounded-[30px] p-2.5" style={{ transform: 'rotateY(-16deg) rotateX(6deg)', transformStyle: 'preserve-3d', background: 'linear-gradient(145deg,#3a2a28,#120807)', boxShadow: '1px 0 0 #2a1c1a, 2px 0 0 #241816, 3px 0 0 #1e1312, 4px 0 0 #180f0e, 5px 1px 0 #120b0a, 30px 40px 60px -20px rgba(0,0,0,.8), inset 0 1px 0 rgba(255,255,255,.15)' }}>
        <div className="absolute left-1/2 top-3 z-10 h-4 w-16 -translate-x-1/2 rounded-full bg-black" />
        <div className="relative h-full w-full overflow-hidden rounded-[22px]" style={{ background: `linear-gradient(180deg, ${p.color2}, #050302)` }}>
          <div className="flex items-center justify-between px-4 pt-7 text-[9px] font-semibold text-white/70"><span>09:12</span><span>{p.operator} 4G</span></div>
          <div className="absolute inset-x-3 top-16 rounded-2xl bg-white/95 p-3 text-[#1c0f0c] shadow-2xl">
            {phase === 'push' && (
              <>
                <div className="text-[10px] font-bold uppercase tracking-wider" style={{ color: p.color }}>{p.name}</div>
                <div className="mt-1 text-[11px] leading-snug">Ma u dirtaa <b className="mono">${amount.toFixed(2)}</b> {merchant}?</div>
                <div className="mono mt-2 text-[9px] text-[#8A706A]">{p.ussd}9000#</div>
                <div className="mt-2 grid grid-cols-2 gap-1.5 text-[10px] font-bold"><span className="rounded-md bg-[#eee] py-1 text-center">2. Maya</span><span className="rounded-md py-1 text-center text-white" style={{ background: p.color }}>1. Haa</span></div>
              </>
            )}
            {phase === 'pin' && (
              <>
                <div className="text-[10px] font-bold uppercase tracking-wider" style={{ color: p.color }}>{p.name}</div>
                <div className="mt-1 text-[11px]">Geli PIN-kaaga</div>
                <div className="mt-2 flex justify-center gap-2">{Array.from({ length: 4 }, (_, i) => <span key={i} className={cn('size-3 rounded-full border-2', i < pinLen ? 'border-transparent' : 'border-[#ccc]')} style={i < pinLen ? { background: p.color } : undefined} />)}</div>
              </>
            )}
            {phase === 'ok' && (
              <div className="text-center">
                <motion.div initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} className="mx-auto grid size-9 place-items-center rounded-full bg-[#0F9D6B] text-lg text-white">✓</motion.div>
                <div className="mt-1.5 text-[11px] font-semibold">Waa la bixiyay</div>
                <div className="mono text-[9px] text-[#8A706A]">${amount.toFixed(2)} → SomBill</div>
              </div>
            )}
            {phase === 'fail' && (
              <div className="text-center">
                <div className="mx-auto grid size-9 place-items-center rounded-full bg-[#D21F3C] text-lg text-white">!</div>
                <div className="mt-1.5 text-[11px] font-semibold">Haraaga kuma filna</div>
              </div>
            )}
          </div>
          <div className="absolute inset-x-0 bottom-3 grid grid-cols-3 gap-1.5 px-4 opacity-40">{Array.from({ length: 9 }, (_, i) => <span key={i} className="mono grid h-5 place-items-center rounded-md bg-white/15 text-[9px] text-white">{i + 1}</span>)}</div>
        </div>
      </div>
    </div>
  )
}

/* ───────── License key card: holographic keycard per branch ───────── */
export function KeyCardFace({ name, city, keyCode, hue, status, children }: { name: string; city: string; keyCode: string; hue: number; status: string; children?: React.ReactNode }) {
  const off = status === 'unassigned'
  return (
    <div className="relative overflow-hidden rounded-[22px] p-5 text-white" style={{
      background: off ? 'repeating-linear-gradient(135deg, #2a1a17 0 12px, #1f1210 12px 24px)' : `linear-gradient(140deg, hsl(${hue + 18} 92% 56%), hsl(${hue} 88% 34%) 55%, hsl(${hue - 10} 80% 16%))`,
      boxShadow: `inset 0 1px 0 rgba(255,255,255,.35), 0 1px 0 hsl(${hue} 70% 20%), 0 2px 0 hsl(${hue} 70% 17%), 0 3px 0 hsl(${hue} 70% 14%), 0 4px 0 hsl(${hue} 70% 11%), 0 22px 40px -18px hsl(${hue} 90% 40%)`,
    }}>
      <div className="holo pointer-events-none absolute inset-0 opacity-40 mix-blend-color-dodge" />
      <div className="pointer-events-none absolute -right-6 -top-6 size-28 rounded-full border-[14px] border-white/10" />
      <div className="relative">{children}</div>
      <div className="relative mt-4 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <div className="truncate font-display text-lg font-bold">{off ? 'Unassigned seat' : name}</div>
          <div className="truncate text-[11px] opacity-80">{off ? 'Ready to attach to a new branch' : city}</div>
        </div>
        <div className="mono shrink-0 rounded-lg bg-black/25 px-2 py-1 text-[10px] tracking-wider backdrop-blur">{keyCode}</div>
      </div>
    </div>
  )
}

/* ───────── MRR waterfall (isometric SVG) ───────── */
export function Waterfall({ steps, height = 280 }: { steps: { label: string; value: number; total?: boolean }[]; height?: number }) {
  const W = 760, H = height, pad = 40
  let run = 0
  const bars = steps.map((s) => {
    const from = s.total ? 0 : run
    const to = s.total ? s.value : run + s.value
    if (!s.total) run = to; else run = s.value
    return { ...s, from, to }
  })
  // Zoomed axis: deltas are small next to the totals, so start the axis just below the lowest running value.
  const vals = bars.filter((b) => !b.total).flatMap((b) => [b.from, b.to])
  const lo = Math.min(...vals, ...bars.filter((b) => b.total).map((b) => b.to))
  const hi = Math.max(...vals, ...bars.filter((b) => b.total).map((b) => b.to))
  const min = Math.max(0, lo - (hi - lo) * 1.2)
  const max = hi + (hi - lo) * 0.25
  const y = (v: number) => H - pad - ((v - min) / (max - min)) * (H - pad * 2)
  const step = (W - 60) / bars.length
  const bw = step * 0.52, d = 12
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full overflow-visible">
      {bars.map((b, i) => {
        const x = 40 + i * step
        const top = y(Math.max(b.from, b.to)), bot = b.total ? y(min) : y(Math.min(b.from, b.to))
        const pos = b.total ? 'total' : b.value >= 0 ? 'up' : 'down'
        const front = pos === 'total' ? ['#FFC08A', '#E94312'] : pos === 'up' ? ['#4BF0B8', '#0B7A55'] : ['#FF9AAB', '#B5163A']
        const side = pos === 'total' ? '#7a0005' : pos === 'up' ? '#06412d' : '#590b1c'
        const lid = pos === 'total' ? '#FFD3A8' : pos === 'up' ? '#A6FFE0' : '#FFC6D0'
        return (
          <motion.g key={b.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
            <defs><linearGradient id={`wf-${i}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={front[0]} /><stop offset="100%" stopColor={front[1]} /></linearGradient></defs>
            <polygon points={`${x + bw},${top} ${x + bw + d},${top - d} ${x + bw + d},${bot - d} ${x + bw},${bot}`} fill={side} />
            <polygon points={`${x},${top} ${x + d},${top - d} ${x + bw + d},${top - d} ${x + bw},${top}`} fill={lid} />
            <rect x={x} y={top} width={bw} height={Math.max(2, bot - top)} fill={`url(#wf-${i})`} />
            {i < bars.length - 1 && <line x1={x + bw} x2={x + step} y1={y(b.to)} y2={y(b.to)} stroke="var(--muted)" strokeDasharray="3 4" opacity={0.6} />}
            <text x={x + bw / 2} y={top - d - 6} textAnchor="middle" className="mono" fontSize={12} fontWeight={700} fill="var(--fg)">{b.total ? `$${(b.value / 1000).toFixed(1)}k` : `${b.value > 0 ? '+' : '−'}$${(Math.abs(b.value) / 1000).toFixed(1)}k`}</text>
            <text x={x + bw / 2} y={H - 14} textAnchor="middle" fontSize={11} fill="var(--muted)">{b.label}</text>
          </motion.g>
        )
      })}
      <line x1={30} x2={W} y1={y(min)} y2={y(min)} stroke="var(--line-strong)" />
      <text x={30} y={y(min) + 14} fontSize={10} fill="var(--muted)" className="mono">${(min / 1000).toFixed(0)}k ≈</text>
    </svg>
  )
}

/* ───────── Cohort retention heat grid ───────── */
export function CohortGrid({ rows }: { rows: { m: string; size: number; cells: number[] }[] }) {
  const n = rows.length
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] border-separate border-spacing-1 text-[11px]">
        <thead><tr><th className="px-2 text-left text-muted">Cohort</th><th className="px-2 text-muted">N</th>{Array.from({ length: n }, (_, i) => <th key={i} className="mono px-1 text-muted">M{i}</th>)}</tr></thead>
        <tbody>
          {rows.map((r, ri) => (
            <tr key={r.m}>
              <td className="px-2 font-semibold">{r.m}</td>
              <td className="mono px-2 text-center text-muted">{r.size}</td>
              {Array.from({ length: n }, (_, k) => {
                const v = r.cells[k]
                if (v === undefined) return <td key={k} />
                const a = Math.max(0.08, (v - 60) / 40)
                return (
                  <motion.td key={k} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: (ri + k) * 0.012 }} className="mono rounded-md px-1 py-1.5 text-center font-bold" style={{ background: `rgba(233,67,18,${a})`, color: a > 0.55 ? '#fff' : 'var(--fg-2)', boxShadow: a > 0.55 ? 'inset 0 1px 0 rgba(255,255,255,.25), 0 2px 0 rgba(0,0,0,.25)' : undefined }}>{v}%</motion.td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/* ───────── Renewal countdown dial ───────── */
export function RenewalDial({ left, total, size = 170, label, sub }: { left: number; total: number; size?: number; label: React.ReactNode; sub?: React.ReactNode }) {
  const r = size / 2 - 14
  const c = 2 * Math.PI * r
  const pct = 1 - left / total
  const ticks = 31
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <defs><linearGradient id="rd-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#FC8321" /><stop offset="100%" stopColor="#BC0007" /></linearGradient></defs>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="var(--surface-3)" strokeWidth={14} fill="none" />
        <motion.circle cx={size / 2} cy={size / 2} r={r} stroke="url(#rd-g)" strokeWidth={14} fill="none" strokeLinecap="round" strokeDasharray={c} initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - pct) }} transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }} style={{ filter: 'drop-shadow(0 0 8px rgba(252,131,33,.6))' }} />
        {Array.from({ length: ticks }, (_, i) => {
          const a = (i / ticks) * Math.PI * 2
          const r1 = r - 14, r2 = r - (i % 5 === 0 ? 22 : 18)
          return <line key={i} x1={size / 2 + Math.cos(a) * r1} y1={size / 2 + Math.sin(a) * r1} x2={size / 2 + Math.cos(a) * r2} y2={size / 2 + Math.sin(a) * r2} stroke="var(--line-strong)" strokeWidth={i % 5 === 0 ? 2 : 1} />
        })}
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <div className="mono text-4xl font-extrabold leading-none">{left}</div>
          <div className="mt-1 text-[10px] font-bold uppercase tracking-[.18em] text-muted">{label}</div>
          {sub && <div className="mono mt-1 text-[11px] text-accent">{sub}</div>}
        </div>
      </div>
    </div>
  )
}
