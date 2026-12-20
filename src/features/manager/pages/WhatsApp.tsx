import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { toast } from 'sonner'
import { MessageCircle, Send, CheckCheck, Check, Clock, XCircle, Megaphone, Receipt, BellRing, FileText, Users, Smartphone, Wifi, BatteryFull } from 'lucide-react'
import { Card, CardHeader, KpiCard, PageHeader, Tilt3D } from '@manager/components/three'
import { Avatar, Badge, Button, Field, PillTabs, Select, StatusBadge, Textarea } from '@manager/components/ui/primitives'
import { useL, useT } from '@manager/i18n'
import { customers, waMessages as seed, WA_TEMPLATES, type WaMsg } from '@manager/data/mock'
import { cn, fmtNum, fmtUSD } from '@manager/lib/utils'

const TPL_ICON = { receipt: Receipt, debt_reminder: BellRing, quotation: FileText, promo: Megaphone, po: Send }

function Phone({ name, body }: { name: string; body: string }) {
  return (
    <Tilt3D max={16}>
      <div className="relative mx-auto w-[280px] rounded-[44px] p-3" style={{ background: 'linear-gradient(145deg,#2a1210,#0c0403)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,.15), 0 1px 0 #3a1a16, 0 2px 0 #2a1210, 0 3px 0 #1a0a08, 0 4px 0 #120605, 0 40px 80px -20px rgba(188,0,7,.6)' }}>
        <div className="absolute left-1/2 top-5 z-10 h-5 w-24 -translate-x-1/2 rounded-full bg-black" />
        <div className="overflow-hidden rounded-[34px]" style={{ transform: 'translateZ(30px)' }}>
          <div className="flex items-center justify-between bg-[#075E54] px-5 pb-2 pt-3 text-[10px] text-white"><span>9:41</span><span className="flex gap-1"><Wifi className="size-3" /><BatteryFull className="size-3" /></span></div>
          <div className="flex items-center gap-2 bg-[#075E54] px-3 pb-3 text-white"><Avatar name={name} size={30} hue={140} /><div><div className="text-sm font-semibold">{name}</div><div className="text-[10px] opacity-80">online</div></div></div>
          <div className="h-[380px] space-y-2 p-3" style={{ background: '#ECE5DD url("data:image/svg+xml;utf8,<svg xmlns=%27http://www.w3.org/2000/svg%27 width=%2740%27 height=%2740%27><circle cx=%272%27 cy=%272%27 r=%271%27 fill=%27%23d4ccc2%27/></svg>")' }}>
            <div className="mx-auto w-fit rounded-md bg-[#E1F2FB] px-2 py-0.5 text-[9px] text-neutral-600">TODAY</div>
            <AnimatePresence mode="wait">
              <motion.div key={body} initial={{ opacity: 0, y: 20, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }} className="ml-auto max-w-[85%] rounded-xl rounded-tr-none bg-[#DCF8C6] p-2 text-[12px] text-neutral-800 shadow">
                <div className="mb-1 flex items-center gap-1 text-[10px] font-bold text-[#BC0007]">Hodan Fashion ✓</div>
                <div className="whitespace-pre-wrap">{body}</div>
                <div className="mt-1 flex items-center justify-end gap-1 text-[9px] text-neutral-500">9:41 <CheckCheck className="size-3 text-sky-500" /></div>
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="flex items-center gap-2 bg-[#F0F0F0] p-2"><div className="h-8 flex-1 rounded-full bg-white" /><div className="grid size-8 place-items-center rounded-full bg-[#075E54] text-white"><Send className="size-3.5" /></div></div>
        </div>
      </div>
    </Tilt3D>
  )
}

