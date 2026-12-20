import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { motion } from 'framer-motion'
import { Area, Bar, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis, BarChart } from 'recharts'
import {
  DollarSign, TrendingUp, HandCoins, PiggyBank, PackageX, Hourglass, ShoppingCart, FileText, ArrowLeftRight, Receipt, ArrowRight, Store, Sparkles, CheckCircle2, AlertTriangle, Smartphone, Banknote, CalendarDays,
} from 'lucide-react'
import { KpiCard, Card, CardHeader, ChartTooltip, AnimatedNumber, Tilt3D, RingGauge } from '@manager/components/three'
import { BranchCity, CoinStacks, Donut3D, Heatmap, Podium } from '@manager/components/three/extra'
import { Badge, Button, Meter, PillTabs, StatusBadge, Avatar } from '@manager/components/ui/primitives'
import { useL } from '@manager/i18n'
import { useAuth } from '@manager/store/auth'
import { useUI } from '@manager/store/ui'
import { useSession } from '@/stores/session'
import { useDashboardOverview } from '@/hooks/useLiveErp'
import { approvals, branches, daily, heat, isDead, isLow, monthly, payMeta, products, sales, shopBranches, totalStock, type PayMethod } from '@manager/data/mock'
import { cn, fmtCompact, fmtUSD } from '@manager/lib/utils'
import logo from '@manager/assets/sombill-logo.jpeg'

const spark = (k: 'total' | 'expenses' | 'cash' | 'mobile' | 'orders') => daily.slice(-14).map((d, i) => ({ i, v: d[k] }))

