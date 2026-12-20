import { forwardRef, useRef, useState } from 'react'
import { useReactToPrint } from 'react-to-print'
import { QRCodeSVG } from 'qrcode.react'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { CheckCheck, MessageCircle, Send, Smartphone, Paperclip } from 'lucide-react'
import { Dialog } from '@sales/components/ui/overlays'
import { Button, Field, Input, Select, Textarea } from '@sales/components/ui/primitives'
import { BUSINESS, payMeta } from '@sales/data/mock'
import { ME, TIERS, WA_TPL, type OrderLine, type WaTemplateKey } from '@sales/data/sales'
import { useSales } from '@sales/store/sales'
import { useL } from '@sales/i18n'
import { fmtUSD } from '@sales/lib/utils'
import logo from '@sales/assets/sombill-logo.jpeg'

export interface DocData {
  kind: 'quote' | 'order'
  id: string; date: string; validUntil?: string; dueDate?: string; customer: string; customerId: string; city?: string; contact?: string; phone?: string
  lines: OrderLine[]; subtotal: number; discount: number; delivery: number; total: number; paid?: number; method?: string; version?: number; notes?: string
}

const tierLabel = (k: string, lang: 'so' | 'en') => { const t = TIERS.find((x) => x.key === k)!; return lang === 'so' ? t.so : t.en }

