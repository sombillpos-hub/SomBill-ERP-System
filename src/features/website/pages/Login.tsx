import * as React from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { motion, AnimatePresence } from 'framer-motion'
import { toast } from 'sonner'
import { ArrowLeft, ArrowRight, Eye, EyeOff, Lock, Mail, ShieldCheck } from 'lucide-react'
import { useL } from '@website/i18n'
import { cn } from '@website/lib/utils'
import { ROLES, type RoleKey } from '@website/data/site'
import { useUI } from '@website/store/ui'
import { Field, Input } from '@website/components/ui/primitives'
import { World } from '@website/components/layout/WebsiteLayout'
import { Logo, ThemeLangControls } from '@website/components/layout/Navbar'
import { BrowserFrame } from '@website/components/web/motion'
import { Tilt3D } from '@website/components/three'
import { useAuth as useSuperAdminAuth } from '@super-admin/store/auth'
import { useSession } from '@/stores/session'
import { ApiError, roleToDashboardRoute } from '@/lib/sombill-api'

// Real seeded Supabase PostgreSQL accounts (password: SomBill@2026)
const ROLE_ACCOUNTS: Record<RoleKey, { email: string; password: string; route: string }> = {
  'super-admin': { email: 'admin@sombill.so', password: 'SomBill@2026', route: '/super-admin/dashboard' },
  manager: { email: 'hodan@hodanfashion.so', password: 'SomBill@2026', route: '/manager/dashboard' },
  cashier: { email: 'ayaan@hodanfashion.so', password: 'SomBill@2026', route: '/cashier/pos' },
  accountant: { email: 'naima@hodanfashion.so', password: 'SomBill@2026', route: '/accountant/dashboard' },
  inventory: { email: 'yusuf@hodanfashion.so', password: 'SomBill@2026', route: '/inventory/dashboard' },
  sales: { email: 'mahad@hodanfashion.so', password: 'SomBill@2026', route: '/sales/dashboard' },
}

