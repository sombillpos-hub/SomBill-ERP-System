/* Careers, Partners and Legal pages. */
import * as React from 'react'
import { useLocation } from 'react-router'
import { motion } from 'framer-motion'
import { ArrowRight, Check, Coins, GraduationCap, Handshake, Heart, MapPin, Laptop, Send, Users, Clock, Percent, Megaphone } from 'lucide-react'
import { toast } from 'sonner'
import { useL } from '@website/i18n'
import { useUI } from '@website/store/ui'
import { cn } from '@website/lib/utils'
import { JOBS, CITIES } from '@website/data/more'
import { CONTACT } from '@website/data/site'
import { SideSheet } from '@website/components/ui/overlays'
import { Reveal, StaggerContainer, StaggerItem } from '@website/components/web/motion'
import { PageHero, Wrap, SectionTitle } from '@website/components/web/kit'

/* ───────── /careers ───────── */
export function CareersPage() {
  const L = useL()
  const lang = useUI((s) => s.lang)
  const [job, setJob] = React.useState<(typeof JOBS)[number] | null>(null)
  const [form, setForm] = React.useState({ name: '', phone: '', link: '', note: '' })
  const perks = [
    { i: Laptop, t: L('Remote ama xafiis', 'Remote or office') }, { i: GraduationCap, t: L('Miisaaniyad waxbarasho', 'Learning budget') },
    { i: Heart, t: L('Caymis caafimaad', 'Health cover') }, { i: Coins, t: L('Saami shirkadda', 'Equity') },
  ]
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (form.name.trim().length < 3 || !/^\+?[0-9 ]{7,16}$/.test(form.phone)) return toast.error(L('Geli magacaaga iyo telefoon sax ah', 'Enter your name and a valid phone'))
    toast.success(L(`Codsigaaga "${job!.title.so}" waa la helay! 3 maalmood gudahood ayaan kula soo xidhiidhaynaa.`, `Application for "${job!.title.en}" received! We'll be in touch within 3 days.`))
    setJob(null); setForm({ name: '', phone: '', link: '', note: '' })
  }
  return (
    <>
      <PageHero index="13" crumbs={[{ label: L('Shaqooyin', 'Careers') }]} kicker={L(`${JOBS.length} jago furan`, `${JOBS.length} open roles`)}
        title={<>{L('Dhis tiknoolajiyada', 'Build the tech that')}<br /><span className="x-grad-text">{L('ganacsiga Soomaaliyeed.', 'runs Somali trade.')}</span></>}
        sub={L('Koox yar, saameyn weyn. Waxaan raadineynaa dad jecel inay xalliyaan dhibaatooyin dhab ah.', 'Small team, big impact. We\'re looking for people who love solving real problems.')}
        aside={<div className="grid grid-cols-2 gap-3">{perks.map((p) => <div key={p.t} className="x-panel p-5"><span className="x-ico-soft"><p.i /></span><div className="mt-3 text-sm font-bold">{p.t}</div></div>)}</div>} />
      <Wrap className="!pt-0">
        <div className="space-y-3">
          {JOBS.map((j, i) => (
            <Reveal key={j.id} delay={i * 0.05}>
              <button onClick={() => setJob(j)} className="x-panel x-panel-hover group flex w-full cursor-pointer flex-wrap items-center gap-4 p-5 text-left">
                <span className="x-ico"><j.icon /></span>
                <span className="min-w-[220px] flex-1"><span className="block font-display text-lg font-bold">{j.title[lang]}</span><span className="text-xs text-muted">{j.team[lang]}</span></span>
                <span className="x-chip"><MapPin className="size-3.5" />{j.city}</span>
                <span className="x-chip"><Clock className="size-3.5" />{j.type[lang]}</span>
                <span className="inline-flex items-center gap-1 text-sm font-bold text-accent">{L('Codso', 'Apply')}<ArrowRight className="size-4 transition group-hover:translate-x-1" /></span>
              </button>
            </Reveal>
          ))}
        </div>
      </Wrap>
      <SideSheet open={!!job} onOpenChange={(o) => !o && setJob(null)} title={job ? job.title[lang] : ''} subtitle={job ? `${job.team[lang]} · ${job.city}` : ''}>
        {job && (
          <form onSubmit={submit} className="space-y-4">
            <ul className="space-y-2 rounded-2xl border border-line bg-surface-3 p-4 text-sm">
              {[L('2+ sano khibrad', '2+ years of experience'), L('Af-Soomaali & English', 'Somali & English'), L('Jacayl alaab tayo leh', 'Love for quality products')].map((x) => <li key={x} className="flex gap-2"><Check className="mt-0.5 size-4 text-success" />{x}</li>)}
            </ul>
            <input className="x-input" placeholder={L('Magacaaga oo buuxa', 'Full name')} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <input className="x-input" placeholder="+252 61 …" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <input className="x-input" placeholder={L('CV / LinkedIn / GitHub link', 'CV / LinkedIn / GitHub link')} value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} />
            <textarea className="x-input" rows={4} placeholder={L('Wax nooga sheeg naftaada…', 'Tell us about yourself…')} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
            <button className="btn-3d flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl font-bold"><Send className="size-4" />{L('Dir codsiga', 'Send application')}</button>
          </form>
        )}
      </SideSheet>
    </>
  )
}

