import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import type { ColumnDef } from '@tanstack/react-table'
import { PackagePlus, ShieldAlert, Truck, Wallet, Boxes, FileText, MessageCircle, Repeat2, XCircle, CheckCircle2, PackageCheck, ClipboardList, Banknote, Coins, ArrowRight } from 'lucide-react'
import { PageHeader, KpiCard, Card } from '@sales/components/three'
import { CartonStack } from '@sales/components/three/sales'
import { DataTable } from '@sales/components/ui/data-table'
import { SideSheet } from '@sales/components/ui/overlays'
import { Avatar, Badge, Button, Field, Input, Meter, PillTabs, Select, StatusBadge } from '@sales/components/ui/primitives'
import { OrderBuilder } from '@sales/components/sales/OrderBuilder'
import { DocDialog } from '@sales/components/sales/DocDialog'
import { WhatsAppSend, type DocData } from '@sales/components/sales/Proforma'
import { orderDoc } from '@sales/components/sales/toDoc'
import { useSales } from '@sales/store/sales'
import { TIERS, TODAY, type OrderLine, type OrderStatus, type WOrder } from '@sales/data/sales'
import { branchName, payMeta, type PayMethod } from '@sales/data/mock'
import { useL, useT } from '@sales/i18n'
import { cn, fmtUSD } from '@sales/lib/utils'

const FLOW: OrderStatus[] = ['pending_approval', 'confirmed', 'picking', 'dispatched', 'delivered']

