import { useState } from 'react'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Truck, Plus, Phone, Star, Clock, Wallet, MessageCircle, ShoppingCart, Globe2, AlertTriangle } from 'lucide-react'
import { Card, CardHeader, ChartTooltip, KpiCard, PageHeader, Tilt3D } from '@manager/components/three'
import { Badge, Button, Field, Input, Meter, Select, StatusBadge } from '@manager/components/ui/primitives'
import { Dialog, SideSheet } from '@manager/components/ui/overlays'
import { useL, useT } from '@manager/i18n'
import { purchases, suppliers as seed, type Supplier } from '@manager/data/mock'
import { fmtCompact, fmtUSD } from '@manager/lib/utils'

export default function SuppliersPage() {
  const L = useL()
  const t = useT()
  const [data, setData] = useState(seed)
  const [open, setOpen] = useState<Supplier | null>(null)
  const [pay, setPay] = useState<Supplier | null>(null)
  const [amt, setAmt] = useState(0)
  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState({ name: '', country: 'UAE', contact: '', phone: '', terms: 'Net 30' })
  const payable = data.reduce((a, s) => a + s.payable, 0)

  return (
    <div className="space-y-6">
      <PageHeader crumbs={['Manager', t('g.purchasing'), t('nav.suppliers')]} title={t('nav.suppliers')} icon={<Truck />}
        subtitle={L('Alaab-qeybiyeyaasha iyo deymaha lagu leeyahay (Accounts Payable).', 'Your suppliers and what you owe them (Accounts Payable).')}
        actions={<Button variant="primary" onClick={() => setCreating(true)}><Plus />{L('Alaab-qeybiye cusub', 'New supplier')}</Button>} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard index={0} label={L('Alaab-qeybiyeyaal', 'Suppliers')} value={data.length} icon={<Truck />} />
        <KpiCard index={1} label={L('Deynta lagu leeyahay', 'Accounts payable')} value={payable} format={(n) => fmtUSD(n)} tone="c-danger" icon={<Wallet />} />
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
                    <div className="slab-flat p-2"><div className="text-muted">{L('Deyn', 'Payable')}</div><div className={s.payable > 10000 ? 'mono font-bold text-danger' : 'mono font-bold'}>{fmtCompact(s.payable)}</div></div>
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
            <CardHeader icon={<Wallet />} title={L('Deymaha alaab-qeybiyeyaasha', 'Payables by supplier')} />
            <div className="h-[280px]">
              <ResponsiveContainer>
                <BarChart data={[...data].sort((a, b) => b.payable - a.payable)} layout="vertical" margin={{ left: 10 }}>
                  <defs><linearGradient id="pay-g" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stopColor="#BC0007" /><stop offset="100%" stopColor="#FC8321" /></linearGradient></defs>
                  <CartesianGrid horizontal={false} /><XAxis type="number" tickLine={false} axisLine={false} tickFormatter={(v) => `$${fmtCompact(v)}`} />
                  <YAxis type="category" dataKey="name" width={120} tickLine={false} axisLine={false} tickFormatter={(v: string) => v.split(' ').slice(0, 2).join(' ')} />
                  <Tooltip content={<ChartTooltip money />} /><Bar dataKey="payable" name={L('Deyn', 'Payable')} fill="url(#pay-g)" radius={[0, 8, 8, 0]} barSize={14} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
          <Card>
            <CardHeader icon={<AlertTriangle />} title={L('Lacag-bixinta soo socota', 'Upcoming payments')} />
            {data.filter((s) => s.payable > 0).slice(0, 5).map((s, i) => (
              <div key={s.id} className="flex items-center gap-3 border-b border-line py-2.5 last:border-0">
                <span className="text-xl">{s.flag}</span>
                <div className="min-w-0 flex-1"><div className="truncate text-sm font-semibold">{s.name}</div><div className="text-[11px] text-muted">{L('Waqtiga', 'Due in')} {3 + i * 4} {L('maalmood', 'days')}</div></div>
                <Button size="sm" onClick={() => { setPay(s); setAmt(s.payable) }}>{fmtUSD(s.payable)}</Button>
              </div>
            ))}
          </Card>
        </div>
      </div>

      <SideSheet open={!!open} onOpenChange={(v) => !v && setOpen(null)} width={600} title={open ? `${open.flag} ${open.name}` : ''} subtitle={open?.contact}
        footer={open && <><Button onClick={() => { const ph = (open.phone || '252638486667').replace(/[^0-9]/g, ''); const msg = encodeURIComponent(`Asc ${open.name}, waxaan rabnaa inaan kala hadalno dalabka iyo xisaabta (${fmtUSD(open.payable)}).`); window.open(`https://wa.me/${ph}?text=${msg}`, '_blank', 'noopener,noreferrer'); toast.success('WhatsApp opened') }}><MessageCircle />WhatsApp</Button><Button variant="primary" onClick={() => { setPay(open); setAmt(open.payable) }}><Wallet />{L('Bixi', 'Pay')}</Button></>}>
        {open && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="slab-flat flex items-center gap-2 p-3"><Phone className="size-4 text-accent" /><span className="mono">{open.phone}</span></div>
              <div className="slab-flat flex items-center gap-2 p-3"><Globe2 className="size-4 text-accent" />{open.country}</div>
            </div>
            <div><div className="mb-1 flex justify-between text-xs"><span className="text-muted">{L('Kalsoonida (rating)', 'Reliability')}</span><span className="mono">{open.rating}/5</span></div><Meter value={open.rating} max={5} tone="success" /></div>
            <div>
              <h4 className="mb-2 font-display font-semibold">{L('Dalabyada iibsiga', 'Purchase orders')}</h4>
              {purchases.filter((p) => p.supplier === open.name).map((p) => (
                <div key={p.id} className="flex items-center gap-3 border-b border-line py-2.5 text-sm last:border-0"><span className="mono text-xs font-bold text-accent">{p.id}</span><span className="flex-1 text-xs text-muted">{p.date} · {p.items} {L('xabbo', 'units')}</span><span className="mono font-bold">{fmtUSD(p.subtotal)}</span><StatusBadge status={p.status} /></div>
              ))}
            </div>
          </div>
        )}
      </SideSheet>

      <Dialog open={!!pay} onOpenChange={(v) => !v && setPay(null)} icon={<Wallet className="size-5" />} title={L('Bixi alaab-qeybiyaha', 'Pay supplier')} description={pay?.name}
        footer={<><Button onClick={() => setPay(null)}>{t('c.cancel')}</Button><Button variant="primary" onClick={() => { if (!pay) return; setData((d) => d.map((s) => (s.id === pay.id ? { ...s, payable: Math.max(0, s.payable - amt) } : s))); setPay(null); toast.success(L(`${fmtUSD(amt)} waa la bixiyay`, `${fmtUSD(amt)} paid`), { description: L('Journal entry si toos ah ayaa loo sameeyay', 'Journal entry posted automatically') }) }}>{L('Xaqiiji', 'Confirm')} {fmtUSD(amt)}</Button></>}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={L('Qaddarka', 'Amount')}><Input type="number" value={amt} onChange={(e) => setAmt(Number(e.target.value))} /></Field>
          <Field label={L('Habka', 'Method')}><Select><option>Bank — Premier Bank</option><option>Bank — Salaam Bank</option><option>EVC Plus</option><option>Cash</option><option>Hawala (Dahabshiil)</option></Select></Field>
          <div className="sm:col-span-2"><Field label={L('Tixraac', 'Reference')}><Input placeholder="SWIFT / TT ref" /></Field></div>
        </div>
      </Dialog>

      <Dialog open={creating} onOpenChange={setCreating} icon={<Truck className="size-5" />} title={L('Alaab-qeybiye cusub', 'New supplier')}
        footer={<><Button onClick={() => setCreating(false)}>{t('c.cancel')}</Button><Button variant="primary" onClick={() => { if (!form.name) return; setData((d) => [...d, { id: `S-${d.length + 1}`, flag: '🏳️', payable: 0, totalPurchased: 0, leadDays: 14, rating: 4, lastOrder: '—', categories: [], ...form }]); setCreating(false); toast.success(L('Waa la daray', 'Supplier added')) }}>{t('c.create')}</Button></>}>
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
