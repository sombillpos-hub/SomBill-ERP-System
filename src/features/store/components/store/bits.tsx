import * as React from 'react'
import { Link } from 'react-router'
import { motion, AnimatePresence } from 'framer-motion'
import { toast } from 'sonner'
import { Heart, Eye, ShoppingBag, Star, Minus, Plus, Zap, Sparkles, Flame, Globe2 } from 'lucide-react'
import { useL } from '@store/i18n'
import { useUI } from '@store/store/ui'
import { useShop } from '@store/store/shop'
import { cn, fmtNum } from '@store/lib/utils'
import { TENANT, CATS, priceSOS, productStock, type Product, type Kind } from '@store/data/store'
import { Tilt3D } from '@store/components/three'
import { ProductFigure } from './ProductFigure'

export const money = (n: number) => `$${n % 1 ? n.toFixed(2) : n.toFixed(0)}`
export const sos = (usd: number) => `${fmtNum(priceSOS(usd))} Sh`

/* ───────── Price (USD + SOS) ───────── */
export function Price({ usd, was, size = 'md', sosLine = true, className }: { usd: number; was?: number; size?: 'sm' | 'md' | 'lg' | 'xl'; sosLine?: boolean; className?: string }) {
  const big = { sm: 'text-base', md: 'text-xl', lg: 'text-3xl', xl: 'text-5xl' }[size]
  return (
    <div className={cn('mono leading-none', className)}>
      <div className="flex items-end gap-2">
        <span className={cn('font-black tracking-tight', big, size === 'xl' && 'text-gradient')}>{money(usd)}</span>
        {was && <span className={cn('text-muted line-through', size === 'xl' ? 'mb-1 text-lg' : 'text-xs')}>{money(was)}</span>}
      </div>
      {sosLine && <div className={cn('mt-1 text-muted', size === 'xl' ? 'text-sm' : 'text-[10px]')}>≈ {sos(usd)}</div>}
    </div>
  )
}

export function Stars({ value, size = 14, className }: { value: number; size?: number; className?: string }) {
  return (
    <div className={cn('flex text-accent', className)}>
      {Array.from({ length: 5 }).map((_, i) => <Star key={i} style={{ width: size, height: size }} className={cn(i < Math.round(value) ? 'fill-current' : 'opacity-35')} />)}
    </div>
  )
}

/* ───────── Tenant monogram logo ───────── */
export function TenantLogo({ compact, className }: { compact?: boolean; className?: string }) {
  const L = useL()
  return (
    <Link to="/store" className={cn('group flex items-center gap-3', className)} aria-label={TENANT.name}>
      <motion.div whileHover={{ rotateY: 30, rotateX: -12, scale: 1.08 }} className="cube size-10 !rounded-[13px] font-display text-xl font-black" style={{ transformPerspective: 500 }}>
        {TENANT.monogram}
        <span className="absolute -right-1 -top-1 size-3 rounded-full border-2 border-bg bg-accent" />
      </motion.div>
      {!compact && (
        <div className="leading-none">
          <div className="font-display text-[20px] font-extrabold tracking-tight">Hodan<span className="text-accent"> Fashion</span></div>
          <div className="mt-1 hidden text-[9px] font-bold uppercase tracking-[.24em] text-muted sm:block">{L('Kabo · Dhar · Qurxin', 'Shoes · Fashion · Accessories')}</div>
        </div>
      )}
    </Link>
  )
}

