import type { ComponentType } from 'react'
import { BadgeDollarSign, Boxes, ClipboardCheck, FileSignature, FileText, Package, PieChart, Receipt, ReceiptText, ScrollText, Tags, Truck, Undo2, Wallet } from 'lucide-react'
import { ReceiptDoc, InvoiceDoc, ProformaDoc, CreditNoteDoc } from './sales'
import { PurchaseOrderDoc, GrnDoc, TransferDoc, LabelsDoc, CartonDoc } from './stock'
import { PayslipDoc, StatementDoc, ReportDoc } from './finance'
import type { DocOpts } from '@templates/store/ui'

export type Group = 'sales' | 'stock' | 'finance'
export interface TemplateDef {
  id: string
  group: Group
  title: { so: string; en: string }
  desc: { so: string; en: string }
  paper: string
  /** page size in mm; h 'auto' = continuous roll */
  size: (o: DocOpts) => { w: number; h: number | 'auto' }
  pages: number
  icon: ComponentType<{ className?: string }>
  tone: string
  from: string[]
  Comp: ComponentType
  opts?: ('width' | 'labelKind')[]
}

export const GROUPS: Record<Group, { so: string; en: string }> = {
  sales: { so: 'Iibka', en: 'Sales' },
  stock: { so: 'Bakhaarka', en: 'Stock & purchasing' },
  finance: { so: 'Maaliyadda & HR', en: 'Finance & HR' },
}

