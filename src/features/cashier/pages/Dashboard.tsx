import { useMemo } from 'react'
import { useNavigate } from 'react-router'
import { motion } from 'framer-motion'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ScanBarcode, Receipt as ReceiptIcon, ShoppingBag, Users, Undo2, Vault, CirclePause, Keyboard, CalendarDays, Sparkles, Banknote, Smartphone, Target, Clock, ArrowRight, Printer, Trophy, Flame } from 'lucide-react'
import { KpiCard, Card, CardHeader, ChartTooltip, AnimatedNumber, RingGauge, IsoBars } from '@cashier/components/three'
import { CoinStacks, Podium } from '@cashier/components/three/extra'
import { CashDrawer3D } from '@cashier/components/pos/CashDrawer3D'
import { useReceiptPrinter } from '@cashier/components/pos/Receipt'
import { Badge, Button, Kbd, Meter, StatusBadge, Avatar } from '@cashier/components/ui/primitives'
import { usePos, drawer, totals } from '@cashier/store/pos'
import { ME, TODAY, hourlyToday, last14 } from '@cashier/data/cashier'
import { payMeta, type PayMethod } from '@cashier/data/mock'
import { useL } from '@cashier/i18n'
import { cn, fmtUSD } from '@cashier/lib/utils'
import { useSession } from '@/stores/session'
import { useCashierDashboard } from '@/hooks/useLiveErp'

const DAILY_GOAL = 1800

