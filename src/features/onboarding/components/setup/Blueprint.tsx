/**
 * Live isometric "company blueprint". Every answer in the wizard builds a piece of
 * the world: HQ tower grows a floor per finished step, each branch becomes a shop or
 * warehouse, staff appear as pegs, products as crates, currencies as coins, payment
 * methods as floating chips, and go-live raises the flag and lights the beacon.
 */
import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useSetup, type Branch } from '@onboarding/store/setup'
import { PAY_METHODS, ROLES, STEPS } from '@onboarding/data/setup'

const S = 19 // px per iso unit
const OX = 300
const OY = 110
const C = 0.866
type V3 = [number, number, number]
const P = ([x, y, z]: V3) => [OX + (x - y) * C * S, OY + (x + y) * 0.5 * S - z * S] as const
const poly = (pts: V3[]) => pts.map((p) => P(p).join(',')).join(' ')

interface Faces { top: string; left: string; right: string }
function boxFaces(x: number, y: number, z: number, w: number, d: number, h: number): Faces {
  return {
    top: poly([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]]),
    right: poly([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]]),
    left: poly([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]]),
  }
}

function Box({ x, y, z = 0, w, d, h, top, left, right, stroke = 'rgba(0,0,0,.25)', children }: {
  x: number; y: number; z?: number; w: number; d: number; h: number; top: string; left: string; right: string; stroke?: string; children?: React.ReactNode
}) {
  const f = boxFaces(x, y, z, w, d, h)
  return (
    <g>
      <polygon points={f.left} fill={left} stroke={stroke} strokeWidth={0.6} />
      <polygon points={f.right} fill={right} stroke={stroke} strokeWidth={0.6} />
      <polygon points={f.top} fill={top} stroke={stroke} strokeWidth={0.6} />
      {children}
    </g>
  )
}

