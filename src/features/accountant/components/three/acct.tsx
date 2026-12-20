import * as React from 'react'
import { motion, useSpring, useTransform } from 'framer-motion'
import { Nfc, Lock, LockOpen } from 'lucide-react'
import { cn, fmtUSD, fmtCompact } from '@accountant/lib/utils'
import { Tilt3D } from './index'

/* ───────── 3D balance scale: Debits vs Credits ───────── */
export function BalanceScale({ debit, credit, size = 300, labels = ['Debit', 'Credit'] }: { debit: number; credit: number; size?: number; labels?: [string, string] }) {
  const diff = debit - credit
  const max = Math.max(debit, credit, 1)
  const target = Math.max(-16, Math.min(16, (diff / max) * 40))
  const balanced = Math.abs(diff) < 0.005 && debit > 0
  const angle = useSpring(0, { stiffness: 70, damping: 9 })
  React.useEffect(() => { angle.set(target) }, [target, angle])
  const W = 320, H = 220, px = 160, py = 58, arm = 118
  const beamRot = useTransform(angle, (a) => -a)
  const counter = useTransform(angle, (a) => a)
  const ok = balanced ? '#22D39A' : '#FC8321'
  const Pan = ({ x, label, value, tone }: { x: number; label: string; value: number; tone: string }) => (
    <motion.g style={{ rotate: counter, transformOrigin: `${x}px ${py}px`, transformBox: 'view-box' }}>
      <g transform={`translate(${x} ${py})`}>
        <line x1={0} y1={0} x2={-34} y2={70} stroke="var(--muted)" strokeWidth={1.5} />
        <line x1={0} y1={0} x2={34} y2={70} stroke="var(--muted)" strokeWidth={1.5} />
        <ellipse cx={0} cy={74} rx={44} ry={9} fill="#000" opacity={0.35} />
        <path d="M -44 70 Q 0 96 44 70 Z" fill={`url(#pan-${tone})`} />
        <ellipse cx={0} cy={70} rx={44} ry={8} fill={tone === 'dr' ? '#FFC08A' : '#9EE8C9'} opacity={0.9} />
        <text x={0} y={-12} textAnchor="middle" fontSize={10} fontWeight={700} fill="var(--muted)" style={{ letterSpacing: '.14em' }}>{label.toUpperCase()}</text>
        <text x={0} y={112} textAnchor="middle" className="mono" fontSize={13} fontWeight={700} fill="var(--fg)">{fmtUSD(value, 2)}</text>
      </g>
    </motion.g>
  )
  return (
    <svg viewBox={`0 0 ${W} ${H + 20}`} style={{ width: size, maxWidth: '100%' }} className="overflow-visible">
      <defs>
        <linearGradient id="pan-dr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FC8321" /><stop offset="1" stopColor="#8f0005" /></linearGradient>
        <linearGradient id="pan-cr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#22D39A" /><stop offset="1" stopColor="#0B5E42" /></linearGradient>
        <linearGradient id="pillar" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#5a0003" /><stop offset=".5" stopColor="#E94312" /><stop offset="1" stopColor="#5a0003" /></linearGradient>
        <radialGradient id="pivot"><stop offset="0" stopColor="#FFE0C2" /><stop offset="1" stopColor={ok} /></radialGradient>
      </defs>
      <ellipse cx={px} cy={H + 4} rx={70} ry={12} fill="#000" opacity={0.35} />
      <path d={`M ${px - 56} ${H} L ${px + 56} ${H} L ${px + 40} ${H - 14} L ${px - 40} ${H - 14} Z`} fill="url(#pillar)" />
      <rect x={px - 7} y={py} width={14} height={H - py - 14} rx={4} fill="url(#pillar)" />
      <motion.g style={{ rotate: beamRot, transformOrigin: `${px}px ${py}px`, transformBox: 'view-box' }}>
        <rect x={px - arm - 6} y={py - 5} width={arm * 2 + 12} height={10} rx={5} fill="url(#pillar)" />
        <rect x={px - arm - 6} y={py - 5} width={arm * 2 + 12} height={3} rx={2} fill="#fff" opacity={0.25} />
        <Pan x={px - arm} label={labels[0]} value={debit} tone="dr" />
        <Pan x={px + arm} label={labels[1]} value={credit} tone="cr" />
      </motion.g>
      <circle cx={px} cy={py} r={13} fill="url(#pivot)" style={{ filter: `drop-shadow(0 0 10px ${ok})` }} />
      <path d={`M ${px} ${py - 30} L ${px - 8} ${py - 16} L ${px + 8} ${py - 16} Z`} fill={ok} />
    </svg>
  )
}