export const TEMPLATES: TemplateDef[] = [
  { id: 'receipt', group: 'sales', title: { so: 'Rasiidka POS', en: 'POS receipt' }, desc: { so: 'Thermal 80mm / 58mm, madow-cad, barcode celin & QR WhatsApp.', en: 'Thermal 80/58 mm, monochrome, return barcode & WhatsApp QR.' }, paper: '80 / 58 mm', size: (o) => ({ w: o.width, h: 'auto' }), pages: 1, icon: Receipt, tone: '', from: ['Cashier'], Comp: ReceiptDoc, opts: ['width'] },
  { id: 'invoice', group: 'sales', title: { so: 'Qaansheeg', en: 'Tax invoice' }, desc: { so: 'A4 jumlad: variants, canshuur, USD + SOS, qoraal ahaan, EVC/Zaad/bangi.', en: 'A4 wholesale: variants, tax, USD + SOS, amount in words, mobile money.' }, paper: 'A4', size: () => ({ w: 210, h: 297 }), pages: 1, icon: FileText, tone: 'c-info', from: ['Manager', 'Sales', 'Accountant'], Comp: InvoiceDoc },
  { id: 'proforma', group: 'sales', title: { so: 'Proforma / Qiimeyn', en: 'Proforma / quotation' }, desc: { so: 'Muddada ansaxa, heerarka dhimista xaddiga, QR aqbal hal-guji.', en: 'Validity countdown, volume tiers, one-tap acceptance QR.' }, paper: 'A4', size: () => ({ w: 210, h: 297 }), pages: 1, icon: FileSignature, tone: 'c-violet', from: ['Sales', 'Manager'], Comp: ProformaDoc },
  { id: 'credit-note', group: 'sales', title: { so: 'Deyn-celin', en: 'Credit note' }, desc: { so: 'Celinta/beddelka alaabta oo ku xiran qaansheegga asalka.', en: 'Returns & exchanges linked to the original invoice.' }, paper: 'A5 landscape', size: () => ({ w: 210, h: 148 }), pages: 1, icon: Undo2, tone: 'c-danger', from: ['Cashier', 'Accountant'], Comp: CreditNoteDoc },
  { id: 'purchase-order', group: 'stock', title: { so: 'Dalab Iibsi (PO)', en: 'Purchase order' }, desc: { so: 'Kartoon × xabbo, raadraaca rarka, ansixinta mulkiilaha.', en: 'Cartons × units, shipment tracker, owner approval.' }, paper: 'A4', size: () => ({ w: 210, h: 297 }), pages: 1, icon: ScrollText, tone: 'c-warning', from: ['Inventory', 'Manager'], Comp: PurchaseOrderDoc },
  { id: 'grn', group: 'stock', title: { so: 'Helitaanka Alaabta (GRN)', en: 'Goods received note' }, desc: { so: 'Farqi, dhaawac, QC iyo qaybinta landed cost.', en: 'Variance, damage, QC checklist and landed-cost allocation.' }, paper: 'A4', size: () => ({ w: 210, h: 297 }), pages: 1, icon: ClipboardCheck, tone: 'c-success', from: ['Inventory'], Comp: GrnDoc },
  { id: 'transfer', group: 'stock', title: { so: 'U-wareejinta Kaydka', en: 'Stock transfer note' }, desc: { so: 'Laan → laan, bin, darawal, 3 saxiix, QR helitaan.', en: 'Branch → branch, bins, driver, 3 signatures, scan-to-receive.' }, paper: 'A4', size: () => ({ w: 210, h: 297 }), pages: 1, icon: Truck, tone: 'c-info', from: ['Inventory', 'Manager'], Comp: TransferDoc },
  { id: 'labels', group: 'stock', title: { so: 'Summadaha Alaabta', en: 'Product labels' }, desc: { so: 'Xaashi A4 (24) ama roll 50×30mm, EAN-13, qiimo & cabbir.', en: 'A4 sheet (24-up) or 50×30 mm roll, EAN-13, price & size.' }, paper: 'A4 · 50×30', size: (o) => (o.labelKind === 'roll' ? { w: 54, h: 'auto' } : { w: 210, h: 297 }), pages: 1, icon: Tags, tone: 'c-warning', from: ['Inventory', 'Manager'], Comp: LabelsDoc, opts: ['labelKind'] },
  { id: 'carton', group: 'stock', title: { so: 'Summadda Kartoonka', en: 'Carton label' }, desc: { so: '100×150mm: ka/ku, kartoon 7/12, SSCC, calaamadaha qabashada.', en: '100×150 mm: from/to, carton n/N, SSCC, handling marks.' }, paper: '100 × 150 mm', size: () => ({ w: 100, h: 150 }), pages: 1, icon: Package, tone: '', from: ['Inventory'], Comp: CartonDoc },
  { id: 'payslip', group: 'finance', title: { so: 'Warqadda Mushaharka', en: 'Payslip' }, desc: { so: 'A5: dakhli/goyn, joogitaan, YTD, EVC lacag-bixin.', en: 'A5: earnings/deductions, attendance, YTD, EVC payout.' }, paper: 'A5', size: () => ({ w: 148, h: 210 }), pages: 1, icon: Wallet, tone: 'c-success', from: ['Accountant', 'Manager'], Comp: PayslipDoc },
  { id: 'statement', group: 'finance', title: { so: 'Bayaanka Macmiilka', en: 'Customer statement' }, desc: { so: 'Haraag socda, da\'da deynta 3D, xadka deynta.', en: 'Running balance, 3D aging, credit-limit gauge.' }, paper: 'A4', size: () => ({ w: 210, h: 297 }), pages: 1, icon: BadgeDollarSign, tone: 'c-violet', from: ['Accountant', 'Sales'], Comp: StatementDoc },
  { id: 'report', group: 'finance', title: { so: 'Jeldiga Warbixinta', en: 'Financial report cover' }, desc: { so: 'Jeld 3D isometric + bogga soo koobidda (P&L, laamaha).', en: '3D isometric cover + executive summary page.' }, paper: 'A4 × 2', size: () => ({ w: 210, h: 297 }), pages: 2, icon: PieChart, tone: 'c-danger', from: ['Accountant', 'Manager'], Comp: ReportDoc },
]

export const findT = (id?: string) => TEMPLATES.find((t) => t.id === id)
export { Boxes, ReceiptText }
