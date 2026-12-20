import * as React from 'react'
import { useSearchParams } from 'react-router'
import { motion, AnimatePresence } from 'framer-motion'
import { SlidersHorizontal, X, Search, Ruler, LayoutGrid, Rows3, PackageX } from 'lucide-react'
import { useL } from '@store/i18n'
import { useUI } from '@store/store/ui'
import { cn } from '@store/lib/utils'
import { useCatalog } from '@store/lib/api'
import { BRANCHES, BRANDS, CATS, PRODUCTS, variantStock, type Cat, type Loc, type Product } from '@store/data/store'
import { SideSheet, Dialog } from '@store/components/ui/overlays'
import { ProductCard, Price, Empty, ColorDots } from '@store/components/store/bits'
import { ProductFigure } from '@store/components/store/ProductFigure'
import { Link } from 'react-router'

const ALL_COLOURS = Array.from(new Map(PRODUCTS.flatMap((p) => p.colors).map((c) => [c.hex, c])).values())
const SHOE = ['36', '37', '38', '39', '40', '41', '42', '43', '44', '45']
const CLOTH = ['S', 'M', 'L', 'XL', 'XXL']

type F = { cats: Cat[]; brands: string[]; sizes: string[]; colours: string[]; max: number; loc: Loc | 'all'; tag: string; q: string }

function Filters({ f, set }: { f: F; set: (p: Partial<F>) => void }) {
  const L = useL()
  const lang = useUI((s) => s.lang)
  const tog = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v])
  const H = ({ children }: { children: React.ReactNode }) => <div className="mb-3 mt-6 text-[11px] font-extrabold uppercase tracking-[.16em] text-muted first:mt-0">{children}</div>
  return (
    <div>
      <H>{L('Qaybaha', 'Category')}</H>
      <div className="space-y-1">
        {CATS.map((c) => {
          const on = f.cats.includes(c.key)
          return (
            <button key={c.key} onClick={() => set({ cats: tog(f.cats, c.key) })} className={cn('flex w-full cursor-pointer items-center gap-3 rounded-xl px-2 py-1.5 text-left text-sm transition', on ? 'bg-surface-3 font-bold text-fg' : 'text-fg-2 hover:bg-surface-3')}>
              <span className={cn('grid size-5 place-items-center rounded-md border text-[10px]', on ? 'border-transparent bg-brand-gradient text-white' : 'border-line-strong')}>{on && '✓'}</span>
              <span className="flex-1">{c.name[lang]}</span><span className="mono text-[11px] text-muted">{PRODUCTS.filter((p) => p.cat === c.key).length}</span>
            </button>
          )
        })}
      </div>
      <H>{L('Cabbirka kabaha', 'Shoe size')}</H>
      <div className="grid grid-cols-5 gap-1.5">{SHOE.map((s) => <button key={s} onClick={() => set({ sizes: tog(f.sizes, s) })} className={cn('key-3d !h-9 !min-w-0 cursor-pointer !text-xs', f.sizes.includes(s) && 'on')}>{s}</button>)}</div>
      <H>{L('Cabbirka dharka', 'Clothing size')}</H>
      <div className="grid grid-cols-5 gap-1.5">{CLOTH.map((s) => <button key={s} onClick={() => set({ sizes: tog(f.sizes, s) })} className={cn('key-3d !h-9 !min-w-0 cursor-pointer !text-xs', f.sizes.includes(s) && 'on')}>{s}</button>)}</div>
      <H>{L('Midab', 'Colour')}</H>
      <div className="flex flex-wrap gap-2">{ALL_COLOURS.map((c) => <button key={c.hex} title={lang === 'so' ? c.so : c.name} onClick={() => set({ colours: tog(f.colours, c.hex) })} className={cn('size-8 cursor-pointer rounded-full border-2 transition', f.colours.includes(c.hex) ? 'scale-110 border-accent ring-2 ring-accent/30' : 'border-line-strong')} style={{ background: `radial-gradient(circle at 35% 30%, #ffffff66, transparent 50%), ${c.hex}` }} />)}</div>
      <H>{L('Qiimaha ugu badan', 'Max price')}: <span className="mono text-fg">${f.max}</span></H>
      <input type="range" min={20} max={150} step={5} value={f.max} onChange={(e) => set({ max: +e.target.value })} className="range-3d w-full" />
      <H>{L('Stock-ga laanta', 'In stock at')}</H>
      <div className="space-y-1">
        {[{ id: 'all', name: L('Meel kasta', 'Anywhere') }, ...BRANCHES.map((b) => ({ id: b.id, name: b.name }))].map((b) => (
          <button key={b.id} onClick={() => set({ loc: b.id as Loc | 'all' })} className={cn('flex w-full cursor-pointer items-center gap-3 rounded-xl px-2 py-1.5 text-left text-sm', f.loc === b.id ? 'bg-surface-3 font-bold' : 'text-fg-2 hover:bg-surface-3')}>
            <span className={cn('size-4 rounded-full border-2', f.loc === b.id ? 'border-accent bg-accent shadow-[inset_0_0_0_3px_var(--surface-3)]' : 'border-line-strong')} />{b.name}
          </button>
        ))}
      </div>
      <H>{L('Summad', 'Brand')}</H>
      <div className="flex flex-wrap gap-1.5">{BRANDS.map((b) => <button key={b} onClick={() => set({ brands: tog(f.brands, b) })} className={cn('h-8 cursor-pointer rounded-lg border px-2.5 text-xs font-bold transition', f.brands.includes(b) ? 'border-transparent bg-brand-gradient text-white' : 'border-line bg-surface-3 text-fg-2')}>{b}</button>)}</div>
    </div>
  )
}

