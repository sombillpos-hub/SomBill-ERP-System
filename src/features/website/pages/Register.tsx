import * as React from 'react'
import { Link, useSearchParams } from 'react-router'
import { motion, AnimatePresence } from 'framer-motion'
import { useForm, type FieldPath } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { ArrowLeft, ArrowRight, Building2, Check, Crown, Eye, EyeOff, Lock, Mail, MapPin, Phone, Rocket, Sparkles, Store, User, Building, CheckCircle2, LogIn, PartyPopper, GitBranch, ShieldCheck } from 'lucide-react'
import { useL } from '@website/i18n'
import { useUI } from '@website/store/ui'
import { cn } from '@website/lib/utils'
import { PLANS } from '@website/data/site'
import { BUSINESS_TYPES, tenantSchema, useInquiry, type TenantInput } from '@website/lib/api'
import { Field, Input, Select } from '@website/components/ui/primitives'
import { Tilt3D } from '@website/components/three'
import { yearlyMonthly } from '@website/components/web/pricing'
import logo from '@website/assets/sombill-logo.jpeg'

const BT_LABEL: Record<(typeof BUSINESS_TYPES)[number], [string, string]> = {
  retail: ['Tafaariiq', 'Retail store'], supermarket: ['Supermarket', 'Supermarket'], fashion: ['Dhar & Boutique', 'Fashion & boutique'], shoes: ['Kabo', 'Shoes'],
  electronics: ['Elektaroonig', 'Electronics'], wholesale: ['Jumlad / Qaybiye', 'Wholesale / Distributor'], pharmacy: ['Farmashiye', 'Pharmacy'], hardware: ['Qalabka dhismaha', 'Hardware'],
  restaurant: ['Makhaayad / Kafateeriya', 'Restaurant / Café'], other: ['Kale', 'Other'],
}
const PLAN_ICON = { starter: Rocket, pro: Crown, enterprise: Building }

const STEP_FIELDS: FieldPath<TenantInput>[][] = [
  ['business_name', 'business_type', 'city', 'branches'],
  ['owner_name', 'email', 'phone', 'password'],
  ['plan', 'billing', 'currency', 'terms'],
]

