import * as React from 'react'
import { motion } from 'framer-motion'
import { Calculator, Clock, PiggyBank, Sparkles, TrendingUp, Timer, Share2 } from 'lucide-react'
import { toast } from 'sonner'
import { useL } from '@website/i18n'
import { PLANS } from '@website/data/site'
import { AnimatedNumber } from '@website/components/three'
import { PageHero, Wrap, Cta } from '@website/components/web/kit'

function Slider({ label, value, set, min, max, step = 1, fmt }: { label: string; value: number; set: (n: number) => void; min: number; max: number; step?: number; fmt: (n: number) => string }) {
  return (
    <label className="block">
      <span className="flex items-end justify-between"><span className="text-sm font-semibold text-fg-2">{label}</span><span className="x-mono text-xl font-bold">{fmt(value)}</span></span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => set(+e.target.value)} className="x-range mt-2" />
    </label>
  )
}

/** Simple, transparent ROI model — every assumption is shown on the page. */
export function useRoi(i: { revenue: number; branches: number; staff: number; hours: number; loss: number }) {
  const plan = i.branches >= 6 ? PLANS[2]! : i.branches >= 2 || i.staff > 3 ? PLANS[1]! : PLANS[0]!
  const stockSaved = i.revenue * (i.loss / 100) * 0.6 // SomBill removes ~60% of shrinkage & dead-stock loss
  const timeSaved = i.hours * 4.3 * 0.7 // 70% of manual book-keeping hours
  const timeValue = timeSaved * 3 // $3 / hour staff cost
  const drawer = i.branches * 45 // avg. monthly cash-drawer variance recovered per branch
  const gain = stockSaved + timeValue + drawer
  const cost = plan.price
  return { plan, stockSaved, timeSaved, timeValue, drawer, gain, cost, net: gain - cost, roi: cost ? (gain - cost) / cost : 0, payback: gain > 0 ? Math.max(1, Math.round((cost / gain) * 30)) : 30 }
}