/* ───────── /partners ───────── */
export function PartnersPage() {
  const L = useL()
  const [clients, setClients] = React.useState(10)
  const [form, setForm] = React.useState({ name: '', company: '', city: CITIES[0]!.name, phone: '' })
  const monthly = clients * 79 * 0.2
  const tiers = [
    { n: 'Silver', c: '#C0C7D1', r: '15%', p: L('1–9 macmiil', '1–9 clients') },
    { n: 'Gold', c: '#F5B544', r: '20%', p: L('10–29 macmiil', '10–29 clients') },
    { n: 'Ember', c: '#FC8321', r: '25%', p: L('30+ macmiil', '30+ clients') },
  ]
  return (
    <>
      <PageHero index="14" crumbs={[{ label: L('La-hawlgalayaal', 'Partners') }]} kicker={L('Barnaamijka reseller-ka', 'Reseller programme')}
        title={<>{L('Iibi SomBill.', 'Sell SomBill.')}<br /><span className="x-grad-text">{L('Hel dakhli joogto ah.', 'Earn recurring income.')}</span></>}
        sub={L('Ku hel komishan bil kasta macmiil kasta oo aad keento — ilaa 25%, intuu macmiilku isticmaalayo.', 'Earn a monthly commission on every client you bring — up to 25%, for as long as they stay.')}
        aside={
          <div className="x-panel beam p-6">
            <div className="x-foot-h">{L('Xisaabi dakhligaaga', 'Estimate your income')}</div>
            <div className="flex items-end justify-between"><span className="text-sm text-muted">{L('Macaamiil Business Pro', 'Business Pro clients')}</span><span className="x-mono text-3xl font-bold">{clients}</span></div>
            <input type="range" min={1} max={60} value={clients} onChange={(e) => setClients(+e.target.value)} className="x-range mt-3" />
            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-line bg-surface-3 p-4"><div className="x-mono text-2xl font-bold x-grad-text">${Math.round(monthly).toLocaleString()}</div><div className="text-[11px] text-muted">{L('bishii', 'per month')}</div></div>
              <div className="rounded-2xl border border-line bg-surface-3 p-4"><div className="x-mono text-2xl font-bold">${Math.round(monthly * 12).toLocaleString()}</div><div className="text-[11px] text-muted">{L('sannadkii', 'per year')}</div></div>
            </div>
          </div>
        } />
      <Wrap className="!pt-0">
        <StaggerContainer className="grid gap-4 md:grid-cols-3">
          {tiers.map((t) => (
            <StaggerItem key={t.n} className="x-panel x-panel-hover relative overflow-hidden p-6">
              <div className="absolute -right-10 -top-10 size-32 rounded-full opacity-30 blur-2xl" style={{ background: t.c }} />
              <div className="font-display text-2xl font-black" style={{ color: t.c }}>{t.n}</div>
              <div className="x-mono mt-2 text-5xl font-bold">{t.r}</div>
              <div className="text-sm text-muted">{L('komishan joogto ah', 'recurring commission')} · {t.p}</div>
            </StaggerItem>
          ))}
        </StaggerContainer>
        <div className="mt-6 grid gap-4 md:grid-cols-4">
          {[{ i: GraduationCap, t: L('Tababar & shahaado', 'Training & certification') }, { i: Megaphone, t: L('Agab suuqgeyn', 'Marketing kit') }, { i: Users, t: L('Demo account gaar ah', 'Dedicated demo account') }, { i: Percent, t: L('Qiimo dhimis macmiil', 'Client discounts') }].map((x) => (
            <div key={x.t} className="flex items-center gap-3 rounded-2xl border border-line p-4 text-sm font-semibold"><span className="x-ico-soft !size-9"><x.i /></span>{x.t}</div>
          ))}
        </div>
      </Wrap>
      <Wrap>
        <SectionTitle kicker={L('Codso', 'Apply')} title={L('Noqo la-hawlgale', 'Become a partner')} />
        <form onSubmit={(e) => { e.preventDefault(); if (form.name.trim().length < 3 || !/^\+?[0-9 ]{7,16}$/.test(form.phone)) return toast.error(L('Buuxi magaca iyo telefoonka', 'Fill in name and phone')); toast.success(L('Codsigaaga waa la helay — 48 saacadood gudahood ayaan ku soo wacaynaa.', 'Application received — we\'ll call you within 48 hours.')); setForm({ ...form, name: '', company: '', phone: '' }) }} className="x-panel grid gap-3 p-6 md:grid-cols-5">
          <input className="x-input" placeholder={L('Magacaaga', 'Your name')} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className="x-input" placeholder={L('Shirkadda (ikhtiyaari)', 'Company (optional)')} value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
          <select className="x-input" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })}>{CITIES.map((c) => <option key={c.key}>{c.name}</option>)}</select>
          <input className="x-input" placeholder="+252 61 …" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <button className="btn-3d flex h-[46px] cursor-pointer items-center justify-center gap-2 rounded-2xl text-sm font-bold"><Handshake className="size-4" />{L('Codso', 'Apply')}</button>
        </form>
        <p className="mt-3 text-xs text-muted">{L('Ama si toos ah WhatsApp:', 'Or directly on WhatsApp:')} <a className="font-bold text-[#25D366]" href={CONTACT.whatsappHref} target="_blank" rel="noreferrer">{CONTACT.whatsapp}</a></p>
      </Wrap>
    </>
  )
}

