import * as React from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Building2, MapPin, Quote, Sparkles, CalendarClock } from 'lucide-react'
import { useL } from '@website/i18n'
import { useUI } from '@website/store/ui'
import { cn } from '@website/lib/utils'
import { STORIES, SOLUTIONS } from '@website/data/more'
import { TESTIMONIALS } from '@website/data/site'
import { Marquee } from '@website/components/web/motion'
import { Tilt3D, AnimatedNumber } from '@website/components/three'
import { Avatar } from '@website/components/ui/primitives'
import { PageHero, Wrap, SectionTitle, Cta } from '@website/components/web/kit'

export default function CustomersPage() {
  const L = useL()
  const lang = useUI((s) => s.lang)
  const [filter, setFilter] = React.useState('all')
  const [open, setOpen] = React.useState<string | null>(STORIES[0]!.slug)
  const inds = ['all', ...Array.from(new Set(STORIES.map((s) => s.industry)))]
  const list = STORIES.filter((s) => filter === 'all' || s.industry === filter)
  const indName = (k: string) => (k === 'all' ? L('Dhammaan', 'All') : SOLUTIONS.find((s) => s.slug === k)?.name[lang] ?? k)

  React.useEffect(() => {
    const h = window.location.hash.slice(1)
    if (h && STORIES.some((s) => s.slug === h)) setOpen(h)
  }, [])

  return (
    <>
      <PageHero
        index="06"
        crumbs={[{ label: L('Macaamiisha', 'Customers') }]}
        kicker={L('Sheekooyin guul', 'Success stories')}
        title={<>{L('Ganacsiyo dhab ah.', 'Real businesses.')}<br /><span className="x-grad-text">{L('Natiijooyin dhab ah.', 'Real numbers.')}</span></>}
        sub={L('Muqdisho ilaa Boosaaso — sidee ayay ganacsiyada Soomaaliyeed SomBill ugu isticmaalaan inay koraan.', 'From Mogadishu to Bosaso — how Somali businesses use SomBill to grow.')}
        aside={
          <div className="grid grid-cols-2 gap-3">
            {[{ v: 312, s: '+', l: L('ganacsi', 'businesses') }, { v: 4.9, s: '★', l: L('qiimeyn', 'rating'), d: 1 }, { v: 38, s: '%', l: L('koror iib celcelis', 'avg. sales lift') }, { v: 6, s: 'h', l: L('la badbaadiyo toddobaadkii', 'saved weekly') }].map((x, i) => (
              <Tilt3D key={i} max={10} className="x-panel p-5">
                <div className="x-mono text-4xl font-bold"><AnimatedNumber value={x.v} format={(n) => n.toFixed(x.d ?? 0)} /><span className="x-grad-text">{x.s}</span></div>
                <div className="mt-1 text-xs text-muted">{x.l}</div>
              </Tilt3D>
            ))}
          </div>
        }
      />
      <Wrap className="!pt-0">
        <div className="mb-6 flex flex-wrap gap-2">
          {inds.map((k) => (
            <button key={k} onClick={() => setFilter(k)} className={cn('relative h-10 cursor-pointer rounded-xl px-4 text-sm font-bold transition', filter === k ? 'text-white' : 'border border-line bg-surface-3 text-muted hover:text-fg')}>
              {filter === k && <motion.span layoutId="cust-f" className="absolute inset-0 -z-0 rounded-xl bg-brand-gradient shadow-[0_2px_0_#7f0005]" />}
              <span className="relative">{indName(k)}</span>
            </button>
          ))}
        </div>
        <motion.div layout className="grid gap-5 lg:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {list.map((s) => {
              const on = open === s.slug
              return (
                <motion.article layout key={s.slug} id={s.slug} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} className={cn('x-panel overflow-hidden', on && 'beam')}>
                  <button onClick={() => setOpen(on ? null : s.slug)} className="block w-full cursor-pointer p-6 text-left">
                    <div className="flex items-center gap-3">
                      <Avatar name={s.company} hue={s.hue} size={48} />
                      <div className="min-w-0 flex-1">
                        <div className="font-display text-lg font-bold">{s.company}</div>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-muted"><span className="inline-flex items-center gap-1"><MapPin className="size-3" />{s.city}</span><span className="inline-flex items-center gap-1"><Building2 className="size-3" />{s.branches} {L('laamood', 'branches')}</span><span>{indName(s.industry)}</span></div>
                      </div>
                      <ArrowRight className={cn('size-5 text-muted transition', on && 'rotate-90 text-accent')} />
                    </div>
                    <h3 className="mt-5 font-display text-2xl font-bold leading-tight">{s.headline[lang]}</h3>
                    <div className="mt-5 grid grid-cols-3 gap-2">
                      {s.stats.map((x) => <div key={x.l.en} className="rounded-2xl border border-line bg-surface-3 p-3"><div className="x-mono text-xl font-bold x-grad-text">{x.v}</div><div className="text-[11px] text-muted">{x.l[lang]}</div></div>)}
                    </div>
                  </button>
                  <AnimatePresence initial={false}>
                    {on && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                        <div className="border-t border-line p-6">
                          <div className="grid gap-3 sm:grid-cols-2">
                            <div className="rounded-2xl border border-danger/20 bg-danger/5 p-4"><div className="text-[11px] font-bold uppercase tracking-wider text-danger">{L('Kahor', 'Before')}</div><div className="mt-1 text-sm">{s.before[lang]}</div></div>
                            <div className="rounded-2xl border border-success/20 bg-success/5 p-4"><div className="text-[11px] font-bold uppercase tracking-wider text-success">{L('Kadib', 'After')}</div><div className="mt-1 text-sm">{s.after[lang]}</div></div>
                          </div>
                          <blockquote className="relative mt-5 rounded-2xl bg-surface-3 p-5 pl-12 text-fg-2"><Quote className="absolute left-4 top-5 size-5 text-accent" />{s.quote[lang]}<footer className="mt-2 text-xs font-bold text-fg">— {s.person}, {s.role[lang]}</footer></blockquote>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.article>
              )
            })}
          </AnimatePresence>
        </motion.div>
      </Wrap>
      <Wrap>
        <SectionTitle kicker={L('Codadka macaamiisha', 'In their words')} title={L('Waxay leeyihiin…', 'What they say…')} right={<div className="flex gap-3"><Cta to="/register"><Sparkles className="size-4" />{L('Ku biir iyaga', 'Join them')}</Cta><Cta ghost to="/demo"><CalendarClock className="size-4" />Demo</Cta></div>} />
        <Marquee speed={50}>
          {TESTIMONIALS.map((t) => (
            <div key={t.name} className="x-panel mx-2 w-[380px] p-6">
              <p className="text-sm leading-relaxed text-fg-2">“{t.quote[lang]}”</p>
              <div className="mt-4 flex items-center gap-3"><Avatar name={t.name} hue={t.hue} size={36} /><div><div className="text-sm font-bold">{t.name}</div><div className="text-xs text-muted">{t.role[lang]}</div></div></div>
            </div>
          ))}
        </Marquee>
      </Wrap>
    </>
  )
}
