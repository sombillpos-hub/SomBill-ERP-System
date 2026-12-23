import { forwardRef, useRef, useState } from 'react'
import { useReactToPrint } from 'react-to-print'
import { QRCodeSVG } from 'qrcode.react'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { CheckCheck, MessageCircle, Send, Smartphone } from 'lucide-react'
import { Barcode } from '@cashier/components/three/extra'
import { Dialog } from '@cashier/components/ui/overlays'
import { Button, Field, Input, Select } from '@cashier/components/ui/primitives'
import { BUSINESS, branchName, payMeta } from '@cashier/data/mock'
import { ME, SOS_RATE, type MySale } from '@cashier/data/cashier'
import { usePos } from '@cashier/store/pos'
import { useL } from '@cashier/i18n'
import { fmtUSD } from '@cashier/lib/utils'
import { useSession } from '@/stores/session'

/** 80mm thermal receipt with White-Label Tenant Branding (Logo, Business Name, TIN, Currency FX, Footer). */
export const Receipt = forwardRef<HTMLDivElement, { sale: MySale; copy?: boolean; lang?: 'so' | 'en' }>(({ sale: s, copy, lang = 'so' }, ref) => {
  const T = (so: string, en: string) => (lang === 'so' ? so : en)
  const sessionOrg = useSession((st) => st.organization)
  const sessionUser = useSession((st) => st.user)
  const businessName = (sessionOrg?.name || 'SOMBill ERP').toUpperCase()
  const cashierName = sessionUser?.name || ME.first
  const fxCurrency = sessionOrg?.secondCurrency || 'SLSH'
  const fxRate = Number(sessionOrg?.fxRate) || SOS_RATE
  const paid = s.tenders.filter((t) => t.method !== 'credit').reduce((a, t) => a + t.amount, 0)
  const credit = s.tenders.filter((t) => t.method === 'credit').reduce((a, t) => a + t.amount, 0)
  return (
    <div ref={ref} className="receipt-paper mx-auto w-full max-w-[310px] p-5 pb-8 font-mono text-[11px] leading-relaxed shadow-[0_30px_60px_-20px_rgba(0,0,0,.7)]">
      <div className="text-center">
        {sessionOrg?.logoUrl && (
          <img
            src={sessionOrg.logoUrl}
            alt={businessName}
            className="mx-auto mb-2 size-12 rounded-lg object-contain"
          />
        )}
        <div className="text-sm font-black tracking-wider">{businessName}</div>
        <div>{branchName(s.branch)} · {BUSINESS.city}</div>
        <div>Tel {BUSINESS.phone}{sessionOrg?.tin ? ` · TIN ${sessionOrg.tin}` : ''}</div>
        {copy && <div className="mt-1 inline-block border border-black px-2 font-black">{T('NUQUL · REPRINT', 'COPY · REPRINT')}</div>}
        <div className="my-2 border-t border-dashed border-black/40" />
      </div>
      <div className="flex justify-between"><span className="font-bold">{s.id}</span><span>{s.date} {s.time}</span></div>
      <div className="flex justify-between"><span>{T('Khasnaji', 'Cashier')}: {cashierName}</span><span>{ME.terminal}</span></div>
      <div>{T('Macmiil', 'Customer')}: {s.customer === 'Walk-in' ? T('Macmiil socod', 'Walk-in') : s.customer}</div>
      <div className="my-2 border-t border-dashed border-black/40" />
      {s.lines.map((l, i) => (
        <div key={i} className="mb-1.5">
          <div className="font-bold">{l.name}</div>
          <div className="flex justify-between"><span>{l.color}/{l.size} · {l.qty} × {l.price.toFixed(2)}</span><span>{(l.qty * l.price).toFixed(2)}</span></div>
          {l.discount > 0 && <div className="flex justify-between text-[10px]"><span>  {T('Dhimis', 'Discount')}</span><span>-{(l.discount * l.qty).toFixed(2)}</span></div>}
        </div>
      ))}
      <div className="my-2 border-t border-dashed border-black/40" />
      <div className="flex justify-between"><span>{T('Wadar-hoosaad', 'Subtotal')}</span><span>{s.subtotal.toFixed(2)}</span></div>
      {s.discount > 0 && <div className="flex justify-between"><span>{T('Qiimo-dhimis', 'Discount')}</span><span>-{s.discount.toFixed(2)}</span></div>}
      <div className="mt-1 flex justify-between text-[15px] font-black"><span>{T('WADARTA', 'TOTAL')} USD</span><span>{s.total.toFixed(2)}</span></div>
      <div className="flex justify-between"><span>≈ {fxCurrency} (@{fxRate.toLocaleString('en-US')})</span><span>{Math.round(s.total * fxRate).toLocaleString('en-US')}</span></div>
      <div className="my-2 border-t border-dashed border-black/40" />
      {s.tenders.map((t, i) => (
        <div key={i} className="flex justify-between"><span>{payMeta[t.method].label}{t.ref ? ` · ${t.ref}` : ''}</span><span>{t.amount.toFixed(2)}</span></div>
      ))}
      {s.change > 0 && <div className="flex justify-between font-bold"><span>{T('Baaqi (Change)', 'Change')}</span><span>{s.change.toFixed(2)}</span></div>}
      {credit > 0 && <div className="flex justify-between font-black"><span>{T('DEYN HARTAY', 'BALANCE DUE')}</span><span>{credit.toFixed(2)}</span></div>}
      {credit > 0 && <div className="text-[10px]">{T('La bixiyay', 'Paid')}: {paid.toFixed(2)}</div>}
      <div className="mt-3"><Barcode value={s.id} height={34} /></div>
      <div className="mt-2 flex items-center gap-3">
        <QRCodeSVG value={`https://sombill.so/r/${s.id}`} size={62} bgColor="transparent" fgColor="#1c0f0c" />
        <div className="text-[9.5px] leading-snug">{T('Scan si aad u hesho rasiidka dijitaalka ah. Celinta: 7 maalmood gudahood, rasiidkan la keen.', 'Scan for your digital receipt. Returns within 7 days with this receipt.')}</div>
      </div>
      <div className="mt-3 text-center font-bold">{sessionOrg?.receiptFooter || T('Mahadsanid! Soo noqo mar kale', 'Thank you! Come again')} 🙏</div>
      <div className="text-center text-[9px] opacity-70">Powered by SomBill ERP</div>
    </div>
  )
})
Receipt.displayName = 'Receipt'