/* ───────── iso prism helper ───────── */
function prism(cx: number, base: number, h: number, w: number) {
  const dx = w, dy = w * 0.5
  return {
    top: `M ${cx} ${base - h - dy} L ${cx + dx} ${base - h} L ${cx} ${base - h + dy} L ${cx - dx} ${base - h} Z`,
    left: `M ${cx - dx} ${base - h} L ${cx} ${base - h + dy} L ${cx} ${base + dy} L ${cx - dx} ${base} Z`,
    right: `M ${cx + dx} ${base - h} L ${cx} ${base - h + dy} L ${cx} ${base + dy} L ${cx + dx} ${base} Z`,
  }
}
const shade = (hex: string, f: number) => {
  const n = parseInt(hex.slice(1), 16)
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v * f)))
  return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`
}
function Prism({ cx, base, h, w, color, delay = 0, label, value }: { cx: number; base: number; h: number; w: number; color: string; delay?: number; label?: string; value?: string }) {
  const p = prism(cx, base, h, w)
  return (
    <motion.g initial={{ scaleY: 0, opacity: 0 }} animate={{ scaleY: 1, opacity: 1 }} transition={{ delay, type: 'spring', stiffness: 80, damping: 14 }} style={{ transformOrigin: `${cx}px ${base + w / 2}px`, transformBox: 'view-box' }}>
      <path d={p.left} fill={shade(color, 0.78)} />
      <path d={p.right} fill={shade(color, 0.5)} />
      <path d={p.top} fill={shade(color, 1.18)} />
      {label && h > 20 && (
        <>
          <text x={cx} y={base - h / 2 + 2} textAnchor="middle" fontSize={10} fontWeight={800} fill="#fff" style={{ letterSpacing: '.08em', paintOrder: 'stroke', stroke: 'rgba(0,0,0,.35)', strokeWidth: 3 }}>{label}</text>
          {value && h > 34 && <text x={cx} y={base - h / 2 + 16} textAnchor="middle" fontSize={11} className="mono" fontWeight={700} fill="#fff" style={{ paintOrder: 'stroke', stroke: 'rgba(0,0,0,.35)', strokeWidth: 3 }}>{value}</text>}
        </>
      )}
    </motion.g>
  )
}

/* ───────── Accounting equation towers: Assets = Liabilities + Equity ───────── */
export function EquationTowers({ assets, liabilities, equity, labels, height = 280 }: { assets: number; liabilities: number; equity: number; labels: [string, string, string]; height?: number }) {
  const W = 420, H = height, base = H - 34, maxH = H - 90, w = 52
  const tot = Math.max(assets, liabilities + equity)
  const ha = (assets / tot) * maxH, he = (equity / tot) * maxH, hl = (liabilities / tot) * maxH
  const ok = Math.abs(assets - liabilities - equity) < 1
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full overflow-visible">
      <ellipse cx={110} cy={base + 30} rx={72} ry={14} fill="#000" opacity={0.3} />
      <ellipse cx={310} cy={base + 30} rx={72} ry={14} fill="#000" opacity={0.3} />
      <Prism cx={110} base={base} h={ha} w={w} color="#E94312" label={labels[0].toUpperCase()} value={fmtCompact(assets)} />
      <Prism cx={310} base={base} h={he} w={w} color="#8A63F5" delay={0.15} label={labels[2].toUpperCase()} value={fmtCompact(equity)} />
      <Prism cx={310} base={base - he} h={hl} w={w} color="#F0435F" delay={0.3} label={labels[1].toUpperCase()} value={fmtCompact(liabilities)} />
      <motion.g initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.6, type: 'spring' }} style={{ transformOrigin: '210px 150px', transformBox: 'view-box' }}>
        <circle cx={210} cy={base - maxH / 2} r={22} fill={ok ? '#22D39A' : '#FF4D6A'} opacity={0.18} />
        <text x={210} y={base - maxH / 2 + 9} textAnchor="middle" fontSize={30} fontWeight={800} fill={ok ? '#22D39A' : '#FF4D6A'}>{ok ? '=' : '≠'}</text>
      </motion.g>
      <text x={110} y={base + 52} textAnchor="middle" className="mono" fontSize={12} fontWeight={700} fill="var(--fg)">{fmtUSD(assets)}</text>
      <text x={310} y={base + 52} textAnchor="middle" className="mono" fontSize={12} fontWeight={700} fill="var(--fg)">{fmtUSD(liabilities + equity)}</text>
    </svg>
  )
}

/* ───────── 3D waterfall (P&L bridge) ───────── */
export function Waterfall3D({ steps, height = 300 }: { steps: { label: string; value: number; kind: 'total' | 'up' | 'down' }[]; height?: number }) {
  const [hover, setHover] = React.useState<number | null>(null)
  const W = 760, H = height, top = 34, bottom = H - 42
  let run = 0
  const bars = steps.map((s) => {
    if (s.kind === 'total') { const b = { from: 0, to: s.value }; run = s.value; return b }
    const from = run; run = s.kind === 'up' ? run + s.value : run - s.value; return { from, to: run }
  })
  const max = Math.max(...bars.map((b) => Math.max(b.from, b.to)))
  const y = (v: number) => bottom - (v / max) * (bottom - top)
  const n = steps.length, slot = (W - 40) / n, bw = Math.min(64, slot * 0.56), d = 12
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full overflow-visible">
      <defs>
        <linearGradient id="wf-total" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FC8321" /><stop offset="1" stopColor="#BC0007" /></linearGradient>
        <linearGradient id="wf-up" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4BF0B8" /><stop offset="1" stopColor="#0B7A55" /></linearGradient>
        <linearGradient id="wf-down" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FF9AAB" /><stop offset="1" stopColor="#B5163A" /></linearGradient>
      </defs>
      {[0.25, 0.5, 0.75, 1].map((f) => <line key={f} x1={20} x2={W - 10} y1={y(max * f)} y2={y(max * f)} stroke="var(--chart-grid)" />)}
      <line x1={20} x2={W - 10} y1={bottom} y2={bottom} stroke="var(--line-strong)" />
      {steps.map((s, i) => {
        const b = bars[i]!
        const x = 30 + i * slot + (slot - bw) / 2
        const yt = y(Math.max(b.from, b.to)), yb = y(Math.min(b.from, b.to))
        const h = Math.max(2, yb - yt)
        const side = s.kind === 'total' ? '#7a0005' : s.kind === 'up' ? '#0a5c40' : '#7d0f28'
        const topc = s.kind === 'total' ? '#FFC08A' : s.kind === 'up' ? '#9EF5D5' : '#FFC2CC'
        const isH = hover === i
        return (
          <g key={s.label} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} style={{ cursor: 'pointer' }}>
            <rect x={x - 6} y={top - 10} width={bw + d + 12} height={bottom - top + 30} fill="transparent" />
            {i > 0 && <line x1={x - (slot - bw) + 4} x2={x} y1={y(bars[i - 1]!.to)} y2={y(bars[i - 1]!.to)} stroke="var(--muted)" strokeDasharray="3 4" opacity={0.6} />}
            <motion.g initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.09, type: 'spring', stiffness: 110, damping: 15 }}>
              <path d={`M ${x + bw} ${yt} L ${x + bw + d} ${yt - d * 0.6} L ${x + bw + d} ${yt + h - d * 0.6} L ${x + bw} ${yt + h} Z`} fill={side} />
              <path d={`M ${x} ${yt} L ${x + d} ${yt - d * 0.6} L ${x + bw + d} ${yt - d * 0.6} L ${x + bw} ${yt} Z`} fill={topc} />
              <rect x={x} y={yt} width={bw} height={h} fill={`url(#wf-${s.kind})`} rx={2} />
              {isH && <rect x={x} y={yt} width={bw} height={h} fill="#fff" opacity={0.15} />}
            </motion.g>
            <text x={x + bw / 2} y={yt - d - 4} textAnchor="middle" className="mono" fontSize={isH ? 13 : 11} fontWeight={700} fill={isH ? '#FC8321' : 'var(--fg-2)'}>
              {s.kind === 'down' ? '−' : s.kind === 'up' ? '+' : ''}{fmtCompact(s.value)}
            </text>
            <text x={x + bw / 2} y={bottom + 18} textAnchor="middle" fontSize={11} fill="var(--muted)" fontWeight={600}>{s.label}</text>
          </g>
        )
      })}
    </svg>
  )
}

