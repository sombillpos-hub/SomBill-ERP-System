import * as React from 'react'
import { createPortal } from 'react-dom'
import { Link, useNavigate, useParams } from 'react-router'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { toast } from 'sonner'
import { ArrowLeft, Check, ChevronRight, Heart, MessageCircle, Ruler, ShieldCheck, ShoppingBag, Store, Truck, Zap, Rotate3d, Gift, Warehouse, Share2 } from 'lucide-react'
import { useL } from '@store/i18n'
import { useUI } from '@store/store/ui'
import { useShop } from '@store/store/shop'
import { cn } from '@store/lib/utils'
import { useProduct } from '@store/lib/api'
import { BRANCHES, CATS, PRODUCTS, REVIEWS, TENANT, ZONES, variantStock, type Loc } from '@store/data/store'
import { PillTabs, Avatar } from '@store/components/ui/primitives'
import { ProductFigure } from '@store/components/store/ProductFigure'
import { ColorDots, Price, ProductCard, QtyStepper, Stars, money, sos } from '@store/components/store/bits'
import { SizePicker, waOrderLink } from '@store/components/store/overlays'
import { SizeGuide } from './Shop'

/* Drag-to-spin product viewer */
function Viewer({ kind, hex }: { kind: Parameters<typeof ProductFigure>[0]['kind']; hex: string }) {
  const L = useL()
  const rot = useMotionValue(0)
  const sr = useSpring(rot, { stiffness: 120, damping: 18 })
  const rotateY = useTransform(sr, (v) => `${v}deg`)
  const scaleX = useTransform(sr, (v) => { const a = ((v % 360) + 360) % 360; return a > 90 && a < 270 ? -1 : 1 })
  const start = React.useRef<{ x: number; r: number } | null>(null)
  return (
    <div className="relative aspect-square select-none overflow-hidden rounded-[30px]" style={{ background: 'radial-gradient(60% 55% at 50% 35%, rgb(var(--t3-rgb) / .28), transparent 70%), linear-gradient(170deg, var(--surface-3), var(--bg-2))' }}
      onPointerDown={(e) => { start.current = { x: e.clientX, r: rot.get() }; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId) }}
      onPointerMove={(e) => { if (start.current) rot.set(start.current.r + (e.clientX - start.current.x) * 0.8) }}
      onPointerUp={() => { start.current = null }}>
      <div className="dotgrid absolute inset-0 opacity-40" />
      <div className="vault-spin absolute bottom-[8%] left-1/2 h-[15%] w-[74%] -translate-x-1/2 rounded-[50%] border-2 border-dashed border-accent/30" />
      <div className="absolute bottom-[10%] left-1/2 h-[13%] w-[64%] -translate-x-1/2 rounded-[50%]" style={{ background: 'linear-gradient(180deg, var(--surface-2), var(--surface-3))', boxShadow: '0 8px 0 var(--slab-edge), 0 14px 0 var(--slab-edge-2), 0 40px 50px -10px rgba(0,0,0,.6), inset 0 0 30px rgb(var(--t3-rgb) / .3)' }} />
      <motion.div className="absolute inset-x-[10%] top-[14%] cursor-grab active:cursor-grabbing" style={{ rotateY, transformPerspective: 900 }}>
        <motion.div style={{ scaleX }} animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 5, ease: 'easeInOut' }}>
          <motion.div key={hex} initial={{ opacity: 0, scale: 0.9, filter: 'blur(8px)' }} animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }} transition={{ duration: 0.5 }}>
            <ProductFigure kind={kind} color={hex} className="w-full drop-shadow-[0_40px_30px_rgba(0,0,0,.5)]" />
          </motion.div>
        </motion.div>
      </motion.div>
      <div className="absolute left-4 top-4 flex items-center gap-1.5 rounded-full bg-black/40 px-3 py-1.5 text-[11px] font-bold text-white backdrop-blur"><Rotate3d className="size-3.5" />{L('Jiid si aad u wareejiso 360°', 'Drag to spin 360°')}</div>
      <div className="absolute bottom-4 right-4 flex gap-1.5">
        {[0, 90, 180].map((a) => <button key={a} onClick={() => rot.set(a)} className="mono h-8 cursor-pointer rounded-lg bg-black/40 px-2.5 text-[11px] font-bold text-white backdrop-blur hover:bg-black/60">{a}°</button>)}
      </div>
    </div>
  )
}

