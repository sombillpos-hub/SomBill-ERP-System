import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import type { ColumnDef } from '@tanstack/react-table'
import { ShoppingCart, Plus, PackageCheck, Ship, Truck, Landmark, Calculator, Send, Trash2, FileDown, Anchor, ScanLine, ClipboardCheck, AlertTriangle } from 'lucide-react'
import { Card, CardHeader, KpiCard, PageHeader } from '@inventory/components/three'
import { Donut3D } from '@inventory/components/three/extra'
import { Badge, Button, Field, Input, Meter, PillTabs, Select, StatusBadge } from '@inventory/components/ui/primitives'
import { DataTable } from '@inventory/components/ui/data-table'
import { SideSheet } from '@inventory/components/ui/overlays'
import { useL, useT } from '@inventory/i18n'
import { branchName, branches, type PO } from '@inventory/data/mock'
import { useInv } from '@inventory/store/inv'
import { ShipContainer, Conveyor } from '@inventory/components/three/inv'
import { ScanDialog } from '@inventory/components/inv/ScanDialog'
import { TODAY } from '@inventory/data/inv'
import { cn, fmtUSD } from '@inventory/lib/utils'
import { exportLuxuryPDF } from '@/lib/export-engine'

const landed = (p: PO) => p.subtotal + p.shipping + p.transport + p.customs