/* ───────── 3D bank / wallet card ───────── */
export function WalletCard({ name, institution, number, balance, grad, logo, kind, active, onClick, foot }: {
  name: string; institution: string; number: string; balance: number; grad: [string, string]; logo: string; kind: string; active?: boolean; onClick?: () => void; foot?: React.ReactNode
}) {
  return (
    <Tilt3D max={14}>
      <button onClick={onClick} className={cn('relative block aspect-[1.6/1] w-full overflow-hidden rounded-[22px] p-5 text-left text-white cursor-pointer transition', active && 'ring-2 ring-accent ring-offset-2 ring-offset-bg')}
        style={{ background: `linear-gradient(135deg, ${grad[0]}, ${grad[1]})`, boxShadow: `inset 0 1px 0 rgba(255,255,255,.35), 0 1px 0 ${grad[0]}, 0 2px 0 ${grad[0]}, 0 3px 0 rgba(0,0,0,.5), 0 4px 0 rgba(0,0,0,.45), 0 22px 40px -14px ${grad[0]}`, transformStyle: 'preserve-3d' }}>
        <div className="pointer-events-none absolute -right-10 -top-16 size-48 rounded-full bg-white/15 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-10 size-56 rounded-full border-[18px] border-white/10" />
        <div className="relative flex items-start justify-between" style={{ transform: 'translateZ(30px)' }}>
          <div>
            <div className="text-[10px] font-bold uppercase tracking-[.2em] opacity-80">{kind}</div>
            <div className="font-display text-lg font-bold leading-tight">{name}</div>
          </div>
          <div className="grid h-9 min-w-9 place-items-center rounded-xl bg-white/20 px-2 font-display text-sm font-extrabold backdrop-blur">{logo}</div>
        </div>
        <div className="relative mt-3 flex items-center gap-2" style={{ transform: 'translateZ(24px)' }}>
          <div className="h-7 w-10 rounded-md bg-gradient-to-br from-[#FFE7B0] via-[#E7B65A] to-[#9C6B1A] shadow-inner" />
          <Nfc className="size-5 opacity-80" />
        </div>
        <div className="relative mt-2" style={{ transform: 'translateZ(40px)' }}>
          <div className="mono text-[22px] font-bold leading-none tracking-tight drop-shadow">{fmtUSD(balance)}</div>
          <div className="mono mt-1.5 truncate text-[11px] opacity-80">{number} · {institution}</div>
        </div>
        {foot && <div className="relative mt-1 text-[10px] font-semibold opacity-90" style={{ transform: 'translateZ(20px)' }}>{foot}</div>}
      </button>
    </Tilt3D>
  )
}

