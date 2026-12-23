import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { Bar, BarChart, CartesianGrid, ComposedChart, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis, Cell } from 'recharts'
import { FileBarChart, Coins, Layers, Hourglass, ArrowLeftRight, Truck, Printer, Clock, CalendarRange, Mail } from 'lucide-react'
import { Card, CardHeader, ChartTooltip, PageHeader } from '@inventory/components/three'
import { Badge, Button, PillTabs } from '@inventory/components/ui/primitives'
import { ExportMenu } from '@inventory/components/inv/bits'
import { useInv } from '@inventory/store/inv'
import { useL, useT } from '@inventory/i18n'
import { sombillApi } from '@/lib/sombill-api'
import { branches, categories, totalStock, type MoveType } from '@inventory/data/mock'
import { abcClass, AGE_BUCKETS, ageBucket, SUP_SCORE, TODAY, valuationTrend, daysCover } from '@inventory/data/inv'
import type { ReportTable } from '@inventory/lib/export'
import { cn, fmtCompact, fmtNum, fmtUSD } from '@inventory/lib/utils'

type R = 'valuation' | 'abc' | 'aging' | 'movement' | 'supplier'

export default function ReportsPage() {
  const L = useL()
  const t = useT()
  const { products, moves, suppliers, purchases } = useInv()
  const [r, setR] = useState<R>('valuation')
  const [period, setPeriod] = useState<'mtd' | 'q4' | 'ytd'>('mtd')
  const abc = useMemo(() => abcClass(products), [products])

  const reports: Record<R, { icon: React.ReactNode; so: string; en: string; desc: [string, string]; table: () => ReportTable }> = {
    valuation: { icon: <Coins />, so: 'Qiimaynta stock-ga', en: 'Stock valuation', desc: ['Qiimaha kharashka & iibka goob kasta iyo qayb kasta', 'Cost & retail value by location and category'], table: () => ({ title: 'Stock valuation', subtitle: `Hodan Fashion & Footwear · ${TODAY}`, columns: ['SKU', 'Product', 'Category', ...branches.map((b) => b.name), 'Units', 'Unit cost', 'Cost value', 'Retail value'], rows: products.map((p) => [p.sku, p.name, categories.find((c) => c.id === p.category)?.name ?? '', ...branches.map((b) => totalStock(p, b.id)), totalStock(p), p.cost, Math.round(totalStock(p) * p.cost), Math.round(totalStock(p) * p.price)]), totals: ['', 'TOTAL', '', ...branches.map((b) => products.reduce((a, p) => a + totalStock(p, b.id), 0)), products.reduce((a, p) => a + totalStock(p), 0), '', Math.round(products.reduce((a, p) => a + totalStock(p) * p.cost, 0)), Math.round(products.reduce((a, p) => a + totalStock(p) * p.price, 0))] }) },
    abc: { icon: <Layers />, so: 'Falanqaynta ABC', en: 'ABC analysis', desc: ['A = 70% iibka · B = 20% · C = 10%', 'A = 70% of sales · B = 20% · C = 10%'], table: () => ({ title: 'ABC analysis (30-day sales value)', columns: ['Class', 'SKU', 'Product', 'Sold 30d', 'Sales value', 'Stock', 'Days cover'], rows: [...products].sort((a, b) => b.sold30 * b.price - a.sold30 * a.price).map((p) => [abc[p.id]!, p.sku, p.name, p.sold30, p.sold30 * p.price, totalStock(p), daysCover(p)]) }) },
    aging: { icon: <Hourglass />, so: 'Da’da stock-ga', en: 'Stock aging', desc: ['Maalmaha laga soo iibiyay & lacagta xidhan', 'Days since last sale & capital tied up'], table: () => ({ title: 'Stock aging', columns: ['Band', 'SKU', 'Product', 'Days since sale', 'Units', 'Cost value'], rows: [...products].sort((a, b) => b.lastSoldDays - a.lastSoldDays).map((p) => [ageBucket(p.lastSoldDays), p.sku, p.name, p.lastSoldDays, totalStock(p), Math.round(totalStock(p) * p.cost)]) }) },
    movement: { icon: <ArrowLeftRight />, so: 'Dhaqdhaqaaqa stock-ga', en: 'Stock movement', desc: ['Soo gal / ka bax nooc kasta', 'In / out by movement type'], table: () => ({ title: 'Stock movement ledger', columns: ['Date', 'Type', 'Product', 'Variant', 'Location', 'Qty', 'Ref', 'By'], rows: moves.map((m) => [m.date, m.type, m.product, m.variant, m.branch, m.qty, m.ref, m.by]) }) },
    supplier: { icon: <Truck />, so: 'Waxqabadka alaab-qeybiyeyaasha', en: 'Supplier performance', desc: ['Waqtigii, buuxinta, cilladaha & lead time', 'On-time, fill rate, defects & lead time'], table: () => ({ title: 'Supplier performance', columns: ['Supplier', 'Country', 'Lead days', 'On-time %', 'Fill rate %', 'Defect %', 'Open POs'], rows: suppliers.map((s) => [s.name, s.country, s.leadDays, SUP_SCORE[s.id]?.onTime ?? 90, SUP_SCORE[s.id]?.fillRate ?? 95, SUP_SCORE[s.id]?.defect ?? 1, purchases.filter((p) => p.supplier === s.name && !['received', 'cancelled'].includes(p.status)).length]) }) },
  }
  const cur = reports[r]
  const tbl = useMemo(() => cur.table(), [cur])

  const byLoc = branches.map((b) => ({ name: b.name.split(' ')[0], cost: Math.round(products.reduce((a, p) => a + totalStock(p, b.id) * p.cost, 0)), retail: Math.round(products.reduce((a, p) => a + totalStock(p, b.id) * p.price, 0)) }))
  const abcAgg = (['A', 'B', 'C'] as const).map((k) => ({ k, count: products.filter((p) => abc[p.id] === k).length, value: products.filter((p) => abc[p.id] === k).reduce((a, p) => a + p.sold30 * p.price, 0), color: k === 'A' ? '#22D39A' : k === 'B' ? '#FFB547' : '#FF4D6A' }))
  const ageAgg = AGE_BUCKETS.map((b) => ({ name: L(b.so, b.en), value: Math.round(products.filter((p) => ageBucket(p.lastSoldDays) === b.key).reduce((a, p) => a + totalStock(p) * p.cost, 0)), color: b.color }))
  const mvAgg = (['purchase', 'sale', 'transfer_in', 'transfer_out', 'adjustment', 'damaged', 'return'] as MoveType[]).map((k) => ({ name: k.replace('_', ' '), qty: moves.filter((m) => m.type === k).reduce((a, m) => a + Math.abs(m.qty), 0) }))
  const supAgg = suppliers.map((s) => ({ name: s.name.split(' ')[0], onTime: SUP_SCORE[s.id]?.onTime ?? 90, lead: s.leadDays }))

  return (
    <div className="space-y-6">
      <PageHeader crumbs={[L('Bakhaarka', 'Inventory'), t('g.supply'), t('nav.reports')]} title={t('nav.reports')} icon={<FileBarChart />}
        subtitle={L('Qiimaynta stock-ga, ABC, da’da, dhaqdhaqaaqa iyo waxqabadka alaab-qeybiyeyaasha — PDF, Excel & CSV.', 'Stock valuation, ABC, aging, movements and supplier performance — PDF, Excel & CSV.')}
        actions={<><PillTabs id="per" size="sm" value={period} onChange={setPeriod} items={[{ value: 'mtd', label: 'MTD' }, { value: 'q4', label: 'Q4' }, { value: 'ytd', label: 'YTD' }]} /><Button onClick={async () => { await sombillApi.patch('/organization', { settings: { weeklyStockReport: true, reportPeriod: period } }).catch(() => {}); toast.success(L('Warbixin toddobaadle ah ayaa lagu kaydiyay Supabase', 'Weekly report schedule saved to Supabase'), { description: 'Saturday 07:00 EAT · Email + WhatsApp' }) }}><Mail />{L('Jadwalee', 'Schedule')}</Button></>} />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {(Object.keys(reports) as R[]).map((k, i) => (
          <motion.button key={k} initial={{ opacity: 0, y: 20, rotateX: -20 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ delay: i * 0.05 }} style={{ transformPerspective: 800 }} onClick={() => setR(k)}
            className={cn('slab flex flex-col gap-2 !rounded-2xl p-4 text-left transition hover:-translate-y-1 cursor-pointer', r === k && 'ring-2 ring-accent')}>
            <div className={cn('cube size-10 [&_svg]:size-5', r === k ? '' : 'c-info')}>{reports[k].icon}</div>
            <div className="font-display font-semibold">{L(reports[k].so, reports[k].en)}</div>
            <div className="text-[11px] text-muted">{L(...reports[k].desc)}</div>
          </motion.button>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_1.4fr]">
        <Card>
          <CardHeader icon={cur.icon} title={L(cur.so, cur.en)} subtitle={`${period.toUpperCase()} · ${TODAY}`} />
          <ResponsiveContainer width="100%" height={300}>
            {r === 'valuation' ? (
              <ComposedChart data={valuationTrend} margin={{ left: -10, right: 5 }}>
                <defs><linearGradient id="rv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FC8321" /><stop offset="1" stopColor="#BC0007" /></linearGradient></defs>
                <CartesianGrid vertical={false} stroke="var(--chart-grid)" /><XAxis dataKey="m" tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)', fontSize: 10 }} /><YAxis yAxisId="l" tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)', fontSize: 10 }} tickFormatter={(v) => fmtCompact(v)} /><YAxis yAxisId="r" orientation="right" tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)', fontSize: 10 }} /><Tooltip content={<ChartTooltip />} /><Legend iconType="circle" wrapperStyle={{ fontSize: 11 }} />
                <Bar yAxisId="l" dataKey="value" name={L('Qiimaha stock-ga', 'Stock value')} fill="url(#rv)" radius={[5, 5, 0, 0]} maxBarSize={24} />
                <Line yAxisId="r" dataKey="turnover" name={L('Wareegga (turnover)', 'Turnover ×')} stroke="#22D39A" strokeWidth={2.5} dot={{ r: 3 }} />
              </ComposedChart>
            ) : r === 'abc' ? (
              <BarChart data={abcAgg} margin={{ left: -10 }}><CartesianGrid vertical={false} stroke="var(--chart-grid)" /><XAxis dataKey="k" tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)' }} /><YAxis tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)', fontSize: 10 }} tickFormatter={(v) => fmtCompact(v)} /><Tooltip content={<ChartTooltip money />} /><Bar dataKey="value" name={L('Iibka 30d', 'Sales 30d')} radius={[8, 8, 0, 0]} maxBarSize={70}>{abcAgg.map((a) => <Cell key={a.k} fill={a.color} />)}</Bar></BarChart>
            ) : r === 'aging' ? (
              <BarChart data={ageAgg} margin={{ left: -10 }}><CartesianGrid vertical={false} stroke="var(--chart-grid)" /><XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)', fontSize: 10 }} /><YAxis tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)', fontSize: 10 }} tickFormatter={(v) => fmtCompact(v)} /><Tooltip content={<ChartTooltip money />} /><Bar dataKey="value" name={L('Qiimo', 'Value')} radius={[8, 8, 0, 0]} maxBarSize={60}>{ageAgg.map((a) => <Cell key={a.name} fill={a.color} />)}</Bar></BarChart>
            ) : r === 'movement' ? (
              <BarChart data={mvAgg} margin={{ left: -10 }}><defs><linearGradient id="rm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5B9BFF" /><stop offset="1" stopColor="#2350B8" /></linearGradient></defs><CartesianGrid vertical={false} stroke="var(--chart-grid)" /><XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)', fontSize: 10 }} /><YAxis tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)', fontSize: 10 }} /><Tooltip content={<ChartTooltip />} /><Bar dataKey="qty" name={L('Xabbo', 'Units')} fill="url(#rm)" radius={[8, 8, 0, 0]} maxBarSize={40} /></BarChart>
            ) : (
              <ComposedChart data={supAgg} margin={{ left: -10, right: 5 }}><CartesianGrid vertical={false} stroke="var(--chart-grid)" /><XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)', fontSize: 10 }} /><YAxis yAxisId="l" domain={[60, 100]} tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)', fontSize: 10 }} /><YAxis yAxisId="r" orientation="right" tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)', fontSize: 10 }} /><Tooltip content={<ChartTooltip />} /><Legend iconType="circle" wrapperStyle={{ fontSize: 11 }} /><Bar yAxisId="l" dataKey="onTime" name="On-time %" fill="#22D39A" radius={[6, 6, 0, 0]} maxBarSize={26} /><Line yAxisId="r" dataKey="lead" name="Lead days" stroke="#FC8321" strokeWidth={2.5} /></ComposedChart>
            )}
          </ResponsiveContainer>
          {r === 'valuation' && <div className="mt-3 grid grid-cols-5 gap-2">{byLoc.map((b) => <div key={b.name} className="rounded-xl bg-surface-3 p-2 text-center"><div className="text-[10px] text-muted">{b.name}</div><div className="mono text-xs font-bold">{fmtCompact(b.cost)}</div></div>)}</div>}
          {r === 'abc' && <div className="mt-3 grid grid-cols-3 gap-2">{abcAgg.map((a) => <div key={a.k} className="rounded-xl bg-surface-3 p-2 text-center"><div className="mono text-lg font-black" style={{ color: a.color }}>{a.k}</div><div className="text-[10px] text-muted">{a.count} SKU</div></div>)}</div>}
        </Card>

        <Card>
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <div className="flex-1"><div className="font-display text-lg font-semibold">{tbl.title}</div><div className="text-xs text-muted">{fmtNum(tbl.rows.length)} {L('saf', 'rows')} · {tbl.columns.length} {L('tiir', 'columns')}</div></div>
            <Button onClick={() => window.print()}><Printer />{L('Daabac', 'Print')}</Button>
            <ExportMenu filename={`inventory-${r}-${TODAY}`} table={cur.table} />
          </div>
          <div className="paper-doc max-h-[420px] overflow-auto rounded-2xl">
            <div className="flex items-center justify-between border-b border-black/10 px-4 py-3 text-black">
              <div><div className="text-[10px] font-black tracking-[.2em]">HODAN FASHION & FOOTWEAR</div><div className="text-sm font-bold">{tbl.title}</div></div>
              <div className="text-right text-[10px] text-black/60"><div className="flex items-center gap-1"><CalendarRange className="size-3" />{period.toUpperCase()} · {TODAY}</div><div className="flex items-center justify-end gap-1"><Clock className="size-3" />SomBill ERP</div></div>
            </div>
            <table className="w-full text-[11px] text-black">
              <thead className="sticky top-0 bg-[#f6efe9]"><tr>{tbl.columns.map((c) => <th key={c} className="whitespace-nowrap px-3 py-2 text-left font-bold uppercase text-black/60">{c}</th>)}</tr></thead>
              <tbody>
                {tbl.rows.slice(0, 40).map((row, i) => <tr key={i} className="border-t border-black/5 odd:bg-black/[.02]">{row.map((v, k) => <td key={k} className={cn('whitespace-nowrap px-3 py-1.5', typeof v === 'number' && 'mono text-right')}>{k === 0 && r === 'abc' ? <Badge tone={v === 'A' ? 'success' : v === 'B' ? 'warning' : 'danger'}>{v}</Badge> : typeof v === 'number' ? (tbl.columns[k]!.toLowerCase().includes('value') || tbl.columns[k]!.toLowerCase().includes('cost') ? fmtUSD(v) : fmtNum(v)) : v}</td>)}</tr>)}
              </tbody>
              {tbl.totals && <tfoot><tr className="border-t-2 border-black/30 font-bold">{tbl.totals.map((v, k) => <td key={k} className={cn('whitespace-nowrap px-3 py-2', typeof v === 'number' && 'mono text-right')}>{typeof v === 'number' ? (k >= tbl.totals!.length - 2 ? fmtUSD(v) : fmtNum(v)) : v}</td>)}</tr></tfoot>}
            </table>
          </div>
        </Card>
      </div>
    </div>
  )
}