function BranchStock({ p, ci, size }: { p: NonNullable<ReturnType<typeof useProduct>['data']>; ci: number; size: string | null }) {
  const L = useL()
  const lang = useUI((s) => s.lang)
  const rows = [...BRANCHES.map((b) => ({ id: b.id as Loc, name: b.name, sub: b.area[lang], pickup: b.pickup })), { id: 'wh' as Loc, name: L('Bakhaarka dhexe', 'Central warehouse'), sub: L('Online kaliya · 1 maalin', 'Online only · ships in 1 day'), pickup: '' }]
  const max = 10
  return (
    <div className="slab-flat p-4">
      <div className="mb-3 flex items-center justify-between"><div className="flex items-center gap-2 text-sm font-bold"><Store className="size-4 text-accent" />{L('Stock-ga laamaha', 'Stock by branch')}</div><span className="flex items-center gap-1.5 text-[10px] font-bold text-success"><span className="live-dot size-1.5 rounded-full bg-success text-success" />{L('Toos', 'Live')}</span></div>
      {!size ? <p className="text-xs text-muted">{L('Dooro cabbir si aad u aragto meesha uu yaal.', 'Pick a size to see where it is in stock.')}</p> : (
        <div className="space-y-2.5">
          {rows.map((r, i) => {
            const n = variantStock(p, ci, size, r.id)
            return (
              <div key={r.id} className="flex items-center gap-3">
                {r.id === 'wh' ? <Warehouse className="size-4 shrink-0 text-muted" /> : <span className="cube grid size-6 shrink-0 !rounded-md text-[10px] font-black">{i + 1}</span>}
                <div className="min-w-0 flex-1"><div className="truncate text-sm font-semibold">{r.name}</div><div className="truncate text-[10px] text-muted">{r.sub}</div></div>
                <div className="relative h-3 w-24 overflow-hidden rounded-full bg-surface-2 shadow-[inset_0_1px_3px_rgba(0,0,0,.3)]">
                  <motion.div initial={{ width: 0 }} animate={{ width: `${Math.min(100, (n / max) * 100)}%` }} className={cn('h-full rounded-full', n === 0 ? '' : n <= 2 ? 'bg-warning' : 'bg-brand-gradient')} />
                </div>
                <span className={cn('mono w-16 text-right text-xs font-black', n === 0 ? 'text-muted' : n <= 2 ? 'text-warning' : 'text-success')}>{n === 0 ? L('Ma jiro', 'Out') : `${n} ${L('xabbo', 'left')}`}</span>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default function ProductPage() {
  const { slug = '' } = useParams()
  const L = useL()
  const lang = useUI((s) => s.lang)
  const nav = useNavigate()
  const { data: p, isLoading, isError } = useProduct(slug)
  const { add, wishlist, toggleWish, pushRecent, setCartOpen, homeBranch } = useShop()
  const [ci, setCi] = React.useState(0)
  const [size, setSize] = React.useState<string | null>(null)
  const [qty, setQty] = React.useState(1)
  const [tab, setTab] = React.useState<'desc' | 'material' | 'reviews'>('desc')
  const [zone, setZone] = React.useState('mg-0')
  const [guide, setGuide] = React.useState(false)
  React.useEffect(() => { if (p) { pushRecent(p.id); setCi(0); setSize(p.sizes.length === 1 ? p.sizes[0]! : null); setQty(1) } }, [p?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  if (isLoading) return <div className="grid min-h-[70vh] place-items-center"><div className="size-14 animate-spin rounded-2xl border-4 border-accent/30 border-t-accent" /></div>
  if (isError || !p) return <div className="grid min-h-[70vh] place-items-center text-center"><div><div className="font-display text-6xl font-black">404</div><Link to="/store/shop" className="mt-4 inline-block font-bold text-accent">{L('Ku noqo dukaanka', 'Back to shop')}</Link></div></div>

  const c = p.colors[ci]!
  const liked = wishlist.includes(p.id)
  const cat = CATS.find((x) => x.key === p.cat)!
  const z = ZONES.find((x) => x.id === zone)!
  const atHome = size ? variantStock(p, ci, size, homeBranch) : 0
  const total = size ? variantStock(p, ci, size) : 0
  const look = PRODUCTS.filter((x) => x.cat !== p.cat && (p.cat === 'modest' ? ['bags', 'women', 'accessories'] : ['accessories', 'bags', 'men']).includes(x.cat)).slice(0, 4)
  const similar = PRODUCTS.filter((x) => x.cat === p.cat && x.id !== p.id).slice(0, 4)

  const need = () => { if (!size) { toast.error(L('Fadlan dooro cabbir', 'Please choose a size')); document.getElementById('sizes')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); return false } return true }
  const addBag = () => { if (!need()) return; add(p.id, ci, size!, qty); toast.success(L(`Waa lagu daray: ${p.name} · ${size}`, `Added: ${p.name} · ${size}`), { action: { label: L('Gaadhiga', 'Bag'), onClick: () => setCartOpen(true) } }) }
  const buyNow = () => { if (!need()) return; add(p.id, ci, size!, qty); nav('/store/checkout') }
  const wa = waOrderLink([{ name: p.name, variant: `${lang === 'so' ? c.so : c.name} / ${size ?? '-'}`, qty, price: p.price }], [`SKU: ${p.sku}`, `https://${TENANT.domain}/p/${p.slug}`])

  return (
    <section className="relative mx-auto max-w-[1400px] px-5 pb-32 pt-6 md:px-8 md:pb-16">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-muted">
        <button onClick={() => nav(-1)} className="mr-2 grid size-8 cursor-pointer place-items-center rounded-lg border border-line bg-surface-3 hover:text-fg"><ArrowLeft className="size-4" /></button>
        <Link to="/store" className="hover:text-fg">{L('Hoyga', 'Home')}</Link><ChevronRight className="size-3" /><Link to={`/store/shop?cat=${p.cat}`} className="hover:text-fg">{cat.name[lang]}</Link><ChevronRight className="size-3" /><span className="truncate text-accent">{p.name}</span>
      </div>
      <div className="mt-6 grid gap-8 lg:grid-cols-[1.05fr_1fr] lg:gap-12">
        <div className="lg:!sticky lg:top-28 lg:self-start">
          <motion.div initial={{ opacity: 0, rotateY: -25 }} animate={{ opacity: 1, rotateY: 0 }} transition={{ type: 'spring', stiffness: 60 }} style={{ transformPerspective: 1200 }}>
            <div className="slab !rounded-[34px] p-3"><Viewer kind={p.kind} hex={c.hex} /></div>
          </motion.div>
          <div className="mt-4 grid grid-cols-4 gap-3">
            {p.colors.map((cc, i) => (
              <button key={cc.hex} onClick={() => { setCi(i); setSize(p.sizes.length === 1 ? p.sizes[0]! : null) }} className={cn('slab-flat grid aspect-square cursor-pointer place-items-center !rounded-2xl p-2 transition', ci === i && 'ring-2 ring-accent')}>
                <ProductFigure kind={p.kind} color={cc.hex} className="w-full" />
              </button>
            ))}
          </div>
        </div>
        <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}>
          <div className="flex items-center justify-between">
            <div className="text-xs font-extrabold uppercase tracking-[.2em] text-accent">{p.brand} · <span className="mono">{p.sku}</span></div>
            <div className="flex gap-2">
              <button onClick={() => { navigator.clipboard?.writeText(`https://${TENANT.domain}/p/${p.slug}`); toast.success(L('Link-ga waa la koobiyeeyay', 'Link copied')) }} className="grid size-10 cursor-pointer place-items-center rounded-xl border border-line bg-surface-3" aria-label="share"><Share2 className="size-4" /></button>
              <button onClick={() => toggleWish(p.id)} className={cn('grid size-10 cursor-pointer place-items-center rounded-xl border transition', liked ? 'border-transparent bg-brand-gradient text-white' : 'border-line bg-surface-3')} aria-label="wishlist"><Heart className={cn('size-4', liked && 'fill-current')} /></button>
            </div>
          </div>
          <h1 className="mt-3 font-display text-4xl font-black leading-[.95] md:text-6xl">{p.name}</h1>
          <button onClick={() => setTab('reviews')} className="mt-3 flex cursor-pointer items-center gap-2 text-sm"><Stars value={p.rating} /><span className="text-muted">{p.rating} · {p.reviews} {L('faallo', 'reviews')} · {p.sold}+ {L('la iibiyay', 'sold')}</span></button>
          <div className="mt-6 flex flex-wrap items-end gap-4">
            <Price usd={p.price} was={p.was} size="xl" />
            {p.was && <span className="mb-6 rounded-full bg-success/12 px-3 py-1 text-xs font-bold text-success">{L(`Waxaad keydinaysaa ${money(p.was - p.price)}`, `You save ${money(p.was - p.price)}`)}</span>}
          </div>
          <div className="mt-2 flex items-center gap-2 text-xs text-fg-2"><Gift className="size-4 text-accent" />{L(`Waxaad helaysaa ${p.price * qty} dhibcood`, `Earn ${p.price * qty} loyalty points`)}</div>

          <div className="mt-7">
            <div className="mb-2 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-muted"><span>{L('Midab', 'Colour')}: <span className="text-fg">{lang === 'so' ? c.so : c.name}</span></span></div>
            <ColorDots p={p} value={ci} onChange={(i) => { setCi(i); setSize(p.sizes.length === 1 ? p.sizes[0]! : null) }} size={32} />
          </div>
          <div className="mt-6" id="sizes">
            <div className="mb-2 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-muted"><span>{L('Cabbir', 'Size')} {size && <span className="text-fg">: {size}</span>}</span><button onClick={() => setGuide(true)} className="flex cursor-pointer items-center gap-1 text-accent"><Ruler className="size-3.5" />{L('Hagaha cabbirka', 'Size guide')}</button></div>
            <SizePicker p={p} ci={ci} size={size} onSize={setSize} />
            <div className="mt-3 flex items-center gap-3 text-xs">
              <span className="text-muted">{L('Qiyaasta', 'Fit')}:</span>
              <div className="relative h-2 flex-1 rounded-full bg-surface-3"><div className="absolute inset-y-0 left-[46%] w-[12%] rounded-full bg-brand-gradient" /></div>
              <span className="font-bold">{L('Cabbirkiisa saxda ah (82%)', 'True to size (82%)')}</span>
            </div>
          </div>
          {size && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={cn('mt-4 flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold', atHome > 0 ? 'bg-success/10 text-success' : total > 0 ? 'bg-warning/10 text-warning' : 'bg-danger/10 text-danger')}>
              {atHome > 0 ? <Check className="size-4" /> : <Truck className="size-4" />}
              {atHome > 0 ? L(`${atHome} ayaa yaal ${BRANCHES.find((b) => b.id === homeBranch)!.name} — ka qaado maanta`, `${atHome} at ${BRANCHES.find((b) => b.id === homeBranch)!.name} — pick up today`) : total > 0 ? L(`${total} ayaa yaal laamaha kale — waa laguu soo wareejinayaa`, `${total} at other branches — we'll transfer it for you`) : L('Wuu dhammaaday', 'Sold out')}
            </motion.div>
          )}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <QtyStepper value={qty} onChange={(n) => setQty(Math.max(1, n))} max={Math.max(1, total)} />
            <button onClick={addBag} className="h-12 flex-1 cursor-pointer rounded-2xl border border-line-strong bg-surface-3 px-5 font-bold shadow-[0_2px_0_var(--slab-edge),0_3px_0_var(--slab-edge-2)] hover:bg-surface-2 active:translate-y-px"><ShoppingBag className="mr-2 inline size-4" />{L('Ku dar gaadhiga', 'Add to bag')}</button>
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <button onClick={buyNow} className="btn-3d inline-flex h-14 cursor-pointer items-center justify-center gap-2 rounded-2xl font-extrabold"><Zap className="size-5" />{L('Iibso hadda', 'Buy now')}</button>
            <a href={wa} target="_blank" rel="noreferrer" onClick={(e) => { if (!size) { e.preventDefault(); need() } }} className="wa-fab relative inline-flex h-14 items-center justify-center gap-2 rounded-2xl font-extrabold text-white"><MessageCircle className="size-5" />{L('Ku dalbo WhatsApp', 'Order on WhatsApp')}</a>
          </div>
          <p className="mt-2 text-center text-[11px] text-muted">≈ {sos(p.price * qty)} · EVC Plus · Zaad · eDahab · {L('Lacag caddaan', 'Cash')}</p>

          <div className="mt-6 grid gap-4">
            <BranchStock p={p} ci={ci} size={size} />
            <div className="slab-flat p-4">
              <div className="mb-3 flex items-center gap-2 text-sm font-bold"><Truck className="size-4 text-accent" />{L('Keenis', 'Delivery')}</div>
              <div className="flex flex-wrap items-center gap-3">
                <select value={zone} onChange={(e) => setZone(e.target.value)} className="h-10 cursor-pointer rounded-xl border border-line bg-surface-2 px-3 text-sm font-semibold outline-none">{ZONES.map((zz) => <option key={zz.id} value={zz.id}>{zz.city} · {zz.name}</option>)}</select>
                <div className="text-sm"><b className="mono">{p.price * qty >= TENANT.freeDeliveryOver ? L('Bilaash', 'Free') : money(z.fee)}</b> · <span className="text-muted">{z.eta[lang]}</span></div>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2 text-[11px]">
              {p.points.map((pt, i) => { const I = [ShieldCheck, Check, Store][i]!; return <div key={i} className="slab-flat flex flex-col items-center gap-1.5 p-3 text-center font-semibold"><I className="size-4 text-accent" />{pt[lang]}</div> })}
            </div>
          </div>

          <div className="mt-8">
            <PillTabs id="ptabs" value={tab} onChange={setTab} items={[{ value: 'desc', label: L('Sharaxaad', 'Details') }, { value: 'material', label: L('Maaddada', 'Material') }, { value: 'reviews', label: L('Faallooyin', 'Reviews'), count: p.reviews }]} />
            <div className="mt-5">
              {tab === 'desc' && <p className="text-fg-2">{p.desc[lang]}</p>}
              {tab === 'material' && <ul className="space-y-2 text-sm text-fg-2"><li><b>{L('Maaddo', 'Material')}:</b> {p.material[lang]}</li><li><b>SKU:</b> <span className="mono">{p.sku}</span></li><li><b>{L('Daryeel', 'Care')}:</b> {L('Ku nadiifi maro qoyan, ha dhigin qorrax kulul.', 'Wipe with a damp cloth, keep out of direct sun.')}</li></ul>}
              {tab === 'reviews' && (
                <div className="space-y-3">
                  <div className="slab-flat flex items-center gap-6 p-4"><div className="text-center"><div className="mono text-4xl font-black">{p.rating}</div><Stars value={p.rating} /></div><div className="flex-1 space-y-1">{[5, 4, 3, 2, 1].map((s) => <div key={s} className="flex items-center gap-2 text-xs"><span className="w-3">{s}</span><div className="h-2 flex-1 rounded-full bg-surface-2"><div className="h-full rounded-full bg-brand-gradient" style={{ width: `${[78, 15, 4, 2, 1][5 - s]}%` }} /></div></div>)}</div></div>
                  {REVIEWS.map((r, i) => <div key={i} className="slab-flat p-4"><div className="flex items-center gap-3"><Avatar name={r.name} hue={r.hue} size={32} /><div className="flex-1"><div className="text-sm font-bold">{r.name} <span className="text-xs font-normal text-muted">· {r.city}</span></div><Stars value={r.stars} size={12} /></div><span className="text-[11px] text-muted">{L(`${r.days} maalmood kahor`, `${r.days}d ago`)}</span></div><p className="mt-2 text-sm text-fg-2">{r.text[lang]}</p><div className="mt-2 text-[11px] text-muted">{L('Cabbir', 'Size')} {r.size} · {r.fit === 'true' ? L('Sax', 'True to size') : r.fit === 'large' ? L('Waa weyn yahay', 'Runs large') : L('Waa yar yahay', 'Runs small')}</div></div>)}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>

      <div className="mt-20">
        <h2 className="mb-6 font-display text-3xl font-black md:text-4xl">{L('Dhammaystir muuqaalka', 'Complete the look')}</h2>
        <div className="grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">{look.map((x, i) => <ProductCard key={x.id} p={x} index={i} />)}</div>
      </div>
      {similar.length > 0 && <div className="mt-16">
        <h2 className="mb-6 font-display text-3xl font-black md:text-4xl">{L('Kuwa la mid ah', 'You may also like')}</h2>
        <div className="grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">{similar.map((x, i) => <ProductCard key={x.id} p={x} index={i} />)}</div>
      </div>}
      <SizeGuide open={guide} onOpenChange={setGuide} />
      {createPortal(
        <div className="fixed inset-x-2 bottom-[84px] z-40 md:hidden">
          <div className="slab flex items-center gap-2 !rounded-2xl p-2 !bg-surface-2">
            <div className="min-w-0 flex-1 pl-2"><div className="truncate text-xs font-bold">{p.name}</div><div className="mono text-sm font-black">{money(p.price)} <span className="text-[10px] font-normal text-muted">{size ? `· ${size}` : ''}</span></div></div>
            <button onClick={addBag} className="btn-3d h-11 cursor-pointer rounded-xl px-4 text-sm font-bold"><ShoppingBag className="mr-1 inline size-4" />{L('Ku dar', 'Add')}</button>
          </div>
        </div>, document.body)}
      <p className="mono mt-10 text-center text-[11px] text-muted">GET /api/store/hodan-fashion/products/{p.slug}</p>
    </section>
  )
}
