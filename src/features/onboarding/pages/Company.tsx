import * as React from 'react'
import { motion } from 'framer-motion'
import { Building2, CalendarRange, CheckCircle2, Globe, Hash, ImageIcon, Languages, Mail, MapPin, Phone, RefreshCw, Store, Trash2, FileBadge } from 'lucide-react'
import { useL } from '@onboarding/i18n'
import { useUI } from '@onboarding/store/ui'
import { useSetup } from '@onboarding/store/setup'
import { BUSINESS_TYPES, CITIES, MONTHS, TIMEZONES } from '@onboarding/data/setup'
import { cn } from '@onboarding/lib/utils'
import { Field, Input, Select } from '@onboarding/components/ui/primitives'
import { Dropzone, DropIcon, Hint, Panel, Seg, StepFooter, StepHeader } from '@onboarding/components/setup/bits'
import logoDefault from '@onboarding/assets/sombill-logo.jpeg'

function BizCard() {
  const L = useL()
  const c = useSetup((s) => s.company)
  const [flip, setFlip] = React.useState(false)
  return (
    <div className="cursor-pointer select-none" style={{ perspective: 1200 }} onClick={() => setFlip(!flip)}>
      <motion.div animate={{ rotateY: flip ? 180 : 0 }} transition={{ type: 'spring', stiffness: 90, damping: 14 }} className="relative aspect-[1.7/1] w-full" style={{ transformStyle: 'preserve-3d' }}>
        <div className="absolute inset-0 overflow-hidden rounded-3xl p-5 text-white shadow-[0_2px_0_#7a0005,0_4px_0_#5a0003,0_30px_50px_-20px_rgba(188,0,7,.8)]" style={{ backfaceVisibility: 'hidden', background: 'radial-gradient(120% 120% at 0% 0%, #F36A19, #BC0007 55%, #3d0002)' }}>
          <svg className="absolute -right-10 -top-6 h-48 w-64 opacity-30" viewBox="0 0 200 120"><path d="M0 100 C 60 20, 140 140, 200 20" stroke="#fff" strokeWidth="10" fill="none" /></svg>
          <div className="flex items-center gap-3">
            <img src={c.logo ?? logoDefault} alt="" className="size-14 rounded-2xl bg-white object-cover shadow-[0_3px_0_rgba(0,0,0,.25)]" />
            <div className="min-w-0"><div className="truncate font-display text-xl font-black leading-tight">{c.tradeName || L('Magaca ganacsiga', 'Business name')}</div><div className="text-[11px] opacity-80">{c.legalName}</div></div>
          </div>
          <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between text-[11px]">
            <div><div className="opacity-70">{c.city}</div><div className="mono font-bold">{c.phone}</div></div>
            <div className="mono rounded-lg bg-black/25 px-2 py-1 text-[10px]">{c.slug}.sombill.so</div>
          </div>
        </div>
        <div className="absolute inset-0 rounded-3xl border border-line-strong bg-surface-2 p-5" style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}>
          <div className="text-[10px] font-bold uppercase tracking-[.2em] text-accent">{L('Xogta sharciga', 'Legal details')}</div>
          <div className="mt-3 space-y-1.5 text-xs">
            {[[L('Diiwaanka', 'Reg. no'), c.regNo], ['TIN', c.tin], [L('Cinwaanka', 'Address'), c.address], ['Email', c.email], ['Web', c.website]].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-3"><span className="text-muted">{k}</span><span className="mono truncate text-right font-semibold">{v || '—'}</span></div>
            ))}
          </div>
        </div>
      </motion.div>
      <p className="mt-2 text-center text-[11px] text-muted">{L('Riix si aad u rogto kaadhka ↻', 'Click to flip the card ↻')}</p>
    </div>
  )
}

