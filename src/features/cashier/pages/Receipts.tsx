import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { toast } from 'sonner'
import { ReceiptText, Printer, MessageCircle, Search, CheckCheck, Check, AlertTriangle, FileDown, Copy, Send, Wifi } from 'lucide-react'
import { PageHeader, Card, CardHeader, Tilt3D } from '@cashier/components/three'
import { Tank } from '@cashier/components/three/extra'
import { Badge, Button, Input, PillTabs } from '@cashier/components/ui/primitives'
import { Receipt, useReceiptPrinter, WhatsAppDialog } from '@cashier/components/pos/Receipt'
import { usePos } from '@cashier/store/pos'
import { TODAY, type MySale } from '@cashier/data/cashier'
import { useL, useT } from '@cashier/i18n'
import { printElementDirectly } from '@/lib/direct-print'
import { cn, fmtUSD } from '@cashier/lib/utils'

const waTone: Record<MySale['wa'], { cls: string; icon: typeof Check }> = {
  none: { cls: 'text-muted', icon: MessageCircle }, sent: { cls: 'text-info', icon: Check }, delivered: { cls: 'text-info', icon: CheckCheck }, read: { cls: 'text-success', icon: CheckCheck }, failed: { cls: 'text-danger', icon: AlertTriangle },
}

