import { useState } from 'react'
import { useNavigate } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowRight, Eye, EyeOff, Lock, Mail, ScanBarcode, KeyRound, Grid3x3 } from 'lucide-react'
import { World } from '@cashier/components/layout/AppShell'
import { Tilt3D, Reactor } from '@cashier/components/three'
import { Avatar, Button, Field, Input } from '@cashier/components/ui/primitives'
import { PinPad } from '@cashier/components/pos/PinPad'
import { useAuth } from '@cashier/store/auth'
import { useUI } from '@cashier/store/ui'
import { ME } from '@cashier/data/cashier'
import { useL } from '@cashier/i18n'
import { cn } from '@cashier/lib/utils'
import logo from '@cashier/assets/sombill-logo.jpeg'

const schema = z.object({ email: z.string().email('Enter a valid email'), password: z.string().min(6, 'Minimum 6 characters') })
const TEAM = [{ name: ME.name, hue: ME.hue, me: true }, { name: 'Bashiir Cali', hue: 24 }, { name: 'Sahra Nuur', hue: 4 }]

export default function LoginPage() {
  const L = useL()
  const nav = useNavigate()
  const login = useAuth((s) => s.login)
  const { lang, toggleLang } = useUI()
  const [mode, setMode] = useState<'pin' | 'email'>('pin')
  const [who, setWho] = useState(0)
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(schema), defaultValues: { email: ME.email, password: 'sombill2026' } })
  const go = () => { setLoading(true); setTimeout(() => { login(ME.email); nav('/cashier/dashboard') }, 700) }
  const onSubmit = handleSubmit(() => go())

  return (
    <div className="relative grid min-h-screen place-items-center overflow-hidden p-4">
      <World />
      <button onClick={toggleLang} className="absolute right-5 top-5 z-10 rounded-xl border border-line bg-surface-3 px-3 py-2 text-xs font-bold uppercase cursor-pointer">{lang === 'so' ? 'EN' : 'SO'}</button>
      <div className="relative z-10 grid w-full max-w-5xl items-center gap-10 lg:grid-cols-2">
        <motion.div initial={{ opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }} className="hidden lg:block">
          <Tilt3D max={14}>
            <div className="relative" style={{ transformStyle: 'preserve-3d' }}>
              <img src={logo} alt="SomBill" className="w-full rounded-[40px]" style={{ transform: 'translateZ(40px)', boxShadow: '0 1px 0 #7a0005,0 2px 0 #6a0004,0 3px 0 #5a0003,0 4px 0 #4a0003,0 5px 0 #3a0002,0 6px 0 #2a0002,0 40px 80px -20px rgba(188,0,7,.8)' }} />
              <div className="absolute -bottom-8 -right-8" style={{ transform: 'translateZ(90px)' }}><Reactor value="POS" label="terminal" size={130} /></div>
              <div className="absolute -left-6 top-8 rounded-2xl border border-line bg-surface-2 px-4 py-3 shadow-2xl" style={{ transform: 'translateZ(110px)' }}><div className="text-[10px] font-bold uppercase tracking-widest text-muted">Terminal</div><div className="mono font-bold">{ME.terminal}</div></div>
            </div>
          </Tilt3D>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 40, rotateX: -20 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ type: 'spring', stiffness: 90 }} style={{ transformPerspective: 1000 }}>
          <div className="slab beam !rounded-[32px] p-8 md:p-10">
            <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-accent/12 px-3 py-1 text-xs font-bold text-accent"><ScanBarcode className="size-3.5" />Cashier · POS</div>
            <h1 className="font-display text-3xl font-bold">{L('Bilow shift-kaaga', 'Start your shift')}</h1>
            <p className="mt-1 text-sm text-muted">{L('Dooro magacaaga oo geli PIN-ka — ama gal email.', 'Pick your name and enter your PIN — or sign in with email.')}</p>
            <div className="mt-5 flex gap-1 rounded-xl border border-line bg-surface-3 p-1">
              {([['pin', Grid3x3, 'PIN'], ['email', Mail, 'Email']] as const).map(([k, I, l]) => <button key={k} onClick={() => setMode(k)} className={cn('flex h-9 flex-1 items-center justify-center gap-2 rounded-lg text-sm font-bold cursor-pointer', mode === k ? 'bg-brand-gradient text-white' : 'text-muted')}><I className="size-4" />{l}</button>)}
            </div>
            <AnimatePresence mode="wait">
              {mode === 'pin' ? (
                <motion.div key="pin" initial={{ opacity: 0, rotateY: -30 }} animate={{ opacity: 1, rotateY: 0 }} exit={{ opacity: 0, rotateY: 30 }} className="mt-6">
                  <div className="mb-5 flex justify-center gap-3">
                    {TEAM.map((m, i) => <button key={m.name} onClick={() => setWho(i)} className={cn('flex flex-col items-center gap-1.5 rounded-2xl p-2 cursor-pointer transition', who === i ? 'bg-accent/10' : 'opacity-60 hover:opacity-100')}><Avatar name={m.name} hue={m.hue} size={48} ring={who === i} /><span className="text-[11px] font-semibold">{m.name.split(' ')[0]}</span></button>)}
                  </div>
                  {loading ? <div className="grid h-[300px] place-items-center"><div className="size-12 animate-spin rounded-2xl border-4 border-accent/30 border-t-accent" /></div>
                    : <PinPad size="sm" onComplete={(p) => { if (p === ME.pin && who === 0) { go(); return true } return false }} hint={<span className="flex items-center justify-center gap-1"><KeyRound className="size-3.5" />{L('Demo PIN: 2580 (Ayaan)', 'Demo PIN: 2580 (Ayaan)')}</span>} />}
                </motion.div>
              ) : (
                <motion.form key="email" initial={{ opacity: 0, rotateY: 30 }} animate={{ opacity: 1, rotateY: 0 }} exit={{ opacity: 0, rotateY: -30 }} onSubmit={onSubmit} className="mt-6 space-y-4">
                  <Field label={L('Iimaylka', 'Email address')} error={errors.email?.message}><Input icon={<Mail />} {...register('email')} /></Field>
                  <Field label={L('Furaha sirta', 'Password')} error={errors.password?.message}>
                    <div className="relative"><Input icon={<Lock />} type={show ? 'text' : 'password'} {...register('password')} /><button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-3 text-muted cursor-pointer">{show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button></div>
                  </Field>
                  <Button variant="primary" size="lg" className="w-full" disabled={loading}>{loading ? <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <>{L('Gal', 'Sign in')}<ArrowRight /></>}</Button>
                </motion.form>
              )}
            </AnimatePresence>
            <p className="mt-6 text-center text-xs text-muted">SomBill — Trusted Hospitality Partner · {ME.terminal}</p>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
