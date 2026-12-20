import * as React from 'react'
import { useSearchParams } from 'react-router'
import { motion, AnimatePresence } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { ArrowUpRight, BellRing, Building2, CalendarClock, CheckCircle2, Clock, Handshake, LifeBuoy, Mail, MapPin, MessageCircle, Phone, PlayCircle, Send, User, Briefcase } from 'lucide-react'
import { useL } from '@website/i18n'
import { useUI } from '@website/store/ui'
import { cn } from '@website/lib/utils'
import { CONTACT } from '@website/data/site'
import { inquirySchema, useInquiry, type Inquiry } from '@website/lib/api'
import { Field, Input, Select, Textarea } from '@website/components/ui/primitives'
import { Reveal, SpotlightCard, StaggerContainer, StaggerItem, AnimatedIcon } from '@website/components/web/motion'
import { Tilt3D } from '@website/components/three'
import { ExploreMore } from '@website/components/web/extras'
import { Activity } from 'lucide-react'

const TYPES = [
  { k: 'demo', i: PlayCircle, so: 'Demo toos ah', en: 'Live demo' },
  { k: 'sales', i: Briefcase, so: 'Iibka & qiimaha', en: 'Sales & pricing' },
  { k: 'support', i: LifeBuoy, so: 'Taageero', en: 'Support' },
  { k: 'partnership', i: Handshake, so: 'Iskaashi', en: 'Partnership' },
] as const

function isOpenNow() {
  const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Africa/Mogadishu' }))
  const d = now.getDay(); const h = now.getHours()
  return d !== 5 && h >= 8 && h < 20
}

