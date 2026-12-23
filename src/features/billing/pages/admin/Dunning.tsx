import { useState } from 'react'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { AlarmClock, BellRing, CheckCircle2, CircleDollarSign, Lock, MessageCircle, RefreshCcw, Siren, TrendingUp } from 'lucide-react'
import { Card, CardHeader, KpiCard, PageHeader } from '@billing/components/three'
import { Avatar, Badge, Button } from '@billing/components/ui/primitives'
import { planById, provider, type DunCase, type DunStage } from '@billing/data/billing'
import { useAdmin } from '@billing/store/admin'
import { useUI } from '@billing/store/ui'
import { useL } from '@billing/i18n'
import { cn, fmtUSD } from '@billing/lib/utils'

const COLS: { id: DunStage; en: string; so: string; tone: string; day: string }[] = [
  { id: 'retry1', en: 'Retry 1', so: 'Isku day 1', tone: '#FFB547', day: 'D+1' },
  { id: 'retry2', en: 'Retry 2', so: 'Isku day 2', tone: '#F36A19', day: 'D+3' },
  { id: 'final', en: 'Final notice', so: 'Digniin u dambeysa', tone: '#E94312', day: 'D+5' },
  { id: 'suspended', en: 'Suspended', so: 'La hakiyay', tone: '#FF4D6A', day: 'D+10' },
  { id: 'recovered', en: 'Recovered', so: 'La soo celiyay', tone: '#22D39A', day: '✓' },
]

