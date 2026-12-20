import * as React from 'react'
import { motion } from 'framer-motion'
import { Search, Truck, ShoppingCart, PackageX, TrendingDown, Snowflake, Boxes } from 'lucide-react'
import { toast } from 'sonner'
import { useL } from '@mobile/i18n'
import { stockItems, stockByBranch, type StockItem } from '@mobile/data/mobile'
import { Chips, Section, Sheet, money } from '@mobile/components/mobile/bits'
import { CubeCity } from '@mobile/components/mobile/viz'
import { cn } from '@mobile/lib/utils'

const LOCS = [['hq', 'HQ'], ['bakaara', 'BAK'], ['hargeisa', 'HGA'], ['garowe', 'GRW'], ['wh', 'WH']] as const
const units = (p: StockItem, loc?: string) => p.sizes.reduce((a, s) => a + (loc ? s.q[loc as 'hq'] : Object.values(s.q).reduce((x, y) => x + y, 0)), 0)
const shopUnits = (p: StockItem) => p.sizes.reduce((a, s) => a + s.q.hq + s.q.bakaara + s.q.hargeisa + s.q.garowe, 0)
const outSizes = (p: StockItem) => p.sizes.filter((s) => s.q.hq + s.q.bakaara + s.q.hargeisa + s.q.garowe === 0)