/* ───────── extruded segmented bar (aging) ───────── */
export function AgingBar3D({ items, height = 44 }: { items: { label: string; value: number; color: string }[]; height?: number }) {
  const tot = items.reduce((a, b) => a + b.value, 0) || 1
  return (
    <div>
      <div className="relative flex w-full gap-[2px]" style={{ height, perspective: 600 }}>
        {items.map((it, i) => (
          <motion.div key={it.label} initial={{ width: 0 }} animate={{ width: `${(it.value / tot) * 100}%` }} transition={{ delay: i * 0.08, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="group relative h-full first:rounded-l-xl last:rounded-r-xl" title={`${it.label}: ${fmtUSD(it.value)}`}
            style={{ background: `linear-gradient(180deg, ${it.color}, ${shade(it.color, 0.55)})`, boxShadow: `inset 0 2px 0 rgba(255,255,255,.35), 0 4px 0 ${shade(it.color, 0.35)}, 0 10px 18px -8px ${it.color}` }}>
            {it.value / tot > 0.09 && <span className="mono absolute inset-0 grid place-items-center text-[11px] font-bold text-white drop-shadow">{Math.round((it.value / tot) * 100)}%</span>}
          </motion.div>
        ))}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
        {items.map((it) => (
          <div key={it.label} className="rounded-xl border border-line bg-surface-3 px-3 py-2">
            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-muted"><span className="size-2 rounded-full" style={{ background: it.color }} />{it.label}</div>
            <div className="mono mt-0.5 text-sm font-bold">{fmtUSD(it.value)}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ───────── vault door (period close) ───────── */
export function VaultDoor({ progress, locked, size = 240 }: { progress: number; locked: boolean; size?: number }) {
  const bolts = 10
  return (
    <div className="relative" style={{ width: size, height: size, perspective: 900 }}>
      <motion.div className="absolute inset-0 rounded-full" animate={{ rotateY: locked ? 0 : -18 }} transition={{ type: 'spring', stiffness: 60, damping: 12 }} style={{ transformStyle: 'preserve-3d', transformOrigin: 'left center' }}>
        <svg viewBox="0 0 240 240" className="h-full w-full overflow-visible">
          <defs>
            <radialGradient id="vault-face" cx=".35" cy=".3"><stop offset="0" stopColor="#5a2a20" /><stop offset=".6" stopColor="#2a0f0b" /><stop offset="1" stopColor="#120605" /></radialGradient>
            <linearGradient id="vault-rim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FC8321" /><stop offset=".5" stopColor="#BC0007" /><stop offset="1" stopColor="#3d0002" /></linearGradient>
            <linearGradient id="vault-prog" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FC8321" /><stop offset="1" stopColor="#22D39A" /></linearGradient>
          </defs>
          <circle cx={120} cy={126} r={112} fill="#000" opacity={0.4} />
          <circle cx={120} cy={120} r={112} fill="url(#vault-rim)" />
          <circle cx={120} cy={120} r={98} fill="url(#vault-face)" stroke="rgba(255,180,140,.2)" />
          {Array.from({ length: bolts }).map((_, i) => {
            const a = (i / bolts) * Math.PI * 2
            const out = locked ? 104 : 94
            return <motion.circle key={i} animate={{ cx: 120 + Math.cos(a) * out, cy: 120 + Math.sin(a) * out }} transition={{ delay: i * 0.03 }} r={6} fill={locked ? '#22D39A' : '#9C7F77'} stroke="#000" strokeOpacity={0.4} />
          })}
          <circle cx={120} cy={120} r={74} fill="none" stroke="var(--surface-3)" strokeWidth={10} opacity={0.6} />
          <motion.circle cx={120} cy={120} r={74} fill="none" stroke="url(#vault-prog)" strokeWidth={10} strokeLinecap="round" strokeDasharray={465} initial={{ strokeDashoffset: 465 }} animate={{ strokeDashoffset: 465 - (progress / 100) * 465 }} transition={{ duration: 1.2 }} transform="rotate(-90 120 120)" style={{ filter: 'drop-shadow(0 0 6px rgba(252,131,33,.7))' }} />
          <motion.g animate={{ rotate: locked ? 360 : progress * 1.8 }} transition={{ type: 'spring', stiffness: 40, damping: 10 }} style={{ transformOrigin: '120px 120px', transformBox: 'view-box' }}>
            {[0, 60, 120].map((d) => <rect key={d} x={116} y={62} width={8} height={116} rx={4} fill="#E7CFC7" opacity={0.85} transform={`rotate(${d} 120 120)`} />)}
            <circle cx={120} cy={120} r={22} fill="url(#vault-rim)" stroke="#FFD3A8" strokeOpacity={0.5} />
          </motion.g>
        </svg>
      </motion.div>
      <div className="pointer-events-none absolute inset-0 grid place-items-center">
        <div className="grid size-11 place-items-center rounded-full bg-black/30 text-white">{locked ? <Lock className="size-5 text-success" /> : <LockOpen className="size-5 text-accent" />}</div>
      </div>
    </div>
  )
}

/* ───────── 3D open ledger book (login hero) ───────── */
export function LedgerBook({ className }: { className?: string }) {
  const rows = [['Cash', '6,020', ''], ['Retail Sales', '', '6,020'], ['Inventory', '', '3,790'], ['COGS', '3,790', ''], ['A/R', '8,420', ''], ['Wholesale', '', '8,420']]
  const Page = ({ side }: { side: 'l' | 'r' }) => (
    <div className={cn('absolute top-0 h-full w-1/2 overflow-hidden p-5', side === 'l' ? 'left-0 rounded-l-2xl' : 'right-0 rounded-r-2xl')}
      style={{ background: 'linear-gradient(180deg,#FFF8F2,#F4E6DC)', boxShadow: side === 'l' ? 'inset -18px 0 24px -14px rgba(90,30,10,.45)' : 'inset 18px 0 24px -14px rgba(90,30,10,.45)' }}>
      <div className="mb-2 flex justify-between border-b-2 border-[#BC0007]/60 pb-1 text-[9px] font-bold uppercase tracking-widest text-[#8f0005]"><span>{side === 'l' ? 'Account' : 'Account'}</span><span>Dr · Cr</span></div>
      {rows.slice(side === 'l' ? 0 : 3, side === 'l' ? 3 : 6).concat(rows.slice(side === 'l' ? 0 : 3, side === 'l' ? 2 : 5)).map((r, i) => (
        <div key={i} className="flex items-center justify-between border-b border-[#E2C9BA] py-1.5 font-mono text-[10px] text-[#3a1a12]"><span>{r[0]}</span><span className="flex gap-3"><span className="w-10 text-right">{r[1]}</span><span className="w-10 text-right text-[#0B7A55]">{r[2]}</span></span></div>
      ))}
      <div className="mt-3 flex justify-end gap-3 font-mono text-[10px] font-bold text-[#8f0005]"><span>Σ 18,230</span><span>= 18,230</span></div>
    </div>
  )
  return (
    <div className={cn('relative', className)} style={{ perspective: 1400 }}>
      <motion.div initial={{ rotateX: 60, opacity: 0 }} animate={{ rotateX: 38, opacity: 1 }} transition={{ type: 'spring', stiffness: 50, damping: 12 }} className="relative mx-auto aspect-[1.55/1] w-full" style={{ transformStyle: 'preserve-3d' }}>
        <div className="absolute -inset-3 rounded-3xl" style={{ background: 'linear-gradient(135deg,#8f0005,#BC0007 40%,#5a0003)', transform: 'translateZ(-14px)', boxShadow: '0 50px 80px -20px rgba(188,0,7,.8)' }} />
        <Page side="l" />
        <Page side="r" />
        <motion.div className="absolute right-0 top-0 h-full w-1/2 origin-left rounded-r-2xl" style={{ background: 'linear-gradient(90deg,#EAD5C7,#FFF8F2)', transformStyle: 'preserve-3d', backfaceVisibility: 'hidden' }}
          animate={{ rotateY: [0, -178, -178, 0] }} transition={{ duration: 6, times: [0, 0.35, 0.65, 1], repeat: Infinity, ease: 'easeInOut' }} />
        <div className="absolute left-1/2 top-0 h-full w-1 -translate-x-1/2 bg-[#8f0005]/40" />
      </motion.div>
    </div>
  )
}
