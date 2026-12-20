import * as React from 'react'
import { useNavigate } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { Receipt, TrendingUp, Undo2, UserPlus, Siren, ChevronRight, Stamp, Wallet, BarChart3, Boxes, Radio, Target } from 'lucide-react'
import { useL } from '@mobile/i18n'
import { useUI } from '@mobile/store/ui'
import { useApp } from '@mobile/store/app'
import { branches, hourly, branchById, KIND_META, wallets } from '@mobile/data/mobile'
import { useSession } from '@/stores/session'
import { AnimatedNumber, Tilt3D, Spark } from '@mobile/components/three'
import { Section, SeeAll, Delta, money } from '@mobile/components/mobile/bits'
import { PulseChart, RaceBars, CoinOrb } from '@mobile/components/mobile/viz'
import { cn } from '@mobile/lib/utils'

export function useScope() {
  const branch = useUI((s) => s.branch)
  const liveExtra = useApp((s) => s.liveExtra)
  const liveTx = useApp((s) => s.liveTx)
  const list = branch === 'all' ? branches : branches.filter((b) => b.id === branch)
  const share = list.reduce((a, b) => a + b.today, 0) / branches.reduce((a, b) => a + b.today, 0)
  const today = list.reduce((a, b) => a + b.today, 0) + liveExtra * share
  const yesterday = list.reduce((a, b) => a + b.yesterday, 0)
  const target = list.reduce((a, b) => a + b.target, 0)
  const tx = list.reduce((a, b) => a + b.tx, 0) + Math.round(liveTx * share)
  const profit = list.reduce((a, b) => a + b.profit, 0) + liveExtra * share * 0.31
  return { branch, list, share, today, yesterday, target, tx, profit }
}

