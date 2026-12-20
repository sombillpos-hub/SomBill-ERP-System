import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { motion } from 'framer-motion'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { ColumnDef } from '@tanstack/react-table'
import { BookText, BookPlus, FileStack, CheckCircle2, Clock, Cpu, Library, Search, Paperclip } from 'lucide-react'
import { Card, CardHeader, ChartTooltip, KpiCard, PageHeader } from '@accountant/components/three'
import { Badge, Button, Input, PillTabs, StatusBadge } from '@accountant/components/ui/primitives'
import { DataTable } from '@accountant/components/ui/data-table'
import { ExportMenu, JournalDialog, JournalSheet, Money, SourceBadge, useAccName } from '@accountant/components/acct/bits'
import { useAcct } from '@accountant/store/acct'
import { useUI } from '@accountant/store/ui'
import { SOURCE_META, TYPE_META, journalTotal, type Journal, type JSource } from '@accountant/data/acct'
import { useT, useL } from '@accountant/i18n'
import { cn, fmtUSD } from '@accountant/lib/utils'

export default function JournalsPage() {
  const t = useT()
  const L = useL()
  const [sp, setSp] = useSearchParams()
  const tab = (sp.get('tab') as 'journals' | 'ledger') ?? 'journals'
  const setTab = (v: 'journals' | 'ledger') => setSp((p) => { p.set('tab', v); return p })
  const [dlg, setDlg] = useState(false)
  useEffect(() => { if (sp.get('new')) { setDlg(true); setSp((p) => { p.delete('new'); return p }, { replace: true }) } }, [sp, setSp])
  return (
    <div className="space-y-5">
      <PageHeader crumbs={[L('Xisaabiye', 'Accountant'), t('g.accounting'), t('nav.journals')]} title={t('nav.journals')} icon={<BookText />}
        subtitle={L('Double-entry debit/credit — journal kasta waa inuu isku dheelitirmaa. General Ledger-ku wuxuu muujinayaa haraaga socda ee xisaab kasta.', 'Double-entry debit/credit — every entry must balance. The general ledger shows the running balance of every account.')}
        actions={<><PillTabs id="jt" value={tab} onChange={setTab} items={[{ value: 'journals', label: L('Journal-yada', 'Journal entries'), icon: <FileStack /> }, { value: 'ledger', label: 'General Ledger', icon: <Library /> }]} /><Button variant="primary" onClick={() => setDlg(true)}><BookPlus />{L('Journal cusub', 'New journal')}</Button></>} />
      {tab === 'journals' ? <JournalList /> : <Ledger />}
      <JournalDialog open={dlg} onOpenChange={setDlg} />
    </div>
  )
}

