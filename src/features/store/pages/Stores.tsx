import * as React from 'react'
import { Link } from 'react-router'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { Clock, MapPin, MessageCircle, Navigation, Phone, Store, Check, Package } from 'lucide-react'
import { useL } from '@store/i18n'
import { useUI } from '@store/store/ui'
import { useShop } from '@store/store/shop'
import { cn } from '@store/lib/utils'
import { BRANCHES, PRODUCTS, variantStock, type Loc } from '@store/data/store'
import { SomaliaMap } from '@store/components/store/visuals'

export default function StoresPage() {
  const L = useL()
  const lang = useUI((s) => s.lang)
  const { homeBranch, setHomeBranch } = useShop()
  const [active, setActive] = React.useState<string>(homeBranch)
  const stockAt = (b: Loc) => PRODUCTS.reduce((a, p) => a + p.sizes.reduce((x, s) => x + p.colors.reduce((y, _, ci) => y + variantStock(p, ci, s, b), 0), 0), 0)
  return (
    <section className="relative mx-auto max-w-[1400px] px-5 pb-20 pt-8 md:px-8">
      <div className="spot-hero" />
      <div className="text-[11px] font-extrabold uppercase tracking-[.2em] text-accent">{L('Laamahayaga', 'Our branches')}</div>
      <h1 className="mt-2 font-display text-4xl font-black md:text-6xl"><span className="extrude">{L('Booqo, ama ', 'Visit, or ')}</span><span className="extrude-brand">{L('ka qaado', 'click & collect')}</span></h1>
      <p className="mt-3 max-w-2xl text-fg-2">{L('Afar laamood oo Soomaaliya ah — stock-ga dukaanka online-ka iyo laamaha waa isku mid, waqti dhab ah.', 'Four branches across Somalia — the online store and the shops share the same live stock.')}</p>
      <div className="mt-10 grid items-start gap-8 lg:grid-cols-[1fr_1.1fr]">
        <div className="slab !sticky top-28 !rounded-[30px] p-6"><SomaliaMap active={active} onPick={setActive} className="mx-auto max-w-[520px]" /></div>
        <div className="space-y-4">
          {BRANCHES.map((b, i) => {
            const on = active === b.id
            const mine = homeBranch === b.id
            return (
              <motion.div key={b.id} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }} onMouseEnter={() => setActive(b.id)}
                className={cn('slab !rounded-[24px] p-5 transition', on && 'beam')}>
                <div className="flex items-start gap-4">
                  <div className="cube grid size-12 shrink-0 !rounded-2xl font-display text-lg font-black">{i + 1}</div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2"><h3 className="font-display text-2xl font-bold">{b.name}</h3>{mine && <span className="rounded-full bg-accent/15 px-2 py-0.5 text-[10px] font-bold text-accent">{L('Laantayda', 'My branch')}</span>}<span className="flex items-center gap-1 rounded-full bg-success/12 px-2 py-0.5 text-[10px] font-bold text-success"><span className="live-dot size-1.5 rounded-full bg-success text-success" />{L('Furan', 'Open')}</span></div>
                    <div className="mt-1 flex items-center gap-1.5 text-sm text-fg-2"><MapPin className="size-4 text-accent" />{b.area[lang]} · {b.city}</div>
                    <div className="mt-3 grid gap-2 text-xs sm:grid-cols-3">
                      <div className="slab-flat flex items-center gap-2 p-2.5"><Clock className="size-4 text-accent" /><span className="font-semibold">{b.hours[lang]}</span></div>
                      <div className="slab-flat flex items-center gap-2 p-2.5"><Package className="size-4 text-accent" /><span className="font-semibold"><span className="mono">{stockAt(b.id as Loc).toLocaleString()}</span> {L('xabbo stock', 'items in stock')}</span></div>
                      <div className="slab-flat flex items-center gap-2 p-2.5"><Store className="size-4 text-accent" /><span className="font-semibold">{L(`Diyaar ${b.pickup}`, `Ready in ${b.pickup}`)}</span></div>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <a href={`tel:${b.phone.replace(/\s/g, '')}`} className="flex h-10 items-center gap-2 rounded-xl border border-line bg-surface-3 px-3 text-sm font-bold"><Phone className="size-4" /><span className="mono">{b.phone}</span></a>
                      <a href={`https://wa.me/${b.phone.replace(/\D/g, '')}`} target="_blank" rel="noreferrer" className="wa-fab relative flex h-10 items-center gap-2 rounded-xl px-3 text-sm font-bold text-white"><MessageCircle className="size-4" />WhatsApp</a>
                      <a href={`https://www.google.com/maps/dir/?api=1&destination=${b.lat},${b.lng}`} target="_blank" rel="noreferrer" className="flex h-10 items-center gap-2 rounded-xl border border-line bg-surface-3 px-3 text-sm font-bold"><Navigation className="size-4" />{L('Jihada', 'Directions')}</a>
                      <button onClick={() => { setHomeBranch(b.id as Loc); toast.success(L(`${b.name} waa laantaada hadda`, `${b.name} is now your branch`)) }} className={cn('flex h-10 cursor-pointer items-center gap-2 rounded-xl px-3 text-sm font-bold', mine ? 'bg-success/12 text-success' : 'btn-3d')}>{mine ? <><Check className="size-4" />{L('Laantayda', 'My branch')}</> : L('Ka dhig laantayda', 'Set as my branch')}</button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )
          })}
          <Link to="/store/shop" className="block text-center text-sm font-bold text-accent">{L('Eeg alaabta laantaada yaalla →', 'See what\'s in stock at your branch →')}</Link>
        </div>
      </div>
    </section>
  )
}
