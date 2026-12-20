import * as React from 'react'
import { Link } from 'react-router'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Star, Store, ShoppingBag, Info } from 'lucide-react'
import { useL } from '@website/i18n'
import { cn } from '@website/lib/utils'
import { useCatalog } from '@website/lib/api'
import type { CatalogItem } from '@website/data/site'
import { Reveal } from '@website/components/web/motion'
import { Tilt3D } from '@website/components/three'

export function ProductArt({ p, big }: { p: CatalogItem; big?: boolean }) {
  return (
    <div className={cn('relative grid place-items-center overflow-hidden rounded-[20px]', big ? 'aspect-square' : 'aspect-[4/3]')}
      style={{ background: `radial-gradient(70% 70% at 50% 35%, hsl(${p.hue} 80% 55% / .35), transparent 70%), linear-gradient(160deg, hsl(${p.hue} 40% 18%), hsl(${p.hue} 30% 8%))` }}>
      <div className="absolute bottom-[14%] h-6 w-1/2 rounded-[50%] bg-black/50 blur-md" />
      <motion.span className={cn('relative drop-shadow-[0_20px_20px_rgba(0,0,0,.5)]', big ? 'text-[9rem]' : 'text-7xl')} animate={{ y: [0, -8, 0], rotate: [-2, 2, -2] }} transition={{ repeat: Infinity, duration: 5 }}>{p.emoji}</motion.span>
      {p.was && <span className="absolute left-3 top-3 rounded-full bg-brand-gradient px-2.5 py-1 text-[10px] font-extrabold text-white">−{Math.round((1 - p.price / p.was) * 100)}%</span>}
      {p.stock < 50 && <span className="absolute right-3 top-3 rounded-full bg-warning/90 px-2.5 py-1 text-[10px] font-extrabold text-black">{p.stock} left</span>}
    </div>
  )
}

export default function CollectionPage() {
  const L = useL()
  const { data, isLoading } = useCatalog()
  const [q, setQ] = React.useState('')
  const [cat, setCat] = React.useState('all')
  const cats = React.useMemo(() => ['all', ...Array.from(new Set((data ?? []).map((p) => p.cat)))], [data])
  const list = React.useMemo(() => (data ?? []).filter((p) => (cat === 'all' || p.cat === cat) && p.name.toLowerCase().includes(q.toLowerCase())), [data, cat, q])

  return (
    <section className="relative mx-auto max-w-[1320px] px-5 pb-24 pt-32 md:px-8 md:pt-40">
      <div className="spot-hero" />
      <Reveal className="slab-flat mb-8 flex items-center gap-3 !rounded-2xl border-info/30 bg-info/8 p-3 text-sm text-fg-2"><Info className="size-4 shrink-0 text-info" />{L('Tusaale: Bakhaarka online ee shirkad isticmaasha SomBill (Hodan Fashion). Shirkad kasta way daari kartaa — xogta waxay ka timaadaa stock-ga tooska ah.', 'Demo: a public storefront for a SomBill tenant (Hodan Fashion). Any company can switch it on — data comes straight from live stock.')}</Reveal>
      <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
        <div>
          <div className="eyebrow"><i><Store className="size-3" /></i>Hodan Fashion & Footwear · {L('Bakhaarka online', 'Online store')}</div>
          <h1 className="mt-5 font-display text-5xl font-black leading-[.95] md:text-7xl"><span className="extrude">{L('Ururinta ', 'The ')}</span><span className="extrude-brand">{L('cusub', 'collection')}</span></h1>
        </div>
        <div className="w-full md:w-80"><div className="relative"><Search className="absolute left-3 top-3 size-4 text-muted" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder={L('Raadi alaab…', 'Search products…')} className="h-11 w-full rounded-2xl border border-line bg-surface-3 pl-9 pr-3 text-sm outline-none focus:border-accent/60" /></div></div>
      </div>
      <div className="mt-8 flex flex-wrap gap-2">
        {cats.map((c) => (
          <button key={c} onClick={() => setCat(c)} className={cn('relative z-0 h-9 cursor-pointer rounded-xl px-4 text-sm font-bold transition-colors', cat === c ? 'text-white' : 'border border-line bg-surface-3 text-muted hover:text-fg')}>
            {cat === c && <motion.span layoutId="cat-pill" className="absolute inset-0 -z-10 rounded-xl bg-brand-gradient shadow-[0_2px_0_#7f0005]" />}
            {c === 'all' ? L('Dhammaan', 'All') : c}
          </button>
        ))}
      </div>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {isLoading && Array.from({ length: 8 }).map((_, i) => <div key={i} className="slab h-80 animate-pulse !rounded-[24px]" />)}
        <AnimatePresence mode="popLayout">
          {list.map((p, i) => (
            <motion.div layout key={p.id} initial={{ opacity: 0, y: 30, rotateX: -15 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ delay: i * 0.04 }} style={{ transformPerspective: 900 }}>
              <Tilt3D max={9}>
                <Link to={`/collection/${p.id}`} className="slab block !rounded-[24px] p-3">
                  <ProductArt p={p} />
                  <div className="p-2 pt-4">
                    <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-muted"><span>{p.cat}</span><span className="flex items-center gap-1 text-accent"><Star className="size-3 fill-current" />{p.rating}</span></div>
                    <div className="mt-1 font-display text-lg font-bold">{p.name}</div>
                    <div className="mt-3 flex items-end justify-between">
                      <div className="mono"><span className="text-xl font-black">${p.price}</span>{p.was && <span className="ml-2 text-xs text-muted line-through">${p.was}</span>}</div>
                      <span className="grid size-9 place-items-center rounded-xl bg-brand-gradient text-white shadow-[0_3px_0_#7f0005]"><ShoppingBag className="size-4" /></span>
                    </div>
                  </div>
                </Link>
              </Tilt3D>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      {!isLoading && !list.length && <div className="py-20 text-center text-muted">{L('Wax alaab ah lama helin', 'No products found')}</div>}
      <p className="mono mt-10 text-center text-[11px] text-muted">GET /api/public/catalog</p>
    </section>
  )
}
