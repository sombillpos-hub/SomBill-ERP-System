import { motion } from 'framer-motion'
import { BookOpenCheck, Moon, Percent, Receipt, ShieldCheck } from 'lucide-react'
import { useL } from '@onboarding/i18n'
import { useUI } from '@onboarding/store/ui'
import { useSetup } from '@onboarding/store/setup'
import { COA_TEMPLATES } from '@onboarding/data/setup'
import { cn, fmtUSD } from '@onboarding/lib/utils'
import { Field, Input } from '@onboarding/components/ui/primitives'
import { Choice, Hint, Panel, Seg, StepFooter, StepHeader, ToggleRow } from '@onboarding/components/setup/bits'

const GROUP_COL: Record<string, [string, string]> = { Assets: ['#5B9BFF', '#2350B8'], Liabilities: ['#FF4D6A', '#B5163A'], Equity: ['#A98BFF', '#5D36C9'], Revenue: ['#22D39A', '#0B7A55'], Expenses: ['#FFB547', '#C27803'] }

function CoaStack({ tpl }: { tpl: (typeof COA_TEMPLATES)[number] }) {
  if (!tpl.groups.length) return <div className="grid h-full place-items-center text-sm text-muted">—</div>
  return (
    <div className="flex h-56 items-end justify-center gap-4 pb-6" style={{ perspective: 800 }}>
      {tpl.groups.map((g, i) => {
        const [a, b] = GROUP_COL[g.name]!
        const h = 30 + g.n * 7
        return (
          <motion.div key={tpl.key + g.code} initial={{ height: 0, opacity: 0 }} animate={{ height: h, opacity: 1 }} transition={{ delay: i * 0.08, type: 'spring', stiffness: 120, damping: 14 }} className="relative w-12" style={{ transform: 'rotateX(12deg) rotateY(-18deg)', transformStyle: 'preserve-3d' }}>
            <div className="absolute inset-0 rounded-t-md" style={{ background: `linear-gradient(180deg, ${a}, ${b})`, boxShadow: `inset 0 1px 0 rgba(255,255,255,.4), 8px 0 0 ${b}cc, 0 18px 30px -10px ${a}` }} />
            <div className="absolute -top-2 left-0 h-2 w-full rounded-t-md" style={{ background: a, filter: 'brightness(1.3)', transform: 'skewX(-45deg) translateX(4px)' }} />
            <div className="mono absolute -top-7 w-full text-center text-sm font-black">{g.n}</div>
            <div className="absolute -bottom-6 w-full text-center text-[9px] font-bold uppercase tracking-wide text-muted">{g.name}</div>
          </motion.div>
        )
      })}
    </div>
  )
}

