import * as React from 'react'
import { Link, useParams } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, ChevronDown, Clock, MessageCircle, Search, ThumbsDown, ThumbsUp, Phone, Mail } from 'lucide-react'
import { toast } from 'sonner'
import { useL } from '@website/i18n'
import { useUI } from '@website/store/ui'
import { cn } from '@website/lib/utils'
import { FAQS, CONTACT } from '@website/data/site'
import { ARTICLES, HELP_CATS } from '@website/data/more'
import { Reveal } from '@website/components/web/motion'
import { PageHero, Wrap, SectionTitle } from '@website/components/web/kit'
import NotFoundPage from './NotFound'

export default function HelpPage() {
  const L = useL()
  const lang = useUI((s) => s.lang)
  const [q, setQ] = React.useState('')
  const [cat, setCat] = React.useState<string | null>(null)
  const [faq, setFaq] = React.useState<number | null>(0)
  const s = q.trim().toLowerCase()
  const arts = ARTICLES.filter((a) => (!cat || a.cat === cat) && (!s || (a.title.so + a.title.en + a.body.map((b) => b.en + b.so).join(' ')).toLowerCase().includes(s)))
  const faqs = FAQS.map((f, i) => ({ ...f, i })).filter((f) => !s || (f.q.so + f.q.en + f.a.so + f.a.en).toLowerCase().includes(s))

  React.useEffect(() => { if (window.location.hash === '#faq') setTimeout(() => document.getElementById('faq')?.scrollIntoView({ behavior: 'smooth' }), 400) }, [])

  return (
    <>
      <PageHero
        index="09"
        crumbs={[{ label: L('Xarunta Caawinta', 'Help Center') }]}
        kicker={L('Caawin 7/7 · Af-Soomaali & English', 'Help 7/7 · Somali & English')}
        title={<>{L('Sideen', 'How can we')} <span className="x-grad-text">{L('kuu caawinnaa?', 'help you?')}</span></>}
        sub={
          <span className="block">
            <label className="relative mt-2 block max-w-xl">
              <Search className="absolute left-5 top-1/2 size-5 -translate-y-1/2 text-accent" />
              <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder={L('Tusaale: celin, EVC, shift, Zakat…', 'e.g. returns, EVC, shift, Zakat…')} className="x-input !h-16 !rounded-2xl !pl-14 !text-base" />
            </label>
            <span className="mt-3 flex flex-wrap gap-2 text-sm">
              {['EVC', L('celin', 'returns'), 'shift', 'Zakat', 'OTP'].map((t) => <button key={t} onClick={() => setQ(t)} className="x-chip cursor-pointer hover:text-fg">{t}</button>)}
            </span>
          </span>
        }
      />
      <Wrap className="!pt-0">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          {HELP_CATS.map((c) => (
            <button key={c.key} onClick={() => setCat(cat === c.key ? null : c.key)} className={cn('x-panel x-panel-hover cursor-pointer p-5 text-left', cat === c.key && 'beam')}>
              <span className={cat === c.key ? 'x-ico' : 'x-ico-soft'}><c.icon /></span>
              <div className="mt-4 font-bold">{c.title[lang]}</div>
              <div className="mt-0.5 text-xs text-muted">{c.desc[lang]}</div>
              <div className="x-mono mt-3 text-[11px] text-accent">{ARTICLES.filter((a) => a.cat === c.key).length} {L('maqaal', 'articles')}</div>
            </button>
          ))}
        </div>
      </Wrap>
      <Wrap className="!pt-2">
        <SectionTitle kicker={cat ? HELP_CATS.find((c) => c.key === cat)!.title[lang] : L('Maqaallada', 'Articles')} title={L(`${arts.length} hage`, `${arts.length} guides`)} />
        <motion.div layout className="grid gap-3 md:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {arts.map((a) => (
              <motion.div layout key={a.slug} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <Link to={`/help/${a.slug}`} className="x-panel x-panel-hover group flex items-center gap-4 p-5">
                  <span className="x-ico-soft">{React.createElement(HELP_CATS.find((c) => c.key === a.cat)!.icon)}</span>
                  <span className="min-w-0 flex-1"><span className="block font-semibold">{a.title[lang]}</span><span className="mt-0.5 flex items-center gap-1 text-xs text-muted"><Clock className="size-3" />{a.mins} {L('daqiiqo', 'min read')}</span></span>
                  <ArrowRight className="size-4 text-muted transition group-hover:translate-x-1 group-hover:text-accent" />
                </Link>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
        {arts.length === 0 && <div className="x-panel p-10 text-center text-muted">{L('Maqaal lama helin — isku day eray kale ama nala soo xidhiidh.', 'No articles found — try another word or contact us.')}</div>}
      </Wrap>
      <Wrap id="faq">
        <SectionTitle kicker="FAQ" title={L('Su\'aalaha badanaa la is weydiiyo', 'Frequently asked questions')} />
        <div className="space-y-3">
          {faqs.map((f) => (
            <div key={f.i} className={cn('x-panel overflow-hidden', faq === f.i && 'beam')}>
              <button onClick={() => setFaq(faq === f.i ? null : f.i)} className="flex w-full cursor-pointer items-center justify-between gap-4 p-5 text-left font-semibold">
                {f.q[lang]}<ChevronDown className={cn('size-5 flex-none text-muted transition', faq === f.i && 'rotate-180 text-accent')} />
              </button>
              <AnimatePresence initial={false}>
                {faq === f.i && <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden"><p className="px-5 pb-5 text-sm leading-relaxed text-fg-2">{f.a[lang]}</p></motion.div>}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </Wrap>
      <Wrap>
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { i: MessageCircle, t: 'WhatsApp', d: L('Jawaab 5 daqiiqo gudahood', 'Reply within 5 minutes'), h: CONTACT.whatsappHref, c: '#25D366' },
            { i: Phone, t: CONTACT.phone, d: CONTACT.hours[lang], h: CONTACT.phoneHref, c: '#FC8321' },
            { i: Mail, t: CONTACT.email, d: L('Jawaab 4 saacadood gudahood', 'Reply within 4 hours'), h: `mailto:${CONTACT.email}`, c: '#E94312' },
          ].map((x) => (
            <a key={x.t} href={x.h} target={x.h.startsWith('http') ? '_blank' : undefined} rel="noreferrer" className="x-panel x-panel-hover flex items-center gap-4 p-5">
              <span className="grid size-12 place-items-center rounded-2xl" style={{ background: `${x.c}22`, color: x.c }}><x.i className="size-6" /></span>
              <span><span className="block font-bold">{x.t}</span><span className="text-xs text-muted">{x.d}</span></span>
            </a>
          ))}
        </div>
      </Wrap>
    </>
  )
}

export function HelpArticlePage() {
  const { slug } = useParams()
  const L = useL()
  const lang = useUI((s) => s.lang)
  const [voted, setVoted] = React.useState<null | boolean>(null)
  const a = ARTICLES.find((x) => x.slug === slug)
  if (!a) return <NotFoundPage />
  const cat = HELP_CATS.find((c) => c.key === a.cat)!
  const related = ARTICLES.filter((x) => x.cat === a.cat && x.slug !== a.slug).concat(ARTICLES.filter((x) => x.cat !== a.cat)).slice(0, 3)
  return (
    <>
      <PageHero index="09.1" crumbs={[{ to: '/help', label: L('Caawin', 'Help') }, { label: cat.title[lang] }]} kicker={<><Clock className="size-3.5" />{a.mins} {L('daqiiqo', 'min read')}</>} title={<span className="!text-[clamp(2.2rem,5vw,4rem)] block">{a.title[lang]}</span>} />
      <Wrap className="!pt-0">
        <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
          <Reveal className="x-panel p-7 md:p-10">
            <ol className="space-y-6">
              {a.body.map((b, i) => (
                <li key={i} className="flex gap-5">
                  <span className="x-ico x-mono !size-11 text-base font-bold">{i + 1}</span>
                  <p className="pt-2 text-lg leading-relaxed text-fg-2">{b[lang]}</p>
                </li>
              ))}
            </ol>
            <div className="mt-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface-3 p-4">
              <span className="text-sm font-semibold">{voted === null ? L('Maqaalkani ma ku caawiyay?', 'Was this article helpful?') : L('Mahadsanid jawaabtaada! 🙏', 'Thanks for your feedback! 🙏')}</span>
              {voted === null && (
                <span className="flex gap-2">
                  <button onClick={() => { setVoted(true); toast.success(L('Mahadsanid!', 'Thank you!')) }} className="x-btn-ghost !h-10 cursor-pointer"><ThumbsUp className="size-4" />{L('Haa', 'Yes')}</button>
                  <button onClick={() => { setVoted(false); toast(L('Waan hagaajin doonnaa — mahadsanid.', 'We\'ll improve it — thank you.')) }} className="x-btn-ghost !h-10 cursor-pointer"><ThumbsDown className="size-4" />{L('Maya', 'No')}</button>
                </span>
              )}
            </div>
            <Link to="/help" className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-accent"><ArrowLeft className="size-4" />{L('Ku noqo caawinta', 'Back to help')}</Link>
          </Reveal>
          <aside className="space-y-3 lg:sticky lg:top-28 lg:self-start">
            <div className="x-foot-h">{L('La xidhiidha', 'Related')}</div>
            {related.map((r) => <Link key={r.slug} to={`/help/${r.slug}`} className="x-panel x-panel-hover block p-4 text-sm font-semibold">{r.title[lang]}</Link>)}
            <a href={CONTACT.whatsappHref} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-2xl border border-[#25D366]/30 bg-[#25D366]/10 p-4 text-sm font-bold text-[#25D366]"><MessageCircle className="size-5" />{L('Weli caawin ma u baahan tahay?', 'Still need help?')}</a>
          </aside>
        </div>
      </Wrap>
    </>
  )
}
