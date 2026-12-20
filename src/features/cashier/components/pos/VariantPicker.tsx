import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Minus, Plus, ShoppingCart, Store } from 'lucide-react'
import { Dialog } from '@cashier/components/ui/overlays'
import { Badge, Button } from '@cashier/components/ui/primitives'
import { Barcode } from '@cashier/components/three/extra'
import { branches, type Product } from '@cashier/data/mock'
import { useL } from '@cashier/i18n'
import { cn, fmtUSD } from '@cashier/lib/utils'

export const SWATCH: Record<string, string> = { Black: '#1a1a1a', White: '#f4f1ec', Navy: '#1f2f5c', Brown: '#6b3f22', Red: '#c4141c', Grey: '#8a8a8a', Beige: '#d8c4a4', Olive: '#5b6b2f' }

export function ProductArt({ p, size = 64, className, emoji }: { p: Pick<Product, 'emoji' | 'hue'>; size?: number; className?: string; emoji?: number }) {
  return (
    <div className={cn('relative grid shrink-0 place-items-center rounded-2xl', className)} style={{ width: size, height: size, background: `radial-gradient(circle at 30% 25%, hsl(${p.hue + 25} 95% 62% / .55), transparent 60%), linear-gradient(150deg, hsl(${p.hue + 8} 70% 22%), hsl(${p.hue} 80% 10%))`, boxShadow: 'inset 0 1px 0 rgba(255,255,255,.18), 0 1px 0 rgba(0,0,0,.4), 0 2px 0 rgba(0,0,0,.35), 0 3px 0 rgba(0,0,0,.3), 0 10px 18px -8px rgba(188,0,7,.6)' }}>
      <span style={{ fontSize: emoji ?? size * 0.5, filter: 'drop-shadow(0 6px 6px rgba(0,0,0,.45))', transform: 'translateZ(20px) rotate(-8deg)' }}>{p.emoji}</span>
    </div>
  )
}

export function VariantPicker({ product: p, branch, open, onOpenChange, onAdd }: { product: Product | null; branch: string; open: boolean; onOpenChange: (v: boolean) => void; onAdd: (variantSku: string, qty: number) => void }) {
  const L = useL()
  const [color, setColor] = useState('')
  const [size, setSize] = useState('')
  const [qty, setQty] = useState(1)
  useEffect(() => { if (p) { setColor(p.colors[0]!); setSize(''); setQty(1) } }, [p])
  const v = useMemo(() => p?.variants.find((x) => x.color === color && x.size === size), [p, color, size])
  if (!p) return null
  const here = (sz: string) => p.variants.find((x) => x.color === color && x.size === sz)?.stock[branch] ?? 0
  const elsewhere = v ? branches.filter((b) => b.id !== branch && (v.stock[b.id] ?? 0) > 0) : []
  return (
    <Dialog open={open} onOpenChange={onOpenChange} title={p.name} description={`${p.brand} · ${p.sku}`} icon={<span className="text-xl">{p.emoji}</span>} className="max-w-2xl"
      footer={<>
        <div className="mr-auto flex items-center gap-2 rounded-xl border border-line bg-surface-3 p-1">
          <Button size="icon-sm" variant="ghost" onClick={() => setQty(Math.max(1, qty - 1))}><Minus /></Button>
          <span className="mono w-8 text-center text-lg font-bold">{qty}</span>
          <Button size="icon-sm" variant="ghost" onClick={() => setQty(qty + 1)}><Plus /></Button>
        </div>
        <Button variant="primary" size="lg" disabled={!v || (v.stock[branch] ?? 0) < qty} onClick={() => { if (v) { onAdd(v.sku, qty); onOpenChange(false) } }}><ShoppingCart />{L('Ku dar gaadhiga', 'Add to cart')} · {fmtUSD(p.price * qty, 2)}</Button>
      </>}>
      <div className="grid gap-6 md:grid-cols-[180px_1fr]">
        <div className="space-y-3">
          <motion.div initial={{ rotateY: -30 }} animate={{ rotateY: 0 }} style={{ transformPerspective: 600 }}><ProductArt p={p} size={180} className="!rounded-[28px]" /></motion.div>
          <div className="mono text-center text-3xl font-extrabold text-gradient">{fmtUSD(p.price, 2)}</div>
          {v && <div className="rounded-xl bg-white p-2"><Barcode value={v.barcode} height={34} /></div>}
        </div>
        <div className="space-y-5">
          <div>
            <div className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">{L('Midabka', 'Colour')}</div>
            <div className="flex flex-wrap gap-2">
              {p.colors.map((c) => (
                <button key={c} onClick={() => { setColor(c); setSize('') }} className={cn('flex h-10 items-center gap-2 rounded-xl border px-3 text-sm font-semibold cursor-pointer transition', color === c ? 'border-accent bg-accent/10 shadow-[0_0_0_3px_rgba(252,131,33,.15)]' : 'border-line bg-surface-3 hover:border-line-strong')}>
                  <span className="size-4 rounded-full ring-2 ring-white/20" style={{ background: SWATCH[c] ?? '#888' }} />{c}
                </button>
              ))}
            </div>
          </div>
          <div>
            <div className="mb-2 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-muted"><span>{L('Cabbirka', 'Size')}</span><span className="normal-case tracking-normal">{L('Stock-ga laantan', 'Stock at this branch')}</span></div>
            <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-6" style={{ perspective: 500 }}>
              {p.sizes.map((sz) => {
                const n = here(sz)
                const on = size === sz
                return (
                  <motion.button key={sz} whileTap={{ y: 3 }} disabled={n === 0} onClick={() => setSize(sz)}
                    className={cn('relative flex h-16 flex-col items-center justify-center rounded-2xl border font-bold cursor-pointer transition disabled:cursor-not-allowed disabled:opacity-35',
                      on ? 'border-transparent bg-brand-gradient text-white shadow-[inset_0_1px_0_rgba(255,255,255,.3),0_2px_0_#8f0005,0_3px_0_#7f0005,0_4px_0_#6f0004,0_12px_20px_-8px_rgba(233,67,18,.8)]' : 'border-line bg-surface-3 shadow-[0_2px_0_var(--slab-edge),0_3px_0_var(--slab-edge-2)] hover:border-accent/40')}>
                    <span className="mono text-lg leading-none">{sz}</span>
                    <span className={cn('mono mt-1 text-[10px]', on ? 'text-white/80' : n <= 2 ? 'text-warning' : 'text-muted')}>{n === 0 ? '—' : `${n} ${L('yaal', 'left')}`}</span>
                    {n === 0 && <span className="absolute inset-x-2 top-1/2 h-px -rotate-12 bg-danger" />}
                  </motion.button>
                )
              })}
            </div>
          </div>
          {v && (
            <div className="rounded-2xl border border-line bg-surface-3 p-3">
              <div className="mb-2 flex items-center justify-between"><span className="mono text-xs font-bold">{v.sku}</span><Badge tone={(v.stock[branch] ?? 0) > 2 ? 'success' : 'warning'} dot>{v.stock[branch] ?? 0} {L('laantan', 'here')}</Badge></div>
              <div className="flex flex-wrap gap-1.5">
                {elsewhere.length ? elsewhere.map((b) => <span key={b.id} className="flex items-center gap-1 rounded-lg bg-surface-2 px-2 py-1 text-[11px]"><Store className="size-3 text-accent" />{b.name} <b className="mono">{v.stock[b.id]}</b></span>) : <span className="text-xs text-muted">{L('Laamaha kale kuma jiro', 'Not available in other branches')}</span>}
              </div>
            </div>
          )}
        </div>
      </div>
    </Dialog>
  )
}
