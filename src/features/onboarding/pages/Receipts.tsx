import * as React from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { QRCodeSVG } from 'qrcode.react'
import { BellRing, CheckCheck, CheckCircle2, FileText, Image, Link2, MessageCircle, Printer, QrCode, Receipt, ScrollText, TrendingDown, Coins, Percent } from 'lucide-react'
import { toast } from 'sonner'
import { useL } from '@onboarding/i18n'
import { useSetup } from '@onboarding/store/setup'
import { cn } from '@onboarding/lib/utils'
import { Input, Textarea } from '@onboarding/components/ui/primitives'
import { Hint, Panel, Seg, StepFooter, StepHeader, ToggleRow } from '@onboarding/components/setup/bits'
import logoDefault from '@onboarding/assets/sombill-logo.jpeg'

function Paper() {
  const r = useSetup((s) => s.receipts)
  const c = useSetup((s) => s.company)
  const cur = useSetup((s) => s.currency)
  const tax = useSetup((s) => s.tax)
  const products = useSetup((s) => s.catalog.products)
  const items = (products.length ? products : [{ name: 'Nike Air Max 90', price: 65, sizes: ['42'], colors: ['Madow'] }, { name: 'Bata Comfit Sandal', price: 18, sizes: ['41'], colors: ['Bunni'] }] as { name: string; price: number; sizes: string[]; colors: string[] }[]).slice(0, 3).map((p, i) => ({ n: p.name, v: `${p.sizes[1] ?? p.sizes[0] ?? ''} ${p.colors[0] ?? ''}`.trim(), q: i === 1 ? 2 : 1, p: p.price }))
  const sub = items.reduce((a, i) => a + i.q * i.p, 0)
  const tx = tax.enabled ? (tax.inclusive ? sub - sub / (1 + tax.rate / 100) : (sub * tax.rate) / 100) : 0
  const total = tax.enabled && !tax.inclusive ? sub + tx : sub
  const sos = Math.round((total * cur.rate) / (cur.rounding || 1)) * (cur.rounding || 1)
  const width = r.paper === '58' ? 230 : r.paper === '80' ? 290 : 360
  const bi = (so: string, en: string) => (r.lang === 'so' ? so : r.lang === 'en' ? en : `${so} / ${en}`)
  return (
    <div className="relative flex justify-center" style={{ perspective: 1000 }}>
      <div className="absolute -top-3 h-6 rounded-xl bg-[#2a0f0b] shadow-[0_4px_0_#120604]" style={{ width: width + 30 }} />
      <motion.div key={r.paper} initial={{ clipPath: 'inset(0 0 100% 0)', y: -20 }} animate={{ clipPath: 'inset(0 0 0% 0)', y: 0 }} transition={{ duration: 1.1, ease: [0.3, 0.7, 0.3, 1] }} className="receipt-paper relative z-10 mt-1 px-4 pb-6 pt-4 text-[11px] shadow-[0_30px_50px_-20px_rgba(0,0,0,.6)]" style={{ width, transform: 'rotateX(8deg)' }}>
        <div className="text-center">
          {r.logo && <img src={c.logo ?? logoDefault} alt="" className="mx-auto mb-1.5 size-11 rounded-lg object-cover grayscale-[.2]" />}
          <div className="font-display text-sm font-black">{c.tradeName}</div>
          <div className="text-[9.5px] opacity-70">{c.address}</div>
          <div className="mono text-[9.5px] opacity-70">{c.phone}{tax.enabled && tax.taxId ? ` · ${tax.taxId}` : ''}</div>
          {r.header && <div className="mt-1.5 text-[10px] italic">{r.header}</div>}
        </div>
        <div className="my-2 border-t border-dashed border-black/30" />
        <div className="mono flex justify-between text-[9.5px] opacity-80"><span>#R-HQ-000127</span><span>20/12/2026 10:42</span></div>
        <div className="mono flex justify-between text-[9.5px] opacity-80"><span>{bi('Khasnaji', 'Cashier')}: Ayaan</span><span>POS-HQ-01</span></div>
        <div className="my-2 border-t border-dashed border-black/30" />
        {items.map((i) => (
          <div key={i.n} className="mb-1.5">
            <div className="flex justify-between font-semibold"><span className="truncate pr-2">{i.n}</span><span className="mono">${(i.q * i.p).toFixed(2)}</span></div>
            <div className="mono text-[9.5px] opacity-60">{i.q} × ${i.p.toFixed(2)} · {i.v}</div>
          </div>
        ))}
        <div className="my-2 border-t border-dashed border-black/30" />
        {tax.enabled && r.showTax && <div className="mono flex justify-between text-[10px]"><span>{tax.name} {tax.rate}%{tax.inclusive ? ' (incl.)' : ''}</span><span>${tx.toFixed(2)}</span></div>}
        <div className="mono flex justify-between text-sm font-black"><span>{bi('WADARTA', 'TOTAL')}</span><span>${total.toFixed(2)}</span></div>
        {r.dual && cur.secondary && <div className="mono flex justify-between text-[10px] opacity-75"><span>≈ SOS</span><span>Sh {new Intl.NumberFormat('en-US').format(sos)}</span></div>}
        <div className="mono mt-1 flex justify-between text-[10px]"><span>EVC Plus</span><span>${total.toFixed(2)}</span></div>
        <div className="my-2 border-t border-dashed border-black/30" />
        {r.qr && <div className="flex items-center gap-2"><QRCodeSVG value="https://hodan-fashion.sombill.so/r/R-HQ-000127" size={52} /><div className="text-[9px] leading-snug opacity-70">{bi('Iskaan garee si aad u hesho rasiidka PDF', 'Scan for your PDF receipt')}<div className="mono">sombill.so/r/R-HQ-000127</div></div></div>}
        <div className="mt-2 text-center text-[9.5px] opacity-75">{r.footer}</div>
        <div className="mt-1 text-center text-[8.5px] opacity-50">Powered by SomBill ERP</div>
      </motion.div>
    </div>
  )
}