export default function PurchasesPage() {
  const L = useL()
  const t = useT()
  const [sp, setSp] = useSearchParams()
  const data = useInv((s) => s.purchases)
  const products = useInv((s) => s.products)
  const suppliers = useInv((s) => s.suppliers)
  const addPO = useInv((s) => s.addPO)
  const receivePO = useInv((s) => s.receivePO)
  const [view, setView] = useState<'orders' | 'receive'>(sp.get('tab') === 'receive' ? 'receive' : 'orders')
  const [scan, setScan] = useState(false)
  const [f, setF] = useState<'all' | PO['status']>('all')
  const [open, setOpen] = useState<PO | null>(null)
  const [creating, setCreating] = useState(false)
  const [recv, setRecv] = useState<Record<number, number>>({})
  const [form, setForm] = useState({ supplier: suppliers[1]!.name, branch: 'wh', shipping: 640, transport: 180, customs: 820, lines: [{ product: products[0]!.name, qty: 48, cost: products[0]!.cost }, { product: products[4]!.name, qty: 36, cost: products[4]!.cost }] })
  useEffect(() => {
    let ch = false
    if (sp.get('new') === '1') {
      setCreating(true); sp.delete('new'); ch = true
      const pp = products.find((x) => x.id === sp.get('p'))
      if (pp) { const sup = suppliers.find((x) => x.categories.length && pp.brand && x.name.includes(pp.brand === 'Nike' || pp.brand === 'Adidas' ? 'Dubai' : 'Guangzhou')) ?? suppliers[1]!; setForm((f) => ({ ...f, supplier: sup.name, lines: [{ product: pp.name, qty: pp.cartonQty * 4, cost: pp.cost }] })); sp.delete('p') }
    }
    if (sp.get('tab')) { sp.delete('tab'); ch = true }
    const id = sp.get('id'); if (id) { const po = data.find((x) => x.id === id); if (po) setOpen(po); sp.delete('id'); ch = true }
    if (ch) setSp(sp, { replace: true })
  }, [sp, setSp, data, products, suppliers])

  const list = data.filter((p) => f === 'all' || p.status === f)
  const sub = form.lines.reduce((a, l) => a + l.qty * l.cost, 0)
  const extra = Number(form.shipping) + Number(form.transport) + Number(form.customs)
  const units = form.lines.reduce((a, l) => a + l.qty, 0)

  const cols = useMemo<ColumnDef<PO, any>[]>(() => [
    { header: 'PO', accessorKey: 'id', cell: ({ row }) => <div><div className="mono font-bold text-accent">{row.original.id}</div><div className="mono text-[10px] text-muted">{row.original.date}</div></div> },
    { header: L('Alaab-qeybiye', 'Supplier'), accessorKey: 'supplier', cell: ({ getValue }) => { const s = suppliers.find((x) => x.name === getValue()); return <span className="flex items-center gap-2"><span className="text-lg">{s?.flag}</span><span className="font-semibold">{getValue()}</span></span> } },
    { header: L('Meesha', 'Deliver to'), accessorKey: 'branch', cell: ({ getValue }) => <span className="text-xs">{branchName(getValue())}</span> },
    { header: L('Xabbo', 'Units'), accessorKey: 'items', cell: ({ getValue }) => <span className="mono">{getValue()}</span> },
    { header: 'Subtotal', accessorKey: 'subtotal', cell: ({ getValue }) => <span className="mono">{fmtUSD(getValue())}</span> },
    { header: L('Kharashka dheeraadka', 'Landed extras'), id: 'ex', accessorFn: (p) => p.shipping + p.transport + p.customs, cell: ({ getValue }) => <span className="mono text-warning">+{fmtUSD(getValue())}</span> },
    { header: L('Wadar', 'Landed total'), id: 'lt', accessorFn: landed, cell: ({ getValue }) => <span className="mono font-bold">{fmtUSD(getValue())}</span> },
    { header: L('La bixiyay', 'Paid'), id: 'paid', accessorFn: (p) => p.paid / p.subtotal, cell: ({ getValue }) => <div className="w-20"><Meter value={getValue() * 100} height={5} tone={getValue() >= 1 ? 'success' : 'warning'} /></div> },
    { header: t('c.status'), accessorKey: 'status', cell: ({ getValue }) => <StatusBadge status={getValue()} /> },
  ], [L, t])

  const receive = () => {
    if (!open) return
    const qty: Record<number, number> = {}
    open.lines.forEach((l, i) => { qty[i] = recv[i] ?? (l.qty - l.received) })
    receivePO(open.id, qty)
    const upd = useInv.getState().purchases.find((x) => x.id === open.id)!
    const full = upd.status === 'received'
    setOpen(upd); setRecv({})
    toast.success(full ? L('Dhammaan alaabta waa la helay ✓', 'All goods received ✓') : L('Qayb ayaa la helay', 'Partial receipt saved'), { description: L(`GRN-${open.id.slice(3)} · stock-ga ${branchName(open.branch)} & landed cost waa la cusboonaysiiyay`, `GRN-${open.id.slice(3)} · ${branchName(open.branch)} stock & landed unit cost updated`) })
  }

  return (
    <div className="space-y-6">
      <PageHeader crumbs={[L('Bakhaarka', 'Inventory'), t('g.supply'), t('nav.purchases')]} title={t('nav.purchases')} icon={<ShoppingCart />}
        subtitle={L('Dalabyada iibsiga (PO), helitaanka alaabta (GRN) iyo kharashka la geeyay (shipping, gaadiid, canshuur).', 'Purchase orders, goods receiving (GRN) and landed costs (shipping, transport, customs).')}
        actions={<><PillTabs id="pv" value={view} onChange={setView} items={[{ value: 'orders', label: L('Dalabyada', 'Orders'), icon: <ShoppingCart /> }, { value: 'receive', label: L('Albaabka GRN', 'Receiving dock'), icon: <PackageCheck />, count: data.filter((p) => p.status === 'in_transit' || p.status === 'partial').length }]} /><Button variant="primary" onClick={() => setCreating(true)}><Plus />{L('PO cusub', 'New PO')}</Button></>} />

      {view === 'receive' && (
        <Card beam>
          <CardHeader icon={<PackageCheck />} title={L('Albaabka helitaanka (Receiving dock)', 'Receiving dock')} subtitle={L('Dooro PO, scan garee kartoonnada, xaqiiji GRN — stock & landed cost si toos ah ayay u cusboonaadaan', 'Pick a PO, scan the cartons, confirm GRN — stock & landed cost update automatically')} />
          <Conveyor items={data.filter((p) => p.status === 'in_transit' || p.status === 'partial').map((p) => ({ id: p.id }))} from={L('Gaadiidka', 'Truck')} to={L('Khaanadaha', 'Racks')} />
          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {data.filter((p) => ['in_transit', 'partial', 'ordered'].includes(p.status)).slice(0, 8).map((p, i) => {
              const sup = suppliers.find((x) => x.name === p.supplier)
              const got = p.lines.reduce((a, l) => a + l.received, 0)
              return (
                <motion.button key={p.id} initial={{ opacity: 0, y: 20, rotateX: -25 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ delay: i * 0.05 }} style={{ transformPerspective: 800 }} onClick={() => setOpen(p)} className="slab group flex flex-col gap-2 !rounded-2xl p-4 text-left transition hover:-translate-y-1 cursor-pointer">
                  <div className="flex items-center justify-between"><span className="mono text-sm font-bold text-accent">{p.id}</span><StatusBadge status={p.status} /></div>
                  <div className="flex items-center gap-2 text-sm font-semibold"><span className="text-xl">{sup?.flag}</span><span className="truncate">{p.supplier}</span></div>
                  <div className="flex justify-between text-xs text-muted"><span>{p.lines.length} SKU · {p.items}u</span><span>→ {branchName(p.branch).split(' ')[0]}</span></div>
                  <Meter value={got} max={p.items} height={6} tone={got ? 'warning' : 'brand'} />
                  <span className="mt-1 flex items-center gap-1.5 text-xs font-bold text-accent"><ClipboardCheck className="size-3.5" />{got ? L('Sii wad GRN', 'Continue GRN') : L('Bilow GRN', 'Start GRN')} →</span>
                </motion.button>
              )
            })}
          </div>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard index={0} label={L('PO furan', 'Open POs')} value={data.filter((p) => !['received', 'cancelled'].includes(p.status)).length} icon={<ShoppingCart />} />
        <KpiCard index={1} label={L('Badda/jidka ku jira', 'In transit')} value={data.filter((p) => p.status === 'in_transit').reduce((a, p) => a + landed(p), 0)} format={(n) => fmtUSD(n)} tone="c-violet" icon={<Ship />} />
        <KpiCard index={2} label={L('Iibsiga bishan', 'Purchased this month')} value={data.slice(0, 10).reduce((a, p) => a + p.subtotal, 0)} format={(n) => fmtUSD(n)} tone="c-info" icon={<PackageCheck />} />
        <KpiCard index={3} label={L('Kharashka landed %', 'Avg landed overhead')} value={(data.reduce((a, p) => a + p.shipping + p.transport + p.customs, 0) / data.reduce((a, p) => a + p.subtotal, 0)) * 100} format={(n) => `${n.toFixed(1)}%`} tone="c-warning" icon={<Anchor />} />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_2fr]">
        <Card>
          <CardHeader icon={<Calculator />} title={L('Qaybinta landed cost', 'Landed cost breakdown')} subtitle={L('Dhammaan PO-yada', 'All POs')} />
          <div className="flex justify-center"><Donut3D size={260} data={[
            { label: L('Alaabta', 'Goods'), value: data.reduce((a, p) => a + p.subtotal, 0), color: '#BC0007' },
            { label: L('Shixnad', 'Shipping'), value: data.reduce((a, p) => a + p.shipping, 0), color: '#5B9BFF' },
            { label: L('Gaadiid', 'Transport'), value: data.reduce((a, p) => a + p.transport, 0), color: '#FFB547' },
            { label: L('Canshuur', 'Customs'), value: data.reduce((a, p) => a + p.customs, 0), color: '#A98BFF' },
          ]} center="PO" sub="landed" /></div>
        </Card>
        <Card>
          <CardHeader icon={<Ship />} title={L('Shixnadaha soo socda', 'Inbound shipments')} subtitle={L('Raadraac tooska ah', 'Live tracking')} />
          <div className="space-y-4">
            {data.filter((p) => p.status === 'in_transit' || p.status === 'ordered').slice(0, 4).map((p, i) => {
              const s = suppliers.find((x) => x.name === p.supplier)!
              const pct = p.status === 'ordered' ? 18 : 55 + i * 10
              return (
                <div key={p.id} className="slab-flat p-3">
                  <div className="flex items-center gap-2 text-sm"><span className="text-lg">{s.flag}</span><span className="font-semibold">{s.country}</span><span className="text-muted">→ Mogadishu Port → {branchName(p.branch)}</span><span className="mono ml-auto text-xs text-accent">{p.id}</span></div>
                  <div className="relative mt-3 h-2 rounded-full bg-surface-2">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 1.4 }} className="h-full rounded-full bg-brand-gradient" />
                    <motion.div initial={{ left: 0 }} animate={{ left: `${pct}%` }} transition={{ duration: 1.4 }} className="absolute -top-3 -translate-x-1/2"><div className="grid size-8 place-items-center rounded-xl bg-surface-2 shadow-lg ring-2 ring-accent">{p.status === 'ordered' ? <Landmark className="size-4 text-accent" /> : pct > 70 ? <Truck className="size-4 text-accent" /> : <Ship className="size-4 text-accent" />}</div></motion.div>
                  </div>
                  <div className="mt-3 flex justify-between text-[10px] font-semibold uppercase text-muted"><span>{L('La dalbaday', 'Ordered')}</span><span>{L('Badda', 'At sea')}</span><span>{L('Dekedda', 'Port')}</span><span>{L('Bakhaarka', 'Warehouse')}</span></div>
                </div>
              )
            })}
          </div>
        </Card>
      </div>

      <PillTabs id="pof" value={f} onChange={setF} items={[{ value: 'all', label: t('c.all'), count: data.length }, ...(['draft', 'ordered', 'in_transit', 'partial', 'received'] as const).map((s) => ({ value: s, label: s.replace('_', ' '), count: data.filter((p) => p.status === s).length }))]} />
      <DataTable data={list} columns={cols} onRowClick={setOpen} exportName="purchase-orders" />

      <SideSheet open={!!open} onOpenChange={(v) => !v && setOpen(null)} width={680} title={open?.id ?? ''} subtitle={open ? `${open.supplier} · ${branchName(open.branch)}` : ''}
        footer={open && <><Button onClick={() => { void exportLuxuryPDF({ title: `Purchase Order ${open.id}`, subtitle: `${open.supplier} · ${branchName(open.branch)} · ${open.date}`, columns: ['Product', 'Qty', 'Received', 'Unit Cost', 'Line Total'], rows: open.lines.map((l) => [l.product, l.qty, l.received, l.cost, l.qty * l.cost]), totals: ['Landed Total', open.lines.reduce((a, l) => a + l.qty, 0), open.lines.reduce((a, l) => a + l.received, 0), '', landed(open)] }, open.id); toast.success(`${open.id}.pdf downloaded`) }}><FileDown />PDF</Button>{!['received', 'cancelled', 'draft'].includes(open.status) && <Button variant="primary" onClick={receive}><PackageCheck />{L('Hel alaabta', 'Receive goods')}</Button>}</>}>
        {open && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2"><StatusBadge status={open.status} /><Badge>{L('Filasho', 'Expected')} {open.expected}</Badge>{!['received', 'cancelled', 'draft'].includes(open.status) && <Button size="sm" className="ml-auto" onClick={() => setScan(true)}><ScanLine />{L('Scan kartoon', 'Scan carton')}</Button>}</div>
            <ShipContainer label={`${open.id} · ${fmtUSD(landed(open))}`} segments={[{ label: L('Alaab', 'Goods'), value: open.subtotal, color: '#BC0007' }, { label: L('Shixnad', 'Ship'), value: open.shipping, color: '#2D6CDF' }, { label: L('Gaadiid', 'Truck'), value: open.transport, color: '#D98A04' }, { label: L('Canshuur', 'Customs'), value: open.customs, color: '#7C4DFF' }].filter((x) => x.value > 0)} />
            <table className="w-full text-sm">
              <thead><tr className="text-left text-[11px] uppercase text-muted"><th className="py-2">{L('Alaab', 'Product')}</th><th>{L('Dalbay', 'Ordered')}</th><th>{L('La helay', 'Received')}</th><th>{L('Hel hadda', 'Receive now')}</th><th className="text-right">{L('Qiime', 'Cost')}</th></tr></thead>
              <tbody>{open.lines.map((l, i) => (
                <tr key={i} className="border-t border-line">
                  <td className="py-2.5 font-semibold">{l.product}</td><td className="mono">{l.qty}</td>
                  <td><span className={cn('mono font-bold', l.received >= l.qty ? 'text-success' : 'text-warning')}>{l.received}</span></td>
                  <td><Input type="number" className="w-20" value={recv[i] ?? (l.qty - l.received)} onChange={(e) => setRecv({ ...recv, [i]: Number(e.target.value) })} disabled={l.received >= l.qty} /></td>
                  <td className="mono text-right">{fmtUSD(l.qty * l.cost)}</td>
                </tr>
              ))}</tbody>
            </table>
            <div className="slab-flat space-y-2 p-4 text-sm">
              {[['Subtotal', open.subtotal], [L('Shixnad (shipping)', 'Shipping'), open.shipping], [L('Gaadiid', 'Transport'), open.transport], [L('Canshuur (customs)', 'Customs'), open.customs]].map(([l, v]) => <div key={String(l)} className="flex justify-between"><span className="text-muted">{l}</span><span className="mono">{fmtUSD(Number(v))}</span></div>)}
              <div className="flex justify-between border-t border-line pt-2 font-bold"><span>Landed total</span><span className="mono text-accent">{fmtUSD(landed(open))}</span></div>
              <div className="flex justify-between text-xs text-muted"><span>{L('Kharashka halkii xabbo', 'Landed cost per unit')}</span><span className="mono">{fmtUSD(landed(open) / open.items, 2)}</span></div>
            </div>
            {open.lines.some((l, i) => (recv[i] ?? 0) > l.qty - l.received) && <div className="flex items-center gap-2 rounded-xl border border-warning/30 bg-warning/10 p-2.5 text-xs text-warning"><AlertTriangle className="size-4" />{L('Tiro ka badan intii la dalbay — farqiga waa la diiwaangelin doonaa', 'Over-receipt detected — variance will be logged')}</div>}
          </div>
        )}
      </SideSheet>

      <ScanDialog open={scan} onOpenChange={setScan} onCode={() => { if (!open) return; const i = open.lines.findIndex((l, k) => l.received + (recv[k] ?? 0) < l.qty); if (i < 0) return; const p = products.find((x) => x.name === open.lines[i]!.product); const add = p?.cartonQty ?? 12; setRecv((r) => ({ ...r, [i]: Math.min(open.lines[i]!.qty - open.lines[i]!.received, (r[i] ?? 0) + add) })); toast.success(L(`Kartoon +${add} · ${open.lines[i]!.product}`, `Carton +${add} · ${open.lines[i]!.product}`)) }} />

      <SideSheet open={creating} onOpenChange={setCreating} width={720} title={L('Dalab iibsi cusub (PO)', 'New purchase order')} subtitle={L('Landed cost si toos ah ayaa loogu qaybinayaa alaab kasta', 'Landed costs are allocated across items automatically')}
        footer={<><Button onClick={() => setCreating(false)}>{t('c.cancel')}</Button><Button variant="primary" onClick={() => {
          const po: PO = { id: `PO-26${181 + data.length - 22}`, supplier: form.supplier, date: TODAY, expected: '2027-01-05', branch: form.branch, items: units, subtotal: Math.round(sub), shipping: Number(form.shipping), transport: Number(form.transport), customs: Number(form.customs), paid: 0, status: 'ordered', lines: form.lines.map((l) => ({ ...l, received: 0 })) }
          addPO(po); setCreating(false); toast.success(L(`${po.id} waa la diray`, `${po.id} sent to supplier`), { description: 'PDF + WhatsApp ✓' })
        }}><Send />{L('Dir PO', 'Send PO')} · {fmtUSD(sub + extra)}</Button></>}>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Field label={L('Alaab-qeybiye', 'Supplier')}><Select value={form.supplier} onChange={(e) => setForm({ ...form, supplier: e.target.value })}>{suppliers.map((s) => <option key={s.id}>{s.name}</option>)}</Select></Field>
            <Field label={L('Meesha la keenayo', 'Deliver to')}><Select value={form.branch} onChange={(e) => setForm({ ...form, branch: e.target.value })}>{branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</Select></Field>
          </div>
          {form.lines.map((l, i) => (
            <div key={i} className="slab-flat grid grid-cols-[1fr_80px_90px_auto] items-end gap-2 p-3">
              <Field label={L('Alaab', 'Product')}><Select value={l.product} onChange={(e) => { const p = products.find((x) => x.name === e.target.value)!; const lines = [...form.lines]; lines[i] = { ...l, product: p.name, cost: p.cost }; setForm({ ...form, lines }) }}>{products.map((p) => <option key={p.id}>{p.name}</option>)}</Select></Field>
              <Field label="Qty"><Input type="number" value={l.qty} onChange={(e) => { const lines = [...form.lines]; lines[i] = { ...l, qty: Number(e.target.value) }; setForm({ ...form, lines }) }} /></Field>
              <Field label={L('Qiime', 'Unit $')}><Input type="number" value={l.cost} onChange={(e) => { const lines = [...form.lines]; lines[i] = { ...l, cost: Number(e.target.value) }; setForm({ ...form, lines }) }} /></Field>
              <Button size="icon" variant="ghost" onClick={() => setForm({ ...form, lines: form.lines.filter((_, k) => k !== i) })}><Trash2 /></Button>
            </div>
          ))}
          <Button className="w-full" onClick={() => setForm({ ...form, lines: [...form.lines, { product: products[2]!.name, qty: 24, cost: products[2]!.cost }] })}><Plus />{L('Ku dar alaab', 'Add item')}</Button>
          <Card className="!p-4">
            <CardHeader icon={<Calculator />} title={L('Xisaabiyaha Landed Cost', 'Landed cost calculator')} className="!mb-3" />
            <div className="grid grid-cols-3 gap-3">
              <Field label={L('Shixnad $', 'Shipping $')}><Input type="number" value={form.shipping} onChange={(e) => setForm({ ...form, shipping: Number(e.target.value) })} /></Field>
              <Field label={L('Gaadiid $', 'Transport $')}><Input type="number" value={form.transport} onChange={(e) => setForm({ ...form, transport: Number(e.target.value) })} /></Field>
              <Field label={L('Canshuur $', 'Customs $')}><Input type="number" value={form.customs} onChange={(e) => setForm({ ...form, customs: Number(e.target.value) })} /></Field>
            </div>
            <div className="mt-4 space-y-1.5">
              {form.lines.map((l, i) => { const share = sub ? (l.qty * l.cost) / sub : 0; const unit = l.cost + (extra * share) / Math.max(1, l.qty); return <div key={i} className="flex items-center justify-between text-xs"><span className="truncate">{l.product}</span><span className="mono"><span className="text-muted">{fmtUSD(l.cost, 2)} →</span> <b className="text-accent">{fmtUSD(unit, 2)}</b></span></div> })}
            </div>
            <div className="mt-3 flex justify-between border-t border-line pt-3 font-bold"><span>{L('Wadarta', 'Total landed')}</span><span className="mono text-lg">{fmtUSD(sub + extra)}</span></div>
          </Card>
        </div>
      </SideSheet>
    </div>
  )
}
