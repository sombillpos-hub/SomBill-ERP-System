import * as React from 'react'
import { motion } from 'framer-motion'
import { BookOpen, Boxes, CalendarDays, ScanLine, Search, Wand2 } from 'lucide-react'
import { toast } from 'sonner'
import { useL } from '@onboarding/i18n'
import { allVariants, useSetup } from '@onboarding/store/setup'
import { cn, fmtNum, fmtUSD, seeded } from '@onboarding/lib/utils'
import { Input } from '@onboarding/components/ui/primitives'
import { Hint, Panel, Seg, StepFooter, StepHeader } from '@onboarding/components/setup/bits'

function Towers({ data }: { data: { code: string; units: number; value: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.units))
  return (
    <div className="flex h-48 items-end justify-around gap-3 px-2 pb-7 pt-6" style={{ perspective: 700 }}>
      {data.map((d, i) => {
        const layers = Math.max(1, Math.round((d.units / max) * 7))
        return (
          <div key={d.code} className="relative flex flex-col-reverse items-center" style={{ transform: 'rotateX(18deg) rotateY(-22deg)', transformStyle: 'preserve-3d' }}>
            {Array.from({ length: d.units ? layers : 0 }).map((_, k) => (
              <motion.div key={k} initial={{ y: -120, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.1 + k * 0.06, type: 'spring', stiffness: 200, damping: 14 }}
                className="-mt-px h-4 w-14 rounded-[4px] border border-[#8A5530]" style={{ background: k % 2 ? 'linear-gradient(180deg,#E8B07A,#B07440)' : 'linear-gradient(180deg,#F2C08C,#C2834B)', boxShadow: '6px -4px 0 #8A5530, inset 0 1px 0 rgba(255,255,255,.4)' }} />
            ))}
            <div className="mono absolute -top-6 text-xs font-black">{fmtNum(d.units)}</div>
            <div className="absolute -bottom-6 text-[10px] font-bold text-muted">{d.code}</div>
          </div>
        )
      })}
    </div>
  )
}

