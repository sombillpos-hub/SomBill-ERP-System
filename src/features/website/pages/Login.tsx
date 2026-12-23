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
import { ApiError, authApi, roleToDashboardRoute } from '@/lib/sombill-api'
import { PasswordStrengthMeter } from '@/components/auth/PasswordStrengthMeter'

export default function LoginPage() {
  const L = useL()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const lang = useUI((s) => s.lang)
  const loginSuperAdmin = useSuperAdminAuth((s) => s.login)
  const sessionLogin = useSession((s) => s.login)
  const verifyOtp = useSession((s) => s.verifyOtp)

  const [previewRole, setPreviewRole] = React.useState<RoleKey>('manager')
  const [email, setEmail] = React.useState('')
  const [password, setPassword] = React.useState('')
  const [rememberMe, setRememberMe] = React.useState(false)
  const [show, setShow] = React.useState(false)
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [mfa, setMfa] = React.useState<{ challengeId: string; destination: string } | null>(null)
  const [otp, setOtp] = React.useState('')
  const [recoveryMode, setRecoveryMode] = React.useState<'none' | 'request' | 'reset'>('none')
  const [recoveryChallenge, setRecoveryChallenge] = React.useState<{ challengeId: string; email: string; maskedEmail: string } | null>(null)
  const [recoveryCode, setRecoveryCode] = React.useState('')
  const [newPassword, setNewPassword] = React.useState('')
  const [showNew, setShowNew] = React.useState(false)

  const r = ROLES.find((x) => x.key === previewRole)!

  const finishLogin = (userRole: Parameters<typeof roleToDashboardRoute>[0], userEmail: string, userName: string) => {
    if (userRole === 'super_admin') {
      loginSuperAdmin(userEmail)
    }
    const nextParam = searchParams.get('next')
    const target = nextParam && nextParam.startsWith('/') && !nextParam.startsWith('//')
      ? nextParam
      : roleToDashboardRoute(userRole)
    toast.success(L(`Ku soo dhawoow ${userName}!`, `Welcome back, ${userName}!`))
    navigate(target, { replace: true })
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!mfa && (!email.trim() || !password)) {
      setError(L('Fadlan geli email-kaaga iyo furaha sirta.', 'Please enter your email and password.'))
      return
    }
    setLoading(true)
    try {
      if (mfa) {
        const res = await verifyOtp(mfa.challengeId, otp.trim())
        finishLogin(res.user.role, res.user.email, res.user.name)
        return
      }
      const res = await sessionLogin(email.trim(), password, rememberMe)
      if ('mfaRequired' in res) {
        setMfa({ challengeId: res.challengeId, destination: res.destination })
        toast.info(L(`Koodhka xaqiijinta waxaa loo diray ${res.destination}`, `Verification code sent to ${res.destination}`))
        return
      }
      finishLogin(res.user.role, res.user.email, res.user.name)
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.message
          : L('Email-ka ama furaha sirta waa khalad, ama xiriirka server-ku wuu go\'an yahay.', 'Invalid credentials or unable to reach authentication server.')
      setError(msg)
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  const requestRecovery = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!email.trim()) {
      setError(L('Fadlan geli email-kaaga si koodhka 8-da god laguu diro.', 'Please enter your email to receive the 8-digit recovery code.'))
      return
    }
    setLoading(true)
    try {
      const res = await authApi.requestRecoveryOtp(email.trim())
      setRecoveryChallenge({ challengeId: res.challengeId, email: res.email, maskedEmail: res.maskedEmail })
      setRecoveryMode('reset')
      toast.success(L(`Koodhka 8-da god waxaa loo diray ${res.maskedEmail}`, `8-digit recovery OTP sent to ${res.maskedEmail}`))
    } catch (err) {
      setError(err instanceof ApiError ? err.message : L('Khalad ayaa dhacay.', 'Unable to send recovery code.'))
    } finally {
      setLoading(false)
    }
  }

  const confirmRecovery = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!recoveryChallenge || recoveryCode.trim().length !== 8 || newPassword.length < 8) {
      setError(L('Geli koodhka 8-da god iyo fure sir ah oo ugu yaraan 8 xaraf ah.', 'Enter the 8-digit OTP code and a new password (min 8 chars).'))
      return
    }
    setLoading(true)
    try {
      await authApi.resetPasswordWithOtp(recoveryChallenge.challengeId, recoveryCode.trim(), newPassword)
      toast.success(L('Furaha sirta waa la beddelay! Hadda soo gal.', 'Password updated! You can now sign in.'))
      setRecoveryMode('none')
      setRecoveryChallenge(null)
      setRecoveryCode('')
      setNewPassword('')
      setPassword('')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : L('Koodhku waa khalad ama wuu dhacay.', 'Invalid or expired 8-digit code.'))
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
              {L('Amni Xiran · Kaliya Akoonnada Diiwaangashan', 'Protected Access · Registered Accounts Only')}
            </div>
            <h1 className="font-display text-4xl font-black">{L('Soo gal SomBill ERP', 'Sign in to SomBill')}</h1>
            <p className="mt-1 text-sm text-muted">
              {L(
                'Dooro doorkaaga oo geli email-kaaga & furaha sirta ee ka diiwaangashan database-ka.',
                'Select your role and sign in with your registered email and password.',
              )}
            </p>

            <div className="mt-6 grid grid-cols-3 gap-2">
              {ROLES.map((x) => (
                <button
                  key={x.key}
                  type="button"
                  onClick={() => setPreviewRole(x.key)}
                  className={cn(
                    'relative z-0 flex cursor-pointer flex-col items-center gap-1.5 rounded-2xl border px-2 py-3 text-[11px] font-bold transition',
                    previewRole === x.key ? 'border-transparent text-white' : 'border-line bg-surface-3 text-muted hover:text-fg',
                  )}
                >
                  {previewRole === x.key && (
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

            {recoveryMode !== 'none' ? (
              <form onSubmit={recoveryMode === 'request' ? requestRecovery : confirmRecovery} className="mt-6 space-y-4">
                <div className="flex items-center justify-between rounded-xl border border-info/30 bg-info/10 px-3.5 py-2.5 text-xs">
                  <span className="font-semibold text-fg">
                    {recoveryMode === 'request'
                      ? L('Soo celinta Furaha Sirta (8-Digit OTP)', 'Password Recovery (8-Digit OTP)')
                      : L('Xaqiiji 8-Digit OTP & Beddel Furaha', 'Verify 8-Digit OTP & Set New Password')}
                  </span>
                  <button
                    type="button"
                    onClick={() => { setRecoveryMode('none'); setError(null) }}
                    className="cursor-pointer font-bold text-accent hover:underline"
                  >
                    {L('Ku noqo', 'Back')}
                  </button>
                </div>

                {recoveryMode === 'reset' && recoveryChallenge && (
                  <div className="inline-flex items-center gap-2 rounded-full border border-line bg-surface-3 px-3 py-1.5 text-xs font-semibold">
                    <Mail className="size-3.5 text-accent" />
                    <span className="mono">{recoveryChallenge.email}</span>
                  </div>
                )}

                {recoveryMode === 'request' ? (
                  <Field label="Email">
                    <Input
                      icon={<Mail />}
                      type="email"
                      required
                      placeholder="you@company.so"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </Field>
                ) : (
                  <>
                    <Field label={L('Koodhka 8-da god ee Email-ka', '8-Digit Recovery Code')}>
                      <Input
                        icon={<Lock />}
                        type="text"
                        inputMode="numeric"
                        maxLength={8}
                        required
                        placeholder="12345678"
                        value={recoveryCode}
                        onChange={(e) => setRecoveryCode(e.target.value.replace(/\D/g, '').slice(0, 8))}
                      />
                    </Field>
                    <Field label={L('Furaha Sirta Cusub', 'New Password')}>
                      <div className="relative">
                        <Input
                          icon={<Lock />}
                          type={showNew ? 'text' : 'password'}
                          required
                          placeholder="••••••••"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                        />
                        <button type="button" onClick={() => setShowNew(!showNew)} className="absolute right-3 top-3 cursor-pointer text-muted" aria-label="Toggle new password visibility">
                          {showNew ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                        </button>
                      </div>
                      <PasswordStrengthMeter password={newPassword} lang={lang} />
                    </Field>
                  </>
                )}

                {error && (
                  <div className="rounded-xl border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-xs font-semibold text-danger">
                    {error}
                  </div>
                )}

                <button type="submit" disabled={loading} className="btn-3d flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl font-bold disabled:opacity-60">
                  {loading ? (
                    <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  ) : (
                    <>
                      {recoveryMode === 'request' ? L('Dir Koodhka 8-da God', 'Send 8-Digit Code') : L('Cusboonaysii Furaha Sirta', 'Update Password')}
                      <ArrowRight className="size-4" />
                    </>
                  )}
                </button>
              </form>
            ) : (
            <form onSubmit={submit} className="mt-6 space-y-4">
              {mfa ? (
                <Field label={L(`Koodhka 6-da god (${mfa.destination})`, `6-digit verification code (${mfa.destination})`)}>
                  <Input
                    icon={<Lock />}
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="123456"
                    autoComplete="one-time-code"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                  />
                </Field>
              ) : (
                <>
                  <Field label="Email">
                    <Input
                      icon={<Mail />}
                      type="email"
                      required
                      autoComplete="email"
                      placeholder="you@company.so"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </Field>
                  <Field label={L('Furaha sirta', 'Password')}>
                    <div className="relative">
                      <Input
                        icon={<Lock />}
                        type={show ? 'text' : 'password'}
                        required
                        autoComplete="current-password"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                      />
                      <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-3 cursor-pointer text-muted" aria-label="Toggle password visibility">
                        {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                      </button>
                    </div>
                  </Field>
                  <div className="flex items-center justify-between text-xs">
                    <label className="inline-flex cursor-pointer items-center gap-2 text-muted">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="size-3.5 rounded accent-[#E94312]"
                      />
                      <span>{L('I xusuuso tab-kan ka baxsan', 'Keep me signed in across tabs')}</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => { setRecoveryMode('request'); setError(null) }}
                      className="cursor-pointer font-semibold text-accent hover:underline"
                    >
                      {L('Ma ilowday furaha?', 'Forgot password?')}
                    </button>
                  </div>
                </>
              )}

              {error && (
                <div className="rounded-xl border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-xs font-semibold text-danger">
                  {error}
                </div>
              )}

              <button type="submit" disabled={loading} className="btn-3d flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl font-bold disabled:opacity-60">
                {loading ? (
                  <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                ) : (
                  <>
                    {mfa ? L('Xaqiiji oo gal', 'Verify & sign in') : L('Soo gal', 'Sign in')}
                    <ArrowRight className="size-4" />
                  </>
                )}
              </button>
            </form>
            )}

            <p className="mt-6 text-center text-sm text-muted">
              {L('Akoon ma lihid?', 'No account yet?')}{' '}
              <Link to="/register" className="font-bold text-accent">{L('Diiwaangeli ganacsigaaga', 'Register your business')}</Link>
            </p>
          </div>
        </motion.div>

        <div className="hidden lg:block">
          <AnimatePresence mode="wait">
            <motion.div
              key={previewRole}
              initial={{ opacity: 0, rotateY: 25, x: 40 }}
              animate={{ opacity: 1, rotateY: -8, x: 0 }}
              exit={{ opacity: 0, rotateY: -25, x: -40 }}
              transition={{ duration: 0.5 }}
              style={{ transformPerspective: 1400 }}
            >
              <Tilt3D max={6}>
                <BrowserFrame src={r.shot} url="app.sombill.so" alt={r.title.en} height={560} />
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
