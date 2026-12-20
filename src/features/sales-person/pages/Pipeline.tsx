import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { toast } from 'sonner'
import { KanbanSquare, Plus, Flame, CalendarClock, Target, TrendingUp, Trophy, GripVertical } from 'lucide-react'
import { PageHeader, KpiCard, Card, CardHeader } from '@sales/components/three'
import { Funnel3D } from '@sales/components/three/sales'
import { Dialog } from '@sales/components/ui/overlays'
import { Avatar, Button, Field, Input, Select } from '@sales/components/ui/primitives'
import { useSales } from '@sales/store/sales'
import { DEAL_STAGES, dayStr, type DealStage } from '@sales/data/sales'
import { useL, useT } from '@sales/i18n'
import { cn, fmtUSD } from '@sales/lib/utils'

export default function PipelinePage() {
  const L = useL()
  const t = useT()
  const [sp, setSp] = useSearchParams()
  const { deals, moveDeal, addDeal, customers } = useSales()
  const [drag, setDrag] = useState<string | null>(null)
  const [over, setOver] = useState<DealStage | null>(null)
  const [add, setAdd] = useState(false)
  const [form, setForm] = useState({ title: '', customerId: customers[0]!.id, value: 5000, stage: 'prospect' as DealStage })
  useEffect(() => { if (sp.get('new')) { setAdd(true); sp.delete('new'); setSp(sp, { replace: true }) } }, [sp, setSp])

  const open = deals.filter((d) => !['won', 'lost'].includes(d.stage))
  const weighted = open.reduce((a, d) => a + (d.value * d.prob) / 100, 0)
  const won = deals.filter((d) => d.stage === 'won')
  const drop = (stage: DealStage) => {
    if (!drag) return
    const d = deals.find((x) => x.id === drag)
    if (d && d.stage !== stage) {
      moveDeal(drag, stage)
      if (stage === 'won') toast.success(L('Heshiis waa la guuleystay! 🏆', 'Deal won! 🏆'), { description: `${d.title} · ${fmtUSD(d.value)}` })
      else toast(L(`U guuray: ${DEAL_STAGES.find((s) => s.key === stage)!.so}`, `Moved to ${DEAL_STAGES.find((s) => s.key === stage)!.en}`), { description: d.title })
    }
    setDrag(null); setOver(null)
  }

  return (
    <div className="space-y-6">
      <PageHeader crumbs={['Sales', t('g.selling'), t('nav.pipeline')]} title={t('nav.pipeline')} icon={<KanbanSquare />}
        subtitle={L('Jiid oo dhig heshiisyada marxaladaha — laga bilaabo fursad ilaa guul.', 'Drag deals across stages — from prospect to won.')}
        actions={<Button variant="primary" onClick={() => setAdd(true)}><Plus />{L('Heshiis cusub', 'New deal')}</Button>} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard index={0} label={L('Pipeline furan', 'Open pipeline')} value={open.reduce((a, d) => a + d.value, 0)} format={(n) => fmtUSD(n)} icon={<KanbanSquare />} foot={`${open.length} ${L('heshiis', 'deals')}`} />
        <KpiCard index={1} label={L('Qiimaha la miisaamay', 'Weighted forecast')} value={weighted} format={(n) => fmtUSD(n)} icon={<TrendingUp />} tone="c-violet" foot={L('Qiimo × suurtagalnimo', 'Value × probability')} />
        <KpiCard index={2} label={L('La guuleystay', 'Won this month')} value={won.reduce((a, d) => a + d.value, 0)} format={(n) => fmtUSD(n)} icon={<Trophy />} tone="c-success" delta={18.2} />
        <KpiCard index={3} label={L('Heshiisyo kulul', 'Hot deals')} value={deals.filter((d) => d.hot && !['won', 'lost'].includes(d.stage)).length} icon={<Flame />} tone="c-danger" foot={L('U baahan wicitaan maanta', 'Need a call today')} />
      </div>

      <div className="flex gap-4 overflow-x-auto pb-3" style={{ perspective: 1600 }}>
        {DEAL_STAGES.map((s, si) => {
          const col = deals.filter((d) => d.stage === s.key)
          return (
            <motion.div key={s.key} initial={{ opacity: 0, rotateX: -25, y: 30 }} animate={{ opacity: 1, rotateX: 0, y: 0 }} transition={{ delay: si * 0.07 }}
              onDragOver={(e) => { e.preventDefault(); setOver(s.key) }} onDragLeave={() => setOver(null)} onDrop={() => drop(s.key)}
              className={cn('kanban-col slab flex w-[262px] shrink-0 flex-col !p-3', over === s.key && 'drop')}>
              <div className="mb-3 flex items-center gap-2 px-1">
                <span className="size-3 rounded-full shadow-[0_0_10px_currentColor]" style={{ background: s.color, color: s.color }} />
                <span className="font-display font-semibold">{L(s.so, s.en)}</span>
                <span className="mono rounded-md bg-surface-3 px-1.5 text-[11px] text-muted">{col.length}</span>
                <span className="mono ml-auto text-xs font-bold">{fmtUSD(col.reduce((a, d) => a + d.value, 0))}</span>
              </div>
              <div className="h-1 rounded-full" style={{ background: s.color, boxShadow: `0 0 12px ${s.color}` }} />
              <div className="mt-3 flex min-h-[360px] flex-col gap-2.5">
                <AnimatePresence>
                  {col.map((d) => (
                    <motion.div key={d.id} layout layoutId={d.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                      draggable onDragStart={() => setDrag(d.id)} onDragEnd={() => { setDrag(null); setOver(null) }}
                      className={cn('deal-card cursor-grab rounded-2xl border border-line bg-surface-2 p-3 shadow-[0_2px_0_var(--slab-edge),0_4px_0_var(--slab-edge-2),0_14px_24px_-14px_rgba(0,0,0,.6)] active:cursor-grabbing', drag === d.id && 'dragging')}>
                      <div className="flex items-start gap-2">
                        <GripVertical className="mt-0.5 size-4 shrink-0 text-muted" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 text-sm font-semibold">{d.hot && <Flame className="size-3.5 shrink-0 text-accent" />}<span className="truncate">{d.title}</span></div>
                          <div className="mt-1 flex items-center gap-1.5"><Avatar name={d.customer} hue={d.hue} size={20} /><span className="truncate text-[11px] text-muted">{d.customer}</span></div>
                        </div>
                      </div>
                      <div className="mt-3 flex items-end justify-between">
                        <div><div className="mono text-lg font-black">{fmtUSD(d.value)}</div><div className="text-[10px] text-muted">{d.items}</div></div>
                        <div className="text-right text-[10px] text-muted"><div className="flex items-center justify-end gap-1"><CalendarClock className="size-3" />{d.close}</div><div className="mono font-bold" style={{ color: s.color }}>{d.prob}%</div></div>
                      </div>
                      <div className="mt-2 h-1 overflow-hidden rounded-full bg-surface-3"><div className="h-full rounded-full" style={{ width: `${d.prob}%`, background: s.color }} /></div>
                      <div className="mt-2 flex gap-1">
                        {DEAL_STAGES.filter((x) => x.key !== d.stage).slice(0, 6).map((x) => <button key={x.key} title={L(x.so, x.en)} onClick={() => moveDeal(d.id, x.key)} className="size-3 rounded-full opacity-40 transition hover:scale-125 hover:opacity-100 cursor-pointer" style={{ background: x.color }} />)}
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
                {col.length === 0 && <div className="grid flex-1 place-items-center rounded-2xl border border-dashed border-line text-xs text-muted">{L('Halkan ku dhig', 'Drop here')}</div>}
              </div>
            </motion.div>
          )
        })}
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader title={L('Funnel-ka heshiisyada', 'Deal funnel')} icon={<Target />} />
          <Funnel3D height={280} stages={DEAL_STAGES.filter((s) => s.key !== 'lost').map((s) => ({ label: L(s.so, s.en), value: deals.filter((d) => d.stage === s.key).reduce((a, d) => a + d.value, 0), count: deals.filter((d) => d.stage === s.key).length, color: s.color }))} />
        </Card>
        <Card>
          <CardHeader title={L('Xiritaanka soo socda', 'Closing soon')} icon={<CalendarClock />} />
          <div className="space-y-2">
            {[...open].sort((a, b) => a.close.localeCompare(b.close)).slice(0, 7).map((d) => (
              <div key={d.id} className="flex items-center gap-3 rounded-xl bg-surface-3 p-2.5">
                <Avatar name={d.customer} hue={d.hue} size={32} />
                <div className="min-w-0 flex-1"><div className="truncate text-sm font-semibold">{d.title}</div><div className="truncate text-[11px] text-muted">{d.customer}</div></div>
                <span className="mono text-xs text-muted">{d.close}</span>
                <span className="mono w-20 text-right text-sm font-bold">{fmtUSD(d.value)}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Dialog open={add} onOpenChange={setAdd} icon={<Plus className="size-5" />} title={L('Heshiis cusub', 'New deal')}
        footer={<><Button variant="ghost" onClick={() => setAdd(false)}>{t('c.cancel')}</Button><Button variant="primary" disabled={form.title.length < 3} onClick={() => { const c = customers.find((x) => x.id === form.customerId)!; addDeal({ ...form, customer: c.name, hue: c.hue, prob: 10, close: dayStr(-21), items: '—' }); setAdd(false); setForm({ ...form, title: '' }); toast.success(L('Heshiis waa lagu daray', 'Deal added')) }}>{t('c.create')}</Button></>}>
        <div className="space-y-3">
          <Field label={L('Magaca heshiiska', 'Deal title')}><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder={L('tusaale: Dalabka Ciidda', 'e.g. Eid restock')} /></Field>
          <Field label={L('Macmiil', 'Customer')}><Select value={form.customerId} onChange={(e) => setForm({ ...form, customerId: e.target.value })}>{customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label={L('Qiimaha $', 'Value $')}><Input type="number" value={form.value} onChange={(e) => setForm({ ...form, value: Number(e.target.value) })} /></Field>
            <Field label={L('Marxalad', 'Stage')}><Select value={form.stage} onChange={(e) => setForm({ ...form, stage: e.target.value as DealStage })}>{DEAL_STAGES.slice(0, 4).map((s) => <option key={s.key} value={s.key}>{L(s.so, s.en)}</option>)}</Select></Field>
          </div>
        </div>
      </Dialog>
    </div>
  )
}