export default function HomePage() {
  const L = useL()
  const nav = useNavigate()
  const sessionUser = useSession((s) => s.user)
  const displayName = sessionUser?.name?.trim() || sessionUser?.email?.split('@')[0] || 'User'
  const s = useScope()
  const pending = useApp((x) => x.pending)
  const alerts = useApp((x) => x.alerts)
  const feed = useApp((x) => x.feed)
  const delta = ((s.today - s.yesterday) / s.yesterday) * 100
  const pct = Math.round((s.today / s.target) * 100)
  const hours = React.useMemo(() => hourly.map((h) => ({ ...h, today: h.today === null ? null : Math.round(h.today * s.share), yesterday: Math.round(h.yesterday * s.share) })), [s.share])
  const cash = wallets.reduce((a, w) => a + w.v, 0)
  const crit = alerts.filter((a) => a.sev !== 'info').slice(0, 3)
  const hr = new Date().getHours()
  const greet = hr < 12 ? L('Subax wanaagsan', 'Good morning') : hr < 17 ? L('Galab wanaagsan', 'Good afternoon') : L('Habeen wanaagsan', 'Good evening')

  return (
    <div>
      <div className="mb-3 px-1">
        <p className="text-sm text-muted">{greet}, <span className="font-semibold text-fg-2">{displayName}</span> 👋</p>
        <h1 className="font-display text-[26px] font-black leading-tight tracking-tight">{L('Iibka maanta', 'Today’s sales')}</h1>
      </div>

      {/* HERO */}
      <Tilt3D max={7}>
        <div className="slab beam relative overflow-hidden !rounded-[28px] p-5">
          <div className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-accent/20 blur-3xl" />
          <div className="relative flex items-start justify-between">
            <div className="min-w-0">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-success/12 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-success"><span className="live-dot size-1.5 rounded-full bg-success" /> {L('Toos', 'Live')}</span>
              <div className="extrude-brand mt-2 mono text-[44px] font-black leading-none tracking-tight"><AnimatedNumber value={s.today} format={(n) => money(n)} duration={1.2} /></div>
              <div className="mt-2 flex items-center gap-2 text-xs text-muted"><Delta v={delta} /> {L('vs shalay isla waqtigan', 'vs yesterday same time')}</div>
            </div>
            <CoinOrb size={92}><span className="font-display text-2xl font-black drop-shadow">$</span></CoinOrb>
          </div>
          <div className="relative mt-4">
            <div className="mb-1.5 flex justify-between text-[11px] font-semibold"><span className="flex items-center gap-1 text-muted"><Target className="size-3.5" />{L('Bartilmaameedka', 'Target')} {money(s.target)}</span><span className="mono text-accent">{pct}%</span></div>
            <div className="relative h-3 overflow-hidden rounded-full bg-surface-3 shadow-[inset_0_2px_4px_rgba(0,0,0,.35)]">
              <motion.div initial={{ width: 0 }} animate={{ width: `${Math.min(pct, 100)}%` }} transition={{ duration: 1.3, ease: [0.22, 1, 0.36, 1] }} className="h-full rounded-full bg-brand-gradient shadow-[inset_0_1px_0_rgba(255,255,255,.4),0_0_12px_rgba(252,131,33,.7)]" />
            </div>
          </div>
          <div className="relative mt-4 grid grid-cols-3 gap-2">
            {[[L('Iibyo', 'Sales'), String(s.tx)], [L('Celcelis', 'Avg basket'), money(s.today / Math.max(1, s.tx))], [L('Faa’iido', 'Profit'), money(s.profit)]].map(([a, b]) => (
              <div key={a} className="rounded-2xl bg-surface-3/70 px-2.5 py-2"><div className="text-[10px] font-semibold text-muted">{a}</div><div className="mono text-sm font-bold">{b}</div></div>
            ))}
          </div>
        </div>
      </Tilt3D>

      {/* QUICK ACTIONS */}
      <div className="mt-5 grid grid-cols-4 gap-2.5">
        {[
          { icon: Stamp, l: L('Ansixi', 'Approve'), to: '/mobile/approvals', n: pending.length, tone: '' },
          { icon: Siren, l: L('Digniino', 'Alerts'), to: '/mobile/alerts', n: alerts.filter((a) => a.sev === 'critical').length, tone: 'c-danger' },
          { icon: BarChart3, l: L('Warbixin', 'Reports'), to: '/mobile/reports', tone: 'c-violet' },
          { icon: Boxes, l: L('Kaydka', 'Stock'), to: '/mobile/stock', tone: 'c-info' },
        ].map((q, i) => (
          <motion.button key={q.to} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.05 }} whileTap={{ scale: 0.92 }} onClick={() => nav(q.to)} className="flex flex-col items-center gap-2 cursor-pointer">
            <span className={cn('cube relative size-14 !rounded-[18px] [&_svg]:size-6', q.tone)}><q.icon />{!!q.n && <span className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-white mono text-[10px] font-black text-brand">{q.n}</span>}</span>
            <span className="text-[11px] font-bold text-fg-2">{q.l}</span>
          </motion.button>
        ))}
      </div>

      {/* KPI mini */}
      <div className="mt-5 grid grid-cols-2 gap-3">
        {[
          { icon: Receipt, l: L('Macaamiil', 'Customers'), v: String(Math.round(s.tx * 0.86)), d: 6.2, tone: 'c-info', c: '#5B9BFF', seed: 1 },
          { icon: TrendingUp, l: L('Margin', 'Margin'), v: `${((s.profit / s.today) * 100).toFixed(1)}%`, d: 1.4, tone: 'c-success', c: '#22D39A', seed: 2 },
          { icon: Undo2, l: L('Celin', 'Returns'), v: '$285', d: -12, tone: 'c-warning', c: '#FFB547', seed: 3 },
          { icon: UserPlus, l: L('Macmiil cusub', 'New customers'), v: '14', d: 27, tone: 'c-violet', c: '#A98BFF', seed: 4 },
        ].map((x) => (
          <div key={x.l} className="slab !rounded-[22px] p-3.5">
            <div className="flex items-center justify-between"><span className={cn('cube size-8 !rounded-xl [&_svg]:size-4', x.tone)}><x.icon /></span><Delta v={x.d} /></div>
            <div className="mt-2.5 mono text-xl font-black">{x.v}</div>
            <div className="text-[11px] font-semibold text-muted">{x.l}</div>
            <div className="-mx-1 mt-1"><Spark id={`k${x.seed}`} data={Array.from({ length: 12 }).map((_, i) => ({ i, v: 20 + Math.sin(i / 1.6 + x.seed) * 8 + i * (x.d > 0 ? 1.2 : -0.6) }))} color={x.c} height={30} /></div>
          </div>
        ))}
      </div>

      {/* PULSE */}
      <Section title={L('Garaafka saacadaha', 'Hourly pulse')} action={<span className="flex items-center gap-3 text-[10px] font-bold text-muted"><span className="flex items-center gap-1"><span className="h-0.5 w-3 bg-accent" />{L('Maanta', 'Today')}</span><span className="flex items-center gap-1"><span className="h-0.5 w-3 border-t border-dashed border-muted" />{L('Shalay', 'Yesterday')}</span></span>}>
        <div className="slab !rounded-[22px] p-3 pt-4"><PulseChart data={hours} nowLabel={L('hadda', 'now')} /></div>
      </Section>

      {/* APPROVALS PREVIEW */}
      <Section title={<span className="flex items-center gap-2">{L('Ansixin sugaysa', 'Waiting for you')} <span className="mono rounded-full bg-brand-gradient px-2 text-[11px] text-white">{pending.length}</span></span>} action={<SeeAll onClick={() => nav('/mobile/approvals')} />}>
        <button onClick={() => nav('/mobile/approvals')} className="relative mb-2 block h-[178px] w-full cursor-pointer" style={{ perspective: 900 }}>
          {pending.slice(0, 3).reverse().map((a, ri, arr) => {
            const i = arr.length - 1 - ri
            const m = KIND_META[a.kind]
            return (
              <motion.div key={a.id} initial={false} animate={{ y: i * 12, scale: 1 - i * 0.05, rotateX: i * -4, opacity: 1 - i * 0.25 }} className="slab absolute inset-x-0 top-0 !rounded-[22px] !bg-surface-2 p-4 text-left" style={{ zIndex: 10 - i, transformOrigin: 'top center' }}>
                <div className="flex items-center gap-3">
                  <span className={cn('cube size-11 !rounded-2xl text-xs font-black', m.tone)}>{L(m.so, m.en).slice(0, 2).toUpperCase()}</span>
                  <div className="min-w-0 flex-1"><div className="truncate text-sm font-bold">{L(a.title, a.titleEn)}</div><div className="truncate text-xs text-muted">{a.by} · {branchById(a.branch)?.name ?? L('Bakhaarka', 'Warehouse')} · {a.time}</div></div>
                  <div className="mono text-base font-black">{a.amount ? money(a.amount) : '—'}</div>
                </div>
                {i === 0 && <div className="mt-3 flex items-center justify-between text-[11px] font-bold"><span className="text-muted">← {L('diid', 'reject')}</span><span className="rounded-full bg-accent/15 px-2.5 py-1 text-accent">{L('Taabo si aad u swipe-gareyso', 'Tap to swipe through')}</span><span className="text-success">{L('ansixi', 'approve')} →</span></div>}
              </motion.div>
            )
          })}
        </button>
      </Section>

      {/* BRANCH RACE */}
      <Section title={L('Tartanka laamaha', 'Branch race')} action={<SeeAll onClick={() => nav('/mobile/branches')} />}>
        <div className="slab !rounded-[22px] p-4">
          <RaceBars rows={[...branches].sort((a, b) => b.today - a.today).map((b) => ({ label: b.name, v: b.today, target: b.target, color: b.color }))} />
          <p className="mt-3 text-[10px] text-muted">▏ = {L('bartilmaameedka maanta', 'today’s target')}</p>
        </div>
      </Section>

      {/* ALERTS */}
      <Section title={L('Digniinaha muhiimka ah', 'Needs attention')} action={<SeeAll onClick={() => nav('/mobile/alerts')} />}>
        <div className="space-y-2.5">
          {crit.map((a) => (
            <button key={a.id} onClick={() => nav('/mobile/alerts')} className={cn('slab-flat flex w-full items-center gap-3 p-3 text-left cursor-pointer', a.sev === 'critical' && '!border-danger/40 bg-danger/5')}>
              <span className={cn('cube size-10 !rounded-xl [&_svg]:size-[18px]', a.sev === 'critical' ? 'c-danger' : 'c-warning')}><Siren /></span>
              <span className="min-w-0 flex-1"><span className="block truncate text-sm font-bold">{L(a.title, a.titleEn)}</span><span className="block truncate text-xs text-muted">{L(a.body, a.bodyEn)}</span></span>
              <ChevronRight className="size-4 shrink-0 text-muted" />
            </button>
          ))}
        </div>
      </Section>

      {/* CASH SNAPSHOT */}
      <Section title={L('Lacagta guud', 'Cash position')} action={<SeeAll onClick={() => nav('/mobile/cash')} />}>
        <button onClick={() => nav('/mobile/cash')} className="relative block w-full overflow-hidden rounded-[22px] p-4 text-left text-white wallet-card cursor-pointer" style={{ background: 'linear-gradient(135deg,#FC8321,#E94312 40%,#8a0005 80%,#3d0002)' }}>
          <div className="flex items-center justify-between"><span className="flex items-center gap-2 text-xs font-bold opacity-90"><Wallet className="size-4" /> {L('Bangi + Mobile Money + Khasnad', 'Bank + Mobile Money + Drawers')}</span><span className="chip-gold h-6 w-8 rounded-md" /></div>
          <div className="mt-3 mono text-3xl font-black">{money(cash)}</div>
          <div className="mt-2 flex gap-1.5">{wallets.map((w) => <span key={w.id} className="h-1.5 rounded-full bg-white/80" style={{ flex: w.v }} />)}</div>
          <div className="mt-1.5 flex justify-between text-[10px] font-semibold opacity-80"><span>EVC · Premier · Zaad · Salaam · eDahab · Cash</span><span>≈ {(cash * 25700 / 1e9).toFixed(2)}B SOS</span></div>
        </button>
      </Section>

      {/* LIVE FEED */}
      <Section title={<span className="flex items-center gap-2"><Radio className="size-4 text-success" />{L('Iibka tooska ah', 'Live sales')}</span>}>
        <div className="slab divide-y divide-line overflow-hidden !rounded-[22px]">
          <AnimatePresence initial={false}>
            {feed.slice(0, 6).map((f) => (
              <motion.div key={f.id} layout initial={{ opacity: 0, height: 0, backgroundColor: 'rgba(252,131,33,.18)' }} animate={{ opacity: 1, height: 'auto', backgroundColor: 'rgba(252,131,33,0)' }} transition={{ duration: 0.6 }} className="flex items-center gap-3 px-3.5 py-2.5">
                <span className="grid size-9 place-items-center rounded-xl text-[11px] font-black text-white" style={{ background: `linear-gradient(145deg, ${branchById(f.branch)!.color}, #5a0003)` }}>{branchById(f.branch)!.name.slice(0, 2).toUpperCase()}</span>
                <span className="min-w-0 flex-1"><span className="block truncate text-[13px] font-semibold">{f.customer === 'Walk-in' ? L('Macmiil socod', 'Walk-in') : f.customer}</span><span className="block truncate text-[11px] text-muted">{f.items} {L('shay', 'items')} · {f.method} · {f.cashier}</span></span>
                <span className="text-right"><span className={cn('block mono text-sm font-bold', f.total > 800 && 'text-accent')}>{money(f.total, 2)}</span><span className="block text-[10px] text-muted">{f.at === 'hadda' ? L('hadda', 'now') : f.at}</span></span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </Section>
    </div>
  )
}
