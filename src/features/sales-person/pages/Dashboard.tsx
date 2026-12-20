import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { motion } from 'framer-motion'
import { Bar, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis, Area } from 'recharts'
import { PackagePlus, FileText, MessageCircle, UserPlus, Target, Coins, FileClock, HandCoins, CalendarDays, Sparkles, Trophy, Phone, MapPin, Wallet, CheckCircle2, Circle, Flame, ArrowRight, Eye, Crown, Clock } from 'lucide-react'
import { KpiCard, Card, CardHeader, ChartTooltip, AnimatedNumber, RingGauge } from '@sales/components/three'
import { Podium } from '@sales/components/three/extra'
import { Coin3D, Funnel3D, RaceBars } from '@sales/components/three/sales'
import { Badge, Button, StatusBadge, Avatar, Meter } from '@sales/components/ui/primitives'
import { OrderBuilder } from '@sales/components/sales/OrderBuilder'
import { useSales, orderTotals } from '@sales/store/sales'
import { ME, TODAY, myMonthly, myDaily, team } from '@sales/data/sales'
import { useL } from '@sales/i18n'
import { cn, fmtUSD, fmtCompact } from '@sales/lib/utils'
import { useSalesRepDashboard } from '@/hooks/useLiveErp'
import { useSession } from '@/stores/session'

const kindIcon = { call: Phone, visit: MapPin, whatsapp: MessageCircle, collect: Wallet }

