import { useEffect, useState } from 'react'
import { motion, useAnimationControls } from 'framer-motion'
import { Delete, CornerDownLeft } from 'lucide-react'
import { cn } from '@cashier/lib/utils'

/** Extruded 3D PIN pad. Calls onComplete with the PIN; returns false to shake. */
export function PinPad({ length = 4, onComplete, hint, keyboard = true, size = 'md' }: { length?: number; onComplete: (pin: string) => boolean; hint?: React.ReactNode; keyboard?: boolean; size?: 'sm' | 'md' }) {
  const [pin, setPin] = useState('')
  const [bad, setBad] = useState(false)
  const ctl = useAnimationControls()

  const press = (k: string) => {
    setBad(false)
    if (k === 'del') return setPin((p) => p.slice(0, -1))
    if (k === 'ok') return submit(pin)
    setPin((p) => {
      const n = (p + k).slice(0, length)
      if (n.length === length) setTimeout(() => submit(n), 120)
      return n
    })
  }
  const submit = (p: string) => {
    if (p.length < length) return
    const ok = onComplete(p)
    if (!ok) {
      setBad(true)
      ctl.start({ x: [0, -14, 12, -8, 6, 0], transition: { duration: 0.45 } })
      setTimeout(() => setPin(''), 350)
    }
  }
  useEffect(() => {
    if (!keyboard) return
    const onKey = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) press(e.key)
      else if (e.key === 'Backspace') press('del')
      else if (e.key === 'Enter') press('ok')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'ok']
  const btn = size === 'sm' ? 'h-12 text-lg' : 'h-16 text-2xl'
  return (
    <div className="mx-auto w-full max-w-[300px]">
      <motion.div animate={ctl} className="mb-5 flex justify-center gap-3">
        {Array.from({ length }).map((_, i) => (
          <motion.span key={i} animate={{ scale: i < pin.length ? 1.15 : 1 }} className={cn('size-4 rounded-full border-2 transition-colors', bad ? 'border-danger bg-danger' : i < pin.length ? 'border-transparent bg-brand-gradient shadow-[0_0_14px_rgba(252,131,33,.8)]' : 'border-line-strong')} />
        ))}
      </motion.div>
      {hint && <div className="mb-4 text-center text-xs text-muted">{hint}</div>}
      <div className="grid grid-cols-3 gap-3" style={{ perspective: 600 }}>
        {keys.map((k) => (
          <motion.button
            key={k} type="button" whileTap={{ y: 4, rotateX: 18 }} onClick={() => press(k)}
            className={cn('mono grid place-items-center rounded-2xl font-bold cursor-pointer select-none', btn,
              k === 'ok' ? 'btn-3d' : 'border border-line bg-surface-3 text-fg shadow-[inset_0_1px_0_rgba(255,255,255,.06),0_1px_0_var(--slab-edge),0_2px_0_var(--slab-edge),0_3px_0_var(--slab-edge-2),0_4px_0_var(--slab-edge-2),0_10px_18px_-8px_rgba(0,0,0,.5)] hover:border-accent/40')}
          >
            {k === 'del' ? <Delete className="size-5" /> : k === 'ok' ? <CornerDownLeft className="size-5" /> : k}
          </motion.button>
        ))}
      </div>
    </div>
  )
}