export default function RoiPage() {
  const L = useL()
  const [revenue, setRevenue] = React.useState(25000)
  const [branches, setBranches] = React.useState(2)
  const [staff, setStaff] = React.useState(6)
  const [hours, setHours] = React.useState(12)
  const [loss, setLoss] = React.useState(3)
  const r = useRoi({ revenue, branches, staff, hours, loss })
  const max = Math.max(r.gain, r.cost) || 1
  const share = () => {
    const txt = L(`SomBill wuxuu ii badbaadin karaa $${Math.round(r.net)} bishii (ROI ${Math.round(r.roi * 100)}%).`, `SomBill could save me $${Math.round(r.net)} a month (ROI ${Math.round(r.roi * 100)}%).`)
    navigator.clipboard?.writeText(txt + ' https://sombill.so/roi').then(() => toast.success(L('Waa la koobiyay!', 'Copied!')), () => toast(txt))
  }
  return (
    <>
      <PageHero index="05" crumbs={[{ to: '/pricing', label: L('Qiimaha', 'Pricing') }, { label: 'ROI' }]} kicker={L('Xisaabiyaha faa\'iidada', 'ROI calculator')}
        title={<>{L('Intee ayuu SomBill', 'How much will SomBill')}<br /><span className="x-grad-text">{L('kuu badbaadinayaa?', 'save you?')}</span></>}
        sub={L('Dhaqaaji sliders-ka — xisaabtu waa daah-furan, male kasta waa la arki karaa.', 'Move the sliders — the maths is transparent, every assumption is visible.')} />
      <Wrap className="!pt-0">
        <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
          <div className="x-panel space-y-7 p-6 md:p-8">
            <div className="flex items-center gap-3"><span className="x-ico"><Calculator /></span><div className="font-display text-xl font-bold">{L('Ganacsigaaga', 'Your business')}</div></div>
            <Slider label={L('Iibka bishii', 'Monthly revenue')} value={revenue} set={setRevenue} min={2000} max={300000} step={1000} fmt={(n) => `$${n.toLocaleString()}`} />
            <Slider label={L('Laamaha', 'Branches')} value={branches} set={setBranches} min={1} max={20} fmt={String} />
            <Slider label={L('Shaqaalaha', 'Staff')} value={staff} set={setStaff} min={1} max={80} fmt={String} />
            <Slider label={L('Saacadaha xisaab gacmeed / toddobaad', 'Manual book-keeping hours / week')} value={hours} set={setHours} min={0} max={60} fmt={(n) => `${n}h`} />
            <Slider label={L('Khasaaraha stock-ga (dhumis, dhicis, dead stock)', 'Stock loss (shrinkage, expiry, dead stock)')} value={loss} set={setLoss} min={0} max={10} step={0.5} fmt={(n) => `${n}%`} />
          </div>
          <div className="x-panel beam flex flex-col overflow-hidden">
            <div className="p-6 md:p-8" style={{ background: 'radial-gradient(120% 120% at 100% 0%, rgba(252,131,33,.22), transparent 60%)' }}>
              <div className="x-foot-h">{L('Faa\'iidada saafiga ah bishii', 'Net monthly gain')}</div>
              <div className="x-mono text-6xl font-bold tracking-tight md:text-7xl"><span className="x-grad-text">$<AnimatedNumber value={Math.max(0, r.net)} duration={0.6} /></span></div>
              <div className="mt-2 flex flex-wrap gap-2">
                <span className="x-chip"><TrendingUp className="size-3.5 text-success" />ROI {Math.round(r.roi * 100)}%</span>
                <span className="x-chip"><Timer className="size-3.5 text-accent" />{L(`Dib u soo celin ${r.payback} maalmood`, `Pays back in ${r.payback} days`)}</span>
                <span className="x-chip"><Clock className="size-3.5" />{Math.round(r.timeSaved)}h {L('bishii', '/ month')}</span>
              </div>
            </div>
            <div className="space-y-4 border-t border-line p-6 md:p-8">
              {[
                { l: L('Stock la badbaadiyay', 'Stock loss avoided'), v: r.stockSaved, c: '#FC8321' },
                { l: L('Wakhti shaqaale', 'Staff time'), v: r.timeValue, c: '#E94312' },
                { l: L('Farqiga khasnadda', 'Cash-drawer variance'), v: r.drawer, c: '#D8170B' },
                { l: `${L('Qorshaha', 'Plan')} ${r.plan.name}`, v: -r.cost, c: '#64748B' },
              ].map((x) => (
                <div key={x.l}>
                  <div className="mb-1.5 flex justify-between text-sm"><span className="text-fg-2">{x.l}</span><span className="x-mono font-bold">{x.v < 0 ? '−' : '+'}${Math.abs(Math.round(x.v)).toLocaleString()}</span></div>
                  <div className="h-3 overflow-hidden rounded-full bg-surface-3"><motion.div animate={{ width: `${(Math.abs(x.v) / max) * 100}%` }} transition={{ type: 'spring', stiffness: 120, damping: 20 }} className="h-full rounded-full" style={{ background: x.c }} /></div>
                </div>
              ))}
            </div>
            <div className="mt-auto flex flex-wrap items-center gap-3 border-t border-line p-6">
              <Cta to="/register"><Sparkles className="size-4" />{L(`Bilow ${r.plan.name}`, `Start ${r.plan.name}`)}</Cta>
              <button onClick={share} className="x-btn-ghost h-12 cursor-pointer rounded-2xl"><Share2 className="size-4" />{L('Wadaag', 'Share')}</button>
            </div>
          </div>
        </div>
        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-line p-5 text-xs leading-relaxed text-muted">
          <PiggyBank className="size-5 flex-none text-accent" />
          {L('Maleeyaal: SomBill wuxuu yareeyaa ~60% khasaaraha stock-ga, ~70% saacadaha xisaabta gacanta, $3/saacad kharashka shaqaalaha, iyo ~$45 farqi khasnad laan kasta bishii. Natiijooyinku waa qiyaas.', 'Assumptions: SomBill removes ~60% of stock loss, ~70% of manual book-keeping hours, $3/hour staff cost, and ~$45 of cash-drawer variance per branch per month. Results are estimates.')}
        </div>
      </Wrap>
    </>
  )
}