export default function WhatsAppPage() {
  const L = useL()
  const t = useT()
  const [msgs, setMsgs] = useState(seed)
  const [tpl, setTpl] = useState<(typeof WA_TEMPLATES)[number]['id']>('debt_reminder')
  const [aud, setAud] = useState<'debtors' | 'wholesale' | 'all'>('debtors')
  const [f, setF] = useState<'all' | WaMsg['status']>('all')
  const T = WA_TEMPLATES.find((x) => x.id === tpl)!
  const target = aud === 'debtors' ? customers.filter((c) => c.balance > 0) : aud === 'wholesale' ? customers.filter((c) => c.type === 'wholesale') : customers
  const sample = target[0] ?? customers[0]!
  const [body, setBody] = useState<string>(T.body)
  const preview = body.replace('{{customer}}', sample.name.split(' ')[0]!).replace('{{balance}}', String(sample.balance || 1240)).replace('{{merchant}}', '553311').replace('{{invoice}}', 'INV-264820').replace('{{total}}', '186.00').replace('{{quote}}', 'QT-26310').replace('{{valid}}', '01 Jan 2027').replace('{{collection}}', 'Eid Collection 2027').replace('{{supplier}}', 'Dubai Sports Hub').replace('{{po}}', 'PO-26180')

  const send = () => {
    const now = target.slice(0, 8).map((c, i): WaMsg => ({ id: `WA-${6000 + i + msgs.length}`, to: c.name, phone: c.phone, template: tpl, preview: preview.slice(0, 60), status: 'queued', time: 'just now' }))
    setMsgs((m) => [...now, ...m])
    toast.success(L(`${target.length} fariimood ayaa safka la geliyay`, `${target.length} messages queued`), { description: 'WhatsApp Business API' })
    setTimeout(() => setMsgs((m) => m.map((x) => (x.status === 'queued' ? { ...x, status: 'delivered' } : x))), 2500)
  }

  const statusIcon = (s: WaMsg['status']) => s === 'read' ? <CheckCheck className="size-4 text-sky-400" /> : s === 'delivered' ? <CheckCheck className="size-4 text-muted" /> : s === 'sent' ? <Check className="size-4 text-muted" /> : s === 'failed' ? <XCircle className="size-4 text-danger" /> : <Clock className="size-4 text-warning" />

  return (
    <div className="space-y-6">
      <PageHeader crumbs={['Manager', t('g.admin'), t('nav.whatsapp')]} title={t('nav.whatsapp')} icon={<MessageCircle />}
        subtitle={L('U dir rasiidhada, xasuusinta deymaha iyo xayaysiisyada — iyo la soco gaarsiinta.', 'Send receipts, debt reminders and promos — and track delivery.')}
        actions={<Badge tone="success" dot>WhatsApp Business · {L('ku xiran', 'connected')}</Badge>} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard index={0} label={L('La diray bishan', 'Sent this month')} value={6842} icon={<Send />} delta={22.1} />
        <KpiCard index={1} label={L('Heerka gaarsiinta', 'Delivery rate')} value={98.4} format={(n) => `${n.toFixed(1)}%`} tone="c-success" icon={<CheckCheck />} />
        <KpiCard index={2} label={L('Heerka akhriska', 'Read rate')} value={86.2} format={(n) => `${n.toFixed(1)}%`} tone="c-info" icon={<Smartphone />} />
        <KpiCard index={3} label={L('Deyn la soo celiyay', 'Debt recovered')} value={18420} format={(n) => fmtUSD(n)} tone="c-violet" icon={<BellRing />} foot={L('xasuusinaha kadib', 'after reminders')} />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.2fr_320px_1fr]">
        <Card>
          <CardHeader icon={<Megaphone />} title={L('Diyaari olole', 'Compose campaign')} />
          <div className="grid gap-2 sm:grid-cols-2">
            {WA_TEMPLATES.map((x) => { const I = TPL_ICON[x.id]; return (
              <button key={x.id} onClick={() => { setTpl(x.id); setBody(x.body) }} className={cn('slab-flat flex items-center gap-3 p-3 text-left transition cursor-pointer hover:-translate-y-0.5', tpl === x.id && 'ring-glow')}>
                <div className={cn('cube size-9 [&_svg]:size-4', tpl === x.id ? '' : 'c-info')}><I /></div>
                <div className="min-w-0"><div className="truncate text-sm font-semibold">{L(x.so, x.name)}</div><div className="mono text-[10px] text-muted">{fmtNum(x.uses)} {L('jeer', 'uses')}</div></div>
              </button>
            ) })}
          </div>
          <div className="mt-4 space-y-3">
            <Field label={L('Dhagaystayaasha', 'Audience')}><Select value={aud} onChange={(e) => setAud(e.target.value as typeof aud)}><option value="debtors">{L('Macaamiisha deynta leh', 'Customers with balance')} ({customers.filter((c) => c.balance > 0).length})</option><option value="wholesale">{L('Macaamiisha jumlada', 'Wholesale customers')} ({customers.filter((c) => c.type === 'wholesale').length})</option><option value="all">{L('Dhammaan', 'Everyone')} ({customers.length})</option></Select></Field>
            <Field label={L('Fariinta', 'Message')} hint="{{customer}} {{balance}} {{invoice}} {{total}}"><Textarea rows={5} value={body} onChange={(e) => setBody(e.target.value)} /></Field>
            <div className="flex items-center gap-2"><Users className="size-4 text-accent" /><span className="text-sm"><b className="mono">{target.length}</b> {L('qof', 'recipients')}</span><Button variant="primary" className="ml-auto" onClick={send}><Send />{L('Dir hadda', 'Send now')}</Button></div>
          </div>
        </Card>
        <div className="flex items-start justify-center pt-2"><Phone name={sample.name} body={preview} /></div>
        <Card className="!p-0">
          <div className="p-5 pb-3"><CardHeader icon={<CheckCheck />} title={L('Taariikhda gaarsiinta', 'Delivery history')} className="!mb-3" />
            <PillTabs id="waf" size="sm" value={f} onChange={setF} items={[{ value: 'all', label: t('c.all') }, { value: 'read', label: 'Read' }, { value: 'delivered', label: 'Delivered' }, { value: 'failed', label: 'Failed' }]} /></div>
          <div className="max-h-[560px] overflow-y-auto px-3 pb-3">
            <AnimatePresence initial={false}>
              {msgs.filter((m) => f === 'all' || m.status === f).map((m) => { const I = TPL_ICON[m.template]; return (
                <motion.div key={m.id} layout initial={{ opacity: 0, height: 0, rotateX: -60 }} animate={{ opacity: 1, height: 'auto', rotateX: 0 }} className="flex items-center gap-3 rounded-xl p-2.5 hover:bg-surface-3">
                  <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#25D366]/15 text-[#25D366]"><I className="size-4" /></div>
                  <div className="min-w-0 flex-1"><div className="flex items-center gap-2"><span className="truncate text-sm font-semibold">{m.to}</span></div><div className="truncate text-xs text-muted">{m.preview}</div></div>
                  <div className="flex flex-col items-end gap-1"><span className="text-[10px] text-muted">{m.time}</span>{m.status === 'failed' ? <button onClick={() => { setMsgs((x) => x.map((y) => y.id === m.id ? { ...y, status: 'sent' } : y)); toast.success(L('Mar kale ayaa la diray', 'Retried')) }} className="text-[10px] font-bold text-danger hover:underline cursor-pointer">{L('Isku day', 'Retry')}</button> : statusIcon(m.status)}</div>
                </motion.div>
              ) })}
            </AnimatePresence>
          </div>
        </Card>
      </div>
      <div className="hidden"><StatusBadge status="sent" /></div>
    </div>
  )
}