export default function CompanyPage() {
  const L = useL()
  const lang = useUI((s) => s.lang)
  const c = useSetup((s) => s.company)
  const patch = useSetup((s) => s.patch)
  const set = (v: Partial<typeof c>) => patch('company', v)
  const [checking, setChecking] = React.useState(false)
  React.useEffect(() => { setChecking(true); const t = setTimeout(() => setChecking(false), 600); return () => clearTimeout(t) }, [c.slug])

  const onLogo = (f: File) => {
    const r = new FileReader()
    r.onload = () => set({ logo: String(r.result) })
    r.readAsDataURL(f)
  }

  return (
    <>
      <StepHeader step="company" />
      <div className="grid gap-5 xl:grid-cols-[340px_1fr]">
        <div className="space-y-5">
          <Panel title={L('Astaanta (Logo)', 'Logo')} sub={L('Waxay ka muuqan doontaa rasiidka & invoice-ka', 'Shown on receipts & invoices')} icon={<ImageIcon />}>
            {c.logo ? (
              <div className="flex items-center gap-4">
                <motion.img initial={{ rotateY: 90 }} animate={{ rotateY: 0 }} src={c.logo} alt="" className="size-24 rounded-2xl border border-line object-cover shadow-[0_3px_0_var(--slab-edge),0_14px_30px_-10px_rgba(0,0,0,.6)]" />
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-success"><CheckCircle2 className="size-4" />{L('La soo geliyay', 'Uploaded')}</div>
                  <button onClick={() => set({ logo: null })} className="flex cursor-pointer items-center gap-1.5 text-xs font-bold text-danger"><Trash2 className="size-3.5" />{L('Ka saar', 'Remove')}</button>
                </div>
              </div>
            ) : (
              <Dropzone accept="image/*" onFile={onLogo}>
                <DropIcon />
                <div className="text-sm font-bold">{L('Halkan ku tuur logo-ga', 'Drop your logo here')}</div>
                <div className="text-xs text-muted">PNG, JPG, SVG · max 2MB · 512×512</div>
              </Dropzone>
            )}
          </Panel>
          <BizCard />
        </div>

        <div className="space-y-5">
          <Panel title={L('Aqoonsiga ganacsiga', 'Business identity')} icon={<Building2 />}>
            <div className="grid gap-4 md:grid-cols-2">
              <Field label={L('Magaca ganacsiga (la arko)', 'Trade name (public)')}><Input icon={<Store />} value={c.tradeName} onChange={(e) => set({ tradeName: e.target.value, slug: e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 24) })} /></Field>
              <Field label={L('Magaca sharciga', 'Legal name')}><Input icon={<FileBadge />} value={c.legalName} onChange={(e) => set({ legalName: e.target.value })} /></Field>
              <Field label={L('Nooca ganacsiga', 'Business type')}>
                <Select value={c.type} onChange={(e) => set({ type: e.target.value })}>{BUSINESS_TYPES.map((b) => <option key={b.key} value={b.key}>{b.emoji} {b.label[lang]}</option>)}</Select>
              </Field>
              <Field label={L('Cinwaanka SomBill', 'SomBill address')}>
                <div className="flex h-10 items-center rounded-xl border border-line bg-surface-3 pl-3 text-sm">
                  <input value={c.slug} onChange={(e) => set({ slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') })} className="mono min-w-0 flex-1 bg-transparent outline-none" />
                  <span className="mono pr-2 text-muted">.sombill.so</span>
                  <span className={cn('mr-1.5 grid size-7 place-items-center rounded-lg', checking ? 'text-muted' : 'bg-success/15 text-success')}>{checking ? <RefreshCw className="size-3.5 animate-spin" /> : <CheckCircle2 className="size-4" />}</span>
                </div>
              </Field>
              <Field label={L('Lambarka diiwaangelinta', 'Business registration no.')} hint={L('Wasaaradda Ganacsiga (MOCI)', 'Ministry of Commerce (MOCI)')}><Input icon={<Hash />} value={c.regNo} onChange={(e) => set({ regNo: e.target.value })} /></Field>
              <Field label="TIN" hint={L('Lambarka canshuur-bixiyaha', 'Taxpayer identification no.')}><Input icon={<Hash />} value={c.tin} onChange={(e) => set({ tin: e.target.value })} /></Field>
            </div>
          </Panel>

          <Panel title={L('Xiriirka & goobta', 'Contact & location')} icon={<MapPin />} tone="c-info">
            <div className="grid gap-4 md:grid-cols-2">
              <Field label={L('Taleefan / WhatsApp', 'Phone / WhatsApp')}><Input icon={<Phone />} value={c.phone} onChange={(e) => set({ phone: e.target.value })} /></Field>
              <Field label="Email"><Input icon={<Mail />} value={c.email} onChange={(e) => set({ email: e.target.value })} /></Field>
              <Field label={L('Magaalada', 'City')}>
                <Select value={c.city} onChange={(e) => set({ city: e.target.value })}>{CITIES.map((x) => <option key={x}>{x}</option>)}</Select>
              </Field>
              <Field label="Website"><Input icon={<Globe />} value={c.website} onChange={(e) => set({ website: e.target.value })} /></Field>
              <div className="md:col-span-2"><Field label={L('Cinwaanka buuxa', 'Street address')}><Input icon={<MapPin />} value={c.address} onChange={(e) => set({ address: e.target.value })} /></Field></div>
            </div>
          </Panel>

          <Panel title={L('Habeynta guud', 'Regional settings')} icon={<CalendarRange />} tone="c-violet">
            <div className="grid gap-4 md:grid-cols-3">
              <Field label={L('Bilowga sannad-maaliyadeedka', 'Fiscal year starts')}>
                <Select value={c.fiscalStart} onChange={(e) => set({ fiscalStart: Number(e.target.value) })}>{MONTHS.map((m, i) => <option key={i} value={i}>{m[lang]}</option>)}</Select>
              </Field>
              <Field label={L('Waqtiga (timezone)', 'Time zone')}>
                <Select value={c.timezone} onChange={(e) => set({ timezone: e.target.value })}>{TIMEZONES.map((t) => <option key={t}>{t}</option>)}</Select>
              </Field>
              <div>
                <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted"><Languages className="size-3.5" />{L('Luuqadda shaqaalaha', 'Staff default language')}</div>
                <Seg value={c.language} onChange={(v) => set({ language: v })} items={[{ v: 'so', l: '🇸🇴 SO' }, { v: 'en', l: '🇬🇧 EN' }]} />
              </div>
            </div>
            <div className="mt-4"><Hint>{L('Talo: Ganacsiyo badan oo Soomaaliyeed waxay sannad-maaliyadeedka ku bilaabaan Janaayo. Haddii aad Sakada ku xisaabiso Ramadaan, ka dooro qaybta Canshuurta.', 'Tip: most Somali businesses start the fiscal year in January. If you compute Zakat at Ramadan, set it in the Tax step.')}</Hint></div>
          </Panel>
        </div>
      </div>
      <StepFooter step="company" validate={() => (c.tradeName.trim().length < 2 ? L('Fadlan geli magaca ganacsiga', 'Please enter the business name') : !c.phone.trim() ? L('Fadlan geli taleefanka', 'Please enter a phone number') : null)} summary={<>POST <span className="mono">/api/setup/company</span> · {c.tradeName}</>} />
    </>
  )
}