/* ───────── /privacy & /terms ───────── */
const LEGAL = {
  privacy: {
    title: { so: 'Qaanuunka Asturnaanta', en: 'Privacy Policy' },
    sections: [
      { h: { so: 'Xogta aan ururinno', en: 'What we collect' }, p: { so: 'Macluumaadka akoonka (magac, email, telefoon), xogta ganacsiga aad gelisid (alaab, iib, macaamiil) iyo xog farsamo (qalabka, IP) si nidaamku u shaqeeyo.', en: 'Account details (name, email, phone), the business data you enter (products, sales, customers) and technical data (device, IP) needed to run the service.' } },
      { h: { so: 'Sida aan u isticmaalno', en: 'How we use it' }, p: { so: 'Kaliya si aan adeegga kuugu bixinno, u ilaalinno akoonkaaga, oo aan u hagaajinno SomBill. Xogtaada ma iibinno mana la wadaagno xayeysiiyeyaal.', en: 'Only to provide the service, protect your account and improve SomBill. We never sell your data or share it with advertisers.' } },
      { h: { so: 'Kaydinta & amniga', en: 'Storage & security' }, p: { so: 'Xogta waa la qariyaa (AES-256), kayd saacad kasta ayaa la sameeyaa, shirkad kastana way ka go\'an tahay kuwa kale (row-level security).', en: 'Data is encrypted (AES-256), backed up hourly and isolated per tenant with row-level security.' } },
      { h: { so: 'Xuquuqdaada', en: 'Your rights' }, p: { so: 'Waxaad dhoofin kartaa, saxi kartaa ama tirtiri kartaa xogtaada wakhti kasta. Nala soo xidhiidh privacy@sombill.so.', en: 'You can export, correct or delete your data at any time. Contact privacy@sombill.so.' } },
    ],
  },
  terms: {
    title: { so: 'Shuruudaha Adeegga', en: 'Terms of Service' },
    sections: [
      { h: { so: 'Akoonka', en: 'Your account' }, p: { so: 'Adiga ayaa mas\'uul ka ah sirta akoonkaaga iyo ficillada shaqaalahaaga ka sameeyaan.', en: 'You are responsible for keeping your credentials safe and for actions taken by your staff.' } },
      { h: { so: 'Lacag-bixinta', en: 'Billing' }, p: { so: 'Qorshayaasha waxaa la bixiyaa bil ama sannad hore. 14-ka maalmood ee ugu horreeya waa bilaash. Wakhti kasta ayaad joojin kartaa.', en: 'Plans are billed monthly or yearly in advance. The first 14 days are free. Cancel anytime.' } },
      { h: { so: 'Isticmaalka saxda ah', en: 'Acceptable use' }, p: { so: 'Ha u isticmaalin SomBill ganacsi sharci-darro ah ama inaad weerarto nidaamka.', en: 'Do not use SomBill for unlawful trade or to attack the platform.' } },
      { h: { so: 'Heerka adeegga', en: 'Service level' }, p: { so: 'Waxaan u ballan qaadnaa 99.9% uptime qorshaha Enterprise; eeg bogga Xaaladda Nidaamka.', en: 'We commit to 99.9% uptime on Enterprise; see the System Status page.' } },
    ],
  },
} as const

