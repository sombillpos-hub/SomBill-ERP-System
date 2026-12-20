import * as React from 'react'
import { Link, useParams } from 'react-router'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { ArrowLeft, Check, MessageCircle, ShieldCheck, Star, Truck } from 'lucide-react'
import { useL } from '@website/i18n'
import { useUI } from '@website/store/ui'
import { cn } from '@website/lib/utils'
import { useProduct } from '@website/lib/api'
import { CONTACT } from '@website/data/site'
import { Tilt3D } from '@website/components/three'
import { ProductArt } from './Collection'

export default function ProductPage() {
  const { id = '' } = useParams()
  const L = useL()
  const lang = useUI((s) => s.lang)
  const { data: p, isLoading, isError } = useProduct(id)
  const [size, setSize] = React.useState<string | null>(null)
  const [color, setColor] = React.useState(0)
  const [qty, setQty] = React.useState(1)

  if (isLoading) return <div className="grid min-h-[80vh] place-items-center"><div className="size-14 animate-spin rounded-2xl border-4 border-accent/30 border-t-accent" /></div>
  if (isError || !p) return <div className="grid min-h-[80vh] place-items-center text-center"><div><div className="font-display text-4xl font-black">404</div><Link to="/collection" className="mt-4 inline-block text-accent">{L('Ku noqo alaabta', 'Back to collection')}</Link></div></div>

  const wa = `https://wa.me/${CONTACT.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(`Salaan, waxaan rabaa: ${p.name} (${p.id}) · ${size ?? '-'} · x${qty}`)}`
  return (
    <section className="relative mx-auto max-w-[1320px] px-5 pb-24 pt-32 md:px-8 md:pt-40">
      <Link to="/collection" className="inline-flex items-center gap-2 text-sm font-bold text-muted hover:text-fg"><ArrowLeft className="size-4" />{L('Dib u noqo', 'Back')}</Link>
      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        <motion.div initial={{ opacity: 0, rotateY: -20 }} animate={{ opacity: 1, rotateY: 0 }} style={{ transformPerspective: 1200 }}><Tilt3D max={12}><div className="slab !rounded-[30px] p-4"><ProductArt p={p} big /></div></Tilt3D></motion.div>
        <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}>
          <div className="text-xs font-bold uppercase tracking-[.2em] text-accent">{p.cat} · <span className="mono">{p.id.toUpperCase()}</span></div>
          <h1 className="mt-2 font-display text-5xl font-black leading-none">{p.name}</h1>
          <div className="mt-3 flex items-center gap-2 text-sm"><div className="flex text-accent">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className={cn('size-4', i < Math.round(p.rating) && 'fill-current')} />)}</div><span className="text-muted">{p.rating} · 128 {L('faallo', 'reviews')}</span></div>
          <div className="mono mt-6 flex items-end gap-3"><span className="text-5xl font-black text-gradient">${p.price}</span>{p.was && <span className="mb-1 text-lg text-muted line-through">${p.was}</span>}</div>
          <p className="mt-5 text-lg text-fg-2">{p.desc[lang]}</p>
          <div className="mt-6">
            <div className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">{L('Midab', 'Colour')}</div>
            <div className="flex gap-2">{p.colors.map((c, i) => <button key={c} onClick={() => setColor(i)} className={cn('size-9 cursor-pointer rounded-full border-2 transition', color === i ? 'scale-110 border-accent' : 'border-line')} style={{ background: c }} aria-label={c} />)}</div>
          </div>
          <div className="mt-6">
            <div className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">{L('Cabbir', 'Size')}</div>
            <div className="flex flex-wrap gap-2">{p.sizes.map((s) => <button key={s} onClick={() => setSize(s)} className={cn('key-3d !h-11 cursor-pointer', size === s && 'on')}>{s}</button>)}</div>
          </div>
          <div className="mt-6 flex items-center gap-3">
            <div className="flex items-center gap-2 rounded-2xl border border-line bg-surface-3 p-1"><button onClick={() => setQty(Math.max(1, qty - 1))} className="size-10 cursor-pointer rounded-xl font-bold hover:bg-surface-2">−</button><span className="mono w-8 text-center font-black">{qty}</span><button onClick={() => setQty(qty + 1)} className="size-10 cursor-pointer rounded-xl font-bold hover:bg-surface-2">+</button></div>
            <span className="text-sm text-muted">{p.stock} {L('stock-ga ku jira', 'in stock')}</span>
          </div>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href={wa} target="_blank" rel="noreferrer" onClick={(e) => { if (!size) { e.preventDefault(); toast.error(L('Fadlan dooro cabbir', 'Please choose a size')) } }} className="wa-fab relative inline-flex h-14 flex-1 items-center justify-center gap-2 rounded-2xl font-extrabold text-white"><MessageCircle className="size-5" />{L('Ku dalbo WhatsApp', 'Order on WhatsApp')}</a>
          </div>
          <div className="mt-6 grid grid-cols-3 gap-2 text-xs">
            {[[Truck, L('Keenis Muqdisho', 'Mogadishu delivery')], [ShieldCheck, L('Asal la hubo', 'Genuine')], [Check, L('Celin 7 maalmood', '7-day returns')]].map(([I, t], i) => { const Icon = I as React.ElementType; return <div key={i} className="slab-flat flex items-center gap-2 p-3 font-semibold"><Icon className="size-4 text-accent" />{t as string}</div> })}
          </div>
          <p className="mono mt-6 text-[11px] text-muted">GET /api/public/products/{p.id}</p>
        </motion.div>
      </div>
    </section>
  )
}