function JournalList() {
  const L = useL()
  const lang = useUI((s) => s.lang)
  const [sp, setSp] = useSearchParams()
  const journals = useAcct((s) => s.journals)
  const name = useAccName()
  const [status, setStatus] = useState<'all' | 'open' | Journal['status']>((sp.get('status') as 'open') ?? 'all')
  const [src, setSrc] = useState<'all' | JSource>('all')
  const [sel, setSel] = useState<Journal | null>(null)
  useEffect(() => { const id = sp.get('id'); if (id) { const j = journals.find((x) => x.id === id); if (j) setSel(j); setSp((p) => { p.delete('id'); return p }, { replace: true }) } }, [sp, journals, setSp])
  const month = journals.filter((j) => j.date.startsWith('2026-12'))
  const list = journals.filter((j) => (status === 'all' ? true : status === 'open' ? j.status === 'draft' || j.status === 'pending_approval' : j.status === status) && (src === 'all' || j.source === src))
  const cols = useMemo<ColumnDef<Journal, any>[]>(() => [
    { accessorKey: 'id', header: 'ID', cell: ({ row }) => <span className="mono text-xs font-bold text-accent">{row.original.id}</span>, size: 90 },
    { accessorKey: 'date', header: L('Taariikh', 'Date'), cell: ({ getValue }) => <span className="mono text-xs text-muted">{getValue()}</span>, size: 100 },
    { accessorKey: 'memo', header: L('Sharaxaad', 'Memo'), cell: ({ row }) => (
      <div className="min-w-0"><div className="truncate font-medium">{row.original.memo}</div><div className="truncate text-[11px] text-muted">{row.original.lines.map((l) => `${l.account} ${l.debit ? 'Dr' : 'Cr'}`).join(' · ')} · <span className="mono">{row.original.ref}</span></div></div>
    ) },
    { accessorKey: 'source', header: L('Isha', 'Source'), cell: ({ row }) => <SourceBadge s={row.original.source} />, size: 100 },
    { id: 'amt', accessorFn: (j) => journalTotal(j), header: L('Qaddar', 'Amount'), cell: ({ getValue }) => <span className="mono font-semibold">{fmtUSD(getValue(), 2)}</span>, size: 120 },
    { accessorKey: 'by', header: L('Qofka', 'By'), cell: ({ row }) => <span className="flex items-center gap-1 text-xs">{row.original.by === 'System' ? <Cpu className="size-3 text-info" /> : null}{row.original.by}{row.original.attachments ? <Paperclip className="size-3 text-muted" /> : null}</span>, size: 140 },
    { accessorKey: 'status', header: L('Xaal', 'Status'), cell: ({ row }) => <StatusBadge status={row.original.status} />, size: 140 },
  ], [L])
  const bySource = (Object.keys(SOURCE_META) as JSource[]).map((s) => ({ s, n: month.filter((j) => j.source === s).length }))
  const maxS = Math.max(...bySource.map((x) => x.n), 1)
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard index={0} label={L('Journal-yada Dis', 'December entries')} value={month.length} icon={<FileStack />} foot={<span>{fmtUSD(month.reduce((a, j) => a + journalTotal(j), 0))} {L('wadar debit', 'total debits')}</span>} />
        <KpiCard index={1} label={L('La dhajiyay', 'Posted')} value={journals.filter((j) => j.status === 'posted').length} icon={<CheckCircle2 />} tone="c-success" />
        <KpiCard index={2} label={L('Qabyo / ansixin', 'Draft / pending')} value={journals.filter((j) => j.status === 'draft' || j.status === 'pending_approval').length} icon={<Clock />} tone="c-warning" foot={<button className="font-semibold text-accent cursor-pointer" onClick={() => setStatus('open')}>{L('Eeg →', 'Review →')}</button>} />
        <KpiCard index={3} label={L('Si toos ah (auto)', 'Automated')} value={Math.round((month.filter((j) => j.by === 'System').length / Math.max(1, month.length)) * 100)} format={(n) => `${Math.round(n)}%`} icon={<Cpu />} tone="c-info" foot={<span>POS · {L('iib', 'sales')} · COGS · {L('ururin', 'collections')}</span>} />
      </div>
      <div className="grid gap-5 xl:grid-cols-[1fr_300px]">
        <DataTable data={list} columns={cols} onRowClick={setSel} pageSize={12} exportName="accountant-journals" searchPlaceholder={L('Raadi ID, memo, tixraac…', 'Search ID, memo, reference…')}
          toolbar={<>
            <PillTabs id="js" size="sm" value={status} onChange={setStatus} items={[{ value: 'all', label: L('Dhammaan', 'All') }, { value: 'posted', label: L('La dhajiyay', 'Posted') }, { value: 'open', label: L('Furan', 'Open'), count: journals.filter((j) => j.status === 'draft' || j.status === 'pending_approval').length }, { value: 'reversed', label: L('La celiyay', 'Reversed') }]} />
            <ExportMenu size="sm" filename="journal-entries" table={() => ({ title: 'Journal Entries', subtitle: `${list.length} entries`, columns: ['ID', 'Date', 'Memo', 'Account', 'Debit', 'Credit', 'Status'], rows: list.flatMap((j) => j.lines.map((l, i) => [i ? '' : j.id, i ? '' : j.date, i ? '' : j.memo, `${l.account} ${name(l.account)}`, l.debit ? l.debit.toFixed(2) : '', l.credit ? l.credit.toFixed(2) : '', i ? '' : j.status])) })} />
          </>} />
        <div className="space-y-5">
          <Card>
            <CardHeader title={L('Isha journal-yada', 'Entries by source')} subtitle="Dec 2026" icon={<Cpu />} />
            <div className="space-y-2">
              {bySource.map(({ s, n }) => (
                <button key={s} onClick={() => setSrc(src === s ? 'all' : s)} className={cn('w-full rounded-xl px-2 py-1.5 text-left transition cursor-pointer', src === s ? 'bg-accent/10 ring-1 ring-accent/40' : 'hover:bg-surface-3')}>
                  <div className="flex items-center justify-between text-xs"><span className="flex items-center gap-2 font-medium"><span className="size-2 rounded-full" style={{ background: SOURCE_META[s].color }} />{lang === 'so' ? SOURCE_META[s].so : SOURCE_META[s].en}</span><span className="mono text-muted">{n}</span></div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface-3"><motion.div initial={{ width: 0 }} animate={{ width: `${(n / maxS) * 100}%` }} className="h-full rounded-full" style={{ background: SOURCE_META[s].color }} /></div>
                </button>
              ))}
            </div>
          </Card>
          <Card>
            <CardHeader title={L('Xeerarka', 'Controls')} icon={<CheckCircle2 />} />
            <ul className="space-y-2 text-xs text-muted">
              <li className="flex gap-2"><CheckCircle2 className="size-4 shrink-0 text-success" />{L('Journal aan isku dheelitirnayn lama dhajin karo', 'Unbalanced entries can never be posted')}</li>
              <li className="flex gap-2"><CheckCircle2 className="size-4 shrink-0 text-success" />{L('Journal la dhajiyay lama tirtiro — waa la celiyaa (reverse)', 'Posted entries are never deleted — they are reversed')}</li>
              <li className="flex gap-2"><CheckCircle2 className="size-4 shrink-0 text-success" />{L('Bilaha la xiray (Jan–Nof) waa quful', 'Closed periods (Jan–Nov) are locked')}</li>
              <li className="flex gap-2"><CheckCircle2 className="size-4 shrink-0 text-success" />{L('Wax kasta waxaa lagu qoraa audit log', 'Every change is written to the audit log')}</li>
            </ul>
          </Card>
        </div>
      </div>
      <JournalSheet j={sel} onClose={() => setSel(null)} />
    </>
  )
}

