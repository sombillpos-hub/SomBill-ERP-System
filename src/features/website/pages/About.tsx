import { motion } from 'framer-motion'
import { Cpu, Globe2, HeartHandshake, Languages, Rocket, ShieldCheck, Smartphone, Target, Eye, Zap, Database, Layers } from 'lucide-react'
import { useL } from '@website/i18n'
import { cn } from '@website/lib/utils'
import { Reveal, SectionHeading, StaggerContainer, StaggerItem, SpotlightCard, AnimatedIcon, Marquee } from '@website/components/web/motion'
import { Tilt3D, AnimatedNumber } from '@website/components/three'
import { FinalCTA } from './Home'
import logo from '@website/assets/sombill-logo.jpeg'
import { ExploreMore } from '@website/components/web/extras'
import { Star, Briefcase, Handshake, History } from 'lucide-react'

export default function AboutPage() {
  const L = useL()
  const timeline = [
    { y: '2023', t: L('Fikradda', 'The idea'), d: L('Dukaanno Muqdisho ah oo buugaag gacan ku qoran iyo Excel isticmaalaya — waxaan aragnay baahida nidaam casri ah oo Af-Soomaali ah.', 'Mogadishu shops running on handwritten ledgers and Excel — we saw the need for a modern system in Somali.') },
    { y: '2024', t: L('POS-ka koowaad', 'First POS'), d: L('POS leh EVC Plus iyo rasiid WhatsApp ayaa laga bilaabay 12 dukaan oo Bakaaraha ku yaal.', 'A POS with EVC Plus and WhatsApp receipts launched in 12 shops around Bakaara Market.') },
    { y: '2025', t: L('ERP buuxa', 'Full ERP'), d: L('Laamo badan, xisaab double-entry, jumlad iyo HR — SomBill wuxuu noqday ERP dhammaystiran.', 'Multi-branch, double-entry accounting, wholesale and HR — SomBill became a complete ERP.') },
    { y: '2026', t: L('6 dashboard + SaaS', '6 dashboards + SaaS'), d: L('312+ ganacsi, 640+ laamood, 6 dashboard door kasta leh, iyo diiwaangelin is-adeeg ah.', '312+ businesses, 640+ branches, six role dashboards and self-service onboarding.') },
  ]
  const values = [
    { i: Languages, t: L('Af-Soomaali marka hore', 'Somali first'), d: L('Nidaam kasta waxaa loo turjumay si dabiici ah — ma aha turjumaad mashiin.', 'Every screen is written naturally in Somali — not machine-translated.'), c: '' },
    { i: Smartphone, t: L('Mobile Money dhab ah', 'Real Mobile Money'), d: L('EVC Plus, Sahal, eDahab — sida ganacsiga Soomaaliyeed dhab ahaan u shaqeeyo.', 'EVC Plus, Sahal, eDahab — how Somali business actually gets paid.'), c: 'c-success' },
    { i: ShieldCheck, t: L('Kalsooni', 'Trust'), d: L('Xogtaadu waa taada. Go\'doomin RLS, backup joogto ah iyo audit buuxa.', 'Your data is yours. RLS isolation, continuous backups and full audit.'), c: 'c-info' },
    { i: HeartHandshake, t: L('Lammaane, ma aha iibiye', 'Partner, not vendor'), d: L('"Trusted Hospitality Partner" — waxaan kula jirnaa ganacsigaaga maalin kasta.', '"Trusted Hospitality Partner" — we stand beside your business every day.'), c: 'c-violet' },
  ]
  const tech = ['React 19', 'TypeScript', 'Vite 6', 'Tailwind v4', 'Supabase', 'PostgreSQL RLS', 'TanStack Query', 'Framer Motion', 'Recharts', 'Zod', 'shadcn/ui', 'Radix UI', 'Lenis', 'jsPDF', 'ExcelJS', 'WhatsApp API']
  return (
    <>
      <section className="relative overflow-hidden px-5 pb-16 pt-36 md:px-8 md:pt-44">
        <div className="spot-hero" />
        <div className="mx-auto grid max-w-[1320px] items-center gap-14 lg:grid-cols-[1.2fr_.8fr]">
          <div>
            <Reveal className="eyebrow"><i>♥</i>{L('Sheekadeenna', 'Our story')}</Reveal>
            <Reveal delay={0.1}><h1 className="mt-6 font-display text-5xl font-black leading-[.95] tracking-tight md:text-8xl"><span className="extrude">{L('Waxaa loo dhisay ', 'Built for ')}</span><span className="extrude-brand">{L('Soomaaliya.', 'Somalia.')}</span><br /><span className="extrude">{L('Heer caalami ah.', 'World-class.')}</span></h1></Reveal>
            <Reveal delay={0.2}><p className="mt-6 max-w-2xl text-lg leading-relaxed text-fg-2">{L('SomBill wuxuu ku dhashay Muqdisho, isagoo ka jawaabaya su\'aal fudud: maxay ganacsiyada Soomaaliyeed u isticmaali waayeen software ka tayo badan kan shirkadaha caalamiga ah — laakiin ku hadla luqaddooda, aqbala Mobile Money-gooda, oo fahma suuqooda?',
              'SomBill was born in Mogadishu from a simple question: why can\'t Somali businesses use software as good as the world\'s best — but speaking their language, taking their Mobile Money and understanding their market?')}</p></Reveal>
          </div>
          <Reveal delay={0.2}>
            <Tilt3D max={14}>
              <div className="relative mx-auto aspect-square max-w-[420px]" style={{ transformStyle: 'preserve-3d' }}>
                <div className="ring-orbit absolute inset-0 rounded-full border border-dashed border-accent/30" />
                <div className="ring-orbit absolute inset-[12%] rounded-full border border-brand/30" style={{ animationDirection: 'reverse' }} />
                <img src={logo} alt="SomBill" className="absolute inset-[22%] rounded-[34px] object-cover" style={{ transform: 'translateZ(80px)', boxShadow: '0 1px 0 #8a0005,0 2px 0 #7a0005,0 4px 0 #6a0004,0 6px 0 #5a0003,0 8px 0 #4a0003,0 50px 80px -20px rgba(188,0,7,.8)' }} />
                {['Muqdisho', 'Hargeysa', 'Garoowe', 'Kismaayo', 'Boosaaso', 'Berbera'].map((c, i) => {
                  const a = (i / 6) * Math.PI * 2 - Math.PI / 2
                  return <div key={c} className="mono absolute rounded-lg border border-line-strong bg-surface-2 px-2 py-1 text-[10px] font-bold shadow-lg" style={{ left: `${50 + Math.cos(a) * 48}%`, top: `${50 + Math.sin(a) * 48}%`, transform: 'translate(-50%,-50%) translateZ(40px)' }}>📍 {c}</div>
                })}
              </div>
            </Tilt3D>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-[1320px] px-5 py-16 md:px-8">
        <div className="grid gap-5 md:grid-cols-2">
          {[
            { i: Target, t: L('Hiigsigeenna', 'Our mission'), d: L('In ganacsi kasta oo Soomaaliyeed — dukaan yar ilaa qaybiye weyn — uu helo qalab maamul casri ah, la awoodi karo, oo ku hadla luqaddiisa.', 'To give every Somali business — from a corner shop to a national distributor — modern, affordable management tools that speak its language.') },
            { i: Eye, t: L('Aragtideenna', 'Our vision'), d: L('In SomBill noqdo lafdhabarta dijitaalka ah ee ganacsiga Geeska Afrika — xog sax ah, go\'aan degdeg ah, kobac joogto ah.', 'To be the digital backbone of commerce in the Horn of Africa — accurate data, faster decisions, sustained growth.') },
          ].map((x, i) => (
            <Reveal key={x.t} delay={i * 0.1}>
              <SpotlightCard className="h-full !rounded-[30px] p-8 md:p-10">
                <AnimatedIcon icon={x.i} size={56} tone={i ? 'c-info' : ''} />
                <h2 className="mt-6 font-display text-3xl font-bold md:text-4xl">{x.t}</h2>
                <p className="mt-3 text-lg leading-relaxed text-fg-2">{x.d}</p>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1320px] px-5 py-20 md:px-8">
        <SectionHeading eyebrow={<><i>⏱</i>{L('Safarkeenna', 'Our journey')}</>} title={<>{L('Laga bilaabo buug gacan ', 'From a handwritten ledger ')}<span className="text-gradient">{L('ilaa ERP buuxa.', 'to a full ERP.')}</span></>} />
        <div className="relative mx-auto max-w-4xl">
          <div className="timeline-line absolute bottom-0 left-6 top-0 w-0.5 md:left-1/2" />
          {timeline.map((s, i) => (
            <Reveal key={s.y} className={cn('relative mb-10 pl-16 md:w-1/2 md:pl-0', i % 2 ? 'md:ml-auto md:pl-14' : 'md:pr-14 md:text-right')}>
              <span className={cn('cube absolute left-1 top-1 grid size-10 !rounded-xl text-xs font-black md:top-2', i % 2 ? 'md:-left-5' : 'md:left-auto md:-right-5')}>{s.y.slice(2)}</span>
              <div className="slab !rounded-[22px] p-6">
                <div className="mono text-sm font-bold text-accent">{s.y}</div>
                <h3 className="mt-1 font-display text-2xl font-bold">{s.t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-fg-2">{s.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1320px] px-5 py-20 md:px-8">
        <SectionHeading eyebrow={<><i>?</i>{L('Sababta SomBill', 'Why SomBill')}</>} title={<>{L('Sababta ganacsiyadu ', 'Why businesses ')}<span className="text-gradient">{L('u doortaan SomBill.', 'choose SomBill.')}</span></>} />
        <StaggerContainer className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {values.map((v) => (
            <StaggerItem key={v.t}><Tilt3D max={8}><div className="slab h-full !rounded-[26px] p-6"><span className={cn('cube grid size-12', v.c)}><v.i className="size-5" /></span><h3 className="mt-5 font-display text-xl font-bold">{v.t}</h3><p className="mt-2 text-sm leading-relaxed text-fg-2">{v.d}</p></div></Tilt3D></StaggerItem>
          ))}
        </StaggerContainer>
        <StaggerContainer className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-4">
          {[[312, '+', L('Ganacsiyo', 'Businesses')], [640, '+', L('Laamo', 'Branches')], [9, '', L('Magaalo', 'Cities')], [24, '/7', L('Taageero', 'Support')]].map(([n, s, l]) => (
            <StaggerItem key={l as string}><div className="slab-flat p-5 text-center"><div className="mono text-4xl font-black"><AnimatedNumber value={n as number} /><span className="text-gradient">{s}</span></div><div className="mt-1 text-sm text-muted">{l}</div></div></StaggerItem>
          ))}
        </StaggerContainer>
      </section>

      <section className="py-20">
        <div className="mx-auto max-w-[1320px] px-5 md:px-8">
          <SectionHeading eyebrow={<><i><Cpu className="size-3" /></i>{L('Tayada tiknoolajiyadda', 'Technology quality')}</>} title={<>{L('Tiknoolajiyad ', 'Built on ')}<span className="text-gradient">{L('heer caalami ah.', 'world-class tech.')}</span></>} sub={L('Isla qalabka ay isticmaalaan shirkadaha ugu waaweyn adduunka — oo loogu talagalay xawaare, amni iyo kalsooni.', 'The same stack trusted by the world\'s best product teams — tuned for speed, security and reliability.')} />
          <StaggerContainer className="grid gap-4 md:grid-cols-4">
            {[
              { i: Zap, t: L('Xawaare', 'Speed'), d: L('Bog kasta < 1s, POS 3s iib kasta', '< 1s pages, 3s per POS sale') },
              { i: Database, t: 'PostgreSQL + RLS', d: L('Go\'doomin heer saf ah', 'Row-level tenant isolation') },
              { i: Layers, t: L('Realtime', 'Realtime'), d: L('Ogeysiisyo & dashboards live ah', 'Live alerts & dashboards') },
              { i: Globe2, t: 'Cloud', d: L('99.98% uptime, backup joogto', '99.98% uptime, continuous backup') },
            ].map((x) => <StaggerItem key={x.t}><div className="slab-flat h-full p-5"><x.i className="size-6 text-accent" /><div className="mt-3 font-display text-lg font-bold">{x.t}</div><div className="text-sm text-muted">{x.d}</div></div></StaggerItem>)}
          </StaggerContainer>
        </div>
        <div className="mt-12 space-y-3">
          <Marquee speed={38}>{tech.map((t) => <span key={t} className="mono shrink-0 rounded-xl border border-line bg-surface-3 px-4 py-2 text-sm font-bold text-fg-2">{t}</span>)}</Marquee>
          <Marquee speed={44} reverse>{[...tech].reverse().map((t) => <span key={t} className="mono shrink-0 rounded-xl border border-line bg-surface-3 px-4 py-2 text-sm font-bold text-fg-2">{t}</span>)}</Marquee>
        </div>
      </section>

      <section className="mx-auto max-w-[1320px] px-5 py-10 md:px-8">
        <Reveal>
          <div className="slab beam grid items-center gap-8 !rounded-[32px] p-8 md:grid-cols-[auto_1fr] md:p-12">
            <motion.div animate={{ rotate: [0, 8, -8, 0] }} transition={{ repeat: Infinity, duration: 6 }} className="cube grid size-24 !rounded-[28px]"><Rocket className="size-10" /></motion.div>
            <blockquote className="font-display text-2xl font-semibold leading-snug md:text-4xl">“{L('Ujeedadeennu ma aha kaliya software. Waa in ganacsadaha Soomaaliyeed uu helo waqti badan oo uu kobciyo ganacsigiisa, halkii uu ku lumin lahaa xisaab gacan.', 'Our goal isn\'t just software. It\'s giving Somali merchants their time back — to grow their business instead of doing sums by hand.')}”<footer className="mt-4 text-base font-sans font-bold text-muted">— {L('Kooxda SomBill', 'The SomBill team')}</footer></blockquote>
          </div>
        </Reveal>
      </section>
      <ExploreMore items={[
        { to: '/customers', icon: Star, title: L('Macaamiisha', 'Customers'), desc: L('Sheekooyin guul dhab ah', 'Real success stories') },
        { to: '/careers', icon: Briefcase, title: L('Shaqooyin', 'Careers'), desc: L('Nagu soo biir', 'Join the team') },
        { to: '/partners', icon: Handshake, title: L('La-hawlgalayaal', 'Partners'), desc: L('Ilaa 25% komishan', 'Up to 25% commission') },
        { to: '/changelog', icon: History, title: L('Waxa Cusub', 'What\'s new'), desc: L('Cusbooneysiin toddobaad kasta', 'Updates every week') },
      ]} />
      <FinalCTA />
    </>
  )
}
