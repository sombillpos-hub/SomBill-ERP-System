import * as React from 'react'
import { Link } from 'react-router'
import { motion } from 'framer-motion'
import { Accordion } from 'radix-ui'
import { Check, ChevronDown, Minus, Calculator, MessageCircle, ShieldCheck, RefreshCcw, CreditCard } from 'lucide-react'
import { useL } from '@website/i18n'
import { useUI } from '@website/store/ui'
import { cn } from '@website/lib/utils'
import { COMPARE, FAQS, PLANS, CONTACT, type Cell } from '@website/data/site'
import { Reveal, SectionHeading, StaggerContainer, StaggerItem } from '@website/components/web/motion'
import { BillingToggle, PricingCards, yearlyMonthly, type Billing } from '@website/components/web/pricing'
import { FinalCTA } from './Home'
import { RoiTeaser, IntegrationsStrip } from '@website/components/web/extras'

function CellView({ v }: { v: Cell }) {
  const lang = useUI((s) => s.lang)
  if (v === true) return <span className="mx-auto grid size-6 place-items-center rounded-full bg-success/15 text-success"><Check className="size-3.5" strokeWidth={3} /></span>
  if (v === false) return <Minus className="mx-auto size-4 text-muted/50" />
  return <span className="mono text-[13px] font-semibold">{typeof v === 'string' ? v : v[lang]}</span>
}

