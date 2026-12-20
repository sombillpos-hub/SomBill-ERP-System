import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { motion } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import type { ColumnDef } from '@tanstack/react-table'
import { Receipt, Plus, Check, X, ShieldCheck, FileWarning, Clock, Wallet, Camera, Repeat, ScanLine, PiggyBank } from 'lucide-react'
import { Card, CardHeader, KpiCard, PageHeader, Tilt3D } from '@accountant/components/three'
import { Donut3D } from '@accountant/components/three/extra'
import { Badge, Button, Field, Input, Meter, PillTabs, Select, StatusBadge, Switch, Textarea } from '@accountant/components/ui/primitives'
import { Dialog, SideSheet } from '@accountant/components/ui/overlays'
import { DataTable } from '@accountant/components/ui/data-table'
import { ExportMenu } from '@accountant/components/acct/bits'
import { useAcct } from '@accountant/store/acct'
import { useUI } from '@accountant/store/ui'
import { EXPENSE_CATS, BUDGETS, ME, TODAY, type AExpense } from '@accountant/data/acct'
import { branches, branchName, payMeta, type ExpCat } from '@accountant/data/mock'
import { useT, useL } from '@accountant/i18n'
import { cn, fmtUSD, fmtCompact } from '@accountant/lib/utils'

const catOf = (id: ExpCat) => EXPENSE_CATS.find((c) => c.id === id)!

