import * as React from 'react'
import { Link } from 'react-router'
import { motion } from 'framer-motion'
import { ArrowRight, MessageCircle, Star, Truck, Store, ShieldCheck, Smartphone, Check, MapPin, Sparkles, MousePointerClick, Wallet, PackageCheck, ChevronRight } from 'lucide-react'
import { useL } from '@store/i18n'
import { useUI } from '@store/store/ui'
import { useShop } from '@store/store/shop'
import { cn } from '@store/lib/utils'
import { BRANCHES, CATS, PAYMENTS, PRODUCTS, REVIEWS, TENANT, variantStock, type Loc } from '@store/data/store'
import { Reveal, Magnetic, SpotlightCard } from '@store/components/web/motion'
import { Tilt3D } from '@store/components/three'
import { Avatar } from '@store/components/ui/primitives'
import { ProductCard, SectionTitle, PayChip, Stars } from '@store/components/store/bits'
import { ProductFigure } from '@store/components/store/ProductFigure'
import { Showroom, Countdown } from '@store/components/store/visuals'

function Hero() {
  const L = useL()
  const featured = React.useMemo(() => ['P-0001', 'P-0013', 'P-0010', 'P-0024', 'P-0006', 'P-0022', 'P-0003', 'P-0016'].map((id) => PRODUCTS.find((p) => p.id === id)!), [])
  return (
    <section className="relative mx-auto grid max-w-[1400px] items-center gap-6 px-5 pb-10 pt-10 md:px-8 lg:grid-cols-[1fr_1.15fr] lg:pt-14">
      <div className="spot-hero" />
      <div className="relative z-10">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="eyebrow"><i><Sparkles className="size-3" /></i>{L('Ururinta Ciidda 2026 · Hadda online', 'Eid 2026 collection · Now online')}</motion.div>
        <h1 className="hero-title-split mt-6 font-display font-black">
          <motion.span initial={{ opacity: 0, y: 40, rotateX: -60 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ type: 'spring', stiffness: 90, damping: 16 }} className="extrude block" style={{ transformPerspective: 800 }}>{L('Tallaabo kasta,', 'Every step,')}</motion.span>
          <motion.span initial={{ opacity: 0, y: 40, rotateX: -60 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ delay: 0.12, type: 'spring', stiffness: 90, damping: 16 }} className="extrude-brand block pb-2" style={{ transformPerspective: 800 }}>{L('qurux iyo kalsooni.', 'style & confidence.')}</motion.span>
        </h1>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="mt-5 max-w-lg text-base text-fg-2 md:text-lg">
          {L('Kabo, cabaayado, dhar iyo saacado asal ah — ku dalbo hal daqiiqo, ku bixi EVC Plus, Zaad ama eDahab, kadibna ka qaado laanta kuu dhow ama aan kuu keenno maanta.', 'Genuine shoes, abayas, fashion and watches — order in a minute, pay with EVC Plus, Zaad or eDahab, then pick up at your nearest branch or get it delivered today.')}
        </motion.p>
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="mt-7 flex flex-wrap gap-3">
          <Magnetic><Link to="/store/shop" className="btn-3d inline-flex h-13 items-center gap-2 rounded-2xl px-6 py-3.5 font-bold">{L('Bilow wax iibsiga', 'Shop the collection')}<ArrowRight className="size-4" /></Link></Magnetic>
          <a href={`https://wa.me/${TENANT.whatsapp}`} target="_blank" rel="noreferrer" className="wa-fab relative inline-flex items-center gap-2 rounded-2xl px-5 py-3.5 font-bold text-white"><MessageCircle className="size-4" />{L('Ku dalbo WhatsApp', 'Order on WhatsApp')}</a>
        </motion.div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.55 }} className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
          <div className="flex items-center gap-2"><div className="flex -space-x-2">{[340, 24, 200, 150].map((h, i) => <Avatar key={i} name={['Ifrah C', 'Abdi N', 'Hamdi Y', 'Mahad C'][i]!} hue={h} size={30} className="ring-2 ring-bg" />)}</div><div><div className="flex items-center gap-1 font-bold"><Star className="size-3.5 fill-accent text-accent" />4.9</div><div className="text-[11px] text-muted">{L('12,400+ macaamiil', '12,400+ customers')}</div></div></div>
          <div className="flex items-center gap-2"><Truck className="size-5 text-accent" /><div><div className="font-bold">{L('2 saac', '2 hours')}</div><div className="text-[11px] text-muted">{L('Keenis Muqdisho', 'Mogadishu delivery')}</div></div></div>
          <div className="flex items-center gap-2"><Store className="size-5 text-accent" /><div><div className="font-bold">4 {L('laamood', 'branches')}</div><div className="text-[11px] text-muted">{L('Ka qaado bilaash', 'Free pickup')}</div></div></div>
        </motion.div>
      </div>
      <div className="relative">
        <Showroom items={featured} />
        <motion.div initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.9 }} className="float-a slab !absolute right-0 top-6 hidden items-center gap-3 !rounded-2xl p-3 pr-4 md:flex">
          <PayChip name="EVC" color="#2FA3FF" color2="#0B4FA8" small />
          <div><div className="text-xs font-bold">{L('Lacag waa la helay', 'Payment received')}</div><div className="mono text-[11px] text-success">+$89.00 · *712*</div></div>
          <Check className="size-4 text-success" />
        </motion.div>
        <motion.div initial={{ x: -40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 1.1 }} className="float-b slab !absolute left-0 top-1/3 hidden items-center gap-3 !rounded-2xl p-3 pr-4 md:flex">
          <div className="cube c-success size-9 !rounded-xl [&_svg]:size-4"><Truck /></div>
          <div><div className="text-xs font-bold">SB-260431</div><div className="text-[11px] text-muted">{L('Jidka · 12 daqiiqo', 'On the way · 12 min')}</div></div>
        </motion.div>
        <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 1.3 }} className="float-c slab !absolute bottom-24 right-4 hidden items-center gap-3 !rounded-2xl p-3 pr-4 lg:flex">
          <div className="cube c-warning size-9 !rounded-xl [&_svg]:size-4"><MapPin /></div>
          <div><div className="text-xs font-bold">Bakaara Market</div><div className="text-[11px] text-muted">{L('3 xabbo · cabbirka 42', '3 left · size 42')}</div></div>
        </motion.div>
      </div>
    </section>
  )
}

