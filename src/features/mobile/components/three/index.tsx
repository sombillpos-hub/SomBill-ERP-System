import * as React from 'react'
import { motion, useMotionValue, useSpring, useTransform, animate, useInView, useMotionTemplate } from 'framer-motion'
import { Area, AreaChart, ResponsiveContainer } from 'recharts'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { cn } from '@mobile/lib/utils'

/* ───────── Tilt 3D wrapper with glare ───────── */
export function Tilt3D({ children, className, max = 10, glare = true, scale = 1.015, style, ...rest }: {
  children: React.ReactNode; className?: string; max?: number; glare?: boolean; scale?: number; as?: 'div'; style?: React.CSSProperties
} & Omit<React.HTMLAttributes<HTMLDivElement>, 'style' | 'onDrag' | 'onDragStart' | 'onDragEnd' | 'onAnimationStart'>) {
  const ref = React.useRef<HTMLDivElement>(null)
  const x = useMotionValue(0.5)
  const y = useMotionValue(0.5)
  const sx = useSpring(x, { stiffness: 180, damping: 18 })
  const sy = useSpring(y, { stiffness: 180, damping: 18 })
  const rotateY = useTransform(sx, [0, 1], [-max, max])
  const rotateX = useTransform(sy, [0, 1], [max, -max])
  const gx = useTransform(sx, [0, 1], ['0%', '100%'])
  const gy = useTransform(sy, [0, 1], ['0%', '100%'])
  const glareBg = useMotionTemplate`radial-gradient(420px circle at ${gx} ${gy}, rgba(255,170,120,.16), transparent 45%)`
  const [hover, setHover] = React.useState(false)

  return (
    <div style={{ perspective: 1100 }} className="h-full">
      <motion.div
        ref={ref}
        onMouseMove={(e) => {
          const r = ref.current!.getBoundingClientRect()
          x.set((e.clientX - r.left) / r.width)
          y.set((e.clientY - r.top) / r.height)
        }}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => { setHover(false); x.set(0.5); y.set(0.5) }}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d', ...style }}
        animate={{ scale: hover ? scale : 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20 }}
        className={cn('relative h-full will-change-transform', className)}
        {...(rest as object)}
      >
        {children}
        {glare && (
          <motion.div className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300" style={{ background: glareBg, opacity: hover ? 1 : 0 }} />
        )}
      </motion.div>
    </div>
  )
}

/* ───────── Card / Slab ───────── */
export function Card({ className, children, beam, tilt, ...p }: React.HTMLAttributes<HTMLDivElement> & { beam?: boolean; tilt?: boolean | number }) {
  const inner = (
    <div className={cn('slab p-5', beam && 'beam', className)} {...p}>
      {children}
    </div>
  )
  if (tilt) return <Tilt3D max={typeof tilt === 'number' ? tilt : 6} className="rounded-[22px]">{inner}</Tilt3D>
  return inner
}

export function CardHeader({ title, subtitle, icon, action, className }: { title: React.ReactNode; subtitle?: React.ReactNode; icon?: React.ReactNode; action?: React.ReactNode; className?: string }) {
  return (
    <div className={cn('mb-4 flex items-start justify-between gap-3', className)}>
      <div className="flex min-w-0 items-center gap-3">
        {icon && <div className="cube size-9 shrink-0 [&_svg]:size-4">{icon}</div>}
        <div className="min-w-0">
          <h3 className="truncate font-display text-[17px] font-semibold">{title}</h3>
          {subtitle && <p className="truncate text-xs text-muted">{subtitle}</p>}
        </div>
      </div>
      {action}
    </div>
  )
}

/* ───────── Animated number ───────── */
export function AnimatedNumber({ value, format = (n) => Math.round(n).toLocaleString('en-US'), className, duration = 1.6 }: {
  value: number; format?: (n: number) => string; className?: string; duration?: number
}) {
  const ref = React.useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true })
  const prev = React.useRef(0)
  React.useEffect(() => {
    if (!inView) return
    const controls = animate(prev.current, value, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => { if (ref.current) ref.current.textContent = format(v) },
    })
    prev.current = value
    return () => controls.stop()
  }, [value, inView]) // eslint-disable-line react-hooks/exhaustive-deps
  return <span ref={ref} className={cn('tabular', className)}>{format(0)}</span>
}

