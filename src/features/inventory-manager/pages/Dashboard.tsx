import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { motion } from 'framer-motion'
import { Area, AreaChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Boxes, Package, Siren, Ruler, ArrowLeftRight, Hourglass, PackagePlus, ScanLine, ShoppingCart, Sparkles, CalendarDays, Clock, ArrowRight, Warehouse, Truck, History, Ship, AlertTriangle, CheckCircle2, ArrowDownLeft, ArrowUpRight, Layers, Gauge } from 'lucide-react'
import { KpiCard, Card, CardHeader, ChartTooltip, AnimatedNumber } from '@inventory/components/three'
import { Donut3D } from '@inventory/components/three/extra'
import { IsoWarehouse, PalletHero, Conveyor, SizeRun3D, StockTowers, AgeShelf } from '@inventory/components/three/inv'
import { Badge, Button, Meter, PillTabs } from '@inventory/components/ui/primitives'
import { MoveBadge, StockMoveDialog } from '@inventory/components/inv/bits'
import { useInv } from '@inventory/store/inv'
import { useUI } from '@inventory/store/ui'
import { ME, ZONES, weekly, daysCover, AGE_BUCKETS, ageBucket } from '@inventory/data/inv'
import { branches, branchName, brokenSizeRun, categories, isDead, isLow, totalStock } from '@inventory/data/mock'
import { useL } from '@inventory/i18n'
import { cn, fmtUSD, fmtCompact, fmtNum } from '@inventory/lib/utils'
import { useLiveStock } from '@/hooks/useLiveErp'
import { useSession } from '@/stores/session'