function Ledger() {
  const L = useL()
  const lang = useUI((s) => s.lang)
  const [sp, setSp] = useSearchParams()
  const { accounts, journals } = useAcct()
  const leafs = accounts.filter((a) => !a.group)
  const code = sp.get('acc') ?? '1030'
  const setCode = (c: string) => setSp((p) => { p.set('acc', c); return p })
  const [q, setQ] = useState('')
  const acc = accounts.find((a) => a.code === code) ?? leafs[0]!
  const debitNormal = TYPE_META[acc.type].normal === 'debit'
  const rows = useMemo(() => {
    const posted = journals.filter((j) => j.status === 'posted' || j.status === 'reversed').filter((j) => j.lines.some((l) => l.account === acc.code)).sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id))
    const lines = posted.flatMap((j) => j.lines.filter((l) => l.account === acc.code).map((l) => ({ j, l })))
    const moves = lines.reduce((s, { l }) => s + (debitNormal ? l.debit - l.credit : l.credit - l.debit), 0)
    let run = acc.balance - moves
    const opening = run
    const out = lines.map(({ j, l }) => { run += debitNormal ? l.debit - l.credit : l.credit - l.debit; return { id: j.id, date: j.date, memo: j.memo, ref: j.ref, debit: l.debit, credit: l.credit, balance: run, status: j.status } })
    return { opening, out, dr: lines.reduce((s, x) => s + x.l.debit, 0), cr: lines.reduce((s, x) => s + x.l.credit, 0) }
  }, [journals, acc, debitNormal])
  const chart = rows.out.map((r, i) => ({ i, d: r.date.slice(5), balance: Math.round(r.balance) }))
  return (
    <div className="grid gap-5 xl:grid-cols-[300px_1fr]">
      <div className="slab !p-0 overflow-hidden">
        <div className="border-b border-line p-3"><Input icon={<Search />} value={q} onChange={(e) => setQ(e.target.value)} placeholder={L('Raadi xisaab…', 'Find account…')} /></div>
        <div className="max-h-[720px] overflow-y-auto p-2">
          {(['asset', 'liability', 'equity', 'revenue', 'expense'] as const).map((ty) => (
            <div key={ty} className="mb-2">
              <div className="flex items-center gap-2 px-2 py-1.5 text-[10px] font-bold uppercase tracking-[.16em] text-muted"><span className="size-2 rounded-full" style={{ background: TYPE_META[ty].color }} />{L(TYPE_META[ty].so, TYPE_META[ty].en)}</div>
              {leafs.filter((a) => a.type === ty && (!q || `${a.code} ${a.name} ${a.so}`.toLowerCase().includes(q.toLowerCase()))).map((a) => (
                <button key={a.code} onClick={() => setCode(a.code)} className={cn('flex w-full items-center gap-2 rounded-xl px-2 py-2 text-left text-sm transition cursor-pointer', a.code === acc.code ? 'bg-brand-gradient text-white shadow-[0_2px_0_#7f0005]' : 'hover:bg-surface-3')}>
                  <span className={cn('mono text-[11px] font-bold', a.code === acc.code ? 'text-white' : 'text-accent')}>{a.code}</span>
                  <span className="flex-1 truncate">{lang === 'so' ? a.so : a.name}</span>
                  <span className="mono text-[11px] opacity-80">{fmtUSD(a.balance)}</span>
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="space-y-5">
        <motion.div key={acc.code} initial={{ opacity: 0, rotateX: -12, y: 10 }} animate={{ opacity: 1, rotateX: 0, y: 0 }} style={{ transformPerspective: 1000 }} className="slab beam relative overflow-hidden p-6">
          <div className="pointer-events-none absolute inset-0 opacity-50" style={{ background: `radial-gradient(60% 120% at 100% 0%, ${TYPE_META[acc.type].color}55, transparent 60%)` }} />
          <div className="relative flex flex-wrap items-end justify-between gap-6">
            <div>
              <div className="flex items-center gap-2"><Badge tone="brand" className="mono">{acc.code}</Badge><Badge tone="neutral">{L(TYPE_META[acc.type].so, TYPE_META[acc.type].en)}</Badge><Badge tone="neutral">{L('dabeecad', 'normal')} {debitNormal ? 'Debit' : 'Credit'}</Badge></div>
              <h2 className="mt-2 font-display text-2xl font-bold">{lang === 'so' ? acc.so : acc.name}</h2>
            </div>
            <div className="grid grid-cols-2 gap-x-8 gap-y-2 sm:grid-cols-4">
              {[[L('Furitaan', 'Opening'), rows.opening], ['Σ Debit', rows.dr], ['Σ Credit', rows.cr], [L('Xiritaan', 'Closing'), acc.balance]].map(([l, v]) => (
                <div key={String(l)}><div className="text-[10px] font-bold uppercase tracking-wider text-muted">{l}</div><Money v={Number(v)} className="text-lg font-bold" /></div>
              ))}
            </div>
          </div>
        </motion.div>
        {chart.length > 1 && (
          <Card>
            <CardHeader title={L('Haraaga socda', 'Running balance')} subtitle={L('42-kii maalmood ee u dambeeyay', 'Last 42 days')} icon={<Library />} />
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={chart} margin={{ top: 6, right: 4, left: -8, bottom: 0 }}>
                <defs><linearGradient id="lg-bal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FC8321" stopOpacity={0.5} /><stop offset="1" stopColor="#FC8321" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
                <XAxis dataKey="d" tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)', fontSize: 10 }} minTickGap={24} />
                <YAxis tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)', fontSize: 10 }} tickFormatter={(v) => `${Math.round(v / 1000)}k`} domain={['auto', 'auto']} />
                <Tooltip content={<ChartTooltip money />} />
                <Area type="stepAfter" dataKey="balance" name={L('Haraag', 'Balance')} stroke="#FC8321" strokeWidth={2} fill="url(#lg-bal)" />
              </AreaChart>
            </ResponsiveContainer>
          </Card>
        )}
        <div className="slab overflow-hidden !p-0">
          <div className="flex items-center justify-between border-b border-line p-4">
            <h3 className="font-display font-semibold">General Ledger · <span className="mono text-accent">{acc.code}</span></h3>
            <ExportMenu size="sm" filename={`ledger-${acc.code}`} table={() => ({ title: `General Ledger — ${acc.code} ${acc.name}`, subtitle: 'Last 42 days · USD', columns: ['Date', 'Journal', 'Memo', 'Debit', 'Credit', 'Balance'], rows: [['', '', 'Opening balance', '', '', rows.opening.toFixed(2)], ...rows.out.map((r) => [r.date, r.id, r.memo, r.debit ? r.debit.toFixed(2) : '', r.credit ? r.credit.toFixed(2) : '', r.balance.toFixed(2)])], totals: ['', '', 'Totals / closing', rows.dr.toFixed(2), rows.cr.toFixed(2), acc.balance.toFixed(2)] })} />
          </div>
          <div className="max-h-[520px] overflow-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead className="sticky top-0 z-10 bg-surface-3/95 backdrop-blur"><tr className="text-[11px] font-bold uppercase tracking-[.12em] text-muted"><th className="px-4 py-3 text-left">{L('Taariikh', 'Date')}</th><th className="px-4 py-3 text-left">Journal</th><th className="px-4 py-3 text-left">{L('Sharaxaad', 'Memo')}</th><th className="px-4 py-3 text-right">Debit</th><th className="px-4 py-3 text-right">Credit</th><th className="px-4 py-3 text-right">{L('Haraag', 'Balance')}</th></tr></thead>
              <tbody>
                <tr className="border-b border-line bg-surface-3/40 italic text-muted"><td className="px-4 py-2" colSpan={5}>{L('Haraaga furitaanka', 'Opening balance')}</td><td className="px-4 text-right"><Money v={rows.opening} /></td></tr>
                {rows.out.map((r, i) => (
                  <tr key={i} className={cn('border-b border-line hover:bg-surface-3/60', r.status === 'reversed' && 'opacity-50 line-through')}>
                    <td className="mono px-4 py-2 text-xs text-muted">{r.date}</td><td className="mono px-4 text-xs font-bold text-accent">{r.id}</td><td className="max-w-[320px] truncate px-4">{r.memo}</td>
                    <td className="mono px-4 text-right">{r.debit ? fmtUSD(r.debit, 2) : ''}</td><td className="mono px-4 text-right text-success">{r.credit ? fmtUSD(r.credit, 2) : ''}</td><td className="px-4 text-right font-semibold"><Money v={r.balance} /></td>
                  </tr>
                ))}
                {!rows.out.length && <tr><td colSpan={6} className="py-10 text-center text-muted">{L('Dhaqdhaqaaq ma jiro muddadan', 'No postings in this period')}</td></tr>}
              </tbody>
              <tfoot><tr className="border-t-2 border-line-strong bg-surface-3/60 font-bold"><td className="px-4 py-3" colSpan={3}>{L('Wadarta / xiritaan', 'Totals / closing')}</td><td className="mono px-4 text-right">{fmtUSD(rows.dr, 2)}</td><td className="mono px-4 text-right">{fmtUSD(rows.cr, 2)}</td><td className="px-4 text-right"><Money v={acc.balance} /></td></tr></tfoot>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
