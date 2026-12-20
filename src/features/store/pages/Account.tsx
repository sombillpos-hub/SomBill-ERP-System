import * as React from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { motion, AnimatePresence } from 'framer-motion'
import { toast } from 'sonner'
import { QRCodeSVG } from 'qrcode.react'
import { ArrowRight, Gift, Heart, LogOut, MapPin, MessageCircle, Package, Plus, ShieldCheck, Smartphone, Trash2, User, Crown, Bell, Loader2, Sparkles } from 'lucide-react'
import { useL } from '@store/i18n'
import { useUI } from '@store/store/ui'
import { useShop } from '@store/store/shop'
import { cn } from '@store/lib/utils'
import { sendOtp, verifyOtp } from '@store/lib/api'
import { PRODUCTS, TENANT, ZONES } from '@store/data/store'
import { Avatar, PillTabs, Switch } from '@store/components/ui/primitives'
import { Dialog } from '@store/components/ui/overlays'
import { Tilt3D } from '@store/components/three'
import { Empty, ProductCard, money } from '@store/components/store/bits'
import { OrderRow } from './Track'

const inputCls = 'h-12 w-full rounded-2xl border border-line bg-surface-3 px-4 text-sm outline-none transition focus:border-accent/60 focus:ring-4 focus:ring-accent/10'