export default function StockPage() {
  const L = useL()
  const products = useSetup((s) => s.catalog.products)
  const pattern = useSetup((s) => s.catalog.skuPattern)
  const branches = useSetup((s) => s.branches)
  const stock = useSetup((s) => s.stock)
  const patch = useSetup((s) => s.patch)
  const variants = React.useMemo(() => allVariants(products, pattern), [products, pattern])
  const [q, setQ] = React.useState('')
  const [scan, setScan] = React.useState(false)
  const [flash, setFlash] = React.useState<string | null>(null)
  const shown = variants.filter((v) => (v.name + v.sku + v.size + v.color).toLowerCase().includes(q.toLowerCase()))

  const qty = (sku: string, b: string) => stock.qty[sku]?.[b] ?? 0
  const setQty = (sku: string, b: string, n: number) => patch('stock', { qty: { ...stock.qty, [sku]: { ...(stock.qty[sku] ?? {}), [b]: Math.max(0, n) } } })

  const autofill = () => {
    const r = seeded(42)
    const next: Record<string, Record<string, number>> = {}
    variants.forEach((v) => { next[v.sku] = Object.fromEntries(branches.map((b) => [b.id, Math.round(r() * (b.kind === 'warehouse' ? 40 : 12))])) })
    patch('stock', { qty: next })
    toast.success(L('Tirooyin tusaale ah ayaa la geliyay', 'Sample quantities filled'))
  }
  React.useEffect(() => {
    if (!scan || !variants.length) return
    const r = seeded(Date.now() % 1000)
    const t = setInterval(() => {
      const v = variants[Math.floor(r() * variants.length)]!
      const b = branches[0]!.id
      const cur = useSetup.getState().stock.qty
      useSetup.getState().patch('stock', { qty: { ...cur, [v.sku]: { ...(cur[v.sku] ?? {}), [b]: (cur[v.sku]?.[b] ?? 0) + 1 } } })
      setFlash(v.sku)
    }, 650)
    return () => clearInterval(t)
  }, [scan, variants, branches])

  const totals = branches.map((b) => {
    const units = variants.reduce((a, v) => a + qty(v.sku, b.id), 0)
    const value = variants.reduce((a, v) => a + qty(v.sku, b.id) * v.cost, 0)
    return { code: b.code, units, value }
  })
  const totalUnits = totals.reduce((a, t) => a + t.units, 0)
  const totalValue = totals.reduce((a, t) => a + t.value, 0)

  return (
    <>
      <StepHeader step="stock" />
      {variants.length === 0 ? (
        <Panel><div className="py-10 text-center text-sm text-muted">{L('Marka hore alaab ku dar tallaabada Catalog-ga.', 'Add products in the Catalog step first.')}</div></Panel>
      ) : (
        <>
          <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
            <Panel title={L('Stock-ga laan kasta', 'Stock per location')} sub={`${variants.length} SKU × ${branches.length} ${L('goobood', 'locations')}`} icon={<Boxes />} tone="c-info"
              action={<div className="flex gap-2">
                <button onClick={() => setScan(!scan)} className={cn('inline-flex h-9 cursor-pointer items-center gap-2 rounded-xl border px-3 text-xs font-bold', scan ? 'border-success/40 bg-success/12 text-success' : 'border-line text-fg-2')}><ScanLine className="size-4" />{scan ? L('Iskaan socda…', 'Scanning…') : L('Iskaan', 'Scan')}</button>
                <button onClick={autofill} className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-xl border border-dashed border-accent/50 px-3 text-xs font-bold text-accent"><Wand2 className="size-4" />{L('Tusaale', 'Sample')}</button>
              </div>}>
              <Input icon={<Search />} placeholder={L('Raadi SKU, magac, cabbir…', 'Search SKU, name, size…')} value={q} onChange={(e) => setQ(e.target.value)} />
              <div className="mt-3 max-h-[440px] overflow-auto rounded-2xl border border-line">
                <table className="w-full min-w-[560px] text-xs">
                  <thead className="sticky top-0 z-10 bg-surface-2 text-[10px] uppercase tracking-wider text-muted">
                    <tr><th className="p-2.5 text-left">SKU</th><th className="p-2.5 text-left">{L('Cabbir / Midab', 'Size / Colour')}</th>{branches.map((b) => <th key={b.id} className="p-2.5 text-center">{b.code}</th>)}<th className="p-2.5 text-right">{L('Wadar', 'Total')}</th></tr>
                  </thead>
                  <tbody>
                    {shown.slice(0, 120).map((v) => {
                      const tot = branches.reduce((a, b) => a + qty(v.sku, b.id), 0)
                      return (
                        <tr key={v.sku} className={cn('border-t border-line transition-colors', flash === v.sku && 'bg-success/15')}>
                          <td className="p-2"><div className="mono font-bold text-accent">{v.sku}</div><div className="truncate text-[10px] text-muted">{v.name}</div></td>
                          <td className="p-2 font-semibold">{v.size || '—'} · {v.color || '—'}</td>
                          {branches.map((b) => (
                            <td key={b.id} className="p-1.5 text-center">
                              <input type="number" min={0} value={qty(v.sku, b.id) || ''} placeholder="0" onChange={(e) => setQty(v.sku, b.id, Number(e.target.value))} className="mono h-8 w-16 rounded-lg border border-line bg-surface-3 text-center font-bold outline-none focus:border-accent/60" />
                            </td>
                          ))}
                          <td className="mono p-2 text-right font-black">{tot}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </Panel>
            <div className="space-y-5">
              <Panel title={L('Muuqaalka stock-ga', 'Stock at a glance')} icon={<Boxes />}>
                <Towers data={totals} />
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <div className="slab-flat p-3"><div className="text-[10px] font-bold uppercase text-muted">{L('Xabbo', 'Units')}</div><div className="mono text-xl font-black">{fmtNum(totalUnits)}</div></div>
                  <div className="slab-flat p-3"><div className="text-[10px] font-bold uppercase text-muted">{L('Qiimaha (cost)', 'Value (cost)')}</div><div className="mono text-xl font-black">{fmtUSD(totalValue)}</div></div>
                </div>
              </Panel>
              <Panel title={L('Habka & taariikhda', 'Method & date')} icon={<CalendarDays />} tone="c-violet">
                <input type="date" value={stock.date} onChange={(e) => patch('stock', { date: e.target.value })} className="mono h-10 w-full rounded-xl border border-line bg-surface-3 px-3 text-sm outline-none" />
                <div className="mt-3"><Seg value={stock.method} onChange={(v) => patch('stock', { method: v })} items={[{ v: 'avg', l: L('Celcelis (Avg)', 'Weighted avg') }, { v: 'fifo', l: 'FIFO' }]} /></div>
              </Panel>
            </div>
          </div>
          <Panel className="mt-5" title={L('Journal-ka furitaanka', 'Opening journal entry')} sub={L('Si toos ah ayaa loo dhajinayaa marka aad bilowdo', 'Posted automatically when you go live')} icon={<BookOpen />} tone="c-success">
            <div className="mono overflow-hidden rounded-2xl border border-line text-xs">
              <div className="grid grid-cols-[1fr_120px_120px] bg-surface-3 px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-muted"><span>{L('Akoon', 'Account')}</span><span className="text-right">Debit</span><span className="text-right">Credit</span></div>
              <div className="grid grid-cols-[1fr_120px_120px] border-t border-line px-4 py-2.5"><span>1200 Inventory</span><span className="text-right font-bold text-success">{fmtUSD(totalValue, 2)}</span><span /></div>
              <div className="grid grid-cols-[1fr_120px_120px] border-t border-line px-4 py-2.5"><span className="pl-6">3900 Opening Balance Equity</span><span /><span className="text-right font-bold text-info">{fmtUSD(totalValue, 2)}</span></div>
              <div className="flex items-center justify-between border-t border-line bg-success/[.07] px-4 py-2 text-[11px] font-bold text-success"><span>✓ {L('Wuu isku dheeli tiran yahay', 'Balanced')}</span><span>JE-0001 · {stock.date}</span></div>
            </div>
          </Panel>
          <div className="mt-4"><Hint tone="info">{L('Haddii aadan hadda tirin karin, ka bood — Inventory Manager-ka ayaa samayn kara Stock Count oo iskaan ah goor dambe.', 'Can\'t count now? Skip — your Inventory Manager can run a scanned Stock Count later.')}</Hint></div>
        </>
      )}
      <StepFooter step="stock" validate={() => (variants.length && totalUnits === 0 ? L('Geli tirada ama ka bood tallaabadan', 'Enter quantities or skip this step') : null)} summary={<>{fmtNum(totalUnits)} {L('xabbo', 'units')} · {fmtUSD(totalValue)}</>} />
    </>
  )
}
