import * as React from 'react'
import { Link, useNavigate } from 'react-router'
import { motion, AnimatePresence } from 'framer-motion'
import { toast } from 'sonner'
import { ArrowLeft, ArrowRight, Check, Lock, MapPin, MessageCircle, Phone, ShoppingBag, Store, Tag, Truck, User, Gift, Clock, ShieldCheck } from 'lucide-react'
import { useL } from '@store/i18n'
import { useUI } from '@store/store/ui'
import { useShop, cartTotals, productById, COUPONS } from '@store/store/shop'
import { cn } from '@store/lib/utils'
import { orderSchema } from '@store/lib/api'
import { BRANCHES, PAYMENTS, TENANT, ZONES, variantStock, type Loc, type PayKey } from '@store/data/store'
import { Dialog } from '@store/components/ui/overlays'
import { ProductFigure } from '@store/components/store/ProductFigure'
import { Empty, PayChip, Price, money, sos } from '@store/components/store/bits'
import { FreeDeliveryMeter, waOrderLink } from '@store/components/store/overlays'
import { PayPhone } from '@store/components/store/PayPhone'

const inputCls = 'h-12 w-full rounded-2xl border border-line bg-surface-3 px-4 text-sm outline-none transition focus:border-accent/60 focus:ring-4 focus:ring-accent/10 shadow-[inset_0_2px_4px_rgba(0,0,0,.12)]'