export default function LoginPage() {
  const L = useL()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const lang = useUI((s) => s.lang)
  const loginSuperAdmin = useSuperAdminAuth((s) => s.login)
  const sessionLogin = useSession((s) => s.login)
  const verifyOtp = useSession((s) => s.verifyOtp)

  const [role, setRole] = React.useState<RoleKey>('super-admin')
  const [email, setEmail] = React.useState(ROLE_ACCOUNTS['super-admin'].email)
  const [password, setPassword] = React.useState(ROLE_ACCOUNTS['super-admin'].password)
  const [show, setShow] = React.useState(false)
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [mfa, setMfa] = React.useState<{ challengeId: string; destination: string; devCode?: string } | null>(null)
  const [otp, setOtp] = React.useState('')

  const r = ROLES.find((x) => x.key === role)!
  const access = ROLE_ACCOUNTS[role]

  const selectRole = (nextRole: RoleKey) => {
    setRole(nextRole)
    setEmail(ROLE_ACCOUNTS[nextRole].email)
    setPassword(ROLE_ACCOUNTS[nextRole].password)
    setError(null)
    setMfa(null)
  }

  const finishLogin = (userRole: Parameters<typeof roleToDashboardRoute>[0], userEmail: string, userName: string) => {
    if (userRole === 'super_admin') {
      loginSuperAdmin(userEmail)
    }
    const nextParam = searchParams.get('next')
    const target = nextParam && nextParam.startsWith('/') ? nextParam : roleToDashboardRoute(userRole)
    toast.success(
      L(
        `Ku soo dhawoow ${userName}!`,
        `Welcome back, ${userName}!`,
      ),
    )
    navigate(target, { replace: true })
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      if (mfa) {
        const res = await verifyOtp(mfa.challengeId, otp.trim())
        finishLogin(res.user.role, res.user.email, res.user.name)
        return
      }
      const res = await sessionLogin(email.trim(), password)
      if ('mfaRequired' in res) {
        setMfa({ challengeId: res.challengeId, destination: res.destination, devCode: res.devCode })
        toast.info(L(`Koodhka xaqiijinta waxaa loo diray ${res.destination}`, `Verification code sent to ${res.destination}`))
        return
      }
      finishLogin(res.user.role, res.user.email, res.user.name)
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.message
          : L('Server-ka Backend lama gaari karo — hubi in backend-ku shidan yahay.', 'Cannot reach Backend API — make sure the backend server is running.')
      setError(msg)
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative min-h-screen">
      <World />
      <div className="relative z-10 mx-auto flex max-w-[1320px] items-center justify-between px-5 pt-5 md:px-8">
        <Logo />
        <div className="flex items-center gap-2">
          <ThemeLangControls />
          <Link to="/" className="hidden h-9 items-center gap-2 rounded-xl border border-line bg-surface-3 px-3 text-sm font-semibold sm:inline-flex">
            <ArrowLeft className="size-4" />{L('Website-ka', 'Website')}
          </Link>
        </div>
      </div>

      <div className="relative z-10 mx-auto grid max-w-[1320px] items-center gap-12 px-5 py-12 md:px-8 lg:grid-cols-[1fr_1.1fr]">
        <motion.div initial={{ opacity: 0, y: 40, rotateX: -20 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} style={{ transformPerspective: 1000 }}>
          <div className="slab beam !rounded-[32px] p-7 md:p-10">
            <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-success/30 bg-success/10 px-3 py-1 text-[11px] font-bold text-success">
              <ShieldCheck className="size-3.5" />
              {L('Live JWT Auth · Supabase PostgreSQL', 'Live JWT Auth · Supabase PostgreSQL')}
            </div>
            <h1 className="font-display text-4xl font-black">{L('Ku soo dhawoow mar kale', 'Welcome back')}</h1>
            <p className="mt-1 text-sm text-muted">{L('Dooro doorkaaga ama geli email-kaaga & furaha sirta ee dhabta ah.', 'Pick a role preset or sign in with your real SomBill credentials.')}</p>

            <div className="mt-6 grid grid-cols-3 gap-2">
              {ROLES.map((x) => (
                <button
                  key={x.key}
                  type="button"
                  onClick={() => selectRole(x.key)}
                  className={cn(
                    'relative z-0 flex cursor-pointer flex-col items-center gap-1.5 rounded-2xl border px-2 py-3 text-[11px] font-bold transition',
                    role === x.key ? 'border-transparent text-white' : 'border-line bg-surface-3 text-muted hover:text-fg',
                  )}
                >
                  {role === x.key && (
                    <motion.span
                      layoutId="login-role"
                      className="absolute inset-0 -z-10 rounded-2xl bg-brand-gradient shadow-[inset_0_1px_0_rgba(255,255,255,.3),0_3px_0_#7f0005]"
                    />
                  )}
                  <x.icon className="size-5" />
                  <span className="truncate">{x.title[lang]}</span>
                </button>
              ))}
            </div>

            <form onSubmit={submit} className="mt-6 space-y-4">
              {mfa ? (
                <Field label={L(`Koodhka 6-da god (${mfa.destination})`, `6-digit code (${mfa.destination})`)}>
                  <Input
                    icon={<Lock />}
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="123456"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                  />
                  {mfa.devCode && (
                    <p className="mt-1 text-xs text-accent">
                      Dev OTP: <code className="mono font-bold">{mfa.devCode}</code>
                    </p>
                  )}
                </Field>
              ) : (
                <>
                  <Field label="Email">
                    <Input icon={<Mail />} type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
                  </Field>
                  <Field label={L('Furaha sirta', 'Password')}>
                    <div className="relative">
                      <Input icon={<Lock />} type={show ? 'text' : 'password'} required value={password} onChange={(e) => setPassword(e.target.value)} />
                      <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-3 cursor-pointer text-muted">
                        {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                      </button>
                    </div>
                  </Field>
                </>
              )}

              {error && (
                <div className="rounded-xl border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-xs font-semibold text-danger">
                  {error}
                </div>
              )}

              <div className="rounded-xl border border-line bg-surface-3 px-3.5 py-2.5 text-xs text-muted">
                <span className="font-bold text-fg-2">{L('Akoonka DB:', 'Seeded DB account:')}</span>{' '}
                <code className="mono text-fg">{access.email}</code> / <code className="mono text-fg">{access.password}</code> →{' '}
                <code className="mono text-accent">{access.route}</code>
              </div>

              <button type="submit" disabled={loading} className="btn-3d flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl font-bold disabled:opacity-60">
                {loading ? (
                  <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                ) : (
                  <>
                    {mfa ? L('Xaqiiji oo gal', 'Verify & sign in') : L(`Gal ${r.title.so}`, `Sign in as ${r.title.en}`)}
                    <ArrowRight className="size-4" />
                  </>
                )}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-muted">
              {L('Akoon ma lihid?', 'No account yet?')}{' '}
              <Link to="/register" className="font-bold text-accent">{L('Bilow tijaabo bilaash ah', 'Start a free trial')}</Link>
            </p>
          </div>
        </motion.div>

        <div className="hidden lg:block">
          <AnimatePresence mode="wait">
            <motion.div
              key={role}
              initial={{ opacity: 0, rotateY: 25, x: 40 }}
              animate={{ opacity: 1, rotateY: -8, x: 0 }}
              exit={{ opacity: 0, rotateY: -25, x: -40 }}
              transition={{ duration: 0.5 }}
              style={{ transformPerspective: 1400 }}
            >
              <Tilt3D max={6}>
                <BrowserFrame src={r.shot} url={`app.sombill.so${access.route}`} alt={r.title.en} height={560} />
              </Tilt3D>
              <div className="mt-5 text-center">
                <div className="font-display text-2xl font-bold">{r.title[lang]}</div>
                <div className="text-sm text-muted">{r.desc[lang]}</div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
