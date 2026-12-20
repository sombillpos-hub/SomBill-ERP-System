import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Lock, ShieldCheck } from 'lucide-react'
import { usePos } from '@cashier/store/pos'
import { useAuth } from '@cashier/store/auth'
import { ME } from '@cashier/data/cashier'
import { PinPad } from '@cashier/components/pos/PinPad'
import { Avatar } from '@cashier/components/ui/primitives'
import { useL } from '@cashier/i18n'

export function LockScreen() {
  const L = useL()
  const locked = usePos((s) => s.locked)
  const setLocked = usePos((s) => s.setLocked)
  const user = useAuth((s) => s.user)
  const [now, setNow] = useState(new Date())
  useEffect(() => { const id = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(id) }, [])
  return (
    <AnimatePresence>
      {locked && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 1.04 }} className="fixed inset-0 z-[200] grid place-items-center overflow-hidden bg-black/80 p-4 backdrop-blur-2xl">
          <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(50% 60% at 50% 30%, rgba(233,67,18,.35), transparent 70%)' }} />
          <motion.div initial={{ rotateX: 40, y: 60, opacity: 0 }} animate={{ rotateX: 0, y: 0, opacity: 1 }} exit={{ rotateX: -30, y: -40, opacity: 0 }} transition={{ type: 'spring', stiffness: 110, damping: 16 }} style={{ transformPerspective: 1200 }} className="slab beam relative w-full max-w-sm !rounded-[34px] !bg-surface-2 p-8 text-center">
            <div className="mono text-6xl font-extrabold tracking-tight">{now.toTimeString().slice(0, 5)}</div>
            <div className="mt-1 text-xs font-semibold uppercase tracking-[.2em] text-muted">{now.toLocaleDateString(L('so-SO', 'en-GB'), { weekday: 'long', day: 'numeric', month: 'long' })}</div>
            <div className="my-6 flex flex-col items-center gap-2">
              <Avatar name={user?.name ?? ME.name} hue={ME.hue} size={64} ring />
              <div className="font-display text-lg font-bold">{user?.name}</div>
              <div className="flex items-center gap-1.5 text-xs text-muted"><Lock className="size-3.5 text-accent" />{L('Shaashadda waa xiran tahay', 'Terminal locked')} · <span className="mono">{ME.terminal}</span></div>
            </div>
            <PinPad onComplete={(p) => { if (p === ME.pin) { setLocked(false); return true } return false }} hint={<span className="flex items-center justify-center gap-1"><ShieldCheck className="size-3.5" />{L('Geli PIN-kaaga 4-ta god (demo: 2580)', 'Enter your 4-digit PIN (demo: 2580)')}</span>} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
