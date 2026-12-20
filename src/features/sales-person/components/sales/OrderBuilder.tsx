import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { toast } from 'sonner'
import { Minus, Plus, Search, Trash2, PackagePlus, FileText, ShieldAlert, Sparkles, Truck, Boxes, TrendingDown, CheckCircle2 } from 'lucide-react'
import { Dialog } from '@sales/components/ui/overlays'
import { Badge, Button, Field, Input, Select, Textarea, Kbd } from '@sales/components/ui/primitives'
import { CartonStack, CreditGauge } from '@sales/components/three/sales'
import { categories, payMeta, totalStock, type PayMethod } from '@sales/data/mock'
import { ME, TIERS, wsProducts, mkLine, nextTier, dayStr, TODAY, type OrderLine } from '@sales/data/sales'
import { useSales } from '@sales/store/sales'
import { useL, useT } from '@sales/i18n'
import { useUI } from '@sales/store/ui'
import { cn, fmtUSD } from '@sales/lib/utils'
import type { DocData } from './Proforma'

export function OrderBuilder({ mode, open, onOpenChange, customerId: initialCustomer, initialLines, onDone }: {
  mode: 'order' | 'quote'; open: boolean; onOpenChange: (v: boolean) => void; customerId?: string; initialLines?: OrderLine[]; onDone?: (d: DocData) => void
}) {
  const L = useL()
  const t = useT()
  const lang = useUI((s) => s.lang)
  const { customers, addOrder, addQuote } = useSales()
  const [custId, setCustId] = useState(initialCustomer ?? customers[0]!.id)
  const [lines, setLines] = useState<OrderLine[]>(initialLines ?? [])
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('all')
  const [discPct, setDiscPct] = useState(0)
  const [delivery, setDelivery] = useState(0)
  const [method, setMethod] = useState<PayMethod>('credit')
  const [paidNow, setPaidNow] = useState(0)
  const [validDays, setValidDays] = useState(14)
  const [notes, setNotes] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => { if (open) { setCustId(initialCustomer ?? customers[0]!.id); setLines(initialLines ?? []); setDiscPct(0); setPaidNow(0); setNotes('') } }, [open]) // eslint-disable-line react-hooks/exhaustive-deps
  const c = customers.find((x) => x.id === custId)!
  useEffect(() => { setDelivery(c.city === 'Mogadishu' ? 0 : 40); setMethod(c.creditLimit > 0 ? 'credit' : 'bank') }, [custId]) // eslint-disable-line react-hooks/exhaustive-deps

  const catalog = useMemo(() => wsProducts.filter((p) => (cat === 'all' || p.category === cat) && (`${p.name} ${p.brand} ${p.sku}`.toLowerCase().includes(q.toLowerCase()))), [q, cat])
  const setQty = (pid: string, qty: number) => {
    const p = wsProducts.find((x) => x.id === pid)!
    setLines((ls) => (qty <= 0 ? ls.filter((l) => l.productId !== pid) : ls.map((l) => (l.productId === pid ? { ...mkLine(p, qty), note: l.note } : l))))
  }
  const add = (pid: string) => {
    const p = wsProducts.find((x) => x.id === pid)!
    setLines((ls) => {
      const ex = ls.find((l) => l.productId === pid)
      return ex ? ls.map((l) => (l.productId === pid ? { ...mkLine(p, l.qty + p.cartonQty), note: l.note } : l)) : [...ls, mkLine(p, p.cartonQty)]
    })
  }
  const subtotal = +lines.reduce((a, l) => a + l.qty * l.unit, 0).toFixed(2)
  const listValue = lines.reduce((a, l) => a + l.qty * wsProducts.find((p) => p.id === l.productId)!.wholesale, 0)
  const tierSaving = listValue - subtotal
  const discount = Math.round(subtotal * discPct) / 100
  const total = +(subtotal - discount + delivery).toFixed(2)
  const cartons = lines.reduce((a, l) => a + Math.floor(l.qty / l.cartonQty), 0)
  const credit = mode === 'order' ? (method === 'credit' ? total - paidNow : 0) : 0
  const overLimit = mode === 'order' && credit > 0 && c.balance + credit > c.creditLimit
  const needsApproval = discPct > ME.maxDiscount || (overLimit && c.balance + credit - c.creditLimit > 0)

  const submit = () => {
    if (!lines.length) return toast.error(L('Gaadhigu waa madhan yahay', 'Add at least one product'))
    setBusy(true)
    setTimeout(() => {
      setBusy(false)
      if (mode === 'order') {
        const paid = method === 'credit' ? paidNow : total
        const o = addOrder({ date: TODAY, customerId: c.id, customer: c.name, lines, subtotal, discount, delivery, total, paid, method, payStatus: paid >= total ? 'paid' : paid > 0 ? 'partial' : 'unpaid', status: needsApproval ? 'pending_approval' : 'confirmed', branch: 'wh', dueDate: dayStr(-30), deliveryAddr: `${c.name}, ${c.city}`, notes })
        toast.success(needsApproval ? L('Dalabka wuxuu sugayaa ansixinta maamulaha', 'Order sent for manager approval') : L('Dalabka waa la xaqiijiyay ✓', 'Order confirmed ✓'), { description: `${o.id} · ${fmtUSD(o.total, 2)} · ${L('komishan', 'commission')} ${fmtUSD(o.commission, 2)}` })
        onDone?.({ kind: 'order', id: o.id, date: o.date, dueDate: o.dueDate, customer: c.name, customerId: c.id, city: c.city, contact: c.contact, phone: c.phone, lines, subtotal, discount, delivery, total, paid, method, notes })
      } else {
        const qt = addQuote({ date: TODAY, validUntil: dayStr(-validDays), customerId: c.id, customer: c.name, lines, subtotal, discount, delivery, total, status: 'draft', notes })
        toast.success(L('Qiimo-sheeg waa la diyaariyay ✓', 'Quotation created ✓'), { description: `${qt.id} · ${fmtUSD(qt.total, 2)}` })
        onDone?.({ kind: 'quote', id: qt.id, date: qt.date, validUntil: qt.validUntil, customer: c.name, customerId: c.id, city: c.city, contact: c.contact, phone: c.phone, lines, subtotal, discount, delivery, total, notes, version: 1 })
      }
      onOpenChange(false)
    }, 700)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange} className="max-w-[1240px]" icon={mode === 'order' ? <PackagePlus className="size-5" /> : <FileText className="size-5" />}
      title={mode === 'order' ? L('Dalab jumlo cusub', 'New wholesale order') : L('Qiimo-sheeg cusub (Proforma)', 'New quotation (Proforma)')}
      description={L('Qiimaha kartoonka/bulk si toos ah ayuu isu beddelaa marka tirada korodho.', 'Carton & bulk tier pricing applies automatically as quantities grow.')}>
      <div className="grid gap-5 lg:grid-cols-[1.15fr_1fr]">
        {/* catalog */}
        <div className="min-w-0 space-y-3">
          <div className="grid gap-3 sm:grid-cols-[1fr_1fr]">
            <Field label={L('Macmiilka', 'Customer')}>
              <Select value={custId} onChange={(e) => setCustId(e.target.value)}>
                {customers.map((x) => <option key={x.id} value={x.id}>{x.name} · {x.city}</option>)}
              </Select>
            </Field>
            <Field label={L('Raadi alaab', 'Search catalog')}><Input icon={<Search />} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nike, abaya, HF-…" /></Field>
          </div>
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {[{ id: 'all', name: t('c.all'), so: t('c.all'), icon: '✨' }, ...categories.slice(0, 10)].map((x) => (
              <button key={x.id} onClick={() => setCat(x.id)} className={cn('shrink-0 rounded-xl border px-3 py-1.5 text-xs font-semibold cursor-pointer', cat === x.id ? 'border-transparent bg-brand-gradient text-white shadow-[0_2px_0_#7f0005]' : 'border-line bg-surface-3 text-fg-2 hover:text-fg')}>{x.icon} {lang === 'so' ? x.so : x.name}</button>
            ))}
          </div>
          <div className="grid max-h-[430px] grid-cols-2 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-3">
            {catalog.map((p) => {
              const inCart = lines.find((l) => l.productId === p.id)
              const wh = totalStock(p, 'wh')
              return (
                <motion.button key={p.id} whileHover={{ y: -3, rotateX: 6 }} whileTap={{ scale: 0.96 }} onClick={() => add(p.id)} style={{ transformPerspective: 600 }}
                  className={cn('relative rounded-2xl border p-3 text-left transition cursor-pointer', inCart ? 'border-accent/60 bg-accent/10 shadow-[0_0_0_1px_rgba(252,131,33,.4)]' : 'border-line bg-surface-3 hover:border-line-strong')}>
                  {inCart && <span className="mono absolute right-2 top-2 rounded-md bg-brand-gradient px-1.5 text-[10px] font-bold text-white">{Math.floor(inCart.qty / p.cartonQty)} ctn</span>}
                  <div className="text-2xl">{p.emoji}</div>
                  <div className="mt-1 line-clamp-1 text-[13px] font-semibold">{p.name}</div>
                  <div className="text-[10px] text-muted">{p.brand} · {p.cartonQty}/{L('kartoon', 'ctn')}</div>
                  <div className="mt-1.5 flex items-end justify-between">
                    <span className="mono text-sm font-bold text-accent">{fmtUSD(p.wholesale, 2)}</span>
                    <span className={cn('mono text-[10px]', wh < p.cartonQty * 2 ? 'text-danger' : 'text-muted')}>WH {wh}</span>
                  </div>
                </motion.button>
              )
            })}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {TIERS.map((x) => <span key={x.key} className="rounded-lg border border-line bg-surface-3 px-2 py-1 text-[10px] font-semibold text-fg-2">{L(x.so, x.en)} {x.off ? <b className="text-success">−{Math.round(x.off * 100)}%</b> : ''}</span>)}
          </div>
        </div>

        {/* cart */}
        <div className="min-w-0 space-y-3">
          <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface-3 p-3">
            <div className="w-36 shrink-0"><CartonStack count={cartons} size={22} max={15} /></div>
            <div className="min-w-0 flex-1">
              <div className="text-[10px] font-bold uppercase tracking-widest text-muted">{L('Kartoonnada', 'Cartons')}</div>
              <div className="mono text-3xl font-black">{cartons}</div>
              <div className="text-xs text-muted">{lines.reduce((a, l) => a + l.qty, 0)} {L('xabbo', 'units')} · {lines.length} SKU</div>
              {tierSaving > 0 && <div className="mt-1 flex items-center gap-1 text-xs font-semibold text-success"><TrendingDown className="size-3.5" />{L('Bulk keyd', 'Bulk savings')} {fmtUSD(tierSaving, 2)}</div>}
            </div>
          </div>
          <div className="max-h-[260px] space-y-2 overflow-y-auto pr-1">
            <AnimatePresence initial={false}>
              {lines.length === 0 && <div className="grid h-28 place-items-center rounded-2xl border border-dashed border-line text-sm text-muted">{L('Guji alaab si aad kartoon ugu darto', 'Tap a product to add a carton')}</div>}
              {lines.map((l) => {
                const p = wsProducts.find((x) => x.id === l.productId)!
                const nt = nextTier(p, l.qty)
                const tier = TIERS.find((x) => x.key === l.tier)!
                return (
                  <motion.div key={l.productId} layout initial={{ opacity: 0, x: 30, rotateY: 20 }} animate={{ opacity: 1, x: 0, rotateY: 0 }} exit={{ opacity: 0, x: -30 }} className="rounded-xl border border-line bg-surface-2 p-2.5">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{l.emoji}</span>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-semibold">{l.name}</div>
                        <div className="flex items-center gap-1.5 text-[10px] text-muted"><span className="mono">{fmtUSD(l.unit, 2)}</span><Badge tone={tier.off ? 'success' : 'neutral'} className="!px-1.5 !py-0 !text-[9px]">{L(tier.so, tier.en)}</Badge></div>
                      </div>
                      <div className="flex items-center gap-1">
                        <button onClick={() => setQty(l.productId, l.qty - l.cartonQty)} className="grid size-7 place-items-center rounded-lg border border-line bg-surface-3 cursor-pointer hover:text-accent"><Minus className="size-3.5" /></button>
                        <input className="mono h-7 w-14 rounded-lg border border-line bg-surface-3 text-center text-xs outline-none focus:border-accent" value={l.qty} onChange={(e) => setQty(l.productId, Number(e.target.value.replace(/\D/g, '')) || 0)} />
                        <button onClick={() => setQty(l.productId, l.qty + l.cartonQty)} className="grid size-7 place-items-center rounded-lg border border-line bg-surface-3 cursor-pointer hover:text-accent"><Plus className="size-3.5" /></button>
                      </div>
                      <div className="mono w-20 text-right text-sm font-bold">{fmtUSD(l.qty * l.unit)}</div>
                      <button onClick={() => setQty(l.productId, 0)} className="text-muted hover:text-danger cursor-pointer"><Trash2 className="size-4" /></button>
                    </div>
                    {nt && <button onClick={() => setQty(l.productId, l.qty + nt.need)} className="mt-1.5 flex w-full items-center gap-1.5 rounded-lg bg-accent/8 px-2 py-1 text-left text-[10.5px] text-accent cursor-pointer hover:bg-accent/15"><Sparkles className="size-3" />{L(`+${nt.need} xabbo → ${nt.tier.so} (−${Math.round(nt.tier.off * 100)}%)`, `+${nt.need} units → ${nt.tier.en} (−${Math.round(nt.tier.off * 100)}%)`)}</button>}
                  </motion.div>
                )
              })}
            </AnimatePresence>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <Field label={`${L('Dhimis', 'Discount')} % (≤${ME.maxDiscount})`}><Input type="number" min={0} max={30} value={discPct} onChange={(e) => setDiscPct(Math.max(0, Number(e.target.value)))} /></Field>
            <Field label={L('Gaadiid $', 'Delivery $')}><Input icon={<Truck />} type="number" min={0} value={delivery} onChange={(e) => setDelivery(Math.max(0, Number(e.target.value)))} /></Field>
            {mode === 'order'
              ? <Field label={L('Bixinta', 'Payment')}><Select value={method} onChange={(e) => setMethod(e.target.value as PayMethod)}>{(['credit', 'bank', 'evc', 'zaad', 'edahab', 'cash'] as PayMethod[]).map((m) => <option key={m} value={m}>{payMeta[m].label}</option>)}</Select></Field>
              : <Field label={L('Ansax (maalmo)', 'Valid (days)')}><Select value={validDays} onChange={(e) => setValidDays(Number(e.target.value))}>{[7, 14, 30].map((d) => <option key={d} value={d}>{d}</option>)}</Select></Field>}
          </div>
          {mode === 'order' && method === 'credit' && (
            <div className="grid items-center gap-3 rounded-2xl border border-line bg-surface-3 p-3 sm:grid-cols-[180px_1fr]">
              <CreditGauge used={c.balance} limit={c.creditLimit} adding={credit} size={170} />
              <div className="space-y-2 text-xs">
                <Field label={L('Hormaris (lacag hadda)', 'Down payment now')}><Input type="number" min={0} value={paidNow} onChange={(e) => setPaidNow(Math.min(total, Math.max(0, Number(e.target.value))))} /></Field>
                <div className="flex justify-between"><span className="text-muted">{L('Deyn hadda', 'Current balance')}</span><span className="mono">{fmtUSD(c.balance)}</span></div>
                <div className="flex justify-between"><span className="text-muted">{L('Xadka deynta', 'Credit limit')}</span><span className="mono">{fmtUSD(c.creditLimit)}</span></div>
                <div className="flex justify-between"><span className="text-muted">{L('Shuruud', 'Terms')}</span><span className="mono uppercase">{c.terms}</span></div>
              </div>
            </div>
          )}
          <Textarea rows={2} className="!min-h-0" placeholder={L('Qoraal (ikhtiyaari) — tusaale: keen Sabti subax', 'Notes (optional) — e.g. deliver Saturday morning')} value={notes} onChange={(e) => setNotes(e.target.value)} />
          {needsApproval && <div className="flex items-start gap-2 rounded-xl border border-warning/30 bg-warning/10 p-2.5 text-xs text-warning"><ShieldAlert className="mt-0.5 size-4 shrink-0" />{discPct > ME.maxDiscount ? L(`Dhimista ${discPct}% waxay dhaaftay xadkaaga ${ME.maxDiscount}% — maamulaha ayaa ansixin doona.`, `${discPct}% exceeds your ${ME.maxDiscount}% limit — manager will approve.`) : L('Dalabkani wuxuu dhaafayaa xadka deynta macmiilka — waxaa loo diri doonaa maamulaha.', 'This order exceeds the customer credit limit — it will go to the manager for approval.')}</div>}

          <div className="rounded-2xl p-4 text-white" style={{ background: 'var(--sb-gradient)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,.3), 0 3px 0 #7f0005, 0 20px 40px -16px rgba(233,67,18,.8)' }}>
            <div className="flex justify-between text-xs opacity-90"><span>{L('Wadarta hoose', 'Subtotal')}</span><span className="mono">{fmtUSD(subtotal, 2)}</span></div>
            {discount > 0 && <div className="flex justify-between text-xs opacity-90"><span>{L('Dhimis', 'Discount')}</span><span className="mono">−{fmtUSD(discount, 2)}</span></div>}
            <div className="flex justify-between text-xs opacity-90"><span>{L('Gaadiid', 'Delivery')}</span><span className="mono">{fmtUSD(delivery, 2)}</span></div>
            <div className="mt-1 flex items-end justify-between"><span className="text-sm font-bold">{L('WADARTA', 'TOTAL')}</span><span className="mono text-3xl font-black">{fmtUSD(total, 2)}</span></div>
            <div className="mt-1 flex justify-between text-[11px] opacity-90"><span className="flex items-center gap-1"><Boxes className="size-3.5" />{cartons} {L('kartoon', 'cartons')}</span><span>{L('Komishankaaga', 'Your commission')} ≈ <b className="mono">{fmtUSD(total * 0.025, 2)}</b></span></div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => onOpenChange(false)}>{t('c.cancel')}</Button>
            <Button variant="primary" size="lg" onClick={submit} disabled={busy || !lines.length}>{busy ? <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <CheckCircle2 />}{mode === 'order' ? (needsApproval ? L('U dir ansixin', 'Send for approval') : L('Xaqiiji dalabka', 'Confirm order')) : L('Samee qiimo-sheeg', 'Create quotation')}<Kbd className="!border-white/30 !bg-white/15 !text-white">Ctrl ↵</Kbd></Button>
          </div>
        </div>
      </div>
      <CtrlEnter onFire={submit} active={open && !busy && lines.length > 0} />
    </Dialog>
  )
}

function CtrlEnter({ onFire, active }: { onFire: () => void; active: boolean }) {
  useEffect(() => {
    if (!active) return
    const h = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); onFire() } }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onFire, active])
  return null
}
