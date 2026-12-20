import * as React from 'react'
import { toast } from 'sonner'
import { motion } from 'framer-motion'
import { QRCodeSVG } from 'qrcode.react'
import { Download, FileSpreadsheet, FileText, FileDown, ArrowDownToLine, ArrowUpFromLine, SlidersHorizontal, AlertOctagon, Printer, Tag, Box, ScanLine } from 'lucide-react'
import { Badge, Button, Field, Input, PillTabs, Select, Switch, Textarea } from '@inventory/components/ui/primitives'
import { Dialog, Dropdown, DropdownContent, DropdownItem, DropdownTrigger } from '@inventory/components/ui/overlays'
import { Barcode } from '@inventory/components/three/extra'
import { ScanDialog } from './ScanDialog'
import { useInv } from '@inventory/store/inv'
import { useL } from '@inventory/i18n'
import { cn, fmtUSD } from '@inventory/lib/utils'
import { exportCSV, exportExcel, exportJSON, exportPDF, printReport, type ReportTable } from '@inventory/lib/export'
import { branches, type Movement, type MoveType, type Product } from '@inventory/data/mock'
import { ME, binOf } from '@inventory/data/inv'

export function Money({ v, className, digits = 0 }: { v: number; className?: string; digits?: number }) {
  return <span className={cn('mono tabular whitespace-nowrap', v < 0 && 'text-danger', className)}>{fmtUSD(v, digits)}</span>
}

export function ExportMenu({ table, filename, size = 'md' }: { table: () => ReportTable; filename: string; size?: 'sm' | 'md' }) {
  const L = useL()
  const run = async (kind: 'pdf' | 'xlsx' | 'csv' | 'json' | 'print') => {
    const t = table()
    const id = toast.loading(L('Waa la diyaarinayaa…', 'Preparing…'))
    try {
      if (kind === 'pdf') await exportPDF(t, filename)
      else if (kind === 'xlsx') await exportExcel(t, filename)
      else if (kind === 'csv') exportCSV(t, filename)
      else if (kind === 'json') exportJSON(t, filename)
      else printReport(t)
      toast.success(kind === 'print' ? L('Daabacaad diyaar ah', 'Print preview opened') : `${filename}.${kind}`, { id, description: L('Waa la soo dejiyay', 'Downloaded') })
    } catch (e) { toast.error(String(e), { id }) }
  }
  return (
    <Dropdown>
      <DropdownTrigger asChild><Button size={size} variant="secondary"><Download />{L('Dhoofi', 'Export')}</Button></DropdownTrigger>
      <DropdownContent>
        <DropdownItem onSelect={() => run('pdf')}><FileText className="text-danger" />Executive PDF <span className="ml-auto text-[10px] text-muted">.pdf</span></DropdownItem>
        <DropdownItem onSelect={() => run('xlsx')}><FileSpreadsheet className="text-success" />Excel Workbook <span className="ml-auto text-[10px] text-muted">.xlsx</span></DropdownItem>
        <DropdownItem onSelect={() => run('csv')}><FileDown className="text-info" />CSV Spreadsheet <span className="ml-auto text-[10px] text-muted">.csv</span></DropdownItem>
        <DropdownItem onSelect={() => run('json')}><FileDown className="text-violet" />JSON Data <span className="ml-auto text-[10px] text-muted">.json</span></DropdownItem>
        <DropdownItem onSelect={() => run('print')}><FileText className="text-muted" />{L('Daabac', 'Print Report')} <span className="ml-auto text-[10px] text-muted">Ctrl+P</span></DropdownItem>
      </DropdownContent>
    </Dropdown>
  )
}

export const MOVE_META: Record<MoveType, { so: string; en: string; tone: 'success' | 'danger' | 'info' | 'warning' | 'violet' | 'brand' }> = {
  sale: { so: 'Iib', en: 'Sale', tone: 'brand' }, purchase: { so: 'Iibsi / GRN', en: 'Purchase / GRN', tone: 'success' }, transfer_in: { so: 'Soo gal', en: 'Transfer in', tone: 'info' }, transfer_out: { so: 'U dir', en: 'Transfer out', tone: 'violet' },
  adjustment: { so: 'Hagaajin', en: 'Adjustment', tone: 'warning' }, damaged: { so: 'Dhaawac', en: 'Damaged', tone: 'danger' }, return: { so: 'Celin', en: 'Return', tone: 'info' },
}
export function MoveBadge({ t }: { t: Movement['type'] }) {
  const L = useL()
  const m = MOVE_META[t]
  return <Badge tone={m.tone}>{L(m.so, m.en)}</Badge>
}