export default function DashboardPage() {
  const L = useL()
  const nav = useNavigate()
  const sessionUser = useSession((s) => s.user)
  const { data: liveSalesRep } = useSalesRepDashboard()
  const repName = sessionUser?.name ?? ''
  const { orders, quotes, customers, followUps, toggleFollowUp } = useSales()
  const [builder, setBuilder] = useState<'order' | 'quote' | null>(null)
  const monthOrders = orders.filter((o) => o.date.slice(0, 7) === TODAY.slice(0, 7))
  const m = orderTotals(monthOrders)
  const pct = Math.round((m.total / ME.monthTarget) * 100)
  const activeQ = quotes.filter((q) => ['draft', 'sent', 'viewed', 'accepted'].includes(q.status))
  const activeQValue = activeQ.reduce((a, q) => a + q.total, 0)
  const receivable = customers.reduce((a, c) => a + c.balance, 0)
  const overdue = customers.filter((c) => c.overdueDays > 0)
  const todayFU = followUps.filter((f) => f.due <= TODAY)
  const daysLeft = 31 - 18
  const needPerDay = Math.max(0, ME.monthTarget - m.total) / daysLeft

  const funnel = useMemo(() => {
    const by = (s: string[]) => quotes.filter((q) => s.includes(q.status))
    const st = [
      { label: L('La diyaariyay', 'Drafted'), list: by(['draft', 'sent', 'viewed', 'accepted', 'converted']), color: '#9C7F77' },
      { label: L('La diray', 'Sent'), list: by(['sent', 'viewed', 'accepted', 'converted']), color: '#5B9BFF' },
      { label: L('La eegay', 'Viewed'), list: by(['viewed', 'accepted', 'converted']), color: '#A98BFF' },
      { label: L('La aqbalay', 'Accepted'), list: by(['accepted', 'converted']), color: '#FC8321' },
      { label: L('Iib noqday', 'Converted'), list: by(['converted']), color: '#E94312' },
    ]
    return st.map((s) => ({ label: s.label, value: s.list.reduce((a, q) => a + q.total, 0), count: s.list.length, color: s.color }))
  }, [quotes, L])

  const topCust = useMemo(() => {
    const mp = new Map<string, number>()
    monthOrders.forEach((o) => mp.set(o.customerId, (mp.get(o.customerId) ?? 0) + o.total))
    return [...mp.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([id, v]) => ({ c: customers.find((x) => x.id === id)!, v }))
  }, [monthOrders, customers])

  const hour = new Date().getHours()
  const greet = hour < 12 ? L('Subax wanaagsan', 'Good morning') : hour < 17 ? L('Galab wanaagsan', 'Good afternoon') : L('Habeen wanaagsan', 'Good evening')
  const spark = (k: 'sales' | 'quotes') => myDaily.slice(-14).map((x, i) => ({ i, v: x[k] }))

  return (
    <div className="space-y-6">
      {/* hero */}
      <motion.section initial={{ opacity: 0, y: 20, rotateX: -8 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ type: 'spring', stiffness: 90, damping: 16 }} style={{ transformPerspective: 1400 }} className="slab beam relative overflow-hidden !rounded-[30px] p-6 md:p-8">
        <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(60% 120% at 100% 0%, rgba(233,67,18,.35), transparent 60%), radial-gradient(40% 80% at 0% 100%, rgba(188,0,7,.25), transparent 60%)' }} />
        <div className="relative grid items-center gap-8 xl:grid-cols-[1.3fr_1fr]">
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <Badge tone="brand"><Sparkles className="size-3" />{ME.code} · {L('Jumlo & CRM', 'Wholesale & CRM')}</Badge>
              <Badge tone="neutral"><MapPin className="size-3" />{ME.territory}</Badge>
              {liveSalesRep && <Badge tone="success" dot>Supabase DB · Live</Badge>}
              <Badge tone="neutral"><CalendarDays className="size-3" />{new Date(2026, 11, 18).toLocaleDateString(L('so-SO', 'en-GB'), { weekday: 'long', day: 'numeric', month: 'long' })}</Badge>
            </div>
            <h1 className="font-display text-3xl font-bold tracking-tight md:text-[42px] md:leading-[1.05]">{greet}{repName ? <>, <span className="text-gradient">{repName}</span></> : null} 🚀</h1>
            <p className="mt-2 max-w-xl text-sm text-muted md:text-base">{L(`Bishan waxaad gaadhay ${pct}% hadafka. ${daysLeft} maalmood ayaa haray — maalintii ${fmtUSD(needPerDay)} ayaad u baahan tahay si aad u furto bonus-ka +2%.`, `You're at ${pct}% of this month's target. ${daysLeft} days left — ${fmtUSD(needPerDay)}/day unlocks the +2% accelerator.`)}</p>
            <div className="mt-6 flex flex-wrap items-end gap-8">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-[.18em] text-muted">{L('Iibka bishan', 'Sales this month')}</div>
                <div className="mono text-5xl font-extrabold tracking-tight md:text-6xl"><AnimatedNumber value={m.total} format={(n) => fmtUSD(n)} /></div>
                <div className="mt-2 w-full max-w-sm"><Meter value={m.total} max={ME.monthTarget} height={10} /><div className="mt-1 flex justify-between text-[11px] text-muted"><span>{pct}%</span><span className="mono">{L('Hadaf', 'Target')} {fmtUSD(ME.monthTarget)}</span></div></div>
              </div>
              <div className="flex gap-6 pb-6">
                <div><div className="text-[10px] font-bold uppercase tracking-wider text-muted">{L('Dalabyo', 'Orders')}</div><div className="mono text-2xl font-bold">{m.count}</div></div>
                <div><div className="text-[10px] font-bold uppercase tracking-wider text-muted">{L('Celcelis', 'Avg order')}</div><div className="mono text-2xl font-bold">{fmtUSD(m.total / Math.max(1, m.count))}</div></div>
                <div><div className="text-[10px] font-bold uppercase tracking-wider text-muted">{L('La ururiyay', 'Collected')}</div><div className="mono text-2xl font-bold text-success">{fmtCompact(m.paid)}</div></div>
              </div>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              <Button variant="primary" size="lg" onClick={() => setBuilder('order')}><PackagePlus />{L('Dalab jumlo', 'Wholesale order')}</Button>
              <Button size="lg" onClick={() => setBuilder('quote')}><FileText />{L('Qiimo-sheeg', 'Quotation')}</Button>
              <Button size="lg" onClick={() => nav('/sales/whatsapp?broadcast=1')}><MessageCircle />WhatsApp</Button>
              <Button size="lg" onClick={() => nav('/sales/customers?new=1')}><UserPlus />{L('Macmiil', 'Customer')}</Button>
            </div>
          </div>
          <div className="relative grid grid-cols-2 items-center gap-4">
            <div className="flex flex-col items-center">
              <RingGauge value={Math.min(100, pct)} size={190} stroke={18} label={<span className="text-4xl">{pct}%</span>} sub={L('hadafka bisha', 'monthly target')} />
              <Badge tone={pct >= 100 ? 'success' : 'warning'} className="mt-2"><Flame className="size-3" />{pct >= 100 ? L('Bonus waa furan!', 'Accelerator on!') : `${fmtUSD(ME.monthTarget - m.total)} ${L('ka dhiman', 'to go')}`}</Badge>
            </div>
            <div className="flex flex-col items-center">
              <Coin3D value={fmtCompact(m.commission)} size={150} />
              <div className="mt-4 text-center"><div className="text-[10px] font-bold uppercase tracking-[.18em] text-muted">{L('Komishanka bishan', 'Commission (month)')}</div><div className="mono text-2xl font-black text-success"><AnimatedNumber value={m.commission} format={(n) => fmtUSD(n, 2)} /></div></div>
            </div>
          </div>
        </div>
      </motion.section>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard index={0} label={L('Iibka bishan', 'Month sales')} value={m.total} format={(n) => fmtUSD(n)} icon={<Target />} delta={12.4} spark={spark('sales')} />
        <KpiCard index={1} label={L('Komishan la helay', 'Commission earned')} value={m.commission} format={(n) => fmtUSD(n, 0)} icon={<Coins />} tone="c-success" delta={9.1} spark={spark('sales')} sparkColor="#22D39A" />
        <KpiCard index={2} label={L('Qiimo-sheeg firfircoon', 'Active quotations')} value={activeQValue} format={(n) => fmtUSD(n)} icon={<FileClock />} tone="c-violet" foot={<span>{activeQ.length} {L('qiimo-sheeg', 'quotes')} · {quotes.filter((q) => q.status === 'viewed').length} {L('la eegay', 'viewed')}</span>} spark={spark('quotes')} sparkColor="#A98BFF" />
        <KpiCard index={3} label={L('Deymaha macaamiishayda', 'My customers owe')} value={receivable} format={(n) => fmtUSD(n)} icon={<HandCoins />} tone="c-danger" foot={<span className="text-danger">{overdue.length} {L('macmiil ayaa dib u dhacay', 'customers overdue')}</span>} />
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title={L('Iibka vs hadafka · 12 bilood', 'Sales vs target · 12 months')} subtitle={L('Tiirarka = iib, xariiqda = hadaf, aagga = komishan', 'Bars = sales, line = target, area = commission')} icon={<Target />} action={<Badge tone="success" dot>2026</Badge>} />
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={myMonthly} margin={{ left: -10, right: 8, top: 10 }}>
                <defs>
                  <linearGradient id="bar-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#FC8321" /><stop offset="100%" stopColor="#BC0007" /></linearGradient>
                  <linearGradient id="com-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#22D39A" stopOpacity={0.45} /><stop offset="100%" stopColor="#22D39A" stopOpacity={0} /></linearGradient>
                </defs>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="m" axisLine={false} tickLine={false} />
                <YAxis yAxisId="l" axisLine={false} tickLine={false} tickFormatter={(v) => `${v / 1000}k`} />
                <YAxis yAxisId="r" orientation="right" axisLine={false} tickLine={false} hide />
                <Tooltip content={<ChartTooltip money />} />
                <Area yAxisId="r" dataKey="commission" name={L('Komishan', 'Commission')} fill="url(#com-g)" stroke="#22D39A" strokeWidth={2} />
                <Bar yAxisId="l" dataKey="sales" name={L('Iib', 'Sales')} fill="url(#bar-g)" radius={[8, 8, 2, 2]} barSize={22} />
                <Line yAxisId="l" dataKey="target" name={L('Hadaf', 'Target')} stroke="#FFD3A8" strokeDasharray="5 5" strokeWidth={2} dot={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card>
          <CardHeader title={L('Funnel-ka qiimo-sheegyada', 'Quotation funnel')} subtitle={L('Laga bilaabo qabyo ilaa iib', 'From draft to closed sale')} icon={<FileText />} action={<Button size="sm" variant="ghost" onClick={() => nav('/sales/quotations')}><ArrowRight /></Button>} />
          <Funnel3D stages={funnel} height={300} />
        </Card>
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <Card>
          <CardHeader title={L('Macaamiisha ugu sarreeya', 'Top customers · month')} icon={<Crown />} />
          {topCust.length >= 3 && <Podium items={topCust.slice(0, 3).map((x, i) => ({ name: x.c.name.split(' ')[0]!, value: fmtUSD(x.v), emoji: ['🏬', '🏪', '🛍️'][i]!, sub: x.c.city }))} />}
          <div className="mt-3 space-y-2">
            {topCust.slice(3).map((x, i) => (
              <button key={x.c.id} onClick={() => nav(`/sales/customers?id=${x.c.id}`)} className="flex w-full items-center gap-3 rounded-xl px-2 py-1.5 text-left hover:bg-surface-3 cursor-pointer">
                <span className="mono w-5 text-xs text-muted">{i + 4}</span><Avatar name={x.c.name} hue={x.c.hue} size={30} /><span className="flex-1 truncate text-sm">{x.c.name}</span><span className="mono text-sm font-bold">{fmtUSD(x.v)}</span>
              </button>
            ))}
          </div>
        </Card>
        <Card>
          <CardHeader title={L('Hawlaha maanta', "Today's follow-ups")} subtitle={`${todayFU.filter((f) => f.done).length}/${todayFU.length} ${L('la dhammeeyay', 'done')}`} icon={<Clock />} />
          <div className="space-y-2">
            {todayFU.map((f) => {
              const I = kindIcon[f.kind]
              return (
                <motion.div key={f.id} layout className={cn('flex items-center gap-3 rounded-2xl border border-line p-2.5 transition', f.done ? 'opacity-55' : 'bg-surface-3')}>
                  <button onClick={() => toggleFollowUp(f.id)} className="cursor-pointer text-accent">{f.done ? <CheckCircle2 className="size-5 text-success" /> : <Circle className="size-5" />}</button>
                  <div className={cn('cube size-9 [&_svg]:size-4', f.kind === 'collect' ? 'c-danger' : f.kind === 'whatsapp' ? 'c-success' : f.kind === 'visit' ? 'c-violet' : 'c-info')}><I /></div>
                  <div className="min-w-0 flex-1">
                    <div className={cn('truncate text-sm font-semibold', f.done && 'line-through')}>{L(f.so, f.en)}</div>
                    <div className="truncate text-[11px] text-muted">{f.customer} · <span className="mono">{f.due === TODAY ? f.time : f.due}</span></div>
                  </div>
                  {f.amount && <span className="mono text-xs font-bold text-danger">{fmtUSD(f.amount)}</span>}
                </motion.div>
              )
            })}
          </div>
        </Card>
        <Card>
          <CardHeader title={L('Tartanka kooxda', 'Team leaderboard')} subtitle={L('Iibka bishan · xariiqda = hadaf', 'Month sales · tick = target')} icon={<Trophy />} action={<Button size="sm" variant="ghost" onClick={() => nav('/sales/commissions')}><ArrowRight /></Button>} />
          <RaceBars items={team.map((t) => ({ name: t.name, value: t.me ? m.total : t.sales, target: t.target, hue: t.hue, me: t.me }))} />
        </Card>
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <Card>
          <CardHeader title={L('Qiimo-sheegyada firfircoon', 'Active quotations')} icon={<FileClock />} action={<Button size="sm" onClick={() => nav('/sales/quotations')}>{L('Dhammaan', 'All')}<ArrowRight /></Button>} />
          <div className="space-y-2">
            {activeQ.slice(0, 6).map((q) => (
              <button key={q.id} onClick={() => nav(`/sales/quotations?id=${q.id}`)} className="flex w-full items-center gap-3 rounded-2xl border border-line bg-surface-3 p-3 text-left transition hover:-translate-y-0.5 hover:border-line-strong cursor-pointer">
                <div className="cube size-10 [&_svg]:size-4"><FileText /></div>
                <div className="min-w-0 flex-1"><div className="truncate text-sm font-semibold">{q.customer}</div><div className="mono text-[11px] text-muted">{q.id} · {L('ilaa', 'until')} {q.validUntil}</div></div>
                {q.views > 0 && <span className="flex items-center gap-1 text-[11px] text-violet"><Eye className="size-3.5" />{q.views}</span>}
                <StatusBadge status={q.status} />
                <span className="mono w-24 text-right text-sm font-bold">{fmtUSD(q.total)}</span>
              </button>
            ))}
          </div>
        </Card>
        <Card>
          <CardHeader title={L('Dalabyadii ugu dambeeyay', 'Recent wholesale orders')} icon={<PackagePlus />} action={<Button size="sm" onClick={() => nav('/sales/wholesale')}>{L('Dhammaan', 'All')}<ArrowRight /></Button>} />
          <div className="space-y-2">
            {orders.slice(0, 6).map((o) => (
              <button key={o.id} onClick={() => nav(`/sales/wholesale?id=${o.id}`)} className="flex w-full items-center gap-3 rounded-2xl border border-line bg-surface-3 p-3 text-left transition hover:-translate-y-0.5 hover:border-line-strong cursor-pointer">
                <Avatar name={o.customer} hue={customers.find((c) => c.id === o.customerId)?.hue ?? 10} size={36} />
                <div className="min-w-0 flex-1"><div className="truncate text-sm font-semibold">{o.customer}</div><div className="mono text-[11px] text-muted">{o.id} · {o.date} · {o.lines.reduce((a, l) => a + Math.floor(l.qty / l.cartonQty), 0)} ctn</div></div>
                <StatusBadge status={o.status} />
                <div className="w-24 text-right"><div className="mono text-sm font-bold">{fmtUSD(o.total)}</div><div className="mono text-[10px] text-success">+{fmtUSD(o.commission, 2)}</div></div>
              </button>
            ))}
          </div>
        </Card>
      </div>

      <OrderBuilder mode={builder ?? 'order'} open={!!builder} onOpenChange={(v) => !v && setBuilder(null)} onDone={(d) => nav(d.kind === 'order' ? `/sales/wholesale?id=${d.id}` : `/sales/quotations?id=${d.id}`)} />
    </div>
  )
}
