import * as React from 'react'
import { motion } from 'framer-motion'
import { Phone, MessageCircle, Users, Crown, Store, Clock, Receipt, Wallet, TrendingUp } from 'lucide-react'
import { Bar, BarChart, ResponsiveContainer, XAxis, Cell } from 'recharts'
import { toast } from 'sonner'
import { useL } from '@mobile/i18n'
import { useApp } from '@mobile/store/app'
import { branches, hourly, topProducts, payMix, type Branch } from '@mobile/data/mobile'
import { Avatar } from '@mobile/components/ui/primitives'
import { IsoBars, RingGauge } from '@mobile/components/three'
import { Sheet, Segmented, Section, Delta, money } from '@mobile/components/mobile/bits'
import { Pie3D } from '@mobile/components/mobile/viz'
import { cn } from '@mobile/lib/utils'

type Period = 'today' | 'week' | 'month'

export default function BranchesPage() {
  const L = useL()
  const [p, setP] = React.useState<Period>('today')
  const [open, setOpen] = React.useState<Branch | null>(null)
  const liveExtra = useApp((s) => s.liveExtra)
  const val = (b: Branch) => (p === 'today' ? b.today + liveExtra * (b.today / 13260) : p === 'week' ? b.week : b.month)
  const tgt = (b: Branch) => (p === 'today' ? b.target : p === 'week' ? b.target * 7 : b.monthTarget)
  const sorted = [...branches].sort((a, b) => val(b) - val(a))
  const total = branches.reduce((a, b) => a + val(b), 0)
  return (
    <div>
      <div className="mb-4 px-1">
        <h1 className="font-display text-[26px] font-black leading-tight tracking-tight">{L('Isbarbardhigga laamaha', 'Branch comparison')}</h1>
        <p className="text-sm text-muted">4 {L('laamood', 'branches')} · {L('wadar', 'total')} <span className="mono font-bold text-fg-2">{money(total)}</span></p>
      </div>
      <Segmented id="per" value={p} onChange={setP} items={[{ v: 'today', label: L('Maanta', 'Today') }, { v: 'week', label: L('Toddobaadkan', 'This week') }, { v: 'month', label: L('Bishan', 'This month') }]} />

      {/* iso towers */}
      <div className="slab mt-4 overflow-hidden !rounded-[26px] px-2 pb-2 pt-4">
        <div className="mb-1 flex items-center justify-between px-3"><span className="text-[11px] font-bold uppercase tracking-widest text-muted">{L('Iibka ($)', 'Sales ($)')}</span><span className="flex items-center gap-1 text-[11px] font-bold text-accent"><Crown className="size-3.5" />{sorted[0]!.name}</span></div>
        <IsoBars key={p} width={360} prefix="$" height={250} labelKey="n" valueKey="v" data={sorted.map((b) => ({ n: b.name.split(' ')[0]!, v: Math.round(val(b)) }))} />
      </div>

      {/* leaderboard */}
      <Section title={L('Hoggaanka', 'Leaderboard')}>
        <div className="space-y-3">
          {sorted.map((b, i) => {
            const pct = Math.round((val(b) / tgt(b)) * 100)
            const d = ((b.today - b.yesterday) / b.yesterday) * 100
            return (
              <motion.button key={b.id} layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} whileTap={{ scale: 0.98 }} onClick={() => setOpen(b)} className="slab flex w-full items-center gap-3 !rounded-[22px] p-3.5 text-left cursor-pointer">
                <div className="relative">
                  <RingGauge value={Math.min(pct, 100)} size={62} stroke={7} label={<span className="text-xs">{pct}%</span>} />
                  {i === 0 && <Crown className="absolute -top-2 left-1/2 size-5 -translate-x-1/2 fill-accent text-accent drop-shadow-[0_0_6px_rgba(252,131,33,.8)]" />}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5"><span className="mono text-[10px] font-black text-muted">#{i + 1}</span><span className="truncate font-display text-[15px] font-bold">{b.name}</span></div>
                  <div className="truncate text-[11px] text-muted">{b.city}</div>
                  <div className="mt-1.5 flex items-center gap-2 text-[11px]"><span className="flex items-center gap-1 text-success"><span className="live-dot size-1.5 rounded-full bg-success" />{b.onShift.length} {L('shaqo ku jira', 'on shift')}</span>{p === 'today' && <Delta v={d} />}</div>
                </div>
                <div className="text-right"><div className="mono text-lg font-black">{money(val(b))}</div><div className="text-[10px] text-muted">/ {money(tgt(b))}</div></div>
              </motion.button>
            )
          })}
        </div>
      </Section>

      {/* KPI matrix */}
      <Section title={L('Isbarbardhig tirooyin', 'Head to head')}>
        <div className="slab overflow-hidden !rounded-[22px]">
          <table className="w-full text-xs">
            <thead><tr className="text-[10px] uppercase tracking-wider text-muted"><th className="p-3 text-left font-bold">{L('Laan', 'Branch')}</th><th className="p-3 text-right font-bold">{L('Iib', 'Tx')}</th><th className="p-3 text-right font-bold">{L('Celcelis', 'Basket')}</th><th className="p-3 text-right font-bold">{L('Faa’iido', 'Profit')}</th></tr></thead>
            <tbody>
              {sorted.map((b) => (
                <tr key={b.id} className="border-t border-line"><td className="p-3 font-bold"><span className="mr-1.5 inline-block size-2 rounded-full" style={{ background: b.color }} />{b.name.split(' ')[0]}</td><td className="mono p-3 text-right">{b.tx}</td><td className="mono p-3 text-right">${(b.today / b.tx).toFixed(0)}</td><td className="mono p-3 text-right text-success">{money(b.profit)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <BranchSheet b={open} onClose={() => setOpen(null)} />
    </div>
  )
}

function BranchSheet({ b, onClose }: { b: Branch | null; onClose: () => void }) {
  const L = useL()
  const [last, setLast] = React.useState<Branch | null>(b)
  React.useEffect(() => { if (b) setLast(b) }, [b])
  const x = b ?? last
  if (!x) return null
  const share = x.today / 13260
  const hours = hourly.map((h) => ({ h: h.h.replace(':00', ''), v: Math.round((h.today ?? 0) * share) }))
  const pct = Math.round((x.today / x.target) * 100)
  return (
    <Sheet open={!!b} onClose={onClose} full title={x.name} subtitle={`${x.city} · ${L('Maamule', 'Manager')}: ${x.manager}`} icon={<Store />}
      footer={<><button onClick={() => toast(L(`Waxaad wacaysaa ${x.manager}…`, `Calling ${x.manager}…`), { description: x.phone })} className="flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl border border-line bg-surface-3 text-sm font-bold cursor-pointer"><Phone className="size-4" />{L('Wac', 'Call')}</button><button onClick={() => toast.success(L('WhatsApp waa la furay', 'WhatsApp opened'), { description: x.phone })} className="flex h-12 flex-[1.3] items-center justify-center gap-2 rounded-2xl bg-[#1FB457] text-sm font-bold text-white shadow-[0_3px_0_#0e7434] cursor-pointer"><MessageCircle className="size-4" />WhatsApp</button></>}>
      <div className="grid grid-cols-2 gap-2.5">
        {[{ i: Receipt, l: L('Iibka maanta', 'Sales today'), v: money(x.today) }, { i: TrendingUp, l: L('Faa’iido', 'Profit'), v: money(x.profit) }, { i: Wallet, l: L('Khasnadda', 'Drawer'), v: money(x.drawer) }, { i: Clock, l: L('Farqiga', 'Variance'), v: x.variance === 0 ? '$0.00 ✓' : money(x.variance, 2) }].map((k2) => (
          <div key={k2.l} className={cn('slab-flat p-3', k2.l.includes('Var') || k2.l.includes('Farq') ? (x.variance < 0 ? '!border-danger/40' : '') : '')}><k2.i className="mb-1.5 size-4 text-accent" /><div className="mono text-lg font-black">{k2.v}</div><div className="text-[11px] text-muted">{k2.l}</div></div>
        ))}
      </div>
      <div className="mt-4 slab-flat p-3">
        <div className="mb-2 flex justify-between text-xs font-bold"><span>{L('Saacadaha', 'By hour')}</span><span className="mono text-accent">{pct}% {L('bartilmaameed', 'of target')}</span></div>
        <ResponsiveContainer width="100%" height={120}>
          <BarChart data={hours} margin={{ left: -30, right: 0, top: 4, bottom: 0 }}>
            <defs><linearGradient id="bh" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#FC8321" /><stop offset="100%" stopColor="#BC0007" /></linearGradient></defs>
            <XAxis dataKey="h" tickLine={false} axisLine={false} interval={1} />
            <Bar dataKey="v" radius={[6, 6, 2, 2]}>{hours.map((h, i) => <Cell key={i} fill={h.v ? 'url(#bh)' : 'var(--surface-3)'} />)}</Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-4 grid grid-cols-[auto_1fr] items-center gap-4 slab-flat p-3">
        <Pie3D size={130} depth={10} data={payMix.map((m) => ({ v: m.v, color: m.color, label: m.label }))} />
        <div className="space-y-1">{payMix.slice(0, 5).map((m) => <div key={m.k} className="flex items-center justify-between text-xs"><span className="flex items-center gap-2"><span className="size-2 rounded-full" style={{ background: m.color }} />{m.so ? L(m.so, m.label) : m.label}</span><span className="mono font-bold">{m.v}%</span></div>)}</div>
      </div>
      <div className="mt-4">
        <div className="mb-2 flex items-center gap-2 text-xs font-bold"><Users className="size-4 text-accent" />{L('Shaqaalaha hadda shaqada ku jira', 'Staff on shift now')}</div>
        <div className="flex flex-wrap gap-2">{x.onShift.map((n) => <span key={n} className="flex items-center gap-2 rounded-2xl bg-surface-3 py-1.5 pl-1.5 pr-3 text-xs font-semibold"><Avatar name={n} hue={(n.length * 37) % 360} size={26} className="!rounded-lg" />{n}</span>)}</div>
      </div>
      <div className="mt-4">
        <div className="mb-2 text-xs font-bold">{L('Alaabta ugu iibka badan', 'Top sellers')}</div>
        <div className="slab-flat divide-y divide-line">{topProducts.slice(0, 4).map((t2) => <div key={t2.name} className="flex items-center gap-3 px-3 py-2"><span className="text-xl">{t2.emoji}</span><span className="flex-1 truncate text-sm font-semibold">{t2.name}</span><span className="mono text-xs text-muted">{Math.max(1, Math.round(t2.units * share * 1.2))} ×</span></div>)}</div>
      </div>
    </Sheet>
  )
}
