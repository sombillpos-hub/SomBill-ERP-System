import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { toast } from 'sonner'
import { Undo2, Repeat2, Search, ShieldCheck, Clock, CheckCircle2, ArrowRight, ArrowLeft, Zap, Banknote, Smartphone, Gift, ScanLine } from 'lucide-react'
import { PageHeader, KpiCard, Card, CardHeader } from '@cashier/components/three'
import { Dialog } from '@cashier/components/ui/overlays'
import { Badge, Button, Input, PillTabs, Select, StatusBadge } from '@cashier/components/ui/primitives'
import { ScanDialog } from '@cashier/components/pos/ScanDialog'
import { usePos } from '@cashier/store/pos'
import { products } from '@cashier/data/mock'
import { dayStr, REASONS_SO, RETURN_REASONS, type MySale, type ReturnReq } from '@cashier/data/cashier'
import { useL, useT } from '@cashier/i18n'
import { cn, fmtUSD } from '@cashier/lib/utils'

type Pick = { idx: number; mode: 'return' | 'exchange'; toSize?: string }

export default function ReturnsPage() {
  const L = useL()
  const t = useT()
  const [params, setParams] = useSearchParams()
  const { sales, returns, addReturn } = usePos()
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState(0)
  const [q, setQ] = useState('')
  const [sale, setSale] = useState<MySale | null>(null)
  const [picks, setPicks] = useState<Pick[]>([])
  const [reason, setReason] = useState(RETURN_REASONS[0]!)
  const [refund, setRefund] = useState<ReturnReq['refund']>('cash')
  const [scan, setScan] = useState(false)
  const [f, setF] = useState<'all' | ReturnReq['status']>('all')

  useEffect(() => {
    if (params.get('new') === '1') {
      const inv = params.get('invoice'); const s = inv ? sales.find((x) => x.id === inv) : null
      start(s ?? null); setParams({}, { replace: true })
    }
  }, [params]) // eslint-disable-line
  const start = (s: MySale | null) => { setSale(s); setStep(s ? 1 : 0); setPicks([]); setQ(''); setReason(RETURN_REASONS[0]!); setRefund('cash'); setOpen(true) }
  const eligible = sales.filter((s) => s.date >= dayStr(7) && (s.status === 'completed' || s.status === 'partial'))
  const found = q.length >= 3 ? eligible.filter((s) => `${s.id} ${s.customer}`.toLowerCase().includes(q.toLowerCase())).slice(0, 6) : eligible.slice(0, 6)
  const isExchangeOnly = picks.length > 0 && picks.every((p) => p.mode === 'exchange' && p.toSize)
  const refundAmt = sale ? picks.filter((p) => p.mode === 'return').reduce((a, p) => a + (sale.lines[p.idx]!.price - sale.lines[p.idx]!.discount), 0) : 0

  const submit = () => {
    if (!sale) return
    const items = picks.map((p) => { const l = sale.lines[p.idx]!; return { name: l.name, sku: l.sku, size: l.size, toSize: p.toSize, qty: 1, price: l.price, emoji: l.emoji } })
    const r = addReturn({ invoice: sale.id, kind: isExchangeOnly ? 'exchange' : 'return', customer: sale.customer, items, amount: isExchangeOnly ? 0 : refundAmt, reason, refund: isExchangeOnly ? 'none' : refund, status: isExchangeOnly ? 'completed' : 'pending', approver: isExchangeOnly ? 'Auto (same price)' : undefined })
    setOpen(false)
    if (isExchangeOnly) toast.success(L('Beddelaadda cabbirka waa dhammaatay ⚡', 'Size exchange done ⚡'), { description: `${r.id} · ${items.map((i) => `${i.size}→${i.toSize}`).join(', ')}` })
    else toast(L('Codsiga celinta waxaa loo diray maamulaha', 'Return sent to manager for approval'), { description: `${r.id} · ${fmtUSD(r.amount, 2)} · Supabase Realtime` })
  }
  const list = returns.filter((r) => f === 'all' || r.status === f)
  const steps = [L('Hel rasiidka', 'Find receipt'), L('Dooro alaabta', 'Choose items'), L('Sababta & lacag-celinta', 'Reason & refund')]

  return (
    <div className="space-y-5">
      <PageHeader crumbs={['Cashier', t('g.ops'), t('nav.returns')]} title={t('nav.returns')} subtitle={L('Celinta waxay u baahan tahay ansixinta maamulaha. Beddelka cabbirka isku qiimaha ah waa 1-click.', 'Returns need manager approval. Same-price size exchanges are 1-click.')} icon={<Undo2 />}
        actions={<><Button onClick={() => { setScan(true) }}><ScanLine />{L('Scan rasiid', 'Scan receipt')}</Button><Button variant="primary" onClick={() => start(null)}><Undo2 />{L('Celin / Beddel cusub', 'New return / exchange')}</Button></>} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard index={0} label={L('Sugaya ansixin', 'Awaiting approval')} value={returns.filter((r) => r.status === 'pending').length} icon={<Clock />} tone="c-warning" />
        <KpiCard index={1} label={L('La ansixiyay', 'Approved')} value={returns.filter((r) => r.status === 'approved').length} icon={<CheckCircle2 />} tone="c-success" />
        <KpiCard index={2} label={L('Beddelaad cabbir', 'Size exchanges')} value={returns.filter((r) => r.kind === 'exchange').length} icon={<Repeat2 />} tone="c-info" />
        <KpiCard index={3} label={L('Lacag la celiyay', 'Refunded')} value={returns.filter((r) => r.status === 'approved').reduce((a, r) => a + r.amount, 0)} format={(n) => fmtUSD(n, 2)} icon={<Banknote />} />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
        <div className="space-y-3">
          <PillTabs id="rtf" value={f} onChange={setF} items={[{ value: 'all', label: L('Dhammaan', 'All'), count: returns.length }, { value: 'pending', label: L('Sugaya', 'Pending') }, { value: 'approved', label: L('La ansixiyay', 'Approved') }, { value: 'completed', label: L('Dhammaaday', 'Completed') }, { value: 'rejected', label: L('La diiday', 'Rejected') }]} />
          <div className="space-y-3" style={{ perspective: 1200 }}>
            <AnimatePresence initial={false}>
              {list.map((r, i) => (
                <motion.div layout key={r.id} initial={{ opacity: 0, rotateX: -40, y: -10 }} animate={{ opacity: 1, rotateX: 0, y: 0 }} transition={{ delay: i * 0.03 }} className={cn('slab flex flex-wrap items-center gap-4 !p-4', r.status === 'pending' && 'beam')}>
                  <div className={cn('cube size-12 [&_svg]:size-5', r.kind === 'exchange' ? 'c-info' : r.status === 'rejected' ? 'c-danger' : r.status === 'pending' ? 'c-warning' : 'c-success')}>{r.kind === 'exchange' ? <Repeat2 /> : <Undo2 />}</div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2"><span className="mono font-bold">{r.id}</span><span className="mono text-xs text-muted">← {r.invoice}</span><Badge tone={r.kind === 'exchange' ? 'info' : 'violet'}>{r.kind === 'exchange' ? L('Beddelaad', 'Exchange') : L('Celin', 'Return')}</Badge></div>
                    <div className="mt-1 flex flex-wrap gap-1.5">{r.items.map((it, j) => <span key={j} className="rounded-lg bg-surface-3 px-2 py-1 text-xs">{it.emoji} {it.name} · <b className="mono">{it.size}</b>{it.toSize && <> → <b className="mono text-accent">{it.toSize}</b></>}</span>)}</div>
                    <div className="mt-1 text-xs text-muted">{L(REASONS_SO[r.reason] ?? r.reason, r.reason)} · {r.date} {r.time}{r.approver && ` · ${r.approver}`}{r.note && ` · “${r.note}”`}</div>
                  </div>
                  <div className="text-right"><div className="mono text-lg font-bold">{r.amount ? fmtUSD(r.amount, 2) : '—'}</div><div className="text-[10px] uppercase text-muted">{r.refund === 'none' ? L('lacag ma jirto', 'no refund') : r.refund === 'store_credit' ? L('deyn dukaan', 'store credit') : r.refund}</div></div>
                  <StatusBadge status={r.status} />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
        <div className="space-y-5">
          <Card beam>
            <CardHeader title={L('Siyaasadda celinta', 'Return policy')} icon={<ShieldCheck />} />
            <ul className="space-y-2.5 text-sm">
              {[[L('7 maalmood gudahood, rasiid la keeno', 'Within 7 days, with receipt'), '📅'], [L('Alaab aan la isticmaalin, sanduuqeeda la socoto', 'Unworn, in original box'), '📦'], [L('Beddelka cabbirka isku qiime: isla markiiba', 'Same-price size exchange: instant'), '⚡'], [L('Lacag-celin kasta: PIN/ansixin maamule', 'Every refund: manager approval'), '🛡️'], [L('Lacag-celintu waxay ku noqotaa habkii lagu bixiyay', 'Refund goes back to the original method'), '↩️']].map(([l, e]) => <li key={l} className="flex gap-3"><span>{e}</span><span className="text-fg-2">{l}</span></li>)}
            </ul>
          </Card>
          <Card>
            <CardHeader title={L('Sida ay u shaqeyso', 'How approval works')} icon={<Zap />} />
            <div className="space-y-3 text-sm">
              {[[Undo2, L('Adiga ayaa codsada', 'You submit the request')], [Smartphone, L('Maamulaha ayaa helaya ogeysiis toos ah', 'Manager gets a realtime alert')], [CheckCircle2, L('Ansixin → lacag-celin + stock dib u soo noqda', 'Approve → refund + stock back')]].map(([I, l], i) => { const Icon = I as typeof Undo2; return <div key={i} className="flex items-center gap-3"><span className="mono grid size-7 place-items-center rounded-lg bg-brand-gradient text-xs font-bold text-white">{i + 1}</span><Icon className="size-4 text-accent" /><span>{String(l)}</span></div> })}
            </div>
          </Card>
        </div>
      </div>

      <ScanDialog open={scan} onOpenChange={setScan} onCode={() => start(eligible[0] ?? null)} />
      <Dialog open={open} onOpenChange={setOpen} icon={<Undo2 className="size-5" />} title={L('Celin / Beddelaad', 'Return / Exchange')} description={sale ? `${sale.id} · ${sale.date} · ${fmtUSD(sale.total, 2)}` : L('Raadi rasiidkii asalka ahaa', 'Look up the original receipt')} className="max-w-2xl"
        footer={<>
          {step > 0 && <Button variant="ghost" className="mr-auto" onClick={() => setStep(step - 1)}><ArrowLeft />{L('Dib', 'Back')}</Button>}
          {step === 1 && <Button variant="primary" disabled={!picks.length || picks.some((p) => p.mode === 'exchange' && !p.toSize)} onClick={() => (isExchangeOnly ? submit() : setStep(2))}>{isExchangeOnly ? <><Zap />{L('Beddel hadda (1-click)', 'Exchange now (1-click)')}</> : <>{L('Xiga', 'Next')}<ArrowRight /></>}</Button>}
          {step === 2 && <Button variant="primary" onClick={submit}><ShieldCheck />{L('U dir maamulaha', 'Send for approval')} · {fmtUSD(refundAmt, 2)}</Button>}
        </>}>
        <div className="mb-5 flex items-center gap-2">
          {steps.map((s, i) => <div key={s} className="flex flex-1 items-center gap-2"><span className={cn('mono grid size-7 shrink-0 place-items-center rounded-lg text-xs font-bold', i <= step ? 'bg-brand-gradient text-white shadow-[0_2px_0_#8f0005]' : 'bg-surface-3 text-muted')}>{i + 1}</span><span className={cn('truncate text-xs font-semibold', i === step ? 'text-fg' : 'text-muted')}>{s}</span>{i < 2 && <span className="h-px flex-1 bg-line-strong" />}</div>)}
        </div>
        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div key="s0" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-3">
              <Input autoFocus icon={<Search />} value={q} onChange={(e) => setQ(e.target.value)} placeholder="INV-26…" />
              <div className="space-y-1.5">{found.map((s) => <button key={s.id} onClick={() => { setSale(s); setStep(1) }} className="flex w-full items-center gap-3 rounded-xl border border-line p-3 text-left hover:border-accent/50 cursor-pointer"><span className="text-lg">{s.lines[0]!.emoji}</span><div className="flex-1"><div className="mono text-sm font-bold">{s.id}</div><div className="text-xs text-muted">{s.date} · {s.customer} · {s.lines.length} {L('nooc', 'lines')}</div></div><span className="mono font-bold">{fmtUSD(s.total, 2)}</span><ArrowRight className="size-4 text-accent" /></button>)}</div>
              <div className="text-xs text-muted">{L('Kaliya rasiidyada 7-dii maalmood ee la soo dhaafay ayaa la celin karaa.', 'Only receipts from the last 7 days are eligible.')}</div>
            </motion.div>
          )}
          {step === 1 && sale && (
            <motion.div key="s1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-3">
              {sale.lines.map((l, idx) => {
                const p = picks.find((x) => x.idx === idx)
                const prod = products.find((x) => x.id === l.productId)
                const set = (np: Pick | null) => setPicks([...picks.filter((x) => x.idx !== idx), ...(np ? [np] : [])])
                return (
                  <div key={idx} className={cn('rounded-2xl border p-3 transition', p ? 'border-accent/50 bg-accent/5' : 'border-line')}>
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{l.emoji}</span>
                      <div className="flex-1"><div className="font-semibold">{l.name}</div><div className="mono text-xs text-muted">{l.color} · {l.size} · {fmtUSD(l.price - l.discount, 2)}</div></div>
                      <div className="flex gap-1 rounded-xl border border-line bg-surface-3 p-1">
                        <button onClick={() => set(null)} className={cn('h-8 rounded-lg px-2.5 text-xs font-bold cursor-pointer', !p ? 'bg-surface-2 text-fg' : 'text-muted')}>{L('Ha taaban', 'Keep')}</button>
                        <button onClick={() => set({ idx, mode: 'exchange' })} className={cn('h-8 rounded-lg px-2.5 text-xs font-bold cursor-pointer', p?.mode === 'exchange' ? 'bg-info text-white' : 'text-muted')}><Repeat2 className="mr-1 inline size-3.5" />{L('Beddel', 'Exchange')}</button>
                        <button onClick={() => set({ idx, mode: 'return' })} className={cn('h-8 rounded-lg px-2.5 text-xs font-bold cursor-pointer', p?.mode === 'return' ? 'bg-brand-gradient text-white' : 'text-muted')}><Undo2 className="mr-1 inline size-3.5" />{L('Celi', 'Return')}</button>
                      </div>
                    </div>
                    {p?.mode === 'exchange' && prod && (
                      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-3 flex flex-wrap gap-2" style={{ perspective: 500 }}>
                        {prod.sizes.filter((s) => s !== l.size).map((sz) => { const n = prod.variants.find((v) => v.color === l.color && v.size === sz)?.stock.hq ?? 0; return (
                          <motion.button whileTap={{ y: 3 }} key={sz} disabled={!n} onClick={() => set({ idx, mode: 'exchange', toSize: sz })} className={cn('flex h-12 w-14 flex-col items-center justify-center rounded-xl border cursor-pointer disabled:opacity-30', p.toSize === sz ? 'border-transparent bg-brand-gradient text-white shadow-[0_2px_0_#8f0005,0_3px_0_#7f0005]' : 'border-line bg-surface-3 shadow-[0_2px_0_var(--slab-edge-2)]')}><span className="mono font-bold">{sz}</span><span className="mono text-[9px] opacity-70">{n}</span></motion.button>) })}
                      </motion.div>
                    )}
                  </div>
                )
              })}
              {isExchangeOnly && <div className="flex items-center gap-2 rounded-xl border border-info/30 bg-info/10 p-3 text-sm"><Zap className="size-4 text-info" />{L('Isku qiime — ansixin uma baahna. Stock-ga si toos ah ayaa loo cusbooneysiin doonaa.', 'Same price — no approval needed. Stock updates automatically.')}</div>}
            </motion.div>
          )}
          {step === 2 && (
            <motion.div key="s2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
              <div><div className="mb-1.5 text-xs font-bold uppercase tracking-wider text-muted">{L('Sababta', 'Reason')}</div><Select value={reason} onChange={(e) => setReason(e.target.value)}>{RETURN_REASONS.map((r) => <option key={r} value={r}>{L(REASONS_SO[r]!, r)}</option>)}</Select></div>
              <div><div className="mb-1.5 text-xs font-bold uppercase tracking-wider text-muted">{L('Habka lacag-celinta', 'Refund method')}</div>
                <div className="grid grid-cols-3 gap-2">{([['cash', Banknote, 'Cash'], ['evc', Smartphone, 'EVC Plus'], ['store_credit', Gift, L('Deyn dukaan', 'Store credit')]] as const).map(([k, I, l]) => <button key={k} onClick={() => setRefund(k)} className={cn('flex flex-col items-center gap-2 rounded-2xl border p-3 text-sm font-semibold cursor-pointer', refund === k ? 'border-accent bg-accent/10' : 'border-line bg-surface-3')}><I className="size-5 text-accent" />{l}</button>)}</div>
              </div>
              <div className="flex items-center justify-between rounded-2xl border border-warning/30 bg-warning/10 p-4"><div className="text-sm">{L('Lacagta la celinayo (marka la ansixiyo)', 'Refund amount (once approved)')}</div><div className="mono text-3xl font-extrabold">{fmtUSD(refundAmt, 2)}</div></div>
              {picks.some((p) => p.mode === 'exchange') && <div className="text-xs text-muted">{L('Beddelaadyada isla codsigan ayaa la ansixin doonaa.', 'Exchanges in this request are approved together.')}</div>}
            </motion.div>
          )}
        </AnimatePresence>
      </Dialog>
    </div>
  )
}