export default function ContactPage() {
  const L = useL()
  const lang = useUI((s) => s.lang)
  const [params] = useSearchParams()
  const mut = useInquiry()
  const [done, setDone] = React.useState<null | { id: string }>(null)
  const open = isOpenNow()
  const initialType = (TYPES.find((t) => t.k === params.get('type'))?.k ?? 'demo') as Inquiry['type']
  const { register, handleSubmit, watch, setValue, reset, formState: { errors } } = useForm<Inquiry>({
    resolver: zodResolver(inquirySchema),
    defaultValues: { name: '', business: '', phone: '+252 ', email: '', type: initialType, branches: '1', message: '', preferred: '' },
  })
  const type = watch('type')
  const err = (m?: string) => m && ({ min2: L('Ugu yaraan 2 xaraf', 'At least 2 characters'), email: L('Email sax ah geli', 'Enter a valid email'), phone: L('Lambar sax ah geli', 'Enter a valid phone') } as Record<string, string>)[m] || m

  const onSubmit = handleSubmit((d) => mut.mutate(d, {
    onSuccess: (r) => { setDone({ id: r.id }); reset(); toast.success(L('Dalabkaaga waa la helay — Super Admin-ka waa la ogeysiiyay 🔔', 'Request received — the Super Admin was notified 🔔')) },
    onError: () => toast.error(L('Wax khalad ah ayaa dhacay, isku day mar kale', 'Something went wrong, try again')),
  }))

  const channels = [
    { i: MessageCircle, t: 'WhatsApp', v: CONTACT.whatsapp, h: CONTACT.whatsappHref, c: 'c-success', d: L('Jawaab < 5 daqiiqo', 'Reply in < 5 min') },
    { i: Phone, t: L('Taleefan', 'Phone'), v: CONTACT.phone, h: CONTACT.phoneHref, c: '', d: L('Wac saacadaha shaqada', 'Call during business hours') },
    { i: Mail, t: 'Email', v: CONTACT.email, h: `mailto:${CONTACT.email}`, c: 'c-info', d: L('Jawaab 24 saac gudahood', 'Reply within 24h') },
    { i: MapPin, t: L('Xafiiska', 'Office'), v: CONTACT.address[lang], h: 'https://maps.google.com/?q=Mogadishu', c: 'c-violet', d: L('Booqo — shaah ayaan kuu haynaa ☕', 'Visit — tea is on us ☕') },
  ]

  return (
    <>
    <section className="relative mx-auto max-w-[1320px] px-5 pb-24 pt-32 md:px-8 md:pt-40">
      <div className="spot-hero" />
      <div className="text-center">
        <Reveal className="eyebrow mx-auto"><i>✉</i>{L('Xidhiidh & Demo', 'Contact & demo')}</Reveal>
        <Reveal delay={0.1}><h1 className="mx-auto mt-6 max-w-4xl font-display text-5xl font-black leading-[.95] tracking-tight md:text-8xl"><span className="extrude">{L('Aan ', 'Let\'s ')}</span><span className="extrude-brand">{L('wada hadalno.', 'talk.')}</span></h1></Reveal>
        <Reveal delay={0.2} className="mx-auto mt-5 max-w-2xl text-lg text-fg-2">{L('Qabso demo toos ah 30 daqiiqo ah, weydii qiimaha, ama hel taageero. Kooxdeennu waxay ku hadlaan Af-Soomaali iyo English.', 'Book a 30-minute live demo, ask about pricing, or get support. Our team speaks Somali and English.')}</Reveal>
      </div>

      <StaggerContainer className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {channels.map((c) => (
          <StaggerItem key={c.t}>
            <a href={c.h} target={c.h.startsWith('http') ? '_blank' : undefined} rel="noreferrer" className="block h-full">
              <SpotlightCard className="h-full !rounded-[24px] p-5">
                <div className="flex items-start justify-between"><AnimatedIcon icon={c.i} tone={c.c} size={46} /><ArrowUpRight className="size-5 text-muted" /></div>
                <div className="mt-4 text-xs font-bold uppercase tracking-wider text-muted">{c.t}</div>
                <div className="mt-1 font-bold">{c.v}</div>
                <div className="mt-1 text-xs text-muted">{c.d}</div>
              </SpotlightCard>
            </a>
          </StaggerItem>
        ))}
      </StaggerContainer>

      <div className="mt-10 grid items-start gap-8 lg:grid-cols-[1.25fr_.75fr]">
        <Reveal>
          <form onSubmit={onSubmit} className="slab beam !rounded-[30px] p-6 md:p-9">
            <AnimatePresence mode="wait">
              {done ? (
                <motion.div key="done" initial={{ opacity: 0, scale: 0.9, rotateX: -20 }} animate={{ opacity: 1, scale: 1, rotateX: 0 }} exit={{ opacity: 0 }} className="py-8 text-center" style={{ transformPerspective: 900 }}>
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1, rotate: [0, -12, 12, 0] }} transition={{ type: 'spring' }} className="cube c-success mx-auto grid size-20 !rounded-3xl"><CheckCircle2 className="size-9" /></motion.div>
                  <h2 className="mt-6 font-display text-3xl font-black">{L('Mahadsanid! Dalabkaaga waa la helay.', 'Thank you! We got your request.')}</h2>
                  <p className="mx-auto mt-2 max-w-md text-fg-2">{L('Kooxdeenna ayaa kula soo xidhiidhi doonta 1 saac gudihiis (saacadaha shaqada). Waxaad sidoo kale nagala hadli kartaa WhatsApp hadda.', 'Our team will reach out within 1 hour (business hours). You can also chat with us on WhatsApp right now.')}</p>
                  <div className="mono mx-auto mt-5 w-fit rounded-xl bg-surface-3 px-4 py-2 text-xs text-muted">ref: {done.id}</div>
                  <div className="mx-auto mt-5 flex w-fit items-center gap-2 rounded-2xl border border-accent/30 bg-accent/10 px-4 py-2.5 text-sm font-bold"><BellRing className="size-4 text-accent" />{L('Super Admin-ka waa la ogeysiiyay (realtime)', 'Super Admin notified in real time')}</div>
                  <div className="mt-6 flex justify-center gap-3">
                    <button type="button" onClick={() => setDone(null)} className="h-11 cursor-pointer rounded-2xl border border-line px-5 text-sm font-bold">{L('Dalab kale', 'Send another')}</button>
                    <a href={CONTACT.whatsappHref} target="_blank" rel="noreferrer" className="wa-fab relative inline-flex h-11 items-center gap-2 rounded-2xl px-5 text-sm font-bold text-white"><MessageCircle className="size-4" />WhatsApp</a>
                  </div>
                </motion.div>
              ) : (
                <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: -10 }}>
                  <h2 className="font-display text-2xl font-bold md:text-3xl">{L('Codso demo ama su\'aal', 'Request a demo or ask a question')}</h2>
                  <p className="mt-1 text-sm text-muted">{L('Buuxi foomka — 1 saac gudihiis ayaan kuu soo jawaabaynaa.', 'Fill in the form — we\'ll get back within an hour.')}</p>
                  <div className="mt-6 grid grid-cols-2 gap-2 md:grid-cols-4">
                    {TYPES.map((t) => (
                      <button type="button" key={t.k} onClick={() => setValue('type', t.k)} className={cn('relative z-0 flex cursor-pointer flex-col items-center gap-1.5 rounded-2xl border px-2 py-3 text-xs font-bold transition', type === t.k ? 'border-transparent text-white' : 'border-line bg-surface-3 text-muted hover:text-fg')}>
                        {type === t.k && <motion.span layoutId="ctype" className="absolute inset-0 -z-10 rounded-2xl bg-brand-gradient shadow-[inset_0_1px_0_rgba(255,255,255,.3),0_3px_0_#7f0005]" />}
                        <t.i className="size-5" />{lang === 'so' ? t.so : t.en}
                      </button>
                    ))}
                  </div>
                  <div className="mt-6 grid gap-5 md:grid-cols-2">
                    <Field label={L('Magacaaga', 'Your name')} error={err(errors.name?.message)}><Input icon={<User />} placeholder="Abdirahman Nuur" {...register('name')} /></Field>
                    <Field label={L('Magaca ganacsiga', 'Business name')} error={err(errors.business?.message)}><Input icon={<Building2 />} placeholder="Barwaaqo Wholesale" {...register('business')} /></Field>
                    <Field label={L('Taleefan / WhatsApp', 'Phone / WhatsApp')} error={err(errors.phone?.message)}><Input icon={<Phone />} {...register('phone')} /></Field>
                    <Field label="Email" error={err(errors.email?.message)}><Input icon={<Mail />} type="email" placeholder="you@business.so" {...register('email')} /></Field>
                    <Field label={L('Immisa laamood?', 'How many branches?')}><Select {...register('branches')}><option value="1">1</option><option value="2-5">2 – 5</option><option value="6-20">6 – 20</option><option value="20+">20+</option></Select></Field>
                    <Field label={L('Waqtiga aad door bidayso', 'Preferred time')}><Input icon={<CalendarClock />} type="datetime-local" {...register('preferred')} /></Field>
                    <div className="md:col-span-2"><Field label={L('Fariin (ikhtiyaari)', 'Message (optional)')}><Textarea placeholder={L('Noo sheeg ganacsigaaga iyo waxa aad rabto…', 'Tell us about your business and what you need…')} {...register('message')} /></Field></div>
                  </div>
                  <div className="mt-7 flex flex-col items-center justify-between gap-4 sm:flex-row">
                    <p className="mono text-[11px] text-muted">POST /api/public/inquiries · Zod · DOMPurify · rate-limited</p>
                    <button disabled={mut.isPending} className="btn-3d inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl px-7 font-bold disabled:opacity-80 sm:w-auto">
                      {mut.isPending ? <><span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />{L('Waa la dirayaa…', 'Sending…')}</> : <><Send className="size-4" />{type === 'demo' ? L('Qabso demo-ga', 'Book my demo') : L('Dir fariinta', 'Send message')}</>}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </form>
        </Reveal>

        <div className="space-y-5">
          <Reveal delay={0.1}>
            <a href={CONTACT.whatsappHref} target="_blank" rel="noreferrer" className="block">
              <Tilt3D max={8}>
                <div className="wa-fab relative overflow-hidden rounded-[28px] p-7 text-white">
                  <div className="pointer-events-none absolute inset-0 opacity-20 dotgrid" />
                  <MessageCircle className="size-10" />
                  <div className="mt-4 font-display text-3xl font-black">{L('Nagala hadal WhatsApp', 'Chat on WhatsApp')}</div>
                  <div className="mono mt-1 text-lg font-bold opacity-90">{CONTACT.whatsapp}</div>
                  <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-xs font-bold">{L('Hadda fur', 'Open now')} <ArrowUpRight className="size-3.5" /></div>
                </div>
              </Tilt3D>
            </a>
          </Reveal>
          <Reveal delay={0.15}>
            <div className="slab !rounded-[26px] p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-display text-lg font-bold"><Clock className="size-5 text-accent" />{L('Saacadaha shaqada', 'Business hours')}</div>
                <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-extrabold', open ? 'bg-success/15 text-success' : 'bg-danger/15 text-danger')}><span className={cn('live-dot size-1.5 rounded-full', open ? 'bg-success text-success' : 'bg-danger text-danger')} />{open ? L('Furan hadda', 'Open now') : L('Xiran hadda', 'Closed now')}</span>
              </div>
              <div className="mt-4 space-y-2 text-sm">
                {[[L('Sabti – Arbaco', 'Sat – Wed'), '8:00 – 20:00'], [L('Khamiis', 'Thu'), '8:00 – 20:00'], [L('Jimce', 'Fri'), L('Xiran · WhatsApp kaliya', 'Closed · WhatsApp only')]].map(([d, h]) => (
                  <div key={d} className="flex justify-between rounded-xl bg-surface-3/60 px-3 py-2"><span className="text-fg-2">{d}</span><span className="mono font-bold">{h}</span></div>
                ))}
              </div>
              <p className="mt-3 text-xs text-muted">{L('Waqtiga Soomaaliya (EAT, UTC+3)', 'Somalia time (EAT, UTC+3)')}</p>
            </div>
          </Reveal>
          <Reveal delay={0.2}>
            <div className="slab overflow-hidden !rounded-[26px] p-0">
              <div className="relative h-48 dotgrid" style={{ background: 'radial-gradient(circle at 50% 55%, rgba(233,67,18,.25), transparent 60%)' }}>
                <svg className="absolute inset-0 h-full w-full opacity-40" viewBox="0 0 400 200" preserveAspectRatio="none"><path d="M0 140 Q 100 120 200 150 T 400 130" stroke="var(--color-accent)" strokeWidth="2" fill="none" strokeDasharray="6 6" /><path d="M60 0 L 140 200 M 260 0 L 300 200" stroke="var(--line-strong)" strokeWidth="6" /></svg>
                <motion.div animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 2 }} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-full">
                  <div className="cube grid size-12 !rounded-[16px_16px_16px_4px] rotate-[-45deg]"><MapPin className="size-5 rotate-45" /></div>
                </motion.div>
                <div className="absolute left-1/2 top-1/2 h-3 w-10 -translate-x-1/2 rounded-[50%] bg-black/40 blur-sm" />
              </div>
              <div className="p-5 text-sm"><div className="font-bold">SomBill HQ</div><div className="text-muted">{CONTACT.address[lang]}</div></div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
    <ExploreMore items={[
      { to: '/demo', icon: CalendarClock, title: L('Qabso demo toos ah', 'Book a live demo'), desc: L('Dooro maalin & wakhti', 'Pick a day & time') },
      { to: '/help', icon: LifeBuoy, title: L('Xarunta Caawinta', 'Help Center'), desc: L('Jawaabo degdeg ah', 'Instant answers') },
      { to: '/status', icon: Activity, title: L('Xaaladda Nidaamka', 'System Status'), desc: L('Uptime live ah', 'Live uptime') },
    ]} />
    </>
  )
}