export type MoveMode = 'in' | 'out' | 'adjust' | 'damaged'
const REASONS: Record<MoveMode, [string, string][]> = {
  in: [['Helitaan alaab-qeybiye', 'Supplier delivery'], ['Celin macmiil', 'Customer return'], ['Laga helay tirin', 'Found in count'], ['Wax-soo-saar gudaha', 'In-house production']],
  out: [['Muunad / bandhig', 'Sample / display'], ['Isticmaal gudaha', 'Internal use'], ['Ku celi alaab-qeybiye', 'Return to supplier'], ['Hadiyad / sadaqo', 'Gift / donation']],
  adjust: [['Farqiga tirinta', 'Cycle count variance'], ['Khalad diiwaangelin', 'Data entry correction'], ['Isku-dhafka noocyada', 'Variant mix-up']],
  damaged: [['Biyo ku dhacay', 'Water damage'], ['Jeexmay / jabay', 'Torn / broken'], ['Xatooyo / lumay', 'Theft / lost'], ['Waqtigu ka dhacay', 'Expired / obsolete']],
}

/** Shared stock-in / stock-out / adjustment / damage dialog. */
export function StockMoveDialog({ open, onOpenChange, mode: initialMode = 'in', product: initialProduct }: { open: boolean; onOpenChange: (v: boolean) => void; mode?: MoveMode; product?: Product | null }) {
  const L = useL()
  const products = useInv((s) => s.products)
  const moveMany = useInv((s) => s.moveMany)
  const [mode, setMode] = React.useState<MoveMode>(initialMode)
  const [pid, setPid] = React.useState(initialProduct?.id ?? products[0]!.id)
  const [sku, setSku] = React.useState('')
  const [branch, setBranch] = React.useState('wh')
  const [qty, setQty] = React.useState(12)
  const [reason, setReason] = React.useState(0)
  const [note, setNote] = React.useState('')
  const [scan, setScan] = React.useState(false)
  React.useEffect(() => { if (open) { setMode(initialMode); if (initialProduct) setPid(initialProduct.id) } }, [open, initialMode, initialProduct])
  const p = products.find((x) => x.id === pid) ?? products[0]!
  React.useEffect(() => { setSku(p.variants[0]!.sku) }, [p])
  const v = p.variants.find((x) => x.sku === sku) ?? p.variants[0]!
  const cur = v.stock[branch] ?? 0
  const signed = mode === 'in' ? Math.abs(qty) : mode === 'adjust' ? qty : -Math.abs(qty)
  const after = Math.max(0, cur + signed)
  const value = Math.abs(signed) * p.cost
  const needsApproval = (mode === 'damaged' || mode === 'adjust') && value > ME.adjustApproveUpTo
  const onCode = React.useCallback((code: string) => {
    const hit = products.find((x) => x.barcode === code || x.variants.some((y) => y.barcode === code))
    if (!hit) return toast.error(L('Barcode lama helin', 'Barcode not found'), { description: code })
    setPid(hit.id); const vv = hit.variants.find((y) => y.barcode === code); if (vv) setTimeout(() => setSku(vv.sku), 0)
    toast.success(`${hit.name}`, { description: code })
  }, [products, L])
  const submit = () => {
    if (!signed) return toast.error(L('Geli tiro sax ah', 'Enter a valid quantity'))
    const type: MoveType = mode === 'in' ? (reason === 1 ? 'return' : 'purchase') : mode === 'damaged' ? 'damaged' : mode === 'adjust' ? 'adjustment' : 'adjustment'
    moveMany([{ productId: p.id, sku: v.sku, branch, type, qty: signed, note: `${REASONS[mode][reason]![1]}${note ? ` — ${note}` : ''}`, ref: `${mode === 'in' ? 'SIN' : mode === 'out' ? 'SOUT' : mode === 'damaged' ? 'DMG' : 'ADJ'}-${Math.floor(Math.random() * 9000 + 1000)}` }])
    toast.success(L('Dhaqdhaqaaqa stock-ga waa la diiwaangeliyay', 'Stock movement recorded'), { description: `${p.name} · ${v.color} / ${v.size} · ${signed > 0 ? '+' : ''}${signed} → ${after}${needsApproval ? L(' · ansixin maamule', ' · sent for manager approval') : ''}` })
    onOpenChange(false); setNote('')
  }
  const meta = { in: { icon: <ArrowDownToLine />, so: 'Stock geli', en: 'Stock in' }, out: { icon: <ArrowUpFromLine />, so: 'Stock bixi', en: 'Stock out' }, adjust: { icon: <SlidersHorizontal />, so: 'Hagaaji', en: 'Adjust' }, damaged: { icon: <AlertOctagon />, so: 'Dhaawac', en: 'Damaged' } }
  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange} className="max-w-3xl" icon={meta[mode].icon} title={L('Dhaqdhaqaaqa stock-ga', 'Stock movement')} description={L('Stock geli / bixi / hagaaji / dhaawac — ledger-ka si toos ah ayuu u cusboonaadaa.', 'Stock in / out / adjust / damage — the movement ledger updates instantly.')}
        footer={<><Button onClick={() => onOpenChange(false)}>{L('Jooji', 'Cancel')}</Button><Button variant={mode === 'damaged' ? 'danger' : 'primary'} onClick={submit}>{meta[mode].icon}{L(meta[mode].so, meta[mode].en)} · {signed > 0 ? '+' : ''}{signed}</Button></>}>
        <div className="space-y-4">
          <PillTabs id="mv-mode" value={mode} onChange={(m) => { setMode(m); setReason(0) }} items={(['in', 'out', 'adjust', 'damaged'] as const).map((m) => ({ value: m, label: L(meta[m].so, meta[m].en), icon: meta[m].icon }))} />
          <div className="grid gap-4 md:grid-cols-[1.3fr_1fr]">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2 flex items-end gap-2">
                <div className="flex-1"><Field label={L('Alaabta', 'Product')}><Select value={pid} onChange={(e) => setPid(e.target.value)}>{products.map((x) => <option key={x.id} value={x.id}>{x.emoji} {x.name} — {x.sku}</option>)}</Select></Field></div>
                <Button onClick={() => setScan(true)}><ScanLine />Scan</Button>
              </div>
              <Field label={L('Nooca (midab / cabbir)', 'Variant (color / size)')}><Select value={v.sku} onChange={(e) => setSku(e.target.value)}>{p.variants.map((x) => <option key={x.sku} value={x.sku}>{x.color} / {x.size}</option>)}</Select></Field>
              <Field label={L('Goobta', 'Location')}><Select value={branch} onChange={(e) => setBranch(e.target.value)}>{branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</Select></Field>
              <Field label={mode === 'adjust' ? L('Tirada (+ ama −)', 'Quantity (+ or −)') : L('Tirada', 'Quantity')}><Input type="number" value={qty} onChange={(e) => setQty(Number(e.target.value))} /></Field>
              <Field label={L('Sababta', 'Reason')}><Select value={reason} onChange={(e) => setReason(Number(e.target.value))}>{REASONS[mode].map(([so, en], i) => <option key={en} value={i}>{L(so, en)}</option>)}</Select></Field>
              <div className="sm:col-span-2"><Field label={L('Faallo', 'Note')}><Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder={mode === 'damaged' ? L('Sharax dhaawaca — sawir ku lifaaq', 'Describe the damage — attach a photo') : '…'} /></Field></div>
            </div>
            <div className="slab-flat flex flex-col items-center justify-center gap-3 p-4 text-center">
              <div className="text-5xl">{p.emoji}</div>
              <div><div className="font-display font-semibold">{p.name}</div><div className="mono text-[11px] text-muted">{v.sku} · Bin {binOf(p)}</div></div>
              <div className="flex items-center gap-3">
                <div><div className="text-[10px] font-bold uppercase text-muted">{L('Hadda', 'Now')}</div><div className="mono text-2xl font-bold">{cur}</div></div>
                <motion.div key={signed} initial={{ scale: 0.6 }} animate={{ scale: 1 }} className={cn('mono rounded-lg px-2 py-1 text-sm font-black', signed >= 0 ? 'bg-success/15 text-success' : 'bg-danger/15 text-danger')}>{signed >= 0 ? '+' : ''}{signed}</motion.div>
                <div><div className="text-[10px] font-bold uppercase text-muted">{L('Kadib', 'After')}</div><motion.div key={after} initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="mono text-2xl font-bold text-accent">{after}</motion.div></div>
              </div>
              <div className="text-xs text-muted">{L('Qiimaha (kharash)', 'Value at cost')}: <b className="mono text-fg">{fmtUSD(value, 2)}</b></div>
              {needsApproval && <Badge tone="warning">{L(`Ka badan ${fmtUSD(ME.adjustApproveUpTo)} → ansixinta maamulaha`, `Over ${fmtUSD(ME.adjustApproveUpTo)} → manager approval`)}</Badge>}
            </div>
          </div>
        </div>
      </Dialog>
      <ScanDialog open={scan} onOpenChange={setScan} onCode={onCode} />
    </>
  )
}

