import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Check, Loader2, Signal, Wifi, BatteryFull, Delete } from 'lucide-react'
import { useL } from '@store/i18n'
import { cn } from '@store/lib/utils'
import { TENANT, PAYMENTS, type PayKey } from '@store/data/store'
import { money, sos } from './bits'

type Stage = 'sending' | 'prompt' | 'processing' | 'done'

/**
 * Simulates the mobile-money USSD push the wallet operator sends to the customer's phone
 * (Hormuud EVC Plus *712*, Telesom Zaad *220*, Somtel eDahab *110*). In production the
 * store calls POST /pay/push and polls until the operator webhook confirms.
 */
export function PayPhone({ wallet, phone, amount, onDone, onCancel }: { wallet: PayKey; phone: string; amount: number; onDone: (ref: string) => void; onCancel: () => void }) {
  const L = useL()
  const w = PAYMENTS.find((p) => p.key === wallet)!
  const [stage, setStage] = React.useState<Stage>('sending')
  const [pin, setPin] = React.useState('')
  const ref = React.useMemo(() => `${w.name.en.split(' ')[0]!.toUpperCase()}-${Math.floor(10_000_000 + Math.random() * 89_999_999)}`, [w])
  React.useEffect(() => { const t = setTimeout(() => setStage('prompt'), 1400); return () => clearTimeout(t) }, [])
  React.useEffect(() => {
    if (pin.length === 4) { setStage('processing'); const t = setTimeout(() => setStage('done'), 1800); return () => clearTimeout(t) }
  }, [pin])
  React.useEffect(() => { if (stage === 'done') { const t = setTimeout(() => onDone(ref), 1600); return () => clearTimeout(t) } }, [stage]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="grid items-center gap-8 md:grid-cols-[auto_1fr]">
      {/* 3D phone */}
      <motion.div initial={{ rotateY: -35, rotateX: 12, y: 40, opacity: 0 }} animate={{ rotateY: -14, rotateX: 6, y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 70, damping: 14 }} style={{ transformPerspective: 1200, transformStyle: 'preserve-3d' }} className="mx-auto">
        <div className="relative h-[460px] w-[230px] rounded-[42px] p-2.5" style={{ background: 'linear-gradient(145deg, #3a3a40, #121216)', boxShadow: '6px 0 0 #0b0b0e, 10px 2px 0 #08080a, 0 50px 80px -20px rgba(0,0,0,.8), inset 0 1px 0 rgba(255,255,255,.2)' }}>
          <div className="absolute left-1/2 top-3.5 z-20 h-5 w-20 -translate-x-1/2 rounded-full bg-black" />
          <div className="relative h-full w-full overflow-hidden rounded-[34px]" style={{ background: `radial-gradient(120% 80% at 50% 0%, ${w.color}55, transparent 60%), linear-gradient(180deg, #101018, #050508)` }}>
            <div className="flex items-center justify-between px-6 pt-3 text-[10px] font-bold text-white/80"><span className="mono">09:41</span><span className="flex items-center gap-1"><Signal className="size-3" /><Wifi className="size-3" /><BatteryFull className="size-3.5" /></span></div>
            <div className="mt-6 text-center text-[10px] font-bold uppercase tracking-[.2em] text-white/50">{w.op.en}</div>
            <AnimatePresence mode="wait">
              {stage === 'sending' && (
                <motion.div key="s" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-24 grid place-items-center text-white">
                  <Loader2 className="size-10 animate-spin" style={{ color: w.color }} />
                  <div className="mt-4 text-xs text-white/70">{L('Codsiga waa la dirayaa…', 'Sending request…')}</div>
                </motion.div>
              )}
              {stage === 'prompt' && (
                <motion.div key="p" initial={{ opacity: 0, scale: 0.85, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ type: 'spring', stiffness: 220, damping: 18 }} className="mx-3 mt-4 rounded-2xl bg-[#1c1c24] p-3 text-white shadow-2xl ring-1 ring-white/10">
                  <div className="text-[11px] leading-relaxed">
                    <b style={{ color: w.color }}>{w.name.en}</b><br />
                    {L(`${TENANT.name} waxay codsanaysaa`, `${TENANT.name} requests`)} <b className="mono">{money(amount)}</b>.<br />
                    {L('Geli PIN-kaaga si aad u ogolaato:', 'Enter your PIN to approve:')}
                  </div>
                  <div className="mt-3 flex justify-center gap-2">{[0, 1, 2, 3].map((i) => <span key={i} className={cn('size-3 rounded-full border border-white/40 transition', pin.length > i && 'border-transparent')} style={pin.length > i ? { background: w.color } : undefined} />)}</div>
                  <div className="mt-3 grid grid-cols-3 gap-1.5">
                    {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '<'].map((k) => k === '' ? <span key="e" /> : (
                      <button key={k} onClick={() => setPin((x) => (k === '<' ? x.slice(0, -1) : (x + k).slice(0, 4)))} className="mono grid h-9 cursor-pointer place-items-center rounded-lg bg-white/8 text-sm font-bold hover:bg-white/15 active:scale-95">{k === '<' ? <Delete className="size-4" /> : k}</button>
                    ))}
                  </div>
                  <div className="mt-2 flex justify-between text-[10px] font-bold"><button onClick={onCancel} className="cursor-pointer text-white/50">{L('Jooji', 'Cancel')}</button><span className="text-white/40">{phone}</span></div>
                </motion.div>
              )}
              {stage === 'processing' && (
                <motion.div key="pr" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-24 grid place-items-center text-white">
                  <div className="relative size-20"><div className="absolute inset-0 animate-spin rounded-full border-4 border-white/10" style={{ borderTopColor: w.color }} /></div>
                  <div className="mt-4 text-xs text-white/70">{L('Waa la xaqiijinayaa…', 'Confirming…')}</div>
                </motion.div>
              )}
              {stage === 'done' && (
                <motion.div key="d" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 14 }} className="mt-16 grid place-items-center px-4 text-center text-white">
                  <div className="grid size-20 place-items-center rounded-full" style={{ background: `linear-gradient(145deg, ${w.color}, ${w.color2})`, boxShadow: `0 0 50px ${w.color}` }}><Check className="size-10" strokeWidth={3} /></div>
                  <div className="mt-5 text-sm font-bold">{L('Lacag-bixintu way guulaysatay', 'Payment successful')}</div>
                  <div className="mono mt-1 text-[10px] text-white/60">{ref}</div>
                  <div className="mt-4 rounded-xl bg-white/8 p-2.5 text-left text-[10px] leading-relaxed text-white/80">[SMS] {L(`Waxaad u dirtay ${money(amount)} ${TENANT.name}. Tix: ${ref}`, `You paid ${money(amount)} to ${TENANT.name}. Ref: ${ref}`)}</div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
      <div>
        <div className="mb-4 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-black text-white" style={{ background: `linear-gradient(145deg, ${w.color}, ${w.color2})` }}>{w.name.en} · <span className="mono">{w.ussd}</span></div>
        <h3 className="font-display text-3xl font-black leading-tight">{stage === 'done' ? L('Waad ku mahadsan tahay! ✓', 'Thank you! ✓') : L('Eeg telefoonkaaga', 'Check your phone')}</h3>
        <p className="mt-2 text-fg-2">{L(`Codsi lacag-bixin ah ayaa loo diray ${phone}. Geli PIN-kaaga ${w.name.en} si aad u dhammaystirto ${money(amount)} (≈ ${sos(amount)}).`, `A payment prompt was sent to ${phone}. Enter your ${w.name.en} PIN to complete ${money(amount)} (≈ ${sos(amount)}).`)}</p>
        <ol className="mt-5 space-y-2.5 text-sm">
          {[[L('Codsi la diray', 'Request sent'), stage !== 'sending'], [L('PIN la geliyay', 'PIN entered'), stage === 'processing' || stage === 'done'], [L('Lacagta la xaqiijiyay', 'Payment confirmed'), stage === 'done']].map(([t, ok], i) => (
            <li key={i} className="flex items-center gap-3"><span className={cn('grid size-6 place-items-center rounded-full text-[11px] font-black transition', ok ? 'bg-success text-white' : 'bg-surface-3 text-muted')}>{ok ? <Check className="size-3.5" /> : i + 1}</span><span className={cn(ok ? 'font-semibold' : 'text-muted')}>{t as string}</span></li>
          ))}
        </ol>
        {stage === 'prompt' && <p className="mt-5 text-xs text-muted">{L('Demo: taabo 4 lambar oo kasta telefoonka.', 'Demo: tap any 4 digits on the phone.')}</p>}
      </div>
    </div>
  )
}
