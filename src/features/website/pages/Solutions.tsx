import * as React from 'react'
import { Link, useParams } from 'react-router'
import { motion } from 'framer-motion'
import { ArrowRight, ArrowUpRight, Check, X as XIcon, CalendarClock, Sparkles } from 'lucide-react'
import { useL } from '@website/i18n'
import { useUI } from '@website/store/ui'
import { MODULES } from '@website/data/site'
import { SOLUTIONS, STORIES } from '@website/data/more'
import { Reveal, StaggerContainer, StaggerItem } from '@website/components/web/motion'
import { Tilt3D } from '@website/components/three'
import { PageHero, Wrap, SectionTitle, Cta } from '@website/components/web/kit'
import NotFoundPage from './NotFound'

/** /solutions — every industry as a 3D tile wall. */
export default function SolutionsPage() {
  const L = useL()
  const lang = useUI((s) => s.lang)
  const [hover, setHover] = React.useState(0)
  const s = SOLUTIONS[hover]!
  return (
    <>
      <PageHero
        index="03"
        crumbs={[{ label: L('Xalal', 'Solutions') }]}
        kicker={L('Xalal warshadeed', 'Solutions by industry')}
        title={<>{L('Hal nidaam.', 'One system.')}<br /><span className="x-grad-text">{L('12 nooc oo ganacsi.', '12 kinds of business.')}</span></>}
        sub={L('Dukaan yar oo Hargeysa ah ama shirkad jumlad ah oo 8 laamood leh — SomBill wuxuu isu beddelaa qaabka ganacsigaaga.', 'A corner shop in Hargeisa or an 8-branch wholesaler — SomBill shapes itself around how you trade.')}
        actions={<><Cta to="/register"><Sparkles className="size-4" />{L('Tijaabo bilaash', 'Free trial')}</Cta><Cta ghost to="/demo"><CalendarClock className="size-4" />{L('Qabso demo', 'Book a demo')}</Cta></>}
        aside={
          <Tilt3D max={8} className="x-panel overflow-hidden p-6">
            <motion.div key={s.slug} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <div className="flex items-center gap-3"><span className="x-ico"><s.icon /></span><div><div className="font-display text-xl font-bold">{s.name[lang]}</div><div className="text-xs text-muted">{s.tagline[lang]}</div></div></div>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-line bg-surface-3 p-4"><div className="x-mono text-3xl font-bold x-grad-text">{s.metric.v}</div><div className="text-xs text-muted">{s.metric.l[lang]}</div></div>
                <div className="rounded-2xl border border-line bg-surface-3 p-4"><div className="x-mono text-3xl font-bold">{s.modules.length}</div><div className="text-xs text-muted">{L('qaybood la isticmaalo', 'modules used')}</div></div>
              </div>
              <ul className="mt-4 space-y-2 text-sm">{s.wins.map((w) => <li key={w.en} className="flex gap-2"><Check className="mt-0.5 size-4 flex-none text-success" />{w[lang]}</li>)}</ul>
            </motion.div>
          </Tilt3D>
        }
      />
      <Wrap className="!pt-0">
        <StaggerContainer className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SOLUTIONS.map((x, i) => (
            <StaggerItem key={x.slug}>
              <Link to={`/solutions/${x.slug}`} onMouseEnter={() => setHover(i)} className="x-panel x-panel-hover group flex h-full flex-col p-5">
                <div className="flex items-start justify-between">
                  <span className="x-ico-soft transition group-hover:scale-110"><x.icon /></span>
                  <span className="x-mono text-[11px] text-muted">{String(i + 1).padStart(2, '0')}</span>
                </div>
                <div className="mt-5 font-display text-lg font-bold">{x.name[lang]}</div>
                <p className="mt-1 text-sm text-muted">{x.tagline[lang]}</p>
                <div className="mt-auto flex items-center justify-between pt-5">
                  <span className="x-mono text-sm font-bold text-accent">{x.metric.v}</span>
                  <ArrowUpRight className="size-4 text-muted transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
                </div>
              </Link>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </Wrap>
    </>
  )
}

/** /solutions/:slug — pains → wins, the modules involved, and a matching customer story. */
export function SolutionDetailPage() {
  const { slug } = useParams()
  const L = useL()
  const lang = useUI((s) => s.lang)
  const s = SOLUTIONS.find((x) => x.slug === slug)
  if (!s) return <NotFoundPage />
  const story = STORIES.find((x) => x.industry === s.slug) ?? STORIES[0]!
  const mods = s.modules.map((k) => MODULES.find((m) => m.key === k)!).filter(Boolean)
  const idx = SOLUTIONS.indexOf(s)
  const next = SOLUTIONS[(idx + 1) % SOLUTIONS.length]!
  return (
    <>
      <PageHero
        index={`03.${String(idx + 1).padStart(2, '0')}`}
        crumbs={[{ to: '/solutions', label: L('Xalal', 'Solutions') }, { label: s.name[lang] }]}
        kicker={s.name[lang]}
        title={<>{s.tagline[lang]}</>}
        sub={L(`SomBill loogu talagalay ${s.name.so.toLowerCase()} — xal diyaar ah oo 2 daqiiqo ku bilaabma.`, `SomBill for ${s.name.en.toLowerCase()} — a ready-made setup you can start in two minutes.`)}
        actions={<><Cta to="/register"><Sparkles className="size-4" />{L('Bilow bilaash', 'Start free')}</Cta><Cta ghost to="/demo"><CalendarClock className="size-4" />{L('Demo warshaddan', 'Industry demo')}</Cta></>}
        aside={
          <div className="relative grid place-items-center">
            <div className="relative grid size-64 place-items-center rounded-[48px] text-white md:size-72" style={{ background: 'radial-gradient(circle at 30% 20%, #FC8321, #E94312 40%, #BC0007 80%)', boxShadow: '0 2px 0 #8f0005,0 4px 0 #7f0005,0 6px 0 #6f0004,0 8px 0 #5a0003,0 60px 90px -30px rgba(188,0,7,.9)', transform: 'perspective(900px) rotateX(16deg) rotateY(-18deg)' }}>
              <s.icon className="size-28 drop-shadow-[0_10px_20px_rgba(0,0,0,.35)]" strokeWidth={1.4} />
              <div className="absolute -bottom-5 -right-5 rounded-2xl border border-line bg-surface-2 px-4 py-3 text-fg shadow-xl"><div className="x-mono text-2xl font-bold x-grad-text">{s.metric.v}</div><div className="text-[11px] text-muted">{s.metric.l[lang]}</div></div>
            </div>
          </div>
        }
      />
      <Wrap className="!pt-4">
        <div className="grid gap-5 md:grid-cols-2">
          <Reveal className="x-panel p-7">
            <div className="x-kicker">{L('Maanta', 'Today')}</div>
            <h3 className="mt-3 font-display text-2xl font-bold">{L('Dhibaatooyinka caadiga ah', 'The usual headaches')}</h3>
            <ul className="mt-5 space-y-3">{s.pains.map((p) => <li key={p.en} className="flex items-center gap-3 rounded-2xl border border-danger/20 bg-danger/5 p-3.5 text-sm"><span className="grid size-7 flex-none place-items-center rounded-lg bg-danger/15 text-danger"><XIcon className="size-4" /></span>{p[lang]}</li>)}</ul>
          </Reveal>
          <Reveal delay={0.1} className="x-panel beam p-7">
            <div className="x-kicker">{L('SomBill kadib', 'With SomBill')}</div>
            <h3 className="mt-3 font-display text-2xl font-bold">{L('Sida aan u xallino', 'How we fix it')}</h3>
            <ul className="mt-5 space-y-3">{s.wins.map((p) => <li key={p.en} className="flex items-center gap-3 rounded-2xl border border-success/20 bg-success/5 p-3.5 text-sm"><span className="grid size-7 flex-none place-items-center rounded-lg bg-success/15 text-success"><Check className="size-4" /></span>{p[lang]}</li>)}</ul>
          </Reveal>
        </div>
      </Wrap>
      <Wrap>
        <SectionTitle kicker={L('Qaybaha la isticmaalo', 'Modules in play')} title={L('Waxa aad heleyso', 'What you get')} />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {mods.map((m, i) => (
            <Reveal key={m.key} delay={i * 0.06}>
              <Link to={`/features#${m.key}`} className="x-panel x-panel-hover group block h-full p-5">
                <span className="x-ico"><m.icon /></span>
                <div className="mt-4 font-display text-lg font-bold">{m.title[lang]}</div>
                <p className="mt-1 text-sm text-muted">{m.short[lang]}</p>
                <div className="mt-4 flex items-center gap-1 text-xs font-bold text-accent">{L('Faahfaahin', 'Details')}<ArrowRight className="size-3.5 transition group-hover:translate-x-1" /></div>
              </Link>
            </Reveal>
          ))}
        </div>
      </Wrap>
      <Wrap>
        <Reveal className="x-panel grid overflow-hidden md:grid-cols-[1.3fr_1fr]">
          <div className="p-8">
            <div className="x-kicker">{L('Sheeko macmiil', 'Customer story')}</div>
            <p className="mt-4 font-display text-2xl font-bold leading-snug md:text-3xl">“{story.quote[lang]}”</p>
            <div className="mt-4 text-sm text-muted">{story.person} · {story.role[lang]}, {story.company} — {story.city}</div>
            <Link to={`/customers#${story.slug}`} className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-accent hover:underline">{L('Akhri sheekada', 'Read the story')}<ArrowUpRight className="size-4" /></Link>
          </div>
          <div className="grid grid-cols-3 gap-px border-t border-line bg-line md:grid-cols-1 md:border-l md:border-t-0">
            {story.stats.map((x) => <div key={x.l.en} className="bg-surface-2 p-6"><div className="x-mono text-3xl font-bold x-grad-text">{x.v}</div><div className="text-xs text-muted">{x.l[lang]}</div></div>)}
          </div>
        </Reveal>
        <Link to={`/solutions/${next.slug}`} className="group mt-8 flex items-center justify-between rounded-3xl border border-line p-6 transition hover:border-line-strong">
          <span><span className="block text-xs text-muted">{L('Xalka xiga', 'Next solution')}</span><span className="font-display text-2xl font-bold">{next.name[lang]}</span></span>
          <span className="x-ico transition group-hover:translate-x-1"><ArrowRight /></span>
        </Link>
      </Wrap>
    </>
  )
}
