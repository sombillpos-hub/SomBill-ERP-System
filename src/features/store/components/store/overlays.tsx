import * as React from 'react'
import { Link, useNavigate } from 'react-router'
import { motion, AnimatePresence } from 'framer-motion'
import { Command } from 'cmdk'
import { toast } from 'sonner'
import { ArrowRight, Check, MapPin, MessageCircle, Palette, Search, ShoppingBag, Trash2, Truck, Store, Ruler, PackageSearch, Heart, User, Tag } from 'lucide-react'
import { useL } from '@store/i18n'
import { useUI } from '@store/store/ui'
import { useShop, cartTotals, productById } from '@store/store/shop'
import { cn } from '@store/lib/utils'
import { BRANCHES, BRAND_PRESETS, CATS, PRODUCTS, TENANT, variantStock, branchName, type Product } from '@store/data/store'
import { Dialog, SideSheet } from '@store/components/ui/overlays'
import { ProductFigure } from './ProductFigure'
import { ColorDots, Price, ProductArt, QtyStepper, Stars, money, sos } from './bits'

/* ───────── Tenant brand colours → CSS variables ───────── */
const rgb = (hex: string) => { const n = parseInt(hex.slice(1), 16); return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}` }
export function TenantTheme() {
  const brand = useShop((s) => s.brand)
  React.useEffect(() => {
    const p = BRAND_PRESETS.find((b) => b.key === brand) ?? BRAND_PRESETS[0]!
    const st = document.documentElement.style
    const [a, b, c, d, e] = p.c
    Object.entries({ '--t-1': a, '--t-1b': b, '--t-2': c, '--t-2b': d, '--t-3': e, '--t-light': p.light, '--t-deep': p.deep, '--t-deeper': p.deeper, '--t1-rgb': rgb(a), '--t2-rgb': rgb(c), '--t3-rgb': rgb(e) })
      .forEach(([k, v]) => st.setProperty(k, v))
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', a)
  }, [brand])
  return null
}

/* ───────── Size + colour picker shared by quick view & product page ───────── */
export function SizePicker({ p, ci, size, onSize, loc = 'all' }: { p: Product; ci: number; size: string | null; onSize: (s: string) => void; loc?: 'all' | 'hq' | 'bakaara' | 'hargeisa' | 'garowe' }) {
  const L = useL()
  return (
    <div className="flex flex-wrap gap-2">
      {p.sizes.map((s) => {
        const n = variantStock(p, ci, s, loc)
        const out = n === 0
        return (
          <button key={s} type="button" disabled={out} onClick={() => onSize(s)}
            className={cn('key-3d relative !h-12 !min-w-12 cursor-pointer', size === s && 'on', out && 'cursor-not-allowed opacity-35 line-through')}>
            {s}
            {!out && n <= 3 && <span className="absolute -right-1.5 -top-1.5 rounded-full bg-warning px-1.5 text-[9px] font-black text-black">{n}</span>}
            <span className="sr-only">{out ? L('Ma jiro', 'Sold out') : n}</span>
          </button>
        )
      })}
    </div>
  )
}

/* ───────── Quick view ───────── */
export function QuickView() {
  const L = useL()
  const lang = useUI((s) => s.lang)
  const { quickView, setQuickView, add, setCartOpen } = useShop()
  const p = quickView ? productById(quickView) : null
  const [ci, setCi] = React.useState(0)
  const [size, setSize] = React.useState<string | null>(null)
  const [qty, setQty] = React.useState(1)
  React.useEffect(() => { setCi(0); setSize(p && p.sizes.length === 1 ? p.sizes[0]! : null); setQty(1) }, [quickView]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!p) return null
  const go = () => {
    if (!size) return toast.error(L('Fadlan dooro cabbir', 'Please choose a size'))
    add(p.id, ci, size, qty)
    setQuickView(null)
    toast.success(L(`${p.name} waa lagu daray gaadhiga`, `${p.name} added to bag`), { action: { label: L('Eeg', 'View'), onClick: () => setCartOpen(true) } })
  }
  return (
    <Dialog open={!!p} onOpenChange={(v) => !v && setQuickView(null)} title={p.name} description={`${p.brand} · ${p.sku}`} className="max-w-3xl">
      <div className="grid gap-6 md:grid-cols-2">
        <ProductArt p={p} ci={ci} big spin />
        <div>
          <div className="flex items-center gap-2 text-sm"><Stars value={p.rating} /><span className="text-muted">{p.rating} · {p.reviews}</span></div>
          <Price usd={p.price} was={p.was} size="lg" className="mt-3" />
          <p className="mt-3 text-sm text-fg-2">{p.desc[lang]}</p>
          <div className="mt-4 text-[11px] font-bold uppercase tracking-wider text-muted">{L('Midab', 'Colour')}: <span className="text-fg">{lang === 'so' ? p.colors[ci]!.so : p.colors[ci]!.name}</span></div>
          <div className="mt-2"><ColorDots p={p} value={ci} onChange={(i) => { setCi(i); setSize(null) }} size={26} /></div>
          <div className="mt-4 text-[11px] font-bold uppercase tracking-wider text-muted">{L('Cabbir', 'Size')}</div>
          <div className="mt-2"><SizePicker p={p} ci={ci} size={size} onSize={setSize} /></div>
          <div className="mt-5 flex items-center gap-3">
            <QtyStepper value={qty} onChange={(n) => setQty(Math.max(1, n))} />
            <button onClick={go} className="btn-3d inline-flex h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl font-bold"><ShoppingBag className="size-4" />{L('Ku dar gaadhiga', 'Add to bag')}</button>
          </div>
          <Link to={`/store/p/${p.slug}`} onClick={() => setQuickView(null)} className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-accent">{L('Faahfaahin buuxda', 'Full details')}<ArrowRight className="size-4" /></Link>
        </div>
      </div>
    </Dialog>
  )
}

/* ───────── Free-delivery road meter ───────── */
export function FreeDeliveryMeter({ subtotal }: { subtotal: number }) {
  const L = useL()
  const pct = Math.min(100, (subtotal / TENANT.freeDeliveryOver) * 100)
  const left = Math.max(0, TENANT.freeDeliveryOver - subtotal)
  return (
    <div className="slab-flat relative overflow-hidden p-3.5">
      <div className="flex items-center justify-between text-xs font-bold">
        <span className={cn(left === 0 ? 'text-success' : 'text-fg-2')}>{left === 0 ? L('🎉 Keenis bilaash ah ayaad heshay!', '🎉 You unlocked free delivery!') : L(`Ku dar ${money(left)} si aad u hesho keenis bilaash ah`, `Add ${money(left)} for free delivery`)}</span>
        <span className="mono text-muted">{money(TENANT.freeDeliveryOver)}</span>
      </div>
      <div className="relative mt-3 h-3 rounded-full bg-surface-2 shadow-[inset_0_2px_4px_rgba(0,0,0,.3)]">
        <div className="absolute inset-y-1 left-2 right-2 border-t-2 border-dashed border-line-strong" />
        <motion.div className="absolute inset-y-0 left-0 rounded-full bg-brand-gradient" initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ type: 'spring', stiffness: 80, damping: 16 }} />
        <motion.div className="absolute -top-3.5" initial={{ left: 0 }} animate={{ left: `calc(${pct}% - 14px)` }} transition={{ type: 'spring', stiffness: 80, damping: 16 }}>
          <div className="cube grid size-7 !rounded-lg [&_svg]:size-3.5"><Truck /></div>
        </motion.div>
      </div>
    </div>
  )
}

/* ───────── Cart drawer ───────── */
export function CartSheet() {
  const L = useL()
  const lang = useUI((s) => s.lang)
  const nav = useNavigate()
  const { cart, cartOpen, setCartOpen, setQty, remove, coupon } = useShop()
  const t = cartTotals(cart, coupon)
  return (
    <SideSheet open={cartOpen} onOpenChange={setCartOpen} width={460}
      title={<span className="flex items-center gap-2"><ShoppingBag className="size-5 text-accent" />{L('Gaadhigaaga', 'Your bag')} <span className="mono rounded-lg bg-surface-3 px-2 text-sm">{t.count}</span></span>}
      subtitle={TENANT.domain}
      footer={cart.length ? (
        <div className="w-full space-y-3">
          <div className="flex items-end justify-between"><span className="text-sm text-muted">{L('Wadarta hoose', 'Subtotal')}</span><Price usd={t.subtotal} size="lg" /></div>
          {t.saved > 0 && <div className="text-right text-xs font-bold text-success">{L(`Waxaad keydisay ${money(t.saved)}`, `You save ${money(t.saved)}`)}</div>}
          <div className="grid grid-cols-[1fr_auto] gap-2">
            <button onClick={() => { setCartOpen(false); nav('/store/checkout') }} className="btn-3d inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl font-bold">{L('Dalbo hadda', 'Checkout')}<ArrowRight className="size-4" /></button>
            <button onClick={() => { setCartOpen(false); nav('/store/cart') }} className="h-12 cursor-pointer rounded-2xl border border-line-strong px-4 text-sm font-bold hover:bg-surface-3">{L('Gaadhiga', 'View bag')}</button>
          </div>
        </div>
      ) : undefined}>
      {!cart.length ? (
        <div className="grid place-items-center py-16 text-center">
          <div className="cube float-y size-20 !rounded-3xl [&_svg]:size-9"><ShoppingBag /></div>
          <p className="mt-6 font-display text-xl font-bold">{L('Gaadhigu waa madhan yahay', 'Your bag is empty')}</p>
          <button onClick={() => { setCartOpen(false); nav('/store/shop') }} className="btn-3d mt-6 h-11 cursor-pointer rounded-xl px-5 text-sm font-bold">{L('Bilow wax iibsiga', 'Start shopping')}</button>
        </div>
      ) : (
        <div className="space-y-4">
          <FreeDeliveryMeter subtotal={t.subtotal} />
          <AnimatePresence initial={false}>
            {cart.map((l) => {
              const p = productById(l.pid)
              const c = p.colors[l.ci]!
              return (
                <motion.div key={l.key} layout initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 60, height: 0 }} className="slab-flat flex gap-3 p-2.5">
                  <Link to={`/store/p/${p.slug}`} onClick={() => setCartOpen(false)} className="grid size-20 shrink-0 place-items-center rounded-xl" style={{ background: 'radial-gradient(circle at 50% 35%, rgb(var(--t3-rgb) / .2), transparent 70%), var(--surface-2)' }}>
                    <ProductFigure kind={p.kind} color={c.hex} className="w-[88%] drop-shadow-[0_8px_8px_rgba(0,0,0,.35)]" />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0"><div className="truncate font-bold">{p.name}</div><div className="text-xs text-muted">{lang === 'so' ? c.so : c.name} · {L('Cabbir', 'Size')} {l.size}</div></div>
                      <button onClick={() => remove(l.key)} className="cursor-pointer rounded-lg p-1.5 text-muted hover:bg-danger/10 hover:text-danger" aria-label="remove"><Trash2 className="size-4" /></button>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <QtyStepper size="sm" value={l.qty} onChange={(n) => setQty(l.key, n)} max={variantStock(p, l.ci, l.size)} />
                      <span className="mono font-black">{money(p.price * l.qty)}</span>
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </AnimatePresence>
          <p className="text-center text-[11px] text-muted">≈ {sos(t.subtotal)} · {L('sicirka', 'rate')} 1$ = {TENANT.rate.toLocaleString()} Sh</p>
        </div>
      )}
    </SideSheet>
  )
}

/* ───────── Ctrl+K search ───────── */
export function SearchPalette() {
  const L = useL()
  const lang = useUI((s) => s.lang)
  const nav = useNavigate()
  const { searchOpen, setSearchOpen } = useShop()
  const [q, setQ] = React.useState('')
  React.useEffect(() => {
    const on = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setSearchOpen(!useShop.getState().searchOpen) } }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [setSearchOpen])
  const go = (to: string) => { setSearchOpen(false); setQ(''); nav(to) }
  return (
    <Command.Dialog open={searchOpen} onOpenChange={setSearchOpen} label="Search" loop
      overlayClassName="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm"
      contentClassName="slab !bg-surface-2 !fixed left-1/2 top-[12vh] z-[61] w-[calc(100vw-1.5rem)] max-w-2xl -translate-x-1/2 overflow-hidden !rounded-3xl p-0">
      <div className="flex items-center gap-3 border-b border-line px-5">
        <Search className="size-5 text-accent" />
        <Command.Input value={q} onValueChange={setQ} placeholder={L('Raadi kabo, cabaayad, saacad…', 'Search shoes, abaya, watches…')} className="h-16 flex-1 bg-transparent text-base outline-none placeholder:text-muted" />
        <kbd className="mono rounded-md border border-line-strong px-1.5 text-[10px] text-muted">ESC</kbd>
      </div>
      <Command.List className="max-h-[60vh] overflow-y-auto p-2" data-lenis-prevent>
        <Command.Empty className="py-10 text-center text-sm text-muted">{L('Wax lama helin', 'No results')}</Command.Empty>
        <Command.Group heading={L('Alaab', 'Products')}>
          {PRODUCTS.map((p) => (
            <Command.Item key={p.id} value={`${p.name} ${p.brand} ${p.cat} ${p.sku}`} onSelect={() => go(`/store/p/${p.slug}`)} className="flex cursor-pointer items-center gap-3 rounded-2xl px-3 py-2">
              <div className="grid size-12 shrink-0 place-items-center rounded-xl bg-surface-3"><ProductFigure kind={p.kind} color={p.colors[0]!.hex} className="w-[90%]" /></div>
              <div className="min-w-0 flex-1"><div className="truncate font-semibold">{p.name}</div><div className="text-xs text-muted">{p.brand} · {p.sizes.length > 1 ? `${p.sizes[0]}–${p.sizes.at(-1)}` : p.sizes[0]}</div></div>
              <span className="mono font-black">{money(p.price)}</span>
              <ArrowRight className="cmdk-arrow size-4 -translate-x-1 text-accent opacity-0 transition" />
            </Command.Item>
          ))}
        </Command.Group>
        <Command.Group heading={L('Qaybaha', 'Categories')}>
          {CATS.map((c) => (
            <Command.Item key={c.key} value={`cat ${c.name.en} ${c.name.so}`} onSelect={() => go(`/store/shop?cat=${c.key}`)} className="flex cursor-pointer items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-semibold"><Tag className="size-4 text-accent" />{c.name[lang]}</Command.Item>
          ))}
        </Command.Group>
        <Command.Group heading={L('Bogag', 'Pages')}>
          {[[PackageSearch, L('Raadraac dalab', 'Track an order'), '/store/track'], [Store, L('Laamaha', 'Our branches'), '/store/stores'], [Heart, L('Jeclaysiga', 'Wishlist'), '/store/wishlist'], [User, L('Akoonkayga', 'My account'), '/store/account'], [Ruler, L('Hagaha cabbirka', 'Size guide'), '/store/shop?guide=1']].map(([I, label, to]) => {
            const Icon = I as React.ElementType
            return <Command.Item key={to as string} value={`page ${label as string}`} onSelect={() => go(to as string)} className="flex cursor-pointer items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-semibold"><Icon className="size-4 text-accent" />{label as string}</Command.Item>
          })}
        </Command.Group>
      </Command.List>
    </Command.Dialog>
  )
}

/* ───────── Brand studio (owner preview of tenant branding) ───────── */
export function BrandStudio() {
  const L = useL()
  const { studioOpen, setStudioOpen, brand, setBrand } = useShop()
  return (
    <Dialog open={studioOpen} onOpenChange={setStudioOpen} icon={<Palette className="size-5" />} title={L('Midabada dukaanka', 'Store brand colours')} className="max-w-xl"
      description={L('Shirkad kasta waxay dooran kartaa midabadeeda: SomBill → Settings → Online Store. Halkan ka tijaabi.', 'Each tenant picks its own colours in SomBill → Settings → Online Store. Try them here.')}>
      <div className="grid gap-3 sm:grid-cols-2">
        {BRAND_PRESETS.map((b) => (
          <button key={b.key} onClick={() => setBrand(b.key)} className={cn('slab-flat flex cursor-pointer items-center gap-3 p-3 text-left transition', brand === b.key && 'ring-2 ring-accent')}>
            <div className="relative grid size-12 place-items-center rounded-2xl font-display text-lg font-black text-white" style={{ background: `linear-gradient(145deg, ${b.c[4]}, ${b.c[2]} 45%, ${b.c[0]})`, boxShadow: `inset 0 2px 0 rgba(255,255,255,.35), 0 3px 0 ${b.deep}, 0 10px 18px -6px ${b.c[0]}` }}>H</div>
            <div className="min-w-0 flex-1">
              <div className="font-bold">{b.name}</div>
              <div className="mt-1.5 flex gap-1">{b.c.map((c) => <span key={c} className="h-2 w-5 rounded-full" style={{ background: c }} />)}</div>
            </div>
            {brand === b.key && <Check className="size-5 text-accent" />}
          </button>
        ))}
      </div>
      <div className="slab-flat mt-4 flex items-center gap-3 p-3 text-xs text-muted"><MapPin className="size-4 shrink-0 text-accent" />{L('Logo, magaca, domain-ka (hodan-fashion.sombill.so ama domain gaar ah) iyo banner-yada hoyga sidoo kale waa la beddeli karaa.', 'Logo, name, domain (hodan-fashion.sombill.so or a custom domain) and home banners are configurable too.')}</div>
    </Dialog>
  )
}

/* ───────── WhatsApp order link builder ───────── */
export function waOrderLink(lines: { name: string; variant: string; qty: number; price: number }[], extra: string[] = []) {
  const body = [
    `Salaan ${TENANT.name} 👋`,
    'Waxaan rabaa inaan dalbado:',
    ...lines.map((l, i) => `${i + 1}. ${l.name} (${l.variant}) × ${l.qty} = ${money(l.price * l.qty)}`),
    ...extra,
  ].join('\n')
  return `https://wa.me/${TENANT.whatsapp}?text=${encodeURIComponent(body)}`
}

