import * as React from 'react'
import { useNavigate, Navigate } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { ScanFace, Phone, ArrowLeft, ShieldCheck, Languages } from 'lucide-react'
import { useL } from '@mobile/i18n'
import { useUI } from '@mobile/store/ui'
import { useApp } from '@mobile/store/app'
import { OWNER } from '@mobile/data/mobile'
import { Avatar } from '@mobile/components/ui/primitives'
import { PinPad, FaceScan } from '@mobile/components/mobile/bits'
import { CoinOrb } from '@mobile/components/mobile/viz'
import logo from '@mobile/assets/sombill-logo.jpeg'

type Step = 'pin' | 'face' | 'phone' | 'otp'

export default function LoginPage() {
  const L = useL()
  const nav = useNavigate()
  const authed = useApp((s) => s.authed)
  const login = useApp((s) => s.login)
  const faceId = useApp((s) => s.faceId)
  const toggleLang = useUI((s) => s.toggleLang)
  const lang = useUI((s) => s.lang)
  const [step, setStep] = React.useState<Step>(() => (new URLSearchParams(location.search).get('step') as Step) || 'pin')
  const [err, setErr] = React.useState(false)
  const [phone, setPhone] = React.useState('61 555 0142')
  const [otp, setOtp] = React.useState(['', '', '', '', '', ''])
  const enter = React.useCallback(() => { login(); nav('/mobile', { replace: true }) }, [login, nav])
  const onPin = React.useCallback((p: string) => { if (p === OWNER.pin) enter(); else { setErr(true); setTimeout(() => setErr(false), 600) } }, [enter])
  if (authed) return <Navigate to="/mobile" replace />

  return (
    <div className="no-scrollbar absolute inset-0 overflow-y-auto">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[46%] overflow-hidden">
        <div className="absolute inset-0 bg-brand-gradient opacity-95" />
        <div className="absolute inset-0 dotgrid opacity-25" />
        <svg viewBox="0 0 400 300" className="absolute inset-0 h-full w-full" preserveAspectRatio="none"><path d="M-20 250 C 120 160, 220 320, 420 180" stroke="rgba(255,255,255,.35)" strokeWidth="10" fill="none" strokeLinecap="round" /></svg>
        <div className="absolute -bottom-px left-0 right-0 h-16 bg-gradient-to-t from-bg to-transparent" />
      </div>
      <button onClick={toggleLang} className="absolute right-5 top-14 z-10 flex items-center gap-1.5 rounded-full bg-black/25 px-3 py-1.5 text-xs font-bold text-white backdrop-blur cursor-pointer"><Languages className="size-3.5" />{lang === 'so' ? 'SO' : 'EN'}</button>

      <div className="relative flex min-h-full flex-col px-6 pb-8 pt-16">
        <div className="flex flex-col items-center text-white">
          <img src={logo} alt="SomBill" className="h-11 rounded-xl shadow-[0_10px_30px_rgba(0,0,0,.4)]" />
          <p className="mt-2 text-[10px] font-bold uppercase tracking-[.3em] opacity-80">Owner App</p>
        </div>

        <AnimatePresence mode="wait">
          {(step === 'pin' || step === 'face') && (
            <motion.div key="pin" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="slab mt-8 !rounded-[30px] p-6">
              <div className="flex flex-col items-center">
                <div className="relative -mt-16">
                  <Avatar name={OWNER.name} hue={OWNER.hue} size={84} className="!rounded-[26px] ring-4 ring-surface-2" />
                  <span className="cube c-success absolute -bottom-1 -right-1 size-7 !rounded-lg [&_svg]:size-3.5"><ShieldCheck /></span>
                </div>
                <h1 className="mt-3 font-display text-xl font-black">{L('Ku soo dhowow', 'Welcome back')}, {OWNER.name.split(' ')[0]}</h1>
                <p className="text-xs text-muted">Hodan Fashion & Footwear · {L('Mulkiilaha', 'Owner')}</p>
              </div>
              {step === 'face' ? (
                <div className="py-8 text-center">
                  <FaceScan onDone={enter} size={130} />
                  <p className="mt-4 text-sm text-muted">{L('Eeg shaashadda…', 'Look at the screen…')}</p>
                  <button onClick={() => setStep('pin')} className="mt-4 text-xs font-bold text-accent cursor-pointer">{L('Isticmaal PIN', 'Use PIN')}</button>
                </div>
              ) : (
                <div className="mt-6">
                  <p className="mb-4 text-center text-sm text-muted">{L('Geli PIN-kaaga 4-ta god', 'Enter your 4-digit PIN')} <span className="mono text-accent">(demo {OWNER.pin})</span></p>
                  <PinPad onDone={onPin} error={err} faceId={faceId} onFace={() => setStep('face')} />
                </div>
              )}
              <button onClick={() => setStep('phone')} className="mt-5 w-full text-center text-xs font-bold text-muted cursor-pointer">{L('Ma tihid Hodan? Gal akoon kale', 'Not Hodan? Use another account')}</button>
            </motion.div>
          )}

          {step === 'phone' && (
            <motion.div key="phone" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} className="slab mt-10 !rounded-[30px] p-6">
              <button onClick={() => setStep('pin')} className="mb-4 grid size-9 place-items-center rounded-xl bg-surface-3 cursor-pointer" aria-label="back"><ArrowLeft className="size-4" /></button>
              <div className="flex justify-center"><CoinOrb size={96}><Phone className="size-7" /></CoinOrb></div>
              <h1 className="mt-4 text-center font-display text-2xl font-black">{L('Gal SomBill', 'Sign in to SomBill')}</h1>
              <p className="mt-1 text-center text-sm text-muted">{L('Waxaan kuu soo diraynaa koodh SMS ah', 'We’ll text you a 6-digit code')}</p>
              <div className="mt-6 flex h-14 items-center gap-2 rounded-2xl border border-line bg-surface-3 px-4 focus-within:border-accent/60 focus-within:ring-4 focus-within:ring-accent/10">
                <span className="text-xl">🇸🇴</span><span className="mono font-bold text-muted">+252</span>
                <input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" className="mono h-full min-w-0 flex-1 bg-transparent text-lg font-bold outline-none" />
              </div>
              <button onClick={() => setStep('otp')} className="btn-3d mt-5 h-14 w-full rounded-2xl text-base font-bold cursor-pointer">{L('Dir koodhka', 'Send code')}</button>
            </motion.div>
          )}

          {step === 'otp' && (
            <motion.div key="otp" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} className="slab mt-10 !rounded-[30px] p-6">
              <button onClick={() => setStep('phone')} className="mb-4 grid size-9 place-items-center rounded-xl bg-surface-3 cursor-pointer" aria-label="back"><ArrowLeft className="size-4" /></button>
              <h1 className="font-display text-2xl font-black">{L('Geli koodhka', 'Enter the code')}</h1>
              <p className="mt-1 text-sm text-muted">{L('Waxaa loo diray', 'Sent to')} <span className="mono font-bold text-fg-2">+252 {phone}</span></p>
              <div className="mt-6 grid grid-cols-6 gap-2">
                {otp.map((d, i) => (
                  <input key={i} id={`otp-${i}`} value={d} inputMode="numeric" maxLength={1}
                    onChange={(e) => { const v = e.target.value.replace(/\D/g, ''); const n = [...otp]; n[i] = v; setOtp(n); if (v && i < 5) document.getElementById(`otp-${i + 1}`)?.focus(); if (n.every(Boolean)) setTimeout(enter, 250) }}
                    className="key-3d !h-14 w-full !text-center !text-2xl outline-none focus:!border-accent" />
                ))}
              </div>
              <button onClick={() => { setOtp(['4', '8', '1', '9', '0', '2']); setTimeout(enter, 500) }} className="btn-3d mt-5 h-14 w-full rounded-2xl text-base font-bold cursor-pointer">{L('Xaqiiji (demo: buuxi)', 'Verify (demo: autofill)')}</button>
              <p className="mt-4 text-center text-xs text-muted">{L('Koodh ma helin? Dib u dir 0:42', 'No code? Resend in 0:42')}</p>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-auto pt-6 text-center text-[11px] text-muted"><ScanFace className="mx-auto mb-1 size-4" />{L('Xogtaada waa la sir-qariyay · SomBill Cloud', 'Your data is encrypted · SomBill Cloud')}</div>
      </div>
    </div>
  )
}
