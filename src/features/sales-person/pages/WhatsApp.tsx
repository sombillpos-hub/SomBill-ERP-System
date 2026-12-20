import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { toast } from 'sonner'
import { MessageCircle, Send, Megaphone, CheckCheck, Check, Reply, Eye, Search, Paperclip, Clock, Users, AlertTriangle, Radio, Sparkles } from 'lucide-react'
import { PageHeader, KpiCard, Card, CardHeader } from '@sales/components/three'
import { Dialog } from '@sales/components/ui/overlays'
import { Avatar, Badge, Button, Field, Input, Select, StatusBadge, Textarea } from '@sales/components/ui/primitives'
import { useSales } from '@sales/store/sales'
import { ME, WA_TPL, dayStr, type WaTemplateKey, type CrmCustomer } from '@sales/data/sales'
import { useL, useT } from '@sales/i18n'
import { cn, fmtUSD } from '@sales/lib/utils'

type Segment = 'all' | 'vip' | 'overdue' | 'upcountry' | 'lead'
const segFilter: Record<Segment, (c: CrmCustomer) => boolean> = {
  all: () => true, vip: (c) => c.stage === 'vip' || c.tier === 'gold', overdue: (c) => c.overdueDays > 0, upcountry: (c) => c.city !== 'Mogadishu', lead: (c) => c.stage === 'lead' || c.stage === 'dormant',
}

function Ticks({ s }: { s: string }) {
  if (s === 'failed') return <AlertTriangle className="size-3 text-danger" />
  if (s === 'sent' || s === 'queued') return <Check className="size-3 text-white/60" />
  return <CheckCheck className={cn('size-3', s === 'read' || s === 'replied' ? 'text-sky-300' : 'text-white/60')} />
}

