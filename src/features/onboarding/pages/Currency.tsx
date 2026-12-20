import * as React from 'react'
import { motion } from 'framer-motion'
import { ArrowLeftRight, Calculator, CircleDollarSign, RefreshCw, TrendingUp, Banknote } from 'lucide-react'
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useL } from '@onboarding/i18n'
import { useSetup } from '@onboarding/store/setup'
import { cn, seeded } from '@onboarding/lib/utils'
import { Choice, Hint, Panel, Seg, StepFooter, StepHeader, ToggleRow } from '@onboarding/components/setup/bits'
import { ChartTooltip } from '@onboarding/components/three'

function Coin({ sym, a, b, spin }: { sym: string; a: string; b: string; spin?: boolean }) {
  return (
    <motion.div animate={spin ? { rotateY: [-28, 28, -28], y: [0, -5, 0] } : undefined} transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }} className="relative grid size-16 place-items-center rounded-full font-display text-xl font-black text-white" style={{ background: `radial-gradient(circle at 35% 30%, #fff8, transparent 40%), linear-gradient(145deg, ${a}, ${b})`, boxShadow: `inset 0 -4px 0 rgba(0,0,0,.25), 0 2px 0 ${b}, 0 4px 0 ${b}, 0 6px 0 rgba(0,0,0,.35), 0 18px 30px -10px ${a}`, transformStyle: 'preserve-3d' }}>
      <span className="drop-shadow">{sym}</span>
      <span className="absolute inset-1.5 rounded-full border-2 border-dashed border-white/35" />
    </motion.div>
  )
}

const roundTo = (n: number, r: number) => (r ? Math.round(n / r) * r : Math.round(n))

