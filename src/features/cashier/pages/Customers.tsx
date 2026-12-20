import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { motion } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Users, UserPlus, Search, Phone, MapPin, ShoppingCart, Star, MessageCircle, Crown, Wallet } from 'lucide-react'
import { PageHeader, Tilt3D, KpiCard } from '@cashier/components/three'
import { SideSheet } from '@cashier/components/ui/overlays'
import { Avatar, Badge, Button, Field, Input, PillTabs, Select, StatusBadge } from '@cashier/components/ui/primitives'
import { usePos } from '@cashier/store/pos'
import { TODAY } from '@cashier/data/cashier'
import type { Customer } from '@cashier/data/mock'
import { useL, useT } from '@cashier/i18n'
import { cn, fmtUSD } from '@cashier/lib/utils'

const schema = z.object({
  name: z.string().min(3, 'Min 3'),
  phone: z.string().regex(/^\+?252\s?\d{2}\s?\d{3}\s?\d{4}$/, '+252 6X XXX XXXX'),
  city: z.string().min(2),
  type: z.enum(['retail', 'wholesale']),
  whatsapp: z.boolean(),
})
type FormV = z.infer<typeof schema>
const tierMeta = { gold: { e: '🥇', tone: 'warning' as const }, silver: { e: '🥈', tone: 'neutral' as const }, bronze: { e: '🥉', tone: 'brand' as const } }