export function LegalPage() {
  const L = useL()
  const lang = useUI((s) => s.lang)
  const { pathname } = useLocation()
  const doc = pathname.startsWith('/terms') ? LEGAL.terms : LEGAL.privacy
  const [active, setActive] = React.useState(0)
  return (
    <>
      <PageHero index="15" crumbs={[{ label: doc.title[lang] }]} kicker={L('La cusbooneysiiyay: 1 Dis 2026', 'Updated: 1 Dec 2026')} title={doc.title[lang]} />
      <Wrap className="!pt-0">
        <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
          <nav className="space-y-1 lg:sticky lg:top-28 lg:self-start">
            {doc.sections.map((s, i) => (
              <a key={i} href={`#s${i}`} onClick={() => setActive(i)} className={cn('flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold', active === i ? 'bg-surface-3 text-fg' : 'text-muted hover:text-fg')}>
                <span className="x-mono text-xs text-accent">{String(i + 1).padStart(2, '0')}</span>{s.h[lang]}
              </a>
            ))}
          </nav>
          <div className="x-panel x-prose p-8 md:p-12">
            {doc.sections.map((s, i) => (
              <motion.section key={i} id={`s${i}`} onViewportEnter={() => setActive(i)} viewport={{ margin: '-40% 0px -50% 0px' }}>
                <h2><span className="x-mono mr-2 text-accent">{String(i + 1).padStart(2, '0')}</span>{s.h[lang]}</h2>
                <p>{s.p[lang]}</p>
              </motion.section>
            ))}
          </div>
        </div>
      </Wrap>
    </>
  )
}
