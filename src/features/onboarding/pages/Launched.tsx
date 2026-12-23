import { Link } from 'react-router'
import { motion } from 'framer-motion'
import { ArrowUpRight, Check, Download, PartyPopper, Share2, Sparkles, Settings2 } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { toast } from 'sonner'
import { useL } from '@onboarding/i18n'
import { useUI } from '@onboarding/store/ui'
import { allVariants, useSetup } from '@onboarding/store/setup'
import { ROLES } from '@onboarding/data/setup'
import { fmtNum } from '@onboarding/lib/utils'
import { Topbar, World } from '@onboarding/components/layout/SetupShell'
import { Blueprint } from '@onboarding/components/setup/Blueprint'
import { Tilt3D, AnimatedNumber } from '@onboarding/components/three'

export default function LaunchedPage() {
  const L = useL()
  const lang = useUI((s) => s.lang)
  const s = useSetup()
  const skus = allVariants(s.catalog.products).length
  const stats = [
    [s.branches.length, L('Goobood', 'Locations')], [s.team.length, L('Shaqaale', 'Team members')], [skus, 'SKU'], [s.payments.methods.filter((m) => m.enabled).length, L('Habab lacag-bixin', 'Payment methods')],
  ] as const
  const next = [
    [L('Samee iibkaaga koowaad ee dhabta ah', 'Ring up your first real sale'), true],
    [L('Xiriiri daabacaha rasiidka & iskaanerka', 'Connect receipt printer & scanner'), s.done.receipts],
    [L('Ku dar alaab-qeybiyeyaasha (suppliers)', 'Add your suppliers'), false],
    [L('Deji heerka dib-u-dalbashada (reorder points)', 'Set reorder points'), false],
    [L('Soo deji app-ka mobile-ka ee Milkiilaha', 'Install the owner mobile app'), false],
  ] as const
  return (
    <div className="relative min-h-screen">
      <World />
      <div className="relative z-10">
        <Topbar />
        {Array.from({ length: 46 }).map((_, i) => (
          <motion.span key={i} className="pointer-events-none fixed left-1/2 top-24 z-50 size-2.5 rounded-sm" style={{ background: ['#BC0007', '#E94312', '#FC8321', '#22D39A', '#FFB547', '#5B9BFF'][i % 6] }}
            initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }} animate={{ x: (Math.sin(i * 7.3) * 0.5) * 1400, y: 300 + Math.cos(i * 3.1) * 300, opacity: 0, rotate: 720 }} transition={{ duration: 2.6, delay: i * 0.012, ease: 'easeOut' }} />
        ))}
        <section className="relative mx-auto max-w-[1360px] px-5 pb-16 pt-10 md:px-8">
          <div className="spot-hero" />
          <div className="grid items-center gap-10 lg:grid-cols-[1fr_1fr]">
            <div>
              <motion.div initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 160 }} className="cube c-success grid size-20 !rounded-3xl"><PartyPopper className="size-9" /></motion.div>
              <h1 className="hero-title-split mt-6 font-display font-black"><span className="extrude">{L('Hambalyo!', 'Congratulations!')}</span><br /><span className="extrude-brand">{s.company.tradeName} {L('waa LIVE', 'is LIVE')} 🎉</span></h1>
              <p className="mt-4 max-w-xl text-fg-2">{L('Shaqaalahaagu waxay heleen casuumaadahooda. POS-ku waa furan yahay, xisaabaadkuna waa diyaar. Ku soo dhawoow qoyska SomBill.', 'Your team has their invites. The POS is open and your books are ready. Welcome to the SomBill family.')}</p>
              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {stats.map(([v, l], i) => (
                  <motion.div key={l} initial={{ opacity: 0, y: 20, rotateX: -30 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ delay: 0.3 + i * 0.08 }} className="slab p-3.5" style={{ transformPerspective: 700 }}>
                    <div className="mono text-2xl font-black"><AnimatedNumber value={v} /></div><div className="text-[11px] text-muted">{l}</div>
                  </motion.div>
                ))}
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <a href="#" onClick={(e) => { e.preventDefault(); toast.success(L('Waxaa la furayaa Manager Dashboard…', 'Opening Manager Dashboard…')) }} className="btn-3d inline-flex h-13 items-center gap-2 rounded-2xl px-6 py-3.5 font-bold"><Sparkles className="size-5" />{L('Gal dashboard-ka Maamulaha', 'Open Manager dashboard')}<ArrowUpRight className="size-5" /></a>
                <button onClick={() => toast.success(L('Link-ga waa la koobiyeeyay', 'Link copied'))} className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-line-strong bg-surface-3 px-5 font-bold"><Share2 className="size-4" />{L('La wadaag', 'Share')}</button>
              </div>
            </div>
            <Tilt3D max={8}><div className="slab beam !rounded-[34px] p-4"><Blueprint /></div></Tilt3D>
          </div>

          <h2 className="mb-4 mt-14 font-display text-2xl font-bold">{L('Halka qof walba ka bilaabayo', 'Where everyone starts')}</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {ROLES.map((r, i) => {
              const people = s.team.filter((t) => t.role === r.key)
              return (
                <motion.a key={r.key} href="#" onClick={(e) => { e.preventDefault(); toast(`${r.route}/dashboard`) }} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.06 }} whileHover={{ y: -6, rotateX: 6 }} style={{ transformPerspective: 700 }} className="slab group block p-4">
                  <div className="flex items-center justify-between"><span className="text-3xl">{r.emoji}</span><ArrowUpRight className="size-5 text-muted transition group-hover:text-accent" /></div>
                  <div className="mt-3 font-display font-bold">{r.label[lang]}</div>
                  <div className="mono text-[11px] text-accent">{r.route}/dashboard</div>
                  <div className="mt-2 truncate text-[11px] text-muted">{people.length ? people.map((p) => p.name.split(' ')[0]).join(', ') : L('Weli qof ma jiro', 'No one yet')}</div>
                </motion.a>
              )
            })}
          </div>

          <div className="mt-8 grid gap-5 lg:grid-cols-[1.3fr_1fr]">
            <div className="slab p-5">
              <h3 className="mb-3 font-display text-lg font-bold">{L('7-da maalmood ee soo socda', 'Your first 7 days')}</h3>
              <div className="space-y-2">
                {next.map(([t, ok], i) => (
                  <div key={i} className="flex items-center gap-3 rounded-xl border border-line bg-surface-3/60 px-3 py-2.5 text-sm font-semibold">
                    <span className={ok ? 'grid size-6 place-items-center rounded-lg bg-success/15 text-success' : 'grid size-6 place-items-center rounded-lg border border-line text-muted mono text-xs'}>{ok ? <Check className="size-4" /> : i + 1}</span>{t}
                  </div>
                ))}
              </div>
            </div>
            <div className="slab flex items-center gap-5 p-5">
              <div className="rounded-2xl bg-white p-3 shadow-[0_3px_0_#d6c1b8]"><QRCodeSVG value="https://sombill.so/app" size={120} fgColor="#7a0005" /></div>
              <div>
                <h3 className="font-display text-lg font-bold">{L('App-ka Milkiilaha', 'Owner mobile app')}</h3>
                <p className="mt-1 text-xs text-muted">{L('La soco iibka maanta, ansixinta iyo digniinaha meel kasta.', 'Track today’s sales, approvals and alerts anywhere.')}</p>
                <div className="mt-3 flex gap-2"><span className="inline-flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1.5 text-[11px] font-bold"><Download className="size-3.5" />Android</span><span className="inline-flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1.5 text-[11px] font-bold"><Download className="size-3.5" />iPhone</span></div>
              </div>
            </div>
          </div>
          <div className="mt-6 text-center"><Link to="/onboarding/setup/company" className="inline-flex items-center gap-2 text-sm font-bold text-muted hover:text-fg"><Settings2 className="size-4" />{L('Dib u eeg dejinta', 'Review setup')} · {fmtNum(skus)} SKU</Link></div>
        </section>
      </div>
    </div>
  )
}
