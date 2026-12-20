import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { toast } from 'sonner'
import type { ColumnDef } from '@tanstack/react-table'
import { FileText, Eye, MessageCircle, Zap, Percent, Timer, Trophy, LayoutGrid, List, Download, PenLine, ArrowRight, Sparkles, CheckCircle2, Plus } from 'lucide-react'
import { PageHeader, KpiCard, Tilt3D } from '@sales/components/three'
import { DataTable } from '@sales/components/ui/data-table'
import { Dialog } from '@sales/components/ui/overlays'
import { Avatar, Badge, Button, PillTabs, StatusBadge } from '@sales/components/ui/primitives'
import { OrderBuilder } from '@sales/components/sales/OrderBuilder'
import { DocDialog } from '@sales/components/sales/DocDialog'
import { downloadPdf, WhatsAppSend, type DocData } from '@sales/components/sales/Proforma'
import { quoteDoc } from '@sales/components/sales/toDoc'
import { useSales } from '@sales/store/sales'
import { TODAY, type QStatus, type SQuote, type WOrder } from '@sales/data/sales'
import { useL, useT } from '@sales/i18n'
import { useUI } from '@sales/store/ui'
import { cn, fmtUSD } from '@sales/lib/utils'

const daysBetween = (a: string, b: string) => Math.round((new Date(a).getTime() - new Date(b).getTime()) / 86400000)