export default function RegisterPage() {
  const L = useL()
  const lang = useUI((s) => s.lang)
  const [params] = useSearchParams()
  const [step, setStep] = React.useState(0)
  const [dir, setDir] = React.useState(1)
  const [show, setShow] = React.useState(false)
  const mut = useInquiry()
  const [submittedInfo, setSubmittedInfo] = React.useState<{ number: string; business: string; city: string; owner: string; email: string; plan: string } | null>(null)

  const planParam = params.get('plan')
  const { register, handleSubmit, watch, setValue, trigger, formState: { errors } } = useForm<TenantInput>({
    resolver: zodResolver(tenantSchema),
    mode: 'onTouched',
    defaultValues: {
      business_name: '', business_type: 'fashion', city: 'Muqdisho', branches: 1, owner_name: '', email: '', phone: '+252 ', password: '',
      plan: planParam === 'starter' || planParam === 'enterprise' ? planParam : 'pro', billing: params.get('billing') === 'yearly' ? 'yearly' : 'monthly', currency: 'USD', terms: undefined as unknown as true,
    },
  })
  const v = watch()
  const err = (m?: string) => m && ({ min2: L('Ugu yaraan 2 xaraf', 'At least 2 characters'), min3: L('Ugu yaraan 3 xaraf', 'At least 3 characters'), min8: L('Ugu yaraan 8 xaraf', 'At least 8 characters'), email: L('Email sax ah geli', 'Enter a valid email'), phone: L('Lambar sax ah geli', 'Enter a valid phone'), terms: L('Fadlan aqbal shuruudaha', 'Please accept the terms') } as Record<string, string>)[m] || m

  const next = async () => { if (await trigger(STEP_FIELDS[step])) { setDir(1); setStep((s) => s + 1) } }
  const back = () => { setDir(-1); setStep((s) => s - 1) }
  const onSubmit = handleSubmit((data) => {
    mut.mutate(
      {
        name: data.owner_name,
        business: data.business_name,
        phone: data.phone,
        email: data.email,
        type: 'demo',
        branches: String(data.branches),
        message: `Onboarding request · Industry: ${data.business_type} · City: ${data.city} · Plan: ${data.plan} (${data.billing}) · Currency: ${data.currency}`,
      },
      {
        onSuccess: (res) => {
          setSubmittedInfo({
            number: res.number || 'REQ-NEW',
            business: data.business_name,
            city: data.city,
            owner: data.owner_name,
            email: data.email,
            plan: data.plan,
          })
          setDir(1)
          setStep(3)
          toast.success(L('Codsigaaga waa la diray! Super Admin ayaa kula soo xidhiidhi doona.', 'Application submitted! Super Admin will review & activate your workspace.'))
        },
        onError: () => {
          toast.error(L('Dirista codsigu way fashilantay, fadlan isku day mar kale.', 'Failed to submit application, please try again.'))
        },
      },
    )
  })

  const plan = PLANS.find((p) => p.key === v.plan)!
  const price = v.billing === 'yearly' ? yearlyMonthly(plan.price) : plan.price
  const steps = [L('Ganacsiga', 'Business'), L('Milkiilaha', 'Owner'), L('Plan-ka', 'Plan')]
  const pwStrength = Math.min(4, [/.{8,}/, /[A-Z]/, /[0-9]/, /[^A-Za-z0-9]/].filter((r) => r.test(v.password || '')).length)

  return (
    <section className="relative mx-auto max-w-[1320px] px-5 pb-24 pt-32 md:px-8 md:pt-40">
      <div className="spot-hero" />
      <div className="grid items-start gap-10 lg:grid-cols-[1.1fr_.9fr]">
        {/* ───── form ───── */}
        <div>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="eyebrow"><i>✦</i>{L('14 maalmood bilaash · kaadh looma baahna', '14 days free · no card needed')}</motion.div>
          <h1 className="mt-5 font-display text-4xl font-black leading-[1] md:text-6xl">{L('Diiwaangeli ', 'Register your ')}<span className="text-gradient">{L('ganacsigaaga', 'business')}</span></h1>
          <p className="mt-3 max-w-xl text-fg-2">{L('Hal foom — waxaan si toos ah kuugu abuuraynaa Organization, Laanta Koowaad iyo Akoonka Maamulaha.', 'One form — we automatically create your Organization, Main Branch and Manager account.')}</p>

          {step < 3 && (
            <div className="mt-8 flex items-center gap-2">
              {steps.map((s, i) => (
                <React.Fragment key={s}>
                  <div className={cn('flex items-center gap-2 rounded-2xl border px-3 py-2 text-sm font-bold transition-all', i === step ? 'border-accent/50 bg-accent/10 text-fg' : i < step ? 'border-success/30 text-success' : 'border-line text-muted')}>
                    <span className={cn('grid size-6 place-items-center rounded-lg text-xs', i === step ? 'bg-brand-gradient text-white' : i < step ? 'bg-success/15' : 'bg-surface-3')}>{i < step ? <Check className="size-3.5" /> : i + 1}</span>
                    <span className="hidden sm:inline">{s}</span>
                  </div>
                  {i < 2 && <div className="h-0.5 flex-1 overflow-hidden rounded-full bg-surface-3"><motion.div className="h-full bg-brand-gradient" animate={{ width: step > i ? '100%' : '0%' }} /></div>}
                </React.Fragment>
              ))}
            </div>
          )}

          <form onSubmit={onSubmit} className="slab beam mt-6 overflow-hidden !rounded-[30px] p-6 md:p-8">
            <AnimatePresence mode="wait" custom={dir}>
              <motion.div key={step} custom={dir} initial={{ opacity: 0, x: dir * 60, rotateY: dir * 20 }} animate={{ opacity: 1, x: 0, rotateY: 0 }} exit={{ opacity: 0, x: dir * -60, rotateY: dir * -20 }} transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }} style={{ transformPerspective: 1200 }}>
                {step === 0 && (
                  <div className="grid gap-5 md:grid-cols-2">
                    <div className="md:col-span-2"><Field label={L('Magaca ganacsiga', 'Business name')} error={err(errors.business_name?.message)}><Input icon={<Store />} placeholder="Hodan Fashion & Footwear" {...register('business_name')} /></Field></div>
                    <div className="md:col-span-2">
                      <div className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted">{L('Nooca ganacsiga', 'Business type')} <span className="mono normal-case text-muted/70">(business_type)</span></div>
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                        {BUSINESS_TYPES.map((b) => (
                          <button type="button" key={b} onClick={() => setValue('business_type', b, { shouldValidate: true })} className={cn('cursor-pointer rounded-xl border px-2 py-2.5 text-xs font-bold transition', v.business_type === b ? 'border-accent/60 bg-accent/12 text-fg shadow-[0_0_20px_-8px_rgba(252,131,33,.8)]' : 'border-line bg-surface-3 text-muted hover:text-fg')}>{BT_LABEL[b][lang === 'so' ? 0 : 1]}</button>
                        ))}
                      </div>
                    </div>
                    <Field label={L('Magaalada', 'City')} error={err(errors.city?.message)}>
                      <Input icon={<MapPin />} list="cities" {...register('city')} />
                      <datalist id="cities">{['Muqdisho', 'Hargeysa', 'Garoowe', 'Kismaayo', 'Boosaaso', 'Baydhabo', 'Beledweyne', 'Gaalkacyo', 'Berbera'].map((c) => <option key={c} value={c} />)}</datalist>
                    </Field>
                    <Field label={L('Immisa laamood?', 'How many branches?')} hint={L('Waad kordhin kartaa goor dambe', 'You can add more later')}>
                      <div className="flex h-10 items-center gap-2">
                        <button type="button" onClick={() => setValue('branches', Math.max(1, v.branches - 1))} className="key-3d !h-10 !min-w-10 cursor-pointer">−</button>
                        <div className="mono flex-1 text-center text-2xl font-black">{v.branches}</div>
                        <button type="button" onClick={() => setValue('branches', Math.min(200, v.branches + 1))} className="key-3d !h-10 !min-w-10 cursor-pointer">+</button>
                      </div>
                    </Field>
                  </div>
                )}
                {step === 1 && (
                  <div className="grid gap-5 md:grid-cols-2">
                    <div className="md:col-span-2"><Field label={L('Magaca milkiilaha', 'Owner full name')} error={err(errors.owner_name?.message)}><Input icon={<User />} placeholder="Hodan Abdi Farah" {...register('owner_name')} /></Field></div>
                    <Field label="Email" error={err(errors.email?.message)}><Input icon={<Mail />} type="email" placeholder="hodan@business.so" {...register('email')} /></Field>
                    <Field label={L('Taleefan / WhatsApp', 'Phone / WhatsApp')} error={err(errors.phone?.message)}><Input icon={<Phone />} {...register('phone')} /></Field>
                    <div className="md:col-span-2">
                      <Field label={L('Furaha sirta', 'Password')} error={err(errors.password?.message)}>
                        <div className="relative"><Input icon={<Lock />} type={show ? 'text' : 'password'} placeholder="••••••••" {...register('password')} /><button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-3 cursor-pointer text-muted">{show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button></div>
                      </Field>
                      <div className="mt-2 flex gap-1.5">{[0, 1, 2, 3].map((i) => <div key={i} className={cn('h-1.5 flex-1 rounded-full transition', i < pwStrength ? ['bg-danger', 'bg-warning', 'bg-info', 'bg-success'][pwStrength - 1] : 'bg-surface-3')} />)}</div>
                      <p className="mt-2 flex items-center gap-1.5 text-xs text-muted"><ShieldCheck className="size-3.5 text-success" />{L('Akoonkan wuxuu noqonayaa Maamulaha (Manager) — OTP 6-god ah ayaa lagu xaqiijin doonaa.', 'This becomes the Manager account — verified with a 6-digit OTP.')}</p>
                    </div>
                  </div>
                )}
                {step === 2 && (
                  <div className="space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="text-xs font-semibold uppercase tracking-wider text-muted">{L('Dooro plan-ka', 'Choose your plan')}</div>
                      <div className="flex gap-1 rounded-xl border border-line bg-surface-3 p-1">
                        {(['monthly', 'yearly'] as const).map((b) => <button type="button" key={b} onClick={() => setValue('billing', b)} className={cn('h-8 cursor-pointer rounded-lg px-3 text-xs font-bold', v.billing === b ? 'bg-brand-gradient text-white' : 'text-muted')}>{b === 'monthly' ? L('Bille', 'Monthly') : L('Sannadle −20%', 'Yearly −20%')}</button>)}
                      </div>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-3">
                      {PLANS.map((p) => {
                        const I = PLAN_ICON[p.key]
                        const on = v.plan === p.key
                        return (
                          <motion.button whileHover={{ y: -4 }} type="button" key={p.key} onClick={() => setValue('plan', p.key)} className={cn('relative cursor-pointer rounded-2xl border p-4 text-left transition', on ? 'border-accent/60 bg-accent/10 shadow-[0_0_30px_-10px_rgba(252,131,33,.9)]' : 'border-line bg-surface-3')}>
                            {p.popular && <span className="absolute -top-2.5 right-3 rounded-full bg-brand-gradient px-2 py-0.5 text-[9px] font-extrabold uppercase text-white">{L('Caan', 'Popular')}</span>}
                            <div className="flex items-center justify-between"><span className={cn('cube size-9 !rounded-xl', p.key === 'starter' && 'c-info', p.key === 'enterprise' && 'c-violet')}><I className="size-4" /></span>{on && <CheckCircle2 className="size-5 text-accent" />}</div>
                            <div className="mt-3 font-display text-lg font-bold">{p.name}</div>
                            <div className="mono text-2xl font-black">${v.billing === 'yearly' ? yearlyMonthly(p.price) : p.price}<span className="text-xs text-muted">/mo</span></div>
                            <div className="mt-1 text-[11px] text-muted">{p.limits.branches === 'Unlimited' ? '∞' : p.limits.branches} {L('laamo', 'branches')} · {p.limits.users === 'Unlimited' ? '∞' : p.limits.users} users</div>
                          </motion.button>
                        )
                      })}
                    </div>
                    {v.branches > (plan.key === 'starter' ? 1 : plan.key === 'pro' ? 5 : 9999) && <p className="rounded-xl bg-warning/12 px-3 py-2 text-xs font-semibold text-warning">{L(`Waxaad sheegtay ${v.branches} laamood — ${plan.name} wuxuu oggol yahay ${plan.limits.branches}. Ka fiirso plan sare.`, `You said ${v.branches} branches — ${plan.name} allows ${plan.limits.branches}. Consider a higher plan.`)}</p>}
                    <div className="grid gap-5 sm:grid-cols-2">
                      <Field label={L('Lacagta aasaasiga ah', 'Base currency')}><Select {...register('currency')}><option value="USD">USD — US Dollar</option><option value="SOS">SOS — Shilin Soomaali</option></Select></Field>
                      <div className="flex items-end">
                        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-surface-3 p-3 text-xs text-fg-2">
                          <input type="checkbox" className="mt-0.5 size-4 accent-[#E94312]" onChange={(e) => setValue('terms', e.target.checked as true, { shouldValidate: true })} />
                          <span>{L('Waan aqbalay Shuruudaha Adeegga iyo Qaanuunka Asturnaanta SomBill.', 'I accept SomBill\'s Terms of Service and Privacy Policy.')}{errors.terms && <span className="mt-1 block text-danger">{err(errors.terms.message)}</span>}</span>
                        </label>
                      </div>
                    </div>
                  </div>
                )}
                {step === 3 && submittedInfo && <Success data={submittedInfo} />}
              </motion.div>
            </AnimatePresence>

            {step < 3 && (
              <div className="mt-8 flex items-center justify-between gap-3 border-t border-line pt-6">
                {step > 0 ? <button type="button" onClick={back} className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-2xl border border-line px-5 text-sm font-bold"><ArrowLeft className="size-4" />{L('Dib', 'Back')}</button> : <Link to="/login" className="text-sm text-muted hover:text-fg">{L('Akoon ma leedahay? Gal', 'Have an account? Log in')}</Link>}
                {step < 2 ? (
                  <button type="button" onClick={next} className="btn-3d inline-flex h-12 cursor-pointer items-center gap-2 rounded-2xl px-6 text-sm font-bold">{L('Xiga', 'Continue')}<ArrowRight className="size-4" /></button>
                ) : (
                  <button type="submit" disabled={mut.isPending} className="btn-3d inline-flex h-12 min-w-56 cursor-pointer items-center justify-center gap-2 rounded-2xl px-6 text-sm font-bold disabled:opacity-80">
                    {mut.isPending ? <><span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />{L('Waa la dirayaa…', 'Submitting…')}</> : <><Sparkles className="size-4" />{L('Dir codsiga oggolaanshaha', 'Request workspace approval')}</>}
                  </button>
                )}
              </div>
            )}
          </form>
          <p className="mt-4 text-center text-[11px] text-muted mono">Approval-Only Onboarding · Reviewed by SomBill Super Admin HQ</p>
        </div>

        {/* ───── live 3D preview ───── */}
        <div className="lg:sticky lg:top-28">
          <Tilt3D max={10}>
            <div className="relative" style={{ transformStyle: 'preserve-3d' }}>
              <div className="slab !rounded-[30px] p-6" style={{ transform: 'translateZ(0)' }}>
                <div className="flex items-center gap-3">
                  <img src={logo} alt="" className="size-11 rounded-xl" />
                  <div className="min-w-0"><div className="text-[10px] font-bold uppercase tracking-[.2em] text-muted">{L('Horu-eeg toos ah', 'Live preview')}</div><div className="truncate font-display text-xl font-bold">{v.business_name || L('Ganacsigaaga', 'Your business')}</div></div>
                  <span className="ml-auto rounded-full bg-success/15 px-2.5 py-1 text-[10px] font-extrabold text-success">TRIAL · 14d</span>
                </div>
                <div className="mono mt-3 truncate rounded-xl bg-surface-3 px-3 py-2 text-xs text-muted">🔒 {(v.business_name || 'your-business').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'your-business'}.sombill.so</div>
                <div className="mt-5 space-y-3">
                  {[
                    { i: Building2, k: 'Organization', t: v.business_name || '—', s: BT_LABEL[v.business_type][lang === 'so' ? 0 : 1], on: !!v.business_name },
                    { i: GitBranch, k: L('Laanta koowaad', 'Main branch'), t: `${v.city || '—'} — Main`, s: `${v.branches} ${L('laamo la qorsheeyay', 'planned branches')}`, on: !!v.city },
                    { i: User, k: 'Manager', t: v.owner_name || '—', s: v.email || 'email@…', on: !!v.owner_name },
                    { i: Crown, k: 'Plan', t: `${plan.name} · $${price}/mo`, s: v.billing === 'yearly' ? L('Sannadle', 'Yearly') : L('Bille', 'Monthly'), on: step >= 2 },
                  ].map((r, i) => (
                    <motion.div key={r.k} animate={{ opacity: r.on ? 1 : 0.45, x: r.on ? 0 : 8 }} className="flex items-center gap-3 rounded-2xl border border-line bg-surface-3/60 p-3" style={{ transform: `translateZ(${20 + i * 10}px)` }}>
                      <span className={cn('grid size-10 place-items-center rounded-xl transition', r.on ? 'bg-brand-gradient text-white shadow-[0_3px_0_#7f0005]' : 'bg-surface-2 text-muted')}><r.i className="size-4" /></span>
                      <div className="min-w-0"><div className="text-[10px] font-bold uppercase tracking-wider text-muted">{r.k}</div><div className="truncate text-sm font-bold">{r.t}</div><div className="truncate text-[11px] text-muted">{r.s}</div></div>
                      {r.on && <CheckCircle2 className="ml-auto size-5 shrink-0 text-success" />}
                    </motion.div>
                  ))}
                </div>
              </div>
              <div className="float-a absolute -right-4 -top-6 rounded-2xl border border-line-strong bg-surface-2 px-4 py-2 text-xs font-bold shadow-xl" style={{ transform: 'translateZ(80px)' }}>⚡ {L('2 daqiiqo', '2 minutes')}</div>
            </div>
          </Tilt3D>
          <div className="mt-6 grid grid-cols-3 gap-3 text-center">
            {[[L('Kaadh ma jiro', 'No card'), '💳'], [L('Tababar bilaash', 'Free onboarding'), '🎓'], [L('Taageero SO', 'Somali support'), '💬']].map(([t, e]) => <div key={t} className="slab-flat p-3 text-xs font-bold"><div className="text-xl">{e}</div>{t}</div>)}
          </div>
        </div>
      </div>
    </section>
  )
}