/** Item + carton (box) label printer with barcode and QR. */
export function LabelPrinter({ open, onOpenChange, items, defaultMode = 'item' }: { open: boolean; onOpenChange: (v: boolean) => void; items: Product[]; defaultMode?: 'item' | 'carton' }) {
  const L = useL()
  const [mode, setMode] = React.useState<'item' | 'carton'>(defaultMode)
  const [copies, setCopies] = React.useState(2)
  const [showPrice, setShowPrice] = React.useState(true)
  React.useEffect(() => { if (open) setMode(defaultMode) }, [open, defaultMode])
  const p = items[0]
  const print = () => {
    toast.success(L(`${items.length * copies} calaamadood ayaa loo diray Zebra ZD421`, `${items.length * copies} labels sent to Zebra ZD421`), { description: mode === 'carton' ? '100 × 150 mm · ZPL' : '50 × 30 mm · ZPL' })
    onOpenChange(false)
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange} className="max-w-3xl" icon={<Printer className="size-5" />} title={L('Daabacaha calaamadaha & kartoonka', 'Item & box label printer')} description={`${items.length} ${L('alaab', 'products')} · Zebra ZD421 · ${mode === 'carton' ? '100×150mm' : '50×30mm'}`}
      footer={<><Button onClick={() => onOpenChange(false)}>{L('Jooji', 'Cancel')}</Button><Button variant="primary" onClick={print}><Printer />{L('Daabac', 'Print')} {items.length * copies}</Button></>}>
      <div className="grid gap-5 md:grid-cols-[1fr_1.25fr]">
        <div className="space-y-4">
          <PillTabs id="lbl" value={mode} onChange={setMode} items={[{ value: 'item', label: L('Alaab', 'Item'), icon: <Tag /> }, { value: 'carton', label: L('Kartoon / Box', 'Carton / Box'), icon: <Box /> }]} />
          <Field label={mode === 'carton' ? L('Kartoon kasta nuqul', 'Copies per carton') : L('Nuqullo alaab kasta', 'Copies per item')}><Input type="number" value={copies} onChange={(e) => setCopies(Math.max(1, Number(e.target.value)))} /></Field>
          <label className="flex items-center justify-between text-sm">{L('Muuji qiimaha', 'Show price')}<Switch checked={showPrice} onCheckedChange={setShowPrice} /></label>
          <div className="max-h-40 space-y-1 overflow-y-auto rounded-xl border border-line p-2">{items.map((x) => <div key={x.id} className="flex items-center justify-between text-xs"><span className="truncate">{x.emoji} {x.name}</span><span className="mono text-muted">{x.sku}</span></div>)}</div>
        </div>
        {p && (
          <div className="grid place-items-center rounded-2xl bg-surface-3 p-6" style={{ perspective: 900 }}>
            <motion.div key={mode} initial={{ rotateY: 90 }} animate={{ rotateY: 0 }} transition={{ type: 'spring', stiffness: 120 }} className={cn('rounded-lg bg-white p-3 text-black shadow-[0_24px_50px_-12px_rgba(0,0,0,.7)]', mode === 'carton' ? 'w-80' : 'w-60')}>
              <div className="flex items-center justify-between"><span className="text-[10px] font-black tracking-wider">HODAN FASHION</span><span className="text-[9px] font-semibold">{p.brand}</span></div>
              <div className="mt-1 truncate text-[13px] font-bold">{p.name}</div>
              {mode === 'carton' ? (
                <div className="mt-1 grid grid-cols-[1fr_auto] gap-2">
                  <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 text-[10px]"><span>QTY: <b>{p.cartonQty} {p.unit}</b></span><span>BIN: <b>{binOf(p)}</b></span><span>SIZES: <b>{p.sizes.slice(0, 4).join('/')}</b></span><span>COLOR: <b>{p.colors[0]}</b></span><span>PO: <b>PO-26180</b></span><span>WT: <b>{(p.cartonQty * 0.9).toFixed(1)} kg</b></span></div>
                  <QRCodeSVG value={`SB|${p.sku}|CTN|${p.cartonQty}`} size={64} />
                </div>
              ) : (
                <div className="text-[10px]">{p.colors[0]} · {L('Cabbir', 'Size')} {p.sizes[2] ?? p.sizes[0]}</div>
              )}
              <Barcode value={p.barcode} height={mode === 'carton' ? 58 : 40} className="mt-1" />
              <div className="mt-0.5 flex items-center justify-between font-mono text-[10px]"><span>{p.barcode}</span>{showPrice && <span className="text-sm font-black">{fmtUSD(mode === 'carton' ? p.wholesale * p.cartonQty : p.price)}</span>}</div>
              {mode === 'carton' && <div className="mt-1 flex justify-between border-t border-dashed border-black/40 pt-1 text-[9px] font-bold"><span>↑ THIS SIDE UP</span><span>1 / {Math.max(1, copies)}</span><span>Made in {p.brand === 'Hodan Originals' ? 'SO' : 'CN'}</span></div>}
            </motion.div>
          </div>
        )}
      </div>
    </Dialog>
  )
}
