import * as React from 'react'
import { useNavigate } from 'react-router'
import { motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, Clock, SkipForward, Sparkles, UploadCloud, X } from 'lucide-react'
import { toast } from 'sonner'
import { STEPS, type StepKey } from '@onboarding/data/setup'
import { useSetup } from '@onboarding/store/setup'
import { nextStep, prevStep, stepIndex } from '@onboarding/lib/progress'
import { useL } from '@onboarding/i18n'
import { useUI } from '@onboarding/store/ui'
import { cn } from '@onboarding/lib/utils'
import { Switch } from '@onboarding/components/ui/primitives'

/* ───────── header of every step ───────── */
export function StepHeader({ step, extra }: { step: StepKey; extra?: React.ReactNode }) {
  const L = useL()
  const lang = useUI((s) => s.lang)
  const st = STEPS.find((s) => s.key === step)!
  const i = stepIndex(step)
  const visit = useSetup((s) => s.visit)
  React.useEffect(() => { visit(step) }, [step, visit])
  return (
    <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div className="flex items-center gap-4">
        <motion.div initial={{ rotateY: -120, scale: 0.6 }} animate={{ rotateY: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 120, damping: 12 }} className={cn('cube size-16 shrink-0 !rounded-2xl [&_svg]:size-7', st.tone)} style={{ transformPerspective: 600 }}>
          <st.icon />
        </motion.div>
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-[.16em] text-muted">
            <span className="text-accent">{L('Tallaabo', 'Step')} {String(i + 1).padStart(2, '0')}</span><span className="opacity-40">/</span><span>{String(STEPS.length).padStart(2, '0')}</span>
            <span className="inline-flex items-center gap-1 rounded-full border border-line px-2 py-0.5 normal-case tracking-normal"><Clock className="size-3" />~{st.mins} {L('daqiiqo', 'min')}</span>
            {!st.required && <span className="rounded-full bg-info/12 px-2 py-0.5 normal-case tracking-normal text-info">{L('Ikhtiyaari', 'Optional')}</span>}
          </div>
          <h1 className="mt-1 font-display text-3xl font-black tracking-tight md:text-[40px] md:leading-[1.05]">{st.title[lang]}</h1>
          <p className="mt-1 max-w-2xl text-sm text-fg-2">{st.desc[lang]}</p>
        </div>
      </div>
      {extra}
    </motion.div>
  )
}

/* ───────── section panel ───────── */
export function Panel({ title, sub, icon, action, children, className, tone = '' }: { title?: React.ReactNode; sub?: React.ReactNode; icon?: React.ReactNode; action?: React.ReactNode; children: React.ReactNode; className?: string; tone?: string }) {
  return (
    <motion.section initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 140, damping: 20 }} className={cn('slab p-5 md:p-6', className)}>
      {(title || action) && (
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            {icon && <span className={cn('cube size-10 shrink-0 [&_svg]:size-[18px]', tone)}>{icon}</span>}
            <div><h3 className="font-display text-lg font-bold leading-tight">{title}</h3>{sub && <p className="text-xs text-muted">{sub}</p>}</div>
          </div>
          {action}
        </div>
      )}
      {children}
    </motion.section>
  )
}

/* ───────── big selectable card ───────── */
export function Choice({ on, onClick, children, className, disabled }: { on: boolean; onClick: () => void; children: React.ReactNode; className?: string; disabled?: boolean }) {
  return (
    <motion.button
      type="button" whileHover={disabled ? undefined : { y: -3 }} whileTap={{ y: 1 }} onClick={onClick} disabled={disabled}
      className={cn('relative cursor-pointer rounded-2xl border p-4 text-left transition disabled:cursor-not-allowed disabled:opacity-50',
        on ? 'border-accent/60 bg-accent/10 shadow-[0_0_0_1px_rgba(252,131,33,.25),0_14px_30px_-14px_rgba(252,131,33,.8)]' : 'border-line bg-surface-3 hover:border-line-strong', className)}
    >
      {on && <span className="absolute right-3 top-3 grid size-5 place-items-center rounded-full bg-brand-gradient text-white shadow-[0_2px_0_#7f0005]"><Check className="size-3" strokeWidth={3} /></span>}
      {children}
    </motion.button>
  )
}

