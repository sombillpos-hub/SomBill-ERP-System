import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { toast } from 'sonner'
import { ArrowLeftRight, Plus, Truck, Check, X, PackageCheck, Clock, MapPin, Trash2, Send } from 'lucide-react'
import { Card, CardHeader, KpiCard, PageHeader } from '@inventory/components/three'
import { BranchCity } from '@inventory/components/three/extra'
import { Badge, Button, Field, Input, Select, StatusBadge } from '@inventory/components/ui/primitives'
import { SideSheet } from '@inventory/components/ui/overlays'
import { useL, useT } from '@inventory/i18n'
import { branches, branchName, type Transfer } from '@inventory/data/mock'
import { useInv } from '@inventory/store/inv'
import { ME } from '@inventory/data/inv'
import { Conveyor } from '@inventory/components/three/inv'
import { Barcode } from '@inventory/components/three/extra'
import { cn, fmtUSD } from '@inventory/lib/utils'
import { useLiveTransfers, useTransferAction } from '@/hooks/useLiveErp'

const COLS: { id: Transfer['status']; so: string; en: string; cls: string }[] = [
  { id: 'requested', so: 'La codsaday', en: 'Requested', cls: 'c-warning' },
  { id: 'approved', so: 'La ansixiyay', en: 'Approved', cls: 'c-info' },
  { id: 'in_transit', so: 'Jidka ku jira', en: 'In transit', cls: 'c-violet' },
  { id: 'received', so: 'La helay', en: 'Received', cls: 'c-success' },
]
const NEXT: Partial<Record<Transfer['status'], Transfer['status']>> = { requested: 'approved', approved: 'in_transit', in_transit: 'received' }

