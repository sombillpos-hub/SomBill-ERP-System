import * as React from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useDragControls } from 'framer-motion'
import { ChevronRight, ScanFace, Delete, ShieldCheck } from 'lucide-react'
import { cn } from '@mobile/lib/utils'
import { useL } from '@mobile/i18n'
import { useApp } from '@mobile/store/app'
import { OWNER } from '@mobile/data/mobile'

/* every overlay lives inside the phone screen (#layer), not on <body> */
export function Layer({ children }: { children: React.ReactNode }) {
  const [el, setEl] = React.useState<HTMLElement | null>(null)
  React.useEffect(() => setEl(document.getElementById('layer')), [])
  return el ? createPortal(children, el) : null
}

export function Sheet({ open, onClose, title, subtitle, children, footer, full, icon }: {
  open: boolean; onClose: () => void; title?: React.ReactNode; subtitle?: React.ReactNode; children: React.ReactNode; footer?: React.ReactNode; full?: boolean; icon?: React.ReactNode
}) {
  const controls = useDragControls()
  return (
    <Layer>
      <AnimatePresence>
        {open && (
          <div className="pointer-events-auto absolute inset-0 z-[70]">
            <motion.div className="absolute inset-0 bg-black/60 backdrop-blur-[3px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
            <motion.div
              role="dialog"
              className={cn('sheet-panel absolute inset-x-0 bottom-0 flex flex-col rounded-t-[30px]', full ? 'top-14' : 'max-h-[88%]')}
              initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 340, damping: 34 }}
              drag="y" dragControls={controls} dragListener={false} dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: 0.6 }}
              onDragEnd={(_, i) => { if (i.offset.y > 110 || i.velocity.y > 600) onClose() }}
            >
              <div className="pointer-events-none absolute inset-x-12 -top-px h-px bg-gradient-to-r from-transparent via-accent to-transparent" />
              <div className="cursor-grab touch-none pb-1 pt-3" onPointerDown={(e) => controls.start(e)}>
                <div className="mx-auto h-1.5 w-11 rounded-full bg-line-strong" />
              </div>
              {title && (
                <div className="flex items-center gap-3 px-5 pb-3 pt-1" onPointerDown={(e) => controls.start(e)}>
                  {icon && <div className="cube size-10 shrink-0 [&_svg]:size-[18px]">{icon}</div>}
                  <div className="min-w-0">
                    <h3 className="truncate font-display text-lg font-bold">{title}</h3>
                    {subtitle && <p className="truncate text-xs text-muted">{subtitle}</p>}
                  </div>
                </div>
              )}
              <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-5 pb-5">{children}</div>
              {footer && <div className="flex gap-2 border-t border-line px-5 pb-7 pt-3">{footer}</div>}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </Layer>
  )
}

export function Section({ title, action, children, className }: { title: React.ReactNode; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn('mt-6', className)}>
      <div className="mb-2.5 flex items-end justify-between px-1">
        <h2 className="font-display text-[15px] font-bold tracking-tight">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  )
}

export function SeeAll({ onClick, label }: { onClick: () => void; label?: string }) {
  const L = useL()
  return (
    <button onClick={onClick} className="flex items-center gap-0.5 text-xs font-bold text-accent cursor-pointer">
      {label ?? L('Dhammaan', 'See all')} <ChevronRight className="size-3.5" />
    </button>
  )
}

export function Row({ icon, title, sub, right, onClick, className }: { icon?: React.ReactNode; title: React.ReactNode; sub?: React.ReactNode; right?: React.ReactNode; onClick?: () => void; className?: string }) {
  const Comp = onClick ? 'button' : 'div'
  return (
    <Comp onClick={onClick} className={cn('flex w-full items-center gap-3 px-3.5 py-3 text-left', onClick && 'cursor-pointer active:bg-surface-3', className)}>
      {icon}
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-semibold">{title}</div>
        {sub && <div className="truncate text-xs text-muted">{sub}</div>}
      </div>
      {right}
    </Comp>
  )
}

