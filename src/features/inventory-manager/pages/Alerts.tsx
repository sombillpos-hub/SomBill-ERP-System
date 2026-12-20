import { Fragment, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { toast } from 'sonner'
import { Siren, PackageX, Ruler, Hourglass, ShoppingCart, ArrowLeftRight, Percent, BellOff, Sparkles, Zap, TrendingDown, CheckCheck } from 'lucide-react'
import { Card, CardHeader, KpiCard, PageHeader } from '@inventory/components/three'
import { SizeRun3D, AgeShelf } from '@inventory/components/three/inv'
import { Badge, Button, Meter, PillTabs } from '@inventory/components/ui/primitives'
import { ExportMenu } from '@inventory/components/inv/bits'
import { useInv } from '@inventory/store/inv'
import { useL, useT } from '@inventory/i18n'
import { branches, brokenSizeRun, isDead, isLow, shopStock, totalStock, type Product } from '@inventory/data/mock'
import { AGE_BUCKETS, ageBucket, daysCover, ME, TODAY } from '@inventory/data/inv'
import { cn, fmtUSD } from '@inventory/lib/utils'

type Tab = 'low' | 'sizes' | 'dead'
const SHOPS = ['hq', 'bakaara', 'hargeisa', 'garowe']

export default function AlertsPage() {
  const L = useL()
  const t = useT()
  const nav = useNavigate()
  const [sp] = useSearchParams()
  const { products, snoozed, snooze, addPO, addTransfer, updateProduct, purchases, transfers } = useInv()
  const [tab, setTab] = useState<Tab>((sp.get('tab') as Tab) ?? 'low')
  const [picked, setPicked] = useState<string[]>([])

  const low = useMemo(() => products.filter((p) => isLow(p) && !snoozed.includes(p.id)).sort((a, b) => daysCover(a) - daysCover(b)), [products, snoozed])
  const broken = useMemo(() => products.filter((p) => brokenSizeRun(p) && !snoozed.includes(p.id)), [products, snoozed])
  const dead = useMemo(() => products.filter((p) => isDead(p) && !snoozed.includes(p.id)).sort((a, b) => b.lastSoldDays - a.lastSoldDays), [products, snoozed])
  const suggested = (p: Product) => Math.max(p.cartonQty, Math.ceil((p.sold30 * 1.5 - shopStock(p)) / p.cartonQty) * p.cartonQty)
  const reorderValue = low.reduce((a, p) => a + suggested(p) * p.cost, 0)
  const deadValue = dead.reduce((a, p) => a + totalStock(p) * p.cost, 0)
  const ages = AGE_BUCKETS.map((b) => { const ps = products.filter((p) => ageBucket(p.lastSoldDays) === b.key); return { label: L(b.so, b.en), value: ps.reduce((a, p) => a + totalStock(p) * p.cost, 0), color: b.color, count: ps.length } })

  const makePO = (list: Product[]) => {
    const id = `PO-26${200 + purchases.length}`
    const lines = list.map((p) => ({ product: p.name, qty: suggested(p), cost: p.cost, received: 0 }))
    const subtotal = Math.round(lines.reduce((a, l) => a + l.qty * l.cost, 0))
    addPO({ id, supplier: 'Dubai Sports Hub LLC', date: TODAY, expected: '2027-01-02', branch: 'wh', items: lines.reduce((a, l) => a + l.qty, 0), subtotal, shipping: Math.round(subtotal * 0.06), transport: 120, customs: Math.round(subtotal * 0.08), paid: 0, status: 'draft', lines })
    toast.success(L(`${id} qabyo ah ayaa la sameeyay · ${list.length} alaab`, `Draft ${id} created · ${list.length} items`), { description: fmtUSD(subtotal), action: { label: L('Fur', 'Open'), onClick: () => nav(`/inventory/purchases?id=${id}`) } })
    setPicked([])
  }
  const rebalance = (p: Product) => {
    const v = p.variants.find((x) => SHOPS.some((b) => x.stock[b] === 0) && (x.stock.wh ?? 0) > 0) ?? p.variants[0]!
    const to = SHOPS.find((b) => v.stock[b] === 0) ?? 'garowe'
    const id = `TR-26${120 + transfers.length}`
    addTransfer({ id, from: 'wh', to, date: TODAY, items: 6, value: Math.round(6 * p.cost), status: 'approved', by: ME.name, lines: [{ product: p.name, variant: `${v.color} / ${v.size}`, qty: 6 }], eta: '—' })
    toast.success(L(`${id} · size ${v.size} → ${branches.find((b) => b.id === to)?.name}`, `${id} · size ${v.size} → ${branches.find((b) => b.id === to)?.name}`), { description: L('U-wareejin la ansixiyay — diyaar u ah dirista', 'Approved transfer — ready to dispatch') })
  }

  return (
    <div className="space-y-6">
      <PageHeader crumbs={[L('Bakhaarka', 'Inventory'), t('g.supply'), t('nav.alerts')]} title={t('nav.alerts')} icon={<Siren />}
        subtitle={L('Liiska dib-u-dalbashada stock-ga yar, cabbirrada jaban iyo alaabta 30+ maalmood aan dhaqaaqin — hal guji ku xalli.', 'Low-stock reorder list, broken size-runs and items not moving for 30+ days — fix each in one click.')}
        actions={<ExportMenu filename="reorder-list" table={() => ({ title: 'Reorder list', subtitle: `Hodan Fashion · ${TODAY}`, columns: ['SKU', 'Product', 'Shop stock', 'Sold 30d', 'Days cover', 'Suggested qty', 'Est. cost'], rows: low.map((p) => [p.sku, p.name, shopStock(p), p.sold30, daysCover(p), suggested(p), Math.round(suggested(p) * p.cost)]), totals: ['', 'Total', '', '', '', low.reduce((a, p) => a + suggested(p), 0), Math.round(reorderValue)] })} />} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard index={0} label={L('Stock yar', 'Low stock')} value={low.length} icon={<PackageX />} tone="c-danger" foot={`${low.filter((p) => daysCover(p) < 7).length} ${L('ka yar 7 maalmood', 'under 7 days')}`} />
        <KpiCard index={1} label={L('Qiimaha dib-u-dalbashada', 'Suggested reorder value')} value={reorderValue} format={(n) => fmtUSD(n)} icon={<ShoppingCart />} />
        <KpiCard index={2} label={L('Cabbirro jaban', 'Broken size-runs')} value={broken.length} icon={<Ruler />} tone="c-warning" />
        <KpiCard index={3} label={L('Lacag ku xidhan alaab fadhida', 'Capital in dead stock')} value={deadValue} format={(n) => fmtUSD(n)} icon={<Hourglass />} tone="c-violet" foot={`${dead.length} SKU · 30+ ${L('maalmood', 'days')}`} />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <PillTabs id="al" value={tab} onChange={setTab} items={[
          { value: 'low', label: L('Dib u dalbo', 'Reorder list'), icon: <PackageX />, count: low.length },
          { value: 'sizes', label: L('Cabbirro jaban', 'Broken size-runs'), icon: <Ruler />, count: broken.length },
          { value: 'dead', label: L('Alaab fadhida 30d+', 'Dead stock 30d+'), icon: <Hourglass />, count: dead.length },
        ]} />
        {tab === 'low' && (
          <div className="ml-auto flex gap-2">
            <Button onClick={() => setPicked(picked.length === low.length ? [] : low.map((p) => p.id))}><CheckCheck />{picked.length === low.length ? L('Ka saar', 'Clear') : L('Dooro dhammaan', 'Select all')}</Button>
            <Button variant="primary" disabled={!picked.length} onClick={() => makePO(low.filter((p) => picked.includes(p.id)))}><Zap />{L('Samee PO', 'Create PO')} ({picked.length})</Button>
          </div>
        )}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
          {tab === 'low' && (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              <AnimatePresence>
                {low.map((p, i) => {
                  const dc = daysCover(p), st = shopStock(p), sel = picked.includes(p.id)
                  return (
                    <motion.div key={p.id} layout initial={{ opacity: 0, rotateX: -30 }} animate={{ opacity: 1, rotateX: 0 }} exit={{ opacity: 0, scale: 0.8, rotateY: 40 }} transition={{ delay: Math.min(i, 10) * 0.04 }} style={{ transformPerspective: 800 }}
                      className={cn('slab flex cursor-pointer flex-col gap-3 p-4 transition', sel && 'ring-2 ring-accent')} onClick={() => setPicked((x) => (x.includes(p.id) ? x.filter((y) => y !== p.id) : [...x, p.id]))}>
                      <div className="flex items-center gap-3">
                        <div className="relative grid size-12 place-items-center rounded-2xl bg-surface-3 text-2xl">{p.emoji}{dc < 7 && <span className="live-dot absolute -right-1 -top-1 size-3 rounded-full bg-danger" />}</div>
                        <div className="min-w-0 flex-1"><div className="truncate font-semibold">{p.name}</div><div className="mono text-[11px] text-muted">{p.sku}</div></div>
                        <Badge tone={dc < 7 ? 'danger' : 'warning'}>{dc}d</Badge>
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-center text-xs">
                        <div className="rounded-xl bg-surface-3 p-2"><div className="text-muted">{L('Dukaamada', 'Shops')}</div><div className="mono font-bold">{st}</div></div>
                        <div className="rounded-xl bg-surface-3 p-2"><div className="text-muted">{L('Iib 30d', 'Sold 30d')}</div><div className="mono font-bold">{p.sold30}</div></div>
                        <div className="rounded-xl bg-accent/10 p-2"><div className="text-muted">{L('Talo', 'Suggest')}</div><div className="mono font-bold text-accent">{suggested(p)}</div></div>
                      </div>
                      <Meter value={Math.min(dc, 30)} max={30} tone={dc < 7 ? 'danger' : 'warning'} height={6} />
                      <div className="mt-auto flex gap-2" onClick={(e) => e.stopPropagation()}>
                        <Button size="sm" variant="primary" className="flex-1" onClick={() => makePO([p])}><ShoppingCart />{L('Dib u dalbo', 'Reorder')} · {fmtUSD(suggested(p) * p.cost)}</Button>
                        <Button size="sm" onClick={() => rebalance(p)} title="Transfer from WH"><ArrowLeftRight /></Button>
                        <Button size="sm" variant="ghost" onClick={() => { snooze(p.id); toast(L('7 maalmood ayaa la aamusiiyay', 'Snoozed for 7 days')) }}><BellOff /></Button>
                      </div>
                    </motion.div>
                  )
                })}
              </AnimatePresence>
            </div>
          )}
          {tab === 'sizes' && (
            <div className="grid gap-5 lg:grid-cols-2">
              {broken.slice(0, 10).map((p) => {
                const sizes = p.sizes.map((s) => ({ size: s, qty: p.variants.filter((v) => v.size === s).reduce((a, v) => a + SHOPS.reduce((x, b) => x + (v.stock[b] ?? 0), 0), 0) }))
                const holes = p.variants.filter((v) => SHOPS.some((b) => v.stock[b] === 0))
                return (
                  <Card key={p.id}>
                    <CardHeader icon={<Ruler />} title={`${p.emoji} ${p.name}`} subtitle={`${p.sku} · ${holes.length} ${L('nooc ayaa ka maqan dukaan', 'variants missing at a shop')}`} action={<Button size="sm" variant="primary" onClick={() => rebalance(p)}><ArrowLeftRight />{L('Isku dheelitir', 'Rebalance')}</Button>} />
                    <SizeRun3D sizes={sizes} target={p.reorder / 2} height={170} />
                    <div className="mt-3 overflow-x-auto">
                      <div className="inline-grid gap-1 text-[10px]" style={{ gridTemplateColumns: `70px repeat(${p.sizes.length}, 34px)` }}>
                        <span />{p.sizes.map((s) => <span key={s} className="mono text-center text-muted">{s}</span>)}
                        {SHOPS.map((b) => (
                          <Fragment key={b}><span className="truncate font-semibold text-muted">{branches.find((x) => x.id === b)!.name.split(' ')[0]}</span>
                            {p.sizes.map((s) => { const q = p.variants.filter((v) => v.size === s).reduce((a, v) => a + (v.stock[b] ?? 0), 0); return <span key={b + s} className={cn('mono grid h-6 place-items-center rounded-md font-bold', q === 0 ? 'bg-danger/20 text-danger ring-1 ring-danger/40' : q < 3 ? 'bg-warning/15 text-warning' : 'bg-success/12 text-success')}>{q}</span> })}</Fragment>
                        ))}
                      </div>
                    </div>
                  </Card>
                )
              })}
            </div>
          )}
          {tab === 'dead' && (
            <div className="space-y-5">
              <Card>
                <CardHeader icon={<Hourglass />} title={L('Da’da stock-ga (shelf age)', 'Stock age (shelf age)')} subtitle={L('Qiimaha kharashka ee qayb kasta', 'Cost value per age band')} />
                <AgeShelf buckets={ages} />
              </Card>
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {dead.map((p, i) => {
                  const st = totalStock(p)
                  return (
                    <motion.div key={p.id} initial={{ opacity: 0, rotateX: -30 }} animate={{ opacity: 1, rotateX: 0 }} transition={{ delay: i * 0.05 }} style={{ transformPerspective: 800 }} className="slab relative flex flex-col gap-3 overflow-hidden p-4">
                      <div className="pointer-events-none absolute inset-0 opacity-30" style={{ background: 'radial-gradient(circle at 80% 0%, rgba(169,139,255,.4), transparent 60%)' }} />
                      <div className="relative flex items-center gap-3">
                        <div className="grid size-12 place-items-center rounded-2xl bg-surface-3 text-2xl grayscale-[.5]">{p.emoji}</div>
                        <div className="min-w-0 flex-1"><div className="truncate font-semibold">{p.name}</div><div className="mono text-[11px] text-muted">{p.sku}</div></div>
                        <Badge tone="violet">{p.lastSoldDays}d</Badge>
                      </div>
                      <div className="relative grid grid-cols-3 gap-2 text-center text-xs">
                        <div className="rounded-xl bg-surface-3 p-2"><div className="text-muted">Stock</div><div className="mono font-bold">{st}</div></div>
                        <div className="rounded-xl bg-surface-3 p-2"><div className="text-muted">{L('Xidhan', 'Tied up')}</div><div className="mono font-bold">{fmtUSD(st * p.cost)}</div></div>
                        <div className="rounded-xl bg-surface-3 p-2"><div className="text-muted">{L('Qiimo', 'Price')}</div><div className="mono font-bold">{fmtUSD(p.price)}</div></div>
                      </div>
                      <div className="relative flex items-center gap-2 rounded-xl bg-violet/10 p-2 text-[11px] text-violet"><Sparkles className="size-3.5" />{p.lastSoldDays > 60 ? L('Talo: qiimo-dhimis 25% + WhatsApp promo', 'Tip: 25% markdown + WhatsApp promo') : L('Talo: u wareeji laanta iib badan (Bakaara)', 'Tip: move to a faster branch (Bakaara)')}</div>
                      <div className="relative mt-auto grid grid-cols-3 gap-2">
                        <Button size="sm" onClick={() => { updateProduct(p.id, { price: Math.round(p.price * 0.85) }); toast.success(L(`Qiimo-dhimis 15% · ${fmtUSD(Math.round(p.price * 0.85))}`, `15% markdown · ${fmtUSD(Math.round(p.price * 0.85))}`), { description: L('Waxaa loo diray maamulaha si uu u ansixiyo', 'Sent to the manager for approval') }) }}><Percent />15%</Button>
                        <Button size="sm" onClick={() => rebalance(p)}><ArrowLeftRight /></Button>
                        <Button size="sm" variant="ghost" onClick={() => { snooze(p.id); toast(L('Waa la aamusiiyay', 'Snoozed')) }}><TrendingDown /></Button>
                      </div>
                    </motion.div>
                  )
                })}
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