export default function CustomersPage() {
  const L = useL()
  const t = useT()
  const nav = useNavigate()
  const [params, setParams] = useSearchParams()
  const { customers, sales, addCustomer, setCustomer } = usePos()
  const [q, setQ] = useState(params.get('q') ?? '')
  const [f, setF] = useState<'retail' | 'wholesale' | 'debt'>('retail')
  const [sel, setSel] = useState<Customer | null>(null)
  const [newOpen, setNewOpen] = useState(params.get('new') === '1')
  useEffect(() => { if (params.get('new') === '1') { setNewOpen(true); setParams({}, { replace: true }) } }, [params, setParams])
  const list = useMemo(() => customers.filter((c) => (f === 'debt' ? c.balance > 0 : c.type === f) && `${c.name} ${c.phone} ${c.id}`.toLowerCase().includes(q.toLowerCase())), [customers, f, q])
  const mine = sel ? sales.filter((s) => s.customerId === sel.id) : []
  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormV>({ resolver: zodResolver(schema), defaultValues: { name: '', phone: '+252 61 ', city: 'Mogadishu', type: 'retail', whatsapp: true } })
  const onSubmit = handleSubmit((v) => {
    const c = addCustomer({ name: v.name, phone: v.phone, city: v.city, type: v.type, creditLimit: 0 })
    toast.success(L('Macmiil cusub waa la diiwaangeliyay', 'Customer registered'), { description: `${c.id} · ${c.name}${v.whatsapp ? ' · WhatsApp ✓' : ''}` })
    setNewOpen(false); reset(); setSel(c)
  })
  const sellTo = (c: Customer) => { setCustomer(c.id); nav('/cashier/pos') }

  return (
    <div className="space-y-5">
      <PageHeader crumbs={['Cashier', t('g.ops'), t('nav.customers')]} title={t('nav.customers')} subtitle={L('Raadi, dooro ama diiwaangeli macmiil — kadibna si toos ah ugu iibi POS-ka.', 'Find, select or register a customer — then sell to them straight in the POS.')} icon={<Users />}
        actions={<Button variant="primary" onClick={() => setNewOpen(true)}><UserPlus />{L('Macmiil cusub', 'New customer')}</Button>} />
      <div className="grid gap-4 sm:grid-cols-3">
        <KpiCard index={0} label={L('Macaamiisha tafaariiqda', 'Retail customers')} value={customers.filter((c) => c.type === 'retail').length} icon={<Users />} />
        <KpiCard index={1} label={L('Booqasho maanta', 'Visited today')} value={customers.filter((c) => c.lastVisit === TODAY).length + 6} icon={<Star />} tone="c-warning" />
        <KpiCard index={2} label={L('Leh deyn', 'With balance due')} value={customers.filter((c) => c.balance > 0).length} icon={<Wallet />} tone="c-danger" />
      </div>
      <div className="slab flex flex-wrap items-center gap-3 !p-3">
        <Input icon={<Search />} className="min-w-[240px] flex-1" value={q} onChange={(e) => setQ(e.target.value)} placeholder={L('Magac, telefoon ama ID…', 'Name, phone or ID…')} />
        <PillTabs id="cf" value={f} onChange={setF} items={[{ value: 'retail', label: 'Retail', count: customers.filter((c) => c.type === 'retail').length }, { value: 'wholesale', label: L('Jumlo', 'Wholesale'), count: customers.filter((c) => c.type === 'wholesale').length }, { value: 'debt', label: L('Deyn', 'Owing'), count: customers.filter((c) => c.balance > 0).length }]} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {list.map((c, i) => (
          <motion.div key={c.id} initial={{ opacity: 0, y: 20, rotateX: -20 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ delay: Math.min(i, 12) * 0.03 }} style={{ transformPerspective: 900 }}>
            <Tilt3D max={8}>
              <div onClick={() => setSel(c)} className="slab group relative h-full cursor-pointer overflow-hidden !p-4">
                <div className="pointer-events-none absolute -right-10 -top-10 size-32 rounded-full opacity-40 blur-2xl" style={{ background: `hsl(${c.hue + 10} 90% 50%)` }} />
                <div className="relative flex items-center gap-3" style={{ transform: 'translateZ(30px)' }}>
                  <Avatar name={c.name} hue={c.hue} size={48} />
                  <div className="min-w-0 flex-1"><div className="truncate font-semibold">{c.name}</div><div className="mono truncate text-xs text-muted">{c.phone}</div></div>
                  <span className="text-xl">{tierMeta[c.tier].e}</span>
                </div>
                <div className="relative mt-4 grid grid-cols-3 gap-2 text-center" style={{ transform: 'translateZ(20px)' }}>
                  <div className="rounded-xl bg-surface-3 p-2"><div className="mono text-sm font-bold">{c.orders}</div><div className="text-[10px] text-muted">{L('Booqasho', 'Visits')}</div></div>
                  <div className="rounded-xl bg-surface-3 p-2"><div className="mono text-sm font-bold">{c.lastVisit.slice(5)}</div><div className="text-[10px] text-muted">{L('Ugu dambeyn', 'Last')}</div></div>
                  <div className={cn('rounded-xl p-2', c.balance > 0 ? 'bg-danger/10' : 'bg-surface-3')}><div className={cn('mono text-sm font-bold', c.balance > 0 && 'text-danger')}>{fmtUSD(c.balance)}</div><div className="text-[10px] text-muted">{L('Deyn', 'Owes')}</div></div>
                </div>
                <Button size="sm" variant="primary" className="relative mt-3 w-full opacity-90 group-hover:opacity-100" onClick={(e) => { e.stopPropagation(); sellTo(c) }}><ShoppingCart />{L('U iibi', 'Sell to')}</Button>
              </div>
            </Tilt3D>
          </motion.div>
        ))}
      </div>

      <SideSheet open={newOpen} onOpenChange={setNewOpen} title={L('Diiwaangeli macmiil cusub', 'Register new customer')} subtitle={L('Xogta macmiilka waxay ka caawisaa rasiidka WhatsApp iyo dallacaadka.', 'Customer details power WhatsApp receipts and loyalty.')}
        footer={<><Button variant="ghost" onClick={() => setNewOpen(false)}>{t('c.cancel')}</Button><Button variant="primary" onClick={onSubmit}><UserPlus />{L('Diiwaangeli', 'Register')}</Button></>}>
        <form onSubmit={onSubmit} className="space-y-4">
          <Field label={L('Magaca buuxa', 'Full name')} error={errors.name?.message}><Input {...register('name')} placeholder="Faadumo Cali Warsame" /></Field>
          <Field label={L('Telefoon', 'Phone')} error={errors.phone?.message} hint="+252 6X XXX XXXX"><Input icon={<Phone />} className="mono" {...register('phone')} /></Field>
          <Field label={L('Magaalada', 'City')}><Select {...register('city')}>{['Mogadishu', 'Hargeisa', 'Garowe', 'Kismayo', 'Baidoa', 'Bosaso'].map((c) => <option key={c}>{c}</option>)}</Select></Field>
          <Field label={L('Nooca', 'Type')} hint={L('Macmiil jumlo waxaa ansixiya Sales/Manager; xad deyn ma dejin kartid.', 'Wholesale accounts are approved by Sales/Manager; you cannot set credit limits.')}><Select {...register('type')}><option value="retail">Retail</option><option value="wholesale">{L('Jumlo (codsi)', 'Wholesale (request)')}</option></Select></Field>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="size-4 accent-[#E94312]" {...register('whatsapp')} /><MessageCircle className="size-4 text-success" />{L('Oggolaaday rasiidyada WhatsApp', 'Opted in to WhatsApp receipts')}</label>
        </form>
      </SideSheet>

      <SideSheet open={!!sel} onOpenChange={(v) => !v && setSel(null)} title={sel?.name} subtitle={sel && `${sel.id} · ${sel.type}`}
        footer={sel && <Button variant="primary" onClick={() => sellTo(sel)}><ShoppingCart />{L('Bilow iib', 'Start sale')}</Button>}>
        {sel && (
          <div className="space-y-5">
            <div className="flex items-center gap-4"><Avatar name={sel.name} hue={sel.hue} size={72} ring /><div><Badge tone={tierMeta[sel.tier].tone}><Crown className="size-3" />{sel.tier.toUpperCase()}</Badge><div className="mono mt-2 flex items-center gap-1.5 text-sm"><Phone className="size-3.5 text-accent" />{sel.phone}</div><div className="flex items-center gap-1.5 text-sm text-muted"><MapPin className="size-3.5" />{sel.city}</div></div></div>
            <div className="grid grid-cols-3 gap-2 text-center">
              {[[L('Booqasho', 'Visits'), sel.orders], [L('Wadar iib', 'Purchases'), fmtUSD(sel.totalSpent)], [L('Deyn', 'Balance'), fmtUSD(sel.balance)]].map(([l, v]) => <div key={String(l)} className="rounded-2xl bg-surface-3 p-3"><div className="mono font-bold">{v}</div><div className="text-[10px] text-muted">{l}</div></div>)}
            </div>
            {sel.balance > 0 && <div className="rounded-2xl border border-danger/30 bg-danger/10 p-3 text-sm">{L('Macmiilkan wuxuu leeyahay deyn. Lacag-qaadashada deynta waxaa sameeya Xisaabiyaha / Maamulaha.', 'This customer has a balance due. Debt collection is handled by the Accountant / Manager.')}</div>}
            <div>
              <div className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">{L('Iibkayga macmiilkan', 'My sales to this customer')}</div>
              <div className="space-y-1.5">
                {mine.slice(0, 8).map((s) => <div key={s.id} className="flex items-center gap-3 rounded-xl border border-line p-2.5"><span>{s.lines[0]!.emoji}</span><div className="flex-1"><div className="mono text-xs font-bold">{s.id}</div><div className="text-[11px] text-muted">{s.date}</div></div><StatusBadge status={s.status} /><span className="mono text-sm font-bold">{fmtUSD(s.total, 2)}</span></div>)}
                {!mine.length && <div className="py-6 text-center text-sm text-muted">{L('Weli iib kuma samayn', 'No sales by you yet')}</div>}
              </div>
            </div>
          </div>
        )}
      </SideSheet>
    </div>
  )
}