export default function DashboardPage() {
  const L = useL()
  const nav = useNavigate()
  const branch = useUI((s) => s.branch)
  const sessionUser = useSession((s) => s.user)
  const { data: liveStock } = useLiveStock()
  const invName = sessionUser?.name ?? ''
  const hour = new Date().getHours()
  const greet = hour < 12 ? L('Subax wanaagsan', 'Good morning') : hour < 17 ? L('Galab wanaagsan', 'Good afternoon') : L('Habeen wanaagsan', 'Good evening')
  const { products, transfers, purchases, moves, counts } = useInv()
  const [moveOpen, setMoveOpen] = useState(false)
  const [zone, setZone] = useState('A')
  const [range, setRange] = useState<'12w' | '6w'>('12w')

  const skus = products.reduce((a, p) => a + p.variants.length, 0)
  const units = products.reduce((a, p) => a + totalStock(p, branch), 0)
  const value = products.reduce((a, p) => a + totalStock(p, branch) * p.cost, 0)
  const retail = products.reduce((a, p) => a + totalStock(p, branch) * p.price, 0)
  const low = products.filter(isLow)
  const broken = products.filter(brokenSizeRun)
  const dead = products.filter(isDead)
  const deadValue = dead.reduce((a, p) => a + totalStock(p) * p.cost, 0)
  const pendingTr = transfers.filter((t) => t.status === 'requested' || t.status === 'approved')
  const inTransit = transfers.filter((t) => t.status === 'in_transit')
  const inbound = purchases.filter((p) => p.status === 'in_transit' || p.status === 'ordered' || p.status === 'partial')
  const runningCount = counts.find((c) => c.status === 'running')
  const avgCover = Math.round(products.reduce((a, p) => a + Math.min(180, daysCover(p)), 0) / products.length)

  const byCat = useMemo(() => categories.filter((c) => !c.parent).map((c) => ({ label: L(c.so, c.name), value: products.filter((p) => p.category === c.id || categories.find((x) => x.id === p.category)?.parent === c.id).reduce((a, p) => a + totalStock(p, branch) * p.cost, 0), color: c.color })).filter((x) => x.value > 0), [products, branch, L])
  const towers = branches.map((b) => ({ label: b.name.split(' ')[0]!, value: products.reduce((a, p) => a + totalStock(p, b.id), 0), capacity: b.isWarehouse ? 8000 : 3000, hue: b.hue, warehouse: b.isWarehouse }))
  const ages = AGE_BUCKETS.map((b) => { const ps = products.filter((p) => ageBucket(p.lastSoldDays) === b.key); return { label: L(b.so, b.en), value: ps.reduce((a, p) => a + totalStock(p) * p.cost, 0), color: b.color, count: ps.length } })
  const z = ZONES.find((x) => x.id === zone)!
  const brokenTop = broken[0]
  const sizeRun = brokenTop ? brokenTop.sizes.map((s) => ({ size: s, qty: brokenTop.variants.filter((v) => v.size === s).reduce((a, v) => a + (branch === 'all' ? (v.stock.hq ?? 0) + (v.stock.bakaara ?? 0) + (v.stock.hargeisa ?? 0) + (v.stock.garowe ?? 0) : v.stock[branch] ?? 0), 0) })) : []

  const queue = [
    { n: pendingTr.filter((t) => t.status === 'requested').length, so: 'Codsiyo u-wareejin oo sugaya', en: 'Transfer requests to approve', to: '/inventory/transfers', icon: ArrowLeftRight, tone: 'c-violet' },
    { n: inbound.filter((p) => p.status === 'in_transit' || p.status === 'partial').length, so: 'Gaadiid / PO diyaar u ah GRN', en: 'Shipments ready for GRN', to: '/inventory/purchases?tab=receive', icon: PackagePlus, tone: 'c-success' },
    { n: low.length, so: 'Alaab stock-geedu yar yahay', en: 'Low-stock items to reorder', to: '/inventory/alerts', icon: Siren, tone: 'c-danger' },
    { n: broken.length, so: 'Cabbirro jaban (size-run)', en: 'Broken size-runs', to: '/inventory/alerts?tab=sizes', icon: Ruler, tone: 'c-warning' },
    { n: runningCount ? runningCount.lines.filter((l) => l.counted === null).length : 0, so: 'Saf tirin ah oo harsan', en: 'Count lines left to scan', to: '/inventory/stock-count', icon: ScanLine, tone: 'c-info' },
  ]
  const chart = range === '12w' ? weekly : weekly.slice(6)

  return (
    <div className="space-y-6">
      <motion.section initial={{ opacity: 0, y: 20, rotateX: -8 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ type: 'spring', stiffness: 90, damping: 16 }} style={{ transformPerspective: 1400 }} className="slab beam relative overflow-hidden !rounded-[30px] p-6 md:p-8">
        <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(60% 120% at 100% 0%, rgba(233,67,18,.35), transparent 60%), radial-gradient(40% 80% at 0% 100%, rgba(188,0,7,.25), transparent 60%)' }} />
        <div className="relative grid items-center gap-8 xl:grid-cols-[1.35fr_1fr]">
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <Badge tone="brand"><Sparkles className="size-3" />{ME.code} · {L('Maamulaha Bakhaarka', 'Inventory Manager')}</Badge>
              <Badge tone="success"><Warehouse className="size-3" />{branch === 'all' ? L('Shabakadda oo dhan', 'Whole network') : branchName(branch)}</Badge>
              {liveStock && <Badge tone="success" dot>Supabase DB · {liveStock.total} SKUs</Badge>}
              <Badge tone="neutral"><CalendarDays className="size-3" />{new Date(2026, 11, 18).toLocaleDateString(L('so-SO', 'en-GB'), { weekday: 'long', day: 'numeric', month: 'long' })}</Badge>
            </div>
            <h1 className="font-display text-3xl font-bold tracking-tight md:text-[42px] md:leading-[1.05]">{greet}{invName ? <>, <span className="text-gradient">{invName}</span></> : null} 📦</h1>
            <p className="mt-2 max-w-xl text-sm text-muted md:text-base">{L(`Bakhaarku waa ${Math.round((ZONES.reduce((a, x) => a + x.used, 0) / ZONES.reduce((a, x) => a + x.capacity, 0)) * 100)}% buuxa. ${inTransit.length} gaadiid ayaa jidka ku jira, ${inbound.length} PO ayaa imanaya — ${queue.reduce((a, q) => a + q.n, 0)} shay ayaa ku sugaya maanta.`, `The warehouse is ${Math.round((ZONES.reduce((a, x) => a + x.used, 0) / ZONES.reduce((a, x) => a + x.capacity, 0)) * 100)}% full. ${inTransit.length} shipments on the road, ${inbound.length} POs inbound — ${queue.reduce((a, q) => a + q.n, 0)} items need you today.`)}</p>
            <div className="mt-6 flex flex-wrap items-end gap-8">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-[.18em] text-muted">{L('Qiimaha stock-ga (kharash)', 'Stock value at cost')}</div>
                <div className="mono text-5xl font-extrabold tracking-tight md:text-6xl"><AnimatedNumber value={value} format={(n) => fmtUSD(n)} /></div>
                <div className="mt-2 flex items-center gap-2 text-sm"><Badge tone="success">{fmtCompact(retail)} {L('qiimaha iibka', 'at retail')}</Badge><span className="text-muted">{fmtNum(units)} {L('xabbo', 'units')}</span></div>
              </div>
              <div className="flex gap-6 pb-2">
                <div><div className="text-[10px] font-bold uppercase tracking-wider text-muted">SKUs</div><div className="mono text-2xl font-bold">{fmtNum(skus)}</div></div>
                <div><div className="text-[10px] font-bold uppercase tracking-wider text-muted">{L('Maalmo daboolis', 'Days of cover')}</div><div className="mono text-2xl font-bold text-success">{avgCover}d</div></div>
                <div><div className="text-[10px] font-bold uppercase tracking-wider text-muted">{L('Saxnaanta tirinta', 'Count accuracy')}</div><div className="mono text-2xl font-bold">{counts.find((c) => c.status === 'done')?.accuracy ?? 98}%</div></div>
              </div>
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              <Button variant="primary" size="lg" onClick={() => setMoveOpen(true)}><PackagePlus />{L('Stock geli', 'Stock in')}</Button>
              <Button size="lg" onClick={() => nav('/inventory/purchases?tab=receive')}><Ship />{L('Hel alaab (GRN)', 'Receive (GRN)')}</Button>
              <Button size="lg" onClick={() => nav('/inventory/transfers?new=1')}><ArrowLeftRight />{L('U wareeji', 'Transfer')}</Button>
              <Button size="lg" onClick={() => nav('/inventory/stock-count')}><ScanLine />{L('Tiri', 'Count')}</Button>
            </div>
          </div>
          <div className="relative hidden md:block"><PalletHero /></div>
        </div>
      </motion.section>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <KpiCard index={0} label={L('Wadarta SKU', 'Total SKUs')} value={skus} icon={<Package />} foot={<span>{products.length} {L('alaab', 'products')} · {products.filter((p) => p.status === 'active').length} {L('firfircoon', 'active')}</span>} spark={weekly.map((w, i) => ({ i, v: w.in }))} />
        <KpiCard index={1} label={L('Qiimaha stock-ga', 'Stock value')} value={value} format={(n) => fmtUSD(n)} icon={<Boxes />} tone="c-success" delta={3.8} sparkColor="#22D39A" spark={weekly.map((w, i) => ({ i, v: w.in - w.out + 500 }))} foot={<span>{L('Faa’iido suurtagal', 'Potential margin')} {fmtCompact(retail - value)}</span>} />
        <KpiCard index={2} label={L('Stock yar & cabbir jaban', 'Low stock & broken sizes')} value={low.length + broken.length} icon={<Siren />} tone="c-danger" foot={<span><b className="text-danger">{low.length}</b> {L('yar', 'low')} · <b className="text-warning">{broken.length}</b> {L('size-run', 'size-runs')}</span>} />
        <KpiCard index={3} label={L('U-wareejin sugaya', 'Pending transfers')} value={pendingTr.length + inTransit.length} icon={<ArrowLeftRight />} tone="c-violet" foot={<span>{pendingTr.length} {L('sugaya', 'waiting')} · {inTransit.length} {L('jidka', 'on the road')}</span>} />
        <KpiCard index={4} label={L('Alaab fadhiya 30d+', 'Dead stock 30d+')} value={deadValue} format={(n) => fmtUSD(n)} icon={<Hourglass />} tone="c-warning" foot={<span>{dead.length} {L('alaab aan dhaqaaqin', 'items not moving')}</span>} />
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title={L('Bakhaarka dhexe · 3D', 'Central warehouse · 3D')} subtitle={L('Guji khaanad si aad u aragto buuxsanka', 'Click a rack to inspect its fill level')} icon={<Warehouse />} action={<Button size="sm" onClick={() => nav('/inventory/warehouse')}>{L('Khariidadda', 'Full map')} <ArrowRight /></Button>} />
          <div className="grid items-center gap-4 lg:grid-cols-[1.6fr_1fr]">
            <IsoWarehouse zones={ZONES.map((x) => ({ id: x.id, label: x.name, x: x.x, y: x.y, w: x.w, d: x.d, h: x.h, fill: Math.round((x.used / x.capacity) * 100), hue: x.hue, kind: x.kind }))} active={zone} onPick={setZone} height={320} />
            <motion.div key={zone} initial={{ opacity: 0, rotateY: -20 }} animate={{ opacity: 1, rotateY: 0 }} className="slab-flat space-y-3 p-4" style={{ transformPerspective: 800 }}>
              <div className="flex items-center gap-2"><div className="cube size-10 text-sm font-black">{z.id}</div><div><div className="font-display font-semibold">{L(z.so, z.name)}</div><div className="text-[11px] uppercase tracking-wider text-muted">{z.kind}</div></div></div>
              <div className="flex items-end justify-between"><span className="mono text-3xl font-extrabold">{Math.round((z.used / z.capacity) * 100)}%</span><span className="mono text-xs text-muted">{fmtNum(z.used)} / {fmtNum(z.capacity)}</span></div>
              <Meter value={z.used} max={z.capacity} tone={z.used / z.capacity > 0.85 ? 'danger' : 'brand'} height={10} />
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-xl bg-surface-3 p-2"><div className="text-muted">{L('Heerar', 'Levels')}</div><div className="mono font-bold">{z.h}</div></div>
                <div className="rounded-xl bg-surface-3 p-2"><div className="text-muted">{L('Bannaan', 'Free')}</div><div className="mono font-bold text-success">{fmtNum(z.capacity - z.used)}</div></div>
              </div>
              {z.used / z.capacity > 0.85 && <div className="flex items-center gap-2 rounded-xl border border-danger/30 bg-danger/10 p-2 text-xs text-danger"><AlertTriangle className="size-4" />{L('Khaanaddan way buuxsantay — u guuri kartoonnada E', 'Rack nearly full — overflow to bulk zone E')}</div>}
            </motion.div>
          </div>
        </Card>
        <Card>
          <CardHeader title={L('Hawlaha ku sugaya', 'Waiting on you')} subtitle={L('Guji si aad u furto', 'Click to jump in')} icon={<AlertTriangle />} />
          <div className="space-y-2">
            {queue.map((q) => (
              <button key={q.en} onClick={() => nav(q.to)} className="group flex w-full items-center gap-3 rounded-2xl border border-line bg-surface-3/60 p-3 text-left transition hover:-translate-y-0.5 hover:border-accent/40 cursor-pointer">
                <div className={cn('cube size-10 shrink-0 [&_svg]:size-4', q.tone)}><q.icon /></div>
                <span className="flex-1 text-sm font-medium">{L(q.so, q.en)}</span>
                <span className={cn('mono grid h-7 min-w-7 place-items-center rounded-lg px-2 text-sm font-bold', q.n ? 'bg-accent/15 text-accent' : 'bg-success/15 text-success')}>{q.n || <CheckCircle2 className="size-4" />}</span>
                <ArrowRight className="size-4 text-muted transition group-hover:translate-x-1 group-hover:text-accent" />
              </button>
            ))}
          </div>
          {runningCount && (
            <div className="mt-4 rounded-2xl border border-line p-3">
              <div className="flex items-center justify-between text-xs"><span className="flex items-center gap-1.5 font-semibold"><ScanLine className="size-3.5 text-accent" />{runningCount.id} · {runningCount.name}</span><span className="mono text-muted">{runningCount.lines.filter((l) => l.counted !== null).length}/{runningCount.lines.length}</span></div>
              <Meter value={runningCount.lines.filter((l) => l.counted !== null).length} max={runningCount.lines.length} className="mt-2" />
            </div>
          )}
        </Card>
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <Card>
          <CardHeader title={L('Buuxsanka goobaha', 'Fill level by location')} subtitle={L('Xabbo vs awood', 'Units vs capacity')} icon={<Gauge />} />
          <StockTowers items={towers} height={250} />
        </Card>
        <Card>
          <CardHeader title={L('Soo galay vs ka baxay', 'Stock in vs out')} subtitle={L('Toddobaadle · xabbo', 'Weekly · units')} icon={<History />} action={<PillTabs id="wr" size="sm" value={range} onChange={setRange} items={[{ value: '6w', label: '6W' }, { value: '12w', label: '12W' }]} />} />
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={chart} margin={{ top: 6, right: 4, left: -18, bottom: 0 }}>
              <defs>
                <linearGradient id="d-in" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#22D39A" stopOpacity={0.45} /><stop offset="1" stopColor="#22D39A" stopOpacity={0} /></linearGradient>
                <linearGradient id="d-out" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E94312" stopOpacity={0.45} /><stop offset="1" stopColor="#E94312" stopOpacity={0} /></linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
              <XAxis dataKey="w" tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)', fontSize: 10 }} />
              <YAxis tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)', fontSize: 10 }} />
              <Tooltip content={<ChartTooltip />} />
              <Legend iconType="circle" wrapperStyle={{ fontSize: 11 }} />
              <Area dataKey="in" name={L('Soo galay', 'In')} type="monotone" stroke="#22D39A" strokeWidth={2.5} fill="url(#d-in)" />
              <Area dataKey="out" name={L('Ka baxay', 'Out')} type="monotone" stroke="#E94312" strokeWidth={2.5} fill="url(#d-out)" />
            </AreaChart>
          </ResponsiveContainer>
        </Card>
        <Card>
          <CardHeader title={L('Qiimaha stock-ga · qaybaha', 'Stock value by category')} subtitle={L('Kharash · USD', 'At cost · USD')} icon={<Layers />} />
          <div className="grid place-items-center"><Donut3D data={byCat} size={230} center={<span className="mono text-xl font-extrabold">{fmtCompact(value)}</span>} sub={L('wadar', 'total')} /></div>
          <div className="mt-2 grid grid-cols-2 gap-1.5">{byCat.slice(0, 6).map((c) => <div key={c.label} className="flex items-center gap-1.5 text-[11px]"><span className="size-2 rounded-full" style={{ background: c.color }} /><span className="truncate text-muted">{c.label}</span><span className="mono ml-auto font-semibold">{fmtCompact(c.value)}</span></div>)}</div>
        </Card>
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <Card>
          <CardHeader title={L('Dib u dalbo · stock yar', 'Reorder list · low stock')} subtitle={L('Maalmaha daboolka ee ka hadhay', 'Days of cover remaining')} icon={<Siren />} action={<Button size="sm" variant="ghost" onClick={() => nav('/inventory/alerts')}><ArrowRight /></Button>} />
          <div className="space-y-2">
            {low.sort((a, b) => daysCover(a) - daysCover(b)).slice(0, 6).map((p) => {
              const dc = daysCover(p)
              return (
                <div key={p.id} className="flex items-center gap-3 rounded-xl px-1 py-1.5">
                  <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface-3 text-xl">{p.emoji}</div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between text-sm"><span className="truncate font-medium">{p.name}</span><span className={cn('mono text-xs font-bold', dc < 7 ? 'text-danger' : 'text-warning')}>{dc}d</span></div>
                    <Meter value={Math.min(dc, 30)} max={30} tone={dc < 7 ? 'danger' : 'warning'} height={5} className="mt-1" />
                  </div>
                  <Button size="sm" variant="ghost" onClick={() => nav(`/inventory/purchases?new=1&p=${p.id}`)}><ShoppingCart /></Button>
                </div>
              )
            })}
          </div>
        </Card>
        <Card>
          <CardHeader title={L('Cabbir jaban · size-run', 'Broken size-run')} subtitle={brokenTop ? `${brokenTop.emoji} ${brokenTop.name} · ${L('dukaamada', 'shop floors')}` : ''} icon={<Ruler />} action={<Button size="sm" variant="ghost" onClick={() => nav('/inventory/alerts?tab=sizes')}><ArrowRight /></Button>} />
          {brokenTop && <SizeRun3D sizes={sizeRun} target={brokenTop.reorder / 2} height={200} />}
          <div className="mt-2 flex items-center justify-between rounded-xl bg-surface-3 p-2.5 text-xs"><span className="text-muted">{L('Wadarta size-run jaban', 'Total broken size-runs')}</span><Badge tone="warning">{broken.length}</Badge></div>
        </Card>
        <Card>
          <CardHeader title={L('Gaadiidka jidka ku jira', 'Shipments on the road')} subtitle={`${inTransit.length} ${L('u-wareejin', 'transfers')} · ${inbound.length} PO`} icon={<Truck />} action={<Button size="sm" variant="ghost" onClick={() => nav('/inventory/transfers')}><ArrowRight /></Button>} />
          <Conveyor items={[...inTransit.map((t) => ({ id: t.id })), ...inbound.slice(0, 3).map((p) => ({ id: p.id }))]} from={L('Bakhaarka', 'Warehouse')} to={L('Laamaha', 'Branches')} />
          <div className="mt-5 space-y-1.5">
            {inbound.slice(0, 4).map((po) => (
              <button key={po.id} onClick={() => nav(`/inventory/purchases?id=${po.id}`)} className="flex w-full items-center gap-2 rounded-xl px-2 py-1.5 text-left text-xs hover:bg-surface-3 cursor-pointer">
                <Ship className="size-4 text-info" /><span className="mono font-bold text-accent">{po.id}</span><span className="flex-1 truncate text-muted">{po.supplier}</span><span className="mono">{po.items}u</span>
              </button>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardHeader title={L('Dhaqdhaqaaqa stock-ga ee tooska ah', 'Live stock movement ledger')} subtitle={L('Iib, GRN, u-wareejin, hagaajin, dhaawac', 'Sales, GRN, transfers, adjustments, damage')} icon={<History />} action={<Button size="sm" onClick={() => nav('/inventory/stock?tab=moves')}>{L('Dhammaan', 'All')} <ArrowRight /></Button>} />
          <div className="space-y-1">
            {moves.slice(0, 8).map((m) => (
              <div key={m.id} className="flex items-center gap-3 rounded-xl px-2 py-1.5 hover:bg-surface-3">
                <span className={cn('grid size-8 place-items-center rounded-lg', m.qty > 0 ? 'bg-success/15 text-success' : 'bg-danger/15 text-danger')}>{m.qty > 0 ? <ArrowDownLeft className="size-4" /> : <ArrowUpRight className="size-4" />}</span>
                <div className="min-w-0 flex-1"><div className="truncate text-sm font-medium">{m.product} <span className="text-xs text-muted">· {m.variant}</span></div><div className="text-[11px] text-muted">{branchName(m.branch)} · {m.by} · <span className="mono">{m.date} {m.time}</span></div></div>
                <MoveBadge t={m.type} />
                <span className={cn('mono w-12 text-right font-bold', m.qty > 0 ? 'text-success' : 'text-danger')}>{m.qty > 0 ? '+' : ''}{m.qty}</span>
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <CardHeader title={L('Da’da stock-ga · alaab fadhiya', 'Stock age · dead stock')} subtitle={L('Maalmo laga soo iibiyay', 'Days since last sale')} icon={<Hourglass />} action={<Button size="sm" variant="ghost" onClick={() => nav('/inventory/alerts?tab=dead')}><ArrowRight /></Button>} />
          <AgeShelf buckets={ages} />
          <div className="mt-4 space-y-1.5">
            {dead.slice(0, 3).map((p) => <div key={p.id} className="flex items-center gap-2 text-xs"><span className="text-lg">{p.emoji}</span><span className="flex-1 truncate">{p.name}</span><Badge tone="violet">{p.lastSoldDays}d</Badge><span className="mono w-16 text-right">{fmtUSD(totalStock(p) * p.cost)}</span></div>)}
          </div>
          <div className="mt-3 flex items-center gap-2 rounded-xl border border-violet/30 bg-violet/10 p-2.5 text-xs text-violet"><Clock className="size-4" />{L('Talo: qiimo-dhimis 15% ama u wareeji laan iib badan', 'Tip: 15% markdown or move to a faster branch')}</div>
        </Card>
      </div>
      <StockMoveDialog open={moveOpen} onOpenChange={setMoveOpen} mode="in" />
    </div>
  )
}