function Success({ data }: { data: { number: string; business: string; city: string; owner: string; email: string; plan: string } }) {
  const L = useL()
  const waText = encodeURIComponent(`Asc SomBill Team, waxaan soo diray codsiga diiwaangelinta (${data.number}) ee shirkadda ${data.business} (${data.city}). Fadlan ii eega.`)
  return (
    <div className="relative text-center">
      {Array.from({ length: 28 }).map((_, i) => (
        <motion.span key={i} className="pointer-events-none absolute left-1/2 top-10 size-2 rounded-sm" style={{ background: ['#BC0007', '#E94312', '#FC8321', '#22D39A', '#FFB547'][i % 5] }}
          initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }} animate={{ x: (Math.random() - 0.5) * 600, y: Math.random() * 380 - 60, opacity: 0, rotate: 540 }} transition={{ duration: 1.8, delay: i * 0.015, ease: 'easeOut' }} />
      ))}
      <motion.div initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 160 }} className="cube c-success mx-auto grid size-20 !rounded-3xl"><PartyPopper className="size-9" /></motion.div>
      <h2 className="mt-6 font-display text-3xl font-black">{L('Codsigaaga waa la helay!', 'Application received!')}</h2>
      <p className="mt-2 text-fg-2">{L('Codsigaagu wuxuu toos ugu dhacay SomBill Super Admin HQ. Marka la oggolaado waxaa email-kaaga laguu soo diri doonaa xogta galitaanka.', 'Your onboarding request is queued for Super Admin approval. Once approved, your credentials will be activated immediately.')}</p>
      <div className="mt-6 space-y-2 text-left">
        {[
          ['Request ID', data.number, 'PENDING APPROVAL'],
          ['Organization', data.business, data.city],
          ['Applicant', `${data.owner} · ${data.email}`, data.plan.toUpperCase()],
        ].map(([k, t, id], i) => (
          <motion.div key={k} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + i * 0.15 }} className="flex items-center gap-3 rounded-2xl border border-success/25 bg-success/8 p-3">
            <CheckCircle2 className="size-5 shrink-0 text-success" /><div className="min-w-0"><div className="text-[10px] font-bold uppercase tracking-wider text-muted">{k}</div><div className="truncate text-sm font-bold">{t}</div></div><span className="mono ml-auto hidden text-[10px] text-muted sm:block">{id}</span>
          </motion.div>
        ))}
      </div>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <a href={`https://wa.me/252638486667?text=${waText}`} target="_blank" rel="noreferrer" className="btn-3d inline-flex h-12 items-center justify-center gap-2 rounded-2xl px-6 font-bold"><Sparkles className="size-4" />{L('Ku dedeji WhatsApp (+252638486667)', 'Fast-track on WhatsApp')}</a>
        <Link to="/login" className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-line px-6 font-bold"><LogIn className="size-4" />{L('Bogga Galitaanka', 'Sign In Page')}</Link>
      </div>
    </div>
  )
}
