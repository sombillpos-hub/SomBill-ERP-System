import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams, Navigate } from 'react-router'
import { useReactToPrint } from 'react-to-print'
import { toast } from 'sonner'
import { motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Code2, Copy, FileDown, Loader2, MessageCircle, Minus, Plus, Printer, ScanLine, Maximize } from 'lucide-react'
import { TEMPLATES, findT } from '@templates/docs/registry'
import { DocProvider } from '@templates/docs/kit'
import { useL, useUI, type DocOpts } from '@templates/store/ui'
import { downloadPdf } from '@templates/lib/pdf'
import { cn } from '@templates/lib/utils'

const MM = 3.7795
const CNAME: Record<string, string> = { receipt: 'ReceiptDoc', invoice: 'InvoiceDoc', proforma: 'ProformaDoc', 'credit-note': 'CreditNoteDoc', 'purchase-order': 'PurchaseOrderDoc', grn: 'GrnDoc', transfer: 'TransferDoc', labels: 'LabelsDoc', carton: 'CartonDoc', payslip: 'PayslipDoc', statement: 'StatementDoc', report: 'ReportDoc' }

function Seg<T extends string | number>({ value, onChange, items }: { value: T; onChange: (v: T) => void; items: { v: T; l: string }[] }) {
  return (
    <div className="seg w-full">
      {items.map((it) => <button key={String(it.v)} className="flex-1" data-on={value === it.v} onClick={() => onChange(it.v)}>{it.l}</button>)}
    </div>
  )
}
function Toggle({ on, set, label }: { on: boolean; set: (v: boolean) => void; label: string }) {
  return (
    <button onClick={() => set(!on)} className="flex w-full items-center justify-between rounded-xl border border-line bg-surface-3 px-3 py-2.5 text-[13px] font-medium text-fg-2">
      {label}
      <span className={cn('relative h-5 w-9 rounded-full transition', on ? 'bg-brand-gradient' : 'bg-line-strong')}>
        <span className={cn('absolute top-0.5 size-4 rounded-full bg-white shadow transition-all', on ? 'left-[18px]' : 'left-0.5')} />
      </span>
    </button>
  )
}