export default function TransfersPage() {
  const L = useL()
  const t = useT()
  const [sp, setSp] = useSearchParams()
  const data = useInv((s) => s.transfers)
  const products = useInv((s) => s.products)
  const addTransfer = useInv((s) => s.addTransfer)
  const setStatus = useInv((s) => s.setTransferStatus)
  const { data: liveTransfers } = useLiveTransfers()
  const transferActionMut = useTransferAction()
  const [open, setOpen] = useState<Transfer | null>(null)
  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState({ from: 'wh', to: 'hargeisa', lines: [{ product: products[0]!.name, variant: `${products[0]!.variants[0]!.color} / ${products[0]!.variants[0]!.size}`, qty: 12 }] })
  useEffect(() => {
    let ch = false
    if (sp.get('new') === '1') { setCreating(true); sp.delete('new'); ch = true }
    const id = sp.get('id'); if (id) { const tr = data.find((x) => x.id === id); if (tr) setOpen(tr); sp.delete('id'); ch = true }
    if (ch) setSp(sp, { replace: true })
  }, [sp, setSp, data])

  const advance = (tr: Transfer) => {
    const n = NEXT[tr.status]; if (!n) return
    setStatus(tr.id, n)
    const matched = liveTransfers?.items?.find((x) => String(x.id) === tr.id || String(x.number) === tr.id)
    if (matched?.id) {
      const action = n === 'approved' ? 'approve' : n === 'in_transit' ? 'dispatch' : 'receive'
      transferActionMut.mutate({ id: String(matched.id), action })
    }
    toast.success(`${tr.id} → ${n.replace('_', ' ')}`, { description: n === 'received' ? L(`Stock-ga ${branchName(tr.to)} waa la kordhiyay`, `${branchName(tr.to)} stock increased automatically`) : n === 'in_transit' ? L(`Stock-ga ${branchName(tr.from)} waa laga jaray`, `Stock deducted from ${branchName(tr.from)}`) : undefined })
  }
  const live = data.filter((d) => d.status === 'in_transit')

  return (
    <div className="space-y-6">
      <PageHeader crumbs={[L('Bakhaarka', 'Inventory'), t('g.catalog'), t('nav.transfers')]} title={t('nav.transfers')} icon={<ArrowLeftRight />}
        subtitle={L('Dirista & helidda alaabta laamaha dhexdooda — codsi, ansixin, pick list, gaadiid iyo helitaan (stock-ga si toos ah ayuu u dhaqaaqaa).', 'Send & receive stock between branches — request, approve, pick list, ship and receive (stock moves automatically).')}
        actions={<Button variant="primary" onClick={() => setCreating(true)}><Plus />{L('U-wareejin cusub', 'New transfer')}</Button>} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard index={0} label={L('Sugaya ansixin', 'Awaiting approval')} value={data.filter((d) => d.status === 'requested').length} tone="c-warning" icon={<Clock />} />
        <KpiCard index={1} label={L('Jidka ku jira', 'In transit')} value={live.length} tone="c-violet" icon={<Truck />} />
        <KpiCard index={2} label={L('La helay bishan', 'Received this month')} value={data.filter((d) => d.status === 'received').length} tone="c-success" icon={<PackageCheck />} />
        <KpiCard index={3} label={L('Qiimaha la wareejiyay', 'Value moved')} value={data.reduce((a, d) => a + d.value, 0)} format={(n) => fmtUSD(n)} icon={<ArrowLeftRight />} />
      </div>

      <Card>
        <CardHeader icon={<MapPin />} title={L('Khariidadda gaadiidka tooska ah', 'Live route map')} subtitle={L(`${live.length} gaadiid ayaa jidka ku jira`, `${live.length} shipments on the road`)} />
        <div className="relative">
          <BranchCity items={branches.map((b) => ({ id: b.id, name: b.name, value: b.revenue || 20000, x: b.x, y: b.y, hue: b.hue, warehouse: b.isWarehouse }))} height={280} />
          {live.map((tr, i) => (
            <motion.div key={tr.id} className="absolute z-10" initial={{ left: '58%', top: '72%' }} animate={{ left: ['58%', i % 2 ? '72%' : '40%'], top: ['72%', i % 2 ? '40%' : '24%'] }} transition={{ duration: 6 + i * 2, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}>
              <div className="flex items-center gap-1.5 rounded-xl bg-brand-gradient px-2 py-1 text-[10px] font-bold text-white shadow-[0_8px_20px_-4px_rgba(188,0,7,.8)]"><Truck className="size-3.5" />{tr.id}</div>
            </motion.div>
          ))}
        </div>
      </Card>

      <Card>
        <CardHeader icon={<Truck />} title={L('Suunka gudbinta · dirista maanta', 'Dispatch conveyor · today')} subtitle={L('Kartoonnada ka baxaya bakhaarka dhexe', 'Cartons leaving the central warehouse')} />
        <Conveyor items={data.filter((d) => d.status === 'in_transit' || d.status === 'approved').map((d) => ({ id: d.id, label: `${d.id} → ${branchName(d.to).split(' ')[0]}` }))} from={L('Bakhaarka dhexe', 'Central Warehouse')} to={L('Laamaha', 'Branch shops')} />
      </Card>

      <div className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-4">
        {COLS.map((c) => {
          const items = data.filter((d) => d.status === c.id)
          return (
            <div key={c.id} className="slab-flat flex flex-col !rounded-[22px] p-3">
              <div className="mb-3 flex items-center gap-2 px-1"><div className={cn('cube size-8 [&_svg]:size-4', c.cls)}><Truck /></div><span className="font-display font-semibold">{L(c.so, c.en)}</span><span className="mono ml-auto rounded-md bg-surface-2 px-2 text-xs">{items.length}</span></div>
              <div className="space-y-3">
                <AnimatePresence>
                  {items.map((tr) => (
                    <motion.div key={tr.id} layout initial={{ opacity: 0, rotateX: -40, y: -10 }} animate={{ opacity: 1, rotateX: 0, y: 0 }} exit={{ opacity: 0, x: 80, rotateY: 30 }} style={{ transformPerspective: 700 }}
                      className="slab cursor-pointer !rounded-2xl p-3.5 transition hover:-translate-y-1" onClick={() => setOpen(tr)}>
                      <div className="flex items-center justify-between"><span className="mono text-xs font-bold text-accent">{tr.id}</span><span className="mono text-[10px] text-muted">{tr.date}</span></div>
                      <div className="mt-2 flex items-center gap-2 text-sm font-semibold"><span className="truncate">{branchName(tr.from)}</span><ArrowLeftRight className="size-3.5 shrink-0 text-accent" /><span className="truncate">{branchName(tr.to)}</span></div>
                      <div className="mt-2 flex items-center justify-between text-xs text-muted"><span>{tr.items} {L('xabbo', 'items')} · {tr.lines.length} SKU</span><span className="mono font-bold text-fg">{fmtUSD(tr.value)}</span></div>
                      {tr.status === 'in_transit' && <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-3"><motion.div className="h-full w-1/3 rounded-full bg-brand-gradient" animate={{ x: ['-100%', '300%'] }} transition={{ duration: 2, repeat: Infinity }} /></div>}
                      {NEXT[tr.status] && (
                        <div className="mt-3 flex gap-2" onClick={(e) => e.stopPropagation()}>
                          {tr.status === 'requested' && <Button size="sm" variant="danger" className="flex-1" onClick={() => { setStatus(tr.id, 'rejected'); toast.error(`${tr.id} ${L('waa la diiday', 'rejected')}`) }}><X /></Button>}
                          <Button size="sm" variant="primary" className="flex-[3]" onClick={() => advance(tr)}><Check />{tr.status === 'requested' ? L('Ansixi', 'Approve') : tr.status === 'approved' ? L('Dir', 'Dispatch') : L('Hel', 'Receive')}</Button>
                        </div>
                      )}
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          )
        })}
      </div>

      <SideSheet open={!!open} onOpenChange={(v) => !v && setOpen(null)} title={open?.id ?? ''} subtitle={open ? `${branchName(open.from)} → ${branchName(open.to)}` : ''}>
        {open && (
          <div className="space-y-4">
            <div className="flex items-center gap-2"><StatusBadge status={open.status} /><Badge>{open.by}</Badge>{open.eta !== '—' && <Badge tone="violet"><Clock className="size-3" />ETA {open.eta}</Badge>}</div>
            <div className="rounded-2xl bg-white p-4 text-black shadow-xl">
              <div className="flex items-center justify-between border-b border-dashed border-black/30 pb-2"><div><div className="text-[10px] font-black tracking-widest">PICK LIST · {open.id}</div><div className="text-xs">{branchName(open.from)} → {branchName(open.to)}</div></div><div className="w-28"><Barcode value={open.id} height={30} /></div></div>
              <table className="mt-2 w-full text-xs"><thead><tr className="text-left text-[10px] uppercase text-black/60"><th>✓</th><th>Item</th><th>Variant</th><th className="text-right">Qty</th></tr></thead>
                <tbody>{open.lines.map((l, i) => <tr key={i} className="border-t border-black/10"><td className="py-1.5"><span className="inline-block size-3.5 rounded border border-black/50" /></td><td className="font-semibold">{l.product}</td><td>{l.variant}</td><td className="mono text-right font-bold">{l.qty}</td></tr>)}</tbody>
              </table>
              <div className="mt-2 flex justify-between border-t border-dashed border-black/30 pt-2 text-[10px]"><span>Picked by: ________</span><span>Driver: ________</span><span className="font-bold">Σ {open.items}</span></div>
            </div>
            <Button className="w-full" onClick={() => { window.print() }}><Send />{L('Daabac pick list-ka', 'Print pick list')}</Button>
            <div className="relative space-y-4 border-l-2 border-dashed border-line-strong pl-5">
              {COLS.map((c, i) => { const reached = COLS.findIndex((x) => x.id === open.status) >= i; return <div key={c.id} className="relative"><span className={cn('absolute -left-[27px] top-0.5 size-3 rounded-full ring-4 ring-bg', reached ? 'bg-accent shadow-[0_0_10px_#FC8321]' : 'bg-surface-3')} /><div className={cn('text-sm font-semibold', !reached && 'text-muted')}>{L(c.so, c.en)}</div></div> })}
            </div>
          </div>
        )}
      </SideSheet>

      <SideSheet open={creating} onOpenChange={setCreating} title={L('U-wareejin cusub', 'New stock transfer')} subtitle={L('Waxaa loo diri doonaa maamulaha bakhaarka si uu u ansixiyo', 'Sent to the inventory manager for approval')}
        footer={<><Button onClick={() => setCreating(false)}>{t('c.cancel')}</Button><Button variant="primary" onClick={() => {
          const tr: Transfer = { id: `TR-26${100 + data.length}`, from: form.from, to: form.to, date: '2026-12-18', items: form.lines.reduce((a, l) => a + l.qty, 0), value: form.lines.reduce((a, l) => a + l.qty * (products.find((p) => p.name === l.product)?.cost ?? 20), 0), status: 'requested', by: ME.name, lines: form.lines, eta: '—' }
          addTransfer(tr); setCreating(false); toast.success(L(`${tr.id} waa la sameeyay`, `${tr.id} created`))
        }}><Send />{L('Dir codsiga', 'Submit request')}</Button></>}>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Field label={L('Ka', 'From')}><Select value={form.from} onChange={(e) => setForm({ ...form, from: e.target.value })}>{branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</Select></Field>
            <Field label={L('U', 'To')}><Select value={form.to} onChange={(e) => setForm({ ...form, to: e.target.value })}>{branches.filter((b) => b.id !== form.from).map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</Select></Field>
          </div>
          {form.lines.map((l, i) => {
            const p = products.find((x) => x.name === l.product)!
            return (
              <div key={i} className="slab-flat grid grid-cols-[1fr_1fr_80px_auto] items-end gap-2 p-3">
                <Field label={L('Alaab', 'Product')}><Select value={l.product} onChange={(e) => { const np = products.find((x) => x.name === e.target.value)!; const lines = [...form.lines]; lines[i] = { ...l, product: np.name, variant: `${np.variants[0]!.color} / ${np.variants[0]!.size}` }; setForm({ ...form, lines }) }}>{products.map((x) => <option key={x.id}>{x.name}</option>)}</Select></Field>
                <Field label={L('Nooc', 'Variant')}><Select value={l.variant} onChange={(e) => { const lines = [...form.lines]; lines[i] = { ...l, variant: e.target.value }; setForm({ ...form, lines }) }}>{p.variants.map((v) => <option key={v.sku}>{v.color} / {v.size}</option>)}</Select></Field>
                <Field label="Qty"><Input type="number" value={l.qty} onChange={(e) => { const lines = [...form.lines]; lines[i] = { ...l, qty: Number(e.target.value) }; setForm({ ...form, lines }) }} /></Field>
                <Button size="icon" variant="ghost" onClick={() => setForm({ ...form, lines: form.lines.filter((_, k) => k !== i) })}><Trash2 /></Button>
              </div>
            )
          })}
          <Button className="w-full" onClick={() => setForm({ ...form, lines: [...form.lines, { product: products[1]!.name, variant: `${products[1]!.variants[0]!.color} / ${products[1]!.variants[0]!.size}`, qty: 6 }] })}><Plus />{L('Ku dar saf', 'Add line')}</Button>
        </div>
      </SideSheet>
    </div>
  )
}
