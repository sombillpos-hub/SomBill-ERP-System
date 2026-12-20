import { motion } from 'framer-motion'
import { DENOMS_USD } from '@cashier/data/cashier'

const BILL: Record<number, [string, string]> = {
  100: ['#9fd3b5', '#3e8a63'], 50: ['#f3c58a', '#b0702a'], 20: ['#a8d8a0', '#4c8f43'], 10: ['#f0a98f', '#b9532f'], 5: ['#b9b3e6', '#5f56a8'], 1: ['#d6e2c2', '#7d9160'],
}

/** Greedy split of an amount into bill counts. */
const SHARE: Record<number, number> = { 100: 0.28, 50: 0.2, 20: 0.24, 10: 0.14, 5: 0.09, 1: 0.05 }
export function breakdown(amount: number) {
  let left = Math.floor(amount)
  const out = DENOMS_USD.map((d) => { const n = d === 1 ? 0 : Math.floor((amount * SHARE[d]!) / d); left -= n * d; return { d, n } })
  out[out.length - 1]!.n = Math.max(0, left)
  return out
}

/** Isometric 3D cash drawer that slides open, bills stacked per compartment. */
export function CashDrawer3D({ amount, height = 230 }: { amount: number; height?: number }) {
  const parts = breakdown(amount)
  return (
    <div className="relative mx-auto w-full max-w-[460px]" style={{ height, perspective: 900 }}>
      <motion.div initial={{ y: -40, rotateX: 58 }} animate={{ y: 0, rotateX: 52 }} transition={{ type: 'spring', stiffness: 60, damping: 12, delay: 0.2 }}
        className="absolute inset-x-4 top-2 bottom-12 rounded-[18px]" style={{ transformStyle: 'preserve-3d', transformOrigin: '50% 0%', background: 'linear-gradient(180deg,#2a1714,#160b0a)', boxShadow: 'inset 0 0 0 2px rgba(255,140,100,.12), inset 0 10px 30px rgba(0,0,0,.6)' }}>
        <div className="absolute inset-3 grid grid-cols-6 gap-2" style={{ transformStyle: 'preserve-3d' }}>
          {parts.map(({ d, n }, i) => {
            const vis = Math.min(n, 12)
            const [c1, c2] = BILL[d]!
            return (
              <div key={d} className="relative rounded-lg" style={{ background: 'linear-gradient(180deg,#0d0605,#1d100e)', boxShadow: 'inset 0 3px 8px rgba(0,0,0,.8)', transformStyle: 'preserve-3d' }}>
                {Array.from({ length: vis }).map((_, k) => (
                  <motion.div key={k} initial={{ z: 80, opacity: 0 }} animate={{ z: 2 + k * 2.2, opacity: 1 }} transition={{ delay: 0.5 + i * 0.08 + k * 0.03 }}
                    className="absolute inset-x-1 bottom-2 top-2 rounded-[4px]" style={{ background: `linear-gradient(160deg, ${c1}, ${c2})`, boxShadow: '0 1px 0 rgba(0,0,0,.35)', transform: `translateZ(${2 + k * 2.2}px)` }}>
                    {k === vis - 1 && <div className="mono absolute inset-0 grid place-items-center text-[11px] font-black text-black/60" style={{ transform: 'rotateX(-0deg)' }}>${d}</div>}
                  </motion.div>
                ))}
              </div>
            )
          })}
        </div>
      </motion.div>
      {/* drawer front */}
      <motion.div initial={{ y: -40 }} animate={{ y: 0 }} transition={{ type: 'spring', stiffness: 60, damping: 12, delay: 0.2 }}
        className="absolute inset-x-0 bottom-0 h-14 rounded-2xl" style={{ background: 'var(--sb-gradient)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,.35), 0 2px 0 #8f0005, 0 4px 0 #7f0005, 0 6px 0 #6f0004, 0 24px 40px -12px rgba(188,0,7,.8)' }}>
        <div className="absolute left-1/2 top-1/2 h-2.5 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full bg-black/35 shadow-[inset_0_2px_3px_rgba(0,0,0,.5)]" />
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[10px] font-black uppercase tracking-[.25em] text-white/80">SomBill</div>
        <div className="mono absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-bold text-white/80">POS-HQ-02</div>
      </motion.div>
      <div className="absolute -bottom-2 left-1/2 h-6 w-3/4 -translate-x-1/2 rounded-full bg-black/50 blur-xl" />
    </div>
  )
}