export default function Studio() {
  const { id } = useParams()
  const t = findT(id)
  const L = useL()
  const go = useNavigate()
  const { opts, setOpt, zoom, setZoom } = useUI()
  const stageRef = useRef<HTMLDivElement>(null)
  const deskRef = useRef<HTMLDivElement>(null)
  const [nat, setNat] = useState({ w: 794, h: 1123 })
  const [desk, setDesk] = useState({ w: 800, h: 800 })
  const [busy, setBusy] = useState(false)
  const [code, setCode] = useState(false)

  // measure natural doc size (unscaled stage) and desk area
  useLayoutEffect(() => {
    const ro = new ResizeObserver(() => {
      if (stageRef.current) setNat({ w: stageRef.current.offsetWidth, h: stageRef.current.offsetHeight })
      if (deskRef.current) setDesk({ w: deskRef.current.clientWidth, h: deskRef.current.clientHeight })
    })
    if (stageRef.current) ro.observe(stageRef.current)
    if (deskRef.current) ro.observe(deskRef.current)
    return () => ro.disconnect()
  }, [id])

  const fit = Math.min((desk.w - 80) / nat.w, t && t.size(opts).h !== 'auto' && t.pages === 1 ? (desk.h - 150) / nat.h : 10, t?.id === 'receipt' || t?.id === 'carton' || (t?.id === 'labels' && opts.labelKind === 'roll') ? 1.7 : 1.25)
  const scale = zoom || Math.max(0.2, fit)

  const size = t?.size(opts)
  const pageH = size?.h === 'auto' ? nat.h / MM : size?.h
  const fileName = `${t?.id}-${opts.lang}`
  const print = useReactToPrint({
    contentRef: stageRef,
    documentTitle: `SomBill-${fileName}`,
    pageStyle: `@page { size: ${size?.w}mm ${Math.ceil(pageH ?? 297)}mm; margin: 0 } html, body { background: #fff !important; } .doc-page + .doc-page { margin-top: 0 !important; }`,
  })

  const idx = TEMPLATES.findIndex((x) => x.id === id)
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') return
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'p') { e.preventDefault(); print() }
      if (e.key === 'ArrowRight' && !e.ctrlKey) go(`/templates/t/${TEMPLATES[(idx + 1) % TEMPLATES.length].id}`)
      if (e.key === 'ArrowLeft' && !e.ctrlKey) go(`/templates/t/${TEMPLATES[(idx - 1 + TEMPLATES.length) % TEMPLATES.length].id}`)
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [idx, go, print])

  const snippet = useMemo(() => t ? `import { DocProvider } from '@templates/docs/kit'
import { ${CNAME[t.id]} } from '@templates/docs/${t.group === 'sales' ? 'sales' : t.group === 'stock' ? 'stock' : 'finance'}'

<DocProvider opts={${JSON.stringify(opts)}}>
  <${CNAME[t.id]} />
</DocProvider>

// Server PDF (headless Chrome):
// GET /print/${t.id}?lang=${opts.lang}&ink=${opts.ink}&stamp=${opts.stamp}${t.id === 'receipt' ? `&w=${opts.width}` : ''}` : '', [t, opts])

  if (!t) return <Navigate to="/templates" replace />

  const pdf = async () => {
    if (!stageRef.current) return
    setBusy(true)
    try { await downloadPdf(stageRef.current, `SomBill-${fileName}.pdf`); toast.success(L('PDF waa la soo dejiyay', 'PDF downloaded')) } catch (e) { toast.error(String(e)) } finally { setBusy(false) }
  }
  const set = <K extends keyof DocOpts>(k: K) => (v: DocOpts[K]) => setOpt(k, v)

  return (
    <div className="flex h-full flex-col xl:flex-row">
      {/* DESK */}
      <div className="relative flex min-h-[60vh] min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-3 border-b border-line px-4 py-3 md:px-6">
          <span className={cn('cube size-10 !rounded-xl', t.tone)}><t.icon className="size-4" /></span>
          <div className="min-w-0">
            <h1 className="truncate font-display text-lg font-bold leading-tight">{L(t.title.so, t.title.en)}</h1>
            <div className="truncate text-xs text-muted">{t.paper} · {t.pages} {L('bog', 'page(s)')} · {t.from.join(', ')}</div>
          </div>
          <div className="ml-auto flex items-center gap-1.5">
            <button className="grid size-9 place-items-center rounded-lg border border-line bg-surface-3" onClick={() => go(`/templates/t/${TEMPLATES[(idx - 1 + TEMPLATES.length) % TEMPLATES.length].id}`)} aria-label="Prev"><ChevronLeft className="size-4" /></button>
            <span className="w-12 text-center text-xs text-muted mono">{idx + 1}/{TEMPLATES.length}</span>
            <button className="grid size-9 place-items-center rounded-lg border border-line bg-surface-3" onClick={() => go(`/templates/t/${TEMPLATES[(idx + 1) % TEMPLATES.length].id}`)} aria-label="Next"><ChevronRight className="size-4" /></button>
          </div>
        </div>
        <div ref={deskRef} className="desk relative flex-1 overflow-auto">
          <div className="flex min-h-full min-w-fit justify-center p-10">
            <motion.div key={t.id + opts.width + opts.labelKind} initial={{ opacity: 0, y: 30, rotateX: 14 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ type: 'spring', damping: 22 }} style={{ perspective: 1600 }}>
              <div className={cn('paper-shadow', t.pages === 1 && size?.h !== 'auto' && 'paper-stack', t.id === 'receipt' && 'thermal-edge')} style={{ width: nat.w * scale, height: nat.h * scale, background: '#fff' }}>
                <div style={{ transform: `scale(${scale})`, transformOrigin: 'top left', width: nat.w }}>
                  <DocProvider opts={opts}><t.Comp /></DocProvider>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
        {/* zoom bar */}
        <div className="pointer-events-none absolute bottom-5 left-1/2 -translate-x-1/2">
          <div className="slab pointer-events-auto flex items-center gap-1 !rounded-2xl p-1.5">
            <button className="grid size-8 place-items-center rounded-lg hover:bg-surface-3" onClick={() => setZoom(Math.max(.25, +(scale - .1).toFixed(2)))} aria-label="Zoom out"><Minus className="size-4" /></button>
            <span className="w-14 text-center text-xs mono">{Math.round(scale * 100)}%</span>
            <button className="grid size-8 place-items-center rounded-lg hover:bg-surface-3" onClick={() => setZoom(Math.min(3, +(scale + .1).toFixed(2)))} aria-label="Zoom in"><Plus className="size-4" /></button>
            <button className={cn('flex h-8 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 text-xs font-semibold', zoom === 0 ? 'bg-brand-gradient text-white' : 'hover:bg-surface-3')} onClick={() => setZoom(0)}><Maximize className="size-3.5" /> {L('Ku habboon', 'Fit')}</button>
            <button className={cn('h-8 rounded-lg px-2.5 text-xs font-semibold', zoom === 1 ? 'bg-brand-gradient text-white' : 'hover:bg-surface-3')} onClick={() => setZoom(1)}>100%</button>
          </div>
        </div>
      </div>

      {/* INSPECTOR */}
      <aside className="w-full shrink-0 overflow-y-auto border-l border-line bg-surface-2/70 backdrop-blur-xl xl:w-[340px]">
        <div className="space-y-5 p-5">
          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => print()} className="btn-3d col-span-2 flex h-12 items-center justify-center gap-2 rounded-2xl text-sm font-semibold"><Printer className="size-4" /> {L('Daabac', 'Print')} <kbd className="rounded bg-black/20 px-1.5 text-[10px] mono">Ctrl P</kbd></button>
            <button onClick={pdf} disabled={busy} className="flex h-11 items-center justify-center gap-2 rounded-xl border border-line bg-surface-3 text-sm font-semibold text-fg-2 hover:text-fg disabled:opacity-60">{busy ? <Loader2 className="size-4 animate-spin" /> : <FileDown className="size-4" />} PDF</button>
            <button onClick={() => toast.success(L('Waxaa loo diray WhatsApp: +252 61 220 9184', 'Sent on WhatsApp to +252 61 220 9184'), { description: `SomBill-${fileName}.pdf` })} className="flex h-11 items-center justify-center gap-2 rounded-xl border border-success/30 bg-success/10 text-sm font-semibold text-success"><MessageCircle className="size-4" /> WhatsApp</button>
          </div>

          <div className="space-y-2">
            <div className="text-[10px] font-bold tracking-[.18em] text-muted uppercase">{L('Luqadda dukumentiga', 'Document language')}</div>
            <Seg value={opts.lang} onChange={set('lang')} items={[{ v: 'so', l: 'Soomaali' }, { v: 'en', l: 'English' }, { v: 'bi', l: 'SO + EN' }]} />
          </div>
          <div className="space-y-2">
            <div className="text-[10px] font-bold tracking-[.18em] text-muted uppercase">{L('Khadka (ink)', 'Ink mode')}</div>
            <Seg value={opts.ink} onChange={set('ink')} items={[{ v: 'full', l: L('Midab', 'Colour') }, { v: 'eco', l: 'Eco' }, { v: 'mono', l: L('Madow', 'B&W') }]} />
            <p className="text-[11px] text-muted">{L('Eco: madaxa cas waa la saaraa si khadka loo badbaadiyo. Rasiidka thermal had iyo jeer waa madow.', 'Eco drops the solid header to save ink. Thermal receipts are always black.')}</p>
          </div>
          {t.opts?.includes('width') && (
            <div className="space-y-2">
              <div className="text-[10px] font-bold tracking-[.18em] text-muted uppercase">{L('Ballaca warqadda', 'Paper width')}</div>
              <Seg value={opts.width} onChange={set('width')} items={[{ v: 80, l: '80 mm' }, { v: 58, l: '58 mm' }]} />
            </div>
          )}
          {t.opts?.includes('labelKind') && (
            <div className="space-y-2">
              <div className="text-[10px] font-bold tracking-[.18em] text-muted uppercase">{L('Nooca summadda', 'Label stock')}</div>
              <Seg value={opts.labelKind} onChange={set('labelKind')} items={[{ v: 'sheet', l: L('Xaashi A4 · 24', 'A4 sheet · 24') }, { v: 'roll', l: 'Roll 50×30' }]} />
            </div>
          )}
          <div className="space-y-2">
            <div className="text-[10px] font-bold tracking-[.18em] text-muted uppercase">{L('Shaabad', 'Stamp')}</div>
            <div className="grid grid-cols-3 gap-1.5">
              {([['none', 'Maya', 'None'], ['paid', 'La bixiyay', 'Paid'], ['approved', 'Ansixin', 'Approved'], ['copy', 'Nuqul', 'Copy'], ['draft', 'Qabyo', 'Draft'], ['overdue', 'Dib u dhac', 'Overdue']] as const).map(([v, so, en]) => (
                <button key={v} onClick={() => setOpt('stamp', v)} className={cn('h-9 rounded-lg border text-xs font-semibold transition', opts.stamp === v ? 'border-transparent bg-brand-gradient text-white shadow-[0_2px_0_#8f0005]' : 'border-line bg-surface-3 text-fg-2 hover:text-fg')}>{L(so, en)}</button>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <Toggle on={opts.dual} set={set('dual')} label={L('Muuji Shilin Soomaali (SOS)', 'Show Somali Shilling (SOS)')} />
            <Toggle on={opts.qr} set={set('qr')} label={L('QR hubin / lacag-bixin', 'Verify / pay QR')} />
          </div>

          <div className="rounded-2xl border border-line bg-surface-3 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold"><ScanLine className="size-4 text-accent" /> {L('Faahfaahinta', 'Spec')}</div>
            <dl className="mt-3 grid grid-cols-2 gap-y-2 text-xs">
              <dt className="text-muted">{L('Cabbirka', 'Size')}</dt><dd className="text-right mono">{size?.w} × {Math.round(pageH ?? 0)} mm</dd>
              <dt className="text-muted">{L('Bogag', 'Pages')}</dt><dd className="text-right mono">{t.pages}</dd>
              <dt className="text-muted">{L('Margin', 'Margin')}</dt><dd className="text-right mono">0 (full-bleed)</dd>
              <dt className="text-muted">{L('Dashboards', 'Dashboards')}</dt><dd className="text-right">{t.from.join(', ')}</dd>
            </dl>
          </div>

          <div className="rounded-2xl border border-line bg-surface-3">
            <button onClick={() => setCode(!code)} className="flex w-full items-center gap-2 p-4 text-sm font-semibold"><Code2 className="size-4 text-accent" /> {L('Isticmaalka (React / API)', 'Use it (React / API)')}<ChevronRight className={cn('ml-auto size-4 transition', code && 'rotate-90')} /></button>
            {code && (
              <div className="relative border-t border-line">
                <pre className="max-h-72 overflow-auto p-4 text-[11px] leading-relaxed text-fg-2 mono">{snippet}</pre>
                <button onClick={() => { navigator.clipboard?.writeText(snippet); toast.success(L('La koobiyeeyay', 'Copied')) }} className="absolute right-2 top-2 grid size-8 place-items-center rounded-lg border border-line bg-surface-2"><Copy className="size-3.5" /></button>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* hidden unscaled stage: source for Print + PDF */}
      <div aria-hidden style={{ position: 'fixed', left: -100000, top: 0, pointerEvents: 'none' }}>
        <div ref={stageRef} style={{ width: 'max-content', background: '#fff' }}>
          <DocProvider opts={opts}><t.Comp /></DocProvider>
        </div>
      </div>
    </div>
  )
}