export default function TaxPage() {
  const L = useL()
  const lang = useUI((s) => s.lang)
  const tax = useSetup((s) => s.tax)
  const patch = useSetup((s) => s.patch)
  const set = (v: Partial<typeof tax>) => patch('tax', v)
  const tpl = COA_TEMPLATES.find((t) => t.key === tax.coa)!
  const price = 100
  const net = tax.inclusive ? price / (1 + tax.rate / 100) : price
  const t = tax.inclusive ? price - net : (price * tax.rate) / 100
  const assets = 48200

  return (
    <>
      <StepHeader step="tax" />
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title={L('Canshuurta iibka', 'Sales tax')} icon={<Percent />} tone="c-violet" action={<Seg value={tax.enabled ? 'on' : 'off'} onChange={(v) => set({ enabled: v === 'on' })} items={[{ v: 'off', l: L('Maya', 'No') }, { v: 'on', l: L('Haa', 'Yes') }]} />}>
          <div className={cn('space-y-4 transition', !tax.enabled && 'pointer-events-none opacity-40 blur-[1px]')}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={L('Magaca canshuurta', 'Tax name')}><Input value={tax.name} onChange={(e) => set({ name: e.target.value })} /></Field>
              <Field label={L('Lambarka canshuurta', 'Tax registration no.')}><Input value={tax.taxId} placeholder="VAT-…" onChange={(e) => set({ taxId: e.target.value })} /></Field>
            </div>
            <div>
              <div className="mb-2 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-muted"><span>{L('Heerka', 'Rate')}</span><span className="mono text-2xl font-black normal-case text-fg">{tax.rate}%</span></div>
              <input type="range" min={0} max={20} step={0.5} value={tax.rate} onChange={(e) => set({ rate: Number(e.target.value) })} className="range-3d w-full" />
            </div>
            <Seg value={tax.inclusive ? 'inc' : 'exc'} onChange={(v) => set({ inclusive: v === 'inc' })} items={[{ v: 'inc', l: L('Qiimaha ayay ku jirtaa', 'Included in price') }, { v: 'exc', l: L('Waa lagu daraa', 'Added on top') }]} />
            <div className="grid grid-cols-3 gap-2 text-center">
              {[[L('Qiimaha', 'Shelf price'), fmtUSD(price, 2)], [L('Saafi', 'Net'), fmtUSD(net, 2)], [tax.name, fmtUSD(t, 2)]].map(([k, v], i) => (
                <div key={i} className={cn('rounded-2xl border p-3', i === 2 ? 'border-violet/30 bg-violet/10' : 'border-line bg-surface-3')}><div className="text-[10px] font-bold uppercase text-muted">{k}</div><div className="mono mt-1 text-lg font-black">{v}</div></div>
              ))}
            </div>
            <ToggleRow icon={<Receipt />} title={L('Ku muuji rasiidka', 'Show on receipts')} checked={tax.onReceipt} onChange={(v) => set({ onReceipt: v })} />
          </div>
          {!tax.enabled && <Hint tone="info">{L('Haddii aanad canshuur iib ah qaadin, ka tag “Maya”. Goor dambe ayaad ka shidi kartaa Settings.', 'If you don\'t charge sales tax, leave it off. You can enable it later in Settings.')}</Hint>}
        </Panel>

        <Panel title={L('Sakada (Zakat)', 'Zakat')} icon={<Moon />} tone="c-success" action={<span className="rounded-full bg-success/12 px-2 py-1 text-[10px] font-extrabold text-success">2.5%</span>}>
          <ToggleRow icon={<ShieldCheck />} title={L('La soco Sakada ganacsiga', 'Track business Zakat')} sub={L('Accountant-ka ayaa helaya warbixin sanadle ah', 'The accountant gets a yearly Zakat report')} checked={tax.zakat} onChange={(v) => set({ zakat: v })} />
          <div className={cn('mt-4 space-y-4 transition', !tax.zakat && 'opacity-40')}>
            <Field label={L('Nisaabka (85g dahab, USD)', 'Nisab (85g gold, USD)')} hint={L('Waxaa si toos ah loo cusbooneysiiyaa bil kasta', 'Auto-updated monthly')}><Input type="number" value={tax.nisab} onChange={(e) => set({ nisab: Number(e.target.value) })} /></Field>
            <div className="rounded-2xl border border-success/25 bg-success/[.07] p-4">
              <div className="text-xs font-bold text-muted">{L('Qiyaas: hantida ganacsiga (stock + lacag + deyn)', 'Estimate: zakatable assets (stock + cash + receivables)')}</div>
              <div className="mt-2 flex items-end justify-between">
                <div className="mono text-xl font-bold text-fg-2">{fmtUSD(assets)}</div>
                <div className="text-right"><div className="text-[10px] font-bold uppercase text-success">{L('Sakada', 'Zakat due')}</div><div className="mono text-3xl font-black text-success">{fmtUSD(assets >= tax.nisab ? assets * 0.025 : 0)}</div></div>
              </div>
            </div>
          </div>
        </Panel>

        <Panel title={L('Chart of Accounts-ka bilowga', 'Starter chart of accounts')} sub={L('Xisaabaadka double-entry si toos ah ayaa loo dhisayaa', 'Double-entry ledgers are created for you')} icon={<BookOpenCheck />} className="lg:col-span-2">
          <div className="grid gap-5 lg:grid-cols-[1fr_380px]">
            <div className="grid gap-3 sm:grid-cols-2">
              {COA_TEMPLATES.map((c) => (
                <Choice key={c.key} on={tax.coa === c.key} onClick={() => set({ coa: c.key })}>
                  <div className="font-display text-base font-bold">{c.label[lang]}</div>
                  <div className="mt-1 text-xs text-muted">{c.desc[lang]}</div>
                  <div className="mono mt-3 text-xs font-bold text-accent">{c.count ? `${c.count} ${L('akoon', 'accounts')}` : L('Madhan', 'Blank')}</div>
                </Choice>
              ))}
            </div>
            <div className="rounded-3xl border border-line bg-surface-3/60 p-4">
              <div className="text-[10px] font-bold uppercase tracking-[.16em] text-muted">{L('Qaab-dhismeedka', 'Structure')}</div>
              <CoaStack tpl={tpl} />
              <div className="mono space-y-0.5 text-[11px] text-fg-2">
                <div>1010 Cash on Hand · 1031 EVC Plus Wallet</div><div>1200 Inventory · 2100 Accounts Payable</div><div>4000 Sales · 5000 COGS · 4910 FX Rounding</div>
              </div>
            </div>
          </div>
        </Panel>
      </div>
      <StepFooter step="tax" summary={<>{tax.enabled ? `${tax.name} ${tax.rate}%` : L('Canshuur la’aan', 'No sales tax')} · Zakat {tax.zakat ? 'ON' : 'OFF'} · COA {tpl.count}</>} />
    </>
  )
}
