import * as React from 'react'
import { useParams } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Check, Delete, MapPin, ShieldCheck, Store } from 'lucide-react'
import { toast } from 'sonner'
import { useL } from '@onboarding/i18n'
import { useUI } from '@onboarding/store/ui'
import { useSetup } from '@onboarding/store/setup'
import { ROLES } from '@onboarding/data/setup'
import { cn } from '@onboarding/lib/utils'
import { Avatar } from '@onboarding/components/ui/primitives'
import { ThemeLangControls, World, Logo } from '@onboarding/components/layout/SetupShell'
import { Tilt3D } from '@onboarding/components/three'

function PinPad({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const press = (k: string) => onChange(k === 'del' ? value.slice(0, -1) : (value + k).slice(0, 4))
  return (
    <div className="mx-auto grid w-[260px] grid-cols-3 gap-2.5">
      {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'].map((k) => k === '' ? <span key="x" /> : (
        <button key={k} onClick={() => press(k)} className="key-3d !h-14 !min-w-0 cursor-pointer !rounded-2xl !text-xl">{k === 'del' ? <Delete className="size-5" /> : k}</button>
      ))}
    </div>
  )
}

export default function JoinPage() {
  const L = useL()
  const lang = useUI((s) => s.lang)
  const { code } = useParams()
  const c = useSetup((s) => s.company)
  const branches = useSetup((s) => s.branches)
  const team = useSetup((s) => s.team)
  const m = team.find((t) => t.role === 'cashier') ?? { name: 'Ayaan Xasan Cali', role: 'cashier' as const, branchId: branches[0]!.id, phone: '+252 61 220 4410' }
  const role = ROLES.find((r) => r.key === m.role)!
  const br = branches.find((b) => b.id === m.branchId) ?? branches[0]!
  const [step, setStep] = React.useState(0)
  const [pin, setPin] = React.useState('')
  const [pin2, setPin2] = React.useState('')
  const cur = step === 1 ? pin : pin2
  const setCur = step === 1 ? setPin : setPin2
  React.useEffect(() => {
    if (step === 1 && pin.length === 4) setTimeout(() => setStep(2), 250)
    if (step === 2 && pin2.length === 4) {
      if (pin2 === pin) setTimeout(() => { setStep(3); toast.success(L('PIN-kaaga waa la dejiyay', 'Your PIN is set')) }, 250)
      else { toast.error(L('PIN-ku isma laha — isku day mar kale', "PINs don't match — try again")); setPin2('') }
    }
  }, [pin, pin2, step]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="relative grid min-h-screen place-items-center px-4 py-10">
      <World />
      <div className="absolute left-5 top-5 z-10"><Logo /></div>
      <ThemeLangControls className="absolute right-5 top-5 z-10" />
      <div className="relative z-10 w-full max-w-md">
        <Tilt3D max={6}>
          <div className="slab beam overflow-hidden !rounded-[32px]">
            <div className="relative p-6 text-white" style={{ background: 'radial-gradient(120% 140% at 0% 0%, #F36A19, #BC0007 55%, #3d0002)' }}>
              <div className="text-[10px] font-bold uppercase tracking-[.2em] text-white/70">{L('Casuumaad', 'Invitation')} · <span className="mono">{code}</span></div>
              <div className="mt-3 flex items-center gap-3">
                <Avatar name={m.name} hue={role.hue} size={54} />
                <div><div className="font-display text-xl font-black">{L(`Salaan, ${m.name.split(' ')[0]}!`, `Hi ${m.name.split(' ')[0]}!`)}</div><div className="text-xs text-white/80">{L(`${c.tradeName} waxay kugu casuuntay SomBill`, `${c.tradeName} invited you to SomBill`)}</div></div>
              </div>
            </div>
            <div className="p-6">
              <AnimatePresence mode="wait">
                <motion.div key={step} initial={{ opacity: 0, x: 40, rotateY: 15 }} animate={{ opacity: 1, x: 0, rotateY: 0 }} exit={{ opacity: 0, x: -40, rotateY: -15 }} transition={{ duration: 0.35 }} style={{ transformPerspective: 1000 }}>
                  {step === 0 && (
                    <div className="space-y-3">
                      <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface-3 p-3"><span className="text-2xl">{role.emoji}</span><div><div className="text-[10px] font-bold uppercase text-muted">{L('Doorkaaga', 'Your role')}</div><div className="font-bold">{role.label[lang]}</div><div className="text-[11px] text-muted">{role.desc[lang]}</div></div></div>
                      <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface-3 p-3"><span className="grid size-9 place-items-center rounded-xl bg-accent/12 text-accent"><Store className="size-4" /></span><div><div className="text-[10px] font-bold uppercase text-muted">{L('Laantaada', 'Your branch')}</div><div className="font-bold">{br.code} · {br.name}</div><div className="flex items-center gap-1 text-[11px] text-muted"><MapPin className="size-3" />{br.city}</div></div></div>
                      <button onClick={() => setStep(1)} className="btn-3d mt-2 inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl font-bold">{L('Aqbal & deji PIN', 'Accept & set PIN')}<ArrowRight className="size-4" /></button>
                    </div>
                  )}
                  {(step === 1 || step === 2) && (
                    <div className="text-center">
                      <div className="font-display text-lg font-bold">{step === 1 ? L('Dooro PIN 4 god ah', 'Choose a 4-digit PIN') : L('Ku celi PIN-ka', 'Confirm your PIN')}</div>
                      <div className="text-xs text-muted">{L('Waxaad ku gelaysaa POS-ka', 'You will use it to sign in to the POS')}</div>
                      <div className="my-5 flex justify-center gap-3">
                        {[0, 1, 2, 3].map((i) => <motion.span key={i} animate={{ scale: cur.length > i ? 1.15 : 1 }} className={cn('size-4 rounded-full border-2', cur.length > i ? 'border-transparent bg-brand-gradient shadow-[0_0_12px_rgba(252,131,33,.8)]' : 'border-line-strong')} />)}
                      </div>
                      <PinPad value={cur} onChange={setCur} />
                    </div>
                  )}
                  {step === 3 && (
                    <div className="text-center">
                      <motion.div initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} className="cube c-success mx-auto grid size-16 !rounded-2xl"><Check className="size-8" strokeWidth={3} /></motion.div>
                      <div className="mt-4 font-display text-xl font-black">{L('Waad diyaar tahay!', "You're all set!")}</div>
                      <p className="mt-1 text-sm text-muted">{L('Ku gal POS-ka adigoo isticmaalaya PIN-kaaga.', 'Sign in at the POS with your PIN.')}</p>
                      <button onClick={() => toast(L('Waxaa la furayaa /cashier/pos …', 'Opening /cashier/pos …'))} className="btn-3d mt-5 inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl font-bold">{L('Fur POS-ka', 'Open POS')}<ArrowRight className="size-4" /></button>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
              <div className="mt-5 flex items-center justify-center gap-1.5 text-[10.5px] text-muted"><ShieldCheck className="size-3.5 text-success" />{L('Link-gani wuxuu dhacayaa 72 saacadood kadib', 'This link expires in 72 hours')}</div>
            </div>
          </div>
        </Tilt3D>
      </div>
    </div>
  )
}
