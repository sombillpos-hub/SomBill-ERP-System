import { Link, useNavigate } from 'react-router'
import { motion } from 'framer-motion'
import { ArrowRight, Check, Clock, FileSpreadsheet, Headphones, ImageIcon, Phone, Smartphone, Sparkles, Wand2, Play } from 'lucide-react'
import { toast } from 'sonner'
import { useL } from '@onboarding/i18n'
import { useUI } from '@onboarding/store/ui'
import { useSetup } from '@onboarding/store/setup'
import { BUSINESS_TYPES, STEPS } from '@onboarding/data/setup'
import { useReadiness } from '@onboarding/lib/progress'
import { cn } from '@onboarding/lib/utils'
import { Topbar, World } from '@onboarding/components/layout/SetupShell'
import { Blueprint } from '@onboarding/components/setup/Blueprint'
import { Tilt3D } from '@onboarding/components/three'

export default function WelcomePage() {
  const L = useL()
  const lang = useUI((s) => s.lang)
  const nav = useNavigate()
  const s = useSetup()
  const { pct, minsLeft, done } = useReadiness()
  const first = s.company.owner.split(' ')[0]
  const resumeAt = STEPS.find((st) => !done[st.key] && !s.skipped[st.key])?.key ?? 'golive'
  const started = pct > 0
  const bt = BUSINESS_TYPES.find((b) => b.key === s.company.type)

  const pickType = (k: string) => {
    const t = BUSINESS_TYPES.find((b) => b.key === k)!
    s.patch('company', { type: k })
    s.patch('catalog', { categories: t.cats })
    s.patch('tax', { coa: k === 'wholesale' ? 'wholesale' : k === 'fashion' || k === 'shoes' ? 'fashion' : 'retail' })
    toast.success(L(`Waxaan kuu diyaarinay qaybaha & COA-ga ${t.label.so}`, `Pre-filled categories & chart of accounts for ${t.label.en}`))
  }

  return (
    <div className="relative min-h-screen">
      <World />
      <div className="relative z-10">
        <Topbar />
        <section className="relative mx-auto max-w-[1360px] px-5 pb-10 pt-10 md:px-8 md:pt-14">
          <div className="spot-hero" />
          <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_.95fr]">
            <div>
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="eyebrow"><i>✦</i>{L('Shirkaddaada waa la abuuray · Tijaabo 14 maalmood', 'Company created · 14-day trial')}</motion.div>
              <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="hero-title-split mt-6 font-display font-black">
                <span className="extrude">{L(`Ku soo dhawoow, ${first}`, `Welcome, ${first}`)} 👋</span><br />
                <span className="extrude-brand">{L('Aan dhisno shirkaddaada.', "Let's build your company.")}</span>
              </motion.h1>
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }} className="mt-5 max-w-xl text-base text-fg-2 md:text-lg">
                {L('10 tallaabo oo fudud — laamaha, lacagaha, shaqaalaha, alaabta, stock-ga iyo EVC — kadibna dukaankaagu wuxuu diyaar u yahay iibka koowaad. Wax kasta goor dambe ayaad beddeli kartaa.', '10 simple steps — branches, currencies, team, catalog, stock and EVC — and your shop is ready for its first sale. Everything can be changed later.')}
              </motion.p>
              <div className="mt-6 flex flex-wrap items-center gap-3 text-xs font-bold">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-3 px-3 py-1.5"><Clock className="size-3.5 text-accent" />~{minsLeft} {L('daqiiqo', 'minutes')}</span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-3 px-3 py-1.5"><Check className="size-3.5 text-success" />{L('Si toos ah ayaa loo kaydiyaa', 'Auto-saves as you go')}</span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-3 px-3 py-1.5">🇸🇴 Af-Soomaali · English</span>
              </div>
              <div className="mt-8 flex flex-wrap gap-3">
                <motion.button whileHover={{ y: -2 }} onClick={() => nav(s.launched ? '/onboarding/launched' : `/onboarding/setup/${started ? resumeAt : 'company'}`)} className="btn-3d inline-flex h-14 cursor-pointer items-center gap-2.5 rounded-2xl px-7 text-base font-bold">
                  <Sparkles className="size-5" />{s.launched ? L('Shirkaddaadu waa LIVE 🎉', 'You are LIVE 🎉') : started ? L(`Ka sii wad (${pct}%)`, `Continue setup (${pct}%)`) : L('Bilow dejinta', 'Start setup')}<ArrowRight className="size-5" />
                </motion.button>
                <button onClick={() => toast.success(L('Kooxda SomBill ayaa kula soo xiriiri doonta 15 daqiiqo gudahood', 'The SomBill team will call you within 15 minutes'))} className="inline-flex h-14 cursor-pointer items-center gap-2 rounded-2xl border border-line-strong bg-surface-3 px-6 text-sm font-bold hover:border-accent/50"><Headphones className="size-5 text-accent" />{L('Ha la ii dejiyo (bilaash)', 'Set it up for me (free)')}</button>
              </div>
            </div>
            <Tilt3D max={8}>
              <div className="slab beam relative !rounded-[34px] p-4">
                <div className="flex items-center justify-between px-2 pt-1">
                  <div className="text-[10px] font-bold uppercase tracking-[.2em] text-accent">{L('Naqshadda shirkaddaada', 'Your company blueprint')}</div>
                  <div className="mono text-xs font-black">{pct}%</div>
                </div>
                <Blueprint />
                <div className="float-a absolute -left-4 top-16 rounded-2xl border border-line-strong bg-surface-2 px-3.5 py-2 text-xs font-bold shadow-xl">🏗️ {L('Tallaabo kasta = dabaq cusub', 'Every step = a new floor')}</div>
              </div>
            </Tilt3D>
          </div>
        </section>

        {/* business type presets */}
        <section className="mx-auto max-w-[1360px] px-5 md:px-8">
          <div className="slab p-5 md:p-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="flex items-center gap-3"><span className="cube size-10"><Wand2 className="size-[18px]" /></span><div><h3 className="font-display text-lg font-bold">{L('Dejin caqli leh — dooro nooca ganacsiga', 'Smart presets — pick your business type')}</h3><p className="text-xs text-muted">{L('Waxaan si toos ah u buuxinaynaa qaybaha, cabbirrada, iyo Chart of Accounts-ka.', 'We pre-fill categories, size runs and your chart of accounts.')}</p></div></div>
              {bt && <span className="text-xs text-muted">{L('Cabbirrada:', 'Size run:')} <b className="mono text-fg">{bt.sizes.join(' · ') || '—'}</b></span>}
            </div>
            <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-8">
              {BUSINESS_TYPES.map((b) => (
                <motion.button whileHover={{ y: -4, rotateX: 8 }} key={b.key} onClick={() => pickType(b.key)} style={{ transformPerspective: 600 }} className={cn('cursor-pointer rounded-2xl border p-3 text-center transition', s.company.type === b.key ? 'border-accent/60 bg-accent/12 shadow-[0_14px_30px_-14px_rgba(252,131,33,.9)]' : 'border-line bg-surface-3 hover:border-line-strong')}>
                  <div className="text-3xl drop-shadow-[0_6px_6px_rgba(0,0,0,.35)]">{b.emoji}</div>
                  <div className="mt-1.5 text-xs font-bold">{b.label[lang]}</div>
                </motion.button>
              ))}
            </div>
          </div>
        </section>

        {/* roadmap */}
        <section className="mx-auto max-w-[1360px] px-5 py-8 md:px-8">
          <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
            <div>
              <h2 className="mb-4 font-display text-2xl font-bold">{L('Khariidadda dejinta', 'Your setup roadmap')}</h2>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
                {STEPS.map((st, i) => {
                  const isDone = !!done[st.key]
                  return (
                    <motion.div key={st.key} initial={{ opacity: 0, y: 20, rotateX: -20 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ delay: 0.04 * i }} style={{ transformPerspective: 800 }}>
                      <Link to={`/setup/${st.key}`} className={cn('slab group block h-full p-4 transition hover:-translate-y-1', isDone && '!border-success/30')}>
                        <div className="flex items-start justify-between">
                          <span className={cn('cube size-10 [&_svg]:size-[18px]', isDone ? 'c-success' : st.tone)}>{isDone ? <Check strokeWidth={3} /> : <st.icon />}</span>
                          <span className="mono text-2xl font-black text-line-strong">{String(i + 1).padStart(2, '0')}</span>
                        </div>
                        <div className="mt-3 font-display text-[15px] font-bold leading-tight">{st.title[lang]}</div>
                        <div className="mt-1 line-clamp-2 text-[11.5px] text-muted">{st.desc[lang]}</div>
                        <div className="mt-2 flex items-center gap-2 text-[10px] font-bold text-muted"><Clock className="size-3" />{st.mins} {L('daq', 'min')}{!st.required && <span className="rounded bg-info/12 px-1.5 text-info">{L('ikhtiyaari', 'optional')}</span>}</div>
                      </Link>
                    </motion.div>
                  )
                })}
              </div>
            </div>
            <div>
              <h2 className="mb-4 font-display text-2xl font-bold">{L('Diyaarso kuwan', 'Have these ready')}</h2>
              <div className="slab space-y-2.5 p-4">
                {[
                  [ImageIcon, L('Astaanta (logo) — PNG/JPG', 'Your logo — PNG/JPG')],
                  [FileSpreadsheet, L('Liiska alaabta — Excel/CSV (ikhtiyaari)', 'Product list — Excel/CSV (optional)')],
                  [Phone, L('Lambarrada taleefanka shaqaalaha', 'Staff phone numbers')],
                  [Smartphone, L('Lambarka merchant-ka EVC / Zaad / eDahab', 'EVC / Zaad / eDahab merchant numbers')],
                ].map(([I, t], i) => {
                  const Icon = I as typeof ImageIcon
                  return <div key={i} className="flex items-center gap-3 rounded-xl bg-surface-3 p-3 text-sm font-semibold"><span className="grid size-8 place-items-center rounded-lg bg-accent/12 text-accent"><Icon className="size-4" /></span>{t as string}</div>
                })}
                <button onClick={() => toast(L('Muuqaalka tababarka wuu furmayaa…', 'Opening the walkthrough…'))} className="mt-2 flex w-full cursor-pointer items-center gap-3 rounded-xl border border-dashed border-accent/40 p-3 text-left text-sm font-bold text-accent hover:bg-accent/5"><Play className="size-4" />{L('Daawo muuqaal 6 daqiiqo ah', 'Watch a 6-minute walkthrough')}</button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
