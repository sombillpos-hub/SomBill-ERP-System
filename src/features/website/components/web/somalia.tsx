import { motion } from 'framer-motion'
import { CITIES, SOMALIA } from '@website/data/more'
import { cn } from '@website/lib/utils'

const K = 34
const W = Math.round((51.8 - 40.5) * K)
const H = Math.round((12.4 + 2.0) * K)
const px = (lon: number, lat: number) => [(lon - 40.5) * K, (12.4 - lat) * K] as const
const PATH = 'M' + SOMALIA.map(([lo, la]) => px(lo, la).map((n) => n.toFixed(1)).join(',')).join(' L') + ' Z'

/**
 * Extruded 3D map of Somalia with standing "pillars" per city (height = businesses on SomBill)
 * and dashed live-sync beams from the Mogadishu hub.
 */
export function SomaliaMap3D({ className, scale = 1, labels = true, onCity, activeCity }: { className?: string; scale?: number; labels?: boolean; onCity?: (k: string) => void; activeCity?: string | null }) {
  const hub = px(45.34, 2.04)
  const max = Math.max(...CITIES.map((c) => c.shops))
  return (
    <div className={cn('relative', className)} style={{ width: W * scale, height: H * scale * 0.8 }}>
      <div className="x-map" style={{ width: W, height: H, transform: `scale(${scale})`, transformOrigin: '0 0', marginTop: -H * scale * 0.1 }}>
      <div className="x-map-stage" style={{ width: W, height: H, transformOrigin: '50% 50%' }}>
        {/* extrusion: stacked layers going down in Z */}
        {Array.from({ length: 12 }).map((_, i) => (
          <svg key={i} className="x-map-layer" viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ transform: `translateZ(${-i * 1.6}px)` }} aria-hidden>
            <path d={PATH} fill={i === 11 ? 'rgba(0,0,0,.5)' : `hsl(${4 + i}, 90%, ${Math.max(10, 24 - i * 1.2)}%)`} />
          </svg>
        ))}
        {/* top face */}
        <svg className="x-map-layer" viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ transform: 'translateZ(1px)' }} aria-label="Somalia">
          <defs>
            <linearGradient id="x-map-top" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FC8321" /><stop offset=".45" stopColor="#E94312" /><stop offset="1" stopColor="#BC0007" /></linearGradient>
            <pattern id="x-map-grid" width="14" height="14" patternUnits="userSpaceOnUse"><path d="M14 0H0V14" fill="none" stroke="rgba(255,255,255,.12)" strokeWidth=".6" /></pattern>
          </defs>
          <path d={PATH} fill="url(#x-map-top)" stroke="rgba(255,220,190,.9)" strokeWidth="1.2" strokeLinejoin="round" />
          <path d={PATH} fill="url(#x-map-grid)" />
          {CITIES.filter((c) => !c.hub || c.key !== 'mgq').map((c) => {
            const [x, y] = px(c.lon, c.lat)
            const mx = (hub[0] + x) / 2 + (y - hub[1]) * 0.18
            const my = (hub[1] + y) / 2 - (x - hub[0]) * 0.18
            return <path key={c.key} d={`M${hub[0]},${hub[1]} Q${mx},${my} ${x},${y}`} fill="none" stroke="#fff" strokeOpacity=".75" strokeWidth="1.1" className="x-map-beam" />
          })}
          {CITIES.map((c, i) => {
            const [x, y] = px(c.lon, c.lat)
            return (
              <g key={c.key}>
                <circle cx={x} cy={y} r="3" fill="none" stroke="#fff" strokeWidth="1.4" className="x-map-pin" style={{ animationDelay: `${i * 0.25}s` }} />
                <circle cx={x} cy={y} r="3.2" fill="#fff" />
              </g>
            )
          })}
        </svg>
        {/* standing pillars */}
        {CITIES.map((c, i) => {
          const [x, y] = px(c.lon, c.lat)
          const h = 18 + (c.shops / max) * 90
          const on = activeCity === c.key
          return (
            <div key={c.key} onMouseEnter={() => onCity?.(c.key)} style={{ position: 'absolute', left: x - 5, top: y - h, width: 10, height: h, transformOrigin: '50% 100%', transform: 'rotateX(-90deg)', transformStyle: 'preserve-3d', cursor: onCity ? 'pointer' : undefined }}>
              <motion.div initial={{ scaleY: 0 }} whileInView={{ scaleY: 1 }} viewport={{ once: true }} transition={{ delay: 0.3 + i * 0.07, type: 'spring', stiffness: 90, damping: 14 }}
                style={{ position: 'absolute', inset: 0, transformOrigin: '50% 100%', borderRadius: 4, background: on ? 'linear-gradient(180deg,#fff,#FC8321)' : 'linear-gradient(180deg,#FFD7B0,#FC8321 40%,#BC0007)', boxShadow: on ? '0 0 26px #FC8321' : '0 0 14px rgba(252,131,33,.6)' }} />
              {labels && (
                <div style={{ position: 'absolute', bottom: '100%', left: '50%', transform: 'translate(-50%, -6px)', whiteSpace: 'nowrap' }}
                  className={cn('rounded-md border px-1.5 py-0.5 text-[10px] font-bold backdrop-blur', on ? 'border-transparent bg-brand-gradient text-white' : 'border-line bg-surface-2/85 text-fg')}>
                  {c.name} <span className="x-mono opacity-70">{c.shops}</span>
                </div>
              )}
            </div>
          )
        })}
      </div>
      </div>
    </div>
  )
}
