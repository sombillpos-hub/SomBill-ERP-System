import { createContext, useContext, useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import JsBarcode from 'jsbarcode'
import { QRCodeSVG } from 'qrcode.react'
import { cn, usd, sos } from '@templates/lib/utils'
import { defaultOpts, type DocOpts } from '@templates/store/ui'

/* ───────── context ───────── */
const DocCtx = createContext<DocOpts>(defaultOpts)
export const DocProvider = ({ opts, children }: { opts: DocOpts; children: ReactNode }) => <DocCtx.Provider value={opts}>{children}</DocCtx.Provider>
export function useDoc() {
  const opts = useContext(DocCtx)
  const primary: 'so' | 'en' = opts.lang === 'en' ? 'en' : 'so'
  /** plain string: so, en or "so / en" */
  const t = (so: string, en: string) => (opts.lang === 'so' ? so : opts.lang === 'en' ? en : `${so} / ${en}`)
  /** single language string (primary) */
  const p = (so: string, en: string) => (primary === 'so' ? so : en)
  return { opts, primary, t, p, bi: opts.lang === 'bi' }
}

/** Bilingual label: primary language, plus English underneath in bilingual mode. */
export function T({ so, en, inline }: { so: string; en: string; inline?: boolean }) {
  const { opts } = useDoc()
  if (opts.lang === 'en') return <>{en}</>
  if (opts.lang === 'so') return <>{so}</>
  return inline ? <>{so} <span className="d-inline-en">· {en}</span></> : <>{so}<span className="d-en">{en}</span></>
}

/* ───────── page ───────── */
export function Page({ w, h, className, style, children }: { w: number; h: number | 'auto'; className?: string; style?: CSSProperties; children: ReactNode }) {
  return (
    <div className={cn('doc-page', className)} style={{ width: `${w}mm`, height: h === 'auto' ? 'auto' : `${h}mm`, minHeight: h === 'auto' ? undefined : `${h}mm`, ...style }}>
      {children}
    </div>
  )
}

export function Doc({ className, children }: { className?: string; children: ReactNode }) {
  const { opts } = useDoc()
  return <div className={cn('doc', `ink-${opts.ink}`, className)}>{children}</div>
}

/* ───────── brand marks ───────── */
export function SomBillMark({ tone = 'onWhite', height = 8, tagline }: { tone?: 'onRed' | 'onWhite' | 'mono'; height?: number; tagline?: boolean }) {
  const som = tone === 'onRed' ? '#fff' : tone === 'mono' ? '#000' : '#BC0007'
  const bill = tone === 'mono' ? '#000' : '#FC8321'
  const sw = tone === 'onRed' ? '#fff' : tone === 'mono' ? '#000' : '#BC0007'
  return (
    <svg viewBox="0 0 160 52" style={{ height: `${height}mm`, width: 'auto', display: 'block' }} aria-label="SomBill">
      <path d="M2 44 C 50 52, 118 50, 138 34 C 150 24, 146 12, 128 6 C 150 10, 158 28, 144 40 C 124 56, 50 54, 2 46 Z" fill={sw} />
      <path d="M142 2 L 158 2 L 158 20 C 156 10, 150 4, 142 2 Z" fill={tone === 'mono' ? '#000' : '#FC8321'} />
      <text x="4" y="33" fontFamily="Outfit Variable, Outfit, Segoe UI, Arial" fontWeight="800" fontSize="30" letterSpacing="-1">
        <tspan fill={som}>Som</tspan>
        <tspan fill={bill}>Bill</tspan>
      </text>
      {tagline && <text x="44" y="44" fontFamily="Inter Variable, Inter, Arial" fontWeight="600" fontSize="5.6" fill={som}>Trusted Hospitality Partner</text>}
    </svg>
  )
}

export function TenantMark({ size = 12, mono }: { size?: number; mono?: boolean }) {
  return (
    <span className="d-cube d-display" style={{ width: `${size}mm`, height: `${size}mm`, fontSize: `${size * 1.55}pt`, fontWeight: 800, ...(mono ? { background: '#000', boxShadow: 'none' } : {}) }}>
      H
    </span>
  )
}

/** Swoosh + ember corner used across document bands. */
export function BandArt({ className, color = '#fff' }: { className?: string; color?: string }) {
  return (
    <svg className={cn('d-band-art absolute inset-0 h-full w-full pointer-events-none', className)} viewBox="0 0 210 40" preserveAspectRatio="none">
      <path d="M-4 35 C 60 44, 150 42, 176 24 C 188 15, 184 6, 168 -1 C 196 5, 202 22, 188 32 C 160 49, 60 47, -4 39 Z" fill={color} opacity=".16" />
      <path d="M40 44 C 110 47, 170 40, 196 22" stroke={color} strokeOpacity=".12" strokeWidth=".5" fill="none" />
      <path d="M186 0 L 210 0 L 210 24 C 207 10, 199 3, 186 0 Z" fill="#FC8321" />
    </svg>
  )
}

/* ───────── header band ───────── */
export const TENANT = {
  name: 'Hodan Fashion & Footwear',
  legal: 'Hodan Trading Co. Ltd',
  addr: { so: 'Wadada Maka Al-Mukarama, Degmada Hodan, Muqdisho', en: 'Maka Al-Mukarama Rd, Hodan District, Mogadishu' },
  phone: '+252 61 555 0142',
  email: 'accounts@hodanfashion.so',
  web: 'hodanfashion.so',
  tin: 'TIN 100-482-7731',
  reg: 'Reg. MOCI/2019/04417',
}

export function Band({ title, number, right, compact }: { title: { so: string; en: string }; number: string; right?: ReactNode; compact?: boolean }) {
  const { opts } = useDoc()
  return (
    <div className="d-band relative overflow-hidden text-white" style={{ background: 'var(--grad)', padding: compact ? '7mm 12mm 6mm' : '10mm 12mm 9mm' }}>
      <BandArt />
      <div className="relative flex items-start justify-between gap-[6mm]">
        <div className="flex items-center gap-[3.5mm]" style={{ minWidth: 0 }}>
          <TenantMark size={compact ? 11 : 13} />
          <div>
            <div className="on-band d-display" style={{ fontSize: compact ? '13pt' : '15pt', fontWeight: 800, lineHeight: 1.05 }}>{TENANT.name}</div>
            <div className="on-band-soft" style={{ fontSize: '7pt', color: 'rgba(255,255,255,.82)', marginTop: '1mm' }}>
              {opts.lang === 'en' ? TENANT.addr.en : TENANT.addr.so}
            </div>
            <div className="on-band-soft d-mono" style={{ fontSize: '6.6pt', color: 'rgba(255,255,255,.75)', marginTop: '.6mm', whiteSpace: 'nowrap' }}>
              {TENANT.phone} · {TENANT.email}
            </div>
            <div className="on-band-soft d-mono" style={{ fontSize: '6.6pt', color: 'rgba(255,255,255,.75)', whiteSpace: 'nowrap' }}>
              {TENANT.tin} · {TENANT.reg}
            </div>
          </div>
        </div>
        <div className="text-right" style={{ marginRight: '9mm' }}>
          <div className="on-band d-display" style={{ fontSize: Math.max(title.so.length, title.en.length) > 16 ? (compact ? '14pt' : '17pt') : compact ? '17pt' : '22pt', fontWeight: 800, lineHeight: 1, textTransform: 'uppercase', letterSpacing: '.02em', whiteSpace: 'nowrap' }}>
            <TitleText so={title.so} en={title.en} />
          </div>
          <div className="mt-[2.4mm] flex justify-end">
            <span className="d-pill d-mono" style={{ fontSize: '8pt' }}>№ {number}</span>
          </div>
          {right}
        </div>
      </div>
    </div>
  )
}
function TitleText({ so, en }: { so: string; en: string }) {
  const { opts } = useDoc()
  if (opts.lang === 'en') return <>{en}</>
  if (opts.lang === 'so') return <>{so}</>
  return <>{so}<span className="on-band-soft" style={{ display: 'block', fontSize: '8pt', letterSpacing: '.24em', opacity: .8, marginTop: '1mm' }}>{en}</span></>
}

/* ───────── meta strip ───────── */
export function Meta({ items, cols }: { items: { so: string; en: string; v: ReactNode; strong?: boolean }[]; cols?: number }) {
  return (
    <div className="grid gap-[2mm]" style={{ gridTemplateColumns: `repeat(${cols ?? items.length}, minmax(0, 1fr))` }}>
      {items.map((it, i) => (
        <div key={i} className="d-card" style={{ padding: '2mm 2.6mm' }}>
          <div className="d-cap"><T so={it.so} en={it.en} /></div>
          <div className={cn('mt-[.8mm]', it.strong && 'd-display')} style={{ fontSize: it.strong ? '10pt' : '8.4pt', fontWeight: 700, color: it.strong ? 'var(--brand)' : 'var(--ink)' }}>{it.v}</div>
        </div>
      ))}
    </div>
  )
}

export function Party({ so, en, name, lines, accent }: { so: string; en: string; name: string; lines: ReactNode[]; accent?: string }) {
  return (
    <div className="d-card d-rule-l" style={{ padding: '2.6mm 3.2mm', borderLeftColor: accent ?? 'var(--brand)' }}>
      <div className="d-cap"><T so={so} en={en} /></div>
      <div className="d-display" style={{ fontSize: '11pt', fontWeight: 700, marginTop: '1mm' }}>{name}</div>
      <div style={{ color: 'var(--ink-2)', fontSize: '7.6pt', marginTop: '.6mm' }}>
        {lines.map((l, i) => <div key={i}>{l}</div>)}
      </div>
    </div>
  )
}

export function Th({ so, en, className, style }: { so: string; en: string; className?: string; style?: CSSProperties }) {
  return <th className={className} style={style}><T so={so} en={en} /></th>
}

/* ───────── money ───────── */
export function Money({ v, strong, size }: { v: number; strong?: boolean; size?: string }) {
  return <span className="d-mono" style={{ fontWeight: strong ? 700 : 500, fontSize: size }}>{usd(v)}</span>
}
export function Sos({ v }: { v: number }) {
  const { opts } = useDoc()
  if (!opts.dual) return null
  return <span className="d-mono" style={{ display: 'block', fontSize: '.78em', color: 'var(--ink-3)' }}>≈ {sos(v)}</span>
}

export function TotalsBox({ rows, total, totalLabel, sub }: { rows: { so: string; en: string; v: number; neg?: boolean; muted?: boolean }[]; total: number; totalLabel?: { so: string; en: string }; sub?: ReactNode }) {
  const { opts } = useDoc()
  return (
    <div style={{ width: '74mm' }}>
      {rows.map((r, i) => (
        <div key={i} className="flex items-baseline justify-between" style={{ padding: '1.2mm 1mm', borderBottom: '.25mm dashed var(--rule)', color: r.muted ? 'var(--ink-3)' : 'var(--ink-2)' }}>
          <span style={{ fontSize: '7.6pt' }}><T so={r.so} en={r.en} inline /></span>
          <span className="d-mono" style={{ fontSize: '8.4pt', color: r.neg ? 'var(--brand)' : undefined }}>{r.neg ? '−' : ''}{usd(Math.abs(r.v))}</span>
        </div>
      ))}
      <div className="d-total-slab mt-[3mm] flex items-center justify-between" style={{ padding: '3mm 4mm' }}>
        <div>
          <div className="on-band-soft" style={{ fontSize: '6.6pt', letterSpacing: '.14em', textTransform: 'uppercase', fontWeight: 700, color: 'rgba(255,255,255,.85)' }}>
            <T so={totalLabel?.so ?? 'Wadarta Guud'} en={totalLabel?.en ?? 'Grand Total'} inline />
          </div>
          {opts.dual && <div className="on-band-soft d-mono" style={{ fontSize: '7pt', color: 'rgba(255,255,255,.8)', marginTop: '.4mm' }}>≈ {sos(total)}</div>}
        </div>
        <div className="d-mono" style={{ fontSize: '16pt', fontWeight: 800 }}>{usd(total)}</div>
      </div>
      {sub}
    </div>
  )
}

/* ───────── codes ───────── */
export function Barcode({ value, height = 10, width = 1.3, text = true, fontSize = 9, format = 'CODE128', color = '#1C0F0C' }: { value: string; height?: number; width?: number; text?: boolean; fontSize?: number; format?: string; color?: string }) {
  const ref = useRef<SVGSVGElement>(null)
  useLayoutEffect(() => {
    if (!ref.current) return
    try {
      JsBarcode(ref.current, value, { format, height: height * 3.78, width, displayValue: text, fontSize, margin: 0, font: 'JetBrains Mono', textMargin: 1, lineColor: color, background: 'transparent' })
    } catch { /* invalid input */ }
  }, [value, height, width, text, fontSize, format, color])
  return <svg ref={ref} style={{ display: 'block', maxWidth: '100%' }} />
}

export function QR({ value, size = 18, fg = '#1C0F0C' }: { value: string; size?: number; fg?: string }) {
  return <QRCodeSVG value={value} size={256} level="M" fgColor={fg} bgColor="transparent" style={{ width: `${size}mm`, height: `${size}mm`, display: 'block' }} />
}

/* ───────── stamp ───────── */
const STAMPS: Record<string, { so: string; en: string; color: string }> = {
  paid: { so: 'La Bixiyay', en: 'Paid', color: '#0F8A5F' },
  copy: { so: 'Nuqul', en: 'Copy', color: '#2D6CDF' },
  draft: { so: 'Qabyo', en: 'Draft', color: '#8A706A' },
  approved: { so: 'La Ansixiyay', en: 'Approved', color: '#0F8A5F' },
  overdue: { so: 'Dib u Dhacay', en: 'Overdue', color: '#BC0007' },
}
export function Stamp({ style, size = 1 }: { style?: CSSProperties; size?: number }) {
  const { opts, t } = useDoc()
  const s = STAMPS[opts.stamp]
  if (!s) return null
  return (
    <div className="d-stamp" style={{ color: s.color, fontSize: `${18 * size}pt`, ...style }}>
      {opts.lang === 'bi' ? <>{s.so}<div style={{ fontSize: '.42em', letterSpacing: '.3em' }}>{s.en}</div></> : t(s.so, s.en)}
      <div className="d-mono" style={{ fontSize: '.32em', letterSpacing: '.1em', fontWeight: 600, marginTop: '.6mm' }}>20 DIS 2026 · SOMBILL</div>
    </div>
  )
}

/* ───────── signatures / footer ───────── */
export function Sign({ so, en, name, role, signed }: { so: string; en: string; name?: string; role?: ReactNode; signed?: boolean }) {
  return (
    <div style={{ flex: 1 }}>
      <div style={{ height: '13mm', position: 'relative' }}>
        {signed && (
          <svg viewBox="0 0 120 40" style={{ position: 'absolute', bottom: '0', left: '2mm', height: '12mm' }}>
            <path d="M4 30 C 14 6, 22 6, 24 24 C 26 36, 34 12, 42 18 C 48 22, 46 32, 54 26 C 64 16, 70 30, 80 22 C 88 16, 96 20, 116 12" stroke="#1d3a8a" strokeWidth="1.8" fill="none" strokeLinecap="round" />
          </svg>
        )}
      </div>
      <div style={{ borderTop: '.35mm solid var(--ink)', paddingTop: '1mm' }}>
        <div className="d-cap"><T so={so} en={en} inline /></div>
        {name && <div style={{ fontSize: '7.6pt', fontWeight: 600, marginTop: '.4mm' }}>{name}</div>}
        {role && <div style={{ fontSize: '6.6pt', color: 'var(--ink-3)' }}>{role}</div>}
      </div>
    </div>
  )
}

export function Footer({ page, pages, note }: { page?: number; pages?: number; note?: ReactNode }) {
  const { t } = useDoc()
  return (
    <div style={{ marginTop: 'auto' }}>
      <div style={{ height: '1.2mm', background: 'var(--grad)' }} />
      <div className="flex items-center justify-between" style={{ padding: '2.6mm 12mm 3.4mm', fontSize: '6.6pt', color: 'var(--ink-3)' }}>
        <div className="flex items-center gap-[2mm]">
          <span>{t('Waxaa awood u siiyay', 'Powered by')}</span>
          <SomBillMark height={4.2} />
        </div>
        <div className="text-center" style={{ flex: 1, padding: '0 6mm' }}>{note ?? `${TENANT.legal} · ${TENANT.reg} · ${TENANT.web}`}</div>
        {page && <div className="d-mono">{t('Bog', 'Page')} {page}/{pages ?? 1}</div>}
      </div>
    </div>
  )
}

export function Section({ so, en, children, right }: { so: string; en: string; children?: ReactNode; right?: ReactNode }) {
  return (
    <div className="flex items-center gap-[2.4mm]" style={{ margin: '0 0 2mm' }}>
      <span style={{ width: '2.2mm', height: '2.2mm', background: 'var(--grad)', borderRadius: '.6mm', transform: 'rotate(45deg)' }} />
      <span className="d-display" style={{ fontSize: '9pt', fontWeight: 700 }}><T so={so} en={en} inline /></span>
      <span style={{ flex: 1, height: '.25mm', background: 'var(--rule)' }} />
      {right}
      {children}
    </div>
  )
}

/* ───────── payment rails ───────── */
export const RAILS = [
  { k: 'EVC Plus', who: 'Hormuud', id: '*712*615550142#', c: '#0A8F3C' },
  { k: 'ZAAD', who: 'Telesom', id: '063 444 1290', c: '#0F5CC0' },
  { k: 'eDahab', who: 'Somtel', id: '065 912 2201', c: '#E5A400' },
  { k: 'Premier Bank', who: 'IBAN', id: 'SO62 0001 0042 1180 0774', c: '#5B2A86' },
]
export function PayRails({ ref: docRef, compact }: { ref?: string; compact?: boolean }) {
  return (
    <div className="grid gap-[1.6mm]" style={{ gridTemplateColumns: compact ? '1fr 1fr' : 'repeat(4, minmax(0,1fr))' }}>
      {RAILS.map((r) => (
        <div key={r.k} className="d-card flex items-center gap-[2mm]" style={{ padding: '1.6mm 2mm' }}>
          <span style={{ width: '2mm', alignSelf: 'stretch', borderRadius: '1mm', background: r.c }} />
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: '7pt', fontWeight: 700 }}>{r.k} <span style={{ color: 'var(--ink-3)', fontWeight: 500 }}>· {r.who}</span></div>
            <div className="d-mono" style={{ fontSize: '6.6pt', color: 'var(--ink-2)', whiteSpace: 'nowrap' }}>{r.id}</div>
          </div>
        </div>
      ))}
      {docRef && null}
    </div>
  )
}

export function Variant({ size, color, hex }: { size?: string; color?: string; hex?: string }) {
  return (
    <>
      {size && <span className="chip">{size}</span>}
      {color && <span className="chip">{hex && <span className="swatch" style={{ background: hex }} />}{color}</span>}
    </>
  )
}