export const money = (n: number, d = 0) => `${n < 0 ? '−' : ''}$${Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })}`
export const k = (n: number) => (Math.abs(n) >= 1000 ? `$${(n / 1000).toFixed(n >= 100000 ? 0 : 1)}k` : `$${Math.round(n)}`)

export function Delta({ v, className }: { v: number; className?: string }) {
  const up = v >= 0
  return (
    <span className={cn('inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 mono text-[10px] font-bold', up ? 'bg-success/15 text-success' : 'bg-danger/15 text-danger', className)}>
      {up ? '▲' : '▼'} {Math.abs(v).toFixed(1)}%
    </span>
  )
}

export function Chips<T extends string>({ value, onChange, items, className }: { value: T; onChange: (v: T) => void; items: { v: T; label: React.ReactNode; n?: number }[]; className?: string }) {
  return (
    <div className={cn('no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1', className)}>
      {items.map((it) => (
        <button key={it.v} onClick={() => onChange(it.v)} className={cn('chip', value === it.v && 'on')}>
          {it.label}
          {it.n !== undefined && <span className={cn('mono rounded-full px-1.5 text-[10px]', value === it.v ? 'bg-white/25' : 'bg-surface-2')}>{it.n}</span>}
        </button>
      ))}
    </div>
  )
}

export function Segmented<T extends string>({ value, onChange, items, id }: { value: T; onChange: (v: T) => void; items: { v: T; label: React.ReactNode }[]; id: string }) {
  return (
    <div className="flex rounded-2xl border border-line bg-surface-3 p-1 shadow-[inset_0_2px_6px_rgba(0,0,0,.2)]">
      {items.map((it) => (
        <button key={it.v} onClick={() => onChange(it.v)} className={cn('relative z-0 flex h-9 flex-1 items-center justify-center gap-1.5 rounded-xl text-xs font-bold cursor-pointer [&_svg]:size-4', value === it.v ? 'text-white' : 'text-muted')}>
          {value === it.v && <motion.span layoutId={`seg-${id}`} className="absolute inset-0 -z-10 rounded-xl bg-brand-gradient shadow-[inset_0_1px_0_rgba(255,255,255,.3),0_2px_0_#7f0005]" transition={{ type: 'spring', stiffness: 420, damping: 32 }} />}
          {it.label}
        </button>
      ))}
    </div>
  )
}

/* ───────── PIN pad (3D keys) ───────── */
export function PinPad({ length = 4, onDone, error, faceId, onFace }: { length?: number; onDone: (pin: string) => void; error?: boolean; faceId?: boolean; onFace?: () => void }) {
  const [pin, setPin] = React.useState('')
  React.useEffect(() => {
    if (pin.length === length) { const p = pin; const t = setTimeout(() => { onDone(p); setPin('') }, 160); return () => clearTimeout(t) }
  }, [pin, length, onDone])
  const press = (d: string) => setPin((p) => (p.length < length ? p + d : p))
  return (
    <div>
      <motion.div className="mb-6 flex justify-center gap-4" animate={error ? { x: [0, -12, 12, -8, 8, 0] } : {}} transition={{ duration: 0.4 }}>
        {Array.from({ length }).map((_, i) => (
          <div key={i} className={cn('size-4 rounded-full border-2 transition-all', i < pin.length ? 'scale-110 border-transparent bg-brand-gradient shadow-[0_0_14px_rgba(252,131,33,.8)]' : error ? 'border-danger' : 'border-line-strong')} />
        ))}
      </motion.div>
      <div className="grid grid-cols-3 gap-3">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => <button key={d} className="key-3d" onClick={() => press(d)}>{d}</button>)}
        {faceId ? <button className="key-3d !text-accent" onClick={onFace} aria-label="Face ID"><ScanFace className="size-7" /></button> : <span />}
        <button className="key-3d" onClick={() => press('0')}>0</button>
        <button className="key-3d !text-muted" onClick={() => setPin((p) => p.slice(0, -1))} aria-label="Delete"><Delete className="size-6" /></button>
      </div>
    </div>
  )
}