export default function WholesalePage() {
  const L = useL()
  const t = useT()
  const nav = useNavigate()
  const [sp, setSp] = useSearchParams()
  const { orders, customers, setOrderStatus, recordPayment } = useSales()
  const [tab, setTab] = useState<'all' | OrderStatus>('all')
  const [builder, setBuilder] = useState(false)
  const [repeat, setRepeat] = useState<{ cid: string; lines: OrderLine[] } | null>(null)
  const [sel, setSel] = useState<string | null>(null)
  const [doc, setDoc] = useState<DocData | null>(null)
  const [wa, setWa] = useState(false)
  const [payAmt, setPayAmt] = useState(0)
  const [payM, setPayM] = useState<PayMethod>('evc')

  useEffect(() => {
    if (sp.get('new')) { setBuilder(true); sp.delete('new'); setSp(sp, { replace: true }) }
    const id = sp.get('id'); if (id) { setSel(id); sp.delete('id'); setSp(sp, { replace: true }) }
  }, [sp, setSp])

  const o = orders.find((x) => x.id === sel) ?? null
  const month = orders.filter((x) => x.date.slice(0, 7) === TODAY.slice(0, 7) && x.status !== 'cancelled')
  const list = tab === 'all' ? orders : orders.filter((x) => x.status === tab)
  const count = (s: OrderStatus) => orders.filter((x) => x.status === s).length

  const cols = useMemo<ColumnDef<WOrder, any>[]>(() => [
    { accessorKey: 'id', header: L('Dalab', 'Order'), cell: ({ row }) => <div><div className="mono font-semibold">{row.original.id}</div><div className="mono text-[11px] text-muted">{row.original.date}</div></div> },
    { accessorKey: 'customer', header: L('Macmiil', 'Customer'), cell: ({ row }) => <div className="flex items-center gap-2.5"><Avatar name={row.original.customer} hue={customers.find((c) => c.id === row.original.customerId)?.hue ?? 10} size={32} /><div className="min-w-0"><div className="truncate font-medium">{row.original.customer}</div><div className="text-[11px] text-muted">{row.original.fromQuote ? `← ${row.original.fromQuote}` : branchName(row.original.branch)}</div></div></div> },
    { id: 'ctn', header: L('Kartoon', 'Cartons'), accessorFn: (r) => r.lines.reduce((a, l) => a + Math.floor(l.qty / l.cartonQty), 0), cell: ({ getValue }) => <span className="mono flex items-center gap-1.5"><Boxes className="size-3.5 text-accent" />{getValue()}</span> },
    { accessorKey: 'total', header: L('Wadar', 'Total'), cell: ({ getValue }) => <span className="mono font-bold">{fmtUSD(getValue(), 2)}</span> },
    { id: 'pay', header: L('Lacag', 'Payment'), accessorFn: (r) => r.paid / r.total, cell: ({ row }) => <div className="w-28"><div className="mb-1 flex justify-between text-[10px]"><StatusBadge status={row.original.payStatus} /></div><Meter value={row.original.paid} max={row.original.total} tone={row.original.payStatus === 'paid' ? 'success' : row.original.payStatus === 'partial' ? 'warning' : 'danger'} height={5} /></div> },
    { accessorKey: 'method', header: L('Hab', 'Method'), cell: ({ getValue }) => <span className="text-xs" style={{ color: payMeta[getValue() as PayMethod].color }}>● {payMeta[getValue() as PayMethod].label}</span> },
    { accessorKey: 'status', header: t('c.status'), cell: ({ getValue }) => <StatusBadge status={getValue()} /> },
    { accessorKey: 'commission', header: L('Komishan', 'Comm.'), cell: ({ getValue }) => <span className="mono text-success">+{fmtUSD(getValue(), 2)}</span> },
  ], [L, t, customers])

  const doPay = () => {
    if (!o || payAmt <= 0) return
    recordPayment(o.id, payAmt, payM)
    toast.success(L('Lacag-bixinta waa la diiwaangeliyay', 'Payment recorded'), { description: `${o.id} · ${fmtUSD(payAmt, 2)} · ${payMeta[payM].label}` })
    setPayAmt(0)
  }

  return (
    <div className="space-y-6">
      <PageHeader crumbs={['Sales', t('g.selling'), t('nav.wholesale')]} title={t('nav.wholesale')} icon={<PackagePlus />}
        subtitle={L('Samee dalabyo jumlo ah oo leh qiimaha kartoonka & bulk, xadka deynta, iyo ansixinta maamulaha.', 'Build wholesale orders with carton & bulk pricing, credit-limit checks and manager approval.')}
        actions={<><Button onClick={() => nav('/sales/price-list')}><ClipboardList />{L('Liiska qiimaha', 'Price list')}</Button><Button variant="primary" onClick={() => setBuilder(true)}><PackagePlus />{L('Dalab cusub', 'New order')}</Button></>} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard index={0} label={L('Dalabyada bishan', 'Orders this month')} value={month.length} icon={<PackagePlus />} delta={6.3} />
        <KpiCard index={1} label={L('Qiimaha bishan', 'Value this month')} value={month.reduce((a, x) => a + x.total, 0)} format={(n) => fmtUSD(n)} icon={<Banknote />} tone="c-success" delta={11.8} />
        <KpiCard index={2} label={L('Sugaya ansixin', 'Awaiting approval')} value={count('pending_approval')} icon={<ShieldAlert />} tone="c-warning" foot={L('Maamulaha ayaa go’aamin doona', 'Manager decides in real-time')} />
        <KpiCard index={3} label={L('Jidka ku jira', 'In fulfilment')} value={count('confirmed') + count('picking') + count('dispatched')} icon={<Truck />} tone="c-info" foot={`${count('dispatched')} ${L('baabuurka saaran', 'on the truck')}`} />
      </div>

      <Card className="!p-4">
        <div className="grid gap-4 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[.18em] text-muted">{L('Heerarka qiimaha jumlada', 'Wholesale price tiers')}</div>
            <div className="mt-2 grid grid-cols-2 gap-2 lg:grid-cols-4">
              {TIERS.map((x, i) => (
                <motion.div key={x.key} initial={{ opacity: 0, rotateX: -40 }} animate={{ opacity: 1, rotateX: 0 }} transition={{ delay: i * 0.08 }} className="rounded-2xl border border-line bg-surface-3 p-3" style={{ transformPerspective: 600 }}>
                  <div className="text-xs font-semibold">{L(x.so, x.en)}</div>
                  <div className="mono mt-1 text-2xl font-black text-accent">{x.off ? `−${Math.round(x.off * 100)}%` : L('Saldhig', 'Base')}</div>
                  <div className="text-[10px] text-muted">{x.minCartons ? `≥ ${x.minCartons} ${L('kartoon / alaab', 'cartons / SKU')}` : L('Qiimaha jumlada', 'Wholesale list price')}</div>
                </motion.div>
              ))}
            </div>
          </div>
          <div className="hidden w-48 md:block"><CartonStack count={14} size={24} label={L('Qiimuhu wuu dhacaa marka kartoonku bataan', 'More cartons → lower unit price')} /></div>
        </div>
      </Card>

      <PillTabs id="wo" value={tab} onChange={setTab} className="flex-wrap" items={[
        { value: 'all', label: t('c.all'), count: orders.length },
        { value: 'pending_approval', label: L('Ansixin', 'Approval'), count: count('pending_approval') },
        { value: 'confirmed', label: L('La xaqiijiyay', 'Confirmed'), count: count('confirmed') },
        { value: 'picking', label: L('Diyaarin', 'Picking'), count: count('picking') },
        { value: 'dispatched', label: L('La diray', 'Dispatched'), count: count('dispatched') },
        { value: 'delivered', label: L('Gaaray', 'Delivered'), count: count('delivered') },
        { value: 'cancelled', label: L('La joojiyay', 'Cancelled'), count: count('cancelled') },
      ]} />
      <DataTable data={list} columns={cols} onRowClick={(r) => setSel(r.id)} exportName="wholesale-orders" searchPlaceholder={L('Raadi dalab ama macmiil…', 'Search order or customer…')} />

      <SideSheet open={!!o} onOpenChange={(v) => !v && setSel(null)} width={620} title={o?.id ?? ''} subtitle={o ? `${o.customer} · ${o.date}` : ''}
        footer={o && <div className="flex w-full flex-wrap gap-2">
          <Button onClick={() => setDoc(orderDoc(o, customers))}><FileText />{L('Dukumentiga', 'Document')}</Button>
          <Button onClick={() => setWa(true)}><MessageCircle />WhatsApp</Button>
          <Button onClick={() => { setRepeat({ cid: o.customerId, lines: o.lines }); setSel(null) }}><Repeat2 />{L('Ku celi', 'Repeat')}</Button>
          <span className="flex-1" />
          {!['delivered', 'cancelled'].includes(o.status) && <Button variant="danger" onClick={() => { setOrderStatus(o.id, 'cancelled'); toast(L('Dalabka waa la joojiyay', 'Order cancelled')) }}><XCircle />{L('Jooji', 'Cancel')}</Button>}
        </div>}>
        {o && (
          <div className="space-y-5">
            {/* status track */}
            <div className="rounded-2xl border border-line bg-surface-3 p-4">
              <div className="flex items-center justify-between">
                {FLOW.map((s, i) => {
                  const idx = FLOW.indexOf(o.status)
                  const done = o.status !== 'cancelled' && idx >= i
                  const Icon = [ShieldAlert, CheckCircle2, ClipboardList, Truck, PackageCheck][i]!
                  return (
                    <div key={s} className="flex flex-1 items-center last:flex-none">
                      <motion.div initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ delay: i * 0.08 }} className={cn('cube size-10 shrink-0 [&_svg]:size-4', done ? (i === 4 ? 'c-success' : '') : 'opacity-30 grayscale')}><Icon /></motion.div>
                      {i < FLOW.length - 1 && <div className="mx-1 h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2"><motion.div initial={{ width: 0 }} animate={{ width: done && idx > i ? '100%' : '0%' }} transition={{ delay: 0.2 + i * 0.15 }} className="h-full bg-brand-gradient" /></div>}
                    </div>
                  )
                })}
              </div>
              <div className="mt-2 flex justify-between text-[10px] text-muted">{[L('Ansixin', 'Approval'), L('Xaqiijin', 'Confirmed'), L('Diyaarin', 'Picking'), L('Waddada', 'On road'), L('Gaaray', 'Delivered')].map((x) => <span key={x}>{x}</span>)}</div>
              {o.status === 'cancelled' && <Badge tone="danger" className="mt-2">{L('Dalabkan waa la joojiyay', 'This order was cancelled')}</Badge>}
              {o.status === 'pending_approval' && <div className="mt-3 flex items-center gap-2 text-xs text-warning"><ShieldAlert className="size-4" />{L('Waxay sugaysaa Hodan Abdi (Manager) — ogeysiis toos ah ayaad heli doontaa.', 'Waiting for Hodan Abdi (Manager) — you will be notified live.')}<Button size="sm" className="ml-auto" onClick={() => { setOrderStatus(o.id, 'confirmed'); toast.success(L('Maamulaha ayaa ansixiyay ✓', 'Manager approved ✓'), { description: 'Supabase Realtime' }) }}>{L('Tijaabi ansixin', 'Simulate approve')}</Button></div>}
              {['confirmed', 'picking', 'dispatched'].includes(o.status) && <div className="mt-3 flex justify-end"><Button size="sm" variant="primary" onClick={() => setOrderStatus(o.id, FLOW[FLOW.indexOf(o.status) + 1]!)}>{L('U gudbi', 'Advance to')} {FLOW[FLOW.indexOf(o.status) + 1]}<ArrowRight /></Button></div>}
            </div>

            <div className="space-y-2">
              {o.lines.map((l, i) => (
                <div key={i} className="flex items-center gap-3 rounded-xl border border-line bg-surface-3 p-2.5">
                  <span className="text-2xl">{l.emoji}</span>
                  <div className="min-w-0 flex-1"><div className="truncate text-sm font-semibold">{l.name}</div><div className="mono text-[10px] text-muted">{l.sku} · {Math.floor(l.qty / l.cartonQty)} ctn × {l.cartonQty} · {L(TIERS.find((x) => x.key === l.tier)!.so, TIERS.find((x) => x.key === l.tier)!.en)}</div></div>
                  <div className="text-right"><div className="mono text-sm font-bold">{fmtUSD(l.qty * l.unit, 2)}</div><div className="mono text-[10px] text-muted">{l.qty} × {l.unit.toFixed(2)}</div></div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              {[[L('Wadarta hoose', 'Subtotal'), fmtUSD(o.subtotal, 2)], [L('Dhimis', 'Discount'), `−${fmtUSD(o.discount, 2)}`], [L('Gaadiid', 'Delivery'), fmtUSD(o.delivery, 2)], [L('Komishankaaga', 'Your commission'), fmtUSD(o.commission, 2)]].map(([k, v]) => <div key={k} className="rounded-xl bg-surface-3 p-3"><div className="text-[10px] uppercase tracking-wider text-muted">{k}</div><div className="mono font-bold">{v}</div></div>)}
            </div>

            <div className="rounded-2xl p-4 text-white" style={{ background: 'var(--sb-gradient)', boxShadow: '0 3px 0 #7f0005' }}>
              <div className="flex items-end justify-between"><span className="text-sm font-bold">{L('WADARTA', 'TOTAL')}</span><span className="mono text-3xl font-black">{fmtUSD(o.total, 2)}</span></div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-black/25"><div className="h-full rounded-full bg-white" style={{ width: `${(o.paid / o.total) * 100}%` }} /></div>
              <div className="mt-1 flex justify-between text-xs opacity-90"><span>{L('La bixiyay', 'Paid')} {fmtUSD(o.paid, 2)}</span><span>{L('Haraa', 'Due')} {fmtUSD(o.total - o.paid, 2)} · {o.dueDate}</span></div>
            </div>

            {o.payStatus !== 'paid' && o.status !== 'cancelled' && (
              <div className="rounded-2xl border border-line bg-surface-3 p-4">
                <div className="mb-3 flex items-center gap-2 font-semibold"><Wallet className="size-4 text-accent" />{L('Diiwaangeli lacag-bixin', 'Record a payment')}</div>
                <div className="grid grid-cols-[1fr_1fr_auto] items-end gap-2">
                  <Field label={L('Qaddar', 'Amount')}><Input type="number" value={payAmt || ''} placeholder={String(o.total - o.paid)} onChange={(e) => setPayAmt(Number(e.target.value))} /></Field>
                  <Field label={L('Hab', 'Method')}><Select value={payM} onChange={(e) => setPayM(e.target.value as PayMethod)}>{(['evc', 'zaad', 'edahab', 'bank', 'cash'] as PayMethod[]).map((m) => <option key={m} value={m}>{payMeta[m].label}</option>)}</Select></Field>
                  <Button variant="primary" onClick={doPay}><Coins />{L('Kaydi', 'Save')}</Button>
                </div>
                <div className="mt-2 flex gap-1.5">{[0.25, 0.5, 1].map((f) => <button key={f} onClick={() => setPayAmt(+((o.total - o.paid) * f).toFixed(2))} className="rounded-lg border border-line px-2 py-1 text-[11px] font-semibold text-fg-2 hover:text-accent cursor-pointer">{f === 1 ? L('Dhammaan', 'Full') : `${f * 100}%`}</button>)}</div>
              </div>
            )}
          </div>
        )}
      </SideSheet>

      <OrderBuilder mode="order" open={builder || !!repeat} onOpenChange={(v) => { if (!v) { setBuilder(false); setRepeat(null) } }} customerId={repeat?.cid} initialLines={repeat?.lines} onDone={(d) => { setDoc(d) }} />
      <DocDialog doc={doc} open={!!doc} onOpenChange={(v) => !v && setDoc(null)} />
      <WhatsAppSend open={wa} onOpenChange={setWa} customerId={o?.customerId ?? null} tpl={o && o.payStatus !== 'paid' ? 'debt' : 'thanks'} vars={{ ref: o?.id ?? '', amount: fmtUSD((o?.total ?? 0) - (o?.paid ?? 0), 2), date: 'Dec 20' }} attachment={o ? `${o.id}.pdf` : undefined} />
    </div>
  )
}