export default function DashboardPage() {
  const L = useL()
  const nav = useNavigate()
  const user = useAuth((s) => s.user)
  const sessionUser = useSession((s) => s.user)
  const sessionOrg = useSession((s) => s.organization)
  const branch = useUI((s) => s.branch)
  const { data: live } = useDashboardOverview(branch)
  const [range, setRange] = useState<'12m' | '30d'>('12m')
  const [pickBranch, setPickBranch] = useState('hq')

  const displayName = sessionUser?.name ?? user?.name ?? 'Hodan'
  const displayBusiness = sessionOrg?.name ?? user?.business ?? 'Hodan Fashion & Footwear'
  const scope = branch === 'all' ? 1 : (branches.find((b) => b.id === branch)?.revenue ?? 0) / 132270
  const today = daily[daily.length - 1]!
  const todaySales = live?.today?.sales ?? today.total * scope
  const todayOrders = live?.today?.orders ?? Math.round(today.orders * scope)
  const pendingApprovalCount = live?.pendingApprovals ?? approvals.length
  const month = monthly[11]!
  const low = products.filter(isLow)
  const dead = products.filter(isDead)
  const top = useMemo(() => [...products].sort((a, b) => b.sold30 * b.price - a.sold30 * a.price).slice(0, 3), [])
  const methods = useMemo(() => {
    const m: Partial<Record<PayMethod, number>> = {}
    sales.forEach((s) => { m[s.method] = (m[s.method] ?? 0) + s.total })
    return (Object.entries(m) as [PayMethod, number][]).sort((a, b) => b[1] - a[1]).map(([k, v]) => ({ label: payMeta[k].label, value: v, color: payMeta[k].color }))
  }, [])
  const cash30 = daily.reduce((a, d) => a + d.cash, 0) * scope
  const mobile30 = daily.reduce((a, d) => a + d.mobile, 0) * scope
  const other30 = daily.reduce((a, d) => a + d.other, 0) * scope
  const hour = new Date().getHours()
  const greet = hour < 12 ? L('Subax wanaagsan', 'Good morning') : hour < 17 ? L('Galab wanaagsan', 'Good afternoon') : L('Habeen wanaagsan', 'Good evening')
  const sel = branches.find((b) => b.id === pickBranch)!

  return (
    <div className="space-y-6">
      {/* ───────── hero ───────── */}
      <motion.section initial={{ opacity: 0, y: 20, rotateX: -8 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ type: 'spring', stiffness: 90, damping: 16 }} style={{ transformPerspective: 1400 }}
        className="slab beam relative overflow-hidden !rounded-[30px] p-6 md:p-8">
        <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(60% 120% at 100% 0%, rgba(233,67,18,.35), transparent 60%), radial-gradient(40% 80% at 0% 100%, rgba(188,0,7,.25), transparent 60%)' }} />
        <div className="relative grid items-center gap-8 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <Badge tone="brand"><Sparkles className="size-3" />{displayBusiness}</Badge>
              <Badge tone="success" dot>{live ? L('Supabase DB · Live', 'Supabase DB · Live') : L('4 laamood way furan yihiin', '4 branches open')}</Badge>
              <Badge tone="neutral"><CalendarDays className="size-3" />{new Date().toLocaleDateString(L('so-SO', 'en-GB'), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</Badge>
            </div>
            <h1 className="font-display text-3xl font-bold tracking-tight md:text-[42px] md:leading-[1.05]">
              {greet}, <span className="text-gradient">{displayName.split(' ')[0]}</span> 👋
            </h1>
            <p className="mt-2 max-w-xl text-sm text-muted md:text-base">
              {L(`Iibka maanta wuxuu ka sarreeyaa celceliska toddobaadka 12.4%. ${pendingApprovalCount} codsi ayaa sugaya ansixintaada, ${low.length} alaab ah stock-goodu wuu yaraaday.`, `Today's sales are 12.4% above the weekly average. ${pendingApprovalCount} requests are waiting for your approval and ${low.length} products are running low.`)}
            </p>
            <div className="mt-6 flex flex-wrap items-end gap-8">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-[.18em] text-muted">{L('Iibka maanta', "Today's sales")}</div>
                <div className="mono text-5xl font-extrabold tracking-tight md:text-6xl"><AnimatedNumber value={todaySales} format={(n) => fmtUSD(n)} /></div>
              </div>
              <div className="flex gap-6 pb-2">
                <div><div className="text-[10px] font-bold uppercase tracking-wider text-muted">{L('Dalabyo', 'Orders')}</div><div className="mono text-2xl font-bold">{todayOrders}</div></div>
                <div><div className="text-[10px] font-bold uppercase tracking-wider text-muted">{L('Celcelis', 'Avg ticket')}</div><div className="mono text-2xl font-bold">{fmtUSD(todayOrders > 0 ? todaySales / todayOrders : 0, 2)}</div></div>
                <div><div className="text-[10px] font-bold uppercase tracking-wider text-muted">{L('Faa\'iido', 'Gross margin')}</div><div className="mono text-2xl font-bold text-success">36.2%</div></div>
              </div>
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              <Button variant="primary" onClick={() => nav('/manager/purchases?new=1')}><ShoppingCart />{L('Dalab iibsi', 'Purchase order')}</Button>
              <Button onClick={() => nav('/manager/quotations?new=1')}><FileText />{L('Qiimo-sheeg', 'Quotation')}</Button>
              <Button onClick={() => nav('/manager/stock-transfers?new=1')}><ArrowLeftRight />{L('U-wareeji stock', 'Transfer stock')}</Button>
              <Button onClick={() => nav('/manager/expenses?new=1')}><HandCoins />{L('Kharash', 'Expense')}</Button>
            </div>
          </div>
          <div className="hidden lg:block">
            <Tilt3D max={14} glare={false}>
              <div className="relative mx-auto h-[300px] w-[340px]">
                <div className="absolute inset-0 rounded-full border border-accent/25" style={{ animation: 'spinA 14s linear infinite' }} />
                <div className="absolute inset-[10%] rounded-full border-2 border-dashed border-brand/40" style={{ animation: 'spinB 18s linear infinite' }} />
                <motion.img src={logo} alt="SomBill" animate={{ y: [0, -10, 0], rotateY: [-8, 8, -8] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute left-1/2 top-1/2 size-[150px] -translate-x-1/2 -translate-y-1/2 rounded-[34px] object-cover"
                  style={{ boxShadow: '0 1px 0 #7a0005,0 2px 0 #6a0004,0 3px 0 #5a0003,0 4px 0 #4a0003,0 5px 0 #3a0002,0 6px 0 #2a0002,0 30px 60px -10px rgba(188,0,7,.9)' }} />
                {[{ l: L('Iib', 'Sales'), v: '+12.4%', x: 0, y: 18, c: 'text-success' }, { l: 'EVC Plus', v: '48%', x: 236, y: 0, c: 'text-accent' }, { l: L("Faa'iido", 'Profit'), v: `$${fmtCompact(month.profit)}`, x: 244, y: 224, c: 'text-fg' }, { l: 'Stock', v: `${low.length} ⚠`, x: 6, y: 236, c: 'text-warning' }].map((c, i) => (
                  <motion.div key={c.l} animate={{ y: [0, -8, 0] }} transition={{ duration: 3 + i, repeat: Infinity, ease: 'easeInOut' }} className="absolute rounded-2xl border border-line-strong bg-surface-2/90 px-3 py-2 shadow-[0_2px_0_var(--slab-edge),0_4px_0_var(--slab-edge-2),0_16px_30px_-10px_rgba(0,0,0,.7)]" style={{ left: c.x, top: c.y }}>
                    <div className="text-[9px] font-bold uppercase tracking-wider text-muted">{c.l}</div><div className={cn('mono text-sm font-bold', c.c)}>{c.v}</div>
                  </motion.div>
                ))}
              </div>
            </Tilt3D>
          </div>
        </div>
      </motion.section>

      {/* ───────── KPIs ───────── */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        <KpiCard index={0} label={L('Iibka bishan', 'Sales (MTD)')} value={month.revenue * 0.62 * scope} format={(n) => fmtUSD(n)} delta={12.4} icon={<DollarSign />} spark={spark('total')} />
        <KpiCard index={1} label={L('Dakhliga sanadka', 'Revenue (YTD)')} value={monthly.reduce((a, m) => a + m.revenue, 0) * scope} format={(n) => `$${fmtCompact(n)}`} delta={18.9} tone="c-info" icon={<TrendingUp />} spark={spark('orders')} sparkColor="#5B9BFF" />
        <KpiCard index={2} label={L('Kharashaadka', 'Expenses')} value={month.expenses * scope} format={(n) => fmtUSD(n)} delta={-3.1} tone="c-warning" icon={<HandCoins />} spark={spark('expenses')} sparkColor="#FFB547" />
        <KpiCard index={3} label={L('Faa\'iidada saafiga', 'Net profit')} value={month.profit * scope} format={(n) => fmtUSD(n)} delta={9.7} tone="c-success" icon={<PiggyBank />} spark={spark('mobile')} sparkColor="#22D39A" />
        <KpiCard index={4} label={L('Stock yar', 'Low stock')} value={low.length} tone="c-danger" icon={<PackageX />} foot={<Link to="/manager/inventory?tab=low" className="font-semibold text-danger hover:underline">{L('Dib u dalbo hadda →', 'Reorder now →')}</Link>} />
        <KpiCard index={5} label={L('Stock fadhiya (30+ maalmood)', 'Dead stock (30d+)')} value={dead.length} tone="c-violet" icon={<Hourglass />} foot={<span>{fmtUSD(dead.reduce((a, p) => a + totalStock(p) * p.cost, 0))} {L('lacag xidhan', 'tied up')}</span>} />
      </div>

      {/* ───────── revenue chart + cash vs mobile ───────── */}
      <div className="grid gap-5 xl:grid-cols-[1.7fr_1fr]">
        <Card>
          <CardHeader icon={<TrendingUp />} title={L('Dakhliga, Kharashka & Faa\'iidada', 'Revenue, expenses & profit')} subtitle={L('Retail vs jumlo — 2026', 'Retail vs wholesale — 2026')}
            action={<PillTabs id="rng" size="sm" value={range} onChange={setRange} items={[{ value: '12m', label: L('12 bilood', '12 months') }, { value: '30d', label: L('30 maalmood', '30 days') }]} />} />
          <div className="h-[320px]">
            <ResponsiveContainer>
              {range === '12m' ? (
                <ComposedChart data={monthly} margin={{ left: -10, right: 6, top: 10 }}>
                  <defs>
                    <linearGradient id="g-rev" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#FC8321" stopOpacity={0.55} /><stop offset="100%" stopColor="#BC0007" stopOpacity={0} /></linearGradient>
                    <linearGradient id="g-bar" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#E94312" /><stop offset="100%" stopColor="#7a0005" /></linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} />
                  <XAxis dataKey="m" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} tickFormatter={(v) => `$${fmtCompact(v)}`} />
                  <Tooltip content={<ChartTooltip money />} />
                  <Area type="monotone" dataKey="revenue" name={L('Dakhli', 'Revenue')} stroke="#FC8321" strokeWidth={3} fill="url(#g-rev)" />
                  <Bar dataKey="wholesale" name={L('Jumlo', 'Wholesale')} fill="url(#g-bar)" radius={[8, 8, 2, 2]} barSize={16} />
                  <Line type="monotone" dataKey="expenses" name={L('Kharash', 'Expenses')} stroke="#FFB547" strokeWidth={2} strokeDasharray="5 5" dot={false} />
                  <Line type="monotone" dataKey="profit" name={L('Faa\'iido', 'Profit')} stroke="#22D39A" strokeWidth={3} dot={{ r: 3, fill: '#22D39A' }} />
                </ComposedChart>
              ) : (
                <BarChart data={daily} margin={{ left: -10, right: 6, top: 10 }}>
                  <CartesianGrid vertical={false} />
                  <XAxis dataKey="d" tickLine={false} axisLine={false} interval={2} />
                  <YAxis tickLine={false} axisLine={false} tickFormatter={(v) => `$${fmtCompact(v)}`} />
                  <Tooltip content={<ChartTooltip money />} />
                  <Bar dataKey="cash" stackId="a" name="Cash" fill="#22D39A" />
                  <Bar dataKey="mobile" stackId="a" name="Mobile Money" fill="#E94312" />
                  <Bar dataKey="other" stackId="a" name={L('Bank/Kale', 'Bank/Other')} fill="#5B9BFF" radius={[6, 6, 0, 0]} />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </Card>
        <Card>
          <CardHeader icon={<Smartphone />} title={L('Cash vs Mobile Money', 'Cash vs Mobile Money')} subtitle={L('30-kii maalmood ee la soo dhaafay', 'Last 30 days')} />
          <CoinStacks items={[{ label: 'Cash', value: cash30, color: '#22D39A' }, { label: 'Mobile Money', value: mobile30, color: '#E94312' }, { label: L('Bank', 'Bank'), value: other30, color: '#5B9BFF' }]} height={190} />
          <div className="mt-2 grid grid-cols-3 gap-2 text-center">
            {[{ i: <Banknote className="size-4" />, l: 'Cash', v: cash30, c: 'text-success' }, { i: <Smartphone className="size-4" />, l: 'Mobile', v: mobile30, c: 'text-accent' }, { i: <Store className="size-4" />, l: 'Bank', v: other30, c: 'text-info' }].map((x) => (
              <div key={x.l} className="slab-flat p-2.5"><div className={cn('mx-auto mb-1 w-fit', x.c)}>{x.i}</div><div className="mono text-sm font-bold">{fmtUSD(x.v)}</div><div className="text-[10px] text-muted">{Math.round((x.v / (cash30 + mobile30 + other30)) * 100)}%</div></div>
            ))}
          </div>
        </Card>
      </div>

      {/* ───────── branches city + payment donut ───────── */}
      <div className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        <Card>
          <CardHeader icon={<Store />} title={L('Magaalada Laamaha (3D)', 'Branch city (3D)')} subtitle={L('Taagan kasta = dakhliga bishan · guji si aad u aragto', 'Each tower = revenue this month · click to inspect')}
            action={<Link to="/manager/branches"><Button size="sm" variant="ghost">{L('Laamaha', 'Branches')}<ArrowRight /></Button></Link>} />
          <div className="grid items-center gap-4 lg:grid-cols-[1.5fr_1fr]">
            <BranchCity items={branches.map((b) => ({ id: b.id, name: b.name, value: b.revenue, x: b.x, y: b.y, hue: b.hue, warehouse: b.isWarehouse }))} active={pickBranch} onPick={setPickBranch} />
            <motion.div key={sel.id} initial={{ opacity: 0, rotateY: -30 }} animate={{ opacity: 1, rotateY: 0 }} className="slab-flat space-y-3 p-4" style={{ transformPerspective: 800 }}>
              <div className="flex items-center gap-3"><Avatar name={sel.name} hue={sel.hue} size={40} /><div><div className="font-display font-semibold">{sel.name}</div><div className="text-xs text-muted">{sel.city}</div></div></div>
              {sel.isWarehouse ? (
                <div className="text-sm text-muted">{L('Bakhaarka dhexe — qiimaha stock-ga', 'Central warehouse — stock value')}: <span className="mono font-bold text-fg">{fmtUSD(sel.stockValue)}</span></div>
              ) : (
                <>
                  <div className="flex items-center justify-center"><RingGauge value={Math.round((sel.revenue / sel.target) * 100)} size={110} sub={L('hadafka', 'of target')} /></div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="slab-flat p-2"><div className="text-muted">{L('Dakhli', 'Revenue')}</div><div className="mono font-bold">{fmtUSD(sel.revenue)}</div></div>
                    <div className="slab-flat p-2"><div className="text-muted">{L('Hadaf', 'Target')}</div><div className="mono font-bold">{fmtUSD(sel.target)}</div></div>
                    <div className="slab-flat p-2"><div className="text-muted">{L('Shaqaale', 'Staff')}</div><div className="mono font-bold">{sel.staff}</div></div>
                    <div className="slab-flat p-2"><div className="text-muted">Stock</div><div className="mono font-bold">{fmtCompact(sel.stockValue)}</div></div>
                  </div>
                </>
              )}
            </motion.div>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {shopBranches.map((b, i) => (
              <button key={b.id} onClick={() => setPickBranch(b.id)} className={cn('slab-flat p-3 text-left transition hover:-translate-y-0.5 cursor-pointer', pickBranch === b.id && 'ring-glow')}>
                <div className="flex items-center justify-between text-xs"><span className="font-semibold">#{i + 1} {b.name}</span><span className="mono text-muted">{Math.round((b.revenue / b.target) * 100)}%</span></div>
                <Meter className="mt-2" value={b.revenue} max={b.target} tone={b.revenue / b.target > 0.95 ? 'success' : b.revenue / b.target > 0.8 ? 'brand' : 'warning'} />
              </button>
            ))}
          </div>
        </Card>
        <Card>
          <CardHeader icon={<Receipt />} title={L('Habka lacag-bixinta', 'Payment methods')} subtitle={L('Hover si aad u aragto qaybta', 'Hover a slice to inspect')} />
          <div className="flex justify-center"><Donut3D data={methods} size={300} center={fmtUSD(methods.reduce((a, m) => a + m.value, 0))} sub={L('wadarta', 'total')} /></div>
          <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5">
            {methods.map((m) => (
              <div key={m.label} className="flex items-center gap-2 text-xs"><span className="size-2.5 rounded-sm" style={{ background: m.color }} /><span className="flex-1 truncate text-fg-2">{m.label}</span><span className="mono font-semibold">{fmtCompact(m.value)}</span></div>
            ))}
          </div>
        </Card>
      </div>

      {/* ───────── heatmap + podium + approvals ───────── */}
      <div className="grid gap-5 xl:grid-cols-3">
        <Card>
          <CardHeader icon={<CalendarDays />} title={L('Saacadaha ugu mashquulsan', 'Busiest hours')} subtitle={L('Maalin × saacad (8:00 – 21:00)', 'Day × hour (8:00 – 21:00)')} />
          <Heatmap rows={heat} cols={Array.from({ length: 14 }).map((_, i) => `${8 + i}`)} />
          <p className="mt-3 text-xs text-muted">{L('🔥 Ugu sarreeya: Khamiis 17:00–19:00. Ku dar khasnaji labaad.', '🔥 Peak: Thursday 17:00–19:00. Add a second cashier.')}</p>
        </Card>
        <Card>
          <CardHeader icon={<Sparkles />} title={L('Alaabta ugu iibka badan', 'Top sellers')} subtitle={L('30 maalmood · dakhli', '30 days · revenue')} />
          <Podium items={top.map((p) => ({ name: p.name, emoji: p.emoji, value: fmtCompact(p.sold30 * p.price), sub: `${p.sold30} ${L('la iibiyay', 'sold')}` }))} />
        </Card>
        <Card>
          <CardHeader icon={<CheckCircle2 />} title={L('Sugaya ansixintaada', 'Awaiting your approval')} subtitle={`${approvals.length} ${L('codsi', 'requests')}`} action={<Link to="/manager/approvals"><Button size="sm" variant="ghost">{L('Dhammaan', 'All')}<ArrowRight /></Button></Link>} />
          <div className="space-y-2">
            {approvals.slice(0, 5).map((a, i) => (
              <motion.div key={a.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }} className="slab-flat flex items-center gap-3 p-2.5">
                <div className={cn('cube size-8 shrink-0 [&_svg]:size-3.5', a.urgent ? 'c-danger' : 'c-violet')}>{a.urgent ? <AlertTriangle /> : <CheckCircle2 />}</div>
                <div className="min-w-0 flex-1"><div className="truncate text-xs font-semibold">{a.title}</div><div className="truncate text-[11px] text-muted">{a.by} · {a.time}</div></div>
                {a.amount > 0 && <span className="mono text-xs font-bold">{fmtUSD(a.amount)}</span>}
              </motion.div>
            ))}
          </div>
        </Card>
      </div>

      {/* ───────── stock alerts + recent transactions ───────── */}
      <div className="grid gap-5 xl:grid-cols-[1fr_1.6fr]">
        <Card>
          <CardHeader icon={<PackageX />} title={L('Digniinaha Stock-ga', 'Stock alerts')} subtitle={L('Stock yar & alaab fadhida', 'Low & dead stock')} action={<Link to="/manager/inventory"><Button size="sm" variant="ghost">{L('Bakhaarka', 'Inventory')}<ArrowRight /></Button></Link>} />
          <div className="space-y-2">
            {[...low.slice(0, 4).map((p) => ({ p, kind: 'low' as const })), ...dead.slice(0, 3).map((p) => ({ p, kind: 'dead' as const }))].map(({ p, kind }) => {
              const st = totalStock(p)
              return (
                <div key={p.id + kind} className="flex items-center gap-3 rounded-xl p-2 hover:bg-surface-3">
                  <div className="grid size-10 place-items-center rounded-xl bg-surface-3 text-xl">{p.emoji}</div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold">{p.name}</div>
                    <div className="mono text-[11px] text-muted">{p.sku}</div>
                  </div>
                  {kind === 'low' ? <Badge tone="danger">{st} {L('haray', 'left')}</Badge> : <Badge tone="violet">{p.lastSoldDays}d {L('aan la iibin', 'idle')}</Badge>}
                </div>
              )
            })}
          </div>
        </Card>
        <Card className="!p-0">
          <div className="p-5 pb-0"><CardHeader icon={<Receipt />} title={L('Dhaqdhaqaaqa u dambeeyay', 'Recent transactions')} subtitle={L('Dhammaan laamaha · toos', 'All branches · live')} action={<Link to="/manager/sales"><Button size="sm" variant="ghost">{L('Iibka', 'Sales')}<ArrowRight /></Button></Link>} /></div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead><tr className="text-left text-[11px] uppercase tracking-wider text-muted"><th className="px-5 py-2">{L('Rasiid', 'Invoice')}</th><th className="px-3 py-2">{L('Macmiil', 'Customer')}</th><th className="px-3 py-2">{L('Laan', 'Branch')}</th><th className="px-3 py-2">{L('Hab', 'Method')}</th><th className="px-3 py-2 text-right">{L('Wadar', 'Total')}</th><th className="px-5 py-2">{L('Xaalad', 'Status')}</th></tr></thead>
              <tbody>
                {sales.slice(0, 8).map((s, i) => (
                  <motion.tr key={s.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className="border-t border-line hover:bg-surface-3/60">
                    <td className="px-5 py-2.5"><div className="mono text-xs font-semibold">{s.id}</div><div className="text-[10px] text-muted">{s.time} · {s.type === 'wholesale' ? L('Jumlo', 'Wholesale') : 'Retail'}</div></td>
                    <td className="max-w-40 truncate px-3 py-2.5 text-xs">{s.customer}</td>
                    <td className="px-3 py-2.5 text-xs text-muted">{branches.find((b) => b.id === s.branch)?.name}</td>
                    <td className="px-3 py-2.5"><span className="inline-flex items-center gap-1.5 text-xs"><span className="size-2 rounded-full" style={{ background: payMeta[s.method].color }} />{payMeta[s.method].label}</span></td>
                    <td className="mono px-3 py-2.5 text-right text-xs font-bold">{fmtUSD(s.total)}</td>
                    <td className="px-5 py-2.5"><StatusBadge status={s.status} /></td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  )
}
