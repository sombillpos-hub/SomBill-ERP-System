import * as React from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import { motion } from 'framer-motion'
import { QRCodeSVG } from 'qrcode.react'
import { toast } from 'sonner'
import { Check, Clock, MapPin, MessageCircle, Phone, Printer, Search, Star, Store, PackageSearch, Truck, Gift, ArrowRight, Package, CreditCard, Home } from 'lucide-react'
import { useL } from '@store/i18n'
import { useUI } from '@store/store/ui'
import { useShop, productById, type Order } from '@store/store/shop'
import { cn } from '@store/lib/utils'
import { BRANCHES, PAYMENTS, TENANT, ZONES, pickRider, type OrderStatus } from '@store/data/store'
import { Avatar } from '@store/components/ui/primitives'
import { ProductFigure } from '@store/components/store/ProductFigure'
import { Empty, PayChip, money, sos } from '@store/components/store/bits'
import { DeliveryMap } from '@store/components/store/visuals'

const fmtTime = (iso?: string) => (iso ? new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : '')
const fmtDate = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })

export function useFlow(o: Order) {
  const L = useL()
  return o.method === 'pickup'
    ? [
        { key: 'placed' as OrderStatus, label: L('Dalabka waa la helay', 'Order placed'), icon: Package },
        { key: 'paid' as OrderStatus, label: o.pay === 'cod' ? L('Bixi marka aad timaado', 'Pay at pickup') : L('Lacagta waa la xaqiijiyay', 'Payment confirmed'), icon: CreditCard },
        { key: 'packed' as OrderStatus, label: L('Waa la diyaariyay', 'Packed'), icon: Package },
        { key: 'ready' as OrderStatus, label: L('Diyaar in la qaado', 'Ready for pickup'), icon: Store },
        { key: 'delivered' as OrderStatus, label: L('Waa la qaatay', 'Collected'), icon: Check },
      ]
    : [
        { key: 'placed' as OrderStatus, label: L('Dalabka waa la helay', 'Order placed'), icon: Package },
        { key: 'paid' as OrderStatus, label: o.pay === 'cod' || o.pay === 'whatsapp' ? L('Waa la xaqiijiyay', 'Confirmed') : L('Lacagta waa la xaqiijiyay', 'Payment confirmed'), icon: CreditCard },
        { key: 'packed' as OrderStatus, label: L('Waa la diyaariyay', 'Packed'), icon: Package },
        { key: 'out' as OrderStatus, label: L('Jidka ayuu ku jiraa', 'Out for delivery'), icon: Truck },
        { key: 'delivered' as OrderStatus, label: L('Waa la gaarsiiyay', 'Delivered'), icon: Home },
      ]
}

function Confetti() {
  const bits = React.useMemo(() => Array.from({ length: 70 }).map((_, i) => ({ x: Math.random() * 100, d: Math.random() * 0.8, r: Math.random() * 720, c: ['var(--t-1)', 'var(--t-3)', '#22D39A', '#5B9BFF', '#FFB547', '#fff'][i % 6], w: 6 + Math.random() * 8 })), [])
  return (
    <div className="pointer-events-none fixed inset-0 z-[70] overflow-hidden">
      {bits.map((b, i) => <motion.span key={i} initial={{ y: -40, x: `${b.x}vw`, rotate: 0, opacity: 1 }} animate={{ y: '105vh', rotate: b.r, opacity: [1, 1, 0] }} transition={{ duration: 2.6 + b.d, delay: b.d, ease: 'easeIn' }} className="absolute top-0 rounded-sm" style={{ width: b.w, height: b.w * 0.45, background: b.c }} />)}
    </div>
  )
}