/* ───────── Product art on a 3D pedestal ───────── */
export function ProductArt({ p, ci = 0, big, className, spin }: { p: { kind: Kind; colors: { hex: string }[]; name?: string }; ci?: number; big?: boolean; className?: string; spin?: boolean }) {
  const hex = p.colors[ci]?.hex ?? '#888'
  return (
    <div className={cn('relative grid place-items-center overflow-hidden', big ? 'aspect-square rounded-[28px]' : 'aspect-[5/4] rounded-[20px]', className)}
      style={{ background: `radial-gradient(70% 60% at 50% 30%, rgb(var(--t3-rgb) / .22), transparent 70%), linear-gradient(170deg, var(--surface-3), var(--bg-2))` }}>
      <div className="dotgrid absolute inset-0 opacity-40" />
      {/* pedestal */}
      <div className="absolute bottom-[9%] left-1/2 h-[16%] w-[62%] -translate-x-1/2">
        <div className="absolute inset-x-0 top-0 h-full rounded-[50%]" style={{ background: 'linear-gradient(180deg, var(--surface-2), var(--surface-3))', boxShadow: '0 6px 0 var(--slab-edge), 0 10px 0 var(--slab-edge-2), 0 30px 40px -10px rgba(0,0,0,.55)' }} />
        <div className="absolute inset-[12%] rounded-[50%] border border-accent/30" style={{ boxShadow: 'inset 0 0 22px rgb(var(--t3-rgb) / .35)' }} />
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={hex} initial={{ opacity: 0, y: 14, rotateY: -50, scale: 0.92 }} animate={{ opacity: 1, y: 0, rotateY: 0, scale: 1 }} exit={{ opacity: 0, y: -10, rotateY: 50 }} transition={{ type: 'spring', stiffness: 160, damping: 18 }}
          className="relative z-10 -mt-[6%] w-[70%]" style={{ transformPerspective: 900 }}>
          <motion.div animate={spin ? { rotateY: [0, 18, 0, -18, 0], y: [0, -8, 0] } : { y: [0, -6, 0] }} transition={{ repeat: Infinity, duration: spin ? 8 : 5, ease: 'easeInOut' }} style={{ transformStyle: 'preserve-3d' }}>
            <ProductFigure kind={p.kind} color={hex} className="w-full drop-shadow-[0_24px_22px_rgba(0,0,0,.45)]" />
          </motion.div>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

export function TagBadges({ p, className }: { p: Product; className?: string }) {
  const L = useL()
  const off = p.was ? Math.round((1 - p.price / p.was) * 100) : 0
  return (
    <div className={cn('flex flex-col items-start gap-1.5', className)}>
      {off > 0 && <span className="rounded-full bg-brand-gradient px-2.5 py-1 text-[10px] font-extrabold text-white shadow-[0_2px_0_var(--t-deep)]">−{off}%</span>}
      {p.tags.includes('new') && <span className="flex items-center gap-1 rounded-full bg-info px-2.5 py-1 text-[10px] font-extrabold text-white"><Sparkles className="size-3" />{L('Cusub', 'New')}</span>}
      {p.tags.includes('best') && !off && <span className="flex items-center gap-1 rounded-full bg-warning px-2.5 py-1 text-[10px] font-extrabold text-black"><Flame className="size-3" />{L('Ugu iibsi badan', 'Best seller')}</span>}
      {p.tags.includes('online') && <span className="flex items-center gap-1 rounded-full bg-violet px-2.5 py-1 text-[10px] font-extrabold text-white"><Globe2 className="size-3" />{L('Online kaliya', 'Online only')}</span>}
    </div>
  )
}

export function ColorDots({ p, value, onChange, size = 18 }: { p: Product; value?: number; onChange?: (i: number) => void; size?: number }) {
  const lang = useUI((s) => s.lang)
  return (
    <div className="flex items-center gap-1.5">
      {p.colors.map((c, i) => (
        <button key={c.hex} type="button" title={lang === 'so' ? c.so : c.name}
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); onChange?.(i) }}
          className={cn('cursor-pointer rounded-full border-2 transition', value === i ? 'scale-110 border-accent' : 'border-line-strong hover:scale-110')}
          style={{ width: size, height: size, background: `radial-gradient(circle at 35% 30%, #ffffff66, transparent 50%), ${c.hex}` }} aria-label={c.name} />
      ))}
    </div>
  )
}

