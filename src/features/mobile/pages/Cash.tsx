import * as React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowDownLeft, ArrowUpRight, Wifi, Send, Banknote, Lock, CheckCircle2, AlertTriangle } from 'lucide-react'
import { toast } from 'sonner'
import { useL } from '@mobile/i18n'
import { wallets, cashFlowToday, payables, receivables, branches, BUSINESS, type Wallet } from '@mobile/data/mobile'
import { AnimatedNumber } from '@mobile/components/three'
import { Section, Segmented, Sheet, money } from '@mobile/components/mobile/bits'
import { Waterfall } from '@mobile/components/mobile/viz'
import { cn } from '@mobile/lib/utils'

export default function CashPage() {
  const L = useL()
  const total = wallets.reduce((a, w) => a + w.v, 0)
  const [fan, setFan] = React.useState(false)
  const [sel, setSel] = React.useState<Wallet | null>(null)
  const [cur, setCur] = React.useState<'usd' | 'sos'>('usd')
  const [tab, setTab] = React.useState<'pay' | 'recv'>('pay')
  const fmt = (n: number) => (cur === 'usd' ? money(n) : `${(n * BUSINESS.rate / 1e6).toFixed(1)}M SOS`)
  const mobile = wallets.filter((w) => w.kind === 'mobile').reduce((a, w) => a + w.v, 0)
  const bank = wallets.filter((w) => w.kind === 'bank').reduce((a, w) => a + w.v, 0)
  const cash = wallets.filter((w) => w.kind === 'cash').reduce((a, w) => a + w.v, 0)
  return (
    <div>
      <div className="mb-3 flex items-end justify-between px-1">
        <div>
          <h1 className="font-display text-[26px] font-black leading-tight tracking-tight">{L('Lacagta guud', 'Cash position')}</h1>
          <p className="text-sm text-muted">{L('Dhammaan akoonnada · hadda', 'All accounts · right now')}</p>
        </div>
        <div className="w-[118px]"><Segmented id="cur" value={cur} onChange={setCur} items={[{ v: 'usd', label: 'USD' }, { v: 'sos', label: 'SOS' }]} /></div>
      </div>

      <div className="text-center">
        <div className="extrude-brand mono text-[46px] font-black leading-none"><AnimatedNumber key={cur} value={cur === 'usd' ? total : total * BUSINESS.rate / 1e6} format={(n) => (cur === 'usd' ? money(n) : `${n.toFixed(1)}M`)} /></div>
        {cur === 'sos' && <div className="mt-1 text-xs font-bold text-muted">SOS · 1 USD = {BUSINESS.rate.toLocaleString()} SOS</div>}
        <div className="mt-3 flex justify-center gap-2 text-[11px] font-bold">
          <span className="rounded-full bg-accent/12 px-2.5 py-1 text-accent">📱 {fmt(mobile)}</span>
          <span className="rounded-full bg-violet/12 px-2.5 py-1 text-violet">🏦 {fmt(bank)}</span>
          <span className="rounded-full bg-success/12 px-2.5 py-1 text-success">💵 {fmt(cash)}</span>
        </div>
      </div>

      {/* wallet stack */}
      <div className="relative mt-5 transition-[height] duration-500" style={{ height: fan ? wallets.length * 74 + 120 : 260, perspective: 1000 }}>
        {wallets.map((w, i) => (
          <motion.button
            key={w.id}
            onClick={() => (fan ? setSel(w) : setFan(true))}
            className="wallet-card absolute inset-x-0 h-[190px] overflow-hidden rounded-[24px] p-5 text-left text-white cursor-pointer"
            style={{ background: w.grad, zIndex: i, transformOrigin: 'top center' }}
            initial={false}
            animate={fan ? { y: i * 74, rotateX: 0, scale: 1 } : { y: i * 13, rotateX: -10 + i * 0, scale: 0.9 + i * 0.02 }}
            transition={{ type: 'spring', stiffness: 200, damping: 24, delay: fan ? i * 0.03 : (wallets.length - i) * 0.02 }}
            whileTap={{ scale: fan ? 0.98 : undefined }}
          >
            <div className="flex items-start justify-between">
              <div><div className="font-display text-lg font-black">{w.name}</div><div className="text-[11px] opacity-80">{w.sub}</div></div>
              <div className="grid size-11 place-items-center rounded-2xl bg-white/15 font-display text-sm font-black backdrop-blur">{w.logo}</div>
            </div>
            <div className="mt-6 flex items-end justify-between">
              <div><div className="text-[10px] font-bold uppercase tracking-widest opacity-70">{L('Haraaga', 'Balance')}</div><div className="mono text-2xl font-black">{fmt(w.v)}</div></div>
              <div className="flex items-center gap-2"><Wifi className="size-5 rotate-90 opacity-70" /><span className="chip-gold h-7 w-10 rounded-md" /></div>
            </div>
            {w.delta !== 0 && <div className={cn('absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full px-2 py-0.5 mono text-[10px] font-bold backdrop-blur', w.delta > 0 ? 'bg-white/20' : 'bg-black/30')}>{w.delta > 0 ? '+' : '−'}{money(Math.abs(w.delta))} {L('maanta', 'today')}</div>}
          </motion.button>
        ))}
      </div>
      <button onClick={() => setFan(!fan)} className="mx-auto mt-1 block text-xs font-bold text-accent cursor-pointer">{fan ? L('Isku urur kaararka', 'Stack cards') : L('Kala fidi kaararka', 'Fan out cards')}</button>

      <Section title={L('Socodka lacagta maanta', 'Today’s cash flow')}>
        <div className="slab !rounded-[22px] p-4">
          <Waterfall rows={cashFlowToday.map((r) => ({ ...r, k: L(r.k, r.en) }))} />
          <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
            <div className="flex items-center gap-2 rounded-xl bg-success/10 p-2.5"><ArrowDownLeft className="size-4 text-success" /><span className="flex-1 text-muted">{L('Soo galay', 'In')}</span><span className="mono font-bold text-success">+$15,760</span></div>
            <div className="flex items-center gap-2 rounded-xl bg-danger/10 p-2.5"><ArrowUpRight className="size-4 text-danger" /><span className="flex-1 text-muted">{L('Baxay', 'Out')}</span><span className="mono font-bold text-danger">−$9,125</span></div>
          </div>
        </div>
      </Section>

      <Section title={L('Khasnadaha laamaha', 'Branch drawers')}>
        <div className="grid grid-cols-2 gap-2.5">
          {branches.map((b) => (
            <div key={b.id} className={cn('slab !rounded-[20px] p-3.5', b.variance < 0 && '!border-danger/40')}>
              <div className="flex items-center justify-between"><span className="truncate text-xs font-bold">{b.name}</span>{b.variance === 0 ? <CheckCircle2 className="size-4 text-success" /> : <AlertTriangle className={cn('size-4', b.variance < 0 ? 'text-danger' : 'text-warning')} />}</div>
              <div className="mt-2 flex items-end gap-2"><Banknote className="mb-1 size-5 text-success" /><span className="mono text-xl font-black">{fmt(b.drawer)}</span></div>
              <div className={cn('mt-1 text-[11px] font-semibold', b.variance < 0 ? 'text-danger' : b.variance > 0 ? 'text-warning' : 'text-muted')}>{b.variance === 0 ? L('Farqi ma jiro', 'No variance') : `${L('Farqi', 'Variance')} ${b.variance > 0 ? '+' : ''}${money(b.variance, 2)}`}</div>
            </div>
          ))}
        </div>
      </Section>

      <Section title={L('Lacagaha la sugayo', 'Upcoming money')}>
        <Segmented id="pr" value={tab} onChange={setTab} items={[{ v: 'pay', label: <><ArrowUpRight />{L('Bixin', 'To pay')}</> }, { v: 'recv', label: <><ArrowDownLeft />{L('Qaadasho', 'To collect')}</> }]} />
        <div className="slab mt-3 divide-y divide-line overflow-hidden !rounded-[20px]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={tab} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              {(tab === 'pay' ? payables : receivables).map((r) => (
                <div key={r.who} className="flex items-center gap-3 px-3.5 py-3">
                  <span className={cn('cube size-9 !rounded-xl [&_svg]:size-4', tab === 'pay' ? 'c-danger' : 'c-success')}>{tab === 'pay' ? <ArrowUpRight /> : <ArrowDownLeft />}</span>
                  <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{r.who}</span><span className={cn('block text-[11px]', r.hot ? 'font-bold text-danger' : 'text-muted')}>{L(r.due, r.dueEn)}</span></span>
                  <span className="mono text-sm font-bold">{fmt(r.v)}</span>
                  {tab === 'recv' && <button onClick={() => toast.success(L('Xusuusin WhatsApp ayaa la diray', 'WhatsApp reminder sent'), { description: r.who })} className="grid size-8 place-items-center rounded-lg bg-[#1FB457]/15 text-[#1FB457] cursor-pointer" aria-label="remind"><Send className="size-4" /></button>}
                </div>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </Section>

      <Sheet open={!!sel} onClose={() => setSel(null)} title={sel?.name} subtitle={sel?.sub} icon={<Lock />}>
        {sel && (
          <div>
            <div className="wallet-card relative mb-4 overflow-hidden rounded-[22px] p-5 text-white" style={{ background: sel.grad }}><div className="text-[10px] font-bold uppercase tracking-widest opacity-70">{L('Haraaga', 'Balance')}</div><div className="mono text-3xl font-black">{fmt(sel.v)}</div></div>
            <div className="text-xs font-bold text-muted">{L('Dhaqdhaqaaqa u dambeeyay', 'Recent movements')}</div>
            <div className="slab-flat mt-2 divide-y divide-line">
              {[['Iib · INV-264831', 64.5], ['Iib · INV-264829', 129], [L('Bixin · Guangzhou', 'Payment · Guangzhou'), -8200], ['Xamar Fashion · dayn', 2500], ['Iib · INV-264822', 38]].map(([t, v]) => (
                <div key={t as string} className="flex justify-between px-3 py-2.5 text-sm"><span className="truncate">{t}</span><span className={cn('mono font-bold', (v as number) > 0 ? 'text-success' : 'text-danger')}>{(v as number) > 0 ? '+' : ''}{money(v as number, 2)}</span></div>
              ))}
            </div>
          </div>
        )}
      </Sheet>
    </div>
  )
}