export function SizeGuide({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const L = useL()
  const rows = [['36', '3.5', '230'], ['37', '4', '235'], ['38', '5', '240'], ['39', '6', '245'], ['40', '6.5', '250'], ['41', '7.5', '260'], ['42', '8', '265'], ['43', '9', '275'], ['44', '10', '280'], ['45', '11', '290']]
  return (
    <Dialog open={open} onOpenChange={onOpenChange} icon={<Ruler className="size-5" />} title={L('Hagaha cabbirka', 'Size guide')} description={L('Cag-dhererka sentimitir ku qiyaas, kadibna halkan ka eeg.', 'Measure your foot length in cm, then match it here.')} className="max-w-xl">
      <div className="grid gap-5 sm:grid-cols-[1fr_1.2fr]">
        <div className="slab-flat grid place-items-center p-4">
          <svg viewBox="0 0 120 200" className="h-56">
            <path d="M60 10 C90 10 100 50 98 90 C96 130 92 170 70 190 C55 198 40 190 34 170 C26 140 22 100 24 70 C26 30 36 10 60 10Z" fill="var(--surface-2)" stroke="var(--t-3)" strokeWidth="2" />
            <line x1="110" y1="10" x2="110" y2="192" stroke="var(--t-3)" strokeWidth="2" markerEnd="url(#ar)" markerStart="url(#ar)" />
            <defs><marker id="ar" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10z" fill="var(--t-3)" /></marker></defs>
            <text x="104" y="105" fontSize="10" fill="var(--fg)" textAnchor="end" transform="rotate(-90 104 105)" fontWeight="700">cm</text>
          </svg>
        </div>
        <table className="w-full text-sm">
          <thead><tr className="text-[11px] uppercase tracking-wider text-muted"><th className="py-2 text-left">EU</th><th className="text-left">UK</th><th className="text-right">{L('Cag (mm)', 'Foot (mm)')}</th></tr></thead>
          <tbody className="mono">{rows.map((r) => <tr key={r[0]} className="border-t border-line"><td className="py-1.5 font-black">{r[0]}</td><td>{r[1]}</td><td className="text-right">{r[2]}</td></tr>)}</tbody>
        </table>
      </div>
      <p className="mt-4 text-xs text-muted">{L('Dhar: S 46–48 · M 50 · L 52 · XL 54 · XXL 56 (EU). Kala shakisan? Beddel cabbir waa bilaash 7 maalmood.', 'Clothing: S 46–48 · M 50 · L 52 · XL 54 · XXL 56 (EU). Unsure? Size exchanges are free for 7 days.')}</p>
    </Dialog>
  )
}

function ListRow({ p }: { p: Product }) {
  const lang = useUI((s) => s.lang)
  const [ci, setCi] = React.useState(0)
  return (
    <motion.div layout initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="slab flex items-center gap-4 !rounded-2xl p-3">
      <Link to={`/store/p/${p.slug}`} className="grid size-28 shrink-0 place-items-center rounded-xl bg-surface-3"><ProductFigure kind={p.kind} color={p.colors[ci]!.hex} className="w-[90%]" /></Link>
      <div className="min-w-0 flex-1">
        <div className="text-[10px] font-bold uppercase tracking-wider text-muted">{p.brand}</div>
        <Link to={`/store/p/${p.slug}`} className="font-display text-lg font-bold">{p.name}</Link>
        <p className="line-clamp-1 text-sm text-muted">{p.desc[lang]}</p>
        <div className="mt-2 flex items-center gap-3"><ColorDots p={p} value={ci} onChange={setCi} /><span className="mono text-[11px] text-muted">{p.sizes.join(' · ')}</span></div>
      </div>
      <Price usd={p.price} was={p.was} size="lg" />
    </motion.div>
  )
}

export default function ShopPage() {
  const L = useL()
  const lang = useUI((s) => s.lang)
  const [sp, setSp] = useSearchParams()
  const { data, isLoading } = useCatalog()
  const [f, setF] = React.useState<F>({ cats: [], brands: [], sizes: [], colours: [], max: 150, loc: 'all', tag: '', q: '' })
  const [sort, setSort] = React.useState<'pop' | 'new' | 'low' | 'high' | 'rating'>('pop')
  const [view, setView] = React.useState<'grid' | 'list'>('grid')
  const [sheet, setSheet] = React.useState(false)
  const set = (p: Partial<F>) => setF((x) => ({ ...x, ...p }))
  React.useEffect(() => {
    const cat = sp.get('cat') as Cat | null
    setF((x) => ({ ...x, cats: cat ? [cat] : [], tag: sp.get('tag') ?? '', q: sp.get('q') ?? '' }))
  }, [sp])

  const list = React.useMemo(() => {
    let l = (data ?? []).filter((p) =>
      (!f.cats.length || f.cats.includes(p.cat)) && (!f.brands.length || f.brands.includes(p.brand)) && p.price <= f.max &&
      (!f.tag || p.tags.includes(f.tag as 'new')) && (!f.q || `${p.name} ${p.brand}`.toLowerCase().includes(f.q.toLowerCase())) &&
      (!f.colours.length || p.colors.some((c) => f.colours.includes(c.hex))) &&
      (!f.sizes.length || p.sizes.some((s) => f.sizes.includes(s) && p.colors.some((_, ci) => variantStock(p, ci, s, f.loc) > 0))) &&
      (f.loc === 'all' || p.sizes.some((s) => p.colors.some((_, ci) => variantStock(p, ci, s, f.loc) > 0))))
    l = [...l].sort((a, b) => sort === 'low' ? a.price - b.price : sort === 'high' ? b.price - a.price : sort === 'rating' ? b.rating - a.rating : sort === 'new' ? Number(b.tags.includes('new')) - Number(a.tags.includes('new')) : b.sold - a.sold)
    return l
  }, [data, f, sort])

  const chips: { k: string; label: string; clear: () => void }[] = [
    ...f.cats.map((c) => ({ k: `c${c}`, label: CATS.find((x) => x.key === c)!.name[lang], clear: () => { set({ cats: f.cats.filter((x) => x !== c) }); sp.delete('cat'); setSp(sp) } })),
    ...f.sizes.map((s) => ({ k: `s${s}`, label: `${L('Cabbir', 'Size')} ${s}`, clear: () => set({ sizes: f.sizes.filter((x) => x !== s) }) })),
    ...f.colours.map((c) => ({ k: c, label: ALL_COLOURS.find((x) => x.hex === c)![lang === 'so' ? 'so' : 'name'], clear: () => set({ colours: f.colours.filter((x) => x !== c) }) })),
    ...f.brands.map((b) => ({ k: b, label: b, clear: () => set({ brands: f.brands.filter((x) => x !== b) }) })),
    ...(f.tag ? [{ k: 'tag', label: f.tag === 'sale' ? L('Dalacsiin', 'Sale') : L('Cusub', 'New'), clear: () => { sp.delete('tag'); setSp(sp) } }] : []),
    ...(f.loc !== 'all' ? [{ k: 'loc', label: BRANCHES.find((b) => b.id === f.loc)!.name, clear: () => set({ loc: 'all' }) }] : []),
    ...(f.max < 150 ? [{ k: 'max', label: `≤ $${f.max}`, clear: () => set({ max: 150 }) }] : []),
  ]
  const title = f.tag === 'sale' ? L('Dalacsiin', 'Sale') : f.tag === 'new' ? L('Waxyaabo cusub', 'New in') : f.cats.length === 1 ? CATS.find((c) => c.key === f.cats[0])!.name[lang] : L('Dhammaan alaabta', 'All products')

  return (
    <section className="relative mx-auto max-w-[1400px] px-5 pb-16 pt-8 md:px-8">
      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div>
          <div className="text-[11px] font-extrabold uppercase tracking-[.2em] text-accent">hodan-fashion.sombill.so / shop</div>
          <h1 className="mt-2 font-display text-4xl font-black leading-none md:text-6xl"><span className="extrude">{title}</span></h1>
          <p className="mt-2 text-sm text-muted"><span className="mono font-bold text-fg">{list.length}</span> {L('alaab · stock-ga waa mid toos ah', 'products · live stock')}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-full sm:w-64"><Search className="absolute left-3 top-3 size-4 text-muted" /><input value={f.q} onChange={(e) => set({ q: e.target.value })} placeholder={L('Ka raadi dukaanka…', 'Search this store…')} className="h-10 w-full rounded-xl border border-line bg-surface-3 pl-9 pr-3 text-sm outline-none focus:border-accent/60" /></div>
          <select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} className="h-10 cursor-pointer rounded-xl border border-line bg-surface-3 px-3 text-sm font-semibold outline-none">
            <option value="pop">{L('Ugu iibsi badan', 'Best selling')}</option><option value="new">{L('Ugu cusub', 'Newest')}</option><option value="low">{L('Qiimo: hoos → sare', 'Price: low → high')}</option><option value="high">{L('Qiimo: sare → hoos', 'Price: high → low')}</option><option value="rating">{L('Qiimeyn', 'Top rated')}</option>
          </select>
          <div className="hidden rounded-xl border border-line bg-surface-3 p-0.5 md:flex">{([['grid', LayoutGrid], ['list', Rows3]] as const).map(([k, I]) => <button key={k} onClick={() => setView(k)} className={cn('grid size-9 cursor-pointer place-items-center rounded-[10px]', view === k ? 'bg-brand-gradient text-white' : 'text-muted')}><I className="size-4" /></button>)}</div>
          <button onClick={() => setSheet(true)} className="flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-line bg-surface-3 px-3 text-sm font-bold lg:hidden"><SlidersHorizontal className="size-4" />{L('Shaandheeye', 'Filters')}{chips.length > 0 && <span className="mono rounded-md bg-accent px-1.5 text-[10px] text-white">{chips.length}</span>}</button>
          <button onClick={() => { sp.set('guide', '1'); setSp(sp) }} className="flex h-10 cursor-pointer items-center gap-2 rounded-xl px-3 text-sm font-bold text-accent hover:bg-surface-3"><Ruler className="size-4" />{L('Cabbirka', 'Size guide')}</button>
        </div>
      </div>
      {/* category pills */}
      <div className="no-scrollbar -mx-5 mt-6 flex gap-2 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:px-0">
        {[{ key: '', name: { so: 'Dhammaan', en: 'All' } }, ...CATS].map((c) => {
          const on = c.key ? f.cats.length === 1 && f.cats[0] === c.key : !f.cats.length
          return (
            <button key={c.key || 'all'} onClick={() => { if (c.key) sp.set('cat', c.key); else sp.delete('cat'); setSp(sp) }} className={cn('relative z-0 h-9 shrink-0 cursor-pointer rounded-xl px-4 text-sm font-bold transition-colors', on ? 'text-white' : 'border border-line bg-surface-3 text-muted hover:text-fg')}>
              {on && <motion.span layoutId="cat-pill" className="absolute inset-0 -z-10 rounded-xl bg-brand-gradient shadow-[0_2px_0_var(--t-deep)]" />}
              {c.name[lang]}
            </button>
          )
        })}
      </div>
      <AnimatePresence>{chips.length > 0 && (
        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="mt-4 flex flex-wrap items-center gap-2">
          {chips.map((c) => <button key={c.k} onClick={c.clear} className="flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-accent/40 bg-accent/10 pl-3 pr-2 text-xs font-bold text-fg">{c.label}<X className="size-3.5" /></button>)}
          <button onClick={() => { setF({ cats: [], brands: [], sizes: [], colours: [], max: 150, loc: 'all', tag: '', q: '' }); setSp({}) }} className="cursor-pointer text-xs font-bold text-muted underline">{L('Nadiifi', 'Clear all')}</button>
        </motion.div>
      )}</AnimatePresence>

      <div className="mt-8 grid gap-8 lg:grid-cols-[260px_1fr]">
        <aside className="hidden lg:block"><div className="slab !sticky top-28 max-h-[calc(100vh-8rem)] overflow-y-auto !rounded-[24px] p-5" data-lenis-prevent><Filters f={f} set={set} /></div></aside>
        <div>
          {isLoading ? (
            <div className="grid grid-cols-2 gap-3 md:gap-5 xl:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="slab h-80 animate-pulse !rounded-[24px]" />)}</div>
          ) : !list.length ? (
            <Empty icon={<PackageX />} title={L('Wax alaab ah lama helin', 'No products match')} sub={L('Isku day shaandheeye kale ama laan kale.', 'Try other filters or another branch.')} />
          ) : view === 'grid' ? (
            <div className="grid grid-cols-2 gap-3 md:gap-5 xl:grid-cols-3">{list.map((p, i) => <ProductCard key={p.id} p={p} index={i} />)}</div>
          ) : (
            <div className="space-y-3">{list.map((p) => <ListRow key={p.id} p={p} />)}</div>
          )}
          <p className="mono mt-10 text-center text-[11px] text-muted">GET /api/store/hodan-fashion/catalog</p>
        </div>
      </div>
      <SideSheet open={sheet} onOpenChange={setSheet} title={L('Shaandheeye', 'Filters')} subtitle={`${list.length} ${L('natiijo', 'results')}`} width={400}
        footer={<button onClick={() => setSheet(false)} className="btn-3d h-12 w-full cursor-pointer rounded-2xl font-bold">{L(`Eeg ${list.length} alaab`, `Show ${list.length} products`)}</button>}>
        <Filters f={f} set={set} />
      </SideSheet>
      <SizeGuide open={sp.get('guide') === '1'} onOpenChange={(v) => { if (!v) { sp.delete('guide'); setSp(sp) } }} />
    </section>
  )
}
