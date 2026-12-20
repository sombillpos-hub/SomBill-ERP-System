import * as React from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CalendarCheck, CalendarClock, CalendarPlus, Check, Globe2, MessageCircle, Monitor, Building2, Video, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { useL } from '@website/i18n'
import { useUI } from '@website/store/ui'
import { cn, seeded } from '@website/lib/utils'
import { CONTACT } from '@website/data/site'
import { useInquiry } from '@website/lib/api'
import { PageHero, Wrap, downloadIcs } from '@website/components/web/kit'

const SLOTS = ['09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00']
const DAY_SO = ['Axad', 'Isn', 'Tal', 'Arb', 'Kha', 'Jim', 'Sab']

function nextDays() {
  const out: Date[] = []
  const d = new Date(); d.setHours(0, 0, 0, 0)
  while (out.length < 10) { d.setDate(d.getDate() + 1); if (d.getDay() !== 5) out.push(new Date(d)) } // closed Fridays
  return out
}

export default function DemoPage() {
  const L = useL()
  const lang = useUI((s) => s.lang)
  const days = React.useMemo(nextDays, [])
  const [day, setDay] = React.useState(0)
  const [slot, setSlot] = React.useState<string | null>(null)
  const [mode, setMode] = React.useState<'online' | 'office'>('online')
  const [f, setF] = React.useState({ name: '', business: '', phone: '', email: '', branches: '1' })
  const [done, setDone] = React.useState<null | { start: Date; number?: string }>(null)
  const inquiry = useInquiry()
  const taken = React.useMemo(() => { const r = seeded(day * 31 + 7); return new Set(SLOTS.filter(() => r() > 0.72)) }, [day])
  const d = days[day]!
  const fmtDay = (x: Date) => lang === 'so' ? `${DAY_SO[x.getDay()]} ${x.getDate()}/${x.getMonth() + 1}` : x.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!slot) return toast.error(L('Dooro wakhti', 'Pick a time slot'))
    if (f.name.trim().length < 2 || f.business.trim().length < 2) return toast.error(L('Buuxi magaca iyo ganacsiga', 'Fill in your name and business'))
    if (!/^\+?[0-9 ]{7,16}$/.test(f.phone)) return toast.error(L('Telefoon sax ah geli', 'Enter a valid phone'))
    if (!/\S+@\S+\.\S+/.test(f.email)) return toast.error(L('Email sax ah geli', 'Enter a valid email'))
    const [h, m] = slot.split(':').map(Number)
    // EAT = UTC+3
    const start = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), h! - 3, m!))
    try {
      const res = await inquiry.mutateAsync({ name: f.name, business: f.business, phone: f.phone, email: f.email, type: 'demo', branches: f.branches, preferred: `${start.toISOString()} (${mode})`, message: `Demo booking ${fmtDay(d)} ${slot} EAT — ${mode}` })
      setDone({ start, number: res?.number })
      toast.success(L('Demo-gaaga waa la qabsaday! 🎉', 'Your demo is booked! 🎉'))
    } catch {
      toast.error(L('Ma suurtagalin in la diro — fadlan WhatsApp nagala soo xidhiidh.', 'Could not send — please reach us on WhatsApp.'))
    }
  }

  return (
    <>
      <PageHero index="11" crumbs={[{ label: L('Qabso Demo', 'Book a Demo') }]} kicker={L('20 daqiiqo · bilaash · Af-Soomaali', '20 minutes · free · in Somali or English')}
        title={<>{L('Arag SomBill', 'See SomBill')}<br /><span className="x-grad-text">{L('oo ku shaqaynaya ganacsigaaga.', 'running your business.')}</span></>}
        sub={L('Khabiir ayaa kuu tusaya sida SomBill ugu habboon yahay ganacsigaaga — su\'aal kasta weydii.', 'An expert walks you through SomBill set up for your business — ask anything.')} />
      <Wrap className="!pt-0">
        <AnimatePresence mode="wait">
          {done ? (
            <motion.div key="done" initial={{ opacity: 0, rotateX: -20, y: 30 }} animate={{ opacity: 1, rotateX: 0, y: 0 }} style={{ transformPerspective: 1000 }} className="x-panel beam mx-auto max-w-2xl p-8 text-center md:p-12">
              <motion.div initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', delay: 0.15 }} className="x-ico mx-auto !size-20 !rounded-3xl"><CalendarCheck className="!size-9" /></motion.div>
              <h2 className="mt-6 font-display text-4xl font-black">{L('Waa la qabsaday!', 'You\'re booked!')}</h2>
              <p className="mt-2 text-fg-2">{fmtDay(d)} · <b className="x-mono">{slot} EAT</b> · {mode === 'online' ? L('Online (Google Meet)', 'Online (Google Meet)') : L('Xafiiskayaga Muqdisho', 'Our Mogadishu office')}</p>
              {done.number && <p className="x-mono mt-1 text-xs text-muted">#{done.number}</p>}
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <button onClick={() => downloadIcs('SomBill Demo', done.start, 20, `${f.business} — ${mode}`)} className="btn-3d inline-flex h-12 cursor-pointer items-center gap-2 rounded-2xl px-6 text-sm font-bold"><CalendarPlus className="size-4" />{L('Ku dar kalandarka', 'Add to calendar')}</button>
                <a href={`${CONTACT.whatsappHref.split('?')[0]}?text=${encodeURIComponent(`Salaan SomBill, waxaan qabsaday demo ${fmtDay(d)} ${slot} EAT — ${f.business}`)}`} target="_blank" rel="noreferrer" className="inline-flex h-12 items-center gap-2 rounded-2xl bg-[#25D366] px-6 text-sm font-bold text-white"><MessageCircle className="size-4" />{L('Xaqiiji WhatsApp', 'Confirm on WhatsApp')}</a>
                <button onClick={() => { setDone(null); setSlot(null) }} className="x-btn-ghost h-12 cursor-pointer rounded-2xl">{L('Qabso mid kale', 'Book another')}</button>
              </div>
            </motion.div>
          ) : (
            <motion.form key="form" onSubmit={submit} exit={{ opacity: 0, y: -20 }} className="grid gap-6 lg:grid-cols-[1.25fr_1fr]">
              <div className="x-panel p-6 md:p-8">
                <div className="flex items-center justify-between"><div className="x-foot-h !mb-0">1 · {L('Dooro maalin', 'Pick a day')}</div><span className="inline-flex items-center gap-1 text-xs text-muted"><Globe2 className="size-3.5" />EAT (UTC+3)</span></div>
                <div className="no-scrollbar -mx-2 mt-4 flex gap-2 overflow-x-auto px-2 pb-2">
                  {days.map((x, i) => (
                    <button type="button" key={i} onClick={() => { setDay(i); setSlot(null) }} className={cn('flex w-[74px] flex-none cursor-pointer flex-col items-center rounded-2xl border py-3 transition', day === i ? 'border-transparent bg-brand-gradient text-white shadow-[0_3px_0_#7f0005,0_14px_24px_-10px_rgba(188,0,7,.8)]' : 'border-line bg-surface-3 hover:border-line-strong')}>
                      <span className="text-[11px] font-bold uppercase opacity-80">{lang === 'so' ? DAY_SO[x.getDay()] : x.toLocaleDateString('en-GB', { weekday: 'short' })}</span>
                      <span className="x-mono text-2xl font-bold">{x.getDate()}</span>
                      <span className="text-[10px] opacity-70">{x.toLocaleDateString('en-GB', { month: 'short' })}</span>
                    </button>
                  ))}
                </div>
                <div className="x-foot-h mt-6">2 · {L('Dooro wakhti', 'Pick a time')}</div>
                <div className="grid grid-cols-4 gap-2">
                  {SLOTS.map((s) => <button type="button" key={s} disabled={taken.has(s)} data-on={slot === s} onClick={() => setSlot(s)} className="x-slot">{s}</button>)}
                </div>
                <div className="x-foot-h mt-6">3 · {L('Sidee?', 'How?')}</div>
                <div className="grid grid-cols-2 gap-2">
                  {([['online', Video, L('Online', 'Online'), 'Google Meet / WhatsApp'], ['office', Building2, L('Xafiiska', 'In person'), L('Muqdisho', 'Mogadishu')]] as const).map(([k, I, t, s]) => (
                    <button type="button" key={k} onClick={() => setMode(k)} className={cn('flex cursor-pointer items-center gap-3 rounded-2xl border p-4 text-left transition', mode === k ? 'border-accent/60 bg-accent/10' : 'border-line bg-surface-3')}>
                      <I className={cn('size-6', mode === k ? 'text-accent' : 'text-muted')} /><span><span className="block text-sm font-bold">{t}</span><span className="text-xs text-muted">{s}</span></span>
                      {mode === k && <Check className="ml-auto size-4 text-accent" />}
                    </button>
                  ))}
                </div>
              </div>
              <div className="x-panel flex flex-col p-6 md:p-8">
                <div className="x-foot-h">4 · {L('Xogtaada', 'Your details')}</div>
                <div className="space-y-3">
                  <input className="x-input" placeholder={L('Magacaaga', 'Your name')} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
                  <input className="x-input" placeholder={L('Magaca ganacsiga', 'Business name')} value={f.business} onChange={(e) => setF({ ...f, business: e.target.value })} />
                  <div className="grid grid-cols-2 gap-3">
                    <input className="x-input" placeholder="+252 61 …" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
                    <select className="x-input" value={f.branches} onChange={(e) => setF({ ...f, branches: e.target.value })}>{['1', '2-3', '4-10', '10+'].map((b) => <option key={b} value={b}>{b} {L('laan', 'branch')}</option>)}</select>
                  </div>
                  <input className="x-input" placeholder="you@business.so" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
                </div>
                <div className="mt-5 rounded-2xl border border-line bg-surface-3 p-4 text-sm">
                  <div className="flex items-center gap-2 font-semibold"><CalendarClock className="size-4 text-accent" />{fmtDay(d)} · <span className="x-mono">{slot ?? '--:--'}</span> EAT</div>
                  <div className="mt-1 flex items-center gap-2 text-xs text-muted"><Monitor className="size-3.5" />{mode === 'online' ? 'Google Meet' : L('Xafiiska Muqdisho', 'Mogadishu office')} · 20 {L('daqiiqo', 'min')}</div>
                </div>
                <button disabled={inquiry.isPending} className="btn-3d mt-auto flex h-13 min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl font-bold disabled:opacity-70">
                  {inquiry.isPending ? <Loader2 className="size-4 animate-spin" /> : <CalendarCheck className="size-4" />}{L('Xaqiiji demo-ga', 'Confirm demo')}
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </Wrap>
    </>
  )
}