function Categories() {
  const L = useL()
  const lang = useUI((s) => s.lang)
  return (
    <section className="mx-auto max-w-[1400px] px-5 py-10 md:px-8">
      <SectionTitle eyebrow={L('Qaybaha', 'Categories')} title={L('Maxaad raadinaysaa?', 'What are you looking for?')} action={<Link to="/store/shop" className="hidden items-center gap-1 text-sm font-bold text-accent md:flex">{L('Dhammaan', 'All products')}<ChevronRight className="size-4" /></Link>} />
      <div className="no-scrollbar -mx-5 flex snap-x gap-4 overflow-x-auto px-5 pb-4 md:mx-0 md:grid md:grid-cols-4 md:overflow-visible md:px-0 xl:grid-cols-8">
        {CATS.map((c, i) => {
          const n = PRODUCTS.filter((p) => p.cat === c.key).length
          return (
            <motion.div key={c.key} initial={{ opacity: 0, y: 30, rotateY: -30 }} whileInView={{ opacity: 1, y: 0, rotateY: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05, type: 'spring', stiffness: 120 }} className="w-36 shrink-0 snap-start md:w-auto" style={{ transformPerspective: 800 }}>
              <Tilt3D max={14} className="rounded-[22px]">
                <Link to={`/store/shop?cat=${c.key}`} className="slab group block !rounded-[22px] p-3 text-center">
                  <div className="relative grid aspect-square place-items-center overflow-hidden rounded-2xl" style={{ background: `radial-gradient(circle at 50% 40%, ${c.color}55, transparent 70%), var(--surface-3)` }}>
                    <ProductFigure kind={c.kind} color={c.color} className="w-[86%] drop-shadow-[0_14px_12px_rgba(0,0,0,.45)] transition-transform duration-500 group-hover:-translate-y-2 group-hover:scale-110 group-hover:-rotate-6" />
                  </div>
                  <div className="mt-3 truncate text-sm font-bold" style={{ transform: 'translateZ(20px)' }}>{c.name[lang]}</div>
                  <div className="text-[11px] text-muted">{n} {L('nooc', 'styles')}</div>
                </Link>
              </Tilt3D>
            </motion.div>
          )
        })}
      </div>
    </section>
  )
}