/* ───────── Face ID scanner ───────── */
export function FaceScan({ onDone, size = 120 }: { onDone: () => void; size?: number }) {
  const [ok, setOk] = React.useState(false)
  React.useEffect(() => { const a = setTimeout(() => setOk(true), 1300); const b = setTimeout(onDone, 1900); return () => { clearTimeout(a); clearTimeout(b) } }, [onDone])
  return (
    <div className="relative mx-auto grid place-items-center" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" className="absolute inset-0">
        {[[8, 30, 8, 8, 30, 8], [70, 8, 92, 8, 92, 30], [92, 70, 92, 92, 70, 92], [30, 92, 8, 92, 8, 70]].map((p, i) => (
          <path key={i} d={`M${p[0]} ${p[1]} L${p[2]} ${p[3]} L${p[4]} ${p[5]}`} fill="none" stroke={ok ? '#22D39A' : '#FC8321'} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" style={{ transition: 'stroke .3s' }} />
        ))}
      </svg>
      <AnimatePresence mode="wait">
        {ok ? (
          <motion.div key="ok" initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} className="cube c-success size-14"><ShieldCheck className="size-7" /></motion.div>
        ) : (
          <motion.div key="scan" exit={{ opacity: 0 }} className="relative size-[62%] overflow-hidden">
            <ScanFace className="size-full text-accent" strokeWidth={1.2} />
            <div className="faceid-scan absolute inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-accent to-transparent shadow-[0_0_12px_#FC8321]" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* confirm sensitive actions with Face ID / PIN */
export function ConfirmSheet({ open, onClose, onConfirm, title, amount }: { open: boolean; onClose: () => void; onConfirm: () => void; title: string; amount?: string }) {
  const L = useL()
  const faceId = useApp((s) => s.faceId)
  const [mode, setMode] = React.useState<'face' | 'pin'>(faceId ? 'face' : 'pin')
  const [err, setErr] = React.useState(false)
  React.useEffect(() => { if (open) { setMode(faceId ? 'face' : 'pin'); setErr(false) } }, [open, faceId])
  const done = React.useCallback(() => { onConfirm(); onClose() }, [onConfirm, onClose])
  return (
    <Sheet open={open} onClose={onClose} title={L('Xaqiiji aqoonsigaaga', 'Confirm it’s you')} subtitle={title} icon={<ShieldCheck />}>
      {amount && <div className="mb-5 text-center"><div className="text-xs font-semibold uppercase tracking-widest text-muted">{L('Qaddarka', 'Amount')}</div><div className="extrude-brand mono text-4xl font-black">{amount}</div></div>}
      {mode === 'face' ? (
        <div className="pb-4 text-center">
          <FaceScan onDone={done} />
          <p className="mt-3 text-sm text-muted">{L('Face ID ayaa la hubinayaa…', 'Checking Face ID…')}</p>
          <button onClick={() => setMode('pin')} className="mt-3 text-xs font-bold text-accent cursor-pointer">{L('Isticmaal PIN', 'Use PIN instead')}</button>
        </div>
      ) : (
        <div className="px-3 pb-2">
          <p className="mb-4 text-center text-sm text-muted">{L(`Geli PIN-kaaga (demo: ${OWNER.pin})`, `Enter your PIN (demo: ${OWNER.pin})`)}</p>
          <PinPad error={err} onDone={(p) => { if (p === OWNER.pin) done(); else { setErr(true); setTimeout(() => setErr(false), 500) } }} faceId={faceId} onFace={() => setMode('face')} />
        </div>
      )}
    </Sheet>
  )
}

export function Empty({ icon, title, sub }: { icon: React.ReactNode; title: string; sub?: string }) {
  return (
    <div className="grid place-items-center py-14 text-center">
      <div className="cube c-success float-y mb-4 size-16 [&_svg]:size-7">{icon}</div>
      <div className="font-display text-lg font-bold">{title}</div>
      {sub && <div className="mt-1 max-w-60 text-sm text-muted">{sub}</div>}
    </div>
  )
}
