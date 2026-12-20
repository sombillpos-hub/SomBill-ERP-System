import { useState } from 'react'
import { useNavigate } from 'react-router'
import { motion } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowRight, Eye, EyeOff, Lock, Mail, ShieldCheck } from 'lucide-react'
import { World } from '@super-admin/components/layout/AppShell'
import { Tilt3D, Reactor } from '@super-admin/components/three'
import { Button, Field, Input } from '@super-admin/components/ui/primitives'
import { useAuth } from '@super-admin/store/auth'
import { useUI } from '@super-admin/store/ui'
import { useT } from '@super-admin/i18n'
import logo from '@super-admin/assets/sombill-logo.jpeg'

const schema = z.object({ email: z.string().email('Enter a valid email'), password: z.string().min(6, 'Minimum 6 characters') })

export default function LoginPage() {
  const t = useT()
  const nav = useNavigate()
  const login = useAuth((s) => s.login)
  const { lang, toggleLang } = useUI()
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(schema), defaultValues: { email: 'admin@sombill.so', password: 'sombill2026' } })
  const onSubmit = handleSubmit((v) => { setLoading(true); setTimeout(() => { login(v.email); nav('/super-admin/dashboard') }, 900) })

  return (
    <div className="relative grid min-h-screen place-items-center overflow-hidden p-4">
      <World />
      <button onClick={toggleLang} className="absolute right-5 top-5 z-10 rounded-xl border border-line bg-surface-3 px-3 py-2 text-xs font-bold uppercase cursor-pointer">{lang === 'so' ? 'EN' : 'SO'}</button>
      <div className="relative z-10 grid w-full max-w-5xl items-center gap-10 lg:grid-cols-2">
        <motion.div initial={{ opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }} className="hidden lg:block">
          <Tilt3D max={14}>
            <div className="relative" style={{ transformStyle: 'preserve-3d' }}>
              <img src={logo} alt="SomBill" className="w-full rounded-[40px]" style={{ transform: 'translateZ(40px)', boxShadow: '0 1px 0 #7a0005,0 2px 0 #6a0004,0 3px 0 #5a0003,0 4px 0 #4a0003,0 5px 0 #3a0002,0 6px 0 #2a0002,0 40px 80px -20px rgba(188,0,7,.8)' }} />
              <div className="absolute -bottom-8 -right-8" style={{ transform: 'translateZ(90px)' }}><Reactor value="SB" label="secure" size={130} /></div>
            </div>
          </Tilt3D>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 40, rotateX: -20 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ type: 'spring', stiffness: 90 }} style={{ transformPerspective: 1000 }}>
          <div className="slab beam !rounded-[32px] p-8 md:p-10">
            <div className="mb-8 flex items-center gap-3 lg:hidden"><img src={logo} className="size-12 rounded-2xl" /><span className="font-display text-2xl font-bold">Som<span className="text-accent">Bill</span></span></div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-accent/12 px-3 py-1 text-xs font-bold text-accent"><ShieldCheck className="size-3.5" />Super Admin</div>
            <h1 className="font-display text-3xl font-bold">{t('lg.welcome')}</h1>
            <p className="mt-1 text-sm text-muted">{t('lg.sub')}</p>
            <form onSubmit={onSubmit} className="mt-8 space-y-4">
              <Field label={t('lg.email')} error={errors.email?.message}><Input icon={<Mail />} {...register('email')} /></Field>
              <Field label={t('lg.password')} error={errors.password?.message}>
                <div className="relative"><Input icon={<Lock />} type={show ? 'text' : 'password'} {...register('password')} /><button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-3 text-muted cursor-pointer">{show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button></div>
              </Field>
              <label className="flex items-center gap-2 text-sm text-fg-2"><input type="checkbox" defaultChecked className="size-4 accent-[#E94312]" />{t('lg.remember')}</label>
              <Button variant="primary" size="lg" className="w-full" disabled={loading}>{loading ? <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <>{t('lg.signin')}<ArrowRight /></>}</Button>
            </form>
            <p className="mt-6 text-center text-xs text-muted">Protected by 2FA · SomBill — Trusted Hospitality Partner</p>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
