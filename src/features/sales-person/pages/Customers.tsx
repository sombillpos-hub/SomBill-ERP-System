import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { toast } from 'sonner'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Users, UserPlus, HandCoins, AlarmClock, Gauge, Search, Phone, MessageCircle, PackagePlus, FileText, MapPin, StickyNote, CalendarPlus, ShieldCheck, Star, Building2, LayoutGrid, List } from 'lucide-react'
import type { ColumnDef } from '@tanstack/react-table'
import { PageHeader, KpiCard, Card, CardHeader, ChartTooltip, Tilt3D } from '@sales/components/three'
import { CreditGauge } from '@sales/components/three/sales'
import { DataTable } from '@sales/components/ui/data-table'
import { Dialog, SideSheet } from '@sales/components/ui/overlays'
import { Avatar, Badge, Button, Field, Input, Meter, PillTabs, Select, StatusBadge, Textarea } from '@sales/components/ui/primitives'
import { OrderBuilder } from '@sales/components/sales/OrderBuilder'
import { WhatsAppSend } from '@sales/components/sales/Proforma'
import { useSales } from '@sales/store/sales'
import { ME, STAGE_META, TODAY, dayStr, type CrmCustomer, type Stage } from '@sales/data/sales'
import { useL, useT } from '@sales/i18n'
import { cn, fmtUSD } from '@sales/lib/utils'

const schema = z.object({
  name: z.string().min(3, 'Min 3'),
  contact: z.string().min(3, 'Min 3'),
  phone: z.string().regex(/^\+?252\s?6\d[\s\d]{7,10}$/, '+252 6X XXX XXXX'),
  city: z.string().min(2),
  creditLimit: z.number().min(0).max(ME.creditApproveUpTo * 10),
  terms: z.enum(['cash', 'net15', 'net30', 'net45']),
})
type Form = z.infer<typeof schema>