export default function QuotationsPage() {
  const L = useL()
  const t = useT()
  const nav = useNavigate()
  const lang = useUI((s) => s.lang)
  const [sp, setSp] = useSearchParams()
  const { quotes, customers, setQuoteStatus, reviseQuote, convertQuote } = useSales()
  const [tab, setTab] = useState<'all' | QStatus>('all')
  const [view, setView] = useState<'cards' | 'table'>('cards')
  const [builder, setBuilder] = useState(false)
  const [doc, setDoc] = useState<DocData | null>(null)
  const [waQ, setWaQ] = useState<SQuote | null>(null)
  const [converted, setConverted] = useState<{ q: SQuote; o: WOrder } | null>(null)

  useEffect(() => {
    if (sp.get('new')) { setBuilder(true); sp.delete('new'); setSp(sp, { replace: true }) }
    const id = sp.get('id'); if (id) { const q = quotes.find((x) => x.id === id); if (q) setDoc(quoteDoc(q, customers)); sp.delete('id'); setSp(sp, { replace: true }) }
  }, [sp, setSp, quotes, customers])

  const list = tab === 'all' ? quotes : quotes.filter((q) => q.status === tab)
  const open = quotes.filter((q) => ['draft', 'sent', 'viewed', 'accepted'].includes(q.status))
  const decided = quotes.filter((q) => ['converted', 'rejected', 'expired'].includes(q.status))
  const win = Math.round((quotes.filter((q) => q.status === 'converted').length / Math.max(1, decided.length)) * 100)
  const expSoon = open.filter((q) => daysBetween(q.validUntil, TODAY) <= 3)
  const count = (s: QStatus) => quotes.filter((q) => q.status === s).length
  const docQ = doc ? quotes.find((q) => q.id === doc.id) : null

  const convert = (q: SQuote) => {
    const o = convertQuote(q.id)
    if (!o) return
    setDoc(null)
    setConverted({ q, o })
    toast.success(L('1-Click: qiimo-sheeg → iib ✓', '1-Click: quote → sale ✓'), { description: `${q.id} → ${o.id} · +${fmtUSD(o.commission, 2)} ${L('komishan', 'commission')}` })
  }

  const cols = useMemo<ColumnDef<SQuote, any>[]>(() => [
    { accessorKey: 'id', header: 'Ref', cell: ({ row }) => <div><div className="mono font-semibold">{row.original.id}{row.original.version > 1 && <span className="ml-1 text-[10px] text-violet">v{row.original.version}</span>}</div><div className="mono text-[11px] text-muted">{row.original.date}</div></div> },
    { accessorKey: 'customer', header: L('Macmiil', 'Customer'), cell: ({ row }) => <div className="flex items-center gap-2"><Avatar name={row.original.customer} hue={customers.find((c) => c.id === row.original.customerId)?.hue ?? 10} size={28} /><span className="truncate">{row.original.customer}</span></div> },
    { accessorKey: 'total', header: L('Wadar', 'Total'), cell: ({ getValue }) => <span className="mono font-bold">{fmtUSD(getValue(), 2)}</span> },
    { accessorKey: 'validUntil', header: L('Ansax ilaa', 'Valid until'), cell: ({ getValue }) => { const d = daysBetween(getValue(), TODAY); return <span className={cn('mono text-xs', d < 0 ? 'text-muted line-through' : d <= 3 ? 'text-danger' : '')}>{getValue()}</span> } },
    { accessorKey: 'views', header: L('Eegid', 'Views'), cell: ({ getValue }) => <span className="mono flex items-center gap-1 text-violet"><Eye className="size-3.5" />{getValue()}</span> },
    { accessorKey: 'status', header: t('c.status'), cell: ({ getValue }) => <StatusBadge status={getValue()} /> },
    { id: 'go', header: '', cell: ({ row }) => ['sent', 'viewed', 'accepted', 'draft'].includes(row.original.status) ? <Button size="sm" variant="primary" onClick={(e) => { e.stopPropagation(); convert(row.original) }}><Zap />{L('Iib ka dhig', 'Convert')}</Button> : row.original.orderId ? <span className="mono text-[11px] text-accent">→ {row.original.orderId}</span> : null },
  ], [L, t, customers]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="space-y-6">
      <PageHeader crumbs={['Sales', t('g.selling'), t('nav.quotations')]} title={t('nav.quotations')} icon={<FileText />}
        subtitle={L('Qiimo-sheeg Proforma ah — PDF, WhatsApp, la socodka eegidda iyo 1-click iib ka dhig.', 'Proforma quotations — PDF, WhatsApp, view tracking and 1-click convert to sale.')}
        actions={<><PillTabs id="qv" size="sm" value={view} onChange={setView} items={[{ value: 'cards', label: '', icon: <LayoutGrid /> }, { value: 'table', label: '', icon: <List /> }]} /><Button variant="primary" onClick={() => setBuilder(true)}><Plus />{L('Qiimo-sheeg cusub', 'New quotation')}</Button></>} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard index={0} label={L('Qiimo-sheeg furan', 'Open pipeline')} value={open.reduce((a, q) => a + q.total, 0)} format={(n) => fmtUSD(n)} icon={<FileText />} foot={`${open.length} ${L('qiimo-sheeg', 'quotes')}`} />
        <KpiCard index={1} label={L('Heerka guusha', 'Win rate')} value={win} format={(n) => `${Math.round(n)}%`} icon={<Trophy />} tone="c-success" delta={4.2} />
        <KpiCard index={2} label={L('La eegay (WhatsApp)', 'Viewed (WhatsApp)')} value={quotes.reduce((a, q) => a + q.views, 0)} icon={<Eye />} tone="c-violet" foot={L('La socod toos ah marka la furo', 'Live tracking when opened')} />
        <KpiCard index={3} label={L('Dhacaya 3 maalmood', 'Expiring ≤ 3 days')} value={expSoon.length} icon={<Timer />} tone="c-danger" foot={expSoon.map((q) => q.id).join(' · ') || '—'} />
      </div>

      <PillTabs id="qs" value={tab} onChange={setTab} className="flex-wrap" items={[
        { value: 'all', label: t('c.all'), count: quotes.length }, { value: 'draft', label: L('Qabyo', 'Draft'), count: count('draft') }, { value: 'sent', label: L('La diray', 'Sent'), count: count('sent') },
        { value: 'viewed', label: L('La eegay', 'Viewed'), count: count('viewed') }, { value: 'accepted', label: L('La aqbalay', 'Accepted'), count: count('accepted') }, { value: 'converted', label: L('Iib noqday', 'Converted'), count: count('converted') },
        { value: 'expired', label: L('Dhacay', 'Expired'), count: count('expired') }, { value: 'rejected', label: L('La diiday', 'Rejected'), count: count('rejected') },
      ]} />

      {view === 'table' ? (
        <DataTable data={list} columns={cols} onRowClick={(q) => setDoc(quoteDoc(q, customers))} exportName="quotations" />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4" style={{ perspective: 1400 }}>
          <AnimatePresence>
            {list.map((q, i) => {
              const left = daysBetween(q.validUntil, TODAY)
              const live = ['draft', 'sent', 'viewed', 'accepted'].includes(q.status)
              const c = customers.find((x) => x.id === q.customerId)
              return (
                <motion.div key={q.id} layout initial={{ opacity: 0, rotateY: -40, y: 30 }} animate={{ opacity: 1, rotateY: 0, y: 0 }} exit={{ opacity: 0, scale: 0.8 }} transition={{ delay: Math.min(i, 12) * 0.04, type: 'spring', stiffness: 120, damping: 16 }}>
                  <Tilt3D max={8}>
                    <div className={cn('slab group relative h-full overflow-hidden p-5', q.status === 'viewed' && 'beam')}>
                      <div className="pointer-events-none absolute -right-8 -top-8 size-32 rounded-full opacity-40 blur-2xl" style={{ background: 'radial-gradient(circle, rgba(233,67,18,.6), transparent 70%)' }} />
                      {/* folded corner */}
                      <div className="absolute right-0 top-0 size-10" style={{ background: 'linear-gradient(225deg, var(--bg) 50%, rgba(252,131,33,.35) 50%)', transform: 'translateZ(20px)' }} />
                      <div className="relative flex items-start justify-between gap-2" style={{ transform: 'translateZ(30px)' }}>
                        <div className="mono text-xs font-bold text-accent">{q.id}{q.version > 1 && <span className="ml-1 rounded bg-violet/15 px-1 text-violet">v{q.version}</span>}</div>
                        <StatusBadge status={q.status} />
                      </div>
                      <div className="relative mt-3 flex items-center gap-3" style={{ transform: 'translateZ(40px)' }}>
                        <Avatar name={q.customer} hue={c?.hue ?? 10} size={40} />
                        <div className="min-w-0"><div className="truncate font-semibold">{q.customer}</div><div className="truncate text-[11px] text-muted">{c?.contact} · {c?.city}</div></div>
                      </div>
                      <div className="relative mt-4" style={{ transform: 'translateZ(50px)' }}>
                        <div className="mono text-3xl font-black tracking-tight">{fmtUSD(q.total)}</div>
                        <div className="mt-1 flex items-center gap-3 text-[11px] text-muted"><span>{q.lines.length} SKU · {q.lines.reduce((a, l) => a + Math.floor(l.qty / l.cartonQty), 0)} ctn</span><span className="flex items-center gap-1 text-violet"><Eye className="size-3" />{q.views}</span>{q.sentVia && <span>{q.sentVia === 'whatsapp' ? '💬' : '📄'}</span>}</div>
                      </div>
                      {live && (
                        <div className="relative mt-3">
                          <div className="flex justify-between text-[10px] text-muted"><span>{L('Ansaxnimada', 'Validity')}</span><span className={cn('mono', left <= 3 && 'font-bold text-danger')}>{left >= 0 ? `${left} ${L('maalmood', 'days')}` : L('Dhacay', 'Expired')}</span></div>
                          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface-3"><div className={cn('h-full rounded-full', left <= 3 ? 'bg-danger' : 'bg-brand-gradient')} style={{ width: `${Math.max(4, Math.min(100, (left / 14) * 100))}%` }} /></div>
                        </div>
                      )}
                      <div className="relative mt-4 flex gap-1.5" style={{ transform: 'translateZ(30px)' }}>
                        <Button size="sm" className="flex-1" onClick={() => setDoc(quoteDoc(q, customers))}><Eye />{L('Eeg', 'Open')}</Button>
                        <Button size="sm" variant="ghost" onClick={() => setWaQ(q)}><MessageCircle /></Button>
                        <Button size="sm" variant="ghost" onClick={() => downloadPdf(quoteDoc(q, customers), lang)}><Download /></Button>
                        {live ? <Button size="sm" variant="primary" onClick={() => convert(q)}><Zap />{L('Iib', 'Sale')}</Button> : q.orderId ? <Button size="sm" variant="ghost" onClick={() => nav(`/sales/wholesale?id=${q.orderId}`)}><ArrowRight /></Button> : null}
                      </div>
                    </div>
                  </Tilt3D>
                </motion.div>
              )
            })}
          </AnimatePresence>
        </div>
      )}

      <OrderBuilder mode="quote" open={builder} onOpenChange={setBuilder} onDone={(d) => setDoc(d)} />
      <DocDialog doc={doc} open={!!doc} onOpenChange={(v) => !v && setDoc(null)} onSent={() => docQ && docQ.status === 'draft' && setQuoteStatus(docQ.id, 'sent')}
        extra={docQ && ['draft', 'sent', 'viewed', 'accepted'].includes(docQ.status) && <>
          <Button variant="ghost" onClick={() => { reviseQuote(docQ.id); toast(L(`${docQ.id} — nooc cusub v${docQ.version + 1}`, `${docQ.id} revised to v${docQ.version + 1}`)); setDoc(null) }}><PenLine />{L('Dib u eeg', 'Revise')}</Button>
          <Button variant="success" onClick={() => convert(docQ)}><Zap />{L('1-Click iib ka dhig', '1-Click convert')}</Button>
        </>} />
      <WhatsAppSend open={!!waQ} onOpenChange={(v) => !v && setWaQ(null)} customerId={waQ?.customerId ?? null} tpl="quotation" vars={{ ref: waQ?.id ?? '', amount: fmtUSD(waQ?.total ?? 0, 2), date: waQ?.validUntil ?? '' }} attachment={waQ ? `${waQ.id}.pdf` : undefined} onSent={() => waQ && waQ.status === 'draft' && setQuoteStatus(waQ.id, 'sent')} />

      <Dialog open={!!converted} onOpenChange={(v) => !v && setConverted(null)} title={L('Iib ayaa la sameeyay! 🎉', 'Sale created! 🎉')} icon={<Sparkles className="size-5" />} description={converted ? `${converted.q.customer}` : ''}
        footer={<><Button variant="ghost" onClick={() => setConverted(null)}>{L('Xidh', 'Close')}</Button><Button variant="primary" onClick={() => { const id = converted!.o.id; setConverted(null); nav(`/sales/wholesale?id=${id}`) }}>{L('Fur dalabka', 'Open order')}<ArrowRight /></Button></>}>
        {converted && (
          <div className="flex items-center justify-center gap-4 py-4" style={{ perspective: 800 }}>
            <motion.div initial={{ rotateY: 0 }} animate={{ rotateY: -25, x: -10 }} className="slab w-36 p-4 text-center"><FileText className="mx-auto size-6 text-violet" /><div className="mono mt-1 text-xs font-bold">{converted.q.id}</div><Badge tone="violet" className="mt-1">Proforma</Badge></motion.div>
            <motion.div initial={{ scale: 0 }} animate={{ scale: [0, 1.4, 1], rotate: [0, 20, 0] }} transition={{ delay: 0.2 }}><Zap className="size-8 text-accent drop-shadow-[0_0_12px_#FC8321]" /></motion.div>
            <motion.div initial={{ rotateY: 90, opacity: 0 }} animate={{ rotateY: 25, opacity: 1, x: 10 }} transition={{ delay: 0.35, type: 'spring' }} className="slab beam w-36 p-4 text-center"><CheckCircle2 className="mx-auto size-6 text-success" /><div className="mono mt-1 text-xs font-bold">{converted.o.id}</div><div className="mono mt-1 text-lg font-black">{fmtUSD(converted.o.total)}</div><div className="mono text-[10px] text-success">+{fmtUSD(converted.o.commission, 2)}</div></motion.div>
          </div>
        )}
        <div className="flex items-center gap-2 rounded-xl bg-surface-3 p-3 text-xs text-muted"><Percent className="size-4 text-accent" />{L('Stock-ga waa la xajiyay, maamulaha iyo bakhaarka waa la ogeysiiyay.', 'Stock reserved; manager and warehouse notified in real-time.')}</div>
      </Dialog>
    </div>
  )
}