/* ───────── Sparkline ───────── */
export function Spark({ data, color = '#FC8321', id, height = 44 }: { data: { i: number; v: number }[]; color?: string; id: string; height?: number }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
        <defs>
          <linearGradient id={`sp-${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.5} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <Area type="monotone" dataKey="v" stroke={color} strokeWidth={2} fill={`url(#sp-${id})`} isAnimationActive />
      </AreaChart>
    </ResponsiveContainer>
  )
}

/* ───────── KPI card ───────── */
export function KpiCard({ label, value, format, delta, icon, tone = '', spark, sparkColor, foot, index = 0 }: {
  label: string; value: number; format?: (n: number) => string; delta?: number; icon: React.ReactNode; tone?: '' | 'c-success' | 'c-info' | 'c-violet' | 'c-warning' | 'c-danger'
  spark?: { i: number; v: number }[]; sparkColor?: string; foot?: React.ReactNode; index?: number
}) {
  const up = (delta ?? 0) >= 0
  return (
    <motion.div initial={{ opacity: 0, y: 24, rotateX: -18 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ delay: index * 0.07, type: 'spring', stiffness: 140, damping: 18 }} style={{ transformPerspective: 900 }}>
      <Tilt3D max={9}>
        <div className="slab group relative h-full overflow-hidden p-5">
          <div className="pointer-events-none absolute -right-10 -top-10 size-36 rounded-full opacity-40 blur-2xl transition-opacity group-hover:opacity-70" style={{ background: 'radial-gradient(circle, rgba(233,67,18,.55), transparent 70%)' }} />
          <div className="relative flex items-start justify-between" style={{ transform: 'translateZ(30px)' }}>
            <div className={cn('cube size-11 [&_svg]:size-5', tone)}>{icon}</div>
            {delta !== undefined && (
              <span className={cn('inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-bold mono', up ? 'bg-success/12 text-success' : 'bg-danger/12 text-danger')}>
                {up ? <ArrowUpRight className="size-3.5" /> : <ArrowDownRight className="size-3.5" />}
                {Math.abs(delta).toFixed(1)}%
              </span>
            )}
          </div>
          <div className="relative mt-4" style={{ transform: 'translateZ(40px)' }}>
            <p className="text-[12px] font-semibold uppercase tracking-[.12em] text-muted">{label}</p>
            <p className="mono mt-1 text-[28px] font-bold leading-none tracking-tight">
              <AnimatedNumber value={value} format={format} />
            </p>
          </div>
          {spark && (
            <div className="relative -mx-5 -mb-5 mt-3" style={{ transform: 'translateZ(20px)' }}>
              <Spark data={spark} id={label.replace(/\W/g, '')} color={sparkColor} />
            </div>
          )}
          {foot && <div className="relative mt-3 text-xs text-muted">{foot}</div>}
        </div>
      </Tilt3D>
    </motion.div>
  )
}

/* ───────── Page header ───────── */
export function PageHeader({ title, subtitle, icon, actions, crumbs }: { title: React.ReactNode; subtitle?: React.ReactNode; icon?: React.ReactNode; actions?: React.ReactNode; crumbs?: string[] }) {
  return (
    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="flex items-center gap-4">
        {icon && (
          <motion.div initial={{ rotateY: -90 }} animate={{ rotateY: 0 }} transition={{ type: 'spring', stiffness: 120, damping: 14 }} className="cube size-14 shrink-0 [&_svg]:size-6" style={{ transformPerspective: 600 }}>
            {icon}
          </motion.div>
        )}
        <div>
          {crumbs && (
            <div className="mb-1 flex items-center gap-1.5 text-xs font-medium text-muted">
              {crumbs.map((c, i) => (
                <React.Fragment key={c}>
                  {i > 0 && <span className="opacity-50">/</span>}
                  <span className={i === crumbs.length - 1 ? 'text-accent' : ''}>{c}</span>
                </React.Fragment>
              ))}
            </div>
          )}
          <h1 className="font-display text-3xl font-bold tracking-tight md:text-[34px]">{title}</h1>
          {subtitle && <p className="mt-1 max-w-2xl text-sm text-muted">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </motion.div>
  )
}

/* ───────── Health reactor orb ───────── */
export function Reactor({ value, label, size = 190 }: { value: string; label: string; size?: number }) {
  return (
    <div className="reactor relative" style={{ width: size, height: size }}>
      <div className="ring r1" />
      <div className="ring r2" />
      <div className="ring r3" />
      <div className="absolute inset-[30%] grid place-items-center rounded-full core-pulse" style={{
        background: 'radial-gradient(circle at 35% 30%, #FFD3A8, #FC8321 30%, #E94312 55%, #BC0007 80%, #5a0003)',
        boxShadow: '0 0 40px rgba(252,131,33,.7), 0 0 90px rgba(188,0,7,.6), inset -6px -10px 20px rgba(0,0,0,.35), inset 6px 8px 16px rgba(255,255,255,.35)',
      }}>
        <div className="text-center leading-none text-white drop-shadow">
          <div className="mono text-lg font-bold">{value}</div>
          <div className="mt-0.5 text-[8px] font-bold uppercase tracking-[.2em] opacity-90">{label}</div>
        </div>
      </div>
    </div>
  )
}

/* ───────── Isometric 3D bar city (pure SVG) ───────── */
export function IsoBars({ data, height = 280, labelKey, valueKey, width = 760, prefix = '' }: { data: Record<string, string | number>[]; height?: number; labelKey: string; valueKey: string; width?: number; prefix?: string }) {
  const [hover, setHover] = React.useState<number | null>(null)
  const n = data.length
  const max = Math.max(...data.map((d) => Number(d[valueKey])))
  const W = width
  const H = height
  const bw = 26 // half-width of prism in iso space
  const step = (W - (W < 500 ? 40 : 120)) / n
  const cos = Math.cos(Math.PI / 6)
  const baseY = H - 40
  const maxH = H - 110
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full overflow-visible">
      <defs>
        <linearGradient id="iso-left" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#E94312" /><stop offset="100%" stopColor="#7a0005" /></linearGradient>
        <linearGradient id="iso-right" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#BC0007" /><stop offset="100%" stopColor="#3d0002" /></linearGradient>
        <linearGradient id="iso-top" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#FFC08A" /><stop offset="100%" stopColor="#FC8321" /></linearGradient>
        <linearGradient id="iso-left-h" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#FFB070" /><stop offset="100%" stopColor="#E94312" /></linearGradient>
        <linearGradient id="iso-right-h" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#F36A19" /><stop offset="100%" stopColor="#8a0005" /></linearGradient>
        <filter id="iso-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8" /></filter>
      </defs>
      {/* floor plate */}
      <path
        d={`M 30 ${baseY + 8} L ${W / 2} ${baseY - 40} L ${W - 30} ${baseY + 8} L ${W / 2} ${baseY + 56} Z`}
        fill="none" stroke="var(--line-strong)" strokeDasharray="4 6"
      />
      {data.map((d, i) => {
        const v = Number(d[valueKey])
        const h = (v / max) * maxH
        const cx = (W < 500 ? 20 : 70) + i * step + step / 2
        const cy = baseY - (i % 2 === 0 ? 0 : 0)
        const dx = bw * cos
        const dy = bw * 0.5
        const isH = hover === i
        const top = `M ${cx} ${cy - h - dy} L ${cx + dx} ${cy - h} L ${cx} ${cy - h + dy} L ${cx - dx} ${cy - h} Z`
        const left = `M ${cx - dx} ${cy - h} L ${cx} ${cy - h + dy} L ${cx} ${cy + dy} L ${cx - dx} ${cy} Z`
        const right = `M ${cx + dx} ${cy - h} L ${cx} ${cy - h + dy} L ${cx} ${cy + dy} L ${cx + dx} ${cy} Z`
        return (
          <g key={i} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} style={{ cursor: 'pointer' }}>
            <ellipse cx={cx} cy={cy + dy + 4} rx={dx + 6} ry={dy} fill="rgba(0,0,0,.35)" filter="url(#iso-glow)" />
            <motion.g initial={{ scaleY: 0, opacity: 0 }} animate={{ scaleY: 1, opacity: 1 }} transition={{ delay: 0.2 + i * 0.06, type: 'spring', stiffness: 90, damping: 14 }} style={{ transformOrigin: `${cx}px ${cy + dy}px`, transformBox: 'view-box' }}>
              <path d={left} fill={isH ? 'url(#iso-left-h)' : 'url(#iso-left)'} />
              <path d={right} fill={isH ? 'url(#iso-right-h)' : 'url(#iso-right)'} />
              <path d={top} fill="url(#iso-top)" />
              {isH && <path d={top} fill="#fff" opacity={0.25} />}
              {/* window stripes */}
              {Array.from({ length: Math.floor(h / 16) }).map((_, k) => (
                <line key={k} x1={cx + 4} y1={cy - h + dy + 10 + k * 16} x2={cx + dx - 4} y2={cy - h + 10 + k * 16} stroke="rgba(255,200,160,.18)" strokeWidth={2} />
              ))}
            </motion.g>
            <text x={cx} y={cy + dy + 22} textAnchor="middle" className="mono" fontSize="11" fill="var(--muted)">{String(d[labelKey])}</text>
            <motion.text initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 + i * 0.06 }} x={cx} y={cy - h - dy - 10} textAnchor="middle" className="mono" fontSize={isH ? 14 : 11} fontWeight={700} fill={isH ? '#FC8321' : 'var(--fg-2)'}>
              {prefix}{v.toLocaleString('en-US')}
            </motion.text>
          </g>
        )
      })}
    </svg>
  )
}