/* ───────── toggle row ───────── */
export function ToggleRow({ title, sub, checked, onChange, icon }: { title: React.ReactNode; sub?: React.ReactNode; checked: boolean; onChange: (v: boolean) => void; icon?: React.ReactNode }) {
  return (
    <label className={cn('flex cursor-pointer items-center gap-3 rounded-2xl border p-3.5 transition', checked ? 'border-accent/30 bg-accent/[.06]' : 'border-line bg-surface-3/70')}>
      {icon && <span className={cn('grid size-9 shrink-0 place-items-center rounded-xl [&_svg]:size-4', checked ? 'bg-brand-gradient text-white shadow-[0_2px_0_#7f0005]' : 'bg-surface-2 text-muted')}>{icon}</span>}
      <div className="min-w-0 flex-1"><div className="text-sm font-bold">{title}</div>{sub && <div className="text-xs text-muted">{sub}</div>}</div>
      <Switch checked={checked} onCheckedChange={onChange} />
    </label>
  )
}

/* ───────── segmented ───────── */
export function Seg<T extends string | number>({ value, onChange, items, className }: { value: T; onChange: (v: T) => void; items: { v: T; l: React.ReactNode }[]; className?: string }) {
  const id = React.useId()
  return (
    <div className={cn('inline-flex flex-wrap gap-1 rounded-xl border border-line bg-surface-3 p-1 shadow-[inset_0_2px_5px_rgba(0,0,0,.18)]', className)}>
      {items.map((it) => (
        <button type="button" key={String(it.v)} onClick={() => onChange(it.v)} className={cn('relative z-0 h-8 cursor-pointer rounded-lg px-3 text-xs font-bold transition-colors', value === it.v ? 'text-white' : 'text-muted hover:text-fg')}>
          {value === it.v && <motion.span layoutId={`seg-${id}`} className="absolute inset-0 -z-10 rounded-lg bg-brand-gradient shadow-[inset_0_1px_0_rgba(255,255,255,.3),0_2px_0_#7f0005]" transition={{ type: 'spring', stiffness: 420, damping: 32 }} />}
          {it.l}
        </button>
      ))}
    </div>
  )
}

/* ───────── tag / chips input ───────── */
export function Chips({ value, onChange, placeholder, tone = 'accent' }: { value: string[]; onChange: (v: string[]) => void; placeholder?: string; tone?: 'accent' | 'info' }) {
  const [t, setT] = React.useState('')
  const add = () => { const v = t.trim(); if (v && !value.includes(v)) onChange([...value, v]); setT('') }
  return (
    <div className="flex min-h-10 flex-wrap items-center gap-1.5 rounded-xl border border-line bg-surface-3 p-1.5 shadow-[inset_0_2px_4px_rgba(0,0,0,.12)] focus-within:border-accent/60">
      {value.map((c) => (
        <motion.span layout initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} key={c} className={cn('inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold', tone === 'accent' ? 'bg-accent/15 text-accent' : 'bg-info/15 text-info')}>
          {c}<button type="button" onClick={() => onChange(value.filter((x) => x !== c))} className="cursor-pointer opacity-60 hover:opacity-100"><X className="size-3" /></button>
        </motion.span>
      ))}
      <input value={t} onChange={(e) => setT(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add() } if (e.key === 'Backspace' && !t && value.length) onChange(value.slice(0, -1)) }} onBlur={add} placeholder={placeholder} className="h-7 min-w-24 flex-1 bg-transparent px-1.5 text-sm outline-none placeholder:text-muted" />
    </div>
  )
}

