import * as React from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Search, Plus, PlugZap, Send } from 'lucide-react'
import { toast } from 'sonner'
import { useL } from '@website/i18n'
import { useUI } from '@website/store/ui'
import { cn } from '@website/lib/utils'
import { INTEGRATIONS, INTEGRATION_CATS, type IntegrationCat } from '@website/data/more'
import { PageHero, Wrap } from '@website/components/web/kit'
import logo from '@website/assets/sombill-logo.jpeg'

function Orbit() {
  const inner = INTEGRATIONS.filter((i) => i.cat === 'payments').slice(0, 6)
  const outer = INTEGRATIONS.filter((i) => i.cat !== 'payments').slice(0, 9)
  const ring = (items: typeof INTEGRATIONS, r: number, spin: string, counter: string) => (
    <div className={cn('absolute inset-0', spin)}>
      {items.map((it, i) => {
        const a = (i / items.length) * Math.PI * 2
        return (
          <div key={it.key} className="absolute left-1/2 top-1/2" style={{ transform: `translate(${Math.cos(a) * r - 24}px, ${Math.sin(a) * r - 24}px)` }}>
            <div className={cn('grid size-12 place-items-center rounded-2xl border border-line bg-surface-2 shadow-[0_2px_0_var(--slab-edge-2),0_10px_20px_-10px_rgba(0,0,0,.6)]', counter)} title={it.name}>
              <it.icon className="size-5" style={{ color: it.color }} />
            </div>
          </div>
        )
      })}
    </div>
  )
  return (
    <div className="relative mx-auto aspect-square w-[460px] max-w-full max-sm:scale-[.7]">
      <div className="x-orbit-ring" style={{ width: '56%', height: '56%' }} />
      <div className="x-orbit-ring" style={{ width: '92%', height: '92%' }} />
      <div className="absolute inset-0 rounded-full" style={{ background: 'radial-gradient(circle, rgba(233,67,18,.25), transparent 55%)' }} />
      {ring(inner, 128, 'x-orbit-spin', 'x-orbit-counter')}
      {ring(outer, 210, 'x-orbit-spin-r', 'x-orbit-counter-r')}
      <div className="absolute left-1/2 top-1/2 -ml-12 -mt-12 grid size-24 place-items-center rounded-[28px] bg-brand-gradient shadow-[0_2px_0_#8f0005,0_4px_0_#7f0005,0_6px_0_#6f0004,0_30px_60px_-10px_rgba(188,0,7,.9)]">
        <img src={logo} alt="SomBill" className="size-16 rounded-2xl object-cover" />
      </div>
    </div>
  )
}

