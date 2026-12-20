import { useState } from 'react'
import { motion } from 'framer-motion'
import { Bar, BarChart, CartesianGrid, Cell, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis, Area } from 'recharts'
import { LineChart, TrendingUp, Droplets, Scale, PiggyBank, ArrowDownLeft, ArrowUpRight } from 'lucide-react'
import { Card, CardHeader, ChartTooltip, KpiCard, PageHeader, RingGauge } from '@manager/components/three'
import { PillTabs } from '@manager/components/ui/primitives'
import { useL, useT } from '@manager/i18n'
import { accounts, customers, monthly, suppliers } from '@manager/data/mock'
import { cn, fmtCompact, fmtUSD } from '@manager/lib/utils'
import { UniversalExportMenu } from '@/components/shared/ExportMenu'

export default function FinancialPage() {
  const L = useL()
  const t = useT()
  const [period, setPeriod] = useState<'month' | 'q4' | 'ytd'>('ytd')
  const slice = period === 'month' ? monthly.slice(11) : period === 'q4' ? monthly.slice(9) : monthly
  const rev = slice.reduce((a, m) => a + m.revenue, 0)
  const cogs = slice.reduce((a, m) => a + m.cogs, 0)
  const opex = slice.reduce((a, m) => a + m.expenses, 0)
  const gross = rev - cogs
  const net = gross - opex
  const ar = customers.reduce((a, c) => a + c.balance, 0)
  const ap = suppliers.reduce((a, s) => a + s.payable, 0)

  const pl: { l: string; v: number; bold?: boolean; neg?: boolean; indent?: boolean }[] = [
    { l: L('Iibka tafaariiqda', 'Retail sales'), v: slice.reduce((a, m) => a + m.retail, 0), indent: true },
    { l: L('Iibka jumlada', 'Wholesale sales'), v: slice.reduce((a, m) => a + m.wholesale, 0), indent: true },
    { l: L('Wadarta dakhliga', 'Total revenue'), v: rev, bold: true },
    { l: L('Kharashka alaabta (COGS)', 'Cost of goods sold'), v: -cogs, neg: true },
    { l: L('Faa\'iidada guud', 'Gross profit'), v: gross, bold: true },
    { l: L('Kirada', 'Rent'), v: -opex * 0.27, neg: true, indent: true },
    { l: L('Mushaharka', 'Salaries'), v: -opex * 0.51, neg: true, indent: true },
    { l: L('Adeegyada', 'Utilities'), v: -opex * 0.09, neg: true, indent: true },
    { l: L('Suuq-geyn & kale', 'Marketing & other'), v: -opex * 0.13, neg: true, indent: true },
    { l: L('Faa\'iidada saafiga', 'Net profit'), v: net, bold: true },
  ]
  const waterfall = (() => {
    let run = 0
    return [
      { n: L('Bilow', 'Opening'), d: 128000, kind: 'total' },
      { n: L('Iib', 'Sales'), d: rev * 0.93, kind: 'up' }, { n: L('Deyn la helay', 'Collections'), d: 41000, kind: 'up' },
      { n: L('Alaab-qeybiye', 'Suppliers'), d: -cogs * 0.95, kind: 'down' }, { n: L('Mushahar', 'Payroll'), d: -opex * 0.5, kind: 'down' }, { n: L('Kharash', 'Opex'), d: -opex * 0.5, kind: 'down' }, { n: L('Deyn bangi', 'Loan'), d: -12000, kind: 'down' },
    ].map((s) => { const base = s.kind === 'total' ? 0 : s.d >= 0 ? run : run + s.d; run = s.kind === 'total' ? s.d : run + s.d; return { ...s, base, h: Math.abs(s.d), end: run } }).concat([{ n: L('Xiritaan', 'Closing'), d: 0, kind: 'total', base: 0, h: 0, end: 0 }]).map((s, i, arr) => (i === arr.length - 1 ? { ...s, h: arr[i - 1]!.end, d: arr[i - 1]!.end } : s))
  })()

  return (
    <div className="space-y-6">
      <PageHeader crumbs={['Manager', t('g.finance'), t('nav.financial')]} title={t('nav.financial')} icon={<LineChart />}
        subtitle={L('Faa\'iido & Khasaare (P&L), socodka lacagta, iyo deymaha (Receivables vs Payables).', 'Profit & loss, cash flow and receivables vs payables.')}
        actions={<><PillTabs id="per" value={period} onChange={setPeriod} items={[{ value: 'month', label: L('Bishan', 'Month') }, { value: 'q4', label: 'Q4' }, { value: 'ytd', label: 'YTD' }]} /><UniversalExportMenu filename={`financial-pl-${period}`} size="md" title={`Profit & Loss Statement (${period.toUpperCase()})`} getRows={() => slice as unknown as Record<string, unknown>[]} /></>} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard index={0} label={L('Dakhli', 'Revenue')} value={rev} format={(n) => fmtUSD(n)} icon={<TrendingUp />} delta={14.2} />
        <KpiCard index={1} label={L('Faa\'iido guud', 'Gross profit')} value={gross} format={(n) => fmtUSD(n)} tone="c-info" icon={<PiggyBank />} foot={`${((gross / rev) * 100).toFixed(1)}% margin`} />
        <KpiCard index={2} label={L('Faa\'iido saafi', 'Net profit')} value={net} format={(n) => fmtUSD(n)} tone="c-success" icon={<PiggyBank />} foot={`${((net / rev) * 100).toFixed(1)}% net margin`} />
        <KpiCard index={3} label={L('Lacagta gacanta', 'Cash position')} value={accounts.filter((a) => ['1010', '1020', '1030'].includes(a.code)).reduce((s, a) => s + a.balance, 0)} format={(n) => fmtUSD(n)} tone="c-violet" icon={<Droplets />} />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_1.3fr]">
        <Card className="beam">
          <CardHeader icon={<Scale />} title={L('Warbixinta Faa\'iidada & Khasaaraha', 'Profit & loss statement')} subtitle={`Hodan Fashion · ${period.toUpperCase()} 2026`} />
          <div className="space-y-0.5">
            {pl.map((r, i) => (
              <motion.div key={r.l} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }} className={cn('flex items-center justify-between rounded-lg px-3 py-2', r.bold && 'bg-surface-3 font-bold', r.indent && 'pl-7 text-sm text-fg-2', i === pl.length - 1 && '!bg-brand-gradient text-white shadow-[0_2px_0_#7f0005]')}>
                <span>{r.l}</span><span className={cn('mono', r.neg && i !== pl.length - 1 && 'text-danger')}>{r.neg ? `(${fmtUSD(Math.abs(r.v))})` : fmtUSD(r.v)}</span>
              </motion.div>
            ))}
          </div>
        </Card>
        <Card>
          <CardHeader icon={<TrendingUp />} title={L('Faa\'iidada bil kasta', 'Monthly profitability')} />
          <div className="h-[340px]"><ResponsiveContainer><ComposedChart data={monthly} margin={{ left: -5 }}><defs><linearGradient id="fpr" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#22D39A" stopOpacity={0.4} /><stop offset="100%" stopColor="#22D39A" stopOpacity={0} /></linearGradient></defs><CartesianGrid vertical={false} /><XAxis dataKey="m" tickLine={false} axisLine={false} /><YAxis tickLine={false} axisLine={false} tickFormatter={(v) => `$${fmtCompact(v)}`} /><Tooltip content={<ChartTooltip money />} />
            <Bar dataKey="revenue" name={L('Dakhli', 'Revenue')} fill="#E94312" radius={[6, 6, 0, 0]} barSize={14} /><Bar dataKey="cogs" name="COGS" fill="#7a0005" radius={[6, 6, 0, 0]} barSize={14} /><Area dataKey="profit" name={L('Faa\'iido', 'Profit')} stroke="#22D39A" strokeWidth={3} fill="url(#fpr)" /><Line dataKey="expenses" name="Opex" stroke="#FFB547" strokeDasharray="4 4" dot={false} /></ComposedChart></ResponsiveContainer></div>
        </Card>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        <Card>
          <CardHeader icon={<Droplets />} title={L('Socodka lacagta (Waterfall)', 'Cash flow waterfall')} subtitle="YTD" />
          <div className="h-[300px]"><ResponsiveContainer><BarChart data={waterfall} margin={{ left: 0 }}><CartesianGrid vertical={false} /><XAxis dataKey="n" tickLine={false} axisLine={false} /><YAxis tickLine={false} axisLine={false} tickFormatter={(v) => `$${fmtCompact(v)}`} /><Tooltip content={<ChartTooltip money />} />
            <Bar dataKey="base" stackId="w" fill="transparent" /><Bar dataKey="h" stackId="w" name={L('Qaddar', 'Amount')} radius={[6, 6, 6, 6]}>{waterfall.map((s, i) => <Cell key={i} fill={s.kind === 'total' ? '#5B9BFF' : s.kind === 'up' ? '#22D39A' : '#FF4D6A'} />)}</Bar></BarChart></ResponsiveContainer></div>
        </Card>
        <Card>
          <CardHeader icon={<Scale />} title="Receivables vs Payables" />
          <div className="flex items-center justify-around py-2">
            <div className="text-center"><RingGauge value={Math.round((ar / (ar + ap)) * 100)} size={130} label={<span className="text-success">{fmtCompact(ar)}</span>} sub="AR" /><div className="mt-2 flex items-center justify-center gap-1 text-xs text-muted"><ArrowDownLeft className="size-3 text-success" />{L('Lagu leeyahay', 'Owed to you')}</div></div>
            <div className="font-display text-2xl text-muted">vs</div>
            <div className="text-center"><RingGauge value={Math.round((ap / (ar + ap)) * 100)} size={130} label={<span className="text-danger">{fmtCompact(ap)}</span>} sub="AP" color="#FF4D6A" /><div className="mt-2 flex items-center justify-center gap-1 text-xs text-muted"><ArrowUpRight className="size-3 text-danger" />{L('Aad ku leedahay', 'You owe')}</div></div>
          </div>
          <div className="mt-4 rounded-2xl bg-surface-3 p-4 text-sm"><div className="flex justify-between"><span className="text-muted">{L('Farqiga saafiga', 'Net working position')}</span><span className={cn('mono font-bold', ar - ap >= 0 ? 'text-success' : 'text-danger')}>{fmtUSD(ar - ap)}</span></div><div className="mt-1 flex justify-between"><span className="text-muted">Current ratio</span><span className="mono font-bold">2.41</span></div><div className="mt-1 flex justify-between"><span className="text-muted">DSO</span><span className="mono font-bold">23 {L('maalmood', 'days')}</span></div></div>
        </Card>
      </div>
    </div>
  )
}