export default function CurrencyPage() {
  const L = useL()
  const cur = useSetup((s) => s.currency)
  const patch = useSetup((s) => s.patch)
  const set = (v: Partial<typeof cur>) => patch('currency', v)
  const [usd, setUsd] = React.useState(12.4)
  const hist = React.useMemo(() => { const r = seeded(7); let v = 25350; return Array.from({ length: 30 }, (_, i) => { v += (r() - 0.45) * 90; return { d: `${i + 1}`, v: Math.round(v) } }) }, [])
  const sos = usd * cur.rate
  const fmt = (n: number) => new Intl.NumberFormat('en-US').format(Math.round(n))

  return (
    <>
      <StepHeader step="currency" />
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title={L('Lacagta aasaasiga ah', 'Base currency')} sub={L('Xisaabaadka & warbixinnada waxay ku socon doonaan', 'Books and reports are kept in this')} icon={<CircleDollarSign />} tone="c-warning">
          <div className="grid grid-cols-2 gap-3">
            {([['USD', '$', '#FFC43D', '#B07A00', L('Doollarka Mareykanka', 'US Dollar'), L('Ugu badan Soomaaliya', 'Most common')], ['SOS', 'Sh', '#F36A19', '#7a0005', L('Shilinka Soomaaliga', 'Somali Shilling'), L('Tafaariiqda yar', 'Small retail')]] as const).map(([k, sym, a, b, t, s]) => (
              <Choice key={k} on={cur.base === k} onClick={() => set({ base: k, priceEntry: k })} className="flex flex-col items-center gap-3 py-6 text-center">
                <Coin sym={sym} a={a} b={b} spin={cur.base === k} />
                <div><div className="mono text-lg font-black">{k}</div><div className="text-xs font-semibold">{t}</div><div className="text-[11px] text-muted">{s}</div></div>
              </Choice>
            ))}
          </div>
          <div className="mt-4 space-y-2.5">
            <ToggleRow icon={<ArrowLeftRight />} title={L(`Aqbal ${cur.base === 'USD' ? 'Shilin (SOS)' : 'Doollar (USD)'} sidoo kale`, `Also accept ${cur.base === 'USD' ? 'Shillings (SOS)' : 'Dollars (USD)'}`)} sub={L('Macmiilku wuu ku bixin karaa labada lacagood', 'Customers can pay in either currency')} checked={cur.secondary} onChange={(v) => set({ secondary: v })} />
            <ToggleRow icon={<Banknote />} title={L('Ku muuji labada qiimo rasiidka', 'Show both prices on receipts')} sub="$12.40 ≈ Sh 318,500" checked={cur.dual} onChange={(v) => set({ dual: v })} />
          </div>
        </Panel>

        <Panel title={L('Sicirka sarrifka', 'Exchange rate')} sub={`1 USD = ${fmt(cur.rate)} SOS`} icon={<TrendingUp />} action={<Seg value={cur.rateMode} onChange={(v) => set({ rateMode: v })} items={[{ v: 'manual', l: L('Gacan', 'Manual') }, { v: 'daily', l: L('Maalin kasta', 'Daily') }]} />}>
          <div className={cn('transition', !cur.secondary && 'pointer-events-none opacity-40')}>
            <div className="flex items-center gap-3">
              <div className="mono flex h-16 flex-1 items-center gap-2 rounded-2xl border border-line bg-surface-3 px-4 text-3xl font-black shadow-[inset_0_3px_8px_rgba(0,0,0,.25)]">
                <span className="whitespace-nowrap text-base text-muted">1 $ =</span>
                <input type="number" value={cur.rate} onChange={(e) => set({ rate: Number(e.target.value) || 0 })} className="w-full min-w-0 bg-transparent text-right outline-none" />
                <span className="text-base text-muted">Sh</span>
              </div>
              <button onClick={() => set({ rate: hist[hist.length - 1]!.v })} className="grid size-16 cursor-pointer place-items-center rounded-2xl border border-line bg-surface-3 text-accent hover:rotate-180 transition-transform duration-500" title="Sync"><RefreshCw className="size-5" /></button>
            </div>
            <div className="mt-4 h-32">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={hist} margin={{ top: 6, right: 4, bottom: 0, left: 0 }}>
                  <defs><linearGradient id="fx" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#FC8321" stopOpacity={0.5} /><stop offset="100%" stopColor="#FC8321" stopOpacity={0} /></linearGradient></defs>
                  <XAxis dataKey="d" hide /><YAxis domain={['dataMin - 100', 'dataMax + 100']} hide />
                  <Tooltip content={<ChartTooltip />} />
                  <Area type="monotone" dataKey="v" name="SOS" stroke="#FC8321" strokeWidth={2.5} fill="url(#fx)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="text-[11px] text-muted">{L('Sicirka suuqa Muqdisho — 30-kii maalmood ee la soo dhaafay (tusaale)', 'Mogadishu market rate — last 30 days (sample)')}</div>
            {cur.rateMode === 'daily' && <Hint tone="info">{L('Maamulaha ayaa helaya xasuusin subax kasta 8:00 si uu u xaqiijiyo sicirka maanta.', 'The manager gets a reminder every morning at 8:00 to confirm today\'s rate.')}</Hint>}
          </div>
        </Panel>

        <Panel title={L('Isku-soo-koobidda Shilinka', 'Shilling rounding')} sub={L('Lacag yar oo SOS ah ma jirto — qiimaha ku soo koob', 'Small SOS notes don\'t circulate — round the change')} icon={<Calculator />} tone="c-violet" className="lg:col-span-1">
          <div className="grid grid-cols-4 gap-2">
            {([0, 100, 500, 1000] as const).map((r) => (
              <Choice key={r} on={cur.rounding === r} onClick={() => set({ rounding: r })} className="py-3 text-center">
                <div className="mono text-lg font-black">{r ? fmt(r) : '—'}</div>
                <div className="text-[10px] text-muted">{r ? L('ugu dhow', 'nearest') : L('ha soo koobin', 'none')}</div>
              </Choice>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div><div className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted">{L('Qiimaha lagu geliyo', 'Prices entered in')}</div><Seg value={cur.priceEntry} onChange={(v) => set({ priceEntry: v })} items={[{ v: 'USD', l: 'USD' }, { v: 'SOS', l: 'SOS' }]} /></div>
            <div><div className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted">{L('Jajab tobanle', 'Decimals')}</div><Seg value={cur.decimals} onChange={(v) => set({ decimals: v })} items={[{ v: 2, l: '0.00' }, { v: 0, l: '0' }]} /></div>
          </div>
        </Panel>

        <Panel title={L('Tijaabi beddelka', 'Try the converter')} icon={<ArrowLeftRight />} tone="c-success">
          <div className="space-y-3">
            <label className="flex items-center gap-3 rounded-2xl border border-line bg-surface-3 p-3">
              <span className="cube c-warning size-10 text-sm font-black">$</span>
              <input type="number" step="0.1" value={usd} onChange={(e) => setUsd(Number(e.target.value) || 0)} className="mono w-full bg-transparent text-2xl font-black outline-none" />
              <span className="mono text-xs text-muted">USD</span>
            </label>
            <div className="flex justify-center"><motion.div animate={{ rotate: [0, 180, 180, 360] }} transition={{ repeat: Infinity, duration: 4 }} className="grid size-9 place-items-center rounded-full bg-brand-gradient text-white shadow-[0_3px_0_#7f0005]"><ArrowLeftRight className="size-4 rotate-90" /></motion.div></div>
            <div className="rounded-2xl border border-accent/30 bg-accent/[.07] p-4">
              <div className="flex items-baseline justify-between"><span className="text-xs font-bold text-muted">{L('Sax ahaan', 'Exact')}</span><span className="mono text-lg font-bold text-fg-2">Sh {fmt(sos)}</span></div>
              <div className="mt-1 flex items-baseline justify-between"><span className="text-xs font-bold text-accent">{L('Rasiidka', 'On receipt')}</span><motion.span key={roundTo(sos, cur.rounding)} initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="mono text-3xl font-black">Sh {fmt(roundTo(sos, cur.rounding))}</motion.span></div>
              <div className="mt-1 text-right text-[11px] text-muted">{L('Farqiga', 'Rounding diff')}: Sh {fmt(roundTo(sos, cur.rounding) - sos)} → 4910 Rounding</div>
            </div>
          </div>
        </Panel>
      </div>
      <StepFooter step="currency" validate={() => (cur.secondary && (cur.rate < 100 || cur.rate > 100000) ? L('Sicirka sarrifka ma saxna', 'Exchange rate looks wrong') : null)} summary={<>{cur.base}{cur.secondary ? ` + ${cur.base === 'USD' ? 'SOS' : 'USD'}` : ''} · 1$ = {fmt(cur.rate)} Sh · {L('soo koob', 'round')} {cur.rounding}</>} />
    </>
  )
}
