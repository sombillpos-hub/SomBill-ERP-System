import * as React from 'react'
import { Link } from 'react-router'
import { motion, AnimatePresence } from 'framer-motion'
import { toast } from 'sonner'
import { ArrowLeft, ArrowRight, Eye, EyeOff, Lock, Mail, ShieldCheck, KeyRound } from 'lucide-react'
import { useL } from '@website/i18n'
import { cn } from '@website/lib/utils'
import { ROLES, type RoleKey } from '@website/data/site'
import { useUI } from '@website/store/ui'
import { Field, Input } from '@website/components/ui/primitives'
import { World } from '@website/components/layout/WebsiteLayout'
import { Logo, ThemeLangControls } from '@website/components/layout/Navbar'
import { BrowserFrame } from '@website/components/web/motion'
import { Tilt3D } from '@website/components/three'

export default function LoginPage() {
  const L = useL()
  const lang = useUI((s) => s.lang)
  const [role, setRole] = React.useState<RoleKey>('manager')
  const [stage, setStage] = React.useState<'creds' | 'otp'>('creds')
  const [show, setShow] = React.useState(false)
  const [otp, setOtp] = React.useState(['', '', '', '', '', ''])
  const [loading, setLoading] = React.useState(false)
  const refs = React.useRef<(HTMLInputElement | null)[]>([])
  const r = ROLES.find((x) => x.key === role)!

  const submit = (e: React.FormEvent) => { e.preventDefault(); setLoading(true); setTimeout(() => { setLoading(false); setStage('otp'); setTimeout(() => refs.current[0]?.focus(), 50) }, 700) }
  const verify = () => { if (otp.join('').length < 6) return toast.error(L('Geli 6-da god', 'Enter all 6 digits')); setLoading(true); setTimeout(() => { setLoading(false); toast.success(L(`Waa la xaqiijiyay — waxaa laguu wareejinayaa dashboard-ka ${r.title.so}`, `Verified — redirecting to the ${r.title.en} dashboard`)) }, 800) }

  return (
    <div className="relative min-h-screen">
      <World />
      <div className="relative z-10 mx-auto flex max-w-[1320px] items-center justify-between px-5 pt-5 md:px-8">
        <Logo />
        <div className="flex items-center gap-2"><ThemeLangControls /><Link to="/" className="hidden h-9 items-center gap-2 rounded-xl border border-line bg-surface-3 px-3 text-sm font-semibold sm:inline-flex"><ArrowLeft className="size-4" />{L('Website-ka', 'Website')}</Link></div>
      </div>
      <div className="relative z-10 mx-auto grid max-w-[1320px] items-center gap-12 px-5 py-12 md:px-8 lg:grid-cols-[1fr_1.1fr]">
        <motion.div initial={{ opacity: 0, y: 40, rotateX: -20 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} style={{ transformPerspective: 1000 }}>
          <div className="slab beam !rounded-[32px] p-7 md:p-10">
            <h1 className="font-display text-4xl font-black">{L('Ku soo dhawoow mar kale', 'Welcome back')}</h1>
            <p className="mt-1 text-sm text-muted">{L('Dooro doorkaaga oo gal dashboard-kaaga.', 'Pick your role and sign in to your dashboard.')}</p>
            <div className="mt-6 grid grid-cols-3 gap-2">
              {ROLES.map((x) => (
                <button key={x.key} onClick={() => setRole(x.key)} className={cn('relative z-0 flex cursor-pointer flex-col items-center gap-1.5 rounded-2xl border px-2 py-3 text-[11px] font-bold transition', role === x.key ? 'border-transparent text-white' : 'border-line bg-surface-3 text-muted hover:text-fg')}>
                  {role === x.key && <motion.span layoutId="login-role" className="absolute inset-0 -z-10 rounded-2xl bg-brand-gradient shadow-[inset_0_1px_0_rgba(255,255,255,.3),0_3px_0_#7f0005]" />}
                  <x.icon className="size-5" /><span className="truncate">{x.title[lang]}</span>
                </button>
              ))}
            </div>
            <AnimatePresence mode="wait">
              {stage === 'creds' ? (
                <motion.form key="c" onSubmit={submit} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="mt-6 space-y-4">
                  <Field label="Email"><Input icon={<Mail />} type="email" defaultValue="hodan@hodanfashion.so" /></Field>
                  <Field label={L('Furaha sirta', 'Password')}>
                    <div className="relative"><Input icon={<Lock />} type={show ? 'text' : 'password'} defaultValue="sombill2026" /><button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-3 cursor-pointer text-muted">{show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button></div>
                  </Field>
                  <div className="flex items-center justify-between text-xs"><label className="flex items-center gap-2 text-fg-2"><input type="checkbox" defaultChecked className="accent-[#E94312]" />{L('I xasuuso', 'Remember me')}</label><a href="#" className="font-bold text-accent">{L('Ma ilowday furaha?', 'Forgot password?')}</a></div>
                  <button className="btn-3d flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl font-bold">{loading ? <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <>{L('Gal', 'Sign in')}<ArrowRight className="size-4" /></>}</button>
                </motion.form>
              ) : (
                <motion.div key="o" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="mt-6">
                  <div className="flex items-center gap-2 text-sm font-bold"><KeyRound className="size-4 text-accent" />{L('Geli koodka 6-da god ah ee laguu soo diray', 'Enter the 6-digit code we sent you')}</div>
                  <div className="mt-4 flex justify-between gap-2">
                    {otp.map((d, i) => (
                      <input key={i} ref={(el) => { refs.current[i] = el }} value={d} inputMode="numeric" maxLength={1}
                        onChange={(e) => { const v = e.target.value.replace(/\D/g, ''); const n = [...otp]; n[i] = v; setOtp(n); if (v && i < 5) refs.current[i + 1]?.focus() }}
                        onKeyDown={(e) => { if (e.key === 'Backspace' && !otp[i] && i > 0) refs.current[i - 1]?.focus() }}
                        className="key-3d mono !h-14 w-full !min-w-0 text-center text-2xl outline-none focus:border-accent" />
                    ))}
                  </div>
                  <button onClick={verify} className="btn-3d mt-5 flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl font-bold">{loading ? <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <><ShieldCheck className="size-4" />{L('Xaqiiji', 'Verify')}</>}</button>
                  <button onClick={() => setStage('creds')} className="mt-3 w-full cursor-pointer text-center text-xs text-muted">{L('Dib u noqo', 'Back')}</button>
                </motion.div>
              )}
            </AnimatePresence>
            <p className="mt-6 text-center text-sm text-muted">{L('Akoon ma lihid?', 'No account yet?')} <Link to="/register" className="font-bold text-accent">{L('Bilow tijaabo bilaash ah', 'Start a free trial')}</Link></p>
          </div>
        </motion.div>
        <div className="hidden lg:block">
          <AnimatePresence mode="wait">
            <motion.div key={role} initial={{ opacity: 0, rotateY: 25, x: 40 }} animate={{ opacity: 1, rotateY: -8, x: 0 }} exit={{ opacity: 0, rotateY: -25, x: -40 }} transition={{ duration: 0.5 }} style={{ transformPerspective: 1400 }}>
              <Tilt3D max={6}>
                <BrowserFrame src={r.shot} url={`app.sombill.so/${r.key === 'super-admin' ? 'admin' : r.key}`} alt={r.title.en} height={560} />
              </Tilt3D>
              <div className="mt-5 text-center"><div className="font-display text-2xl font-bold">{r.title[lang]}</div><div className="text-sm text-muted">{r.desc[lang]}</div></div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