function FlashSale() {
  const L = useL()
  const sale = PRODUCTS.filter((p) => p.was)
  const end = React.useMemo(() => { const d = new Date(); d.setHours(23, 59, 59, 0); return d.getTime() }, [])
  return (
    <section className="mx-auto max-w-[1400px] px-5 py-10 md:px-8">
      <div className="slab beam relative overflow-hidden !rounded-[32px] p-5 md:p-8">
        <div className="pointer-events-none absolute -left-20 -top-20 size-80 rounded-full opacity-50 blur-3xl" style={{ background: 'radial-gradient(circle, rgb(var(--t1-rgb) / .6), transparent 70%)' }} />
        <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[.2em] text-accent"><span className="live-dot size-2 rounded-full bg-accent text-accent" />{L('Dalacsiin degdeg ah', 'Flash sale')}</div>
            <h2 className="mt-2 font-display text-4xl font-black leading-none md:text-6xl">{L('Ilaa ', 'Up to ')}<span className="text-gradient">−20%</span>{L(' maanta kaliya', ' today only')}</h2>
            <p className="mt-2 text-sm text-muted">{L('Stock-ga waa xaddidan yahay — laamaha oo dhan ayaa la wadaagaa.', 'Limited stock — shared live across all branches.')}</p>
          </div>
          <Countdown to={end} />
        </div>
        <div className="no-scrollbar relative -mx-5 mt-8 flex snap-x gap-4 overflow-x-auto px-5 pb-4 md:-mx-8 md:px-8">
          {sale.map((p, i) => <div key={p.id} className="w-[250px] shrink-0 snap-start md:w-[280px]"><ProductCard p={p} index={i} /></div>)}
        </div>
      </div>
    </section>
  )
}

