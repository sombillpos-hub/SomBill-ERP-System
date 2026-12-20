import { Link, useNavigate } from 'react-router'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRight, Heart, ShoppingBag, Trash2, MessageCircle, ShieldCheck } from 'lucide-react'
import { useL } from '@store/i18n'
import { useUI } from '@store/store/ui'
import { useShop, cartTotals, productById } from '@store/store/shop'
import { PRODUCTS, variantStock } from '@store/data/store'
import { ProductFigure } from '@store/components/store/ProductFigure'
import { Empty, Price, ProductCard, QtyStepper, money } from '@store/components/store/bits'
import { FreeDeliveryMeter, waOrderLink } from '@store/components/store/overlays'

export default function CartPage() {
  const L = useL()
  const lang = useUI((s) => s.lang)
  const nav = useNavigate()
  const { cart, setQty, remove, toggleWish, coupon } = useShop()
  const t = cartTotals(cart, coupon)
  const recs = PRODUCTS.filter((p) => !cart.some((l) => l.pid === p.id) && p.tags.includes('best')).slice(0, 4)
  if (!cart.length) return (
    <section className="mx-auto max-w-[1400px] px-5 py-10 md:px-8">
      <Empty icon={<ShoppingBag />} title={L('Gaadhigu waa madhan yahay', 'Your bag is empty')} sub={L('Wax ku dar — waxaan haynaa 26 nooc oo cusub.', 'Add something — we have 26 fresh styles waiting.')} action={<Link to="/store/shop" className="btn-3d inline-flex h-12 items-center gap-2 rounded-2xl px-6 font-bold">{L('Bilow wax iibsiga', 'Start shopping')}<ArrowRight className="size-4" /></Link>} />
      <div className="mt-10 grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">{recs.map((p, i) => <ProductCard key={p.id} p={p} index={i} />)}</div>
    </section>
  )
  const wa = waOrderLink(cart.map((l) => { const p = productById(l.pid); const c = p.colors[l.ci]!; return { name: p.name, variant: `${lang === 'so' ? c.so : c.name} / ${l.size}`, qty: l.qty, price: p.price } }), [`Wadar: ${money(t.subtotal)}`])
  return (
    <section className="mx-auto max-w-[1400px] px-5 pb-20 pt-8 md:px-8">
      <h1 className="font-display text-4xl font-black md:text-6xl"><span className="extrude">{L('Gaadhigaaga', 'Your bag')}</span> <span className="mono text-2xl text-muted md:text-3xl">({t.count})</span></h1>
      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_400px]">
        <div className="space-y-4">
          <FreeDeliveryMeter subtotal={t.subtotal} />
          <AnimatePresence initial={false}>
            {cart.map((l) => {
              const p = productById(l.pid)
              const c = p.colors[l.ci]!
              return (
                <motion.div key={l.key} layout initial={{ opacity: 0, rotateX: -20 }} animate={{ opacity: 1, rotateX: 0 }} exit={{ opacity: 0, x: 80 }} style={{ transformPerspective: 900 }} className="slab flex flex-col gap-4 !rounded-[24px] p-4 sm:flex-row sm:items-center">
                  <Link to={`/store/p/${p.slug}`} className="grid size-28 shrink-0 place-items-center rounded-2xl" style={{ background: 'radial-gradient(circle at 50% 35%, rgb(var(--t3-rgb) / .22), transparent 70%), var(--surface-3)' }}>
                    <ProductFigure kind={p.kind} color={c.hex} className="w-[90%] drop-shadow-[0_12px_10px_rgba(0,0,0,.4)]" />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-muted">{p.brand} · <span className="mono">{p.sku}</span></div>
                    <Link to={`/store/p/${p.slug}`} className="font-display text-xl font-bold">{p.name}</Link>
                    <div className="mt-1 flex items-center gap-2 text-sm text-fg-2"><span className="size-3.5 rounded-full border border-line-strong" style={{ background: c.hex }} />{lang === 'so' ? c.so : c.name} · {L('Cabbir', 'Size')} <b>{l.size}</b></div>
                    <div className="mt-3 flex items-center gap-3">
                      <QtyStepper value={l.qty} onChange={(n) => setQty(l.key, n)} max={variantStock(p, l.ci, l.size)} />
                      <button onClick={() => { toggleWish(p.id); remove(l.key) }} className="flex cursor-pointer items-center gap-1 text-xs font-bold text-muted hover:text-fg"><Heart className="size-3.5" />{L('U wareeji jeclaysiga', 'Move to wishlist')}</button>
                      <button onClick={() => remove(l.key)} className="flex cursor-pointer items-center gap-1 text-xs font-bold text-muted hover:text-danger"><Trash2 className="size-3.5" />{L('Ka saar', 'Remove')}</button>
                    </div>
                  </div>
                  <Price usd={p.price * l.qty} was={p.was ? p.was * l.qty : undefined} size="lg" />
                </motion.div>
              )
            })}
          </AnimatePresence>
        </div>
        <aside className="lg:!sticky lg:top-28 lg:self-start">
          <div className="slab beam !rounded-[28px] p-6">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-muted">{L('Wadarta hoose', 'Subtotal')}</span><span className="mono font-bold">{money(t.subtotal)}</span></div>
              {t.saved > 0 && <div className="flex justify-between text-success"><span>{L('Keyd', 'Savings')}</span><span className="mono font-bold">−{money(t.saved)}</span></div>}
              <div className="flex justify-between"><span className="text-muted">{L('Keenis', 'Delivery')}</span><span className="font-bold">{t.subtotal >= 50 ? L('Bilaash', 'Free') : L('Checkout-ka', 'At checkout')}</span></div>
            </div>
            <div className="mt-4 flex items-end justify-between border-t border-line pt-4"><span className="font-display text-lg font-bold">{L('Wadarta', 'Total')}</span><Price usd={t.subtotal} size="lg" /></div>
            <button onClick={() => nav('/store/checkout')} className="btn-3d mt-5 inline-flex h-14 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl text-lg font-extrabold">{L('Dalbo hadda', 'Checkout')}<ArrowRight className="size-5" /></button>
            <a href={wa} target="_blank" rel="noreferrer" className="wa-fab relative mt-3 inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl font-bold text-white"><MessageCircle className="size-4" />{L('Gaadhiga u dir WhatsApp', 'Send bag on WhatsApp')}</a>
            <p className="mt-4 flex items-center gap-2 text-xs text-muted"><ShieldCheck className="size-4 text-success" />{L('Beddel cabbir bilaash ah 7 maalmood gudahood.', 'Free size exchange within 7 days.')}</p>
          </div>
        </aside>
      </div>
      <h2 className="mb-6 mt-16 font-display text-3xl font-black">{L('Waxaa kale oo aad jeclaan kartaa', 'You might also like')}</h2>
      <div className="grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">{recs.map((p, i) => <ProductCard key={p.id} p={p} index={i} />)}</div>
    </section>
  )
}