export default function CustomersPage() {
  const L = useL()
  const t = useT()
  const [sp, setSp] = useSearchParams()
  const { customers, orders, quotes, addCustomer, addNote, addFollowUp, setCreditLimit } = useSales()
  const [q, setQ] = useState('')
  const [stage, setStage] = useState<'all' | Stage>('all')
  const [view, setView] = useState<'cards' | 'table'>('cards')
  const [sel, setSel] = useState<string | null>(null)
  const [add, setAdd] = useState(false)
  const [builder, setBuilder] = useState<{ mode: 'order' | 'quote'; cid: string } | null>(null)
  const [wa, setWa] = useState<{ cid: string; tpl: 'debt' | 'new_prices' } | null>(null)
  const [note, setNote] = useState('')
  const [limitReq, setLimitReq] = useState(0)

  useEffect(() => {
    if (sp.get('new')) { setAdd(true); sp.delete('new'); setSp(sp, { replace: true }) }
    const id = sp.get('id'); if (id) { setSel(id); sp.delete('id'); setSp(sp, { replace: true }) }
  }, [sp, setSp])

  const c = customers.find((x) => x.id === sel) ?? null
  const list = customers.filter((x) => (stage === 'all' || x.stage === stage) && `${x.name} ${x.contact} ${x.phone} ${x.city}`.toLowerCase().includes(q.toLowerCase()))
  const receivable = customers.reduce((a, x) => a + x.balance, 0)
  const over30 = customers.filter((x) => x.overdueDays > 30)
  const util = Math.round((customers.filter((x) => x.creditLimit).reduce((a, x) => a + x.balance / x.creditLimit, 0) / Math.max(1, customers.filter((x) => x.creditLimit).length)) * 100)
  const aging = useMemo(() => [...customers].filter((x) => x.balance > 0).sort((a, b) => b.balance - a.balance).slice(0, 8).map((x) => ({ n: x.name.split(' ')[0], a: x.aging[0], b: x.aging[1], c: x.aging[2], d: x.aging[3] })), [customers])

  const { register, handleSubmit, reset, formState: { errors } } = useForm<Form>({ resolver: zodResolver(schema), defaultValues: { name: '', contact: '', phone: '+252 61 ', city: 'Mogadishu', creditLimit: 0, terms: 'cash' } })
  const onCreate = handleSubmit((v) => {
    const id = `C-${2100 + customers.length}`
    addCustomer({ id, ...v, balance: 0, totalSpent: 0, orders: 0, lastOrder: TODAY, tier: 'bronze', hue: Math.round(Math.random() * 40), overdueDays: 0, stage: 'lead', aging: [0, 0, 0, 0], tags: ['New'], notes: [{ date: TODAY, text: 'Account opened by sales person.', by: ME.name }], score: 50, creditLimit: Math.min(v.creditLimit, ME.creditApproveUpTo) })
    if (v.creditLimit > ME.creditApproveUpTo) toast.warning(L('Xadka deynta ka badan $3,000 → maamulaha ayaa ansixinaya', 'Credit above $3,000 → sent to manager for approval'))
    toast.success(L('Macmiil cusub waa la diiwaangeliyay ✓', 'Customer registered ✓'), { description: `${id} · ${v.name}` })
    setAdd(false); reset(); setSel(id)
  })

  const cols = useMemo<ColumnDef<CrmCustomer, any>[]>(() => [
    { accessorKey: 'name', header: L('Macmiil', 'Customer'), cell: ({ row }) => <div className="flex items-center gap-2.5"><Avatar name={row.original.name} hue={row.original.hue} size={32} /><div className="min-w-0"><div className="truncate font-medium">{row.original.name}</div><div className="text-[11px] text-muted">{row.original.contact} · {row.original.city}</div></div></div> },
    { accessorKey: 'stage', header: 'Stage', cell: ({ getValue }) => <Badge tone={STAGE_META[getValue() as Stage].tone}>{L(STAGE_META[getValue() as Stage].so, STAGE_META[getValue() as Stage].en)}</Badge> },
    { accessorKey: 'totalSpent', header: L('Wadarta iibka', 'Lifetime'), cell: ({ getValue }) => <span className="mono">{fmtUSD(getValue())}</span> },
    { accessorKey: 'balance', header: L('Deyn', 'Balance'), cell: ({ row }) => <div className="w-28"><span className={cn('mono text-sm font-bold', row.original.overdueDays > 30 && 'text-danger')}>{fmtUSD(row.original.balance)}</span><Meter value={row.original.balance} max={row.original.creditLimit || 1} height={4} tone={row.original.balance > row.original.creditLimit * 0.8 ? 'danger' : 'brand'} /></div> },
    { accessorKey: 'overdueDays', header: L('Dib u dhac', 'Overdue'), cell: ({ getValue }) => getValue() ? <Badge tone="danger">{getValue()}d</Badge> : <span className="text-muted">—</span> },
    { accessorKey: 'score', header: 'Score', cell: ({ getValue }) => <span className="mono">{getValue()}</span> },
    { accessorKey: 'lastOrder', header: L('Dalabkii u dambeeyay', 'Last order'), cell: ({ getValue }) => <span className="mono text-xs">{getValue()}</span> },
  ], [L])

  const cOrders = c ? orders.filter((o) => o.customerId === c.id) : []
  const cQuotes = c ? quotes.filter((x) => x.customerId === c.id) : []

  return (
    <div className="space-y-6">
      <PageHeader crumbs={['Sales', t('g.outreach'), t('nav.customers')]} title={t('nav.customers')} icon={<Users />}
        subtitle={L('Macaamiisha jumlada — xadka deynta, deymaha (aging), qoraallo, dabagal iyo WhatsApp hal meel.', 'Your wholesale accounts — credit limits, debt aging, notes, follow-ups and WhatsApp in one place.')}
        actions={<><PillTabs id="cv" size="sm" value={view} onChange={setView} items={[{ value: 'cards', label: '', icon: <LayoutGrid /> }, { value: 'table', label: '', icon: <List /> }]} /><Button variant="primary" onClick={() => setAdd(true)}><UserPlus />{L('Macmiil cusub', 'New customer')}</Button></>} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard index={0} label={L('Akoonnada jumlada', 'Wholesale accounts')} value={customers.length} icon={<Building2 />} foot={`${customers.filter((x) => x.stage === 'vip').length} VIP · ${customers.filter((x) => x.stage === 'lead').length} leads`} />
        <KpiCard index={1} label={L('Deymaha (AR)', 'Receivables (AR)')} value={receivable} format={(n) => fmtUSD(n)} icon={<HandCoins />} tone="c-warning" delta={-3.6} />
        <KpiCard index={2} label={L('Dib u dhac 30+', 'Overdue 30+ days')} value={over30.reduce((a, x) => a + x.balance, 0)} format={(n) => fmtUSD(n)} icon={<AlarmClock />} tone="c-danger" foot={`${over30.length} ${L('macmiil', 'customers')}`} />
        <KpiCard index={3} label={L('Isticmaalka deynta', 'Credit utilisation')} value={util} format={(n) => `${Math.round(n)}%`} icon={<Gauge />} tone="c-info" foot={<Meter value={util} tone={util > 75 ? 'danger' : 'brand'} />} />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Input icon={<Search />} className="w-full max-w-xs" placeholder={L('Raadi magac, taleefan, magaalo…', 'Search name, phone, city…')} value={q} onChange={(e) => setQ(e.target.value)} />
        <PillTabs id="cs" value={stage} onChange={setStage} className="flex-wrap" items={[{ value: 'all', label: t('c.all'), count: customers.length }, ...(Object.keys(STAGE_META) as Stage[]).map((s) => ({ value: s, label: L(STAGE_META[s].so, STAGE_META[s].en), count: customers.filter((x) => x.stage === s).length }))]} />
      </div>

      {view === 'table' ? <DataTable data={list} columns={cols} onRowClick={(r) => setSel(r.id)} exportName="crm-customers" /> : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4" style={{ perspective: 1400 }}>
          <AnimatePresence>
            {list.map((x, i) => (
              <motion.div key={x.id} layout initial={{ opacity: 0, rotateX: -30, y: 20 }} animate={{ opacity: 1, rotateX: 0, y: 0 }} exit={{ opacity: 0 }} transition={{ delay: Math.min(i, 12) * 0.035 }}>
                <Tilt3D max={7}>
                  <div onClick={() => setSel(x.id)} className={cn('slab relative h-full cursor-pointer overflow-hidden p-5', x.stage === 'at_risk' && 'ring-1 ring-danger/40')}>
                    <div className="pointer-events-none absolute -right-10 -top-10 size-36 rounded-full opacity-30 blur-2xl" style={{ background: `radial-gradient(circle, hsl(${x.hue} 90% 55%), transparent 70%)` }} />
                    <div className="relative flex items-start gap-3" style={{ transform: 'translateZ(36px)' }}>
                      <Avatar name={x.name} hue={x.hue} size={46} ring={x.stage === 'vip'} />
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-semibold">{x.name}</div>
                        <div className="flex items-center gap-1 truncate text-[11px] text-muted"><MapPin className="size-3" />{x.city} · {x.contact}</div>
                        <div className="mt-1.5 flex flex-wrap gap-1"><Badge tone={STAGE_META[x.stage].tone}>{L(STAGE_META[x.stage].so, STAGE_META[x.stage].en)}</Badge>{x.tier === 'gold' && <Badge tone="warning"><Star className="size-3" />Gold</Badge>}</div>
                      </div>
                      <div className="text-right"><div className="mono text-lg font-black" style={{ color: x.score > 70 ? 'var(--success)' : x.score > 45 ? 'var(--warning)' : 'var(--danger)' }}>{x.score}</div><div className="text-[9px] uppercase tracking-wider text-muted">score</div></div>
                    </div>
                    <div className="relative mt-4 grid grid-cols-2 gap-2" style={{ transform: 'translateZ(24px)' }}>
                      <div className="rounded-xl bg-surface-3 p-2"><div className="text-[9px] uppercase tracking-wider text-muted">{L('Deyn', 'Balance')}</div><div className={cn('mono text-sm font-bold', x.overdueDays > 30 && 'text-danger')}>{fmtUSD(x.balance)}</div></div>
                      <div className="rounded-xl bg-surface-3 p-2"><div className="text-[9px] uppercase tracking-wider text-muted">{L('Xad', 'Limit')}</div><div className="mono text-sm font-bold">{x.creditLimit ? fmtUSD(x.creditLimit) : L('Cash', 'Cash')}</div></div>
                    </div>
                    <div className="relative mt-2"><Meter value={x.balance} max={x.creditLimit || 1} height={6} tone={x.balance > x.creditLimit * 0.8 ? 'danger' : x.balance > x.creditLimit * 0.5 ? 'warning' : 'success'} /></div>
                    <div className="relative mt-2 flex items-center justify-between text-[11px] text-muted">
                      <span>{x.orders} {L('dalab', 'orders')} · {fmtUSD(x.totalSpent / 1000, 0)}k</span>
                      {x.overdueDays > 0 ? <span className="font-bold text-danger">{x.overdueDays}d {L('dib u dhac', 'overdue')}</span> : <span className="text-success">✓ {L('waqtigeeda', 'on time')}</span>}
                    </div>
                    <div className="relative mt-3 flex gap-1.5" onClick={(e) => e.stopPropagation()}>
                      <Button size="sm" variant="primary" className="flex-1" onClick={() => setBuilder({ mode: 'order', cid: x.id })}><PackagePlus />{L('Dalab', 'Order')}</Button>
                      <Button size="sm" onClick={() => setBuilder({ mode: 'quote', cid: x.id })}><FileText /></Button>
                      <Button size="sm" onClick={() => setWa({ cid: x.id, tpl: x.balance > 0 ? 'debt' : 'new_prices' })}><MessageCircle /></Button>
                      <a href={`tel:${x.phone.replace(/\s/g, '')}`}><Button size="sm"><Phone /></Button></a>
                    </div>
                  </div>
                </Tilt3D>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      <Card>
        <CardHeader title={L('Da’da deymaha (Aging)', 'Receivables aging')} subtitle={L('Macaamiisha ugu deynta badan · maalmo', 'Top balances by age bucket · days')} icon={<AlarmClock />} />
        <div className="h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={aging} margin={{ left: -10, right: 8, top: 10 }}>
              <CartesianGrid vertical={false} /><XAxis dataKey="n" axisLine={false} tickLine={false} /><YAxis axisLine={false} tickLine={false} tickFormatter={(v) => `$${v / 1000}k`} />
              <Tooltip content={<ChartTooltip money />} />
              <Bar dataKey="a" stackId="s" name="0–30" fill="#22D39A" />
              <Bar dataKey="b" stackId="s" name="31–60" fill="#FFB547" />
              <Bar dataKey="c" stackId="s" name="61–90" fill="#F36A19" />
              <Bar dataKey="d" stackId="s" name="90+" fill="#BC0007" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* detail */}
      <SideSheet open={!!c} onOpenChange={(v) => !v && setSel(null)} width={640} title={c?.name ?? ''} subtitle={c ? `${c.id} · ${c.contact} · ${c.phone}` : ''}
        footer={c && <div className="flex w-full flex-wrap gap-2">
          <Button variant="primary" onClick={() => setBuilder({ mode: 'order', cid: c.id })}><PackagePlus />{L('Dalab', 'Order')}</Button>
          <Button onClick={() => setBuilder({ mode: 'quote', cid: c.id })}><FileText />{L('Qiimo-sheeg', 'Quote')}</Button>
          <Button onClick={() => setWa({ cid: c.id, tpl: c.balance > 0 ? 'debt' : 'new_prices' })}><MessageCircle />WhatsApp</Button>
        </div>}>
        {c && (
          <div className="space-y-5">
            <div className="grid items-center gap-4 rounded-2xl border border-line bg-surface-3 p-4 sm:grid-cols-[200px_1fr]">
              <CreditGauge used={c.balance} limit={c.creditLimit} size={190} />
              <div className="space-y-1.5 text-sm">
                <div className="flex flex-wrap gap-1">{c.tags.map((x) => <Badge key={x} tone="neutral">{x}</Badge>)}</div>
                <div className="flex justify-between"><span className="text-muted">{L('Shuruud', 'Terms')}</span><span className="mono uppercase">{c.terms}</span></div>
                <div className="flex justify-between"><span className="text-muted">{L('Wadarta iibka', 'Lifetime')}</span><span className="mono">{fmtUSD(c.totalSpent)}</span></div>
                <div className="flex justify-between"><span className="text-muted">{L('Dalabyo', 'Orders')}</span><span className="mono">{c.orders}</span></div>
                <div className="flex justify-between"><span className="text-muted">{L('Dib u dhac', 'Overdue')}</span><span className={cn('mono', c.overdueDays && 'text-danger')}>{c.overdueDays}d</span></div>
              </div>
            </div>
            <div>
              <div className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">Aging</div>
              <div className="flex h-8 overflow-hidden rounded-xl shadow-[0_3px_0_var(--slab-edge)]">
                {c.aging.map((v, i) => v > 0 && <div key={i} className="mono grid place-items-center text-[10px] font-bold text-white" style={{ width: `${(v / Math.max(1, c.balance)) * 100}%`, background: ['#22D39A', '#FFB547', '#F36A19', '#BC0007'][i] }}>{fmtUSD(v)}</div>)}
                {c.balance === 0 && <div className="grid flex-1 place-items-center bg-success/15 text-xs font-semibold text-success">{L('Deyn ma leh ✓', 'No balance ✓')}</div>}
              </div>
              <div className="mt-1 flex justify-between text-[10px] text-muted"><span>0–30</span><span>31–60</span><span>61–90</span><span>90+</span></div>
            </div>
            <div className="rounded-2xl border border-line bg-surface-3 p-4">
              <div className="mb-2 flex items-center gap-2 font-semibold"><ShieldCheck className="size-4 text-accent" />{L('Codso kordhin xadka deynta', 'Request credit-limit change')}</div>
              <div className="flex gap-2"><Input type="number" placeholder={String(c.creditLimit + 2000)} value={limitReq || ''} onChange={(e) => setLimitReq(Number(e.target.value))} /><Button onClick={() => { if (limitReq <= ME.creditApproveUpTo) { setCreditLimit(c.id, limitReq); toast.success(L('Xadka waa la cusbooneysiiyay', 'Limit updated')) } else toast.warning(L('Codsiga waxaa loo diray maamulaha', 'Request sent to manager'), { description: `${c.name} → ${fmtUSD(limitReq)}` }); setLimitReq(0) }}>{L('Dir', 'Submit')}</Button></div>
              <div className="mt-1 text-[11px] text-muted">{L(`Waxaad si toos ah u ansixin kartaa ilaa ${fmtUSD(ME.creditApproveUpTo)}.`, `You can self-approve up to ${fmtUSD(ME.creditApproveUpTo)}.`)}</div>
            </div>
            <div>
              <div className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">{L('Dalabyada', 'Orders')} · {cOrders.length}</div>
              <div className="space-y-1.5">{cOrders.slice(0, 5).map((o) => <div key={o.id} className="flex items-center gap-3 rounded-xl bg-surface-3 px-3 py-2 text-sm"><span className="mono text-xs">{o.id}</span><span className="mono text-xs text-muted">{o.date}</span><span className="flex-1" /><StatusBadge status={o.payStatus} /><span className="mono w-20 text-right font-bold">{fmtUSD(o.total)}</span></div>)}{!cOrders.length && <div className="text-xs text-muted">—</div>}</div>
            </div>
            {cQuotes.length > 0 && <div><div className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">{L('Qiimo-sheegyo', 'Quotations')} · {cQuotes.length}</div><div className="space-y-1.5">{cQuotes.slice(0, 4).map((x) => <div key={x.id} className="flex items-center gap-3 rounded-xl bg-surface-3 px-3 py-2 text-sm"><span className="mono text-xs">{x.id}</span><span className="flex-1" /><StatusBadge status={x.status} /><span className="mono w-20 text-right font-bold">{fmtUSD(x.total)}</span></div>)}</div></div>}
            <div>
              <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted"><StickyNote className="size-3.5" />{L('Qoraallada & dabagalka', 'Notes & follow-ups')}</div>
              <Textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder={L('Ku qor wixii la isla gartay…', 'Log what was agreed…')} />
              <div className="mt-2 flex gap-2">
                <Button size="sm" variant="primary" disabled={!note} onClick={() => { addNote(c.id, note, ME.name); setNote(''); toast.success(L('Qoraal waa la kaydiyay', 'Note saved')) }}><StickyNote />{L('Kaydi qoraal', 'Save note')}</Button>
                <Button size="sm" onClick={() => { addFollowUp({ customerId: c.id, customer: c.name, kind: c.balance > 0 ? 'collect' : 'call', so: note || 'Wac macmiilka', en: note || 'Call customer', due: dayStr(-1), time: '10:00', amount: c.balance || undefined }); toast.success(L('Dabagal berri 10:00', 'Follow-up set for tomorrow 10:00')) }}><CalendarPlus />{L('Dabagal berri', 'Follow up tomorrow')}</Button>
              </div>
              <div className="mt-3 space-y-2 border-l-2 border-accent/30 pl-4">
                {c.notes.map((n, i) => <div key={i} className="relative"><span className="absolute -left-[21px] top-1.5 size-2.5 rounded-full bg-accent shadow-[0_0_8px_#FC8321]" /><div className="text-sm">{n.text}</div><div className="mono text-[10px] text-muted">{n.date} · {n.by}</div></div>)}
              </div>
            </div>
          </div>
        )}
      </SideSheet>

      <Dialog open={add} onOpenChange={setAdd} icon={<UserPlus className="size-5" />} title={L('Diiwaangeli macmiil jumlo', 'Register wholesale customer')} description={L('Xadka deynta ka badan $3,000 waxay u baahan tahay maamulaha.', 'Credit limits above $3,000 need manager approval.')}
        footer={<><Button variant="ghost" onClick={() => setAdd(false)}>{t('c.cancel')}</Button><Button variant="primary" onClick={onCreate}>{t('c.create')}</Button></>}>
        <form onSubmit={onCreate} className="grid gap-3 sm:grid-cols-2">
          <Field label={L('Magaca ganacsiga', 'Business name')} error={errors.name?.message}><Input {...register('name')} placeholder="Barwaaqo Shoes…" /></Field>
          <Field label={L('Qofka xiriirka', 'Contact person')} error={errors.contact?.message}><Input {...register('contact')} /></Field>
          <Field label={L('Taleefan / WhatsApp', 'Phone / WhatsApp')} error={errors.phone?.message}><Input className="mono" {...register('phone')} /></Field>
          <Field label={L('Magaalada', 'City')}><Select {...register('city')}>{['Mogadishu', 'Hargeisa', 'Garowe', 'Kismayo', 'Baidoa', 'Bosaso', 'Galkacyo', 'Beledweyne', 'Berbera', 'Jowhar'].map((x) => <option key={x}>{x}</option>)}</Select></Field>
          <Field label={L('Xadka deynta $', 'Credit limit $')} error={errors.creditLimit?.message}><Input type="number" {...register('creditLimit', { valueAsNumber: true })} /></Field>
          <Field label={L('Shuruudaha bixinta', 'Payment terms')}><Select {...register('terms')}><option value="cash">Cash</option><option value="net15">Net 15</option><option value="net30">Net 30</option><option value="net45">Net 45</option></Select></Field>
        </form>
      </Dialog>

      <OrderBuilder mode={builder?.mode ?? 'order'} open={!!builder} onOpenChange={(v) => !v && setBuilder(null)} customerId={builder?.cid} />
      <WhatsAppSend open={!!wa} onOpenChange={(v) => !v && setWa(null)} customerId={wa?.cid ?? null} tpl={wa?.tpl ?? 'debt'} />
    </div>
  )
}