export default function ExpensesPage() {
  const t = useT()
  const L = useL()
  const lang = useUI((s) => s.lang)
  const [sp, setSp] = useSearchParams()
  const { expenses, setExpenseStatus, verifyReceipt, addExpense } = useAcct()
  const [f, setF] = useState<'all' | 'pending' | 'receipts' | 'approved' | 'rejected'>((sp.get('f') as 'pending') ?? 'all')
  const [cat, setCat] = useState<'all' | ExpCat>('all')
  const [sel, setSel] = useState<AExpense | null>(null)
  const [newOpen, setNewOpen] = useState(false)
  useEffect(() => { if (sp.get('new')) { setNewOpen(true); setSp((p) => { p.delete('new'); return p }, { replace: true }) } }, [sp, setSp])
  const live = sel ? expenses.find((e) => e.id === sel.id) ?? sel : null
  const list = expenses.filter((e) => (f === 'all' || (f === 'receipts' ? e.receipt !== 'verified' && e.status !== 'rejected' : e.status === f)) && (cat === 'all' || e.category === cat))
  const mtd = expenses.filter((e) => e.date.startsWith('2026-12') && e.status !== 'rejected')
  const total = mtd.reduce((a, e) => a + e.amount, 0)
  const pending = expenses.filter((e) => e.status === 'pending')
  const unver = expenses.filter((e) => e.receipt !== 'verified' && e.status !== 'rejected')
  const budgetMonth = BUDGETS.filter((b) => b.cat !== 'salaries').reduce((a, b) => a + b.monthly, 0)
  const byCat = EXPENSE_CATS.map((c) => ({ label: lang === 'so' ? c.so : c.label, value: mtd.filter((e) => e.category === c.id).reduce((a, e) => a + e.amount, 0), color: c.color })).filter((x) => x.value > 0)

  const approve = (e: AExpense) => {
    if (e.amount > ME.expenseApproveUpTo) { toast.warning(L('Waxay u baahan tahay ansixinta maamulaha', 'Needs owner approval'), { description: `> ${fmtUSD(ME.expenseApproveUpTo)}` }); return }
    setExpenseStatus(e.id, 'approved'); toast.success(`${e.id} ${L('waa la ansixiyay & journal ayaa la dhajiyay', 'approved & journal posted')}`, { description: `Dr ${e.account} / Cr ${e.method.toUpperCase()} · ${fmtUSD(e.amount)}` })
  }
  const cols = useMemo<ColumnDef<AExpense, any>[]>(() => [
    { accessorKey: 'id', header: 'ID', cell: ({ getValue }) => <span className="mono text-xs font-bold text-accent">{getValue()}</span>, size: 84 },
    { accessorKey: 'date', header: L('Taariikh', 'Date'), cell: ({ getValue }) => <span className="mono text-xs text-muted">{getValue()}</span>, size: 96 },
    { accessorKey: 'description', header: L('Kharash', 'Expense'), cell: ({ row }) => { const c = catOf(row.original.category); return <div className="flex items-center gap-3"><span className="grid size-9 place-items-center rounded-xl text-base" style={{ background: `${c.color}22` }}>{c.icon}</span><div className="min-w-0"><div className="truncate font-medium">{row.original.description}</div><div className="truncate text-[11px] text-muted">{row.original.vendor} · {branchName(row.original.branch)}</div></div></div> } },
    { accessorKey: 'category', header: L('Qayb', 'Category'), cell: ({ row }) => <span className="text-xs">{lang === 'so' ? catOf(row.original.category).so : catOf(row.original.category).label}{row.original.recurring && <Repeat className="ml-1 inline size-3 text-info" />}</span>, size: 130 },
    { accessorKey: 'amount', header: L('Qaddar', 'Amount'), cell: ({ row }) => <div><div className="mono font-semibold">{fmtUSD(row.original.amount, 2)}</div><div className="text-[10px] text-muted">{payMeta[row.original.method].label}</div></div>, size: 110 },
    { accessorKey: 'receipt', header: L('Rasiidh', 'Receipt'), cell: ({ getValue }) => <StatusBadge status={getValue()} />, size: 120 },
    { accessorKey: 'status', header: L('Xaal', 'Status'), cell: ({ getValue }) => <StatusBadge status={getValue()} />, size: 120 },
    { id: 'act', header: '', enableSorting: false, size: 110, cell: ({ row }) => row.original.status === 'pending' ? (
      <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
        <Button size="icon-sm" variant="success" onClick={() => approve(row.original)}><Check /></Button>
        <Button size="icon-sm" variant="danger" onClick={() => { setExpenseStatus(row.original.id, 'rejected'); toast(L('Waa la diiday', 'Rejected'), { description: row.original.id }) }}><X /></Button>
      </div>
    ) : row.original.receipt === 'unverified' ? <Button size="sm" onClick={(e) => { e.stopPropagation(); verifyReceipt(row.original.id); toast.success(L('Rasiidhka waa la hubiyay', 'Receipt verified')) }}><ShieldCheck />{L('Hubi', 'Verify')}</Button> : null },
  ], [L, lang]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="space-y-5">
      <PageHeader crumbs={[L('Xisaabiye', 'Accountant'), t('g.cash'), t('nav.expenses')]} title={t('nav.expenses')} icon={<Receipt />}
        subtitle={L('Maamul kharashaadka shirkadda, ansixi, oo hubi rasiidhada (Supabase Storage). Ansixin kasta waxay si toos ah u dhajisaa journal.', 'Manage company expenses, approve them and verify receipts (Supabase Storage). Every approval auto-posts a journal.')}
        actions={<><ExportMenu filename="expenses" table={() => ({ title: 'Expenses', subtitle: `${list.length} records`, columns: ['ID', 'Date', 'Description', 'Vendor', 'Category', 'Branch', 'Amount', 'Receipt', 'Status'], rows: list.map((e) => [e.id, e.date, e.description, e.vendor, catOf(e.category).label, branchName(e.branch), e.amount.toFixed(2), e.receipt, e.status]), totals: ['', '', '', '', '', 'Total', list.reduce((a, e) => a + e.amount, 0).toFixed(2), '', ''] })} /><Button variant="primary" onClick={() => setNewOpen(true)}><Plus />{L('Kharash cusub', 'New expense')}</Button></>} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard index={0} label={L('Kharashka Dis (MTD)', 'December spend (MTD)')} value={total} format={(n) => fmtUSD(n)} icon={<Wallet />} foot={<Meter value={total} max={budgetMonth} tone={total > budgetMonth * 0.8 ? 'warning' : 'brand'} />} />
        <KpiCard index={1} label={L('Ansixin sugaya', 'Awaiting approval')} value={pending.reduce((a, e) => a + e.amount, 0)} format={(n) => fmtUSD(n)} icon={<Clock />} tone="c-warning" foot={<span>{pending.length} {L('codsi', 'requests')}</span>} />
        <KpiCard index={2} label={L('Rasiidh aan la hubin', 'Receipts to verify')} value={unver.length} icon={<FileWarning />} tone="c-danger" foot={<span>{expenses.filter((e) => e.receipt === 'missing').length} {L('maqan', 'missing')}</span>} />
        <KpiCard index={3} label={L('Miisaaniyadda la isticmaalay', 'Budget used (opex)')} value={Math.round((total / budgetMonth) * 100)} format={(n) => `${Math.round(n)}%`} icon={<PiggyBank />} tone="c-info" foot={<span>{fmtUSD(budgetMonth)} / {L('bil', 'month')}</span>} />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
        <DataTable data={list} columns={cols} onRowClick={setSel} pageSize={10} exportName="accountant-expenses" searchPlaceholder={L('Raadi kharash, iibiye…', 'Search expense, vendor…')}
          toolbar={<PillTabs id="ef" size="sm" value={f} onChange={setF} items={[{ value: 'all', label: L('Dhammaan', 'All') }, { value: 'pending', label: L('Sugaya', 'Pending'), count: pending.length }, { value: 'receipts', label: L('Rasiidh', 'Receipts'), count: unver.length }, { value: 'approved', label: L('La ansixiyay', 'Approved') }, { value: 'rejected', label: L('La diiday', 'Rejected') }]} />} />
        <div className="space-y-5">
          <Card>
            <CardHeader title={L('Qaybaha (Dis)', 'By category (Dec)')} subtitle={fmtUSD(total)} icon={<Receipt />} />
            <div className="flex justify-center"><Donut3D data={byCat} size={220} center={<span className="mono">{fmtCompact(total)}</span>} sub="MTD" /></div>
            <div className="mt-4 flex flex-wrap gap-1.5">
              <button onClick={() => setCat('all')} className={cn('rounded-full border px-2.5 py-1 text-[11px] font-semibold cursor-pointer', cat === 'all' ? 'border-accent bg-accent/15 text-accent' : 'border-line text-muted')}>{L('Dhammaan', 'All')}</button>
              {EXPENSE_CATS.map((c) => <button key={c.id} onClick={() => setCat(cat === c.id ? 'all' : c.id)} className={cn('flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold cursor-pointer', cat === c.id ? 'border-accent bg-accent/15 text-accent' : 'border-line text-muted hover:text-fg')}><span className="size-2 rounded-full" style={{ background: c.color }} />{lang === 'so' ? c.so : c.label}</button>)}
            </div>
          </Card>
          <Card>
            <CardHeader title={L('Xadka ansixintayda', 'My approval limit')} icon={<ShieldCheck />} />
            <div className="mono text-3xl font-bold">{fmtUSD(ME.expenseApproveUpTo)}</div>
            <p className="mt-1 text-xs text-muted">{L('Wixii ka badan waxaa u gudbiya maamulaha (Approvals Center).', 'Anything above routes to the owner (Approvals Center).')}</p>
          </Card>
        </div>
      </div>

      <SideSheet open={!!live} onOpenChange={(v) => !v && setSel(null)} width={560} title={live ? <span className="mono">{live.id}</span> : ''} subtitle={live?.description}
        footer={live && <>
          {live.receipt !== 'verified' && live.receipt !== 'missing' && <Button onClick={() => { verifyReceipt(live.id); toast.success(L('Rasiidhka waa la hubiyay', 'Receipt verified')) }}><ShieldCheck />{L('Hubi rasiidhka', 'Verify receipt')}</Button>}
          {live.status === 'pending' && <><Button variant="danger" onClick={() => setExpenseStatus(live.id, 'rejected')}><X />{L('Diid', 'Reject')}</Button><Button variant="primary" onClick={() => approve(live)}><Check />{L('Ansixi & dhaji', 'Approve & post')}</Button></>}
        </>}>
        {live && (
          <div className="space-y-5">
            <div className="flex flex-wrap gap-2"><StatusBadge status={live.status} /><StatusBadge status={live.receipt} />{live.posted && <Badge tone="success">GL · {live.account}</Badge>}{live.recurring && <Badge tone="info"><Repeat className="size-3" />{L('Joogto', 'Recurring')}</Badge>}</div>
            <Tilt3D max={12}>
              <div className="relative mx-auto w-72 rotate-[-2deg] bg-[#FFFDF8] p-5 font-mono text-[11px] text-[#2a1a14] shadow-[0_30px_60px_-20px_rgba(0,0,0,.7)]" style={{ clipPath: 'polygon(0 0,100% 0,100% 96%,95% 100%,90% 96%,85% 100%,80% 96%,75% 100%,70% 96%,65% 100%,60% 96%,55% 100%,50% 96%,45% 100%,40% 96%,35% 100%,30% 96%,25% 100%,20% 96%,15% 100%,10% 96%,5% 100%,0 96%)' }}>
                {live.receipt === 'missing' ? (
                  <div className="grid h-56 place-items-center text-center text-[#B5163A]"><div><FileWarning className="mx-auto size-10" /><div className="mt-2 font-bold">{L('RASIIDH MA JIRO', 'NO RECEIPT ON FILE')}</div><div className="mt-1 text-[10px] opacity-70">{L('Codso sawir ka qofka', 'Request a photo from submitter')}</div></div></div>
                ) : (
                  <>
                    <div className="text-center text-sm font-bold uppercase">{live.vendor}</div>
                    <div className="text-center opacity-60">Mogadishu · Tel +252 61 …</div>
                    <div className="my-2 border-t border-dashed border-[#2a1a14]/40" />
                    <div className="flex justify-between"><span>{live.date}</span><span>#{live.id.slice(4)}88</span></div>
                    <div className="mt-2 flex justify-between"><span className="max-w-[150px] truncate">{live.description}</span><span>{live.amount.toFixed(2)}</span></div>
                    <div className="flex justify-between opacity-60"><span>VAT 0%</span><span>0.00</span></div>
                    <div className="my-2 border-t border-dashed border-[#2a1a14]/40" />
                    <div className="flex justify-between text-sm font-bold"><span>TOTAL USD</span><span>{live.amount.toFixed(2)}</span></div>
                    <div className="mt-1 flex justify-between"><span>{payMeta[live.method].label}</span><span>PAID</span></div>
                    <div className="mt-3 text-center opacity-60">*** {L('Mahadsanid', 'Thank you')} ***</div>
                    {live.receipt === 'verified' && <div className="absolute right-4 top-16 rotate-[-14deg] rounded-md border-2 border-[#0F9D6B] px-2 py-0.5 text-xs font-black text-[#0F9D6B]">VERIFIED</div>}
                  </>
                )}
              </div>
            </Tilt3D>
            <div className="grid grid-cols-2 gap-3 text-sm">
              {[[L('Qaddar', 'Amount'), fmtUSD(live.amount, 2)], [L('Hab', 'Method'), payMeta[live.method].label], [L('Laan', 'Branch'), branchName(live.branch)], [L('Qayb', 'Category'), lang === 'so' ? catOf(live.category).so : catOf(live.category).label], [L('Xisaab GL', 'GL account'), live.account], [L('Waxaa gudbiyay', 'Submitted by'), live.by]].map(([k, v]) => (
                <div key={k} className="rounded-xl bg-surface-3 p-3"><div className="text-[10px] font-bold uppercase tracking-wider text-muted">{k}</div><div className="font-semibold">{v}</div></div>
              ))}
            </div>
            {live.receipt !== 'missing' && <div className="flex items-center gap-2 rounded-xl border border-info/30 bg-info/10 p-3 text-xs text-info"><ScanLine className="size-4" />{L('OCR: qaddarka iyo taariikhda rasiidhka waa la mid diiwaanka ✓', 'OCR: receipt amount and date match the record ✓')}</div>}
          </div>
        )}
      </SideSheet>
      <NewExpense open={newOpen} onOpenChange={setNewOpen} onSave={(e) => { addExpense(e); toast.success(L('Kharashka waa la diiwaangeliyay', 'Expense recorded'), { description: `${e.vendor} · ${fmtUSD(e.amount)}` }) }} />
    </div>
  )
}

