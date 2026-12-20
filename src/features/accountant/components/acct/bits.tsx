import * as React from 'react'
import { toast } from 'sonner'
import { AnimatePresence, motion } from 'framer-motion'
import { Download, FileSpreadsheet, FileText, FileDown, Plus, Trash2, BookPlus, Paperclip, Wand2, CheckCircle2, AlertTriangle, RotateCcw, Send } from 'lucide-react'
import { Badge, Button, Field, Input, Kbd, Select, StatusBadge, Textarea } from '@accountant/components/ui/primitives'
import { Dialog, Dropdown, DropdownContent, DropdownItem, DropdownTrigger, SideSheet } from '@accountant/components/ui/overlays'
import { BalanceScale } from '@accountant/components/three/acct'
import { useAcct } from '@accountant/store/acct'
import { useUI } from '@accountant/store/ui'
import { useL } from '@accountant/i18n'
import { cn, fmtUSD } from '@accountant/lib/utils'
import { exportCSV, exportExcel, exportJSON, exportPDF, printReport, type ReportTable } from '@accountant/lib/export'
import { SOURCE_META, TYPE_META, TODAY, ME, isBalanced, type Journal, type JLine, type Acc } from '@accountant/data/acct'
import { branches } from '@accountant/data/mock'

export function Money({ v, className, sign, digits = 2 }: { v: number; className?: string; sign?: boolean; digits?: number }) {
  return <span className={cn('mono tabular whitespace-nowrap', v < 0 && 'text-danger', sign && v > 0 && 'text-success', className)}>{v < 0 ? `(${fmtUSD(-v, digits)})` : `${sign && v > 0 ? '+' : ''}${fmtUSD(v, digits)}`}</span>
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

export function useAccName() {
  const accounts = useAcct((s) => s.accounts)
  const lang = useUI((s) => s.lang)
  return React.useCallback((code: string) => { const a = accounts.find((x) => x.code === code); return a ? (lang === 'so' ? a.so : a.name) : code }, [accounts, lang])
}

export function AccountSelect({ value, onChange, filter, className }: { value: string; onChange: (v: string) => void; filter?: (a: Acc) => boolean; className?: string }) {
  const accounts = useAcct((s) => s.accounts)
  const lang = useUI((s) => s.lang)
  const groups = (['asset', 'liability', 'equity', 'revenue', 'expense'] as const)
  return (
    <Select value={value} onChange={(e) => onChange(e.target.value)} className={className}>
      <option value="">—</option>
      {groups.map((g) => (
        <optgroup key={g} label={`${TYPE_META[g][lang === 'so' ? 'so' : 'en']} (${TYPE_META[g].range})`}>
          {accounts.filter((a) => a.type === g && !a.group && a.active && (!filter || filter(a))).map((a) => <option key={a.code} value={a.code}>{a.code} · {lang === 'so' ? a.so : a.name}</option>)}
        </optgroup>
      ))}
    </Select>
  )
}

export function SourceBadge({ s }: { s: Journal['source'] }) {
  const lang = useUI((x) => x.lang)
  const m = SOURCE_META[s]
  return <span className="inline-flex items-center gap-1.5 rounded-md border border-line bg-surface-3 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-fg-2"><span className="size-1.5 rounded-full" style={{ background: m.color }} />{lang === 'so' ? m.so : m.en}</span>
}

/* ───────── New journal entry dialog (double-entry with live balance scale) ───────── */
const TEMPLATES: { so: string; en: string; memo: string; lines: JLine[] }[] = [
  { so: 'Qiimo-dhac bille ah', en: 'Monthly depreciation', memo: 'Monthly depreciation — fixtures', lines: [{ account: '6090', debit: 810, credit: 0 }, { account: '1590', debit: 0, credit: 810 }] },
  { so: 'Kiro la urursaday', en: 'Accrue rent', memo: 'Accrued rent', lines: [{ account: '6010', debit: 7200, credit: 0 }, { account: '2500', debit: 0, credit: 7200 }] },
  { so: 'Bank → EVC wareejin', en: 'Bank → EVC transfer', memo: 'Float top-up: Premier Bank → EVC Plus', lines: [{ account: '1020', debit: 5000, credit: 0 }, { account: '1030', debit: 0, credit: 5000 }] },
  { so: 'La-bixid milkiile', en: 'Owner drawing', memo: "Owner's drawing", lines: [{ account: '3030', debit: 1500, credit: 0 }, { account: '1030', debit: 0, credit: 1500 }] },
]

export function JournalDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const L = useL()
  const addJournal = useAcct((s) => s.addJournal)
  const [date, setDate] = React.useState(TODAY)
  const [memo, setMemo] = React.useState('')
  const [ref, setRef] = React.useState('')
  const [lines, setLines] = React.useState<JLine[]>([{ account: '', debit: 0, credit: 0 }, { account: '', debit: 0, credit: 0 }])
  const [attach, setAttach] = React.useState(0)
  React.useEffect(() => { if (open) { setDate(TODAY); setMemo(''); setRef(''); setAttach(0); setLines([{ account: '', debit: 0, credit: 0 }, { account: '', debit: 0, credit: 0 }]) } }, [open])
  const dr = lines.reduce((a, l) => a + (l.debit || 0), 0)
  const cr = lines.reduce((a, l) => a + (l.credit || 0), 0)
  const ok = isBalanced(lines) && dr > 0 && lines.every((l) => l.account && (l.debit > 0) !== (l.credit > 0)) && memo.trim().length > 2
  const upd = (i: number, p: Partial<JLine>) => setLines((ls) => ls.map((l, k) => (k === i ? { ...l, ...p } : l)))
  const submit = (status: Journal['status']) => {
    if (status !== 'draft' && !ok) return
    const needsApproval = status === 'posted' && dr > ME.journalApproveUpTo
    const j = addJournal({ date, memo: memo || 'Draft entry', ref: ref || 'MANUAL', lines: lines.filter((l) => l.account), by: ME.name, source: 'manual', status: needsApproval ? 'pending_approval' : status, attachments: attach })
    toast.success(`${j.id} · ${needsApproval ? L('ansixin ayuu sugayaa', 'sent for approval') : status === 'posted' ? L('waa la dhajiyay', 'posted') : L('qabyo ahaan', 'saved as draft')}`, { description: `${fmtUSD(dr, 2)} · ${lines.length} ${L('saf', 'lines')}` })
    onOpenChange(false)
  }
  React.useEffect(() => {
    if (!open) return
    const k = (e: KeyboardEvent) => {
      if (e.altKey && e.key.toLowerCase() === 'n') { e.preventDefault(); setLines((ls) => [...ls, { account: '', debit: 0, credit: 0 }]) }
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); submit('posted') }
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  })
  const autoBalance = () => {
    const diff = +(dr - cr).toFixed(2)
    if (!diff) return
    const i = lines.findIndex((l) => !l.debit && !l.credit)
    if (i >= 0) upd(i, diff > 0 ? { credit: diff } : { debit: -diff })
    else setLines((ls) => [...ls, { account: '', debit: diff < 0 ? -diff : 0, credit: diff > 0 ? diff : 0 }])
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange} icon={<BookPlus className="size-5" />} className="max-w-5xl" title={L('Journal Entry cusub', 'New journal entry')}
      description={L('Double-entry: Debit wadarta = Credit wadarta. Miisaanku wuxuu isku dheelitirmaa marka ay siman yihiin.', 'Double-entry: total debits must equal total credits. The scale levels out when they match.')}
      footer={<>
        <span className="mr-auto hidden items-center gap-2 text-xs text-muted md:flex"><Kbd>Alt</Kbd><Kbd>N</Kbd>{L('saf', 'line')} · <Kbd>Ctrl</Kbd><Kbd>↵</Kbd>{L('dhaji', 'post')}</span>
        <Button onClick={() => submit('draft')}>{L('Kaydi qabyo', 'Save draft')}</Button>
        <Button variant="primary" disabled={!ok} onClick={() => submit('posted')}><Send />{dr > ME.journalApproveUpTo ? L('U dir ansixin', 'Send for approval') : L('Dhaji (Post)', 'Post entry')}</Button>
      </>}>
      <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label={L('Taariikhda', 'Date')}><Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="mono" /></Field>
            <Field label={L('Tixraac', 'Reference')}><Input value={ref} onChange={(e) => setRef(e.target.value)} placeholder="ACR-1226" className="mono" /></Field>
            <Field label={L('Lifaaqyo', 'Attachments')}><Button className="w-full" onClick={() => { setAttach((a) => a + 1); toast(L('Rasiidh waa la lifaaqay', 'Receipt attached'), { description: 'Supabase Storage · receipts/' }) }}><Paperclip />{attach ? `${attach} ${L('fayl', 'file(s)')}` : L('Lifaaq', 'Attach')}</Button></Field>
          </div>
          <Field label={L('Sharaxaad (memo)', 'Memo')}><Textarea value={memo} onChange={(e) => setMemo(e.target.value)} className="min-h-16" placeholder={L('Tusaale: Kirada Disembar — dhammaan dukaamada', 'e.g. Accrue December rent — all shops')} /></Field>
          <div className="flex flex-wrap gap-1.5">
            {TEMPLATES.map((t) => <button key={t.en} onClick={() => { setMemo(t.memo); setLines(t.lines.map((l) => ({ ...l }))) }} className="rounded-full border border-line bg-surface-3 px-3 py-1 text-xs font-semibold text-fg-2 hover:border-accent/50 hover:text-accent cursor-pointer"><Wand2 className="mr-1 inline size-3" />{L(t.so, t.en)}</button>)}
          </div>
          <div className="overflow-hidden rounded-2xl border border-line">
            <div className="grid grid-cols-[1fr_110px_110px_120px_36px] gap-2 bg-surface-3 px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-muted"><span>{L('Xisaabta', 'Account')}</span><span className="text-right">Debit</span><span className="text-right">Credit</span><span>{L('Laan', 'Branch')}</span><span /></div>
            <AnimatePresence initial={false}>
              {lines.map((l, i) => (
                <motion.div key={i} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="grid grid-cols-[1fr_110px_110px_120px_36px] items-center gap-2 border-t border-line px-3 py-2">
                  <AccountSelect value={l.account} onChange={(v) => upd(i, { account: v })} className="!h-9" />
                  <input type="number" min={0} step="0.01" value={l.debit || ''} onChange={(e) => upd(i, { debit: Math.max(0, +e.target.value), credit: 0 })} className="mono h-9 rounded-xl border border-line bg-surface-3 px-2 text-right text-sm outline-none focus:border-accent/60" placeholder="0.00" />
                  <input type="number" min={0} step="0.01" value={l.credit || ''} onChange={(e) => upd(i, { credit: Math.max(0, +e.target.value), debit: 0 })} className="mono h-9 rounded-xl border border-line bg-surface-3 px-2 text-right text-sm outline-none focus:border-accent/60" placeholder="0.00" />
                  <Select value={l.branch ?? ''} onChange={(e) => upd(i, { branch: e.target.value || undefined })} className="!h-9 text-xs"><option value="">—</option>{branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</Select>
                  <button disabled={lines.length <= 2} onClick={() => setLines((ls) => ls.filter((_, k) => k !== i))} className="grid size-8 place-items-center rounded-lg text-muted hover:bg-danger/10 hover:text-danger disabled:opacity-30 cursor-pointer"><Trash2 className="size-4" /></button>
                </motion.div>
              ))}
            </AnimatePresence>
            <div className="grid grid-cols-[1fr_110px_110px_120px_36px] items-center gap-2 border-t border-line-strong bg-surface-3/60 px-3 py-2.5">
              <div className="flex gap-2"><Button size="sm" onClick={() => setLines((ls) => [...ls, { account: '', debit: 0, credit: 0 }])}><Plus />{L('Saf', 'Line')}</Button><Button size="sm" variant="ghost" onClick={autoBalance}><Wand2 />{L('Isku-dheelitir', 'Auto-balance')}</Button></div>
              <span className="mono text-right text-sm font-bold">{fmtUSD(dr, 2)}</span>
              <span className="mono text-right text-sm font-bold">{fmtUSD(cr, 2)}</span>
              <span /><span />
            </div>
          </div>
        </div>
        <div className="flex flex-col items-center justify-center rounded-3xl border border-line bg-surface-3/50 p-4">
          <BalanceScale debit={dr} credit={cr} size={270} labels={['Debit', 'Credit']} />
          <div className={cn('mt-2 flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold', isBalanced(lines) && dr > 0 ? 'bg-success/12 text-success' : 'bg-warning/12 text-warning')}>
            {isBalanced(lines) && dr > 0 ? <><CheckCircle2 className="size-4" />{L('Waa isku dheelitiran', 'Balanced')}</> : <><AlertTriangle className="size-4" />{L('Farqi', 'Out by')} {fmtUSD(Math.abs(dr - cr), 2)}</>}
          </div>
          {dr > ME.journalApproveUpTo && <p className="mt-3 text-center text-[11px] text-muted">{L(`Ka badan ${fmtUSD(ME.journalApproveUpTo)} — maamulaha ayaa ansixinaya`, `Over ${fmtUSD(ME.journalApproveUpTo)} — needs owner approval`)}</p>}
        </div>
      </div>
    </Dialog>
  )
}