export default function WhatsAppPage() {
  const L = useL()
  const t = useT()
  const [sp, setSp] = useSearchParams()
  const { wa, customers, campaigns, sendWa, addCampaign } = useSales()
  const [sel, setSel] = useState(customers[0]!.id)
  const [q, setQ] = useState('')
  const [text, setText] = useState('')
  const [bc, setBc] = useState(false)
  const [bTpl, setBTpl] = useState<WaTemplateKey>('new_prices')
  const [bSeg, setBSeg] = useState<Segment>('all')
  const [bName, setBName] = useState('')
  const [bWhen, setBWhen] = useState<'now' | 'later'>('now')
  useEffect(() => { if (sp.get('broadcast')) { setBc(true); sp.delete('broadcast'); setSp(sp, { replace: true }) } }, [sp, setSp])

  const threads = useMemo(() => customers.map((c) => ({ c, msgs: wa.filter((m) => m.customerId === c.id) })).filter((x) => x.c.name.toLowerCase().includes(q.toLowerCase())).sort((a, b) => (b.msgs[0]?.date ?? '').localeCompare(a.msgs[0]?.date ?? '') || (b.msgs[0]?.time ?? '').localeCompare(a.msgs[0]?.time ?? '')), [customers, wa, q])
  const cur = customers.find((c) => c.id === sel)!
  const msgs = wa.filter((m) => m.customerId === sel).slice().reverse()
  const week = wa.filter((m) => m.date >= dayStr(7))
  const rate = (f: (s: string) => boolean) => Math.round((week.filter((m) => f(m.status)).length / Math.max(1, week.length)) * 100)
  const audience = customers.filter(segFilter[bSeg])
  const tpl = WA_TPL.find((x) => x.key === bTpl)!

  const quick = (k: WaTemplateKey) => {
    const x = WA_TPL.find((y) => y.key === k)!
    setText(L(x.bodySo, x.bodyEn).replace(/\{name\}/g, cur.contact.split(' ')[0]!).replace(/\{amount\}/g, fmtUSD(cur.balance)).replace(/\{rep\}/g, ME.first).replace(/\{ref\}/g, 'QT-26421').replace(/\{date\}/g, 'Dec 28'))
  }
  const send = () => {
    if (!text.trim()) return
    sendWa({ to: cur.name, customerId: cur.id, phone: cur.phone, tpl: 'new_prices', text })
    setText('')
    toast.success(L('Fariinta waa la diray', 'Message sent'), { description: `${cur.contact} · ${cur.phone}` })
  }
  const broadcast = () => {
    const name = bName || `${L(tpl.so, tpl.en)} · ${dayStr(0)}`
    if (bWhen === 'now') {
      audience.forEach((c) => sendWa({ to: c.name, customerId: c.id, phone: c.phone, tpl: bTpl, text: L(tpl.bodySo, tpl.bodyEn).replace(/\{name\}/g, c.contact.split(' ')[0]!).replace(/\{amount\}/g, fmtUSD(c.balance)).replace(/\{rep\}/g, ME.first).replace(/\{ref\}/g, '').replace(/\{date\}/g, ''), campaign: name }))
    }
    addCampaign({ name, tpl: bTpl, audience: audience.length, sent: bWhen === 'now' ? audience.length : 0, delivered: 0, read: 0, replied: 0, date: bWhen === 'now' ? dayStr(0) : dayStr(-2), status: bWhen === 'now' ? 'running' : 'scheduled' })
    toast.success(bWhen === 'now' ? L(`Broadcast waxaa loo diray ${audience.length} macmiil 🚀`, `Broadcast sent to ${audience.length} customers 🚀`) : L('Broadcast waa la jadwaleeyay', 'Broadcast scheduled'), { description: name })
    setBc(false); setBName('')
  }

  return (
    <div className="space-y-6">
      <PageHeader crumbs={['Sales', t('g.outreach'), t('nav.whatsapp')]} title={t('nav.whatsapp')} icon={<MessageCircle />}
        subtitle={L('U dir qiimo-sheegyo, qiimayaal cusub iyo xasuusin deyn — mid mid ama broadcast ahaan.', 'Send quotations, new prices and debt reminders — one-to-one or as a broadcast.')}
        actions={<Button variant="primary" onClick={() => setBc(true)}><Megaphone />{L('Broadcast cusub', 'New broadcast')}</Button>} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard index={0} label={L('La diray (7 maalmood)', 'Sent (7 days)')} value={week.length} icon={<Send />} delta={22.5} />
        <KpiCard index={1} label={L('Gaadhay', 'Delivered')} value={rate((s) => s !== 'failed' && s !== 'sent')} format={(n) => `${Math.round(n)}%`} icon={<CheckCheck />} tone="c-info" />
        <KpiCard index={2} label={L('La akhriyay', 'Read rate')} value={rate((s) => s === 'read' || s === 'replied')} format={(n) => `${Math.round(n)}%`} icon={<Eye />} tone="c-violet" />
        <KpiCard index={3} label={L('Jawaabo', 'Replies')} value={wa.filter((m) => m.status === 'replied').length} icon={<Reply />} tone="c-success" foot={L('Jawaab kasta = fursad iib', 'Every reply is a sales lead')} />
      </div>

      <div className="slab grid overflow-hidden !p-0 lg:grid-cols-[320px_1fr_280px]" style={{ minHeight: 560 }}>
        {/* threads */}
        <div className="border-r border-line">
          <div className="border-b border-line p-3"><Input icon={<Search />} placeholder={L('Raadi wada-hadal…', 'Search chats…')} value={q} onChange={(e) => setQ(e.target.value)} /></div>
          <div className="max-h-[500px] overflow-y-auto">
            {threads.map(({ c, msgs: ms }) => (
              <button key={c.id} onClick={() => setSel(c.id)} className={cn('flex w-full items-center gap-3 border-b border-line/60 px-3 py-2.5 text-left transition cursor-pointer', sel === c.id ? 'bg-accent/10' : 'hover:bg-surface-3')}>
                <Avatar name={c.name} hue={c.hue} size={40} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2"><span className="truncate text-sm font-semibold">{c.name}</span><span className="mono shrink-0 text-[10px] text-muted">{ms[0]?.time ?? ''}</span></div>
                  <div className="flex items-center gap-1 truncate text-[11px] text-muted">{ms[0] ? <>{ms[0].status === 'replied' ? <Reply className="size-3 shrink-0 text-success" /> : <CheckCheck className="size-3 shrink-0" />}<span className="truncate">{ms[0].text}</span></> : <span className="italic">{L('Wali lama la xiriirin', 'No messages yet')}</span>}</div>
                </div>
                {ms.some((m) => m.status === 'replied') && <span className="size-2.5 shrink-0 rounded-full bg-success shadow-[0_0_8px_#22D39A]" />}
              </button>
            ))}
          </div>
        </div>
        {/* chat */}
        <div className="flex min-w-0 flex-col">
          <div className="flex items-center gap-3 border-b border-line px-4 py-3">
            <Avatar name={cur.name} hue={cur.hue} size={38} />
            <div className="min-w-0 flex-1"><div className="truncate font-semibold">{cur.name}</div><div className="mono text-[11px] text-muted">{cur.contact} · {cur.phone}</div></div>
            <Badge tone="success" dot>WhatsApp Business</Badge>
          </div>
          <div className="flex-1 space-y-2 overflow-y-auto p-4" style={{ backgroundColor: '#0b141a', backgroundImage: 'radial-gradient(rgba(255,255,255,.035) 1px, transparent 1px)', backgroundSize: '16px 16px', maxHeight: 400 }}>
            <AnimatePresence initial={false}>
              {msgs.length === 0 && <div className="mx-auto mt-16 max-w-xs rounded-xl bg-[#1f2c34] p-3 text-center text-xs text-white/70">{L('Bilow wada-hadal — dooro template hoose', 'Start the conversation — pick a template below')}</div>}
              {msgs.map((m) => (
                <motion.div key={m.id} layout initial={{ opacity: 0, y: 14, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} className="ml-auto max-w-[78%]">
                  <div className="whitespace-pre-line rounded-xl rounded-tr-sm bg-[#005c4b] p-2.5 text-[12.5px] leading-snug text-white shadow-[0_2px_0_rgba(0,0,0,.25)]">
                    {m.attachment && <div className="mb-1.5 flex items-center gap-1.5 rounded-lg bg-black/20 p-2 text-[11px]"><Paperclip className="size-3.5" />{m.attachment}</div>}
                    {m.text}
                    <div className="mt-1 flex items-center justify-end gap-1 text-[10px] text-white/60">{m.campaign && <Radio className="size-3" />}{m.date.slice(5)} {m.time}<Ticks s={m.status} /></div>
                  </div>
                  {m.status === 'replied' && <div className="mr-auto mt-1.5 w-fit max-w-full rounded-xl rounded-tl-sm bg-[#1f2c34] p-2.5 text-[12.5px] text-white">{L('Haa, waan arkay. Berri ayaan soo wacayaa 👍', 'Yes, seen it. Will call you tomorrow 👍')}</div>}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
          <div className="border-t border-line p-3">
            <div className="mb-2 flex gap-1.5 overflow-x-auto">{WA_TPL.map((x) => <button key={x.key} onClick={() => quick(x.key)} className="shrink-0 rounded-full border border-line bg-surface-3 px-2.5 py-1 text-[11px] font-semibold text-fg-2 hover:border-accent/50 hover:text-accent cursor-pointer">{x.icon} {L(x.so, x.en)}</button>)}</div>
            <div className="flex items-end gap-2">
              <Textarea rows={2} className="!min-h-0 flex-1" value={text} onChange={(e) => setText(e.target.value)} placeholder={L('Qor fariin…', 'Type a message…')} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }} />
              <Button variant="primary" size="icon" onClick={send}><Send /></Button>
            </div>
          </div>
        </div>
        {/* context */}
        <div className="hidden border-l border-line p-4 lg:block">
          <div className="text-center"><Avatar name={cur.name} hue={cur.hue} size={64} ring className="mx-auto" /><div className="mt-2 font-semibold">{cur.name}</div><div className="text-xs text-muted">{cur.city}</div></div>
          <div className="mt-4 space-y-2 text-sm">
            {[[L('Deyn', 'Balance'), fmtUSD(cur.balance)], [L('Xad', 'Limit'), fmtUSD(cur.creditLimit)], [L('Dib u dhac', 'Overdue'), `${cur.overdueDays}d`], [L('Dalabyo', 'Orders'), String(cur.orders)], ['Score', String(cur.score)]].map(([k, v]) => <div key={k} className="flex justify-between rounded-lg bg-surface-3 px-3 py-2"><span className="text-muted">{k}</span><span className="mono font-semibold">{v}</span></div>)}
          </div>
          {cur.balance > 0 && <Button className="mt-3 w-full" variant="danger" onClick={() => quick('debt')}><Clock />{L('Xasuusin deyn', 'Debt reminder')}</Button>}
          <Button className="mt-2 w-full" onClick={() => quick('quotation')}><Sparkles />{L('Qiimo-sheeg', 'Quotation')}</Button>
        </div>
      </div>

      <Card>
        <CardHeader title={L('Ololayaasha broadcast', 'Broadcast campaigns')} icon={<Megaphone />} />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {campaigns.map((c, i) => {
            const x = WA_TPL.find((y) => y.key === c.tpl)!
            const steps = [[L('La diray', 'Sent'), c.sent], [L('Gaadhay', 'Delivered'), c.delivered], [L('La akhriyay', 'Read'), c.read], [L('Jawaab', 'Replied'), c.replied]] as const
            return (
              <motion.div key={c.id} initial={{ opacity: 0, rotateY: -30 }} animate={{ opacity: 1, rotateY: 0 }} transition={{ delay: i * 0.06 }} style={{ transformPerspective: 800 }} className="rounded-2xl border border-line bg-surface-3 p-4">
                <div className="flex items-start justify-between gap-2"><div className="text-2xl">{x.icon}</div><StatusBadge status={c.status} /></div>
                <div className="mt-2 font-semibold">{c.name}</div>
                <div className="mono text-[11px] text-muted">{c.id} · {c.date} · <Users className="inline size-3" /> {c.audience}</div>
                <div className="mt-3 space-y-1.5">
                  {steps.map(([k, v], j) => (
                    <div key={k} className="flex items-center gap-2 text-[11px]">
                      <span className="w-16 text-muted">{k}</span>
                      <div className="h-3 flex-1 overflow-hidden rounded bg-surface-2"><motion.div initial={{ width: 0 }} animate={{ width: `${(v / Math.max(1, c.audience)) * 100}%` }} transition={{ delay: 0.2 + j * 0.1 }} className="h-full rounded" style={{ background: ['#5B9BFF', '#A98BFF', '#FC8321', '#22D39A'][j] }} /></div>
                      <span className="mono w-6 text-right">{v}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            )
          })}
        </div>
      </Card>

      <Dialog open={bc} onOpenChange={setBc} className="max-w-3xl" icon={<Megaphone className="size-5" />} title={L('WhatsApp Broadcast', 'WhatsApp broadcast')} description={L('Fariin template ah u dir koox macaamiil ah.', 'Send a template message to a customer segment.')}
        footer={<><Button variant="ghost" onClick={() => setBc(false)}>{t('c.cancel')}</Button><Button variant="primary" onClick={broadcast} disabled={!audience.length}><Send />{bWhen === 'now' ? L(`Dir ${audience.length}`, `Send to ${audience.length}`) : L('Jadwalee', 'Schedule')}</Button></>}>
        <div className="grid gap-5 md:grid-cols-[1fr_250px]">
          <div className="space-y-3">
            <Field label={L('Magaca ololaha', 'Campaign name')}><Input value={bName} onChange={(e) => setBName(e.target.value)} placeholder={L('tusaale: Qiimaha Jannaayo', 'e.g. January prices')} /></Field>
            <Field label="Template"><Select value={bTpl} onChange={(e) => setBTpl(e.target.value as WaTemplateKey)}>{WA_TPL.map((x) => <option key={x.key} value={x.key}>{x.icon} {L(x.so, x.en)}</option>)}</Select></Field>
            <div>
              <div className="mb-1.5 text-xs font-semibold text-fg-2">{L('Dhagaystayaasha', 'Audience')}</div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {([['all', L('Dhammaan', 'Everyone')], ['vip', 'VIP / Gold'], ['overdue', L('Deyn leh', 'Has debt')], ['upcountry', L('Gobollada', 'Upcountry')], ['lead', L('Leads / hurda', 'Leads / dormant')]] as [Segment, string][]).map(([k, l]) => (
                  <button key={k} onClick={() => setBSeg(k)} className={cn('rounded-xl border p-2.5 text-left cursor-pointer transition', bSeg === k ? 'border-accent bg-accent/10' : 'border-line bg-surface-3 hover:border-line-strong')}>
                    <div className="text-xs font-semibold">{l}</div><div className="mono text-lg font-black">{customers.filter(segFilter[k]).length}</div>
                  </button>
                ))}
              </div>
            </div>
            <Field label={L('Goorma', 'When')}><Select value={bWhen} onChange={(e) => setBWhen(e.target.value as 'now' | 'later')}><option value="now">{L('Hadda', 'Now')}</option><option value="later">{L('Jadwalee (Sabti 9:00)', 'Schedule (Sat 9:00)')}</option></Select></Field>
            <div className="flex -space-x-2">{audience.slice(0, 10).map((c) => <Avatar key={c.id} name={c.name} hue={c.hue} size={30} className="ring-2 ring-surface-2" />)}{audience.length > 10 && <span className="mono grid size-[30px] place-items-center rounded-full bg-surface-3 text-[10px] ring-2 ring-surface-2">+{audience.length - 10}</span>}</div>
          </div>
          <motion.div key={bTpl} initial={{ rotateY: -30, opacity: 0 }} animate={{ rotateY: -10, opacity: 1 }} style={{ transformPerspective: 900 }} className="mx-auto w-[240px] rounded-[34px] border-[6px] border-[#2a1512] bg-[#0b141a] p-2 shadow-[18px_24px_40px_-12px_rgba(0,0,0,.7)]">
            <div className="flex items-center gap-2 rounded-t-[24px] bg-[#1f2c34] px-3 py-2 text-white"><Radio className="size-4 text-success" /><div className="text-[11px] font-semibold">Broadcast · {audience.length}</div></div>
            <div className="h-[280px] rounded-b-[24px] p-2" style={{ backgroundColor: '#0b141a' }}>
              <div className="ml-auto max-w-[94%] whitespace-pre-line rounded-xl rounded-tr-sm bg-[#005c4b] p-2 text-[10.5px] leading-snug text-white">{L(tpl.bodySo, tpl.bodyEn).replace(/\{name\}/g, 'Cabdi').replace(/\{amount\}/g, '$1,240').replace(/\{rep\}/g, ME.first).replace(/\{ref\}/g, 'QT-26421').replace(/\{date\}/g, 'Dec 28')}<div className="mt-1 flex justify-end"><CheckCheck className="size-3 text-sky-300" /></div></div>
            </div>
          </motion.div>
        </div>
      </Dialog>
    </div>
  )
}