export default function StockPage() {
  const L = useL()
  const [f, setF] = React.useState<'low' | 'out' | 'dead' | 'all'>('low')
  const [q, setQ] = React.useState('')
  const [sel, setSel] = React.useState<StockItem | null>(null)
  const low = stockItems.filter((p) => p.daysCover <= 9)
  const out = stockItems.filter((p) => outSizes(p).length > 0)
  const dead = stockItems.filter((p) => p.lastSold >= 30)
  const list = (f === 'low' ? low : f === 'out' ? out : f === 'dead' ? dead : stockItems).filter((p) => p.name.toLowerCase().includes(q.toLowerCase()))
  const totalV = stockByBranch.reduce((a, b) => a + b.v, 0)
  return (
    <div>
      <div className="mb-3 px-1">
        <h1 className="font-display text-[26px] font-black leading-tight tracking-tight">{L('Kaydka alaabta', 'Stock')}</h1>
        <p className="text-sm text-muted">{L('Qiimaha kaydka', 'Stock value')} <span className="mono font-bold text-fg-2">{money(totalV)}</span> · 5 {L('goobood', 'locations')}</p>
      </div>
      <div className="slab overflow-hidden !rounded-[26px] px-3 pb-2 pt-4">
        <CubeCity data={stockByBranch.map((b) => ({ label: L(b.name, b.nameEn).split(' ')[0]!, v: b.v, color: b.color }))} />
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2.5">
        {[{ i: TrendingDown, l: L('Yaraaday', 'Low'), n: low.length, t: 'c-warning' }, { i: PackageX, l: L('Dhammaaday', 'Out'), n: out.length, t: 'c-danger' }, { i: Snowflake, l: L('Fadhiya 30+', 'Dead 30d+'), n: dead.length, t: 'c-info' }].map((x) => (
          <div key={x.l} className="slab !rounded-[20px] p-3 text-center"><span className={cn('cube mx-auto size-9 !rounded-xl [&_svg]:size-4', x.t)}><x.i /></span><div className="mt-2 mono text-xl font-black">{x.n}</div><div className="text-[11px] font-semibold text-muted">{x.l}</div></div>
        ))}
      </div>

      <Section title={L('Alaabta', 'Items')}>
        <div className="relative mb-3"><Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder={L('Raadi alaab…', 'Search items…')} className="h-11 w-full rounded-2xl border border-line bg-surface-3 pl-10 pr-3 text-sm outline-none focus:border-accent/60" /></div>
        <Chips value={f} onChange={setF} items={[{ v: 'low', label: L('Yaraaday', 'Low'), n: low.length }, { v: 'out', label: L('Cabbir dhammaaday', 'Size out'), n: out.length }, { v: 'dead', label: L('Fadhiya', 'Dead'), n: dead.length }, { v: 'all', label: L('Dhammaan', 'All'), n: stockItems.length }]} />
        <div className="mt-3 space-y-2.5">
          {list.map((p, i) => (
            <motion.button key={p.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }} onClick={() => setSel(p)} className="slab w-full !rounded-[20px] p-3.5 text-left cursor-pointer">
              <div className="flex items-center gap-3">
                <span className="grid size-12 place-items-center rounded-2xl bg-surface-3 text-2xl shadow-[inset_0_-3px_0_rgba(0,0,0,.2)]">{p.emoji}</span>
                <span className="min-w-0 flex-1"><span className="block truncate text-sm font-bold">{p.name}</span><span className="block text-[11px] text-muted">{p.brand} · ${p.price} · {shopUnits(p)} {L('dukaamada', 'in shops')}</span></span>
                <span className={cn('rounded-full px-2 py-0.5 mono text-[10px] font-black', p.daysCover <= 3 ? 'bg-danger/15 text-danger' : p.daysCover <= 9 ? 'bg-warning/15 text-warning' : p.lastSold >= 30 ? 'bg-info/15 text-info' : 'bg-success/15 text-success')}>{p.lastSold >= 30 ? `${p.lastSold}d 💤` : `${p.daysCover}d`}</span>
              </div>
              <div className="mt-2.5 flex gap-1">
                {p.sizes.map((s) => { const n = s.q.hq + s.q.bakaara + s.q.hargeisa + s.q.garowe; return <span key={s.s} className={cn('flex-1 rounded-lg py-1 text-center mono text-[10px] font-bold', n === 0 ? 'bg-danger/15 text-danger line-through' : n < 4 ? 'bg-warning/15 text-warning' : 'bg-surface-3 text-fg-2')}>{s.s}<span className="block text-[9px] opacity-70">{n}</span></span> })}
              </div>
            </motion.button>
          ))}
        </div>
      </Section>

      <Sheet open={!!sel} onClose={() => setSel(null)} title={sel?.name} subtitle={sel ? `${sel.brand} · $${sel.price} · ${units(sel)} ${L('wadar', 'total')}` : ''} icon={<Boxes />}
        footer={<><button onClick={() => { toast.success(L('Wareejin ayaa la abuuray', 'Transfer created'), { description: L('Bakhaarka → Hodan HQ · Yusuf ayaa la ogeysiiyay', 'Warehouse → Hodan HQ · Yusuf notified') }); setSel(null) }} className="flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl border border-line bg-surface-3 text-sm font-bold cursor-pointer"><Truck className="size-4" />{L('Wareeji', 'Transfer')}</button><button onClick={() => { toast.success(L('PO qabyo ah ayaa la sameeyay', 'Draft PO created'), { description: 'PO-7782 · Guangzhou Footwear' }); setSel(null) }} className="btn-3d flex h-12 flex-[1.3] items-center justify-center gap-2 rounded-2xl text-sm font-bold cursor-pointer"><ShoppingCart className="size-4" />{L('Dalbo', 'Reorder')}</button></>}>
        {sel && (
          <div>
            <div className="mb-3 text-center text-6xl">{sel.emoji}</div>
            <div className="slab-flat overflow-hidden">
              <table className="w-full text-xs">
                <thead><tr className="bg-surface-2 text-[10px] text-muted"><th className="p-2 text-left">{L('Cabbir', 'Size')}</th>{LOCS.map(([, n]) => <th key={n} className="p-2 text-center">{n}</th>)}</tr></thead>
                <tbody>
                  {sel.sizes.map((s) => (
                    <tr key={s.s} className="border-t border-line"><td className="p-2 font-bold mono">{s.s}</td>{LOCS.map(([id]) => { const n = s.q[id]; return <td key={id} className="p-1.5 text-center"><span className={cn('inline-grid min-w-7 place-items-center rounded-md px-1 py-0.5 mono font-bold', n === 0 ? 'bg-danger/20 text-danger' : n < 3 ? 'bg-warning/20 text-warning' : id === 'wh' ? 'bg-info/15 text-info' : 'bg-surface-2')}>{n}</span></td> })}</tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2.5 text-xs">
              <div className="slab-flat p-3"><div className="text-muted">{L('Wuxuu ku filan yahay', 'Days of cover')}</div><div className="mono text-lg font-black">{sel.daysCover} {L('maalmood', 'days')}</div></div>
              <div className="slab-flat p-3"><div className="text-muted">{L('Qiimaha kaydka', 'Stock value')}</div><div className="mono text-lg font-black">{money(sel.value)}</div></div>
            </div>
          </div>
        )}
      </Sheet>
    </div>
  )
}