export function WhatsAppFab() {
  const L = useL()
  return (
    <motion.a href={`https://wa.me/${TENANT.whatsapp}?text=${encodeURIComponent(`Salaan ${TENANT.name}, su'aal ayaan qabaa`)}`} target="_blank" rel="noreferrer"
      initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: 1.2, type: 'spring' }} whileHover={{ scale: 1.08, y: -4 }}
      className="wa-fab fixed bottom-24 right-4 z-40 flex items-center gap-2 rounded-full p-3 text-sm font-bold text-white md:bottom-5 md:right-5 md:py-3 md:pl-3 md:pr-4" aria-label="WhatsApp">
      <span className="grid size-8 place-items-center rounded-full bg-white/20"><MessageCircle className="size-5" /></span>
      <span className="hidden md:inline">{L('Nala hadal', 'Chat with us')}</span>
    </motion.a>
  )
}

export function BranchPicker({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  const L = useL()
  const lang = useUI((s) => s.lang)
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {BRANCHES.map((b) => (
        <button key={b.id} type="button" onClick={() => onChange(b.id)} className={cn('slab-flat flex cursor-pointer items-start gap-3 p-3 text-left transition', value === b.id && 'ring-2 ring-accent')}>
          <div className={cn('cube size-9 shrink-0 !rounded-xl [&_svg]:size-4', value !== b.id && 'opacity-70 grayscale')}><Store /></div>
          <div className="min-w-0 flex-1"><div className="font-bold">{b.name}</div><div className="truncate text-xs text-muted">{b.area[lang]}</div><div className="mt-1 text-[11px] font-bold text-success">{L(`Diyaar ${b.pickup} gudahood`, `Ready in ${b.pickup}`)}</div></div>
          {value === b.id && <Check className="size-4 text-accent" />}
        </button>
      ))}
    </div>
  )
}

export { branchName }