/** Pop-in wrapper anchored at the ground point of an object. */
function Pop({ id, at, delay = 0, children }: { id: string; at: V3; delay?: number; children: React.ReactNode }) {
  const [px, py] = P(at)
  return (
    <motion.g
      key={id}
      initial={{ scale: 0, opacity: 0, y: -30 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      exit={{ scale: 0, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 170, damping: 15, delay }}
      style={{ originX: `${px}px`, originY: `${py}px`, transformBox: 'view-box' } as React.CSSProperties}
    >
      {children}
    </motion.g>
  )
}

const SLOTS: [number, number][] = [[0.8, 0.8], [10.4, 0.8], [0.8, 10.2], [10.6, 10.4], [0.6, 5.6], [10.8, 5.6], [5.4, 0.4], [5.6, 11.2]]

function Windows({ x, y, w, d, h, floors, lit }: { x: number; y: number; w: number; d: number; h: number; floors: number; lit: number }) {
  const out: React.ReactNode[] = []
  for (let f = 0; f < floors; f++) {
    const z = 0.45 + f * (h / floors)
    const on = f < lit
    // left face (y+d)
    for (let i = 0; i < 3; i++) {
      const wx = x + 0.35 + i * ((w - 0.5) / 3)
      out.push(<polygon key={`l${f}${i}`} points={poly([[wx, y + d, z], [wx + 0.5, y + d, z], [wx + 0.5, y + d, z + 0.42], [wx, y + d, z + 0.42]])} fill={on ? '#FFC98F' : 'rgba(255,255,255,.08)'} opacity={on ? 0.95 : 1} />)
    }
    for (let i = 0; i < 3; i++) {
      const wy = y + 0.35 + i * ((d - 0.5) / 3)
      out.push(<polygon key={`r${f}${i}`} points={poly([[x + w, wy, z], [x + w, wy + 0.5, z], [x + w, wy + 0.5, z + 0.42], [x + w, wy, z + 0.42]])} fill={on ? '#FFB067' : 'rgba(255,255,255,.06)'} opacity={on ? 0.85 : 1} />)
    }
  }
  return <>{out}</>
}

function Shop({ b, at }: { b: Branch; at: [number, number] }) {
  const [x, y] = at
  const wh = b.kind === 'warehouse'
  const w = wh ? 2.8 : 2.2
  const d = wh ? 2.2 : 2.2
  const h = wh ? 1.5 : 1.9
  return (
    <g>
      <Box x={x} y={y} w={w} d={d} h={h} top={wh ? '#7d7f8f' : '#FFE1C8'} left={wh ? '#4d4f5e' : '#E94312'} right={wh ? '#363844' : '#A8150A'} />
      {wh ? (
        <>
          {/* roof ridge */}
          <polygon points={poly([[x, y, h], [x + w, y, h], [x + w, y + d / 2, h + 0.6], [x, y + d / 2, h + 0.6]])} fill="#9a9cab" stroke="rgba(0,0,0,.25)" strokeWidth={0.6} />
          <polygon points={poly([[x, y + d / 2, h + 0.6], [x + w, y + d / 2, h + 0.6], [x + w, y + d, h], [x, y + d, h]])} fill="#b7b9c6" stroke="rgba(0,0,0,.25)" strokeWidth={0.6} />
          <polygon points={poly([[x + 0.6, y + d, 0], [x + 2.0, y + d, 0], [x + 2.0, y + d, 1.0], [x + 0.6, y + d, 1.0]])} fill="#262833" />
          {[0.2, 0.4, 0.6, 0.8].map((t) => <polyline key={t} points={poly([[x + 0.6, y + d, t], [x + 2.0, y + d, t]])} stroke="#555" strokeWidth={0.8} fill="none" />)}
        </>
      ) : (
        <>
          {/* awning stripes */}
          {[0, 1, 2, 3].map((i) => (
            <polygon key={i} points={poly([[x + i * (w / 4), y + d, 1.35], [x + (i + 1) * (w / 4), y + d, 1.35], [x + (i + 1) * (w / 4), y + d + 0.45, 1.05], [x + i * (w / 4), y + d + 0.45, 1.05]])} fill={i % 2 ? '#fff' : '#FC8321'} stroke="rgba(0,0,0,.2)" strokeWidth={0.5} />
          ))}
          <polygon points={poly([[x + 0.3, y + d, 0], [x + 1.1, y + d, 0], [x + 1.1, y + d, 0.95], [x + 0.3, y + d, 0.95]])} fill="#FFD2A6" opacity={0.85} />
          <polygon points={poly([[x + 1.3, y + d, 0], [x + 1.9, y + d, 0], [x + 1.9, y + d, 0.95], [x + 1.3, y + d, 0.95]])} fill="#2a0a06" />
          {b.kind === 'both' && <Box x={x + w} y={y + 0.2} w={1.0} d={1.8} h={1.1} top="#9a9cab" left="#4d4f5e" right="#363844" />}
        </>
      )}
      {/* code tag */}
      {(() => { const [tx, ty] = P([x + w / 2, y + d / 2, h + (wh ? 1.3 : 0.9)]); return (
        <g>
          <line x1={tx} y1={ty + 4} x2={tx} y2={P([x + w / 2, y + d / 2, h])[1]} stroke="rgba(252,131,33,.6)" strokeWidth={1} />
          <rect x={tx - 20} y={ty - 10} width={40} height={16} rx={5} fill="rgba(20,8,6,.85)" stroke="#FC8321" strokeWidth={0.8} />
          <text x={tx} y={ty + 1.5} textAnchor="middle" fontSize={8.5} fontWeight={800} fill="#FFD2A6" fontFamily="var(--font-mono)">{b.code}</text>
        </g>
      ) })()}
    </g>
  )
}

function Peg({ at, hue }: { at: V3; hue: number }) {
  const [x, y] = at
  const [hx, hy] = P([x + 0.15, y + 0.15, 0.95])
  return (
    <g>
      <ellipse cx={P([x + 0.15, y + 0.15, 0])[0]} cy={P([x + 0.15, y + 0.15, 0])[1]} rx={6} ry={3} fill="rgba(0,0,0,.35)" />
      <Box x={x} y={y} w={0.3} d={0.3} h={0.7} top={`hsl(${hue} 90% 65%)`} left={`hsl(${hue} 80% 45%)`} right={`hsl(${hue} 85% 32%)`} stroke="rgba(0,0,0,.15)" />
      <circle cx={hx} cy={hy} r={3.6} fill="#F6CBA6" stroke="rgba(0,0,0,.3)" strokeWidth={0.6} />
    </g>
  )
}

function Crate({ x, y, z, lit }: { x: number; y: number; z: number; lit: boolean }) {
  return <Box x={x} y={y} z={z} w={0.7} d={0.7} h={0.6} top={lit ? '#FFC98F' : '#D9A06A'} left={lit ? '#E58A3C' : '#B07440'} right={lit ? '#B85F1F' : '#8A5530'} stroke="rgba(60,25,0,.5)" />
}

export function Blueprint({ compact }: { compact?: boolean }) {
  const s = useSetup()
  const doneCount = STEPS.filter((st) => s.done[st.key]).length
  const hasCo = !!s.company.tradeName
  const floors = 2 + doneCount
  const hqH = 1.2 + floors * 0.62
  const others = s.branches.filter((b) => !b.main).slice(0, SLOTS.length)
  const pays = s.payments.methods.filter((m) => m.enabled).map((m) => PAY_METHODS.find((p) => p.key === m.key)!).slice(0, 6)
  const crates = Math.min(12, s.catalog.products.length)
  const team = s.team.slice(0, 14)
  const stockLit = !!s.done.stock
  const live = s.launched || !!s.done.golive

  // build painter-sorted scene
  type Item = { id: string; depth: number; node: React.ReactNode; at: V3 }
  const items: Item[] = []
  others.forEach((b, i) => {
    const at = SLOTS[i]!
    items.push({ id: b.id, depth: at[0] + at[1] + 2, at: [at[0] + 1, at[1] + 1, 0], node: <Shop b={b} at={at} /> })
  })
  team.forEach((m, i) => {
    const ang = (i / Math.max(team.length, 6)) * Math.PI * 1.1 + 0.15
    const x = 8.7 + Math.cos(ang) * 1.6 - 0.6
    const y = 6.2 + Math.sin(ang) * 2.6
    const hue = ROLES.find((r) => r.key === m.role)?.hue ?? 20
    items.push({ id: m.id, depth: x + y + 0.3, at: [x, y, 0], node: <Peg at={[x, y, 0]} hue={hue} /> })
  })
  for (let i = 0; i < crates; i++) {
    const layer = Math.floor(i / 4)
    const k = i % 4
    const x = 4.3 + (k % 2) * 0.75
    const y = 8.9 + Math.floor(k / 2) * 0.75
    items.push({ id: `cr${i}`, depth: x + y + layer * 0.01 + 0.5, at: [x, y, layer * 0.6], node: <Crate x={x} y={y} z={layer * 0.6} lit={stockLit} /> })
  }
  items.sort((a, b) => a.depth - b.depth)
  const hqDepth = 5 + 5 + 3
  const before = items.filter((i) => i.depth < hqDepth)
  const after = items.filter((i) => i.depth >= hqDepth)

  const [bx, by] = P([6.5, 6.5, hqH + 1.6])
  const roads = others.map((b, i) => { const a = SLOTS[i]!; return { id: b.id, a: P([a[0] + 1.1, a[1] + 1.1, 0]), b: P([6.5, 6.5, 0]) } })

  return (
    <svg viewBox={compact ? '40 40 520 420' : '20 0 560 480'} className="h-auto w-full overflow-visible select-none" role="img" aria-label="Company blueprint">
      <defs>
        <linearGradient id="bp-beam" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stopColor="#FC8321" stopOpacity=".7" /><stop offset="100%" stopColor="#FC8321" stopOpacity="0" /></linearGradient>
        <radialGradient id="bp-glow"><stop offset="0%" stopColor="#FC8321" stopOpacity=".55" /><stop offset="100%" stopColor="#FC8321" stopOpacity="0" /></radialGradient>
        <linearGradient id="bp-hq-l" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#F36A19" /><stop offset="100%" stopColor="#9a0006" /></linearGradient>
        <linearGradient id="bp-hq-r" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#BC0007" /><stop offset="100%" stopColor="#3d0002" /></linearGradient>
        <linearGradient id="bp-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#FFC08A" /><stop offset="100%" stopColor="#FC8321" /></linearGradient>
      </defs>

      {/* ground plate */}
      <Box x={-0.5} y={-0.5} z={-0.7} w={14} d={14} h={0.7} top="var(--bp-ground, rgba(40,16,12,.85))" left="var(--bp-side-l, #2a0f0b)" right="var(--bp-side-r, #1a0806)" stroke="rgba(252,131,33,.25)" />
      {Array.from({ length: 13 }).map((_, i) => (
        <g key={i} opacity={0.5}>
          <polyline points={poly([[i + 0.5, -0.5, 0], [i + 0.5, 13.5, 0]])} stroke="rgba(252,131,33,.12)" strokeWidth={0.6} fill="none" />
          <polyline points={poly([[-0.5, i + 0.5, 0], [13.5, i + 0.5, 0]])} stroke="rgba(252,131,33,.12)" strokeWidth={0.6} fill="none" />
        </g>
      ))}
      {/* roads */}
      {roads.map((r) => <motion.line key={`rd${r.id}`} x1={r.b[0]} y1={r.b[1]} x2={r.a[0]} y2={r.a[1]} stroke="#FC8321" strokeOpacity={0.55} strokeWidth={2} strokeDasharray="5 6" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8 }} />)}

      <AnimatePresence>{before.map((i) => <Pop key={i.id} id={i.id} at={i.at}>{i.node}</Pop>)}</AnimatePresence>

      {/* HQ tower */}
      <AnimatePresence>
        {hasCo && (
          <Pop id="hq" at={[6.5, 6.5, 0]}>
            <ellipse cx={P([6.5, 6.5, 0])[0]} cy={P([6.5, 6.5, 0])[1] + 6} rx={78} ry={30} fill="url(#bp-glow)" opacity={live ? 1 : 0.45} />
            <Box x={4.6} y={4.6} w={3.8} d={3.8} h={0.5} top="#3a1410" left="#250b08" right="#180604" />
            <motion.g animate={{ y: 0 }} key={floors}>
              <Box x={5} y={5} z={0.5} w={3} d={3} h={hqH} top="url(#bp-glass)" left="url(#bp-hq-l)" right="url(#bp-hq-r)" stroke="rgba(0,0,0,.35)">
                <g transform={`translate(0, ${-0.5 * S})`}><Windows x={5} y={5} w={3} d={3} h={hqH} floors={floors} lit={doneCount + 1} /></g>
              </Box>
              {/* roof cap */}
              <Box x={5.6} y={5.6} z={0.5 + hqH} w={1.8} d={1.8} h={0.35} top="#FFE1C8" left="#c2410c" right="#7a0005" />
              {/* logo sign */}
              {(() => { const [sx, sy] = P([6.5, 8.02, 0.5 + hqH * 0.55]); return (
                <g>
                  <rect x={sx - 34} y={sy - 9} width={68} height={18} rx={6} fill="#120604" stroke="#FC8321" strokeWidth={1} transform={`skewY(30) translate(0 ${-sx * Math.tan(Math.PI / 6)})`} />
                  <text x={sx} y={sy + 4} textAnchor="middle" fontSize={9.5} fontWeight={900} fontFamily="var(--font-display)" transform={`skewY(30) translate(0 ${-sx * Math.tan(Math.PI / 6)})`}><tspan fill="#fff">Som</tspan><tspan fill="#FC8321">Bill</tspan></text>
                </g>
              ) })()}
            </motion.g>
            {/* flag + beacon */}
            {live && (
              <g>
                <motion.polygon initial={{ opacity: 0 }} animate={{ opacity: [0.35, 0.8, 0.35] }} transition={{ repeat: Infinity, duration: 2.4 }} points={`${bx - 16},${by + 10} ${bx + 16},${by + 10} ${bx + 4},${by - 180} ${bx - 4},${by - 180}`} fill="url(#bp-beam)" />
                <line x1={bx} y1={by + 14} x2={bx} y2={by - 18} stroke="#FFE1C8" strokeWidth={1.6} />
                <motion.path initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} style={{ originX: `${bx}px` }} d={`M ${bx} ${by - 18} q 12 -4 24 2 q -10 5 -24 9 z`} fill="#22D39A" />
              </g>
            )}
            {/* receipts printer */}
            {s.done.receipts && (
              <g>
                <Box x={8.7} y={4.6} w={0.9} d={0.7} h={0.45} top="#eee" left="#bbb" right="#888" />
                <motion.polygon animate={{ opacity: [0.7, 1, 0.7] }} transition={{ repeat: Infinity, duration: 2 }} points={poly([[8.85, 4.95, 0.45], [9.45, 4.95, 0.45], [9.45, 4.95, 1.35], [8.85, 4.95, 1.35]])} fill="#fffdf9" stroke="#ccc" strokeWidth={0.5} />
              </g>
            )}
            {/* tax shield */}
            {s.done.tax && (() => { const [tx, ty] = P([4.6, 8.4, 1.8]); return <g><path d={`M ${tx} ${ty - 12} l 10 4 v 6 c 0 7 -5 11 -10 13 c -5 -2 -10 -6 -10 -13 v -6 z`} fill="#8A63F5" stroke="#fff" strokeWidth={1} /><text x={tx} y={ty + 3} textAnchor="middle" fontSize={8} fontWeight={900} fill="#fff">%</text></g> })()}
          </Pop>
        )}
      </AnimatePresence>

      <AnimatePresence>{after.map((i) => <Pop key={i.id} id={i.id} at={i.at}>{i.node}</Pop>)}</AnimatePresence>

      {/* currency coins */}
      <AnimatePresence>
        {(s.visited.currency || s.done.currency) && hasCo && [['$', '#FFC43D', '#B07A00'], ...(s.currency.secondary ? [['Sh', '#FFE1C8', '#c2410c']] : [])].map(([sym, c1, c2], i) => {
          const [cx, cy] = P([i ? 10.5 : 2.6, i ? 2.2 : 3.0, Math.min(hqH + 1.6, 6.2)])
          return (
            <motion.g key={sym} initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1, y: [0, -6, 0] }} exit={{ opacity: 0 }} transition={{ y: { repeat: Infinity, duration: 3 + i, ease: 'easeInOut' } }}>
              <ellipse cx={cx} cy={cy + 4} rx={13} ry={5} fill={c2} />
              <ellipse cx={cx} cy={cy} rx={13} ry={5} fill={c1} stroke={c2} />
              <rect x={cx - 13} y={cy} width={26} height={4} fill={c2} />
              <text x={cx} y={cy - 9} textAnchor="middle" fontSize={11} fontWeight={900} fill={c1} fontFamily="var(--font-mono)">{sym}</text>
            </motion.g>
          )
        })}
      </AnimatePresence>

      {/* payment chips */}
      <AnimatePresence>
        {hasCo && (s.visited.payments || s.done.payments) && pays.map((p, i) => {
          const x = 120 + i * 62
          const y = 440 + (i % 2) * 12
          return (
            <motion.g key={p.key} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ delay: i * 0.05 }}>
              <rect x={x} y={y + 3} width={56} height={18} rx={7} fill={p.color2} />
              <rect x={x} y={y} width={56} height={18} rx={7} fill={p.color} />
              <text x={x + 28} y={y + 12.5} textAnchor="middle" fontSize={8.5} fontWeight={900} fill="#fff" style={{ textShadow: '0 1px 0 rgba(0,0,0,.3)' }}>{p.name.split(' ')[0]}</text>
            </motion.g>
          )
        })}
      </AnimatePresence>
    </svg>
  )
}