/* ───────── Journal detail sheet ───────── */
export function JournalSheet({ j, onClose }: { j: Journal | null; onClose: () => void }) {
  const L = useL()
  const name = useAccName()
  const { postJournal, reverseJournal } = useAcct()
  const live = useAcct((s) => s.journals.find((x) => x.id === j?.id)) ?? j
  if (!live) return <SideSheet open={false} onOpenChange={onClose} title="">{null}</SideSheet>
  const dr = live.lines.reduce((a, l) => a + l.debit, 0)
  return (
    <SideSheet open={!!j} onOpenChange={(v) => !v && onClose()} width={620} title={<span className="mono">{live.id}</span>} subtitle={live.memo}
      footer={<>
        {(live.status === 'draft' || live.status === 'pending_approval') && <Button variant="primary" onClick={() => { postJournal(live.id); toast.success(`${live.id} ${L('waa la dhajiyay', 'posted')}`) }}><Send />{live.status === 'pending_approval' ? L('Ansixi & dhaji', 'Approve & post') : L('Dhaji', 'Post')}</Button>}
        {live.status === 'posted' && <Button variant="danger" onClick={() => { reverseJournal(live.id); toast(L('Journal celin ah ayaa la sameeyay', 'Reversing entry created'), { description: live.id }) }}><RotateCcw />{L('Celi (Reverse)', 'Reverse')}</Button>}
      </>}>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-2"><StatusBadge status={live.status} /><SourceBadge s={live.source} /><Badge tone="neutral">{live.date}</Badge><Badge tone="neutral" className="mono">{live.ref}</Badge>{live.attachments ? <Badge tone="info"><Paperclip className="size-3" />{live.attachments}</Badge> : null}</div>
        <div className="flex justify-center"><BalanceScale debit={dr} credit={live.lines.reduce((a, l) => a + l.credit, 0)} size={250} /></div>
        <div className="overflow-hidden rounded-2xl border border-line">
          <table className="w-full text-sm">
            <thead><tr className="bg-surface-3 text-[10px] uppercase tracking-wider text-muted"><th className="px-3 py-2 text-left">{L('Xisaabta', 'Account')}</th><th className="px-3 py-2 text-right">Debit</th><th className="px-3 py-2 text-right">Credit</th></tr></thead>
            <tbody>
              {live.lines.map((l, i) => (
                <tr key={i} className="border-t border-line"><td className={cn('px-3 py-2.5', l.credit > 0 && 'pl-8')}><span className="mono mr-2 text-accent">{l.account}</span>{name(l.account)}{l.branch && <span className="ml-2 text-[10px] uppercase text-muted">· {l.branch}</span>}</td><td className="mono px-3 text-right">{l.debit ? fmtUSD(l.debit, 2) : ''}</td><td className="mono px-3 text-right">{l.credit ? fmtUSD(l.credit, 2) : ''}</td></tr>
              ))}
              <tr className="border-t-2 border-line-strong bg-surface-3/60 font-bold"><td className="px-3 py-2.5">{L('Wadarta', 'Total')}</td><td className="mono px-3 text-right">{fmtUSD(dr, 2)}</td><td className="mono px-3 text-right">{fmtUSD(live.lines.reduce((a, l) => a + l.credit, 0), 2)}</td></tr>
            </tbody>
          </table>
        </div>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-xl bg-surface-3 p-3"><div className="text-[10px] font-bold uppercase tracking-wider text-muted">{L('Waxaa sameeyay', 'Created by')}</div><div className="font-semibold">{live.by}</div></div>
          <div className="rounded-xl bg-surface-3 p-3"><div className="text-[10px] font-bold uppercase tracking-wider text-muted">Audit</div><div className="font-semibold">{live.reversalOf ? `↺ ${live.reversalOf}` : live.source === 'manual' ? L('Gacan', 'Manual') : L('Si toos ah (system)', 'Auto (system)')}</div></div>
        </div>
      </div>
    </SideSheet>
  )
}