/* ───────── Chart tooltip ───────── */
export function ChartTooltip({ active, payload, label, money }: { active?: boolean; payload?: { name: string; value: number; color: string; dataKey: string }[]; label?: string; money?: boolean }) {
  if (!active || !payload?.length) return null
  return (
    <div className="slab !rounded-xl !bg-surface-2 px-3 py-2.5 text-xs">
      <p className="mb-1.5 font-display text-sm font-semibold">{label}</p>
      {payload.map((p) => (
        <div key={p.dataKey} className="flex items-center justify-between gap-6 py-0.5">
          <span className="flex items-center gap-2 capitalize text-muted"><span className="size-2 rounded-full" style={{ background: p.color }} />{p.name}</span>
          <span className="mono font-semibold">{money ? `$${p.value.toLocaleString()}` : p.value.toLocaleString()}</span>
        </div>
      ))}
    </div>
  )
}

/* ───────── Ring gauge ───────── */
export function RingGauge({ value, size = 120, stroke = 12, label, sub, color = 'url(#rg-grad)' }: { value: number; size?: number; stroke?: number; label?: React.ReactNode; sub?: React.ReactNode; color?: string }) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id="rg-grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#FC8321" /><stop offset="100%" stopColor="#BC0007" /></linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="var(--surface-3)" strokeWidth={stroke} fill="none" />
        <motion.circle
          cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none" strokeLinecap="round"
          strokeDasharray={c} initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c - (value / 100) * c }} transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
          style={{ filter: 'drop-shadow(0 0 6px rgba(252,131,33,.6))' }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <div className="mono text-xl font-bold">{label ?? `${value}%`}</div>
          {sub && <div className="text-[10px] font-semibold uppercase tracking-wider text-muted">{sub}</div>}
        </div>
      </div>
    </div>
  )
}

/* ───────── Section stagger ───────── */
export function Stagger({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div className={className} initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06 } } }}>
      {children}
    </motion.div>
  )
}
export const rise = { hidden: { opacity: 0, y: 22 }, show: { opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 130, damping: 18 } } }
export function Rise({ children, className }: { children: React.ReactNode; className?: string }) {
  return <motion.div variants={rise} className={className}>{children}</motion.div>
}