function NewExpense({ open, onOpenChange, onSave }: { open: boolean; onOpenChange: (v: boolean) => void; onSave: (e: Omit<AExpense, 'id' | 'posted'>) => void }) {
  const L = useL()
  const lang = useUI((s) => s.lang)
  const schema = z.object({ date: z.string().min(8), category: z.string(), vendor: z.string().min(2, L('Geli iibiyaha', 'Enter vendor')), description: z.string().min(3, L('Sharax', 'Describe it')), branch: z.string(), amount: z.number({ message: L('Geli qaddar', 'Enter amount') }).positive(L('Ka weyn 0', 'Must be > 0')), method: z.enum(['cash', 'evc', 'zaad', 'edahab', 'bank']), recurring: z.boolean(), receipt: z.boolean() })
  type F = z.infer<typeof schema>
  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<F>({ resolver: zodResolver(schema), defaultValues: { date: TODAY, category: 'utilities', vendor: '', description: '', branch: 'hq', method: 'evc', recurring: false, receipt: true } })
  const receipt = watch('receipt')
  return (
    <Dialog open={open} onOpenChange={(v) => { onOpenChange(v); if (!v) reset() }} icon={<Receipt className="size-5" />} title={L('Diiwaangeli kharash', 'Record expense')} description={L('Wuxuu galayaa liiska ansixinta; marka la ansixiyo journal ayaa la dhajinayaa.', 'Goes to the approval queue; a journal posts on approval.')} className="max-w-2xl"
      footer={<><Button onClick={() => onOpenChange(false)}>{L('Jooji', 'Cancel')}</Button><Button variant="primary" onClick={handleSubmit((v) => { onSave({ date: v.date, category: v.category as ExpCat, vendor: v.vendor, description: v.description, branch: v.branch, amount: v.amount, method: v.method, by: ME.name, receipt: v.receipt ? 'unverified' : 'missing', status: 'pending', recurring: v.recurring, account: '' }); onOpenChange(false); reset() })}><Plus />{L('Kaydi', 'Save')}</Button></>}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={L('Taariikh', 'Date')}><Input type="date" {...register('date')} className="mono" /></Field>
        <Field label={L('Qayb', 'Category')}><Select {...register('category')}>{EXPENSE_CATS.map((c) => <option key={c.id} value={c.id}>{c.icon} {lang === 'so' ? c.so : c.label}</option>)}</Select></Field>
        <Field label={L('Iibiye / shirkad', 'Vendor')} error={errors.vendor?.message}><Input {...register('vendor')} placeholder="Banadir Electric (BECO)" /></Field>
        <Field label={L('Laan', 'Branch')}><Select {...register('branch')}>{branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</Select></Field>
        <Field label={L('Qaddar (USD)', 'Amount (USD)')} error={errors.amount?.message}><Input type="number" step="0.01" {...register('amount', { valueAsNumber: true })} className="mono" /></Field>
        <Field label={L('Hab lacag-bixin', 'Paid via')}><Select {...register('method')}>{(['cash', 'evc', 'zaad', 'edahab', 'bank'] as const).map((m) => <option key={m} value={m}>{payMeta[m].label}</option>)}</Select></Field>
        <div className="sm:col-span-2"><Field label={L('Sharaxaad', 'Description')} error={errors.description?.message}><Textarea {...register('description')} className="min-h-16" /></Field></div>
        <motion.button type="button" whileTap={{ scale: 0.98 }} onClick={() => setValue('receipt', !receipt)} className={cn('flex items-center gap-3 rounded-2xl border-2 border-dashed p-4 text-left cursor-pointer', receipt ? 'border-success/50 bg-success/5' : 'border-line')}>
          <div className={cn('cube size-10 [&_svg]:size-4', receipt ? 'c-success' : '')}><Camera /></div>
          <div><div className="text-sm font-semibold">{receipt ? L('Rasiidh waa la lifaaqay', 'Receipt attached') : L('Lifaaq rasiidh', 'Attach receipt')}</div><div className="text-[11px] text-muted">JPG/PDF · Supabase Storage</div></div>
        </motion.button>
        <label className="flex items-center justify-between rounded-2xl border border-line p-4"><span className="flex items-center gap-2 text-sm font-semibold"><Repeat className="size-4 text-info" />{L('Kharash joogto ah (bil walba)', 'Recurring monthly')}</span><Switch checked={watch('recurring')} onCheckedChange={(v) => setValue('recurring', v)} /></label>
      </div>
    </Dialog>
  )
}