/** A4 proforma invoice / order confirmation. */
export const ProformaDoc = forwardRef<HTMLDivElement, { doc: DocData; lang?: 'so' | 'en' }>(({ doc: d, lang = 'so' }, ref) => {
  const T = (so: string, en: string) => (lang === 'so' ? so : en)
  const cartons = d.lines.reduce((a, l) => a + Math.floor(l.qty / l.cartonQty), 0)
  return (
    <div ref={ref} className="paper-doc mx-auto w-full max-w-[760px] rounded-2xl p-8 text-[12px] shadow-[0_40px_80px_-30px_rgba(0,0,0,.8)]">
      <div className="flex items-start justify-between gap-6 border-b-4 pb-5" style={{ borderImage: 'linear-gradient(90deg,#BC0007,#FC8321) 1' }}>
        <div className="flex items-center gap-3">
          <img src={logo} alt="" className="size-14 rounded-xl object-cover" />
          <div>
            <div className="text-lg font-black tracking-tight">HODAN FASHION & FOOTWEAR</div>
            <div className="text-[11px] text-[#6b5550]">{BUSINESS.legal} · {BUSINESS.city} · {BUSINESS.phone}</div>
            <div className="text-[11px] text-[#6b5550]">sales@hodanfashion.so · TIN 2026-HF-0142</div>
          </div>
        </div>
        <div className="text-right">
          <div className="text-2xl font-black uppercase tracking-tight" style={{ color: '#BC0007' }}>{d.kind === 'quote' ? T('Qiimo-sheeg', 'Proforma Invoice') : T('Xaqiijinta Dalabka', 'Sales Order')}</div>
          <div className="mono mt-1 text-sm font-bold">{d.id}{d.version && d.version > 1 ? ` · v${d.version}` : ''}</div>
          <div className="text-[11px] text-[#6b5550]">{T('Taariikh', 'Date')}: {d.date}</div>
          {d.validUntil && <div className="text-[11px] font-semibold" style={{ color: '#E94312' }}>{T('Ansax ilaa', 'Valid until')}: {d.validUntil}</div>}
          {d.dueDate && <div className="text-[11px] text-[#6b5550]">{T('Bixinta', 'Payment due')}: {d.dueDate}</div>}
        </div>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-6">
        <div className="rounded-xl bg-[#f6ece7] p-3">
          <div className="text-[10px] font-bold uppercase tracking-widest text-[#8a706a]">{T('Loo diyaariyay', 'Bill to')}</div>
          <div className="mt-1 text-sm font-bold">{d.customer}</div>
          <div className="text-[11px] text-[#6b5550]">{d.contact} · {d.city}</div>
          <div className="mono text-[11px] text-[#6b5550]">{d.phone} · {d.customerId}</div>
        </div>
        <div className="rounded-xl bg-[#f6ece7] p-3">
          <div className="text-[10px] font-bold uppercase tracking-widest text-[#8a706a]">{T('Iibiyaha', 'Sales person')}</div>
          <div className="mt-1 text-sm font-bold">{ME.name}</div>
          <div className="mono text-[11px] text-[#6b5550]">{ME.code} · {ME.phone}</div>
          <div className="text-[11px] text-[#6b5550]">{cartons} {T('kartoon', 'cartons')} · {d.lines.reduce((a, l) => a + l.qty, 0)} {T('xabbo', 'units')}</div>
        </div>
      </div>
      <table className="mt-5 w-full border-collapse">
        <thead>
          <tr className="text-left text-[10px] uppercase tracking-wider text-white" style={{ background: 'linear-gradient(90deg,#BC0007,#E94312)' }}>
            <th className="rounded-l-lg p-2">#</th><th className="p-2">{T('Alaab', 'Item')}</th><th className="p-2">{T('Heerka', 'Tier')}</th><th className="p-2 text-right">{T('Kartoon', 'Ctn')}</th><th className="p-2 text-right">{T('Tirada', 'Qty')}</th><th className="p-2 text-right">{T('Qiimo', 'Unit')}</th><th className="rounded-r-lg p-2 text-right">{T('Wadar', 'Amount')}</th>
          </tr>
        </thead>
        <tbody>
          {d.lines.map((l, i) => (
            <tr key={i} className="border-b border-[#eadbd4]">
              <td className="p-2 text-[#8a706a]">{i + 1}</td>
              <td className="p-2"><div className="font-semibold">{l.emoji} {l.name}</div><div className="mono text-[10px] text-[#8a706a]">{l.sku} · {l.cartonQty}/{T('kartoon', 'ctn')}</div></td>
              <td className="p-2 text-[10px]">{tierLabel(l.tier, lang)}</td>
              <td className="mono p-2 text-right">{(l.qty / l.cartonQty).toFixed(l.qty % l.cartonQty ? 1 : 0)}</td>
              <td className="mono p-2 text-right">{l.qty}</td>
              <td className="mono p-2 text-right">{l.unit.toFixed(2)}</td>
              <td className="mono p-2 text-right font-bold">{(l.qty * l.unit).toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-4 flex items-start justify-between gap-6">
        <div className="flex items-center gap-3">
          <QRCodeSVG value={`https://sombill.so/${d.kind === 'quote' ? 'q' : 'o'}/${d.id}`} size={78} fgColor="#1c0f0c" bgColor="transparent" />
          <div className="max-w-[260px] text-[10.5px] text-[#6b5550]">
            <div className="font-bold text-[#1c0f0c]">{T('Shuruudaha', 'Terms')}</div>
            {T('Qiimayaashu waa USD. Alaabta waxaa laga keenayaa Central Warehouse. Bixin: EVC Plus, Zaad, eDahab, Premier/Salaam Bank.', 'Prices in USD. Goods ship from Central Warehouse. Pay via EVC Plus, Zaad, eDahab, Premier/Salaam Bank.')}
            {d.notes && <div className="mt-1 italic">“{d.notes}”</div>}
          </div>
        </div>
        <div className="w-60 space-y-1">
          <div className="flex justify-between"><span>{T('Wadarta hoose', 'Subtotal')}</span><span className="mono">{fmtUSD(d.subtotal, 2)}</span></div>
          {d.discount > 0 && <div className="flex justify-between" style={{ color: '#0F9D6B' }}><span>{T('Dhimis', 'Discount')}</span><span className="mono">−{fmtUSD(d.discount, 2)}</span></div>}
          <div className="flex justify-between"><span>{T('Gaadiid', 'Delivery')}</span><span className="mono">{d.delivery ? fmtUSD(d.delivery, 2) : T('Bilaash', 'Free')}</span></div>
          <div className="flex justify-between rounded-lg px-2 py-1.5 text-sm font-black text-white" style={{ background: 'linear-gradient(90deg,#BC0007,#FC8321)' }}><span>{T('WADARTA', 'TOTAL')}</span><span className="mono">{fmtUSD(d.total, 2)}</span></div>
          <div className="mono text-right text-[10px] text-[#8a706a]">≈ {(d.total * BUSINESS.rate).toLocaleString('en-US')} SOS</div>
          {d.paid !== undefined && <div className="flex justify-between"><span>{T('La bixiyay', 'Paid')}</span><span className="mono">{fmtUSD(d.paid, 2)}</span></div>}
          {d.paid !== undefined && d.total - d.paid > 0 && <div className="flex justify-between font-bold" style={{ color: '#D21F3C' }}><span>{T('Haraaga', 'Balance due')}</span><span className="mono">{fmtUSD(d.total - d.paid, 2)}</span></div>}
          {d.method && <div className="text-right text-[10px] text-[#8a706a]">{payMeta[d.method as keyof typeof payMeta]?.label ?? d.method}</div>}
        </div>
      </div>
      <div className="mt-8 flex items-end justify-between border-t border-dashed border-[#d8c3ba] pt-4 text-[10px] text-[#8a706a]">
        <div>SomBill ERP — Trusted Hospitality Partner</div>
        <div className="text-center"><div className="mb-1 h-8 w-40 border-b border-[#8a706a]" />{T('Saxiixa macmiilka', 'Customer signature')}</div>
      </div>
    </div>
  )
})
ProformaDoc.displayName = 'ProformaDoc'

/** Print helper for a hidden document node. */
export function useDocPrinter() {
  const ref = useRef<HTMLDivElement>(null)
  const [doc, setDoc] = useState<DocData | null>(null)
  const [lang, setLang] = useState<'so' | 'en'>('so')
  const doPrint = useReactToPrint({ contentRef: ref, documentTitle: doc?.id ?? 'SomBill' })
  const print = (d: DocData, l: 'so' | 'en' = 'so') => { setDoc(d); setLang(l); setTimeout(() => doPrint(), 80) }
  const node = <div className="hidden"><div className="p-6">{doc && <ProformaDoc ref={ref} doc={doc} lang={lang} />}</div></div>
  return { print, node }
}

/** Real PDF download via jsPDF + autotable. */
export async function downloadPdf(d: DocData, lang: 'so' | 'en' = 'en') {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([import('jspdf'), import('jspdf-autotable')])
  const T = (so: string, en: string) => (lang === 'so' ? so : en)
  const pdf = new jsPDF({ unit: 'pt', format: 'a4' })
  pdf.setFillColor(188, 0, 7); pdf.rect(0, 0, 595, 6, 'F')
  pdf.setFillColor(252, 131, 33); pdf.rect(300, 0, 295, 6, 'F')
  pdf.setFont('helvetica', 'bold'); pdf.setFontSize(16); pdf.text('HODAN FASHION & FOOTWEAR', 40, 46)
  pdf.setFont('helvetica', 'normal'); pdf.setFontSize(9); pdf.setTextColor(110); pdf.text(`${BUSINESS.legal} · ${BUSINESS.city} · ${BUSINESS.phone}`, 40, 60)
  pdf.setTextColor(188, 0, 7); pdf.setFont('helvetica', 'bold'); pdf.setFontSize(18)
  pdf.text(d.kind === 'quote' ? T('QIIMO-SHEEG', 'PROFORMA INVOICE') : T('DALAB', 'SALES ORDER'), 555, 46, { align: 'right' })
  pdf.setTextColor(30); pdf.setFontSize(10); pdf.text(`${d.id}${d.version && d.version > 1 ? ` v${d.version}` : ''}`, 555, 62, { align: 'right' })
  pdf.setFont('helvetica', 'normal'); pdf.setFontSize(9)
  pdf.text(`${T('Taariikh', 'Date')}: ${d.date}${d.validUntil ? `   ${T('Ansax ilaa', 'Valid until')}: ${d.validUntil}` : ''}`, 555, 76, { align: 'right' })
  pdf.setFont('helvetica', 'bold'); pdf.text(T('LOO DIYAARIYAY', 'BILL TO'), 40, 100)
  pdf.setFont('helvetica', 'normal'); pdf.text([d.customer, `${d.contact ?? ''} · ${d.city ?? ''}`, `${d.phone ?? ''} · ${d.customerId}`], 40, 114)
  pdf.setFont('helvetica', 'bold'); pdf.text(T('IIBIYAHA', 'SALES PERSON'), 330, 100)
  pdf.setFont('helvetica', 'normal'); pdf.text([ME.name, `${ME.code} · ${ME.phone}`], 330, 114)
  autoTable(pdf, {
    startY: 150,
    head: [['#', T('Alaab', 'Item'), 'SKU', T('Heerka', 'Tier'), T('Tirada', 'Qty'), T('Qiimo', 'Unit'), T('Wadar', 'Amount')]],
    body: d.lines.map((l, i) => [i + 1, l.name, l.sku, tierLabel(l.tier, lang), l.qty, l.unit.toFixed(2), (l.qty * l.unit).toFixed(2)]),
    headStyles: { fillColor: [188, 0, 7], textColor: 255, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [251, 244, 241] },
    styles: { fontSize: 9, cellPadding: 6 },
    columnStyles: { 4: { halign: 'right' }, 5: { halign: 'right' }, 6: { halign: 'right', fontStyle: 'bold' } },
  })
  const y = (pdf as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 20
  const rows: [string, string][] = [[T('Wadarta hoose', 'Subtotal'), fmtUSD(d.subtotal, 2)], ...(d.discount ? [[T('Dhimis', 'Discount'), `-${fmtUSD(d.discount, 2)}`] as [string, string]] : []), [T('Gaadiid', 'Delivery'), d.delivery ? fmtUSD(d.delivery, 2) : T('Bilaash', 'Free')]]
  rows.forEach(([k, v], i) => { pdf.text(k, 380, y + i * 16); pdf.text(v, 555, y + i * 16, { align: 'right' }) })
  const ty = y + rows.length * 16 + 6
  pdf.setFillColor(233, 67, 18); pdf.roundedRect(370, ty - 12, 190, 24, 4, 4, 'F')
  pdf.setTextColor(255); pdf.setFont('helvetica', 'bold'); pdf.setFontSize(11)
  pdf.text(T('WADARTA', 'TOTAL'), 380, ty + 4); pdf.text(fmtUSD(d.total, 2), 552, ty + 4, { align: 'right' })
  pdf.setTextColor(120); pdf.setFont('helvetica', 'normal'); pdf.setFontSize(8)
  pdf.text('SomBill ERP — Trusted Hospitality Partner · sombill.so', 40, 810)
  pdf.save(`${d.id}.pdf`)
}

/** WhatsApp composer with 3D phone preview (quotation / order / generic templates). */
export function WhatsAppSend({ open, onOpenChange, customerId, tpl = 'quotation', vars = {}, attachment, onSent }: {
  open: boolean; onOpenChange: (v: boolean) => void; customerId: string | null; tpl?: WaTemplateKey; vars?: Record<string, string>; attachment?: string; onSent?: () => void
}) {
  const L = useL()
  const customers = useSales((s) => s.customers)
  const sendWa = useSales((s) => s.sendWa)
  const c = customers.find((x) => x.id === customerId)
  const [lang, setLang] = useState<'so' | 'en'>('so')
  const [key, setKey] = useState<WaTemplateKey>(tpl)
  const [edited, setEdited] = useState<string | null>(null)
  const [phone, setPhone] = useState('')
  const [sending, setSending] = useState(false)
  const [lastTpl, setLastTpl] = useState(tpl)
  if (lastTpl !== tpl) { setLastTpl(tpl); setKey(tpl); setEdited(null) }
  if (!c) return null
  const t = WA_TPL.find((x) => x.key === key)!
  const fill = (s: string) => s.replace(/\{name\}/g, c.contact.split(' ')[0]!).replace(/\{amount\}/g, vars.amount ?? fmtUSD(c.balance)).replace(/\{ref\}/g, vars.ref ?? '').replace(/\{date\}/g, vars.date ?? '').replace(/\{rep\}/g, ME.first)
  const text = edited ?? fill(lang === 'so' ? t.bodySo : t.bodyEn)
  const ph = phone || c.phone
  const send = () => {
    setSending(true)
    setTimeout(() => {
      sendWa({ to: c.name, customerId: c.id, phone: ph, tpl: key, text, attachment })
      setSending(false); onOpenChange(false); setEdited(null); onSent?.()
      toast.success(L('WhatsApp waa la diray ✓', 'WhatsApp sent ✓'), { description: `${c.name} · ${ph}${attachment ? ` · ${attachment}` : ''}` })
    }, 900)
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange} icon={<MessageCircle className="size-5" />} title={L('U dir WhatsApp', 'Send on WhatsApp')} description={`${c.name} · ${c.contact}`} className="max-w-3xl"
      footer={<><Button variant="ghost" onClick={() => onOpenChange(false)}>{L('Jooji', 'Cancel')}</Button><Button variant="primary" onClick={send} disabled={sending || ph.length < 7}>{sending ? <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <Send />}{L('Dir hadda', 'Send now')}</Button></>}>
      <div className="grid gap-6 md:grid-cols-[1fr_240px]">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Field label={L('Lambarka', 'Number')}><Input icon={<Smartphone />} className="mono" value={ph} onChange={(e) => setPhone(e.target.value)} /></Field>
            <Field label={L('Luqadda', 'Language')}><Select value={lang} onChange={(e) => { setLang(e.target.value as 'so' | 'en'); setEdited(null) }}><option value="so">Soomaali</option><option value="en">English</option></Select></Field>
          </div>
          <Field label="Template"><Select value={key} onChange={(e) => { setKey(e.target.value as WaTemplateKey); setEdited(null) }}>{WA_TPL.map((x) => <option key={x.key} value={x.key}>{x.icon} {L(x.so, x.en)}</option>)}</Select></Field>
          <Field label={L('Fariinta', 'Message')}><Textarea rows={6} value={text} onChange={(e) => setEdited(e.target.value)} /></Field>
          {attachment && <div className="flex items-center gap-2 rounded-xl border border-line bg-surface-3 px-3 py-2 text-xs"><Paperclip className="size-4 text-accent" /><span className="mono">{attachment}</span><span className="ml-auto text-muted">PDF · auto</span></div>}
        </div>
        <motion.div initial={{ rotateY: -25, rotateX: 8 }} animate={{ rotateY: -12, rotateX: 4 }} style={{ transformPerspective: 900 }} className="mx-auto w-[230px] rounded-[34px] border-[6px] border-[#2a1512] bg-[#0b141a] p-2 shadow-[18px_24px_40px_-12px_rgba(0,0,0,.7),0_0_0_1px_rgba(255,140,100,.2)]">
          <div className="flex items-center gap-2 rounded-t-[24px] bg-[#1f2c34] px-3 py-2 text-white"><div className="grid size-7 place-items-center rounded-full bg-brand-gradient text-[10px] font-bold">HF</div><div className="min-w-0"><div className="truncate text-[11px] font-semibold">{c.contact}</div><div className="text-[9px] text-white/50">online</div></div></div>
          <div className="h-[300px] overflow-y-auto rounded-b-[24px] p-2" style={{ backgroundColor: '#0b141a', backgroundImage: 'radial-gradient(rgba(255,255,255,.04) 1px, transparent 1px)', backgroundSize: '14px 14px' }}>
            <motion.div key={text.length} initial={{ scale: 0.92, opacity: 0.6 }} animate={{ scale: 1, opacity: 1 }} className="ml-auto max-w-[94%] whitespace-pre-line rounded-xl rounded-tr-sm bg-[#005c4b] p-2 text-[10.5px] leading-snug text-white shadow">
              {attachment && <div className="mb-1 flex items-center gap-1.5 rounded-lg bg-black/20 p-1.5 text-[9px]">📄 {attachment} · 86 KB</div>}
              {text}
              <div className="mt-1 flex items-center justify-end gap-1 text-[9px] text-white/60">{new Date().toTimeString().slice(0, 5)}<CheckCheck className="size-3 text-sky-300" /></div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </Dialog>
  )
}