function HowItWorks() {
  const L = useL()
  const lang = useUI((s) => s.lang)
  const steps = [
    { icon: MousePointerClick, tone: '', t: L('Dooro', 'Choose'), d: L('Dooro midabka iyo cabbirka — waxaad arkaysaa stock-ga laan kasta si toos ah.', 'Pick colour & size — see live stock at every branch.') },
    { icon: Wallet, tone: 'c-info', t: L('Bixi', 'Pay'), d: L('EVC Plus, Zaad, eDahab — ama WhatsApp ku dalbo oo bixi marka la keeno.', 'EVC Plus, Zaad, eDahab — or order on WhatsApp and pay on delivery.') },
    { icon: PackageCheck, tone: 'c-success', t: L('Hel', 'Receive'), d: L('Ka qaado laanta 2 saac gudahood ama aan kuu keenno — raadraac toos ah.', 'Pick up in 2 hours or get it delivered — with live tracking.') },
  ]
  return (
    <section className="mx-auto max-w-[1400px] px-5 py-14 md:px-8">
      <SectionTitle eyebrow={L('Sida loo dalbado', 'How it works')} title={L('Saddex tallaabo. Hal daqiiqo.', 'Three steps. One minute.')} />
      <div className="grid gap-5 md:grid-cols-3">
        {steps.map((s, i) => (
          <Reveal key={i} delay={i * 0.1}>
            <SpotlightCard className="h-full !rounded-[26px] p-6">
              <div className="flex items-center justify-between"><div className={cn('cube size-14 !rounded-2xl [&_svg]:size-6', s.tone)}><s.icon /></div><span className="font-display text-6xl font-black text-line-strong">0{i + 1}</span></div>
              <h3 className="mt-6 font-display text-2xl font-bold">{s.t}</h3>
              <p className="mt-2 text-sm text-fg-2">{s.d}</p>
              {i === 1 && <div className="mt-5 flex flex-wrap gap-1.5">{PAYMENTS.map((p) => <PayChip key={p.key} name={p.name[lang]} color={p.color} color2={p.color2} small />)}</div>}
            </SpotlightCard>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

function Lookbook() {
  const L = useL()
  const abayas = PRODUCTS.filter((p) => p.cat === 'modest')
  return (
    <section className="mx-auto max-w-[1400px] px-5 py-10 md:px-8">
      <div className="relative overflow-hidden rounded-[36px] p-7 text-white md:p-12" style={{ background: 'radial-gradient(70% 90% at 85% 20%, rgb(var(--t3-rgb) / .55), transparent 60%), linear-gradient(135deg, var(--t-deeper), var(--t-1) 55%, var(--t-2))', boxShadow: '0 2px 0 var(--t-deep), 0 4px 0 var(--t-deeper), 0 40px 80px -30px rgb(var(--t1-rgb) / .8)' }}>
        <div className="dotgrid absolute inset-0 opacity-20" />
        <div className="relative grid items-center gap-8 md:grid-cols-[1fr_1.2fr]">
          <div>
            <div className="text-[11px] font-extrabold uppercase tracking-[.25em] text-white/70">{L('Ururinta Ciidda', 'Eid edit')}</div>
            <h2 className="mt-3 font-display text-4xl font-black leading-[.95] md:text-6xl">{L('Cabaayado xariir ah oo gacan lagu dhammeeyay', 'Hand-finished silk abayas')}</h2>
            <p className="mt-4 max-w-md text-white/80">{L('Afar midab, cabbirro S–XXL, tolmo dahab ah. Beddel cabbir bilaash ah haddii aanu kugu habboonayn.', 'Four colours, sizes S–XXL, gold trims. Free size exchange if it doesn\'t fit.')}</p>
            <Link to="/store/shop?cat=modest" className="mt-7 inline-flex h-12 items-center gap-2 rounded-2xl bg-white px-6 font-bold text-[var(--t-1)] shadow-[0_3px_0_rgba(0,0,0,.25)]">{L('Eeg ururinta', 'Explore the edit')}<ArrowRight className="size-4" /></Link>
          </div>
          <div className="relative flex h-[300px] items-end justify-center md:h-[380px]" style={{ perspective: 1000 }}>
            {abayas.slice(0, 3).map((p, i) => (
              <motion.div key={p.id} initial={{ y: 60, opacity: 0, rotateY: (i - 1) * 30 }} whileInView={{ y: 0, opacity: 1, rotateY: (i - 1) * 18 }} viewport={{ once: true }} transition={{ delay: i * 0.12, type: 'spring', stiffness: 80 }}
                className={cn('absolute bottom-0 w-[46%]', i === 0 && 'left-0', i === 2 && 'right-0', i === 1 && 'z-10 w-[56%]')}>
                <Link to={`/store/p/${p.slug}`} className="block"><ProductFigure kind={p.kind} color={p.colors[i % p.colors.length]!.hex} className="w-full drop-shadow-[0_30px_30px_rgba(0,0,0,.5)] transition-transform duration-500 hover:-translate-y-3" /></Link>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function NearYou() {
  const L = useL()
  const lang = useUI((s) => s.lang)
  const { homeBranch, setHomeBranch } = useShop()
  const inStock = PRODUCTS.filter((p) => p.sizes.some((s) => p.colors.some((_, ci) => variantStock(p, ci, s, homeBranch as Loc) > 0))).slice(0, 4)
  const b = BRANCHES.find((x) => x.id === homeBranch)!
  return (
    <section className="mx-auto max-w-[1400px] px-5 py-10 md:px-8">
      <SectionTitle eyebrow={L('Laantaada', 'Your branch')} title={<>{L('Diyaar ', 'Ready at ')}<span className="text-gradient">{b.name}</span></>} />
      <div className="mb-6 flex flex-wrap gap-2">
        {BRANCHES.map((x) => (
          <button key={x.id} onClick={() => setHomeBranch(x.id as Loc)} className={cn('relative z-0 flex h-10 cursor-pointer items-center gap-2 rounded-xl px-4 text-sm font-bold transition-colors', homeBranch === x.id ? 'text-white' : 'border border-line bg-surface-3 text-muted hover:text-fg')}>
            {homeBranch === x.id && <motion.span layoutId="branch-pill" className="absolute inset-0 -z-10 rounded-xl bg-brand-gradient shadow-[0_2px_0_var(--t-deep)]" />}
            <MapPin className="size-4" />{x.name}
          </button>
        ))}
      </div>
      <div className="mb-6 flex flex-wrap items-center gap-4 text-sm text-fg-2"><span className="flex items-center gap-1.5"><Store className="size-4 text-accent" />{b.area[lang]}</span><span className="flex items-center gap-1.5"><Check className="size-4 text-success" />{L(`Ka qaado ${b.pickup} gudahood`, `Pickup ready in ${b.pickup}`)}</span><span className="mono text-muted">{b.hours[lang]}</span></div>
      <div className="grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">{inStock.map((p, i) => <ProductCard key={p.id} p={p} index={i} />)}</div>
    </section>
  )
}

function Reviews() {
  const L = useL()
  const lang = useUI((s) => s.lang)
  return (
    <section className="mx-auto max-w-[1400px] px-5 py-14 md:px-8">
      <SectionTitle eyebrow={L('Macaamiisheena', 'Customers')} title={<>4.9 <Star className="inline size-9 fill-accent text-accent md:size-12" /> <span className="text-muted">· 3,180 {L('faallo', 'reviews')}</span></>} />
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {REVIEWS.map((r, i) => (
          <Reveal key={i} delay={i * 0.08}>
            <Tilt3D max={7} className="rounded-[24px]">
              <div className="slab h-full !rounded-[24px] p-5">
                <Stars value={r.stars} />
                <p className="mt-3 text-sm leading-relaxed text-fg-2">“{r.text[lang]}”</p>
                <div className="mt-5 flex items-center gap-3"><Avatar name={r.name} hue={r.hue} size={36} /><div><div className="text-sm font-bold">{r.name}</div><div className="text-[11px] text-muted">{r.city} · {r.verified && <span className="text-success">✓ {L('Iibsade la hubo', 'Verified buyer')}</span>}</div></div></div>
              </div>
            </Tilt3D>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

function Trust() {
  const L = useL()
  const items = [
    [Truck, L('Keenis maanta', 'Same-day delivery'), L('Muqdisho & Hargeysa', 'Mogadishu & Hargeisa')],
    [Smartphone, L('Lacag-bixin mobile', 'Mobile money'), 'EVC · Zaad · eDahab'],
    [ShieldCheck, L('Asal 100%', '100% genuine'), L('Rasiid rasmi ah', 'Official receipt')],
    [Store, L('Ka qaado laanta', 'Click & collect'), L('4 laamood', '4 branches')],
  ] as const
  return (
    <section className="mx-auto max-w-[1400px] px-5 py-6 md:px-8">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {items.map(([I, t, s], i) => (
          <div key={i} className="slab-flat flex items-center gap-3 p-4"><div className="cube size-10 shrink-0 !rounded-xl [&_svg]:size-4"><I /></div><div className="min-w-0"><div className="truncate text-sm font-bold">{t}</div><div className="truncate text-[11px] text-muted">{s}</div></div></div>
        ))}
      </div>
    </section>
  )
}

export default function HomePage() {
  const L = useL()
  const newIn = PRODUCTS.filter((p) => p.tags.includes('new') || p.tags.includes('best')).slice(0, 8)
  const recent = useShop((s) => s.recent)
  return (
    <>
      <Hero />
      <Trust />
      <Categories />
      <FlashSale />
      <section className="mx-auto max-w-[1400px] px-5 py-10 md:px-8">
        <SectionTitle eyebrow={L('Cusub & caan ah', 'New & trending')} title={L('Hadda la jecel yahay', 'Loved right now')} action={<Link to="/store/shop" className="flex items-center gap-1 text-sm font-bold text-accent">{L('Dhammaan', 'View all')}<ChevronRight className="size-4" /></Link>} />
        <div className="grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">{newIn.map((p, i) => <ProductCard key={p.id} p={p} index={i} />)}</div>
      </section>
      <Lookbook />
      <HowItWorks />
      <NearYou />
      <Reviews />
      {recent.length > 0 && (
        <section className="mx-auto max-w-[1400px] px-5 py-10 md:px-8">
          <SectionTitle title={L('Aad dhowaan eegtay', 'Recently viewed')} />
          <div className="no-scrollbar flex gap-4 overflow-x-auto pb-4">{recent.map((id) => PRODUCTS.find((p) => p.id === id)).filter(Boolean).map((p, i) => <div key={p!.id} className="w-[230px] shrink-0"><ProductCard p={p!} index={i} /></div>)}</div>
        </section>
      )}
    </>
  )
}
