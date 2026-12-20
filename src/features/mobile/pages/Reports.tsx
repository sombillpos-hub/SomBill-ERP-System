import * as React from 'react'
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, CartesianGrid } from 'recharts'
import { Share2 } from 'lucide-react'
import { toast } from 'sonner'
import { useL } from '@mobile/i18n'
import { last30, payMix, topProducts } from '@mobile/data/mobile'
import { ChartTooltip } from '@mobile/components/three'
import { Section, Segmented, Delta, money } from '@mobile/components/mobile/bits'
import { Pie3D, Speedo } from '@mobile/components/mobile/viz'
import { cn } from '@mobile/lib/utils'
import { UniversalExportMenu } from '@/components/shared/ExportMenu'

export default function ReportsPage() {
  const L = useL()
  const [p, setP] = React.useState<'7' | '30'>('30')
  const data = p === '7' ? last30.slice(-7) : last30
  const rev = data.reduce((a, d) => a + d.v, 0)
  const gp = data.reduce((a, d) => a + d.p, 0)
  const cogs = rev - gp
  const exp = Math.round(rev * 0.085)
  const net = gp - exp
  return (
    <div>
      <div className="mb-3 flex items-end justify-between px-1">
        <div><h1 className="font-display text-[26px] font-black leading-tight tracking-tight">{L('Warbixinnada', 'Reports')}</h1><p className="text-sm text-muted">{L('Dhammaan laamaha', 'All branches')}</p></div>
        <div className="flex items-center gap-2">
          <UniversalExportMenu
            filename={`sombill-owner-pl-${p}d`}
            label={L('Dhoofi', 'Export')}
            size="sm"
            getTable={() => ({
              title: `Owner Executive P&L (${p} Days)`,
              subtitle: `All branches · SomBill ERP`,
              columns: ['Metric', 'Amount (USD)'],
              rows: [
                ['Gross Revenue', rev],
                ['Cost of Goods Sold (COGS)', cogs],
                ['Gross Profit', gp],
                ['Operating Expenses', exp],
              ],
              totals: ['Net Profit', net],
            })}
          />
          <button onClick={() => toast.success(L('Waxaa loo diray WhatsApp', 'Shared to WhatsApp'))} className="grid size-9 place-items-center rounded-xl border border-line bg-surface-3 cursor-pointer" aria-label="share"><Share2 className="size-4" /></button>
        </div>
      </div>
      <Segmented id="rp" value={p} onChange={setP} items={[{ v: '7', label: L('7 maalmood', '7 days') }, { v: '30', label: L('30 maalmood', '30 days') }]} />

      <div className="slab mt-4 !rounded-[26px] p-4">
        <div className="flex items-start justify-between">
          <div><div className="text-[11px] font-bold uppercase tracking-widest text-muted">{L('Dakhliga', 'Revenue')}</div><div className="extrude-brand mono text-4xl font-black">{money(rev)}</div></div>
          <Delta v={p === '7' ? 8.4 : 12.7} />
        </div>
        <div className="-mx-2 mt-2">
          <ResponsiveContainer width="100%" height={170}>
            <AreaChart data={data} margin={{ left: 0, right: 0, top: 10, bottom: 0 }}>
              <defs><linearGradient id="rv" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#FC8321" stopOpacity={0.5} /><stop offset="100%" stopColor="#BC0007" stopOpacity={0} /></linearGradient><linearGradient id="pf" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#22D39A" stopOpacity={0.4} /><stop offset="100%" stopColor="#22D39A" stopOpacity={0} /></linearGradient></defs>
              <CartesianGrid vertical={false} strokeDasharray="3 6" />
              <XAxis dataKey="d" tickLine={false} axisLine={false} interval={p === '7' ? 0 : 6} />
              <Tooltip content={<ChartTooltip money />} />
              <Area type="monotone" dataKey="v" name={L('Dakhli', 'Revenue')} stroke="#FC8321" strokeWidth={2.5} fill="url(#rv)" />
              <Area type="monotone" dataKey="p" name={L('Faa’iido', 'Profit')} stroke="#22D39A" strokeWidth={2} fill="url(#pf)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <Section title={L('Faa’iido & khasaare', 'Profit & loss')}>
        <div className="slab !rounded-[22px] p-4">
          <div className="flex items-center gap-4">
            <Speedo value={(net / rev) * 100 * 4} size={140} label={<><div className="mono text-lg font-black">{((net / rev) * 100).toFixed(1)}%</div><div className="text-[9px] font-bold uppercase tracking-widest text-muted">{L('net margin', 'net margin')}</div></>} />
            <div className="flex-1 space-y-1.5 text-xs">
              {[[L('Dakhli', 'Revenue'), rev, ''], [L('Kharashka alaabta', 'COGS'), -cogs, 'text-danger'], [L('Kharashyo', 'Expenses'), -exp, 'text-danger'], [L('Faa’iido saafi', 'Net profit'), net, 'text-success font-black']].map(([l, v, c]) => (
                <div key={l as string} className={cn('flex justify-between', l === L('Faa’iido saafi', 'Net profit') && 'border-t border-line pt-1.5')}><span className="text-muted">{l}</span><span className={cn('mono font-bold', c as string)}>{money(v as number)}</span></div>
              ))}
            </div>
          </div>
        </div>
      </Section>

      <Section title={L('Hababka lacag-bixinta', 'Payment mix')}>
        <div className="slab flex items-center gap-4 !rounded-[22px] p-4">
          <Pie3D size={150} depth={14} data={payMix.map((m) => ({ v: m.v, color: m.color, label: m.label }))} />
          <div className="flex-1 space-y-1.5">{payMix.map((m) => <div key={m.k} className="flex items-center justify-between text-xs"><span className="flex items-center gap-2"><span className="size-2.5 rounded-sm" style={{ background: m.color }} />{m.so ? L(m.so, m.label) : m.label}</span><span className="mono font-bold">{m.v}%</span></div>)}</div>
        </div>
        <p className="mt-2 px-1 text-[11px] text-muted">📱 {L('71% iibka waxaa lagu bixiyay Mobile Money', '71% of sales paid with Mobile Money')}</p>
      </Section>

      <Section title={L('Alaabta ugu sarreysa', 'Top products')}>
        <div className="slab divide-y divide-line overflow-hidden !rounded-[22px]">
          {topProducts.map((t, i) => (
            <div key={t.name} className="flex items-center gap-3 px-3.5 py-3">
              <span className={cn('mono grid size-7 place-items-center rounded-lg text-xs font-black', i === 0 ? 'bg-brand-gradient text-white' : 'bg-surface-3 text-muted')}>{i + 1}</span>
              <span className="text-2xl">{t.emoji}</span>
              <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{t.name}</span><span className="block text-[11px] text-muted">{t.units} {L('la iibiyay', 'sold')}</span></span>
              <span className="text-right"><span className="block mono text-sm font-bold">{money(t.rev)}</span><Delta v={t.delta} /></span>
            </div>
          ))}
        </div>
      </Section>
    </div>
  )
}