function Step({ n, title, done, active, children, onEdit, summary }: { n: number; title: string; done: boolean; active: boolean; children: React.ReactNode; onEdit: () => void; summary?: React.ReactNode }) {
  const L = useL()
  return (
    <motion.div layout className={cn('slab !rounded-[26px] p-5 md:p-6', active && 'beam')}>
      <div className="flex items-center gap-3">
        <motion.div animate={{ rotateY: done ? 360 : 0 }} transition={{ duration: 0.6 }} className={cn('cube grid size-10 !rounded-xl font-display text-base font-black', done && 'c-success', !done && !active && 'opacity-50 grayscale')} style={{ transformPerspective: 400 }}>{done ? <Check className="size-5" /> : n}</motion.div>
        <h2 className="flex-1 font-display text-xl font-bold">{title}</h2>
        {done && !active && <button onClick={onEdit} className="cursor-pointer text-sm font-bold text-accent">{L('Beddel', 'Edit')}</button>}
      </div>
      {done && !active && summary && <div className="mt-3 pl-[52px] text-sm text-fg-2">{summary}</div>}
      <AnimatePresence initial={false}>
        {active && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden"><div className="pt-5">{children}</div></motion.div>}
      </AnimatePresence>
    </motion.div>
  )
}

export default function CheckoutPage() {
  const L = useL()
  const lang = useUI((s) => s.lang)
  const nav = useNavigate()
  const { cart, coupon, setCoupon, customer, addresses, placeOrder, clearCart, login } = useShop()
  const [step, setStep] = React.useState(1)
  const [name, setName] = React.useState(customer?.name ?? '')
  const [phone, setPhone] = React.useState(customer?.phone ?? '+252 61 ')
  const [email, setEmail] = React.useState(customer?.email ?? '')
  const [method, setMethod] = React.useState<'delivery' | 'pickup'>('delivery')
  const [zoneId, setZoneId] = React.useState(addresses[0]?.zoneId ?? 'mg-0')
  const [address, setAddress] = React.useState(addresses[0]?.details ?? '')
  const [landmark, setLandmark] = React.useState(addresses[0]?.landmark ?? '')
  const [slot, setSlot] = React.useState<'asap' | 'evening' | 'tomorrow'>('asap')
  const [branch, setBranch] = React.useState<Loc>('hq')
  const [pay, setPay] = React.useState<PayKey>('evc')
  const [wallet, setWallet] = React.useState(customer?.phone ?? '+252 61 ')
  const [code, setCode] = React.useState('')
  const [paying, setPaying] = React.useState(false)
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const t = cartTotals(cart, coupon, method, zoneId)
  const zone = ZONES.find((z) => z.id === zoneId)!

  React.useEffect(() => { if (customer) { setName(customer.name); setPhone(customer.phone); setWallet(customer.phone) } }, [customer])

  if (!cart.length) return <section className="mx-auto max-w-3xl px-5 py-16"><Empty icon={<ShoppingBag />} title={L('Gaadhigu waa madhan yahay', 'Your bag is empty')} sub={L('Ku dar alaab si aad u dalbato.', 'Add something to check out.')} action={<Link to="/store/shop" className="btn-3d inline-flex h-11 items-center rounded-xl px-5 font-bold">{L('Dukaanka', 'Go shopping')}</Link>} /></section>

  const branchHas = (b: Loc) => cart.every((l) => variantStock(productById(l.pid), l.ci, l.size, b) >= l.qty)
  const v1 = () => {
    const e: Record<string, string> = {}
    if (name.trim().length < 3) e.name = L('Geli magacaaga oo buuxa', 'Enter your full name')
    if (!/^\+?[0-9 ]{9,16}$/.test(phone.trim()) || phone.replace(/\D/g, '').length < 9) e.phone = L('Lambar sax ah geli (+252…)', 'Enter a valid number (+252…)')
    if (email && !/\S+@\S+\.\S+/.test(email)) e.email = L('Email sax ma aha', 'Invalid email')
    setErrors(e); if (!Object.keys(e).length) { setStep(2); if (!customer) login({ name, phone, email }) }
  }
  const v2 = () => {
    const e: Record<string, string> = {}
    if (method === 'delivery' && address.trim().length < 6) e.address = L('Faahfaahi cinwaanka (xaafad, waddo, guri)', 'Describe the address (area, street, house)')
    setErrors(e); if (!Object.keys(e).length) setStep(3)
  }
  const finish = (paid: boolean, payRef?: string) => {
    const payload = { customer: { name, phone, email }, method, zoneId, address, branch: method === 'pickup' ? branch : zone.from, pay, lines: cart.map(({ pid, ci, size, qty }) => ({ pid, ci, size, qty })) }
    const parsed = orderSchema.safeParse(payload)
    if (!parsed.success) { toast.error(L('Fadlan hubi xogta', 'Please check your details')); return }
    const o = placeOrder({
      lines: cart.map((l) => ({ pid: l.pid, ci: l.ci, size: l.size, qty: l.qty, price: productById(l.pid).price })), subtotal: t.subtotal, discount: t.discount, fee: t.fee, total: t.total,
      method, zoneId: method === 'delivery' ? zoneId : undefined, branch: method === 'pickup' ? branch : zone.from, address: method === 'delivery' ? `${zone.name}, ${zone.city} — ${address}` : undefined, landmark,
      pay, payRef, paid, customer: { name, phone }, points: Math.floor(t.total),
    })
    clearCart()
    nav(`/store/order/${o.id}?new=1`)
  }
  const placeNow = () => {
    if (pay === 'evc' || pay === 'zaad' || pay === 'edahab') {
      if (wallet.replace(/\D/g, '').length < 9) return setErrors({ wallet: L('Lambarka wallet-ka geli', 'Enter the wallet number') })
      setPaying(true)
    } else if (pay === 'whatsapp') {
      const link = waOrderLink(cart.map((l) => { const p = productById(l.pid); const c = p.colors[l.ci]!; return { name: p.name, variant: `${lang === 'so' ? c.so : c.name} / ${l.size}`, qty: l.qty, price: p.price } }),
        [`Wadar: ${money(t.total)}`, method === 'pickup' ? `Ka qaadasho: ${BRANCHES.find((b) => b.id === branch)!.name}` : `Keenis: ${zone.name}, ${zone.city} — ${address}`, `Magac: ${name} · ${phone}`])
      window.open(link, '_blank')
      finish(false)
    } else finish(false)
  }

  const summaryPay = PAYMENTS.find((p) => p.key === pay)!

  return (
    <section className="mx-auto max-w-[1400px] px-5 pb-24 pt-6 md:px-8">
      <Link to="/store/cart" className="inline-flex items-center gap-2 text-sm font-bold text-muted hover:text-fg"><ArrowLeft className="size-4" />{L('Gaadhiga', 'Back to bag')}</Link>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-4xl font-black md:text-6xl"><span className="extrude">{L('Dhammaystir ', 'Secure ')}</span><span className="extrude-brand">{L('dalabka', 'checkout')}</span></h1>
        <div className="flex items-center gap-2 text-xs font-bold text-success"><Lock className="size-4" />{L('Xog sir ah · SSL', 'Encrypted · SSL')}</div>
      </div>
      {/* 3D progress rail */}
      <div className="mt-6 flex items-center gap-2">
        {[L('Xiriir', 'Contact'), L('Helitaan', 'Delivery'), L('Lacag-bixin', 'Payment')].map((s, i) => (
          <React.Fragment key={s}>
            <div className={cn('flex items-center gap-2 text-xs font-bold', step > i ? 'text-fg' : 'text-muted')}><span className={cn('grid size-6 place-items-center rounded-full text-[10px]', step > i + 1 ? 'bg-success text-white' : step === i + 1 ? 'bg-brand-gradient text-white' : 'bg-surface-3')}>{step > i + 1 ? '✓' : i + 1}</span><span className="hidden sm:inline">{s}</span></div>
            {i < 2 && <div className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-surface-3"><motion.div className="h-full bg-brand-gradient" animate={{ width: step > i + 1 ? '100%' : '0%' }} /></div>}
          </React.Fragment>
        ))}
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_420px]">
        <div className="space-y-5">
          <Step n={1} title={L('Xogtaada', 'Your details')} done={step > 1} active={step === 1} onEdit={() => setStep(1)} summary={<span className="flex flex-wrap items-center gap-3"><User className="size-4 text-accent" />{name}<Phone className="size-4 text-accent" />{phone}</span>}>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2"><label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted">{L('Magaca oo buuxa', 'Full name')}</label><input value={name} onChange={(e) => setName(e.target.value)} className={inputCls} placeholder="Hamdi Yuusuf" />{errors.name && <p className="mt-1 text-xs text-danger">{errors.name}</p>}</div>
              <div><label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted">{L('Telefoon (WhatsApp)', 'Phone (WhatsApp)')}</label><input value={phone} onChange={(e) => setPhone(e.target.value)} className={cn(inputCls, 'mono')} inputMode="tel" />{errors.phone && <p className="mt-1 text-xs text-danger">{errors.phone}</p>}</div>
              <div><label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted">Email <span className="normal-case text-muted">({L('ikhtiyaari', 'optional')})</span></label><input value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} placeholder="you@mail.so" />{errors.email && <p className="mt-1 text-xs text-danger">{errors.email}</p>}</div>
            </div>
            <p className="mt-3 flex items-center gap-2 text-xs text-muted"><MessageCircle className="size-4 text-success" />{L('Rasiidka iyo raadraaca waxaa laguugu soo diri doonaa WhatsApp & SMS.', 'Receipt and tracking updates are sent by WhatsApp & SMS.')}</p>
            <button onClick={v1} className="btn-3d mt-5 inline-flex h-12 cursor-pointer items-center gap-2 rounded-2xl px-6 font-bold">{L('Sii wad', 'Continue')}<ArrowRight className="size-4" /></button>
          </Step>

          <Step n={2} title={L('Sidee rabtaa inaad hesho?', 'How do you want it?')} done={step > 2} active={step === 2} onEdit={() => setStep(2)}
            summary={method === 'delivery' ? <span className="flex items-center gap-2"><Truck className="size-4 text-accent" />{zone.name}, {zone.city} — {address}</span> : <span className="flex items-center gap-2"><Store className="size-4 text-accent" />{BRANCHES.find((b) => b.id === branch)!.name}</span>}>
            <div className="grid grid-cols-2 gap-3">
              {([['delivery', Truck, L('Keenis', 'Delivery'), L(`Maanta · ${t.subtotal >= 50 ? 'bilaash' : 'laga bilaabo $1.5'}`, `Today · ${t.subtotal >= 50 ? 'free' : 'from $1.5'}`)], ['pickup', Store, L('Ka qaado laanta', 'Pick up'), L('Bilaash · 2 saac', 'Free · in 2 hours')]] as const).map(([k, I, a, b]) => (
                <button key={k} onClick={() => setMethod(k)} className={cn('relative cursor-pointer rounded-2xl border p-4 text-left transition', method === k ? 'border-transparent ring-2 ring-accent' : 'border-line bg-surface-3 hover:border-line-strong')} style={method === k ? { background: 'var(--sb-gradient-soft)' } : undefined}>
                  <div className={cn('cube size-11 !rounded-xl [&_svg]:size-5', method !== k && 'opacity-60 grayscale')}><I /></div>
                  <div className="mt-3 font-display text-lg font-bold">{a}</div><div className="text-xs text-muted">{b}</div>
                  {method === k && <Check className="absolute right-3 top-3 size-5 text-accent" />}
                </button>
              ))}
            </div>
            {method === 'delivery' ? (
              <div className="mt-5 space-y-4">
                {addresses.length > 0 && <div className="flex flex-wrap gap-2">{addresses.map((a) => <button key={a.id} onClick={() => { setZoneId(a.zoneId); setAddress(a.details); setLandmark(a.landmark) }} className="flex h-9 cursor-pointer items-center gap-2 rounded-xl border border-line bg-surface-3 px-3 text-xs font-bold hover:border-accent/50"><MapPin className="size-3.5 text-accent" />{a.label}</button>)}</div>}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div><label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted">{L('Magaalo · Degmo', 'City · District')}</label>
                    <select value={zoneId} onChange={(e) => setZoneId(e.target.value)} className={cn(inputCls, 'cursor-pointer')}>{['Muqdisho', 'Hargeysa', 'Garoowe'].map((c) => <optgroup key={c} label={c}>{ZONES.filter((z) => z.city === c).map((z) => <option key={z.id} value={z.id}>{z.name} · ${z.fee}</option>)}</optgroup>)}</select></div>
                  <div><label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted">{L('Calaamad', 'Landmark')}</label><input value={landmark} onChange={(e) => setLandmark(e.target.value)} className={inputCls} placeholder={L('Ag masjidka…', 'Near the mosque…')} /></div>
                  <div className="sm:col-span-2"><label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted">{L('Cinwaanka', 'Address')}</label><input value={address} onChange={(e) => setAddress(e.target.value)} className={inputCls} placeholder={L('Xaafad, waddo, guri / albaab', 'Area, street, house / door')} />{errors.address && <p className="mt-1 text-xs text-danger">{errors.address}</p>}</div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {([['asap', L('Sida ugu dhaqsaha badan', 'ASAP'), zone.eta[lang]], ['evening', L('Fiidkii', 'This evening'), '17:00–21:00'], ['tomorrow', L('Berri subax', 'Tomorrow AM'), '8:00–12:00']] as const).map(([k, a, b]) => (
                    <button key={k} onClick={() => setSlot(k)} className={cn('flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs', slot === k ? 'border-accent bg-accent/10' : 'border-line bg-surface-3')}><Clock className="size-4 text-accent" /><span><b className="block">{a}</b><span className="text-muted">{b}</span></span></button>
                  ))}
                </div>
                <div className="text-xs text-muted">{L('Waxaa laga soo diri doonaa', 'Ships from')}: <b className="text-fg">{BRANCHES.find((b) => b.id === zone.from)?.name}</b></div>
              </div>
            ) : (
              <div className="mt-5 grid gap-2 sm:grid-cols-2">
                {BRANCHES.map((b) => {
                  const ok = branchHas(b.id as Loc)
                  return (
                    <button key={b.id} onClick={() => setBranch(b.id as Loc)} className={cn('slab-flat flex cursor-pointer items-start gap-3 p-3 text-left transition', branch === b.id && 'ring-2 ring-accent')}>
                      <div className={cn('cube size-9 shrink-0 !rounded-xl [&_svg]:size-4', branch !== b.id && 'opacity-60 grayscale')}><Store /></div>
                      <div className="min-w-0 flex-1"><div className="font-bold">{b.name}</div><div className="truncate text-xs text-muted">{b.area[lang]}</div>
                        <div className={cn('mt-1 text-[11px] font-bold', ok ? 'text-success' : 'text-warning')}>{ok ? L(`Dhammaan way yaalaan · diyaar ${b.pickup}`, `All in stock · ready in ${b.pickup}`) : L('Qaar waa laga soo wareejin · berri', 'Some items transferred · tomorrow')}</div></div>
                      {branch === b.id && <Check className="size-4 text-accent" />}
                    </button>
                  )
                })}
              </div>
            )}
            <button onClick={v2} className="btn-3d mt-5 inline-flex h-12 cursor-pointer items-center gap-2 rounded-2xl px-6 font-bold">{L('Sii wad lacag-bixinta', 'Continue to payment')}<ArrowRight className="size-4" /></button>
          </Step>

          <Step n={3} title={L('Lacag-bixinta', 'Payment')} done={false} active={step === 3} onEdit={() => setStep(3)}>
            <div className="grid gap-3 sm:grid-cols-2">
              {PAYMENTS.map((p) => (
                <button key={p.key} onClick={() => setPay(p.key)} className={cn('relative flex cursor-pointer items-start gap-3 overflow-hidden rounded-2xl border p-4 text-left transition', pay === p.key ? 'border-transparent ring-2' : 'border-line bg-surface-3 hover:border-line-strong')}
                  style={pay === p.key ? { background: `linear-gradient(135deg, ${p.color}26, transparent 70%)`, ['--tw-ring-color' as string]: p.color } : undefined}>
                  <div className="grid size-11 shrink-0 place-items-center rounded-xl font-display text-[11px] font-black text-white" style={{ background: `linear-gradient(145deg, ${p.color}, ${p.color2})`, boxShadow: `inset 0 1px 0 rgba(255,255,255,.4), 0 3px 0 ${p.color2}, 0 10px 16px -6px ${p.color}` }}>
                    {p.key === 'whatsapp' ? <MessageCircle className="size-5" /> : p.key === 'cod' ? '$' : p.name.en.split(' ')[0]!.slice(0, 4).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1"><div className="font-bold">{p.name[lang]}</div><div className="text-[11px] text-muted">{p.op[lang]}{p.ussd && <span className="mono"> · {p.ussd}</span>}</div></div>
                  {pay === p.key && <Check className="size-5" style={{ color: p.color }} />}
                </button>
              ))}
            </div>
            <AnimatePresence mode="wait">
              <motion.div key={pay} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-5">
                <p className="text-sm text-fg-2">{summaryPay.desc[lang]}</p>
                {(pay === 'evc' || pay === 'zaad' || pay === 'edahab') && (
                  <div className="mt-4 max-w-sm"><label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted">{L(`Lambarka ${summaryPay.name.en}`, `${summaryPay.name.en} number`)}</label><input value={wallet} onChange={(e) => setWallet(e.target.value)} className={cn(inputCls, 'mono')} inputMode="tel" />{errors.wallet && <p className="mt-1 text-xs text-danger">{errors.wallet}</p>}</div>
                )}
                {pay === 'whatsapp' && (
                  <div className="chat-bg mt-4 max-w-md rounded-2xl p-4">
                    <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-[#1FB457] p-3 text-xs leading-relaxed text-white shadow">
                      <b>Salaan {TENANT.name} 👋</b><br />{cart.map((l, i) => { const p = productById(l.pid); return <span key={l.key}>{i + 1}. {p.name} ({l.size}) × {l.qty}<br /></span> })}
                      <b>{L('Wadar', 'Total')}: {money(t.total)}</b>
                      <div className="mt-1 text-right text-[10px] text-white/70">09:41 ✓✓</div>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
            <button onClick={placeNow} className={cn('mt-6 inline-flex h-14 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl text-lg font-extrabold sm:w-auto sm:px-10', pay === 'whatsapp' ? 'wa-fab relative text-white' : 'btn-3d')}>
              {pay === 'whatsapp' ? <><MessageCircle className="size-5" />{L('U dir WhatsApp', 'Send on WhatsApp')}</> : pay === 'cod' ? <><Check className="size-5" />{L('Xaqiiji dalabka', 'Place order')} · {money(t.total)}</> : <><Lock className="size-5" />{L('Bixi', 'Pay')} {money(t.total)}</>}
            </button>
            <p className="mt-3 flex items-center gap-2 text-xs text-muted"><ShieldCheck className="size-4 text-success" />{L('Stock-ga waa laguu xijinayaa 30 daqiiqo inta lacagta la sugayo.', 'Your items are reserved for 30 minutes while payment completes.')}</p>
          </Step>
        </div>

        {/* summary */}
        <aside className="lg:!sticky lg:top-28 lg:self-start">
          <div className="slab !rounded-[28px] p-5">
            <div className="mb-4 flex items-center justify-between"><h3 className="font-display text-lg font-bold">{L('Dalabkaaga', 'Order summary')}</h3><span className="mono text-xs text-muted">{t.count} {L('xabbo', 'items')}</span></div>
            <div className="max-h-72 space-y-3 overflow-y-auto pr-1" data-lenis-prevent>
              {cart.map((l) => { const p = productById(l.pid); const c = p.colors[l.ci]!; return (
                <div key={l.key} className="flex items-center gap-3">
                  <div className="relative grid size-16 shrink-0 place-items-center rounded-xl bg-surface-3"><ProductFigure kind={p.kind} color={c.hex} className="w-[88%]" /><span className="mono absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-accent text-[10px] font-black text-white">{l.qty}</span></div>
                  <div className="min-w-0 flex-1"><div className="truncate text-sm font-bold">{p.name}</div><div className="text-[11px] text-muted">{lang === 'so' ? c.so : c.name} · {l.size}</div></div>
                  <span className="mono text-sm font-black">{money(p.price * l.qty)}</span>
                </div>
              ) })}
            </div>
            <form onSubmit={(e) => { e.preventDefault(); const c = code.trim().toUpperCase(); if (COUPONS[c]) { setCoupon(c); toast.success(L(`Koodhka ${c} waa la dabaqay`, `${c} applied`)) } else toast.error(L('Koodh khaldan', 'Invalid code')) }} className="mt-4 flex gap-2">
              <div className="relative flex-1"><Tag className="absolute left-3 top-3 size-4 text-muted" /><input value={code} onChange={(e) => setCode(e.target.value)} placeholder="HODAN10" className="mono h-10 w-full rounded-xl border border-line bg-surface-3 pl-9 pr-3 text-sm uppercase outline-none focus:border-accent/60" /></div>
              <button className="h-10 cursor-pointer rounded-xl border border-line-strong px-4 text-sm font-bold hover:bg-surface-3">{L('Dabaq', 'Apply')}</button>
            </form>
            {coupon && <div className="mt-2 flex items-center justify-between rounded-xl bg-success/10 px-3 py-2 text-xs font-bold text-success"><span>✓ {coupon} · −{COUPONS[coupon]!.label}</span><button onClick={() => setCoupon(null)} className="cursor-pointer underline">{L('Ka saar', 'Remove')}</button></div>}
            <div className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
              <div className="flex justify-between"><span className="text-muted">{L('Wadarta hoose', 'Subtotal')}</span><span className="mono font-bold">{money(t.subtotal)}</span></div>
              {t.discount > 0 && <div className="flex justify-between text-success"><span>{L('Dhimis', 'Discount')}</span><span className="mono font-bold">−{money(t.discount)}</span></div>}
              <div className="flex justify-between"><span className="text-muted">{method === 'pickup' ? L('Ka qaadasho', 'Pickup') : L('Keenis', 'Delivery')}</span><span className="mono font-bold">{t.fee ? money(t.fee) : L('Bilaash', 'Free')}</span></div>
            </div>
            <div className="mt-4 flex items-end justify-between border-t border-line pt-4"><span className="font-display text-lg font-bold">{L('Wadarta', 'Total')}</span><Price usd={t.total} size="lg" /></div>
            <div className="mt-3 flex items-center gap-2 rounded-xl bg-accent/10 px-3 py-2 text-xs font-bold"><Gift className="size-4 text-accent" />{L(`+${Math.floor(t.total)} dhibcood daacadnimo`, `+${Math.floor(t.total)} loyalty points`)}</div>
            {method === 'delivery' && <div className="mt-4"><FreeDeliveryMeter subtotal={t.subtotal - t.discount} /></div>}
            <div className="mt-4 flex flex-wrap justify-center gap-1.5">{PAYMENTS.map((p) => <PayChip key={p.key} name={p.name[lang]} color={p.color} color2={p.color2} small />)}</div>
          </div>
        </aside>
      </div>

      <Dialog open={paying} onOpenChange={setPaying} title={L('Lacag-bixin mobile', 'Mobile money payment')} description={`${money(t.total)} · ≈ ${sos(t.total)}`} className="max-w-3xl">
        {paying && <PayPhone wallet={pay} phone={wallet} amount={t.total} onCancel={() => setPaying(false)} onDone={(ref) => { setPaying(false); finish(true, ref) }} />}
      </Dialog>
    </section>
  )
}