function Estimator() {
  const L = useL()
  const [branches, setBranches] = React.useState(3)
  const [users, setUsers] = React.useState(12)
  const rec = branches > 5 || users > 25 ? PLANS[2]! : branches > 1 || users > 3 ? PLANS[1]! : PLANS[0]!
  return (
    <div className="slab beam !rounded-[30px] p-7 md:p-9">
      <div className="flex items-center gap-3"><span className="cube size-11"><Calculator className="size-5" /></span><div><h3 className="font-display text-2xl font-bold">{L('Plan-kee igu habboon?', 'Which plan fits me?')}</h3><p className="text-sm text-muted">{L('Dhaqaaji si aad u aragto talo', 'Drag to get a recommendation')}</p></div></div>
      <div className="mt-8 grid gap-8 md:grid-cols-2">
        {[
          { l: L('Laamo', 'Branches'), v: branches, set: setBranches, max: 20 },
          { l: L('Isticmaalayaal', 'Users'), v: users, set: setUsers, max: 60 },
        ].map((s) => (
          <div key={s.l}>
            <div className="mb-3 flex items-end justify-between"><span className="text-sm font-bold text-fg-2">{s.l}</span><span className="mono text-3xl font-black text-gradient">{s.v}</span></div>
            <input type="range" min={1} max={s.max} value={s.v} onChange={(e) => s.set(+e.target.value)} className="range-3d w-full" />
          </div>
        ))}
      </div>
      <motion.div key={rec.key} initial={{ opacity: 0, y: 10, rotateX: -30 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-accent/30 bg-accent/8 p-5">
        <div><div className="text-xs font-bold uppercase tracking-widest text-accent">{L('Talo', 'Recommended')}</div><div className="font-display text-3xl font-black">{rec.name}</div></div>
        <div className="text-right"><div className="mono text-3xl font-black">${rec.price}<span className="text-sm text-muted">/mo</span></div><div className="text-xs text-muted">{L('ama', 'or')} ${yearlyMonthly(rec.price)}/mo {L('sannadle', 'yearly')}</div></div>
        <Link to={`/register?plan=${rec.key}`} className="btn-3d inline-flex h-12 items-center rounded-2xl px-6 font-bold">{L('Bilow tijaabada', 'Start trial')}</Link>
      </motion.div>
    </div>
  )
}

export default function PricingPage() {
  const L = useL()
  const lang = useUI((s) => s.lang)
  const [billing, setBilling] = React.useState<Billing>('monthly')
  return (
    <>
      <section className="relative overflow-hidden px-5 pb-16 pt-36 text-center md:px-8 md:pt-44">
        <div className="spot-hero" />
        <Reveal className="eyebrow mx-auto"><i>$</i>{L('Qiimo daah-furan · lacag qarsoon ma jirto', 'Transparent pricing · no hidden fees')}</Reveal>
        <Reveal delay={0.1}><h1 className="mx-auto mt-6 max-w-5xl font-display text-5xl font-black leading-[.95] tracking-tight md:text-8xl"><span className="extrude">{L('Ku bilow ', 'Start at ')}</span><span className="extrude-brand">$29</span><span className="extrude">{L('. Ku kordh sida aad u kobcayso.', '. Grow as you grow.')}</span></h1></Reveal>
        <Reveal delay={0.2} className="mx-auto mt-6 max-w-2xl text-lg text-fg-2">{L('Dhammaan plan-adu waxay leeyihiin tijaabo 14-maalmood ah oo bilaash ah, update-yo bilaash ah iyo taageero Af-Soomaali ah.', 'Every plan includes a free 14-day trial, free updates and Somali-speaking support.')}</Reveal>
        <Reveal delay={0.3} className="mt-10"><BillingToggle value={billing} onChange={setBilling} /></Reveal>
      </section>

      <section className="mx-auto max-w-[1320px] px-5 md:px-8"><PricingCards billing={billing} /></section>

      <section className="mx-auto max-w-[1320px] px-5 pt-14 md:px-8">
        <StaggerContainer className="grid gap-3 md:grid-cols-4">
          {[
            [ShieldCheck, L('Kaadh looma baahna', 'No card required')], [RefreshCcw, L('Beddel ama jooji goor kasta', 'Change or cancel anytime')], [CreditCard, 'EVC · Sahal · eDahab · Visa'], [MessageCircle, L('Taageero WhatsApp', 'WhatsApp support')],
          ].map(([I, t], i) => { const Icon = I as React.ElementType; return (
            <StaggerItem key={i}><div className="slab-flat flex items-center gap-3 p-4 text-sm font-bold"><span className="grid size-9 place-items-center rounded-xl bg-accent/12 text-accent"><Icon className="size-4" /></span>{t as string}</div></StaggerItem>
          ) })}
        </StaggerContainer>
      </section>

      <section className="mx-auto max-w-[1320px] px-5 py-24 md:px-8">
        <SectionHeading eyebrow={<><i>≡</i>{L('Isbarbardhig buuxa', 'Full comparison')}</>} title={<>{L('Isbarbardhig ', 'Compare ')}<span className="text-gradient">{L('astaan kasta.', 'every feature.')}</span></>} />
        <Reveal>
          <div className="slab overflow-hidden !rounded-[28px] p-0">
            <div className="overflow-x-auto" data-lenis-prevent>
              <table className="cmp-table w-full min-w-[720px] text-sm">
                <thead className="sticky top-0 z-10">
                  <tr className="bg-surface-2/95 backdrop-blur">
                    <th className="text-left font-display text-lg">{L('Astaanta', 'Feature')}</th>
                    {PLANS.map((p) => (
                      <th key={p.key} className={cn('w-[22%] text-center', p.popular && 'cmp-col-pro')}>
                        <div className="font-display text-lg font-bold">{p.name}</div>
                        <div className="mono text-xs text-muted">${billing === 'monthly' ? p.price : yearlyMonthly(p.price)}/mo</div>
                        {p.popular && <div className="mx-auto mt-1 w-fit rounded-full bg-brand-gradient px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-white">{L('Ugu caansan', 'Popular')}</div>}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {COMPARE.map((g) => (
                    <React.Fragment key={g.group.en}>
                      <tr><td colSpan={4} className="!pb-2 !pt-6 text-[11px] font-extrabold uppercase tracking-[.2em] text-accent">{g.group[lang]}</td></tr>
                      {g.rows.map((r) => (
                        <tr key={r.label.en}>
                          <td className="font-semibold text-fg-2">{r.label[lang]}</td>
                          {r.v.map((c, i) => <td key={i} className={cn('text-center', i === 1 && 'cmp-col-pro')}><CellView v={c} /></td>)}
                        </tr>
                      ))}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Reveal>
      </section>

      <section className="mx-auto max-w-[1320px] px-5 pb-10 md:px-8"><Reveal><Estimator /></Reveal></section>

      <section className="mx-auto grid max-w-[1320px] gap-12 px-5 py-24 md:px-8 lg:grid-cols-[.8fr_1.2fr]">
        <div>
          <SectionHeading center={false} className="!mb-6" eyebrow={<><i>?</i>FAQ</>} title={<>{L('Su\'aalaha ', 'Questions, ')}<span className="text-gradient">{L('badanaa la isweydiiyo.', 'answered.')}</span></>} sub={L('Ma helin jawaabta? Nagala soo xidhiidh WhatsApp — waxaan ku jawaabnaa daqiiqado gudahood.', 'Didn\'t find it? Message us on WhatsApp — we reply within minutes.')} />
          <a href={CONTACT.whatsappHref} target="_blank" rel="noreferrer" className="wa-fab relative inline-flex h-12 items-center gap-2 rounded-2xl px-5 font-bold text-white"><MessageCircle className="size-5" />WhatsApp</a>
        </div>
        <Accordion.Root type="single" collapsible defaultValue="0" className="space-y-3">
          {FAQS.map((f, i) => (
            <Reveal key={i} delay={i * 0.04}>
              <Accordion.Item value={String(i)} className="slab-flat overflow-hidden !rounded-2xl data-[state=open]:border-accent/40 data-[state=open]:bg-surface-2">
                <Accordion.Header>
                  <Accordion.Trigger className="group flex w-full cursor-pointer items-center justify-between gap-4 p-5 text-left font-display text-lg font-semibold">
                    {f.q[lang]}
                    <span className="grid size-8 shrink-0 place-items-center rounded-xl border border-line bg-surface-3 transition group-data-[state=open]:rotate-180 group-data-[state=open]:bg-brand-gradient group-data-[state=open]:text-white"><ChevronDown className="size-4" /></span>
                  </Accordion.Trigger>
                </Accordion.Header>
                <Accordion.Content className="accordion-content overflow-hidden">
                  <p className="px-5 pb-5 text-fg-2">{f.a[lang]}</p>
                </Accordion.Content>
              </Accordion.Item>
            </Reveal>
          ))}
        </Accordion.Root>
      </section>
      <RoiTeaser />
      <IntegrationsStrip />
      <FinalCTA />
    </>
  )
}