export default function ReceiptsPage() {
  const L = useL()
  const t = useT()
  const [params] = useSearchParams()
  const { sales, markWa } = usePos()
  const { print, node } = useReceiptPrinter()
  const [q, setQ] = useState('')
  const [f, setF] = useState<'today' | 'unsent' | 'failed' | 'all'>('today')
  const [selId, setSelId] = useState(params.get('last') ? sales[0]?.id : sales.find((s) => s.date === TODAY)?.id)
  const [wa, setWa] = useState(false)
  const [lang, setLang] = useState<'so' | 'en'>('so')
  const list = useMemo(() => sales.filter((s) => (f === 'all' ? true : f === 'today' ? s.date === TODAY : f === 'unsent' ? s.wa === 'none' && !!s.phone : s.wa === 'failed') && `${s.id} ${s.customer}`.toLowerCase().includes(q.toLowerCase())).slice(0, 60), [sales, f, q])
  const sel = sales.find((s) => s.id === selId) ?? list[0]
  const unsent = sales.filter((s) => s.date === TODAY && s.wa === 'none' && s.phone)
  const todayPrints = sales.filter((s) => s.date === TODAY).reduce((a, s) => a + s.prints, 0)

  return (
    <div className="space-y-5">
      {node}
      <PageHeader crumbs={['Cashier', t('g.sales'), t('nav.receipts')]} title={t('nav.receipts')} subtitle={L('Daabac, dib u daabac ama WhatsApp u dir rasiid kasta.', 'Print, reprint or send any receipt on WhatsApp.')} icon={<ReceiptText />}
        actions={<Button variant="primary" disabled={!unsent.length} onClick={() => { unsent.forEach((s, i) => setTimeout(() => markWa(s.id, 'sent'), i * 200)); toast.success(L(`${unsent.length} rasiid ayaa WhatsApp loogu diray`, `${unsent.length} receipts sent on WhatsApp`)) }}><Send />{L('Dir kuwa maanta aan la dirin', 'Send today’s unsent')} · {unsent.length}</Button>} />

      <div className="grid gap-5 xl:grid-cols-[360px_1fr_300px]">
        <Card className="flex max-h-[calc(100vh-220px)] flex-col !p-3">
          <Input icon={<Search />} value={q} onChange={(e) => setQ(e.target.value)} placeholder={L('Lambarka rasiidka / macmiil', 'Receipt no. / customer')} />
          <PillTabs id="rf" size="sm" className="mt-2 w-full" value={f} onChange={setF} items={[{ value: 'today', label: L('Maanta', 'Today') }, { value: 'unsent', label: L('Aan la dirin', 'Unsent') }, { value: 'failed', label: L('Fashil', 'Failed') }, { value: 'all', label: L('Dhammaan', 'All') }]} />
          <div className="mt-2 min-h-0 flex-1 space-y-1.5 overflow-y-auto pr-1">
            {list.map((s) => { const W = waTone[s.wa]; return (
              <button key={s.id} onClick={() => setSelId(s.id)} className={cn('flex w-full items-center gap-3 rounded-xl border p-2.5 text-left cursor-pointer transition', sel?.id === s.id ? 'border-accent/50 bg-accent/10' : 'border-transparent hover:bg-surface-3')}>
                <div className="relative grid h-11 w-9 place-items-center rounded-md bg-[#fffdf9] text-base shadow-[2px_3px_0_rgba(0,0,0,.25)]">{s.lines[0]!.emoji}<span className="absolute inset-x-1 bottom-1 h-px border-t border-dashed border-black/30" /></div>
                <div className="min-w-0 flex-1"><div className="mono text-sm font-bold">{s.id}</div><div className="truncate text-[11px] text-muted">{s.date === TODAY ? s.time : s.date} · {s.customer === 'Walk-in' ? L('Socod', 'Walk-in') : s.customer}</div></div>
                <div className="text-right"><div className="mono text-sm font-bold">{fmtUSD(s.total, 2)}</div><div className="flex items-center justify-end gap-1.5 text-[10px] text-muted"><Printer className="size-3" />{s.prints}<W.icon className={cn('size-3', W.cls)} /></div></div>
              </button>) })}
            {!list.length && <div className="py-10 text-center text-sm text-muted">{L('Rasiid lama helin', 'No receipts')}</div>}
          </div>
        </Card>

        <div className="relative grid place-items-start justify-center">
          <AnimatePresence mode="wait">
            {sel && (
              <motion.div key={sel.id + lang} initial={{ opacity: 0, rotateY: 30, y: 30 }} animate={{ opacity: 1, rotateY: -6, y: 0 }} exit={{ opacity: 0, rotateY: -40, x: -60 }} transition={{ type: 'spring', stiffness: 90, damping: 15 }} style={{ transformPerspective: 1200 }}>
                <Tilt3D max={10}><Receipt sale={sel} lang={lang} copy={sel.prints > 0} /></Tilt3D>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="space-y-5">
          {sel && (
            <Card beam>
              <CardHeader title={sel.id} subtitle={`${sel.date} · ${sel.time}`} icon={<ReceiptText />} />
              <div className="mb-4 flex gap-1 rounded-xl border border-line bg-surface-3 p-1">{(['so', 'en'] as const).map((l) => <button key={l} onClick={() => setLang(l)} className={cn('h-8 flex-1 rounded-lg text-xs font-bold uppercase cursor-pointer', lang === l ? 'bg-brand-gradient text-white' : 'text-muted')}>{l === 'so' ? 'Soomaali' : 'English'}</button>)}</div>
              <div className="space-y-2">
                <Button variant="primary" size="lg" className="w-full" onClick={() => print(sel, sel.prints > 0)}><Printer />{sel.prints > 0 ? L('Dib u daabac (nuqul)', 'Reprint (copy)') : L('Daabac', 'Print')}</Button>
                <Button size="lg" className="w-full" onClick={() => setWa(true)}><MessageCircle />WhatsApp</Button>
                <Button size="lg" className="w-full" onClick={() => print(sel, false)}><FileDown />{L('Kaydi PDF', 'Save as PDF')}</Button>
                <Button size="lg" variant="ghost" className="w-full" onClick={() => { navigator.clipboard?.writeText(`https://sombill.so/r/${sel.id}`); toast.success(L('Link-ga waa la koobiyeeyay', 'Link copied')) }}><Copy />{L('Koobi link-ga dijitaalka', 'Copy digital link')}</Button>
              </div>
              <div className="mt-4 space-y-1.5 text-xs">
                <div className="flex justify-between"><span className="text-muted">{L('Jeer la daabacay', 'Times printed')}</span><b className="mono">{sel.prints}</b></div>
                <div className="flex justify-between"><span className="text-muted">WhatsApp</span><Badge tone={sel.wa === 'failed' ? 'danger' : sel.wa === 'none' ? 'neutral' : 'success'}>{sel.wa}</Badge></div>
                <div className="flex justify-between"><span className="text-muted">{L('Telefoon', 'Phone')}</span><span className="mono">{sel.phone ?? '—'}</span></div>
              </div>
            </Card>
          )}
          <Card>
            <CardHeader title={L('Printer-ka', 'Receipt printer')} subtitle="Epson TM-T20III · USB" icon={<Printer />} action={<Badge tone="success" dot><Wifi className="size-3" />Online</Badge>} />
            <div className="flex items-center gap-4">
              <div className="w-24"><Tank value={64} label={L('Warqad', 'Paper')} sub="80mm" tone="info" height={110} /></div>
              <div className="flex-1 space-y-2 text-xs">
                <div className="flex justify-between"><span className="text-muted">{L('Daabacaad maanta', 'Prints today')}</span><b className="mono">{todayPrints}</b></div>
                <div className="flex justify-between"><span className="text-muted">{L('Drawer kick', 'Drawer kick')}</span><b className="text-success">ON</b></div>
                <div className="flex justify-between"><span className="text-muted">{L('Nuqul labaad', 'Auto 2nd copy')}</span><b>OFF</b></div>
                <Button size="sm" className="w-full" onClick={() => { const d = document.createElement('div'); d.innerHTML = `<div class="text-center font-bold">SOMBill ERP · 80MM THERMAL TEST</div><div class="my-2 border-t"></div><div class="flex justify-between"><span>Printer</span><span>OK · 80mm</span></div><div class="flex justify-between"><span>Time</span><span>${new Date().toLocaleTimeString()}</span></div><div class="mt-3 text-center">Powered by SomBill ERP</div>`; printElementDirectly(d, 'Thermal-Test-80mm', 80); toast.success(L('Bog tijaabo 80mm ah ayaa la daabacay', '80mm thermal test slip sent')) }}>{L('Daabac tijaabo', 'Test print')}</Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
      <WhatsAppDialog sale={sel ?? null} open={wa} onOpenChange={setWa} />
    </div>
  )
}
