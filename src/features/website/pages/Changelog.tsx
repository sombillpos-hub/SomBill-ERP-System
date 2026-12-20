import * as React from 'react'
import { motion } from 'framer-motion'
import { Bell, Bug, Rocket, Wrench } from 'lucide-react'
import { toast } from 'sonner'
import { useL } from '@website/i18n'
import { useUI } from '@website/store/ui'
import { cn } from '@website/lib/utils'
import { CHANGELOG } from '@website/data/more'
import { PageHero, Wrap } from '@website/components/web/kit'

const TAGS = { new: { icon: Rocket, so: 'Cusub', en: 'New', c: '#FC8321' }, improved: { icon: Wrench, so: 'La hagaajiyay', en: 'Improved', c: '#5B9BFF' }, fixed: { icon: Bug, so: 'Cillad la xalliyay', en: 'Fixed', c: '#22D39A' } } as const

export default function ChangelogPage() {
  const L = useL()
  const lang = useUI((s) => s.lang)
  const [tag, setTag] = React.useState<'all' | keyof typeof TAGS>('all')
  const [email, setEmail] = React.useState('')
  const list = CHANGELOG.filter((c) => tag === 'all' || c.tag === tag)
  return (
    <>
      <PageHero
        index="10"
        crumbs={[{ label: L('Waxa Cusub', 'Changelog') }]}
        kicker={`v${CHANGELOG[0]!.v} · ${CHANGELOG[0]!.date}`}
        title={<>{L('Toddobaad kasta,', 'Every week,')}<br /><span className="x-grad-text">{L('SomBill wuu fiicnaadaa.', 'SomBill gets better.')}</span></>}
        sub={L('Cusbooneysiin kasta si toos ah ayay kuu gaadhaa — wax lacag ah ama rakibid kuma baahna.', 'Every update reaches you automatically — no extra cost, nothing to install.')}
        aside={
          <form onSubmit={(e) => { e.preventDefault(); if (!/\S+@\S+\.\S+/.test(email)) return toast.error(L('Geli email sax ah', 'Enter a valid email')); toast.success(L('Waxaad heli doontaa war kasta oo cusub', 'You\'ll get every release note')); setEmail('') }} className="x-panel beam p-6">
            <div className="flex items-center gap-3"><span className="x-ico"><Bell /></span><div className="font-display text-xl font-bold">{L('La soco waxa cusub', 'Follow releases')}</div></div>
            <div className="mt-4 flex gap-2"><input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@business.so" className="x-input" /><button className="btn-3d h-[46px] flex-none cursor-pointer rounded-2xl px-5 text-sm font-bold">{L('Raac', 'Follow')}</button></div>
          </form>
        }
      />
      <Wrap className="!pt-0">
        <div className="mb-8 flex flex-wrap gap-2">
          {(['all', 'new', 'improved', 'fixed'] as const).map((k) => (
            <button key={k} onClick={() => setTag(k)} className={cn('relative h-10 cursor-pointer rounded-xl px-4 text-sm font-bold', tag === k ? 'text-white' : 'border border-line bg-surface-3 text-muted hover:text-fg')}>
              {tag === k && <motion.span layoutId="cl-tag" className="absolute inset-0 rounded-xl bg-brand-gradient shadow-[0_2px_0_#7f0005]" />}
              <span className="relative">{k === 'all' ? L('Dhammaan', 'All') : lang === 'so' ? TAGS[k].so : TAGS[k].en}</span>
            </button>
          ))}
        </div>
        <div className="x-timeline space-y-6">
          {list.map((c, i) => {
            const T = TAGS[c.tag]
            return (
              <motion.div key={c.v} initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ delay: i * 0.03 }} className="relative pl-14">
                <span className="absolute left-0 top-3 grid size-10 place-items-center rounded-xl text-white" style={{ background: T.c, boxShadow: `0 2px 0 rgba(0,0,0,.35), 0 0 24px ${T.c}66` }}><T.icon className="size-5" /></span>
                <div className="x-panel x-panel-hover grid gap-4 p-6 md:grid-cols-[180px_1fr]">
                  <div>
                    <div className="x-mono text-3xl font-bold x-grad-text">v{c.v}</div>
                    <div className="x-mono mt-1 text-xs text-muted">{c.date}</div>
                    <span className="mt-3 inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold" style={{ background: `${T.c}22`, color: T.c }}>{lang === 'so' ? T.so : T.en}</span>
                  </div>
                  <div>
                    <h3 className="font-display text-2xl font-bold">{c.title[lang]}</h3>
                    <ul className="mt-3 grid gap-2 sm:grid-cols-3">{c.items.map((x) => <li key={x.en} className="rounded-xl border border-line bg-surface-3 px-3 py-2.5 text-sm">{x[lang]}</li>)}</ul>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>
      </Wrap>
    </>
  )
}