/* ───────── drag & drop zone ───────── */
export function Dropzone({ accept, onFile, children, className }: { accept: string; onFile: (f: File) => void; children: React.ReactNode; className?: string }) {
  const [over, setOver] = React.useState(false)
  const ref = React.useRef<HTMLInputElement>(null)
  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setOver(true) }} onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); const f = e.dataTransfer.files[0]; if (f) onFile(f) }}
      onClick={() => ref.current?.click()}
      className={cn('group relative cursor-pointer overflow-hidden rounded-2xl border-2 border-dashed p-6 text-center transition', over ? 'border-accent bg-accent/10 scale-[1.01]' : 'border-line-strong bg-surface-3/60 hover:border-accent/50', className)}
    >
      <input ref={ref} type="file" accept={accept} hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) onFile(f); e.target.value = '' }} />
      <div className="pointer-events-none absolute inset-0 opacity-0 transition group-hover:opacity-100" style={{ background: 'radial-gradient(60% 80% at 50% 0%, rgba(252,131,33,.12), transparent)' }} />
      {children}
    </div>
  )
}
export function DropIcon() {
  return <motion.div animate={{ y: [0, -6, 0] }} transition={{ repeat: Infinity, duration: 2.4 }} className="cube mx-auto mb-3 size-14 !rounded-2xl"><UploadCloud className="size-6" /></motion.div>
}

/* ───────── footer nav ───────── */
export function StepFooter({ step, validate, onBeforeNext, nextLabel, summary }: { step: StepKey; validate?: () => string | null; onBeforeNext?: () => void; nextLabel?: string; summary?: React.ReactNode }) {
  const L = useL()
  const nav = useNavigate()
  const markDone = useSetup((s) => s.markDone)
  const skip = useSetup((s) => s.skip)
  const st = STEPS.find((s) => s.key === step)!
  const nx = nextStep(step)
  const pv = prevStep(step)
  const go = (k?: StepKey) => nav(k ? `/onboarding/setup/${k}` : '/onboarding/welcome')
  const next = () => {
    const err = validate?.()
    if (err) { toast.error(err); return }
    onBeforeNext?.()
    markDone(step)
    toast.success(L(`${st.short.so} waa la kaydiyay ✓`, `${st.short.en} saved ✓`))
    go(nx)
  }
  return (
    <div className="sticky bottom-3 z-20 mt-8">
      <div className="slab flex flex-wrap items-center gap-3 !rounded-[22px] !bg-surface-2/90 p-3 pl-4">
        <button type="button" onClick={() => go(pv)} className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-line px-4 text-sm font-bold text-fg-2 hover:text-fg"><ArrowLeft className="size-4" />{L('Dib', 'Back')}</button>
        <div className="hidden min-w-0 flex-1 truncate text-xs text-muted md:block">{summary}</div>
        <div className="ml-auto flex items-center gap-2">
          {!st.required && (
            <button type="button" onClick={() => { skip(step); toast(L('Waad ka boodday — goor dambe ayaad ku soo noqon kartaa', 'Skipped — you can come back any time')); go(nx) }} className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl px-3 text-sm font-bold text-muted hover:text-fg"><SkipForward className="size-4" />{L('Ka bood', 'Skip')}</button>
          )}
          <button type="button" onClick={next} className="btn-3d inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl px-5 text-sm font-bold">
            {nextLabel ?? L('Kaydi & sii wad', 'Save & continue')}<ArrowRight className="size-4" />
          </button>
        </div>
      </div>
    </div>
  )
}

/* ───────── AI-ish smart hint ───────── */
export function Hint({ children, tone = 'accent' }: { children: React.ReactNode; tone?: 'accent' | 'info' | 'warning' | 'success' }) {
  const c = { accent: 'border-accent/25 bg-accent/[.07] text-fg-2 [&>svg]:text-accent', info: 'border-info/25 bg-info/[.07] text-fg-2 [&>svg]:text-info', warning: 'border-warning/30 bg-warning/[.08] text-fg-2 [&>svg]:text-warning', success: 'border-success/30 bg-success/[.08] text-fg-2 [&>svg]:text-success' }[tone]
  return <div className={cn('flex items-start gap-2.5 rounded-2xl border px-3.5 py-3 text-xs leading-relaxed', c)}><Sparkles className="mt-0.5 size-4 shrink-0" /><div>{children}</div></div>
}

export function Stat({ label, value, sub, className }: { label: React.ReactNode; value: React.ReactNode; sub?: React.ReactNode; className?: string }) {
  return (
    <div className={cn('slab-flat p-3.5', className)}>
      <div className="text-[10px] font-bold uppercase tracking-[.14em] text-muted">{label}</div>
      <div className="mono mt-1 text-xl font-black">{value}</div>
      {sub && <div className="text-[11px] text-muted">{sub}</div>}
    </div>
  )
}