/** Hook that returns a hidden printable receipt + a print() trigger (react-to-print). */
export function useReceiptPrinter() {
  const ref = useRef<HTMLDivElement>(null)
  const [sale, setSale] = useState<MySale | null>(null)
  const [copy, setCopy] = useState(false)
  const markPrinted = usePos((s) => s.markPrinted)
  const doPrint = useReactToPrint({ contentRef: ref, documentTitle: sale?.id ?? 'receipt', pageStyle: '@page { size: 80mm auto; margin: 0 } body { -webkit-print-color-adjust: exact }' })
  const print = (s: MySale, isCopy = false) => {
    setSale(s); setCopy(isCopy)
    markPrinted(s.id)
    toast.success(`${s.id} → Epson TM-T20III`, { description: isCopy ? 'Reprint · copy' : 'Printing receipt…' })
    setTimeout(() => doPrint(), 60)
  }
  const node = <div className="hidden">{sale && <Receipt ref={ref} sale={sale} copy={copy} />}</div>
  return { print, node }
}

/** WhatsApp send dialog with 3D phone preview. */
export function WhatsAppDialog({ sale, open, onOpenChange }: { sale: MySale | null; open: boolean; onOpenChange: (v: boolean) => void }) {
  const L = useL()
  const markWa = usePos((s) => s.markWa)
  const [phone, setPhone] = useState('')
  const [lang, setLang] = useState<'so' | 'en'>('so')
  const [sending, setSending] = useState(false)
  if (!sale) return null
  const ph = phone || sale.phone || ''
  const msg = lang === 'so'
    ? `Asc ${sale.customer === 'Walk-in' ? 'macmiil' : sale.customer.split(' ')[0]} 👋\nMahadsanid iibkaaga Hodan Fashion!\n🧾 ${sale.id} · ${sale.date}\n💵 Wadarta: ${fmtUSD(sale.total, 2)}\nRasiidka: sombill.so/r/${sale.id}`
    : `Hi ${sale.customer === 'Walk-in' ? 'there' : sale.customer.split(' ')[0]} 👋\nThanks for shopping at Hodan Fashion!\n🧾 ${sale.id} · ${sale.date}\n💵 Total: ${fmtUSD(sale.total, 2)}\nReceipt: sombill.so/r/${sale.id}`
  const send = () => {
    setSending(true)
    setTimeout(() => {
      markWa(sale.id, 'sent'); setSending(false); onOpenChange(false)
      toast.success(L('Rasiidka WhatsApp waa la diray', 'Receipt sent on WhatsApp'), { description: `${ph} · ${sale.id}` })
      setTimeout(() => markWa(sale.id, 'delivered'), 2500)
    }, 900)
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange} icon={<MessageCircle className="size-5" />} title={L('U dir rasiidka WhatsApp', 'Send receipt on WhatsApp')} description={`${sale.id} · ${fmtUSD(sale.total, 2)}`} className="max-w-2xl"
      footer={<><Button variant="ghost" onClick={() => onOpenChange(false)}>{L('Jooji', 'Cancel')}</Button><Button variant="primary" onClick={send} disabled={sending || ph.length < 7}>{sending ? <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <Send />}{L('Dir hadda', 'Send now')}</Button></>}>
      <div className="grid gap-6 md:grid-cols-[1fr_230px]">
        <div className="space-y-4">
          <Field label={L('Lambarka WhatsApp', 'WhatsApp number')}><Input icon={<Smartphone />} className="mono" value={ph} onChange={(e) => setPhone(e.target.value)} placeholder="+252 61 …" /></Field>
          <Field label={L('Luqadda fariinta', 'Message language')}><Select value={lang} onChange={(e) => setLang(e.target.value as 'so' | 'en')}><option value="so">Soomaali</option><option value="en">English</option></Select></Field>
          <div className="rounded-xl border border-line bg-surface-3 p-3 text-xs text-muted">{L('PDF-ka rasiidka ayaa lagu lifaaqi doonaa si toos ah. Template-ka waxaa maamula Manager-ka.', 'The receipt PDF is attached automatically. Template is managed by your manager.')}</div>
        </div>
        <motion.div initial={{ rotateY: -25, rotateX: 8 }} animate={{ rotateY: -12, rotateX: 4 }} style={{ transformPerspective: 900 }} className="mx-auto w-[220px] rounded-[34px] border-[6px] border-[#2a1512] bg-[#0b141a] p-2 shadow-[18px_24px_40px_-12px_rgba(0,0,0,.7),0_0_0_1px_rgba(255,140,100,.2)]">
          <div className="flex items-center gap-2 rounded-t-[24px] bg-[#1f2c34] px-3 py-2 text-white"><div className="grid size-7 place-items-center rounded-full bg-brand-gradient text-[10px] font-bold">HF</div><div className="text-[11px] font-semibold">Hodan Fashion</div></div>
          <div className="chat-bg h-[250px] rounded-b-[24px] p-2" style={{ backgroundColor: '#0b141a' }}>
            <motion.div key={msg} initial={{ scale: 0.8, opacity: 0, y: 10 }} animate={{ scale: 1, opacity: 1, y: 0 }} className="ml-auto max-w-[92%] whitespace-pre-line rounded-xl rounded-tr-sm bg-[#005c4b] p-2 text-[10.5px] leading-snug text-white shadow">
              <div className="mb-1 flex items-center gap-1.5 rounded-lg bg-black/20 p-1.5 text-[9px]">📄 {sale.id}.pdf · 42 KB</div>
              {msg}
              <div className="mt-1 flex items-center justify-end gap-1 text-[9px] text-white/60">{new Date().toTimeString().slice(0, 5)}<CheckCheck className="size-3 text-sky-300" /></div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </Dialog>
  )
}