const VARS = ['{customer}', '{business}', '{receipt_no}', '{total}', '{balance}', '{link}', '{branch}']

export default function ReceiptsPage() {
  const L = useL()
  const r = useSetup((s) => s.receipts)
  const wa = useSetup((s) => s.whatsapp)
  const biz = useSetup((s) => s.company.tradeName)
  const patch = useSetup((s) => s.patch)
  const setR = (v: Partial<typeof r>) => patch('receipts', v)
  const setW = (v: Partial<typeof wa>) => patch('whatsapp', v)
  const [linking, setLinking] = React.useState(false)
  const preview = wa.template.replace('{customer}', 'Cabdiraxmaan').replace('{business}', biz).replace('{receipt_no}', 'R-HQ-000127').replace('{total}', '$148.00').replace('{balance}', '$0.00').replace('{link}', 'sombill.so/r/7Q2K').replace('{branch}', 'HQ')
  const link = () => { setLinking(true); setTimeout(() => { setW({ connected: true }); setLinking(false); toast.success(L('WhatsApp Business waa la xiriiriyay ✓', 'WhatsApp Business linked ✓')) }, 1800) }

  return (
    <>
      <StepHeader step="receipts" />
      <div className="grid gap-5 lg:grid-cols-[1fr_380px]">
        <Panel title={L('Naqshadda rasiidka', 'Receipt design')} icon={<Receipt />} tone="c-warning" action={<button onClick={() => toast.success(L('Rasiid tijaabo ah ayaa loo diray daabacaha POS-HQ-01', 'Test receipt sent to printer POS-HQ-01'))} className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-xl border border-line px-3 text-xs font-bold"><Printer className="size-4" />{L('Daabac tijaabo', 'Test print')}</button>}>
          <div className="space-y-4">
            <div className="flex flex-wrap gap-4">
              <div><div className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted">{L('Warqadda', 'Paper')}</div><Seg value={r.paper} onChange={(v) => setR({ paper: v })} items={[{ v: '58', l: '58mm' }, { v: '80', l: '80mm' }, { v: 'a4', l: 'A4' }]} /></div>
              <div><div className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted">{L('Luuqadda', 'Language')}</div><Seg value={r.lang} onChange={(v) => setR({ lang: v })} items={[{ v: 'so', l: 'SO' }, { v: 'en', l: 'EN' }, { v: 'both', l: 'SO+EN' }]} /></div>
              <div><div className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted">{L('Nuqullada', 'Copies')}</div><Seg value={r.copies} onChange={(v) => setR({ copies: v })} items={[{ v: 1, l: '1' }, { v: 2, l: '2' }]} /></div>
            </div>
            <div><div className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted">{L('Qoraalka sare', 'Header message')}</div><Input value={r.header} onChange={(e) => setR({ header: e.target.value })} /></div>
            <div><div className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted">{L('Qoraalka hoose / siyaasadda celinta', 'Footer / return policy')}</div><Textarea className="!min-h-16" value={r.footer} onChange={(e) => setR({ footer: e.target.value })} /></div>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <ToggleRow icon={<Image />} title={L('Logo-ga', 'Logo')} checked={r.logo} onChange={(v) => setR({ logo: v })} />
              <ToggleRow icon={<QrCode />} title={L('QR rasiid PDF', 'QR to PDF receipt')} checked={r.qr} onChange={(v) => setR({ qr: v })} />
              <ToggleRow icon={<Coins />} title={L('USD + SOS', 'USD + SOS')} checked={r.dual} onChange={(v) => setR({ dual: v })} />
              <ToggleRow icon={<Percent />} title={L('Canshuurta', 'Tax line')} checked={r.showTax} onChange={(v) => setR({ showTax: v })} />
            </div>
          </div>
        </Panel>
        <div className="rounded-[28px] border border-line bg-[radial-gradient(70%_60%_at_50%_0%,rgba(252,131,33,.12),transparent)] px-4 pb-6 pt-7"><Paper /></div>
      </div>

      <Panel className="mt-5" title="WhatsApp Business" sub={L('Rasiidada, xasuusinta deymaha iyo digniinaha', 'Receipts, debt reminders and alerts')} icon={<MessageCircle />} tone="c-success"
        action={wa.connected ? <span className="flex items-center gap-1.5 rounded-full bg-success/12 px-3 py-1 text-xs font-extrabold text-success"><CheckCircle2 className="size-4" />{L('La xiriiriyay', 'Connected')} · {wa.number}</span> : null}>
        <div className="grid gap-5 lg:grid-cols-[260px_1fr_300px]">
          <div className="text-center">
            <div className={cn('relative mx-auto grid w-fit place-items-center rounded-3xl bg-white p-4 shadow-[0_3px_0_#d6c1b8,0_20px_40px_-16px_rgba(0,0,0,.6)]', wa.connected && 'opacity-30 blur-[2px]')}>
              <QRCodeSVG value={`https://wa.me/link/sombill-${biz}`} size={150} fgColor="#0b3d2e" />
              {linking && <motion.div className="absolute inset-x-3 h-1 rounded-full bg-[#25D366] shadow-[0_0_14px_#25D366]" initial={{ top: '10%' }} animate={{ top: ['10%', '88%', '10%'] }} transition={{ repeat: Infinity, duration: 1.4 }} />}
            </div>
            <Input className="mono mt-3" value={wa.number} onChange={(e) => setW({ number: e.target.value })} />
            <button onClick={wa.connected ? () => setW({ connected: false }) : link} className={cn('mt-2 inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl text-sm font-bold', wa.connected ? 'border border-line text-muted' : 'wa-fab relative text-white')}>
              {linking ? <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <Link2 className="size-4" />}{wa.connected ? L('Ka jar', 'Disconnect') : linking ? L('Sugaya iskaanka…', 'Waiting for scan…') : L('Xiriiri WhatsApp', 'Link WhatsApp')}
            </button>
          </div>
          <div className="space-y-2.5">
            <ToggleRow icon={<ScrollText />} title={L('Rasiidka si toos ah ugu dir', 'Auto-send receipts')} sub={L('Marka macmiilku leeyahay lambar', 'When the customer has a number')} checked={wa.autoReceipt} onChange={(v) => setW({ autoReceipt: v })} />
            <ToggleRow icon={<BellRing />} title={L('Xasuusinta deymaha', 'Debt reminders')} sub={L('Macaamiisha deynta leh', 'For customers with a balance')} checked={wa.reminders} onChange={(v) => setW({ reminders: v })} />
            <AnimatePresence>{wa.reminders && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="flex flex-wrap items-center gap-1.5 pl-2">
                <span className="text-xs text-muted">{L('Maalmo kadib:', 'After days:')}</span>
                {[3, 7, 14, 30].map((d) => <button key={d} onClick={() => setW({ reminderDays: wa.reminderDays.includes(d) ? wa.reminderDays.filter((x) => x !== d) : [...wa.reminderDays, d].sort((a, b) => a - b) })} className={cn('mono h-8 min-w-10 cursor-pointer rounded-lg border px-2 text-xs font-black', wa.reminderDays.includes(d) ? 'border-[#25D366]/50 bg-[#25D366]/15 text-[#25D366]' : 'border-line text-muted')}>{d}</button>)}
              </motion.div>
            )}</AnimatePresence>
            <ToggleRow icon={<TrendingDown />} title={L('Digniinta stock-ga yaraaday → Maamulaha', 'Low-stock alerts → manager')} checked={wa.lowStock} onChange={(v) => setW({ lowStock: v })} />
            <ToggleRow icon={<FileText />} title={L('Warbixin maalinle ah 9:00 PM', 'Daily summary at 9:00 PM')} checked={wa.dailySummary} onChange={(v) => setW({ dailySummary: v })} />
          </div>
          <div>
            <div className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted">{L('Fariinta rasiidka', 'Receipt message')}</div>
            <Textarea className="mono !min-h-28 !text-xs" value={wa.template} onChange={(e) => setW({ template: e.target.value })} />
            <div className="mt-1.5 flex flex-wrap gap-1">{VARS.map((v) => <button key={v} onClick={() => setW({ template: wa.template + ' ' + v })} className="mono cursor-pointer rounded-md bg-[#25D366]/12 px-1.5 py-0.5 text-[10px] font-bold text-[#25D366]">{v}</button>)}</div>
            <div className="chat-bg mt-3 rounded-2xl p-3">
              <motion.div key={preview} initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="ml-auto max-w-[95%] whitespace-pre-line rounded-2xl rounded-tr-sm bg-[#dcf8c6] px-3 py-2 text-[11.5px] text-[#111] shadow">
                {preview}
                <div className="mt-1 flex items-center justify-end gap-1 text-[9px] text-black/50">10:42 <CheckCheck className="size-3 text-[#34B7F1]" /></div>
              </motion.div>
            </div>
          </div>
        </div>
      </Panel>
      <div className="mt-4"><Hint tone="success">{L('Rasiid kasta oo WhatsApp lagu diro wuxuu leeyahay link PDF ah — waraaqo badan ayaad ku badbaadinaysaa, macmiilkuna mar walba wuu helayaa.', 'Every WhatsApp receipt links to a PDF — less paper, and customers never lose it.')}</Hint></div>
      <StepFooter step="receipts" summary={<>{r.paper === 'a4' ? 'A4' : `${r.paper}mm`} · {r.lang.toUpperCase()} · WhatsApp {wa.connected ? '✓' : '—'}</>} />
    </>
  )
}