function OrderView({ o }: { o: Order }) {
  const L = useL()
  const lang = useUI((s) => s.lang)
  const [sp] = useSearchParams()
  const isNew = sp.get('new') === '1'
  const advance = useShop((s) => s.advance)
  const flow = useFlow(o)
  const idx = Math.max(0, flow.findIndex((f) => f.key === o.status))
  const rider = pickRider(o.id.charCodeAt(o.id.length - 1))
  const zone = ZONES.find((z) => z.id === o.zoneId)
  const branch = BRANCHES.find((b) => b.id === o.branch)
  const pay = PAYMENTS.find((p) => p.key === o.pay)!
  const [now, setNow] = React.useState(Date.now())
  React.useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t) }, [])
  // demo: a freshly placed order moves forward on its own
  React.useEffect(() => {
    if (!isNew) return
    const steps: OrderStatus[] = o.method === 'pickup' ? ['packed', 'ready'] : ['packed', 'out']
    const timers = steps.map((s, i) => setTimeout(() => advance(o.id, s), 7000 * (i + 1)))
    if (o.status === 'placed' && (o.pay === 'cod' || o.pay === 'whatsapp')) timers.push(setTimeout(() => advance(o.id, 'paid'), 3000))
    return () => timers.forEach(clearTimeout)
  }, [o.id]) // eslint-disable-line react-hooks/exhaustive-deps
  const outAt = o.times.out ? new Date(o.times.out).getTime() : now
  const progress = o.status === 'out' ? Math.min(0.94, (now - outAt) / (20 * 60_000)) : o.status === 'delivered' ? 1 : 0
  const etaMin = Math.max(1, Math.round(20 - (now - outAt) / 60_000))

  return (
    <section className="mx-auto max-w-[1400px] px-5 pb-20 pt-8 md:px-8">
      {isNew && <Confetti />}
      {isNew && (
        <motion.div initial={{ opacity: 0, scale: 0.9, rotateX: -30 }} animate={{ opacity: 1, scale: 1, rotateX: 0 }} transition={{ type: 'spring', stiffness: 100 }} style={{ transformPerspective: 900 }} className="slab beam mb-8 flex flex-col items-center gap-4 !rounded-[30px] p-6 text-center md:flex-row md:text-left">
          <motion.div initial={{ rotateY: 0 }} animate={{ rotateY: 360 }} transition={{ duration: 1.2, delay: 0.3 }} className="cube c-success size-16 shrink-0 !rounded-2xl [&_svg]:size-8" style={{ transformPerspective: 500 }}><Check strokeWidth={3} /></motion.div>
          <div className="flex-1"><h1 className="font-display text-3xl font-black">{L(`Mahadsanid, ${o.customer.name.split(' ')[0]}! 🎉`, `Thank you, ${o.customer.name.split(' ')[0]}! 🎉`)}</h1><p className="mt-1 text-fg-2">{L('Dalabkaaga waa la helay. Rasiid iyo link raadraac ah ayaa laguugu diray WhatsApp & SMS.', 'Your order is in. A receipt and tracking link were sent to you on WhatsApp & SMS.')}</p></div>
          <div className="flex items-center gap-2 rounded-2xl bg-accent/10 px-4 py-3 text-sm font-bold"><Gift className="size-5 text-accent" />+{o.points} {L('dhibcood', 'points')}</div>
        </motion.div>
      )}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-extrabold uppercase tracking-[.2em] text-accent">{L('Raadraaca dalabka', 'Order tracking')}</div>
          <h2 className="mono mt-1 text-4xl font-black md:text-5xl">{o.id}</h2>
          <p className="mt-1 text-sm text-muted">{fmtDate(o.createdAt)} · {fmtTime(o.createdAt)} · {o.lines.reduce((a, l) => a + l.qty, 0)} {L('xabbo', 'items')} · <b className="mono text-fg">{money(o.total)}</b></p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => window.print()} className="flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-line bg-surface-3 px-4 text-sm font-bold"><Printer className="size-4" />{L('Rasiid', 'Receipt')}</button>
          <a href={`https://wa.me/${TENANT.whatsapp}?text=${encodeURIComponent(`Salaan, su'aal ku saabsan dalabka ${o.id}`)}`} target="_blank" rel="noreferrer" className="wa-fab relative flex h-11 items-center gap-2 rounded-xl px-4 text-sm font-bold text-white"><MessageCircle className="size-4" />{L('Caawimaad', 'Help')}</a>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          {/* status hero */}
          <div className="slab relative overflow-hidden !rounded-[28px] p-5 md:p-6">
            <div className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full opacity-40 blur-3xl" style={{ background: 'radial-gradient(circle, rgb(var(--t2-rgb) / .7), transparent 70%)' }} />
            <div className="relative flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold text-success"><span className="live-dot size-2 rounded-full bg-success text-success" />{L('Toos', 'Live')}</div>
                <div className="mt-1 font-display text-3xl font-black">{flow[idx]!.label}</div>
                <div className="text-sm text-muted">
                  {o.status === 'out' ? L(`Wuxuu gaarayaa qiyaastii ${etaMin} daqiiqo`, `Arriving in about ${etaMin} min`) : o.status === 'ready' ? L(`Kaga qaado ${branch?.name} — tus QR-ka`, `Collect at ${branch?.name} — show the QR`) : o.status === 'delivered' ? L('Waad ku mahadsan tahay dalabkaaga!', 'Thanks for shopping with us!') : L('Waxaan diyaarinaynaa dalabkaaga', 'We are preparing your order')}
                </div>
              </div>
              {o.status === 'out' && <div className="text-center"><div className="mono text-5xl font-black text-gradient">{etaMin}</div><div className="text-[10px] font-bold uppercase tracking-widest text-muted">{L('daqiiqo', 'min')}</div></div>}
            </div>
            {/* 3D step rail */}
            <div className="relative mt-8">
              <div className="absolute left-[10%] right-[10%] top-5 h-2 rounded-full bg-surface-3 shadow-[inset_0_2px_4px_rgba(0,0,0,.3)]" />
              <motion.div className="absolute left-[10%] top-5 h-2 rounded-full bg-brand-gradient shadow-[0_0_14px_rgb(var(--t3-rgb)/.6)]" initial={{ width: 0 }} animate={{ width: `${(idx / (flow.length - 1)) * 80}%` }} transition={{ type: 'spring', stiffness: 50 }} />
              <div className="relative grid grid-cols-5">
                {flow.map((f, i) => {
                  const done = i <= idx
                  return (
                    <div key={f.key} className="flex flex-col items-center text-center">
                      <motion.div animate={i === idx ? { y: [0, -5, 0] } : {}} transition={{ repeat: Infinity, duration: 1.6 }} className={cn('cube grid size-12 !rounded-2xl [&_svg]:size-5', !done && 'opacity-40 grayscale', i < idx && 'c-success')}><f.icon /></motion.div>
                      <div className={cn('mt-2 text-[10px] font-bold leading-tight sm:text-xs', done ? 'text-fg' : 'text-muted')}>{f.label}</div>
                      <div className="mono text-[10px] text-muted">{fmtTime(o.times[f.key])}</div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          {o.method === 'delivery' ? (
            <div className="slab !rounded-[28px] p-4">
              <div className="flex items-center justify-between px-2 pb-2"><div className="flex items-center gap-2 text-sm font-bold"><MapPin className="size-4 text-accent" />{zone?.name}, {zone?.city}</div><span className="text-xs text-muted">{branch?.name} → {L('gurigaaga', 'your door')}</span></div>
              <div className="overflow-hidden rounded-2xl bg-surface-3"><DeliveryMap progress={progress} from={branch?.name ?? ''} to={zone?.name ?? ''} /></div>
              {(o.status === 'out' || o.status === 'delivered') && (
                <div className="mt-4 flex items-center gap-3 rounded-2xl bg-surface-3 p-3">
                  <Avatar name={rider.name} hue={rider.hue} size={46} />
                  <div className="flex-1"><div className="font-bold">{rider.name}</div><div className="flex items-center gap-2 text-xs text-muted"><Star className="size-3 fill-accent text-accent" />{rider.rating} · <span className="mono">{rider.bike}</span> · 🛵</div></div>
                  <a href={`tel:${rider.phone.replace(/\s/g, '')}`} className="grid size-11 place-items-center rounded-xl bg-success text-white shadow-[0_3px_0_#0B7A55]" aria-label="call"><Phone className="size-5" /></a>
                  <a href={`https://wa.me/${rider.phone.replace(/\D/g, '')}`} target="_blank" rel="noreferrer" className="wa-fab relative grid size-11 place-items-center rounded-xl text-white" aria-label="whatsapp"><MessageCircle className="size-5" /></a>
                </div>
              )}
            </div>
          ) : (
            <div className="slab grid items-center gap-6 !rounded-[28px] p-6 md:grid-cols-[auto_1fr]">
              <div className="mx-auto rounded-2xl bg-white p-3 shadow-[0_4px_0_var(--slab-edge),0_20px_30px_-10px_rgba(0,0,0,.5)]"><QRCodeSVG value={`sombill://pickup/${TENANT.slug}/${o.id}`} size={150} fgColor="#1C0F0C" /></div>
              <div>
                <div className="text-xs font-bold uppercase tracking-widest text-accent">{L('Koodhka ka qaadashada', 'Pickup code')}</div>
                <div className="mono mt-1 text-4xl font-black">{o.id.slice(-4)}</div>
                <div className="mt-3 font-display text-xl font-bold">{branch?.name}</div>
                <div className="text-sm text-muted">{branch?.area[lang]} · {branch?.hours[lang]}</div>
                <p className="mt-3 text-sm text-fg-2">{L('Khasnajiga u tus QR-kan — POS-ka ayaa si toos ah u furaya dalabkaaga.', 'Show this QR to the cashier — the POS opens your order instantly.')}</p>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="slab !rounded-[28px] p-5">
            <h3 className="mb-4 font-display text-lg font-bold">{L('Alaabta', 'Items')}</h3>
            <div className="space-y-3">
              {o.lines.map((l, i) => { const p = productById(l.pid); const c = p.colors[l.ci]!; return (
                <Link to={`/store/p/${p.slug}`} key={i} className="flex items-center gap-3">
                  <div className="grid size-16 shrink-0 place-items-center rounded-xl bg-surface-3"><ProductFigure kind={p.kind} color={c.hex} className="w-[88%]" /></div>
                  <div className="min-w-0 flex-1"><div className="truncate font-bold">{p.name}</div><div className="text-xs text-muted">{lang === 'so' ? c.so : c.name} · {l.size} · ×{l.qty}</div></div>
                  <span className="mono font-black">{money(l.price * l.qty)}</span>
                </Link>
              ) })}
            </div>
            <div className="mt-4 space-y-1.5 border-t border-line pt-4 text-sm">
              <div className="flex justify-between"><span className="text-muted">{L('Wadarta hoose', 'Subtotal')}</span><span className="mono">{money(o.subtotal)}</span></div>
              {o.discount > 0 && <div className="flex justify-between text-success"><span>{L('Dhimis', 'Discount')}</span><span className="mono">−{money(o.discount)}</span></div>}
              <div className="flex justify-between"><span className="text-muted">{o.method === 'pickup' ? L('Ka qaadasho', 'Pickup') : L('Keenis', 'Delivery')}</span><span className="mono">{o.fee ? money(o.fee) : L('Bilaash', 'Free')}</span></div>
              <div className="flex justify-between pt-2 text-base font-black"><span>{L('Wadarta', 'Total')}</span><span className="mono">{money(o.total)}</span></div>
              <div className="text-right text-[11px] text-muted">≈ {sos(o.total)}</div>
            </div>
          </div>
          <div className="slab !rounded-[28px] p-5 text-sm">
            <div className="flex items-center justify-between"><span className="text-muted">{L('Lacag-bixin', 'Payment')}</span><PayChip name={pay.name[lang]} color={pay.color} color2={pay.color2} small /></div>
            {o.payRef && <div className="mt-2 flex justify-between"><span className="text-muted">{L('Tixraac', 'Reference')}</span><span className="mono font-bold">{o.payRef}</span></div>}
            <div className="mt-2 flex justify-between"><span className="text-muted">{L('Xaalad', 'Status')}</span><span className={cn('font-bold', o.paid || o.status !== 'placed' ? 'text-success' : 'text-warning')}>{o.paid ? L('La bixiyay', 'Paid') : o.pay === 'cod' ? L('Bixi marka la keeno', 'Pay on delivery') : L('Sugaya xaqiijin', 'Awaiting confirmation')}</span></div>
            {o.address && <div className="mt-3 flex gap-2 border-t border-line pt-3"><MapPin className="mt-0.5 size-4 shrink-0 text-accent" /><span>{o.address}{o.landmark && <span className="block text-xs text-muted">{o.landmark}</span>}</span></div>}
            <div className="mt-3 flex gap-2 border-t border-line pt-3"><Phone className="mt-0.5 size-4 shrink-0 text-accent" /><span>{o.customer.name} · <span className="mono">{o.customer.phone}</span></span></div>
          </div>
          <p className="mono text-center text-[11px] text-muted">GET /api/store/hodan-fashion/orders/{o.id}</p>
        </div>
      </div>
    </section>
  )
}

export function OrderPage() {
  const { id = '' } = useParams()
  const L = useL()
  const o = useShop((s) => s.orders.find((x) => x.id === id))
  if (!o) return <section className="mx-auto max-w-3xl px-5 py-16"><Empty icon={<PackageSearch />} title={L('Dalabkan lama helin', 'Order not found')} sub={id} action={<Link to="/store/track" className="btn-3d inline-flex h-11 items-center rounded-xl px-5 font-bold">{L('Raadi dalab', 'Find an order')}</Link>} /></section>
  return <OrderView o={o} />
}

export default function TrackPage() {
  const L = useL()
  const nav = useNavigate()
  const orders = useShop((s) => s.orders)
  const [id, setId] = React.useState('')
  const [phone, setPhone] = React.useState('')
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const o = orders.find((x) => x.id.toLowerCase() === id.trim().toLowerCase())
    if (!o) return toast.error(L('Lambarka dalabka lama helin', 'Order number not found'))
    if (phone && o.customer.phone.replace(/\D/g, '').slice(-4) !== phone.replace(/\D/g, '').slice(-4)) return toast.error(L('Telefoonku ma waafaqsana', 'Phone does not match'))
    nav(`/store/order/${o.id}`)
  }
  return (
    <section className="relative mx-auto max-w-[1400px] px-5 pb-20 pt-10 md:px-8">
      <div className="spot-hero" />
      <div className="mx-auto max-w-2xl text-center">
        <motion.div initial={{ rotateY: -90 }} animate={{ rotateY: 0 }} className="cube mx-auto size-20 !rounded-3xl [&_svg]:size-9" style={{ transformPerspective: 600 }}><PackageSearch /></motion.div>
        <h1 className="mt-6 font-display text-5xl font-black md:text-6xl"><span className="extrude">{L('Raadraac ', 'Track ')}</span><span className="extrude-brand">{L('dalabkaaga', 'your order')}</span></h1>
        <p className="mt-3 text-fg-2">{L('Geli lambarka dalabka (SB-…) iyo telefoonka aad ku dalbatay.', 'Enter your order number (SB-…) and the phone you ordered with.')}</p>
        <form onSubmit={submit} className="slab beam mt-8 grid gap-3 !rounded-[26px] p-4 sm:grid-cols-[1fr_1fr_auto]">
          <input value={id} onChange={(e) => setId(e.target.value)} placeholder="SB-260431" className="mono h-12 rounded-2xl border border-line bg-surface-3 px-4 uppercase outline-none focus:border-accent/60" />
          <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+252 61 …" className="mono h-12 rounded-2xl border border-line bg-surface-3 px-4 outline-none focus:border-accent/60" />
          <button className="btn-3d inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl px-6 font-bold"><Search className="size-4" />{L('Raadi', 'Track')}</button>
        </form>
      </div>
      <div className="mx-auto mt-12 max-w-3xl">
        <h2 className="mb-4 flex items-center gap-2 font-display text-xl font-bold"><Clock className="size-5 text-accent" />{L('Dalabyadii qalabkan', 'Orders on this device')}</h2>
        <div className="space-y-3">
          {orders.map((o) => <OrderRow key={o.id} o={o} />)}
        </div>
      </div>
    </section>
  )
}

export function OrderRow({ o }: { o: Order }) {
  const L = useL()
  const flow = useFlow(o)
  const idx = Math.max(0, flow.findIndex((f) => f.key === o.status))
  const p = productById(o.lines[0]!.pid)
  const live = o.status !== 'delivered' && o.status !== 'cancelled'
  return (
    <Link to={`/store/order/${o.id}`} className="slab group flex items-center gap-4 !rounded-2xl p-3 transition hover:-translate-y-0.5">
      <div className="relative grid size-16 shrink-0 place-items-center rounded-xl bg-surface-3"><ProductFigure kind={p.kind} color={p.colors[o.lines[0]!.ci]!.hex} className="w-[88%]" />{o.lines.length > 1 && <span className="mono absolute -right-1.5 -top-1.5 rounded-full bg-accent px-1.5 text-[10px] font-black text-white">+{o.lines.length - 1}</span>}</div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2"><span className="mono font-black">{o.id}</span>{live && <span className="flex items-center gap-1 rounded-full bg-success/12 px-2 py-0.5 text-[10px] font-bold text-success"><span className="live-dot size-1.5 rounded-full bg-success text-success" />{L('Firfircoon', 'Live')}</span>}</div>
        <div className="text-xs text-muted">{fmtDate(o.createdAt)} · {o.method === 'pickup' ? L('Ka qaadasho', 'Pickup') : L('Keenis', 'Delivery')}</div>
        <div className="mt-2 flex gap-1">{flow.map((f, i) => <span key={f.key} className={cn('h-1.5 flex-1 rounded-full', i <= idx ? 'bg-brand-gradient' : 'bg-surface-3')} />)}</div>
      </div>
      <div className="text-right"><div className="mono font-black">{money(o.total)}</div><div className="text-[11px] font-bold text-accent">{flow[idx]!.label}</div></div>
      <ArrowRight className="size-4 text-muted transition group-hover:translate-x-1 group-hover:text-accent" />
    </Link>
  )
}
