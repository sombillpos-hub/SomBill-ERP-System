import * as React from 'react'
import type { Kind } from '@store/data/store'

/** Mix a hex colour toward white (amt > 0) or black (amt < 0). */
export function shade(hex: string, amt: number) {
  const n = parseInt(hex.replace('#', ''), 16)
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255
  const t = amt < 0 ? 0 : 255
  const p = Math.abs(amt)
  r = Math.round((t - r) * p + r); g = Math.round((t - g) * p + g); b = Math.round((t - b) * p + b)
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`
}
const isLight = (hex: string) => {
  const n = parseInt(hex.replace('#', ''), 16)
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 > 170
}

/**
 * Hand-drawn SVG product art. Every variant colour recolours the drawing, so the
 * customer sees the exact colour they pick (real tenants upload photos; this is the fallback art).
 */
export function ProductFigure({ kind, color, className, style }: { kind: Kind; color: string; className?: string; style?: React.CSSProperties }) {
  const uid = React.useId().replace(/:/g, '')
  const hi = shade(color, 0.35)
  const lo = shade(color, -0.35)
  const lo2 = shade(color, -0.55)
  const light = isLight(color)
  const contrast = light ? '#1F1B1C' : '#F4F1EC'
  const accent = 'var(--t-3)'
  const g = (id: string) => `url(#${id}-${uid})`

  const defs = (
    <defs>
      <linearGradient id={`body-${uid}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={hi} />
        <stop offset=".55" stopColor={color} />
        <stop offset="1" stopColor={lo} />
      </linearGradient>
      <linearGradient id={`side-${uid}`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor={lo} />
        <stop offset=".45" stopColor={color} />
        <stop offset="1" stopColor={hi} />
      </linearGradient>
      <linearGradient id={`sole-${uid}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FFFFFF" />
        <stop offset="1" stopColor="#D9D3CB" />
      </linearGradient>
      <linearGradient id={`dark-${uid}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#3a2a22" />
        <stop offset="1" stopColor="#140c08" />
      </linearGradient>
      <linearGradient id={`metal-${uid}`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#FFFFFF" />
        <stop offset=".4" stopColor={hi} />
        <stop offset=".7" stopColor={color} />
        <stop offset="1" stopColor={lo2} />
      </linearGradient>
      <radialGradient id={`gloss-${uid}`} cx=".3" cy=".2" r=".7">
        <stop offset="0" stopColor="#fff" stopOpacity=".55" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </radialGradient>
      <linearGradient id={`lens-${uid}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={shade(color, -0.2)} stopOpacity=".95" />
        <stop offset="1" stopColor="#0b0b10" stopOpacity=".95" />
      </linearGradient>
      <pattern id={`check-${uid}`} width="22" height="22" patternUnits="userSpaceOnUse">
        <rect width="22" height="22" fill={color} />
        <rect width="11" height="22" fill={lo} opacity=".55" />
        <rect width="22" height="11" fill={hi} opacity=".35" />
        <rect x="9" width="3" height="22" fill={contrast} opacity=".35" />
      </pattern>
      <pattern id={`croco-${uid}`} width="14" height="12" patternUnits="userSpaceOnUse">
        <rect width="14" height="12" fill="transparent" />
        <path d="M1 1h11v9H1z" fill="none" stroke={lo2} strokeOpacity=".35" strokeWidth="1.2" rx="3" />
      </pattern>
      <pattern id={`knit-${uid}`} width="6" height="6" patternUnits="userSpaceOnUse">
        <path d="M0 3 Q1.5 0 3 3 T6 3" fill="none" stroke={light ? '#00000022' : '#ffffff22'} strokeWidth="1" />
      </pattern>
    </defs>
  )

  const hanger = (
    <g>
      <path d="M120 10 q10 0 10 9 q0 7 -10 10" fill="none" stroke="#B8B2AA" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M120 29 L70 52 M120 29 L170 52" stroke="#8E877E" strokeWidth="4" strokeLinecap="round" />
    </g>
  )

  let art: React.ReactNode
  switch (kind) {
    case 'sneaker':
    case 'runner':
    case 'kids': {
      const runner = kind === 'runner'
      const kids = kind === 'kids'
      art = (
        <g>
          {/* sole */}
          <path d="M18 150 Q16 172 42 174 L198 174 Q228 172 226 150 Q224 140 210 140 L30 140 Q18 140 18 150Z" fill={kids ? '#F4F1EC' : g('sole')} stroke="#00000018" />
          <path d="M22 158 L222 158" stroke="#0000001f" strokeWidth="1.5" />
          {kids && [0, 1, 2, 3, 4].map((i) => <rect key={i} x={40 + i * 34} y={161} width={24} height={8} rx={4} fill={['#FF4D6A', '#FFB547', '#22D39A', '#5B9BFF', '#A98BFF'][i]} opacity=".9" />)}
          {kind === 'sneaker' && <ellipse cx="62" cy="152" rx="20" ry="7" fill="#9BD7FF" opacity=".55" stroke="#ffffff" />}
          {/* upper */}
          <path d="M26 142 C24 110 38 92 60 86 L92 78 C104 74 110 66 118 58 L132 54 C142 70 162 84 188 98 C212 108 224 122 224 142 Z" fill={g('body')} />
          {runner && <path d="M26 142 C24 110 38 92 60 86 L92 78 C104 74 110 66 118 58 L132 54 C142 70 162 84 188 98 C212 108 224 122 224 142 Z" fill={g('knit')} />}
          <path d="M26 142 C22 116 30 96 46 88 L60 86 C48 100 44 120 46 142Z" fill={lo} />
          <path d="M182 96 C206 104 224 120 224 142 L178 142 C180 124 180 110 182 96Z" fill={hi} opacity=".6" />
          {/* stripe / logo */}
          {!kids && (runner
            ? <path d="M96 132 L130 84 M112 134 L146 90 M128 136 L160 96" stroke={contrast} strokeOpacity=".55" strokeWidth="6" strokeLinecap="round" />
            : <path d="M66 128 C110 128 150 112 198 84 C162 120 120 138 70 137Z" fill={light ? accent : '#F4F1EC'} />)}
          {kids && <>
            <rect x="96" y="80" width="66" height="16" rx="8" fill={contrast} opacity=".85" transform="rotate(24 129 88)" />
            <rect x="110" y="102" width="62" height="16" rx="8" fill={contrast} opacity=".85" transform="rotate(24 141 110)" />
          </>}
          {/* laces */}
          {!kids && [0, 1, 2, 3].map((i) => (
            <rect key={i} x={120 + i * 14} y={60 + i * 9} width="20" height="5" rx="2.5" fill={light ? '#E9E4DC' : '#F4F1EC'} stroke="#00000022" transform={`rotate(32 ${130 + i * 14} ${62 + i * 9})`} />
          ))}
          <path d="M60 86 C80 80 100 76 116 62" stroke="#ffffff" strokeOpacity=".35" strokeWidth="3" fill="none" strokeLinecap="round" />
          <ellipse cx="150" cy="104" rx="70" ry="22" fill={g('gloss')} />
        </g>
      )
      break
    }
    case 'formal':
    case 'boot': {
      const boot = kind === 'boot'
      art = (
        <g>
          <path d="M22 150 L216 150 Q228 151 226 158 L224 162 L26 162 Q16 162 18 155Z" fill={g('dark')} />
          <rect x="24" y="152" width="44" height="18" rx="3" fill={g('dark')} />
          <path d="M26 162 L224 162" stroke="#ffffff22" />
          {boot ? (
            <path d="M28 151 C26 110 28 70 34 34 L86 34 C88 66 94 86 110 96 C142 106 196 116 216 134 C226 142 224 151 216 151Z" fill={g('body')} />
          ) : (
            <path d="M26 151 C24 124 34 106 54 102 L104 98 C120 96 132 90 146 94 C176 102 206 116 218 134 C226 142 224 151 216 151 Z" fill={g('body')} />
          )}
          {boot ? <>
            <path d="M40 60 Q60 90 62 140 L44 140 Q42 100 40 60Z" fill={lo2} opacity=".55" />
            <path d="M36 34 L30 16 L48 16 L50 34" fill={lo} />
            <path d="M34 34 L86 34" stroke={hi} strokeWidth="3" />
          </> : <>
            <path d="M104 98 C112 112 130 118 150 112" stroke={lo2} strokeWidth="2.5" fill="none" />
            {[0, 1, 2].map((i) => <rect key={i} x={108 + i * 11} y={96 + i * 3} width="16" height="3.5" rx="1.7" fill={contrast} opacity=".7" transform={`rotate(-18 ${116 + i * 11} ${98 + i * 3})`} />)}
            <path d="M178 104 C196 112 212 124 216 140" stroke={lo2} strokeWidth="2" fill="none" strokeDasharray="3 3" />
          </>}
          <path d="M150 112 C180 116 204 128 214 142" stroke="#fff" strokeOpacity=".5" strokeWidth="5" fill="none" strokeLinecap="round" />
          <ellipse cx="170" cy="122" rx="44" ry="14" fill={g('gloss')} />
        </g>
      )
      break
    }
    case 'heel':
      art = (
        <g>
          <path d="M40 104 L52 104 L64 176 L56 176 Z" fill={g('dark')} />
          <path d="M34 82 Q60 80 72 102 Q98 142 160 140 L202 140 Q226 142 224 158 Q222 168 202 168 L150 168 Q94 166 60 128 Q46 112 36 112 Z" fill={g('body')} />
          <path d="M150 168 L202 168 Q222 168 224 158" stroke={g('dark')} strokeWidth="5" fill="none" />
          <path d="M38 86 Q60 88 72 108 Q82 124 100 132 Q70 110 40 100Z" fill={lo2} />
          <path d="M100 134 Q140 150 200 146" stroke="#fff" strokeOpacity=".45" strokeWidth="4" fill="none" strokeLinecap="round" />
          <ellipse cx="170" cy="150" rx="40" ry="10" fill={g('gloss')} />
        </g>
      )
      break
    case 'sandal':
      art = (
        <g>
          <rect x="30" y="140" width="38" height="34" rx="4" fill={lo2} />
          <path d="M26 132 L212 150 Q226 152 224 162 L218 168 L36 152 Q22 148 26 132Z" fill={shade(color, 0.15)} />
          <path d="M30 140 L214 160" stroke="#00000030" strokeWidth="2" />
          <path d="M120 142 Q140 92 176 108 Q196 118 198 150" fill="none" stroke={g('body')} strokeWidth="18" strokeLinecap="round" />
          <path d="M44 136 Q56 92 92 98" fill="none" stroke={g('body')} strokeWidth="12" strokeLinecap="round" />
          <circle cx="92" cy="98" r="6" fill="var(--t-3)" stroke="#fff" />
          <path d="M70 120 Q96 108 112 138" fill="none" stroke={g('body')} strokeWidth="10" strokeLinecap="round" />
        </g>
      )
      break
    case 'abaya':
      art = (
        <g>
          {hanger}
          <path d="M96 44 Q120 56 144 44 L178 60 L206 128 L188 134 L170 92 L186 192 L54 192 L70 92 L52 134 L34 128 L62 60 Z" fill={g('body')} />
          <path d="M120 54 L120 192" stroke={lo2} strokeWidth="2" opacity=".6" />
          <path d="M96 44 Q120 66 144 44" fill="none" stroke="#D6A640" strokeWidth="4" />
          <path d="M100 60 Q120 78 140 60" fill="none" stroke="#D6A640" strokeWidth="2" strokeDasharray="2 4" />
          <path d="M52 134 L34 128 M188 134 L206 128" stroke="#D6A640" strokeWidth="5" strokeLinecap="round" />
          {[0, 1, 2, 3].map((i) => <path key={i} d={`M${82 + i * 22} 100 Q${80 + i * 24} 150 ${74 + i * 30} 190`} stroke={lo} strokeOpacity=".5" strokeWidth="2" fill="none" />)}
          <path d="M62 60 L70 92 L56 130" stroke="#fff" strokeOpacity=".18" strokeWidth="6" fill="none" />
        </g>
      )
      break
    case 'shirt':
    case 'kameez':
    case 'jacket': {
      const long = kind === 'kameez'
      art = (
        <g>
          {hanger}
          <path d={`M92 46 L70 54 L36 92 L54 116 L72 100 L72 ${long ? 192 : 172} L168 ${long ? 192 : 172} L168 100 L186 116 L204 92 L170 54 L148 46 Q120 62 92 46Z`} fill={g('body')} />
          {kind === 'jacket' && <>
            <path d="M120 58 L120 172" stroke="#D9D3CB" strokeWidth="3" />
            <path d="M40 96 L66 66 M46 102 L72 72 M50 108 L74 80" stroke="#F4F1EC" strokeWidth="3" />
            <path d="M200 96 L174 66 M194 102 L168 72 M190 108 L166 80" stroke="#F4F1EC" strokeWidth="3" />
            <rect x="72" y="164" width="96" height="10" fill={lo} />
          </>}
          {kind === 'shirt' && <>
            <path d="M92 46 L104 70 L120 58 L136 70 L148 46 Q120 62 92 46Z" fill={hi} />
            {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx="120" cy={78 + i * 20} r="3" fill={contrast} opacity=".6" />)}
            <rect x="134" y="84" width="22" height="20" rx="3" fill="none" stroke={lo2} strokeOpacity=".5" />
          </>}
          {long && <>
            <path d="M104 50 Q120 66 136 50 L132 110 Q120 118 108 110Z" fill="none" stroke="#D6A640" strokeWidth="2.5" />
            {[0, 1, 2, 3].map((i) => <circle key={i} cx="120" cy={66 + i * 12} r="2.4" fill="#D6A640" />)}
          </>}
          <path d="M72 104 L72 168" stroke="#fff" strokeOpacity=".15" strokeWidth="8" />
        </g>
      )
      break
    }
    case 'macawiis':
      art = (
        <g>
          <path d="M60 30 L180 30 L176 186 Q120 196 64 186 Z" fill={g('check')} />
          <path d="M60 30 L180 30 L180 46 L60 46Z" fill={lo2} />
          <path d="M120 46 L112 186" stroke="#00000030" strokeWidth="3" />
          <path d="M60 30 L64 186" stroke="#ffffff30" strokeWidth="6" />
          <path d="M60 30 L180 30 L176 186 Q120 196 64 186 Z" fill={g('gloss')} opacity=".6" />
        </g>
      )
      break
    case 'tote':
    case 'bag': {
      const tote = kind === 'tote'
      art = tote ? (
        <g>
          <path d="M80 82 Q80 30 120 30 Q160 30 160 82" fill="none" stroke={lo} strokeWidth="9" />
          <path d="M46 82 L194 82 L208 184 L32 184Z" fill={g('body')} />
          <path d="M46 82 L194 82 L208 184 L32 184Z" fill={g('croco')} />
          <path d="M46 82 L194 82 L196 96 L44 96Z" fill={lo} />
          <rect x="108" y="100" width="24" height="12" rx="3" fill="#D6A640" />
          <path d="M44 96 L32 184" stroke="#fff" strokeOpacity=".2" strokeWidth="6" />
          <ellipse cx="96" cy="120" rx="50" ry="26" fill={g('gloss')} />
        </g>
      ) : (
        <g>
          <path d="M56 98 Q120 -10 184 98" fill="none" stroke="#D6A640" strokeWidth="4" strokeDasharray="7 3" />
          <rect x="48" y="92" width="144" height="92" rx="24" fill={g('body')} />
          <path d="M48 116 Q48 92 72 92 L168 92 Q192 92 192 116 L192 132 Q120 156 48 132Z" fill={lo} />
          <circle cx="120" cy="140" r="8" fill="#D6A640" stroke="#fff6" />
          <ellipse cx="96" cy="108" rx="40" ry="12" fill={g('gloss')} />
        </g>
      )
      break
    }
    case 'watch':
      art = (
        <g>
          <path d="M96 20 L144 20 L140 66 L100 66Z" fill={light ? '#2a2a2e' : g('side')} />
          <path d="M100 134 L140 134 L144 182 L96 182Z" fill={light ? '#2a2a2e' : g('side')} />
          {[30, 42, 54, 146, 158, 170].map((y) => <path key={y} d={`M100 ${y} L140 ${y}`} stroke="#00000035" />)}
          <rect x="176" y="92" width="12" height="16" rx="3" fill={g('metal')} />
          <circle cx="120" cy="100" r="56" fill={g('metal')} />
          <circle cx="120" cy="100" r="46" fill="#0f1116" />
          <circle cx="120" cy="100" r="46" fill="none" stroke={hi} strokeOpacity=".5" />
          {Array.from({ length: 12 }).map((_, i) => { const a = (i / 12) * Math.PI * 2; return <line key={i} x1={120 + Math.sin(a) * 40} y1={100 - Math.cos(a) * 40} x2={120 + Math.sin(a) * 34} y2={100 - Math.cos(a) * 34} stroke={i % 3 ? '#9aa0aa' : '#fff'} strokeWidth={i % 3 ? 2 : 3.5} /> })}
          <circle cx="104" cy="110" r="10" fill="none" stroke="#ffffff40" />
          <circle cx="136" cy="110" r="10" fill="none" stroke="#ffffff40" />
          <line x1="120" y1="100" x2="120" y2="68" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
          <line x1="120" y1="100" x2="146" y2="92" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
          <line x1="120" y1="100" x2="100" y2="130" stroke="var(--t-3)" strokeWidth="1.8" />
          <circle cx="120" cy="100" r="4" fill="var(--t-3)" />
          <ellipse cx="102" cy="76" rx="26" ry="14" fill={g('gloss')} />
        </g>
      )
      break
    case 'shades':
      art = (
        <g>
          <path d="M28 86 L10 80" stroke={g('metal')} strokeWidth="5" strokeLinecap="round" />
          <path d="M212 86 L230 80" stroke={g('metal')} strokeWidth="5" strokeLinecap="round" />
          <path d="M30 84 Q30 72 46 72 L98 72 Q112 72 110 88 Q106 136 70 138 Q34 136 30 84Z" fill={g('lens')} stroke={g('metal')} strokeWidth="4" />
          <path d="M210 84 Q210 72 194 72 L142 72 Q128 72 130 88 Q134 136 170 138 Q206 136 210 84Z" fill={g('lens')} stroke={g('metal')} strokeWidth="4" />
          <path d="M110 80 Q120 70 130 80" fill="none" stroke={g('metal')} strokeWidth="4" />
          <path d="M44 72 L98 72" stroke={g('metal')} strokeWidth="5" />
          <path d="M142 72 L196 72" stroke={g('metal')} strokeWidth="5" />
          <path d="M44 84 Q60 80 74 100" stroke="#fff" strokeOpacity=".5" strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M156 84 Q172 80 186 100" stroke="#fff" strokeOpacity=".5" strokeWidth="5" fill="none" strokeLinecap="round" />
        </g>
      )
      break
    case 'wallet':
      art = (
        <g>
          <rect x="70" y="52" width="96" height="60" rx="6" fill="#E9E4DC" transform="rotate(-8 118 82)" />
          <rect x="74" y="58" width="96" height="60" rx="6" fill="var(--t-3)" transform="rotate(-3 122 88)" />
          <rect x="40" y="80" width="160" height="100" rx="16" fill={g('body')} />
          <rect x="48" y="88" width="144" height="84" rx="11" fill="none" stroke={hi} strokeDasharray="5 4" strokeWidth="1.6" />
          <path d="M40 120 L200 120" stroke={lo2} strokeWidth="2" />
          <ellipse cx="90" cy="100" rx="40" ry="12" fill={g('gloss')} />
        </g>
      )
      break
  }

  return (
    <svg viewBox="0 0 240 200" className={className} style={style} aria-hidden>
      {defs}
      {art}
    </svg>
  )
}