/* ───────── Phone + OTP login ───────── */
export function LoginPage() {
  const L = useL()
  const nav = useNavigate()
  const { login, customer } = useShop()
  const [phone, setPhone] = React.useState('+252 61 772 4410')
  const [name, setName] = React.useState('Hamdi Yuusuf')
  const [stage, setStage] = React.useState<'phone' | 'code'>('phone')
  const [code, setCode] = React.useState(['', '', '', '', '', ''])
  const [busy, setBusy] = React.useState(false)
  const refs = React.useRef<(HTMLInputElement | null)[]>([])
  if (customer) return <Navigate to="/store/account" replace />
  const send = async (e: React.FormEvent) => {
    e.preventDefault()
    if (phone.replace(/\D/g, '').length < 9) return toast.error(L('Lambar sax ah geli', 'Enter a valid number'))
    setBusy(true); await sendOtp(phone); setBusy(false); setStage('code')
    toast.success(L('Koodh 6-god ah ayaa laguu diray (SMS + WhatsApp)', '6-digit code sent (SMS + WhatsApp)'), { description: 'Demo: 482913' })
    setTimeout(() => refs.current[0]?.focus(), 100)
  }
  const verify = async (digits: string[]) => {
    setBusy(true)
    try { await verifyOtp(phone, digits.join('')); login({ name, phone }); toast.success(L(`Ku soo dhawoow, ${name.split(' ')[0]}!`, `Welcome, ${name.split(' ')[0]}!`)); nav('/store/account') } catch { toast.error(L('Koodh khaldan', 'Wrong code')) }
    setBusy(false)
  }
  const setDigit = (i: number, v: string) => {
    const d = v.replace(/\D/g, '')
    if (d.length > 1) { const arr = d.slice(0, 6).split(''); const next = [...arr, ...Array(6 - arr.length).fill('')]; setCode(next); if (arr.length === 6) verify(next); return }
    const next = [...code]; next[i] = d; setCode(next)
    if (d && i < 5) refs.current[i + 1]?.focus()
    if (next.every(Boolean)) verify(next)
  }
  return (
    <section className="relative mx-auto grid min-h-[70vh] max-w-[1400px] items-center gap-10 px-5 py-12 md:px-8 lg:grid-cols-2">
      <div className="spot-hero" />
      <div className="relative">
        <div className="eyebrow"><i><ShieldCheck className="size-3" /></i>{L('Gelitaan aan password lahayn', 'Password-free sign in')}</div>
        <h1 className="mt-5 font-display text-5xl font-black leading-[.95] md:text-7xl"><span className="extrude block">{L('Ku soo', 'Welcome')}</span><span className="extrude-brand">{L('dhawoow', 'back')}</span></h1>
        <p className="mt-4 max-w-md text-fg-2">{L('Telefoonkaaga ku gal — raadraac dalabyadaada, keydi cinwaannada, oo ururi dhibcaha daacadnimada.', 'Sign in with your phone — track orders, save addresses and collect loyalty points.')}</p>
        <div className="mt-6 grid max-w-md grid-cols-3 gap-3 text-xs">
          {[[Package, L('Dalabyada', 'Orders')], [Gift, L('Dhibcaha', 'Points')], [Heart, L('Jeclaysiga', 'Wishlist')]].map(([I, t], i) => { const Icon = I as React.ElementType; return <div key={i} className="slab-flat flex flex-col items-center gap-2 p-3 font-bold"><Icon className="size-5 text-accent" />{t as string}</div> })}
        </div>
      </div>
      <motion.div initial={{ opacity: 0, rotateY: 20, y: 20 }} animate={{ opacity: 1, rotateY: 0, y: 0 }} style={{ transformPerspective: 1000 }}>
        <div className="slab beam mx-auto max-w-md !rounded-[30px] p-7">
          <div className="cube size-14 !rounded-2xl [&_svg]:size-6"><Smartphone /></div>
          <AnimatePresence mode="wait">
            {stage === 'phone' ? (
              <motion.form key="p" onSubmit={send} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <h2 className="mt-5 font-display text-2xl font-bold">{L('Gal ama is diiwaangeli', 'Sign in or sign up')}</h2>
                <p className="mt-1 text-sm text-muted">{TENANT.domain}</p>
                <label className="mb-1.5 mt-6 block text-xs font-bold uppercase tracking-wider text-muted">{L('Magaca', 'Name')}</label>
                <input value={name} onChange={(e) => setName(e.target.value)} className={inputCls} />
                <label className="mb-1.5 mt-4 block text-xs font-bold uppercase tracking-wider text-muted">{L('Telefoon', 'Phone')}</label>
                <input value={phone} onChange={(e) => setPhone(e.target.value)} className={cn(inputCls, 'mono text-base')} inputMode="tel" />
                <button disabled={busy} className="btn-3d mt-6 inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl font-bold">{busy ? <Loader2 className="size-4 animate-spin" /> : <MessageCircle className="size-4" />}{L('Ii soo dir koodh', 'Send me a code')}</button>
              </motion.form>
            ) : (
              <motion.div key="c" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <h2 className="mt-5 font-display text-2xl font-bold">{L('Geli koodhka', 'Enter the code')}</h2>
                <p className="mt-1 text-sm text-muted">{L('Waxaa loo diray', 'Sent to')} <span className="mono font-bold text-fg">{phone}</span> · <button onClick={() => setStage('phone')} className="cursor-pointer font-bold text-accent">{L('Beddel', 'Change')}</button></p>
                <div className="mt-6 flex justify-between gap-2">
                  {code.map((d, i) => (
                    <input key={i} ref={(el) => { refs.current[i] = el }} value={d} onChange={(e) => setDigit(i, e.target.value)} onKeyDown={(e) => { if (e.key === 'Backspace' && !d && i > 0) refs.current[i - 1]?.focus() }} inputMode="numeric" maxLength={6}
                      className={cn('key-3d mono !h-14 w-full !min-w-0 text-center text-2xl outline-none focus:border-accent', d && 'on')} />
                  ))}
                </div>
                <button onClick={() => setDigit(0, '482913')} className="mt-4 w-full cursor-pointer text-center text-xs font-bold text-muted hover:text-accent">{L('Demo: buuxi 482913', 'Demo: fill 482913')}</button>
                {busy && <div className="mt-4 flex justify-center"><Loader2 className="size-5 animate-spin text-accent" /></div>}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </section>
  )
}

function LoyaltyCard({ name, points }: { name: string; points: number }) {
  const L = useL()
  const tier = points >= 2000 ? 'Platinum' : points >= 1000 ? 'Gold' : 'Silver'
  const next = points >= 2000 ? 5000 : points >= 1000 ? 2000 : 1000
  return (
    <Tilt3D max={16} className="rounded-[26px]">
      <div className="relative aspect-[1.6] overflow-hidden rounded-[26px] p-5 text-white" style={{ background: 'radial-gradient(80% 90% at 90% 10%, rgb(var(--t3-rgb) / .8), transparent 55%), linear-gradient(135deg, var(--t-deeper), var(--t-1) 50%, var(--t-2))', boxShadow: '0 2px 0 var(--t-deep), 0 4px 0 var(--t-deeper), 0 6px 0 var(--t-deeper), 0 40px 60px -20px rgb(var(--t1-rgb) / .8)' }}>
        <div className="dotgrid absolute inset-0 opacity-20" />
        <div className="relative flex h-full flex-col justify-between" style={{ transform: 'translateZ(40px)' }}>
          <div className="flex items-start justify-between">
            <div><div className="font-display text-lg font-black">Hodan <span className="opacity-70">Rewards</span></div><div className="mt-0.5 flex items-center gap-1 text-[11px] font-bold uppercase tracking-widest text-white/80"><Crown className="size-3.5" />{tier}</div></div>
            <div className="rounded-lg bg-white p-1"><QRCodeSVG value={`sombill://loyalty/${TENANT.slug}/${name}`} size={52} /></div>
          </div>
          <div>
            <div className="mono text-4xl font-black tracking-tight">{points.toLocaleString()} <span className="text-sm font-bold opacity-70">{L('dhibcood', 'pts')}</span></div>
            <div className="mt-1 text-xs text-white/80">≈ {money(points / 100)} {L('dhimis ah', 'off your next order')}</div>
            <div className="mt-3 h-1.5 rounded-full bg-white/25"><div className="h-full rounded-full bg-white" style={{ width: `${Math.min(100, (points / next) * 100)}%` }} /></div>
            <div className="mt-1 flex justify-between text-[10px] font-bold text-white/70"><span>{name}</span><span>{next - points} → {next >= 5000 ? 'VIP' : next >= 2000 ? 'Platinum' : 'Gold'}</span></div>
          </div>
        </div>
      </div>
    </Tilt3D>
  )
}

export default function AccountPage() {
  const L = useL()
  const lang = useUI((s) => s.lang)
  const { setLang } = useUI()
  const { customer, logout, orders, wishlist, points, addresses, addAddress, removeAddress } = useShop()
  const [tab, setTab] = React.useState<'orders' | 'wishlist' | 'addresses' | 'profile'>('orders')
  const [addOpen, setAddOpen] = React.useState(false)
  const [na, setNa] = React.useState({ label: 'Shaqada', zoneId: 'mg-2', details: '', landmark: '' })
  const [prefs, setPrefs] = React.useState({ wa: true, sms: true, promo: false })
  if (!customer) return <Navigate to="/store/login" replace />
  const liked = PRODUCTS.filter((p) => wishlist.includes(p.id))
  const spent = orders.reduce((a, o) => a + o.total, 0)
  return (
    <section className="mx-auto max-w-[1400px] px-5 pb-20 pt-8 md:px-8">
      <div className="grid gap-6 lg:grid-cols-[1fr_400px]">
        <div className="slab relative overflow-hidden !rounded-[28px] p-6">
          <div className="pointer-events-none absolute -left-10 -top-10 size-60 rounded-full opacity-40 blur-3xl" style={{ background: 'radial-gradient(circle, rgb(var(--t1-rgb) / .7), transparent 70%)' }} />
          <div className="relative flex flex-wrap items-center gap-5">
            <Avatar name={customer.name} hue={340} size={76} ring />
            <div className="flex-1">
              <div className="text-xs font-bold uppercase tracking-widest text-accent">{L('Akoonkayga', 'My account')}</div>
              <h1 className="font-display text-4xl font-black">{L('Salaan', 'Hi')}, {customer.name.split(' ')[0]} 👋</h1>
              <div className="mono mt-1 text-sm text-muted">{customer.phone} · {L('xubin tan iyo', 'member since')} {customer.since}</div>
            </div>
            <button onClick={() => { logout(); toast(L('Waad ka baxday', 'Signed out')) }} className="flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-line bg-surface-3 px-4 text-sm font-bold"><LogOut className="size-4" />{L('Ka bax', 'Sign out')}</button>
          </div>
          <div className="relative mt-6 grid grid-cols-3 gap-3">
            {[[Package, orders.length, L('Dalabyo', 'Orders')], [Heart, wishlist.length, L('Jeclaysi', 'Wishlist')], [Sparkles, money(spent), L('Wadar', 'Spent')]].map(([I, v, t], i) => { const Icon = I as React.ElementType; return (
              <div key={i} className="slab-flat p-4"><Icon className="size-5 text-accent" /><div className="mono mt-2 text-2xl font-black">{v as React.ReactNode}</div><div className="text-xs text-muted">{t as string}</div></div>
            ) })}
          </div>
        </div>
        <LoyaltyCard name={customer.name} points={points} />
      </div>

      <div className="mt-8"><PillTabs id="acct" value={tab} onChange={setTab} items={[{ value: 'orders', label: L('Dalabyada', 'Orders'), icon: <Package />, count: orders.length }, { value: 'wishlist', label: L('Jeclaysiga', 'Wishlist'), icon: <Heart />, count: wishlist.length }, { value: 'addresses', label: L('Cinwaannada', 'Addresses'), icon: <MapPin /> }, { value: 'profile', label: L('Profile', 'Profile'), icon: <User /> }]} className="no-scrollbar max-w-full overflow-x-auto" /></div>
      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-6">
          {tab === 'orders' && <div className="space-y-3">{orders.map((o) => <OrderRow key={o.id} o={o} />)}</div>}
          {tab === 'wishlist' && (liked.length ? <div className="grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">{liked.map((p, i) => <ProductCard key={p.id} p={p} index={i} />)}</div> : <Empty icon={<Heart />} title={L('Weli wax ma jeclaysan', 'Nothing saved yet')} />)}
          {tab === 'addresses' && (
            <div className="grid gap-4 md:grid-cols-3">
              {addresses.map((a) => { const z = ZONES.find((x) => x.id === a.zoneId)!; return (
                <div key={a.id} className="slab !rounded-[22px] p-5">
                  <div className="flex items-start justify-between"><div className="cube size-10 !rounded-xl [&_svg]:size-4"><MapPin /></div><button onClick={() => removeAddress(a.id)} className="cursor-pointer rounded-lg p-1.5 text-muted hover:text-danger" aria-label="delete"><Trash2 className="size-4" /></button></div>
                  <div className="mt-3 font-display text-lg font-bold">{a.label}</div>
                  <div className="text-sm text-fg-2">{z.name}, {z.city}</div>
                  <div className="mt-1 text-sm text-muted">{a.details}</div>
                  {a.landmark && <div className="mt-1 text-xs text-muted">📍 {a.landmark}</div>}
                </div>
              ) })}
              <button onClick={() => setAddOpen(true)} className="grid min-h-44 cursor-pointer place-items-center rounded-[22px] border-2 border-dashed border-line-strong text-muted transition hover:border-accent hover:text-accent"><div className="text-center"><Plus className="mx-auto size-8" /><div className="mt-2 font-bold">{L('Ku dar cinwaan', 'Add address')}</div></div></button>
            </div>
          )}
          {tab === 'profile' && (
            <div className="grid gap-5 md:grid-cols-2">
              <div className="slab !rounded-[22px] p-5 space-y-4">
                <h3 className="font-display text-lg font-bold">{L('Xogtayda', 'My details')}</h3>
                <div><label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted">{L('Magaca', 'Name')}</label><input defaultValue={customer.name} className={inputCls} /></div>
                <div><label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted">{L('Telefoon', 'Phone')}</label><input defaultValue={customer.phone} className={cn(inputCls, 'mono')} /></div>
                <div><label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted">{L('Luqadda', 'Language')}</label>
                  <div className="flex gap-2">{(['so', 'en'] as const).map((l) => <button key={l} onClick={() => setLang(l)} className={cn('h-10 flex-1 cursor-pointer rounded-xl border text-sm font-bold', lang === l ? 'border-transparent bg-brand-gradient text-white' : 'border-line bg-surface-3')}>{l === 'so' ? 'Af-Soomaali' : 'English'}</button>)}</div></div>
                <button onClick={() => toast.success(L('Waa la keydiyay', 'Saved'))} className="btn-3d h-11 cursor-pointer rounded-xl px-5 text-sm font-bold">{L('Keydi', 'Save')}</button>
              </div>
              <div className="slab !rounded-[22px] p-5">
                <h3 className="mb-4 flex items-center gap-2 font-display text-lg font-bold"><Bell className="size-5 text-accent" />{L('Ogeysiisyada', 'Notifications')}</h3>
                {([['wa', L('Raadraaca dalabka WhatsApp', 'Order updates on WhatsApp')], ['sms', L('SMS marka lacagta la helo', 'SMS payment confirmations')], ['promo', L('Dalacsiinta & alaabta cusub', 'Offers & new arrivals')]] as const).map(([k, t]) => (
                  <div key={k} className="flex items-center justify-between border-b border-line py-3 last:border-0"><span className="text-sm font-semibold">{t}</span><Switch checked={prefs[k]} onCheckedChange={(v) => setPrefs({ ...prefs, [k]: v })} /></div>
                ))}
                <Link to="/store/stores" className="mt-4 flex items-center justify-between rounded-xl bg-surface-3 p-3 text-sm font-bold">{L('Laantayda', 'My branch')}<ArrowRight className="size-4 text-accent" /></Link>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
      <Dialog open={addOpen} onOpenChange={setAddOpen} icon={<MapPin className="size-5" />} title={L('Cinwaan cusub', 'New address')}
        footer={<button onClick={() => { if (na.details.length < 6) return toast.error(L('Faahfaahi cinwaanka', 'Describe the address')); addAddress(na); setAddOpen(false); toast.success(L('Waa la keydiyay', 'Saved')) }} className="btn-3d h-11 cursor-pointer rounded-xl px-5 text-sm font-bold">{L('Keydi', 'Save')}</button>}>
        <div className="space-y-3">
          <input value={na.label} onChange={(e) => setNa({ ...na, label: e.target.value })} className={inputCls} placeholder={L('Magac (Guriga, Shaqada)', 'Label (Home, Work)')} />
          <select value={na.zoneId} onChange={(e) => setNa({ ...na, zoneId: e.target.value })} className={inputCls}>{ZONES.map((z) => <option key={z.id} value={z.id}>{z.city} · {z.name}</option>)}</select>
          <input value={na.details} onChange={(e) => setNa({ ...na, details: e.target.value })} className={inputCls} placeholder={L('Xaafad, waddo, guri', 'Area, street, house')} />
          <input value={na.landmark} onChange={(e) => setNa({ ...na, landmark: e.target.value })} className={inputCls} placeholder={L('Calaamad', 'Landmark')} />
        </div>
      </Dialog>
    </section>
  )
}

export function WishlistPage() {
  const L = useL()
  const wishlist = useShop((s) => s.wishlist)
  const liked = PRODUCTS.filter((p) => wishlist.includes(p.id))
  return (
    <section className="mx-auto max-w-[1400px] px-5 pb-20 pt-8 md:px-8">
      <h1 className="font-display text-4xl font-black md:text-6xl"><span className="extrude">{L('Jeclaysiga', 'Wishlist')}</span> <Heart className="inline size-9 fill-accent text-accent md:size-12" /></h1>
      <p className="mt-2 text-sm text-muted">{L('Waxaan kuu soo diri doonaa WhatsApp marka qiimuhu dhaco ama cabbirkaagu soo laabto.', 'We\'ll WhatsApp you when a price drops or your size is back.')}</p>
      <div className="mt-8">{liked.length ? <div className="grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">{liked.map((p, i) => <ProductCard key={p.id} p={p} index={i} />)}</div> : <Empty icon={<Heart />} title={L('Weli wax ma jeclaysan', 'Nothing saved yet')} action={<Link to="/store/shop" className="btn-3d inline-flex h-11 items-center rounded-xl px-5 font-bold">{L('Dukaanka', 'Shop')}</Link>} />}</div>
    </section>
  )
}
