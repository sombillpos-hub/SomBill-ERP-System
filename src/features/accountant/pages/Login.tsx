import { useState } from 'react'
import { useNavigate } from 'react-router'
import { motion } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowRight, Eye, EyeOff, Lock, Mail, Calculator, Fingerprint, ShieldCheck } from 'lucide-react'
import { World } from '@accountant/components/layout/AppShell'
import { Tilt3D } from '@accountant/components/three'
import { LedgerBook, BalanceScale } from '@accountant/components/three/acct'
import { Button, Field, Input } from '@accountant/components/ui/primitives'
import { useAuth } from '@accountant/store/auth'
import { useUI } from '@accountant/store/ui'
import { ME } from '@accountant/data/acct'
import { useL } from '@accountant/i18n'
import logo from '@accountant/assets/sombill-logo.jpeg'

const schema = z.object({ email: z.string().email('Enter a valid email'), password: z.string().min(6, 'Minimum 6 characters') })

export default function LoginPage() {
  const L = useL()
  const nav = useNavigate()
  const login = useAuth((s) => s.login)
  const { lang, toggleLang } = useUI()
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(schema), defaultValues: { email: ME.email, password: 'sombill2026' } })
  const onSubmit = handleSubmit(() => { setLoading(true); setTimeout(() => { login(ME.email); nav('/accountant/dashboard') }, 700) })

  return (
    <div className="relative grid min-h-screen place-items-center overflow-hidden p-4">
      <World />
      <button onClick={toggleLang} className="absolute right-5 top-5 z-10 rounded-xl border border-line bg-surface-3 px-3 py-2 text-xs font-bold uppercase cursor-pointer">{lang === 'so' ? 'EN' : 'SO'}</button>
      <div className="relative z-10 grid w-full max-w-5xl items-center gap-10 lg:grid-cols-2">
        <motion.div initial={{ opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }} className="hidden lg:block">
          <Tilt3D max={10}>
            <div className="relative" style={{ transformStyle: 'preserve-3d' }}>
              <div className="mb-6 flex items-center gap-4" style={{ transform: 'translateZ(60px)' }}>
                <img src={logo} alt="SomBill" className="size-20 rounded-3xl" style={{ boxShadow: '0 1px 0 #7a0005,0 2px 0 #6a0004,0 3px 0 #5a0003,0 4px 0 #4a0003,0 24px 40px -10px rgba(188,0,7,.8)' }} />
                <div><div className="font-display text-4xl font-extrabold"><span className="text-fg">Som</span><span className="text-accent">Bill</span></div><div className="text-[10px] font-bold uppercase tracking-[.24em] text-muted">Finance · Ledger Deck</div></div>
              </div>
              <div style={{ transform: 'translateZ(30px)' }}><LedgerBook className="w-full" /></div>
              <div className="absolute -bottom-12 -right-4 rounded-3xl border border-line bg-surface-2/90 p-2 shadow-2xl backdrop-blur" style={{ transform: 'translateZ(110px)' }}><BalanceScale debit={18230} credit={18230} size={190} /></div>
            </div>
          </Tilt3D>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 40, rotateX: -20 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ type: 'spring', stiffness: 90 }} style={{ transformPerspective: 1000 }}>
          <div className="slab beam !rounded-[32px] p-8 md:p-10">
            <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-accent/12 px-3 py-1 text-xs font-bold text-accent"><Calculator className="size-3.5" />Accountant · Finance & Ledger</div>
            <h1 className="font-display text-3xl font-bold">{L('Ku soo dhawoow, xisaabiye 📒', 'Welcome back, keeper of the books 📒')}</h1>
            <p className="mt-1 text-sm text-muted">{L('Gal si aad u maamusho journal-yada, kharashaadka, isku-dheelitirka iyo warbixinada maaliyadda.', 'Sign in to manage journals, expenses, reconciliations and financial statements.')}</p>
            <form onSubmit={onSubmit} className="mt-6 space-y-4">
              <Field label={L('Iimaylka', 'Email address')} error={errors.email?.message}><Input icon={<Mail />} {...register('email')} /></Field>
              <Field label={L('Furaha sirta', 'Password')} error={errors.password?.message}>
                <div className="relative"><Input icon={<Lock />} type={show ? 'text' : 'password'} {...register('password')} /><button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-3 text-muted cursor-pointer">{show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button></div>
              </Field>
              <Button variant="primary" size="lg" className="w-full" disabled={loading}>{loading ? <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <>{L('Gal', 'Sign in')}<ArrowRight /></>}</Button>
              <Button type="button" size="lg" className="w-full" onClick={onSubmit}><Fingerprint />{L('Gal Passkey', 'Sign in with passkey')}</Button>
              <p className="flex items-center justify-center gap-1.5 text-[11px] text-muted"><ShieldCheck className="size-3.5 text-success" />{L('2FA waa qasab doorka xisaabiyaha · RLS Supabase', '2FA enforced for finance roles · Supabase RLS')}</p>
            </form>
            <p className="mt-6 text-center text-xs text-muted">SomBill — Trusted Hospitality Partner · demo: naima@hodanfashion.so / sombill2026</p>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