export default function DashboardPage() {
  const L = useL()
  const nav = useNavigate()
  const sessionUser = useSession((s) => s.user)
  const { data: liveCashier } = useCashierDashboard()
  const cashierName = sessionUser?.name ?? ''
  const { sales, shift, held, returns, customers } = usePos()
  const { print, node } = useReceiptPrinter()
  const today = sales.filter((s) => s.date === TODAY)
  const total = today.reduce((a, s) => a + s.total, 0)
  const items = today.reduce((a, s) => a + s.lines.reduce((x, l) => x + l.qty, 0), 0)
  const avg = today.length ? total / today.length : 0
  const d = shift ? drawer(sales, shift) : null
  const month = sales.filter((s) => s.date.slice(0, 7) === TODAY.slice(0, 7)).reduce((a, s) => a + s.total, 0)
  const newCust = customers.filter((c) => c.lastVisit === TODAY && c.orders <= 1).length
  const pendingReturns = returns.filter((r) => r.status === 'pending')

  const mix = useMemo(() => {
    const m: Partial<Record<PayMethod, number>> = {}
    today.forEach((s) => s.tenders.forEach((t) => { m[t.method] = (m[t.method] ?? 0) + t.amount }))
    return (Object.entries(m) as [PayMethod, number][]).sort((a, b) => b[1] - a[1]).map(([k, v]) => ({ label: payMeta[k].label, value: Math.round(v), color: payMeta[k].color }))
  }, [today])
  const top = useMemo(() => {
    const m = new Map<string, { name: string; emoji: string; qty: number; amt: number }>()
    today.forEach((s) => s.lines.forEach((l) => { const x = m.get(l.name) ?? { name: l.name, emoji: l.emoji, qty: 0, amt: 0 }; x.qty += l.qty; x.amt += l.qty * l.price; m.set(l.name, x) }))
    return [...m.values()].sort((a, b) => b.qty - a.qty || b.amt - a.amt).slice(0, 3)
  }, [today])
  const hour = new Date().getHours()
  const greet = hour < 12 ? L('Subax wanaagsan', 'Good morning') : hour < 17 ? L('Galab wanaagsan', 'Good afternoon') : L('Habeen wanaagsan', 'Good evening')
  const goalPct = Math.min(100, Math.round((total / DAILY_GOAL) * 100))
  const spark = (k: 'total' | 'count') => last14.map((x, i) => ({ i, v: x[k] }))

  return (
    <div className="space-y-6">
      {node}
      {/* hero */}
      <motion.section initial={{ opacity: 0, y: 20, rotateX: -8 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ type: 'spring', stiffness: 90, damping: 16 }} style={{ transformPerspective: 1400 }} className="slab beam relative overflow-hidden !rounded-[30px] p-6 md:p-8">
        <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(60% 120% at 100% 0%, rgba(233,67,18,.35), transparent 60%), radial-gradient(40% 80% at 0% 100%, rgba(188,0,7,.25), transparent 60%)' }} />
        <div className="relative grid items-center gap-8 xl:grid-cols-[1.25fr_1fr]">
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <Badge tone={shift ? 'success' : 'danger'} dot>{shift ? `${L('Shift furan', 'Shift open')} · ${shift.id} · ${shift.openedAt}` : L('Shift ma furna', 'No open shift')}</Badge>
              <Badge tone="brand"><Sparkles className="size-3" />Hodan HQ · {ME.terminal}</Badge>
              {liveCashier && <Badge tone="success" dot>Supabase DB · Live</Badge>}
              <Badge tone="neutral"><CalendarDays className="size-3" />{new Date().toLocaleDateString(L('so-SO', 'en-GB'), { weekday: 'long', day: 'numeric', month: 'long' })}</Badge>
            </div>
            <h1 className="font-display text-3xl font-bold tracking-tight md:text-[42px] md:leading-[1.05]">{greet}{cashierName ? <>, <span className="text-gradient">{cashierName}</span></> : null} 👋</h1>
            <p className="mt-2 max-w-xl text-sm text-muted md:text-base">{L(`Waxaad maanta samaysay ${today.length} iib. ${goalPct}% hadafka maalinta ayaad gaadhay — ${fmtUSD(Math.max(0, DAILY_GOAL - total))} ayaa kuu dhiman.`, `You've rung up ${today.length} sales today. ${goalPct}% of your daily goal — ${fmtUSD(Math.max(0, DAILY_GOAL - total))} to go.`)}</p>
            <div className="mt-6 flex flex-wrap items-end gap-8">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-[.18em] text-muted">{L('Iibkayga maanta', 'My sales today')}</div>
                <div className="mono text-5xl font-extrabold tracking-tight md:text-6xl"><AnimatedNumber value={total} format={(n) => fmtUSD(n, 2)} /></div>
              </div>
              <div className="flex gap-6 pb-2">
                <div><div className="text-[10px] font-bold uppercase tracking-wider text-muted">{L('Rasiidyo', 'Receipts')}</div><div className="mono text-2xl font-bold">{today.length}</div></div>
                <div><div className="text-[10px] font-bold uppercase tracking-wider text-muted">{L('Xabbo', 'Items')}</div><div className="mono text-2xl font-bold">{items}</div></div>
                <div><div className="text-[10px] font-bold uppercase tracking-wider text-muted">{L('Celcelis', 'Avg ticket')}</div><div className="mono text-2xl font-bold">{fmtUSD(avg, 2)}</div></div>
              </div>
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              <Button variant="primary" size="lg" onClick={() => nav('/cashier/pos')}><ScanBarcode />{L('Fur POS', 'Open POS')}<Kbd className="!border-white/30 !bg-white/15 !text-white">F2</Kbd></Button>
              <Button size="lg" onClick={() => nav('/cashier/pos')}><CirclePause />{L('La hayo', 'Held')} · {held.length}</Button>
              <Button size="lg" onClick={() => nav('/cashier/returns?new=1')}><Undo2 />{L('Celin', 'Return')}</Button>
              <Button size="lg" onClick={() => nav('/cashier/shifts?close=1')}><Vault />{L('Xidh shift', 'Close shift')}</Button>
            </div>
          </div>
          <div className="relative">
            <div className="mb-1 flex items-center justify-between px-2">
              <div><div className="text-[11px] font-bold uppercase tracking-[.18em] text-muted">{L('Khasnadda (la filayo)', 'Drawer (expected)')}</div><div className="mono text-3xl font-extrabold">{d ? fmtUSD(d.expected, 2) : '—'}</div></div>
              <div className="text-right text-xs text-muted"><div>{L('Bilow', 'Float')} <b className="mono text-fg">{fmtUSD(shift?.opening ?? 0)}</b></div><div>{L('Safe drop', 'Safe drops')} <b className="mono text-fg">{fmtUSD(d?.drops ?? 0)}</b></div></div>
            </div>
            <CashDrawer3D amount={d?.expected ?? 0} />
          </div>
        </div>
      </motion.section>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard index={0} label={L('Lacag caddaan', 'Cash taken')} value={d?.cash ?? 0} format={(n) => fmtUSD(n, 0)} icon={<Banknote />} tone="c-success" delta={8.2} spark={spark('total')} sparkColor="#22D39A" />
        <KpiCard index={1} label="Mobile Money" value={d?.mobile ?? 0} format={(n) => fmtUSD(n, 0)} icon={<Smartphone />} delta={14.6} spark={spark('total')} />
        <KpiCard index={2} label={L('Bishan (adiga)', 'My month')} value={month} format={(n) => fmtUSD(n, 0)} icon={<Target />} tone="c-violet" foot={<div><Meter value={month} max={ME.monthTarget} /><div className="mt-1.5 flex justify-between"><span>{Math.round((month / ME.monthTarget) * 100)}% {L('hadafka', 'of target')}</span><span className="mono">{fmtUSD(ME.monthTarget)}</span></div></div>} />
        <KpiCard index={3} label={L('Macaamiil cusub / sugaya', 'New customers · pending')} value={newCust + 3} icon={<Users />} tone="c-info" foot={<span>{pendingReturns.length} {L('celin ayaa sugaya maamulaha', 'returns awaiting manager')}</span>} />
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title={L('Iibka saacad kasta · maanta', 'Sales by hour · today')} subtitle={L('Saacadaha ugu mashquulsan — u diyaar garow', 'Your rush hours — plan breaks around them')} icon={<Clock />} action={<Badge tone="success" dot>{L('Toos', 'Live')}</Badge>} />
          <IsoBars data={hourlyToday.filter((h) => !h.future).map((h) => ({ h: h.h.replace(':00', ''), v: Math.round(h.sales) }))} labelKey="h" valueKey="v" height={260} />
        </Card>
        <Card className="flex flex-col">
          <CardHeader title={L('Hadafka maanta', "Today's goal")} icon={<Flame />} />
          <div className="flex flex-1 flex-col items-center justify-center gap-4">
            <RingGauge value={goalPct} size={180} stroke={16} label={<span className="text-3xl">{goalPct}%</span>} sub={`${fmtUSD(total)} / ${fmtUSD(DAILY_GOAL)}`} />
            <div className="grid w-full grid-cols-3 gap-2 text-center">
              {[[L('Xawaare', 'Pace'), `${(today.length / Math.max(1, hour - 7)).toFixed(1)}/h`], [L('Rasiid ugu weyn', 'Biggest'), fmtUSD(Math.max(0, ...today.map((s) => s.total)))], [L('Dhimis', 'Discounts'), fmtUSD(today.reduce((a, s) => a + s.discount, 0))]].map(([l, v]) => <div key={l} className="rounded-2xl bg-surface-3 p-2.5"><div className="mono text-sm font-bold">{v}</div><div className="text-[10px] text-muted">{l}</div></div>)}
            </div>
          </div>
        </Card>
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <Card>
          <CardHeader title={L('Hababka lacag-bixinta', 'Payment mix · today')} icon={<Banknote />} />
          <CoinStacks items={mix.slice(0, 5)} height={210} />
        </Card>
        <Card>
          <CardHeader title={L('Alaabta ugu iibka badan', 'Top sellers · today')} icon={<Trophy />} />
          <Podium items={top.map((x) => ({ name: x.name, emoji: x.emoji, value: `${x.qty}×`, sub: fmtUSD(x.amt) }))} />
        </Card>
        <Card>
          <CardHeader title={L('14-kii maalmood ee la soo dhaafay', 'Last 14 days')} icon={<ShoppingBag />} />
          <div className="h-[230px]">
            <ResponsiveContainer>
              <AreaChart data={last14} margin={{ left: -18, right: 6, top: 10 }}>
                <defs><linearGradient id="l14" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#FC8321" stopOpacity={0.55} /><stop offset="100%" stopColor="#BC0007" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid vertical={false} strokeDasharray="3 6" />
                <XAxis dataKey="d" tickLine={false} axisLine={false} interval={2} />
                <YAxis tickLine={false} axisLine={false} tickFormatter={(v) => `$${v}`} />
                <Tooltip content={<ChartTooltip money />} />
                <Area type="monotone" dataKey="total" name={L('Iib', 'Sales')} stroke="#FC8321" strokeWidth={3} fill="url(#l14)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2 !p-0">
          <div className="p-5 pb-0"><CardHeader title={L('Iibkaygii ugu dambeeyay', 'My latest sales')} icon={<ReceiptIcon />} action={<Button size="sm" variant="ghost" onClick={() => nav('/cashier/sales-history')}>{L('Dhammaan', 'All')}<ArrowRight /></Button>} /></div>
          <div className="divide-y divide-line">
            {today.slice(0, 7).map((s, i) => (
              <motion.div key={s.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }} className="flex items-center gap-4 px-5 py-3 hover:bg-surface-3/60">
                <div className="mono w-12 text-xs text-muted">{s.time}</div>
                <div className="flex -space-x-2">{s.lines.slice(0, 3).map((l, j) => <span key={j} className="grid size-8 place-items-center rounded-lg border border-line bg-surface-3 text-base">{l.emoji}</span>)}</div>
                <div className="min-w-0 flex-1"><div className="mono text-sm font-bold">{s.id}</div><div className="truncate text-xs text-muted">{s.customer === 'Walk-in' ? L('Macmiil socod', 'Walk-in') : s.customer} · {s.lines.reduce((a, l) => a + l.qty, 0)} {L('xabbo', 'items')}</div></div>
                <div className="hidden gap-1 sm:flex">{s.tenders.map((t, j) => <span key={j} className="rounded-md px-1.5 py-0.5 text-[10px] font-bold" style={{ background: `${payMeta[t.method].color}22`, color: payMeta[t.method].color }}>{payMeta[t.method].label}</span>)}</div>
                <StatusBadge status={s.status} />
                <div className="mono w-20 text-right font-bold">{fmtUSD(s.total, 2)}</div>
                <Button size="icon-sm" variant="ghost" onClick={() => print(s, true)}><Printer /></Button>
              </motion.div>
            ))}
          </div>
        </Card>
        <div className="space-y-5">
          <Card>
            <CardHeader title={L('Gaadhiyada la hayo', 'Held carts')} icon={<CirclePause />} action={<Badge tone="warning">{held.length}</Badge>} />
            <div className="space-y-2">
              {held.slice(0, 3).map((h) => { const t = totals(h.lines, { type: 'pct', value: 0 }); return (
                <button key={h.id} onClick={() => { usePos.getState().resume(h.id); nav('/cashier/pos') }} className="flex w-full items-center gap-3 rounded-xl border border-line p-2.5 text-left hover:border-accent/40 cursor-pointer">
                  <span className="text-xl">{h.lines[0]?.emoji}</span><div className="min-w-0 flex-1"><div className="truncate text-sm font-semibold">{h.label}</div><div className="mono text-[11px] text-muted">{h.time} · {t.items} {L('xabbo', 'items')}</div></div><span className="mono font-bold">{fmtUSD(t.total)}</span>
                </button>) })}
              {!held.length && <div className="py-4 text-center text-sm text-muted">{L('Wax la hayo ma jiro', 'Nothing on hold')}</div>}
            </div>
          </Card>
          <Card>
            <CardHeader title={L('Celinadayda', 'My return requests')} icon={<Undo2 />} action={<Button size="sm" variant="ghost" onClick={() => nav('/cashier/returns')}><ArrowRight /></Button>} />
            <div className="space-y-2">
              {returns.slice(0, 3).map((r) => (
                <div key={r.id} className="flex items-center gap-3"><span className="text-lg">{r.items[0]?.emoji}</span><div className="min-w-0 flex-1"><div className="mono text-xs font-bold">{r.id} · {r.invoice}</div><div className="truncate text-[11px] text-muted">{r.items[0]?.name}</div></div><StatusBadge status={r.status} /></div>
              ))}
            </div>
          </Card>
          <Card className="!p-4">
            <div className="flex items-center gap-3"><div className="cube c-info size-10 [&_svg]:size-5"><Keyboard /></div><div className="flex-1 text-sm"><div className="font-semibold">{L('Furayaasha POS', 'POS hotkeys')}</div><div className="text-xs text-muted">{L('Riix ? si aad u aragto dhammaan', 'Press ? to see them all')}</div></div></div>
            <div className="mt-3 flex flex-wrap gap-1.5">{[['F2', 'Scan'], ['F4', 'Hold'], ['F6', L('Macmiil', 'Customer')], ['F8', L('Bixi', 'Pay')], ['F9', '%'], ['F12', L('Quful', 'Lock')]].map(([k, l]) => <span key={k} className={cn('flex items-center gap-1.5 rounded-lg bg-surface-3 px-2 py-1 text-[11px]')}><Kbd>{k}</Kbd>{l}</span>)}</div>
          </Card>
        </div>
      </div>
      <div className="flex items-center justify-center gap-2 text-xs text-muted"><Avatar name={ME.name} hue={ME.hue} size={20} />{L('Kaliya iibkaaga ayaad aragtaa · qiimaha iibsiga (cost) iyo faa\'iidada waa qarsoon yihiin', 'You only see your own sales · cost price & profit are hidden for cashiers')}</div>
    </div>
  )
}
