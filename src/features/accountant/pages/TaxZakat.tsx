import { useState } from 'react'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Scale, Moon, Receipt, FileCheck2, Calculator, Info, Landmark, CheckCircle2, Send } from 'lucide-react'
import { Card, CardHeader, ChartTooltip, KpiCard, PageHeader } from '@accountant/components/three'
import { Coin3D } from '@accountant/components/three/sales'
import { Badge, Button, PillTabs, StatusBadge, Switch } from '@accountant/components/ui/primitives'
import { ExportMenu } from '@accountant/components/acct/bits'
import { useAcct } from '@accountant/store/acct'
import { useUI } from '@accountant/store/ui'
import { TAX, monthlyPL, MONTHS_SO } from '@accountant/data/acct'
import { useT, useL } from '@accountant/i18n'
import { sombillApi } from '@/lib/sombill-api'
import { cn, fmtUSD, fmtCompact } from '@accountant/lib/utils'

export default function TaxZakatPage() {
  const t = useT()
  const L = useL()
  const lang = useUI((s) => s.lang)
  const accounts = useAcct((s) => s.accounts)
  const [tab, setTab] = useState<'zakat' | 'tax'>('zakat')
  const [doubtful, setDoubtful] = useState(false)
  const [market, setMarket] = useState(false)
  const [filed, setFiled] = useState<string[]>(['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'])
  const bal = (c: string) => accounts.find((a) => a.code === c)?.balance ?? 0
  const cash = ['1010', '1011', '1020', '1021', '1022', '1030', '1031'].reduce((a, c) => a + bal(c), 0)
  const recv = bal('1110') * (doubtful ? 1 : 0.86)
  const inv = (bal('1210') + bal('1220')) * (market ? 1.42 : 1)
  const prepaid = bal('1300') + bal('1150')
  const liabDue = bal('2010') + bal('2100') + bal('2400') + bal('2500') + bal('2300')
  const base = cash + recv + inv + prepaid - liabDue
  const zakat = base >= TAX.nisabUSD ? base * TAX.zakatRate : 0
  const items = [
    { so: 'Lacag caddaan, bangi & mobile money', en: 'Cash, bank & mobile money', v: cash, plus: true },
    { so: doubtful ? 'Deymaha macaamiisha (dhammaan)' : 'Deymaha la filayo in la helo (86%)', en: doubtful ? 'Trade receivables (all)' : 'Collectible receivables (86%)', v: recv, plus: true },
    { so: market ? 'Alaabta bakhaarka (qiimaha suuqa)' : 'Alaabta bakhaarka (qiimaha iibsiga)', en: market ? 'Inventory (market value)' : 'Inventory (at cost)', v: inv, plus: true },
    { so: 'Kiro hore & horumarin shaqaale', en: 'Prepayments & staff advances', v: prepaid, plus: true },
    { so: 'Ka jar: deymaha waqtiga gaaban', en: 'Less: current liabilities due', v: -liabDue, plus: false },
  ]
  const taxRows = monthlyPL.map((m, i) => ({ m: lang === 'so' ? MONTHS_SO[i]! : m.m, key: m.m, sales: m.retail + m.wholesale, tax: Math.round((m.retail + m.wholesale) * TAX.salesTaxRate * 0.32) }))
  const due = taxRows.filter((r) => !filed.includes(r.key))

  return (
    <div className="space-y-5">
      <PageHeader crumbs={[L('Xisaabiye', 'Accountant'), t('g.statements'), t('nav.tax')]} title={t('nav.tax')} icon={<Scale />}
        subtitle={L('Xisaabinta Sakada ganacsiga (2.5% hantida sakadeysan ka dib marka laga jaro deymaha) iyo canshuurta iibka ee bil kasta.', 'Business Zakat calculation (2.5% of zakatable net assets) and monthly sales-tax returns.')}
        actions={<><PillTabs id="tz" value={tab} onChange={setTab} items={[{ value: 'zakat', label: L('Sakada', 'Zakat'), icon: <Moon /> }, { value: 'tax', label: L('Canshuurta iibka', 'Sales tax'), icon: <Receipt /> }]} />
          <ExportMenu filename={`${tab}-2026`} table={() => tab === 'zakat' ? ({ title: 'Business Zakat Computation 1447/2026', subtitle: `Hawl year from ${TAX.hawlYearStart} · Nisab ${fmtUSD(TAX.nisabUSD)}`, columns: ['Item', 'Amount'], rows: items.map((x) => [x.en, x.v.toFixed(2)]), totals: ['Zakat due (2.5%)', zakat.toFixed(2)] }) : ({ title: 'Sales Tax Returns 2026', subtitle: `Rate ${TAX.salesTaxRate * 100}% on taxable sales`, columns: ['Month', 'Taxable sales', 'Tax', 'Status'], rows: taxRows.map((r) => [r.key, r.sales, r.tax, filed.includes(r.key) ? 'filed' : 'due']) })} /></>} />

      {tab === 'zakat' ? (
        <div className="grid gap-5 xl:grid-cols-[1fr_1.2fr]">
          <motion.div initial={{ opacity: 0, rotateY: -20 }} animate={{ opacity: 1, rotateY: 0 }} style={{ transformPerspective: 1200 }} className="slab beam relative overflow-hidden p-8 text-center">
            <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(70% 90% at 50% 0%, rgba(252,131,33,.3), transparent 60%)' }} />
            <div className="relative">
              <Badge tone="brand"><Moon className="size-3" />{L('Sannadka hawl: 1 Jan – 31 Dis 2026', 'Hawl year: 1 Jan – 31 Dec 2026')}</Badge>
              <div className="my-6 flex justify-center"><Coin3D value={fmtCompact(zakat)} size={180} /></div>
              <div className="text-[11px] font-bold uppercase tracking-[.2em] text-muted">{L('Sakada la bixinayo', 'Zakat due')}</div>
              <div className="mono text-5xl font-black text-gradient">{fmtUSD(zakat, 2)}</div>
              <div className="mt-2 text-sm text-muted">2.5% × {fmtUSD(base)} · {base >= TAX.nisabUSD ? L('waxay dhaaftay nisaabka', 'above nisab') : L('ka hooseeya nisaabka', 'below nisab')} ({fmtUSD(TAX.nisabUSD)} = 85g {L('dahab', 'gold')} × ${TAX.goldPrice})</div>
              <div className="mt-6 grid grid-cols-2 gap-3 text-left">
                <label className="flex items-center justify-between gap-2 rounded-xl border border-line bg-surface-3 p-3 text-xs font-semibold">{L('Ku dar deymaha shakiga leh', 'Include doubtful debts')}<Switch checked={doubtful} onCheckedChange={setDoubtful} /></label>
                <label className="flex items-center justify-between gap-2 rounded-xl border border-line bg-surface-3 p-3 text-xs font-semibold">{L('Alaabta qiimaha suuqa', 'Inventory at market')}<Switch checked={market} onCheckedChange={setMarket} /></label>
              </div>
              <Button variant="primary" size="lg" className="mt-5 w-full" onClick={async () => { await sombillApi.post('/accounting/journals', { date: new Date().toISOString().slice(0, 10), memo: `Annual Zakat Provision (2.5%) · ${fmtUSD(zakat, 2)}`, lines: [{ accountCode: '3030', debit: zakat, credit: 0 }, { accountCode: '2500', debit: 0, credit: zakat }] }).catch(() => {}); toast.success(L('Journal sakada waa la kaydiyay Supabase', 'Zakat journal drafted in Supabase'), { description: `Dr 3030 / Cr 2500 · ${fmtUSD(zakat, 2)}` }) }}><FileCheck2 />{L('Diyaari journal sakada', 'Draft zakat journal')}</Button>
            </div>
          </motion.div>
          <div className="space-y-5">
            <Card>
              <CardHeader title={L('Xisaabinta hantida sakadeysan', 'Zakatable net assets')} subtitle={L('Ka yimid Balance Sheet-ka', 'Pulled live from the balance sheet')} icon={<Calculator />} />
              <div className="space-y-2">
                {items.map((x, i) => (
                  <motion.div key={x.en} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.07 }} className={cn('flex items-center justify-between rounded-2xl border p-4', x.plus ? 'border-line bg-surface-3/60' : 'border-danger/25 bg-danger/5')}>
                    <span className="flex items-center gap-3 text-sm font-medium"><span className={cn('grid size-7 place-items-center rounded-lg text-sm font-black', x.plus ? 'bg-success/15 text-success' : 'bg-danger/15 text-danger')}>{x.plus ? '+' : '−'}</span>{L(x.so, x.en)}</span>
                    <span className={cn('mono font-bold', !x.plus && 'text-danger')}>{fmtUSD(Math.abs(x.v))}</span>
                  </motion.div>
                ))}
                <div className="flex items-center justify-between rounded-2xl bg-brand-gradient p-4 text-white shadow-[0_4px_0_#7f0005]"><span className="font-bold">{L('Saldhigga sakada', 'Zakat base')}</span><span className="mono text-xl font-black">{fmtUSD(base)}</span></div>
              </div>
            </Card>
            <div className="flex items-start gap-3 rounded-2xl border border-info/30 bg-info/8 p-4 text-xs text-info"><Info className="mt-0.5 size-4 shrink-0" />{L('Hantida go’an (qalabka, shelves) kuma jirto sakada. Fadlan la tasho culimada/khabiir sakada go’aanka kama dambaysta ah.', 'Fixed assets (fixtures, equipment) are excluded. Please confirm the final figure with a qualified zakat scholar or adviser.')}</div>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <KpiCard index={0} label={L('Canshuurta la bixinayo', 'Sales tax payable (GL 2400)')} value={bal('2400')} format={(n) => fmtUSD(n)} icon={<Landmark />} tone="c-danger" />
            <KpiCard index={1} label={L('Sannadka 2026', 'Total 2026')} value={taxRows.reduce((a, r) => a + r.tax, 0)} format={(n) => fmtUSD(n)} icon={<Receipt />} />
            <KpiCard index={2} label={L('Celin la gudbiyay', 'Returns filed')} value={filed.length} icon={<CheckCircle2 />} tone="c-success" foot={<span>/ 12</span>} />
            <KpiCard index={3} label={L('Heerka', 'Rate')} value={TAX.salesTaxRate * 100} format={(n) => `${n.toFixed(0)}%`} icon={<Scale />} tone="c-info" foot={<span>{L('alaabta canshuurta leh', 'on taxable goods')}</span>} />
          </div>
          <div className="grid gap-5 xl:grid-cols-3">
            <Card className="xl:col-span-2">
              <CardHeader title={L('Canshuurta bil kasta', 'Monthly sales tax')} icon={<Receipt />} />
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={taxRows} margin={{ top: 6, right: 4, left: -10, bottom: 0 }}>
                  <defs><linearGradient id="tx" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FC8321" /><stop offset="1" stopColor="#BC0007" /></linearGradient></defs>
                  <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
                  <XAxis dataKey="m" tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)', fontSize: 11 }} />
                  <YAxis tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)', fontSize: 11 }} tickFormatter={(v) => fmtCompact(v)} />
                  <Tooltip content={<ChartTooltip money />} cursor={{ fill: 'rgba(252,131,33,.06)' }} />
                  <Bar dataKey="tax" name={L('Canshuur', 'Tax')} fill="url(#tx)" radius={[4, 4, 0, 0]} maxBarSize={30} />
                </BarChart>
              </ResponsiveContainer>
            </Card>
            <Card>
              <CardHeader title={L('Celin sugaya', 'Returns due')} icon={<FileCheck2 />} />
              <div className="space-y-2">
                {due.map((r) => (
                  <div key={r.key} className="flex items-center gap-3 rounded-xl bg-surface-3 p-3"><div className="min-w-0 flex-1"><div className="font-semibold">{r.m} 2026</div><div className="mono text-xs text-muted">{fmtUSD(r.sales)} × {TAX.salesTaxRate * 100}%</div></div><span className="mono font-bold">{fmtUSD(r.tax)}</span>
                    <Button size="sm" variant="primary" onClick={() => { setFiled([...filed, r.key]); toast.success(L('Celinta waa la gudbiyay', 'Return filed'), { description: `${r.key} 2026 · ${fmtUSD(r.tax)}` }) }}><Send /></Button></div>
                ))}
                {taxRows.filter((r) => filed.includes(r.key)).slice(-3).map((r) => <div key={r.key} className="flex items-center justify-between rounded-xl px-3 py-2 text-sm text-muted"><span>{r.m}</span><StatusBadge status="sent" /></div>)}
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  )
}