export default function IntegrationsPage() {
  const L = useL()
  const lang = useUI((s) => s.lang)
  const [cat, setCat] = React.useState<IntegrationCat | 'all'>('all')
  const [q, setQ] = React.useState('')
  const [req, setReq] = React.useState('')
  const list = INTEGRATIONS.filter((i) => (cat === 'all' || i.cat === cat) && (i.name + ' ' + i.desc.en + ' ' + i.desc.so).toLowerCase().includes(q.toLowerCase()))
  const badge = (s: string) => s === 'live' ? <span className="rounded-full bg-success/15 px-2 py-0.5 text-[10px] font-bold uppercase text-success">Live</span> : s === 'beta' ? <span className="rounded-full bg-warning/15 px-2 py-0.5 text-[10px] font-bold uppercase text-warning">Beta</span> : <span className="rounded-full bg-surface-3 px-2 py-0.5 text-[10px] font-bold uppercase text-muted">{L('Dhawaan', 'Soon')}</span>

  return (
    <>
      <PageHero
        index="07"
        crumbs={[{ label: L('Isku-xidhka', 'Integrations') }]}
        kicker={L(`${INTEGRATIONS.length} isku-xidh`, `${INTEGRATIONS.length} integrations`)}
        title={<>{L('Ku xidh', 'Plug into')}<br /><span className="x-grad-text">{L('wax kasta oo aad isticmaasho.', 'everything you use.')}</span></>}
        sub={L('Mobile Money, bangiyo, WhatsApp, printers iyo scanners — SomBill wuxuu la hadlaa qalabka iyo adeegyada Soomaaliya ka shaqeeya.', 'Mobile Money, banks, WhatsApp, printers and scanners — SomBill talks to the tools and services that run Somali commerce.')}
        aside={<Orbit />}
      />
      <Wrap className="!pt-0">
        <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-2">
            {INTEGRATION_CATS.map((c) => (
              <button key={c.key} onClick={() => setCat(c.key)} className={cn('relative h-10 cursor-pointer rounded-xl px-4 text-sm font-bold', cat === c.key ? 'text-white' : 'border border-line bg-surface-3 text-muted hover:text-fg')}>
                {cat === c.key && <motion.span layoutId="int-cat" className="absolute inset-0 rounded-xl bg-brand-gradient shadow-[0_2px_0_#7f0005]" />}
                <span className="relative">{c.label[lang]}</span>
              </button>
            ))}
          </div>
          <label className="relative block md:w-72"><Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder={L('Raadi isku-xidh…', 'Search integrations…')} className="x-input !pl-10" /></label>
        </div>
        <motion.div layout className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {list.map((it) => (
              <motion.div layout key={it.key} initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.94 }} className="x-panel x-panel-hover group p-5">
                <div className="flex items-start justify-between">
                  <div className="grid size-12 place-items-center rounded-2xl" style={{ background: `${it.color}22`, color: it.color, boxShadow: `inset 0 0 0 1px ${it.color}44` }}><it.icon className="size-6" /></div>
                  {badge(it.status)}
                </div>
                <div className="mt-4 font-display text-lg font-bold">{it.name}</div>
                <p className="mt-1 text-sm text-muted">{it.desc[lang]}</p>
                <div className="mt-4 flex items-center justify-between border-t border-line pt-3 text-xs">
                  <span className="text-muted">{INTEGRATION_CATS.find((c) => c.key === it.cat)!.label[lang]}</span>
                  <button onClick={() => { window.open(`https://wa.me/252638486667?text=${encodeURIComponent(`Asc SomBill Team, waxaan rabaa inaan isku xidho ${it.name} iyo SomBill ERP.`)}`, '_blank', 'noopener,noreferrer'); toast.success(L(`${it.name}: taageerada isku-xidhka waa la furay`, `${it.name}: integration setup opened`)) }} className="inline-flex cursor-pointer items-center gap-1 font-bold text-accent opacity-80 group-hover:opacity-100"><PlugZap className="size-3.5" />{L('Ku xidh', 'Connect')}</button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
        {list.length === 0 && <div className="py-16 text-center text-muted">{L('Wax lama helin.', 'No matches.')}</div>}

        <div className="x-panel beam mt-10 grid items-center gap-6 p-7 md:grid-cols-[1fr_1.2fr]">
          <div className="flex items-center gap-4"><span className="x-ico"><Plus /></span><div><div className="font-display text-xl font-bold">{L('Ma u baahan tahay isku-xidh kale?', 'Need another integration?')}</div><div className="text-sm text-muted">{L('Noo sheeg — badanaa 2 toddobaad gudahood ayaan dhisnaa.', 'Tell us — we usually ship within two weeks.')}</div></div></div>
          <form onSubmit={(e) => { e.preventDefault(); if (req.trim().length < 2) return toast.error(L('Qor magaca adeegga', 'Type the service name')); toast.success(L(`Codsigaaga "${req}" waa la helay!`, `Request for "${req}" received!`)); setReq('') }} className="flex gap-2">
            <input value={req} onChange={(e) => setReq(e.target.value)} placeholder={L('tusaale: Dahabshiil, Amtel…', 'e.g. Dahabshiil, Amtel…')} className="x-input" />
            <button className="btn-3d inline-flex h-[46px] flex-none cursor-pointer items-center gap-2 rounded-2xl px-5 text-sm font-bold"><Send className="size-4" />{L('Codso', 'Request')}</button>
          </form>
        </div>
      </Wrap>
    </>
  )
}
