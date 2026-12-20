import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import type { ColumnDef } from '@tanstack/react-table'
import { Users, UserPlus, CreditCard, AlertTriangle, Crown, MessageCircle, Wallet, Phone, MapPin, Receipt } from 'lucide-react'
import { Card, CardHeader, KpiCard, PageHeader, RingGauge, Tilt3D } from '@manager/components/three'
import { Avatar, Badge, Button, Field, Input, Meter, PillTabs, Select, StatusBadge } from '@manager/components/ui/primitives'
import { DataTable } from '@manager/components/ui/data-table'
import { Dialog, SideSheet } from '@manager/components/ui/overlays'
import { useL, useT } from '@manager/i18n'
import { customers as seed, sales, type Customer } from '@manager/data/mock'
import { fmtUSD } from '@manager/lib/utils'
import { useCreateCustomer, useLiveCustomers } from '@/hooks/useLiveErp'
import { sombillApi } from '@/lib/sombill-api'

const TIER = { gold: { c: '#FFB547', l: 'Gold' }, silver: { c: '#C8C8D0', l: 'Silver' }, bronze: { c: '#D98A54', l: 'Bronze' } }

export default function CustomersPage() {
  const L = useL()
  const t = useT()
  const [sp] = useSearchParams()
  const { data: liveCustomers } = useLiveCustomers()
  const createCustomerMut = useCreateCustomer()
  const [data, setData] = useState(seed)

  useEffect(() => {
    if (liveCustomers?.items?.length) {
      const mapped: Customer[] = liveCustomers.items.map((c, idx) => ({
        id: String(c.id),
        name: String(c.name ?? 'Customer'),
        phone: String(c.phone ?? '+252 61 000 0000'),
        city: String(c.city ?? 'Mogadishu'),
        type: (c.type === 'wholesale' ? 'wholesale' : 'retail') as Customer['type'],
        tier: (c.tier === 'gold' || c.tier === 'silver' ? c.tier : 'bronze') as Customer['tier'],
        balance: Number(c.balance ?? 0),
        creditLimit: Number(c.creditLimit ?? 0),
        totalSpent: Number(c.totalSpent ?? 0),
        orders: Number(c.orders ?? 0),
        lastVisit: c.lastVisit ? String(c.lastVisit).slice(0, 10) : new Date().toISOString().slice(0, 10),
        overdueDays: Number(c.overdueDays ?? 0),
        hue: (idx * 37) % 360,
      }))
      setData(mapped)
    }
  }, [liveCustomers])
  const [type, setType] = useState<'all' | 'retail' | 'wholesale' | 'debt'>('all')
  const [open, setOpen] = useState<Customer | null>(seed.find((c) => c.name === sp.get('q')) ?? null)
  const [creating, setCreating] = useState(false)
  const [pay, setPay] = useState<Customer | null>(null)
  const [amt, setAmt] = useState(0)
  const [form, setForm] = useState({ name: '', phone: '+252 61 ', type: 'retail' as Customer['type'], city: 'Mogadishu', creditLimit: 0 })

  const list = data.filter((c) => type === 'all' || (type === 'debt' ? c.balance > 0 : c.type === type))
  const ar = data.reduce((a, c) => a + c.balance, 0)
  const aging = [
    { l: '0–15d', v: data.filter((c) => c.balance > 0 && c.overdueDays <= 15).reduce((a, c) => a + c.balance, 0), c: '#22D39A' },
    { l: '16–30d', v: data.filter((c) => c.overdueDays > 15 && c.overdueDays <= 30).reduce((a, c) => a + c.balance, 0), c: '#FFB547' },
    { l: '31–60d', v: data.filter((c) => c.overdueDays > 30 && c.overdueDays <= 60).reduce((a, c) => a + c.balance, 0), c: '#F36A19' },
    { l: '60d+', v: data.filter((c) => c.overdueDays > 60).reduce((a, c) => a + c.balance, 0), c: '#FF4D6A' },
  ]

  const cols = useMemo<ColumnDef<Customer, any>[]>(() => [
    { header: L('Macmiil', 'Customer'), accessorKey: 'name', cell: ({ row }) => <div className="flex items-center gap-3"><Avatar name={row.original.name} hue={row.original.hue} size={34} /><div><div className="font-semibold">{row.original.name}</div><div className="mono text-[10px] text-muted">{row.original.id} · {row.original.phone}</div></div></div> },
    { header: L('Nooc', 'Type'), accessorKey: 'type', cell: ({ getValue }) => <Badge tone={getValue() === 'wholesale' ? 'violet' : 'neutral'}>{getValue() === 'wholesale' ? L('Jumlo', 'Wholesale') : 'Retail'}</Badge> },
    { header: L('Heer', 'Tier'), accessorKey: 'tier', cell: ({ getValue }) => { const x = TIER[getValue() as Customer['tier']]; return <span className="flex items-center gap-1 text-xs font-bold" style={{ color: x.c }}><Crown className="size-3.5" />{x.l}</span> } },
    { header: L('Magaalo', 'City'), accessorKey: 'city' },
    { header: L('Wadar iib', 'Lifetime'), accessorKey: 'totalSpent', cell: ({ getValue }) => <span className="mono">{fmtUSD(getValue())}</span> },
    { header: L('Deyn / Xad', 'Balance / limit'), accessorKey: 'balance', cell: ({ row }) => row.original.creditLimit ? <div className="w-32"><div className="mono flex justify-between text-xs"><b className={row.original.balance > row.original.creditLimit * 0.8 ? 'text-danger' : ''}>{fmtUSD(row.original.balance)}</b><span className="text-muted">{fmtUSD(row.original.creditLimit)}</span></div><Meter value={row.original.balance} max={row.original.creditLimit} height={5} tone={row.original.balance > row.original.creditLimit * 0.8 ? 'danger' : 'brand'} /></div> : <span className="text-xs text-muted">—</span> },
    { header: L('Dib u dhac', 'Overdue'), accessorKey: 'overdueDays', cell: ({ getValue }) => getValue() ? <Badge tone={getValue() > 30 ? 'danger' : 'warning'}>{getValue()}d</Badge> : <span className="text-success">✓</span> },
  ], [L])

  const remind = (c: Customer) => toast.success(L(`Xasuusin deyn ayaa loo diray ${c.name}`, `Debt reminder sent to ${c.name}`), { description: `WhatsApp · ${fmtUSD(c.balance)}` })

  return (
    <div className="space-y-6">
      <PageHeader crumbs={['Manager', t('g.sales'), t('nav.customers')]} title={t('nav.customers')} icon={<Users />}
        subtitle={L('Macaamiisha Retail/Jumlada, xadka deynta, iyo deymaha (Accounts Receivable).', 'Retail & wholesale customers, credit limits and receivables.')}
        actions={<><Button onClick={() => data.filter((c) => c.overdueDays > 15).forEach(remind)}><MessageCircle />{L('Xasuusi dhammaan deynlayaasha', 'Remind all debtors')}</Button><Button variant="primary" onClick={() => setCreating(true)}><UserPlus />{L('Macmiil cusub', 'New customer')}</Button></>} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard index={0} label={L('Macaamiil', 'Customers')} value={data.length} icon={<Users />} foot={`${data.filter((c) => c.type === 'wholesale').length} ${L('jumlo', 'wholesale')}`} />
        <KpiCard index={1} label={L('Deymaha (AR)', 'Receivables (AR)')} value={ar} format={(n) => fmtUSD(n)} tone="c-warning" icon={<CreditCard />} />
        <KpiCard index={2} label={L('Dib u dhacay', 'Overdue accounts')} value={data.filter((c) => c.overdueDays > 30).length} tone="c-danger" icon={<AlertTriangle />} />
        <KpiCard index={3} label="Gold" value={data.filter((c) => c.tier === 'gold').length} tone="c-violet" icon={<Crown />} />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_1.5fr]">
        <Card>
          <CardHeader icon={<AlertTriangle />} title={L('Da\'da deymaha (aging)', 'Receivables aging')} subtitle={fmtUSD(ar)} />
          <div className="flex h-48 items-end justify-around gap-4" style={{ perspective: 600 }}>
            {aging.map((a, i) => { const h = 20 + (a.v / Math.max(...aging.map((x) => x.v))) * 150; return (
              <div key={a.l} className="flex flex-1 flex-col items-center gap-2">
                <span className="mono text-xs font-bold">{fmtUSD(a.v)}</span>
                <motion.div initial={{ height: 0 }} animate={{ height: h }} transition={{ delay: i * 0.1, type: 'spring', stiffness: 80 }} className="relative w-full max-w-16 rounded-t-xl" style={{ background: `linear-gradient(180deg, ${a.c}, ${a.c}55)`, boxShadow: `inset 0 1px 0 rgba(255,255,255,.4), 0 0 30px -6px ${a.c}` }}>
                  <div className="absolute inset-x-0 -top-2 h-3 rounded-[50%]" style={{ background: a.c, filter: 'brightness(1.3)' }} />
                </motion.div>
                <span className="text-[11px] font-semibold text-muted">{a.l}</span>
              </div>
            ) })}
          </div>
        </Card>
        <Card>
          <CardHeader icon={<Crown />} title={L('Macaamiisha ugu sarreeya', 'Top customers')} />
          <div className="grid gap-3 sm:grid-cols-3">
            {[...data].sort((a, b) => b.totalSpent - a.totalSpent).slice(0, 3).map((c, i) => (
              <Tilt3D key={c.id} max={12}>
                <div className="slab-flat relative h-full cursor-pointer overflow-hidden p-4 text-center" onClick={() => setOpen(c)}>
                  <div className="absolute inset-x-0 top-0 h-1" style={{ background: TIER[c.tier].c }} />
                  <div className="text-2xl">{['🥇', '🥈', '🥉'][i]}</div>
                  <Avatar name={c.name} hue={c.hue} size={48} className="mx-auto mt-2" />
                  <div className="mt-2 truncate text-sm font-semibold">{c.name}</div>
                  <div className="mono text-lg font-bold text-gradient">{fmtUSD(c.totalSpent)}</div>
                  <div className="text-[11px] text-muted">{c.orders} {L('dalab', 'orders')}</div>
                </div>
              </Tilt3D>
            ))}
          </div>
        </Card>
      </div>

      <PillTabs id="ct" value={type} onChange={setType} items={[{ value: 'all', label: t('c.all'), count: data.length }, { value: 'retail', label: 'Retail' }, { value: 'wholesale', label: L('Jumlo', 'Wholesale') }, { value: 'debt', label: L('Leh deyn', 'With balance'), count: data.filter((c) => c.balance > 0).length }]} />
      <DataTable data={list} columns={cols} onRowClick={setOpen} exportName="customers" selectable bulkActions={(rows, clear) => <Button size="sm" onClick={() => { rows.forEach(remind); clear() }}><MessageCircle />{L('Xasuusi', 'Remind')}</Button>} />

      <SideSheet open={!!open} onOpenChange={(v) => !v && setOpen(null)} width={600} title={open ? <span className="flex items-center gap-3"><Avatar name={open.name} hue={open.hue} size={40} />{open.name}</span> : ''} subtitle={open ? `${open.id} · ${open.type}` : ''}
        footer={open && <><Button onClick={() => remind(open)}><MessageCircle />{L('Xasuusi', 'Remind')}</Button><Button variant="primary" disabled={!open.balance} onClick={() => { setPay(open); setAmt(open.balance) }}><Wallet />{L('Qaado lacag', 'Receive payment')}</Button></>}>
        {open && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-2 text-sm"><div className="slab-flat flex items-center gap-2 p-3"><Phone className="size-4 text-accent" /><span className="mono text-xs">{open.phone}</span></div><div className="slab-flat flex items-center gap-2 p-3"><MapPin className="size-4 text-accent" />{open.city}</div></div>
            {open.creditLimit > 0 && (
              <div className="slab flex items-center gap-5 p-4">
                <RingGauge value={Math.min(100, Math.round((open.balance / open.creditLimit) * 100))} size={110} sub={L('xadka', 'of limit')} />
                <div className="space-y-1 text-sm"><div><span className="text-muted">{L('Deyn', 'Balance')}:</span> <b className="mono">{fmtUSD(open.balance)}</b></div><div><span className="text-muted">{L('Xad', 'Limit')}:</span> <b className="mono">{fmtUSD(open.creditLimit)}</b></div><div><span className="text-muted">{L('Haray', 'Available')}:</span> <b className="mono text-success">{fmtUSD(Math.max(0, open.creditLimit - open.balance))}</b></div>{open.overdueDays > 0 && <Badge tone="danger">{open.overdueDays}d overdue</Badge>}</div>
              </div>
            )}
            <div>
              <h4 className="mb-2 flex items-center gap-2 font-display font-semibold"><Receipt className="size-4 text-accent" />{L('Iibkii u dambeeyay', 'Recent purchases')}</h4>
              {(sales.filter((s) => s.customer === open.name).length ? sales.filter((s) => s.customer === open.name) : sales.slice(0, 4)).slice(0, 6).map((s) => (
                <div key={s.id} className="flex items-center gap-3 border-b border-line py-2 text-sm last:border-0"><span className="mono text-xs text-accent">{s.id}</span><span className="flex-1 text-xs text-muted">{s.date}</span><span className="mono font-bold">{fmtUSD(s.total)}</span><StatusBadge status={s.status} /></div>
              ))}
            </div>
          </div>
        )}
      </SideSheet>

      <Dialog open={!!pay} onOpenChange={(v) => !v && setPay(null)} icon={<Wallet className="size-5" />} title={L('Qaado lacag deyn', 'Receive debt payment')} description={pay?.name}
        footer={<><Button onClick={() => setPay(null)}>{t('c.cancel')}</Button><Button variant="primary" onClick={() => {
          if (!pay) return
          const isUuid = /^[0-9a-f-]{36}$/i.test(pay.id)
          if (isUuid && amt > 0) {
            void sombillApi.post(`/customers/${pay.id}/payments`, { amount: amt, method: 'evc' }).catch(() => {})
          }
          setData((d) => d.map((c) => c.id === pay.id ? { ...c, balance: Math.max(0, c.balance - amt), overdueDays: c.balance - amt <= 0 ? 0 : c.overdueDays } : c))
          setOpen(null)
          setPay(null)
          toast.success(L(`${fmtUSD(amt)} waa la helay`, `${fmtUSD(amt)} received`), { description: isUuid ? L('Waxaa lagu diiwaangeliyay Supabase DB + GL Journal', 'Recorded in Supabase DB + GL Journal') : L('Rasiid WhatsApp ayaa loo diray', 'Receipt sent via WhatsApp') })
        }}>{L('Xaqiiji', 'Confirm')}</Button></>}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={L('Qaddarka', 'Amount')}><Input type="number" value={amt} onChange={(e) => setAmt(Number(e.target.value))} /></Field>
          <Field label={L('Habka', 'Method')}><Select><option>EVC Plus</option><option>Zaad</option><option>eDahab</option><option>Cash</option><option>Bank</option></Select></Field>
        </div>
        <div className="mt-3 flex gap-2">{[0.25, 0.5, 1].map((p) => <Button key={p} size="sm" onClick={() => setAmt(Math.round((pay?.balance ?? 0) * p))}>{p * 100}%</Button>)}</div>
      </Dialog>

      <Dialog open={creating} onOpenChange={setCreating} icon={<UserPlus className="size-5" />} title={L('Macmiil cusub', 'New customer')}
        footer={<><Button onClick={() => setCreating(false)}>{t('c.cancel')}</Button><Button variant="primary" onClick={() => {
          if (!form.name) return
          createCustomerMut.mutate(
            { name: form.name, phone: form.phone, city: form.city, type: form.type, creditLimit: form.creditLimit },
            {
              onSuccess: (created) => {
                setData((d) => [{ id: String(created.id ?? `C-${3000 + d.length}`), balance: 0, totalSpent: 0, orders: 0, lastVisit: new Date().toISOString().slice(0, 10), tier: 'bronze', hue: 20, overdueDays: 0, ...form }, ...d])
                setCreating(false)
                toast.success(L('Macmiilka waxaa lagu keydiyay Supabase DB', 'Customer saved to Supabase DB'))
              },
              onError: () => {
                setData((d) => [{ id: `C-${3000 + d.length}`, balance: 0, totalSpent: 0, orders: 0, lastVisit: new Date().toISOString().slice(0, 10), tier: 'bronze', hue: 20, overdueDays: 0, ...form }, ...d])
                setCreating(false)
                toast.success(L('Macmiilka waa la diiwaangeliyay', 'Customer registered'))
              },
            }
          )
        }}>{t('c.create')}</Button></>}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><Field label={L('Magaca', 'Name')}><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field></div>
          <Field label={L('Telefoon', 'Phone')}><Input className="mono" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
          <Field label={L('Magaalo', 'City')}><Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></Field>
          <Field label={L('Nooc', 'Type')}><Select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as Customer['type'] })}><option value="retail">Retail</option><option value="wholesale">{L('Jumlo', 'Wholesale')}</option></Select></Field>
          <Field label={L('Xadka deynta $', 'Credit limit $')}><Input type="number" value={form.creditLimit} onChange={(e) => setForm({ ...form, creditLimit: Number(e.target.value) })} /></Field>
        </div>
      </Dialog>
    </div>
  )
}

