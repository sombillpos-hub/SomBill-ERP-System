import { useState } from 'react'
import { Download, MessageCircle, Printer, Languages } from 'lucide-react'
import { Dialog } from '@sales/components/ui/overlays'
import { Button } from '@sales/components/ui/primitives'
import { ProformaDoc, downloadPdf, useDocPrinter, WhatsAppSend, type DocData } from './Proforma'
import { useL } from '@sales/i18n'
import { fmtUSD } from '@sales/lib/utils'

/** Preview a proforma / order document with Print, PDF and WhatsApp actions. */
export function DocDialog({ doc, open, onOpenChange, onSent, extra }: { doc: DocData | null; open: boolean; onOpenChange: (v: boolean) => void; onSent?: () => void; extra?: React.ReactNode }) {
  const L = useL()
  const [lang, setLang] = useState<'so' | 'en'>('so')
  const [wa, setWa] = useState(false)
  const { print, node } = useDocPrinter()
  if (!doc) return null
  return (
    <>
      {node}
      <Dialog open={open} onOpenChange={onOpenChange} className="max-w-[860px] !bg-surface" icon={<Printer className="size-5" />} title={`${doc.kind === 'quote' ? 'Proforma' : L('Dalab', 'Order')} ${doc.id}`} description={`${doc.customer} · ${fmtUSD(doc.total, 2)}`}
        footer={<div className="flex w-full flex-wrap items-center gap-2">
          <Button size="sm" variant="ghost" onClick={() => setLang(lang === 'so' ? 'en' : 'so')}><Languages />{lang === 'so' ? 'English' : 'Soomaali'}</Button>
          <span className="flex-1" />
          {extra}
          <Button onClick={() => print(doc, lang)}><Printer />{L('Daabac', 'Print')}</Button>
          <Button onClick={() => downloadPdf(doc, lang)}><Download />PDF</Button>
          <Button variant="primary" onClick={() => setWa(true)}><MessageCircle />WhatsApp</Button>
        </div>}>
        <div className="max-h-[62vh] overflow-y-auto rounded-2xl bg-black/20 p-4"><ProformaDoc doc={doc} lang={lang} /></div>
      </Dialog>
      <WhatsAppSend open={wa} onOpenChange={setWa} customerId={doc.customerId} tpl={doc.kind === 'quote' ? 'quotation' : 'thanks'} vars={{ ref: doc.id, amount: fmtUSD(doc.total, 2), date: doc.validUntil ?? doc.dueDate ?? '' }} attachment={`${doc.id}.pdf`} onSent={() => { onSent?.(); onOpenChange(false) }} />
    </>
  )
}