export default function DunningPage() {
  const L = useL()
  const lang = useUI((s) => s.lang)
  const cases = useAdmin((s) => s.dunning)
  const retry = useAdmin((s) => s.retryCase)
  const move = useAdmin((s) => s.moveCase)
  const settings = useAdmin((s) => s.settings)
  const [drag, setDrag] = useState<string | null>(null)
  const [over, setOver] = useState<DunStage | null>(null)
  const open = cases.filter((c) => c.stage !== 'recovered')
  const recovered = cases.filter((c) => c.stage === 'recovered')
  const atRisk = open.reduce((a, b) => a + b.amount, 0)
  const rec = recovered.reduce((a, b) => a + b.amount, 0)

  const doRetry = (c: DunCase) => {
    const ok = retry(c.id)
    if (ok) toast.success(L('Lacagta waa la helay ✓', 'Payment recovered ✓'), { description: `${c.tenant} · ${fmtUSD(c.amount)} · ${provider(c.method).name}` })
    else toast.error(L('Wali way fashilantay', 'Still failing'), { description: `${c.tenant} · ${lang === 'so' ? c.reason.so : c.reason.en}` })
  }

  return (
    <div className="space-y-5">
      <PageHeader crumbs={['Super Admin', 'Dunning']} title={L('Lacagaha fashilmay (dunning)', 'Dunning & failed payments')} subtitle={L('Isku-day otomaatig ah, xasuusin WhatsApp/SMS, kadibna hakin. Jiid kaarka si aad u beddesho marxaladda.', 'Automatic retries, WhatsApp/SMS reminders, then suspension. Drag a card to change its stage.')} icon={<Siren />}
        actions={<Button variant="primary" onClick={() => { open.filter((c) => c.stage !== 'suspended').forEach(doRetry) }}><RefreshCcw />{L('Isku day dhammaan', 'Retry all')}</Button>} />

      <div className="grid grid-cols-2 gap-5 xl:grid-cols-4">
        <KpiCard index={0} label={L('Khatar ku jira', 'At risk')} value={atRisk} format={(n) => fmtUSD(n)} icon={<AlarmClock />} tone="c-warning" />
        <KpiCard index={1} label={L('La soo celiyay', 'Recovered')} value={rec} format={(n) => fmtUSD(n)} icon={<CheckCircle2 />} tone="c-success" delta={12.4} />
        <KpiCard index={2} label={L('Heerka soo celinta', 'Recovery rate')} value={(recovered.length / cases.length) * 100} format={(n) => `${n.toFixed(0)}%`} icon={<TrendingUp />} tone="c-info" />
        <KpiCard index={3} label={L('La hakiyay', 'Suspended')} value={cases.filter((c) => c.stage === 'suspended').length} icon={<Lock />} tone="c-danger" />
      </div>

      <Card>
        <CardHeader title={L('Jadwalka isku-dayga', 'Retry schedule')} subtitle={L(`Muddo raaf ah ${settings.graceDays} maalmood · hakin maalinta ${settings.suspendAfter}`, `${settings.graceDays}-day grace · suspend on day ${settings.suspendAfter}`)} icon={<BellRing />} />
        <div className="relative flex items-center justify-between gap-2 overflow-x-auto px-2 py-4">
          <div className="absolute inset-x-6 top-1/2 h-1 -translate-y-1/2 rounded-full bg-gradient-to-r from-warning via-brand-3 to-danger opacity-60" />
          {[{ d: 'D0', en: 'Charge fails', so: 'Lacagtu way fashilantay', i: CircleDollarSign }, ...settings.retryDays.map((d, k) => ({ d: `D+${d}`, en: `Retry ${k + 1} + WhatsApp`, so: `Isku day ${k + 1} + WhatsApp`, i: MessageCircle })), { d: `D+${settings.suspendAfter}`, en: 'Suspend (read-only)', so: 'Hakin (akhris-kaliya)', i: Lock }].map((s, i) => (
            <motion.div key={s.d} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * 0.1 }} className="relative z-10 flex min-w-[110px] flex-col items-center text-center">
              <div className={cn('cube size-11 [&_svg]:size-5', i === 0 ? 'c-warning' : s.d.includes(String(settings.suspendAfter)) ? 'c-danger' : '')}><s.i /></div>
              <div className="mono mt-2 text-xs font-bold">{s.d}</div>
              <div className="text-[11px] text-muted">{L(s.so, s.en)}</div>
            </motion.div>
          ))}
        </div>
      </Card>

      <div className="grid gap-4 overflow-x-auto pb-2 lg:grid-cols-5">
        {COLS.map((col) => {
          const items = cases.filter((c) => c.stage === col.id)
          return (
            <div key={col.id} onDragOver={(e) => { e.preventDefault(); setOver(col.id) }} onDragLeave={() => setOver(null)}
              onDrop={() => { if (drag) { move(drag, col.id); toast(L('Marxaladda waa la beddelay', 'Stage updated'), { description: L(col.so, col.en) }) } setDrag(null); setOver(null) }}
              className={cn('kanban-col min-w-[230px] rounded-3xl border border-line p-3', over === col.id && 'drop')}>
              <div className="mb-3 flex items-center justify-between px-1">
                <div className="flex items-center gap-2"><span className="size-2.5 rounded-full" style={{ background: col.tone, boxShadow: `0 0 10px ${col.tone}` }} /><span className="text-sm font-semibold">{L(col.so, col.en)}</span></div>
                <span className="mono rounded-md bg-surface-2 px-1.5 text-xs text-muted">{col.day} · {items.length}</span>
              </div>
              <div className="space-y-2.5">
                {items.map((c) => (
                  <div key={c.id} draggable onDragStart={() => setDrag(c.id)} onDragEnd={() => setDrag(null)} className={cn('deal-card slab !rounded-2xl !p-3 cursor-grab', drag === c.id && 'dragging')}>
                    <div className="flex items-center gap-2"><Avatar name={c.tenant} hue={c.hue} size={28} /><div className="min-w-0 flex-1"><div className="truncate text-sm font-semibold">{c.tenant}</div><div className="mono text-[10px] text-muted">{c.tenantId}</div></div></div>
                    <div className="mt-2 flex items-center justify-between"><span className="mono text-lg font-extrabold">{fmtUSD(c.amount)}</span><Badge tone="neutral" className="!text-[10px]">{planById(c.plan).name}</Badge></div>
                    <div className="mt-1 flex items-center gap-1.5 text-[11px] text-muted"><span className="size-2 rounded-full" style={{ background: provider(c.method).color }} />{provider(c.method).name} · {lang === 'so' ? c.reason.so : c.reason.en}</div>
                    <div className="mt-1 text-[10px] text-muted">{L('Isku-dayo', 'Attempts')}: <span className="mono">{c.attempts}</span>{c.nextRetry && <> · {L('Xiga', 'Next')} <span className="mono">{c.nextRetry}</span></>}</div>
                    {col.id !== 'recovered' && (
                      <div className="mt-2.5 flex gap-1.5">
                        <Button size="sm" variant="primary" className="flex-1" onClick={() => doRetry(c)}><RefreshCcw />{L('Isku day', 'Retry')}</Button>
                        <Button size="icon-sm" title="WhatsApp" onClick={() => { const msg = encodeURIComponent(`Asc ${c.tenant}, xasuusin biilka SomBill ERP ee aan la bixin (${fmtUSD(c.amount)}). Fadlan bixi si adeeggu u sii socdo.`); window.open(`https://wa.me/252638486667?text=${msg}`, '_blank', 'noopener,noreferrer'); toast.success(L('Xasuusin WhatsApp ayaa la furay', 'WhatsApp reminder opened'), { description: `${c.tenant} · ${fmtUSD(c.amount)}` }) }}><MessageCircle /></Button>
                      </div>
                    )}
                  </div>
                ))}
                {!items.length && <div className="rounded-2xl border border-dashed border-line py-8 text-center text-xs text-muted">—</div>}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
