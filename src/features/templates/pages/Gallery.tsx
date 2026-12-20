import { Link } from 'react-router'
import { motion } from 'framer-motion'
import { ArrowRight, FileDown, Languages, Printer, QrCode, Sparkles, Droplets } from 'lucide-react'
import { GROUPS, TEMPLATES, type Group } from '@templates/docs/registry'
import { Thumb } from '@templates/components/Thumb'
import { useL } from '@templates/store/ui'
import { cn } from '@templates/lib/utils'

export default function Gallery() {
  const L = useL()
  const feats = [
    { i: Languages, so: 'Soomaali · English · Labadaba', en: 'Somali · English · Bilingual' },
    { i: Droplets, so: 'Midab buuxa · Eco · Madow-cad', en: 'Full colour · Eco ink · B&W' },
    { i: QrCode, so: 'QR hubin + barcode/EAN-13', en: 'Verify QR + barcode/EAN-13' },
    { i: FileDown, so: 'PDF + Ctrl+P + API', en: 'PDF + Ctrl+P + API' },
  ]
  return (
    <div className="h-full overflow-y-auto">
      <div className="world"><div className="noise" /></div>
      <div className="relative mx-auto max-w-[1400px] px-4 py-8 md:px-8">
        <motion.section initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="slab beam overflow-hidden p-7 md:p-10">
          <div className="pointer-events-none absolute -right-20 -top-24 size-[380px] rounded-full bg-brand-gradient opacity-25 blur-3xl" />
          <div className="relative grid items-center gap-8 lg:grid-cols-[1.2fr_1fr]">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-line bg-surface-3 px-3 py-1 text-xs font-semibold text-fg-2"><Sparkles className="size-3.5 text-accent" /> {L('Hal naqshad · 12 dukumenti', 'One design language · 12 documents')}</div>
              <h1 className="mt-4 font-display text-4xl font-extrabold leading-[1.02] md:text-6xl">
                {L('Templates-ka', 'Printable')} <span className="text-gradient">{L('la daabaco', 'templates')}</span>
              </h1>
              <p className="mt-4 max-w-xl text-fg-2">{L('Rasiidka, qaansheegga, proforma, PO, GRN, u-wareejinta, summadaha, mushaharka, bayaanka iyo warbixinta — dhammaan isku astaan SomBill ah, diyaar u ah daabacaad iyo PDF.', 'Receipts, invoices, proformas, POs, GRNs, transfers, labels, payslips, statements and reports — one SomBill identity, ready for print and PDF.')}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/templates/t/invoice" className="btn-3d inline-flex h-12 items-center gap-2 rounded-2xl px-6 font-semibold">{L('Fur Studio-ga', 'Open the studio')} <ArrowRight className="size-4" /></Link>
                <Link to="/templates/t/receipt" className="inline-flex h-12 items-center gap-2 rounded-2xl border border-line bg-surface-3 px-5 font-semibold text-fg-2 hover:text-fg"><Printer className="size-4" /> {L('Rasiidka POS', 'POS receipt')}</Link>
              </div>
              <div className="mt-7 grid grid-cols-2 gap-2.5">
                {feats.map((f) => (
                  <div key={f.en} className="flex items-center gap-2.5 rounded-xl border border-line bg-surface-3/70 px-3 py-2 text-[13px] text-fg-2"><f.i className="size-4 text-accent" /> {L(f.so, f.en)}</div>
                ))}
              </div>
            </div>
            {/* fanned paper stack */}
            <div className="relative hidden h-[400px] lg:block" style={{ perspective: 1400 }}>
              {['statement', 'invoice', 'receipt'].map((id, i) => {
                const t = TEMPLATES.find((x) => x.id === id)!
                return (
                  <motion.div key={id} initial={{ opacity: 0, y: 40, rotateZ: 0 }} animate={{ opacity: 1, y: 0, rotateZ: [-10, -2, 7][i] }} transition={{ delay: .15 + i * .12, type: 'spring', damping: 18 }}
                    className="paper-shadow absolute" style={{ left: [10, 120, 300][i], top: [30, 0, 60][i], transform: 'rotateX(12deg)', zIndex: i }}>
                    <Thumb t={t} box={i === 2 ? 120 : 230} />
                  </motion.div>
                )
              })}
            </div>
          </div>
        </motion.section>

        {(Object.keys(GROUPS) as Group[]).map((g) => (
          <section key={g} className="mt-10">
            <div className="mb-4 flex items-center gap-3">
              <h2 className="font-display text-xl font-bold">{L(GROUPS[g].so, GROUPS[g].en)}</h2>
              <span className="h-px flex-1 bg-line" />
              <span className="text-xs text-muted mono">{TEMPLATES.filter((t) => t.group === g).length}</span>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4" style={{ perspective: 1200 }}>
              {TEMPLATES.filter((t) => t.group === g).map((t, i) => (
                <motion.div key={t.id} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * .05 }}>
                  <Link to={`/templates/t/${t.id}`} className="thumb-card slab group block overflow-hidden !rounded-2xl">
                    <div className="desk relative grid h-[300px] place-items-center overflow-hidden border-b border-line">
                      <div className="paper-shadow transition duration-500 group-hover:scale-[1.03]"><Thumb t={t} box={200} /></div>
                      <span className="absolute left-3 top-3 rounded-lg bg-black/60 px-2 py-0.5 text-[11px] font-semibold text-white mono backdrop-blur">{t.paper}</span>
                      {t.pages > 1 && <span className="absolute right-3 top-3 rounded-lg bg-brand-gradient px-2 py-0.5 text-[11px] font-semibold text-white">{t.pages} {L('bog', 'pages')}</span>}
                    </div>
                    <div className="p-4">
                      <div className="flex items-center gap-3">
                        <span className={cn('cube size-9 !rounded-xl', t.tone)}><t.icon className="size-4" /></span>
                        <div className="min-w-0">
                          <div className="truncate font-display font-bold">{L(t.title.so, t.title.en)}</div>
                          <div className="truncate text-xs text-muted">{L(t.title.en, t.title.so)}</div>
                        </div>
                        <ArrowRight className="ml-auto size-4 text-muted transition group-hover:translate-x-1 group-hover:text-accent" />
                      </div>
                      <p className="mt-3 line-clamp-2 text-[13px] text-fg-2">{L(t.desc.so, t.desc.en)}</p>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {t.from.map((f) => <span key={f} className="rounded-full border border-line bg-surface-3 px-2 py-0.5 text-[10px] font-semibold text-fg-2">{f}</span>)}
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </section>
        ))}
        <div className="h-10" />
      </div>
    </div>
  )
}