/* ───────── Product card ───────── */
export function ProductCard({ p, index = 0, className }: { p: Product; index?: number; className?: string }) {
  const L = useL()
  const { wishlist, toggleWish, setQuickView } = useShop()
  const [ci, setCi] = React.useState(0)
  const liked = wishlist.includes(p.id)
  const left = productStock(p)
  const cat = CATS.find((c) => c.key === p.cat)
  const lang = useUI((s) => s.lang)
  return (
    <motion.div initial={{ opacity: 0, y: 30, rotateX: -14 }} whileInView={{ opacity: 1, y: 0, rotateX: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ delay: (index % 8) * 0.05, type: 'spring', stiffness: 120, damping: 18 }} style={{ transformPerspective: 900 }} className={cn('h-full', className)}>
      <Tilt3D max={8} className="rounded-[24px]">
        <div className="slab group relative flex h-full flex-col !rounded-[24px] p-2.5 md:p-3">
          <Link to={`/store/p/${p.slug}`} className="relative block" style={{ transform: 'translateZ(20px)' }}>
            <ProductArt p={p} ci={ci} />
            <TagBadges p={p} className="absolute left-2.5 top-2.5 z-20" />
            {left < 60 && <span className="absolute bottom-2.5 left-2.5 z-20 rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur">{L(`${left} kaliya ayaa haray`, `Only ${left} left`)}</span>}
          </Link>
          <button onClick={() => { toggleWish(p.id); toast(liked ? L('Waa laga saaray jeclaysiga', 'Removed from wishlist') : L('Waa lagu daray jeclaysiga ❤', 'Added to wishlist ❤')) }}
            className={cn('absolute right-5 top-5 z-30 grid size-9 cursor-pointer place-items-center rounded-full border backdrop-blur transition', liked ? 'border-transparent bg-brand-gradient text-white' : 'border-white/20 bg-black/30 text-white hover:bg-black/50')} aria-label="wishlist">
            <motion.span key={String(liked)} initial={{ scale: 0.4 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 12 }}><Heart className={cn('size-4', liked && 'fill-current')} /></motion.span>
          </button>
          <button onClick={() => setQuickView(p.id)} className="absolute right-5 top-16 z-30 hidden size-9 cursor-pointer place-items-center rounded-full border border-white/20 bg-black/30 text-white opacity-0 backdrop-blur transition group-hover:opacity-100 md:grid" aria-label="quick view"><Eye className="size-4" /></button>
          <div className="flex flex-1 flex-col px-1.5 pb-1 pt-3" style={{ transform: 'translateZ(30px)' }}>
            <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-wider text-muted">
              <span className="truncate">{p.brand} · {cat ? cat.name[lang] : ''}</span>
              <span className="flex shrink-0 items-center gap-0.5 text-accent"><Star className="size-3 fill-current" />{p.rating}</span>
            </div>
            <Link to={`/store/p/${p.slug}`} className="mt-1 line-clamp-1 font-display text-[15px] font-bold leading-tight md:text-base">{p.name}</Link>
            <div className="mt-2"><ColorDots p={p} value={ci} onChange={setCi} size={16} /></div>
            <div className="mt-auto flex items-end justify-between gap-2 pt-3">
              <Price usd={p.price} was={p.was} size="md" />
              <button onClick={() => setQuickView(p.id)} className="btn-3d grid size-10 shrink-0 cursor-pointer place-items-center rounded-xl" aria-label={L('Ku dar', 'Add')}><ShoppingBag className="size-4" /></button>
            </div>
          </div>
        </div>
      </Tilt3D>
    </motion.div>
  )
}

export function QtyStepper({ value, onChange, max = 99, size = 'md' }: { value: number; onChange: (n: number) => void; max?: number; size?: 'sm' | 'md' }) {
  const s = size === 'sm' ? 'size-7' : 'size-10'
  return (
    <div className="inline-flex items-center gap-1 rounded-2xl border border-line bg-surface-3 p-1 shadow-[inset_0_2px_4px_rgba(0,0,0,.15)]">
      <button type="button" onClick={() => onChange(Math.max(0, value - 1))} className={cn(s, 'grid cursor-pointer place-items-center rounded-xl hover:bg-surface-2')} aria-label="minus"><Minus className="size-3.5" /></button>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={value} initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 10, opacity: 0 }} className="mono w-7 text-center text-sm font-black">{value}</motion.span>
      </AnimatePresence>
      <button type="button" onClick={() => onChange(Math.min(max, value + 1))} className={cn(s, 'grid cursor-pointer place-items-center rounded-xl hover:bg-surface-2')} aria-label="plus"><Plus className="size-3.5" /></button>
    </div>
  )
}

/* ───────── Payment logo chip ───────── */
export function PayChip({ name, color, color2, className, small }: { name: string; color: string; color2: string; className?: string; small?: boolean }) {
  return (
    <span className={cn('inline-flex items-center justify-center rounded-lg font-display font-black tracking-tight text-white', small ? 'h-6 px-2 text-[10px]' : 'h-8 px-3 text-xs', className)}
      style={{ background: `linear-gradient(145deg, ${color}, ${color2})`, boxShadow: `inset 0 1px 0 rgba(255,255,255,.35), 0 2px 0 ${color2}` }}>
      {name}
    </span>
  )
}

export function SectionTitle({ eyebrow, title, action, className }: { eyebrow?: React.ReactNode; title: React.ReactNode; action?: React.ReactNode; className?: string }) {
  return (
    <div className={cn('mb-6 flex items-end justify-between gap-4', className)}>
      <div>
        {eyebrow && <div className="mb-2 flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[.2em] text-accent"><Zap className="size-3.5" />{eyebrow}</div>}
        <h2 className="font-display text-3xl font-black leading-none tracking-tight md:text-5xl">{title}</h2>
      </div>
      {action}
    </div>
  )
}

export function Empty({ icon, title, sub, action }: { icon: React.ReactNode; title: string; sub?: string; action?: React.ReactNode }) {
  return (
    <div className="grid place-items-center py-16 text-center">
      <motion.div initial={{ rotateY: -90, scale: 0.6 }} animate={{ rotateY: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 120 }} className="cube float-y size-20 !rounded-3xl [&_svg]:size-9" style={{ transformPerspective: 600 }}>{icon}</motion.div>
      <h3 className="mt-6 font-display text-2xl font-bold">{title}</h3>
      {sub && <p className="mt-2 max-w-sm text-sm text-muted">{sub}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}
