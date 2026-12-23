import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Truck, Plus, Phone, Star, Clock, MessageCircle, ShoppingCart, Globe2, Ship, Target, ShieldCheck, PackageCheck } from 'lucide-react'
import { Card, CardHeader, ChartTooltip, KpiCard, PageHeader, Tilt3D } from '@inventory/components/three'
import { Badge, Button, Field, Input, Select, StatusBadge } from '@inventory/components/ui/primitives'
import { Dialog, SideSheet } from '@inventory/components/ui/overlays'
import { useL, useT } from '@inventory/i18n'
import { type Supplier } from '@inventory/data/mock'
import { useInv } from '@inventory/store/inv'
import { SUP_SCORE } from '@inventory/data/inv'
import { RingGauge } from '@inventory/components/three'
import { fmtCompact, fmtUSD } from '@inventory/lib/utils'

export default function SuppliersPage() {
  const L = useL()
  const t = useT()
  const nav = useNavigate()
  const [sp, setSp] = useSearchParams()
  const data = useInv((s) => s.suppliers)
  const purchases = useInv((s) => s.purchases)
  const addSupplier = useInv((s) => s.addSupplier)
  const [open, setOpen] = useState<Supplier | null>(null)
  useEffect(() => { const id = sp.get('id'); if (id) { const x = data.find((y) => y.id === id); if (x) setOpen(x); sp.delete('id'); setSp(sp, { replace: true }) } }, [sp, setSp, data])
  const sc = (id: string) => SUP_SCORE[id] ?? { onTime: 90, fillRate: 95, defect: 1 }
  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState({ name: '', country: 'UAE', contact: '', phone: '', terms: 'Net 30' })
  const payable = data.reduce((a, s) => a + s.payable, 0)

  return (
    <div className="space-y-6">
      <PageHeader crumbs={[L('Bakhaarka', 'Inventory'), t('g.supply'), t('nav.suppliers')]} title={t('nav.suppliers')} icon={<Truck />}
        subtitle={L('Maamulka alaab-qeybiyeyaasha — waqtiga keenista, kalsoonida, saxnaanta dalabyada iyo PO-yada furan.', 'Manage suppliers — lead times, on-time delivery, fill rate, defects and open POs.')}
        actions={<Button variant="primary" onClick={() => setCreating(true)}><Plus />{L('Alaab-qeybiye cusub', 'New supplier')}</Button>} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard index={0} label={L('Alaab-qeybiyeyaal', 'Suppliers')} value={data.length} icon={<Truck />} />
        <KpiCard index={1} label={L('Ku-keenis waqtigii', 'On-time delivery')} value={data.reduce((a, s) => a + sc(s.id).onTime, 0) / data.length} format={(n) => `${n.toFixed(1)}%`} tone="c-success" icon={<Target />} foot={`${L('Deyn', 'Payable')} ${fmtUSD(payable)}`} />
        <KpiCard index={2} label={L('Iibsiga sanadka', 'Purchased YTD')} value={data.reduce((a, s) => a + s.totalPurchased, 0)} format={(n) => `$${fmtCompact(n)}`} tone="c-info" icon={<ShoppingCart />} />
        <KpiCard index={3} label={L('Wakhtiga keenista', 'Avg lead time')} value={data.reduce((a, s) => a + s.leadDays, 0) / data.length} format={(n) => `${n.toFixed(1)} ${L('maalmood', 'days')}`} tone="c-warning" icon={<Clock />} />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.7fr_1fr]">
        <div className="grid content-start gap-4 md:grid-cols-2">
          {data.map((s, i) => (
            <motion.div key={s.id} initial={{ opacity: 0, x: -30, rotateY: 20 }} animate={{ opacity: 1, x: 0, rotateY: 0 }} transition={{ delay: i * 0.05 }} style={{ transformPerspective: 900 }}>
              <Tilt3D max={7}>
                <div className="slab h-full cursor-pointer p-5" onClick={() => setOpen(s)}>
                  <div className="flex items-start gap-3" style={{ transform: 'translateZ(30px)' }}>
                    <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-surface-3 text-3xl shadow-[0_2px_0_var(--slab-edge),0_4px_0_var(--slab-edge-2)]">{s.flag}</div>
                    <div className="min-w-0 flex-1"><div className="truncate font-display font-semibold">{s.name}</div><div className="text-xs text-muted">{s.contact} · {s.country}</div></div>
                    <span className="flex items-center gap-0.5 text-xs font-bold text-warning"><Star className="size-3.5 fill-current" />{s.rating}</span>
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
                    <div className="slab-flat p-2"><div className="text-muted">{L('Waqtigii', 'On-time')}</div><div className={sc(s.id).onTime < 85 ? 'mono font-bold text-danger' : 'mono font-bold text-success'}>{sc(s.id).onTime}%</div></div>
                    <div className="slab-flat p-2"><div className="text-muted">{L('Wadar', 'Total')}</div><div className="mono font-bold">{fmtCompact(s.totalPurchased)}</div></div>
                    <div className="slab-flat p-2"><div className="text-muted">Lead</div><div className="mono font-bold">{s.leadDays}d</div></div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1">{s.categories.map((c) => <Badge key={c}>{c}</Badge>)}<Badge tone="info" className="ml-auto">{s.terms}</Badge></div>
                </div>
              </Tilt3D>
            </motion.div>
          ))}
        </div>
        <div className="space-y-5">
          <Card>
            <CardHeader icon={<Clock />} title={L('Waqtiga keenista (maalmood)', 'Lead time (days)')} subtitle={L('Ka dalbasho ilaa bakhaarka', 'Order to warehouse')} />
            <div className="h-[280px]">
              <ResponsiveContainer>
                <BarChart data={[...data].sort((a, b) => b.leadDays - a.leadDays)} layout="vertical" margin={{ left: 10 }}>
                  <defs><linearGradient id="lead-g" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stopColor="#BC0007" /><stop offset="100%" stopColor="#FC8321" /></linearGradient></defs>
                  <CartesianGrid horizontal={false} stroke="var(--chart-grid)" /><XAxis type="number" tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)', fontSize: 10 }} />
                  <YAxis type="category" dataKey="name" width={120} tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)', fontSize: 10 }} tickFormatter={(v: string) => v.split(' ').slice(0, 2).join(' ')} />
                  <Tooltip content={<ChartTooltip />} /><Bar dataKey="leadDays" name={L('Maalmood', 'Days')} fill="url(#lead-g)" radius={[0, 8, 8, 0]} barSize={14} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
          <Card>
            <CardHeader icon={<Ship />} title={L('Keenista la filayo', 'Expected deliveries')} />
            {purchases.filter((p) => ['ordered', 'in_transit', 'partial'].includes(p.status)).slice(0, 6).map((p) => {
              const sup = data.find((x) => x.name === p.supplier)
              return (
                <div key={p.id} className="flex items-center gap-3 border-b border-line py-2.5 last:border-0">
                  <span className="text-xl">{sup?.flag}</span>
                  <div className="min-w-0 flex-1"><div className="truncate text-sm font-semibold">{p.supplier}</div><div className="mono text-[11px] text-muted">{p.id} · ETA {p.expected}</div></div>
                  <Button size="sm" onClick={() => nav(`/inventory/purchases?id=${p.id}`)}><PackageCheck />{p.items}u</Button>
                </div>
              )
            })}
          </Card>
        </div>
      </div>

      <SideSheet open={!!open} onOpenChange={(v) => !v && setOpen(null)} width={600} title={open ? `${open.flag} ${open.name}` : ''} subtitle={open?.contact}
        footer={open && <><Button onClick={() => { const ph = (open.phone || '252638486667').replace(/[^0-9]/g, ''); window.open(`https://wa.me/${ph}?text=${encodeURIComponent(`Asc ${open.name}, SomBill ERP Inventory team.`)}`, '_blank', 'noopener,noreferrer'); toast.success(L('WhatsApp waa la furay', 'WhatsApp opened'), { description: open.phone }) }}><MessageCircle />WhatsApp</Button><Button variant="primary" onClick={() => nav('/inventory/purchases?new=1')}><ShoppingCart />{L('PO cusub', 'New PO')}</Button></>}>
        {open && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="slab-flat flex items-center gap-2 p-3"><Phone className="size-4 text-accent" /><span className="mono">{open.phone}</span></div>
              <div className="slab-flat flex items-center gap-2 p-3"><Globe2 className="size-4 text-accent" />{open.country}</div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="slab-flat grid place-items-center p-3"><RingGauge value={sc(open.id).onTime} size={96} stroke={10} label={<span className="mono text-lg font-bold">{sc(open.id).onTime}%</span>} /><div className="mt-1 text-[11px] text-muted">{L('Waqtigii', 'On-time')}</div></div>
              <div className="slab-flat grid place-items-center p-3"><RingGauge value={sc(open.id).fillRate} size={96} stroke={10} color="#22D39A" label={<span className="mono text-lg font-bold">{sc(open.id).fillRate}%</span>} /><div className="mt-1 text-[11px] text-muted">{L('Buuxinta', 'Fill rate')}</div></div>
              <div className="slab-flat grid place-items-center p-3"><RingGauge value={100 - sc(open.id).defect * 10} size={96} stroke={10} color="#FF4D6A" label={<span className="mono text-lg font-bold">{sc(open.id).defect}%</span>} /><div className="mt-1 text-[11px] text-muted">{L('Cillad', 'Defects')}</div></div>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center text-xs"><div className="slab-flat p-2"><div className="text-muted">Lead</div><div className="mono font-bold">{open.leadDays}d</div></div><div className="slab-flat p-2"><div className="text-muted">{L('Shuruud', 'Terms')}</div><div className="font-bold">{open.terms}</div></div><div className="slab-flat flex flex-col items-center p-2"><div className="text-muted">Rating</div><div className="flex items-center gap-1 font-bold text-warning"><Star className="size-3 fill-current" />{open.rating}</div></div></div>
            <div className="flex items-center gap-2 rounded-xl bg-surface-3 p-2.5 text-xs"><ShieldCheck className="size-4 text-success" />{L('Deynta (AP) waxaa maamula xisaabiyaha', 'Payables (AP) are handled by the accountant')} · <b className="mono">{fmtUSD(open.payable)}</b></div>
            <div>
              <h4 className="mb-2 font-display font-semibold">{L('Dalabyada iibsiga', 'Purchase orders')}</h4>
              {purchases.filter((p) => p.supplier === open.name).map((p) => (
                <div key={p.id} className="flex items-center gap-3 border-b border-line py-2.5 text-sm last:border-0"><span className="mono text-xs font-bold text-accent">{p.id}</span><span className="flex-1 text-xs text-muted">{p.date} · {p.items} {L('xabbo', 'units')}</span><span className="mono font-bold">{fmtUSD(p.subtotal)}</span><StatusBadge status={p.status} /></div>
              ))}
            </div>
          </div>
        )}
      </SideSheet>

      <Dialog open={creating} onOpenChange={setCreating} icon={<Truck className="size-5" />} title={L('Alaab-qeybiye cusub', 'New supplier')}
        footer={<><Button onClick={() => setCreating(false)}>{t('c.cancel')}</Button><Button variant="primary" onClick={() => { if (!form.name) return; addSupplier({ id: `S-${data.length + 1}`, flag: '🏳️', payable: 0, totalPurchased: 0, leadDays: 14, rating: 4, lastOrder: '—', categories: [], ...form }); setCreating(false); toast.success(L('Waa la daray', 'Supplier added')) }}>{t('c.create')}</Button></>}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><Field label={L('Magaca shirkadda', 'Company name')}><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field></div>
          <Field label={L('Qofka xiriirka', 'Contact')}><Input value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} /></Field>
          <Field label={L('Telefoon', 'Phone')}><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
          <Field label={L('Dalka', 'Country')}><Input value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} /></Field>
          <Field label={L('Shuruudaha', 'Terms')}><Select value={form.terms} onChange={(e) => setForm({ ...form, terms: e.target.value })}><option>Net 15</option><option>Net 30</option><option>Net 45</option><option>Advance</option><option>Cash on delivery</option></Select></Field>
        </div>
      </Dialog>
    </div>
  )
}
