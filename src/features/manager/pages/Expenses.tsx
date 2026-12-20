import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { motion } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import type { ColumnDef } from '@tanstack/react-table'
import { HandCoins, Plus, Paperclip, Repeat, CheckCircle2, Clock, Upload, FileImage, PiggyBank } from 'lucide-react'
import { Card, CardHeader, KpiCard, PageHeader } from '@manager/components/three'
import { Donut3D } from '@manager/components/three/extra'
import { Badge, Button, Field, Input, Meter, Select, StatusBadge, Switch, Textarea } from '@manager/components/ui/primitives'
import { DataTable } from '@manager/components/ui/data-table'
import { SideSheet } from '@manager/components/ui/overlays'
import { useL, useT } from '@manager/i18n'
import { branchName, EXPENSE_CATS, expenses as seed, payMeta, shopBranches, type ExpCat, type Expense } from '@manager/data/mock'
import { fmtUSD } from '@manager/lib/utils'

const schema = z.object({ description: z.string().min(3), category: z.string(), branch: z.string(), amount: z.coerce.number().positive(), method: z.string(), recurring: z.boolean() })
type FormV = z.input<typeof schema>
const BUDGET: Record<ExpCat, number> = { rent: 9000, salaries: 3000, utilities: 1500, transport: 1500, marketing: 2000, telecom: 900, maintenance: 1200, misc: 1500 }

export default function ExpensesPage() {
  const L = useL()
  const t = useT()
  const [sp, setSp] = useSearchParams()
  const [data, setData] = useState(seed)
  const [cat, setCat] = useState<'all' | ExpCat>('all')
  const [creating, setCreating] = useState(false)
  const [file, setFile] = useState<string | null>(null)
  useEffect(() => { if (sp.get('new') === '1') { setCreating(true); sp.delete('new'); setSp(sp, { replace: true }) } }, [sp, setSp])

  const list = data.filter((e) => cat === 'all' || e.category === cat)
  const byCat = EXPENSE_CATS.map((c) => ({ ...c, v: data.filter((e) => e.category === c.id && e.status !== 'rejected').reduce((a, e) => a + e.amount, 0) }))
  const total = byCat.reduce((a, c) => a + c.v, 0)

  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<FormV>({ resolver: zodResolver(schema), defaultValues: { description: '', category: 'utilities', branch: 'hq', amount: 0, method: 'cash', recurring: false } })
  const onSave = handleSubmit((v) => {
    const e: Expense = { id: `EXP-${313 + data.length - 36}`, date: '2026-12-18', category: v.category as ExpCat, description: v.description, branch: v.branch, amount: Number(v.amount), method: v.method as Expense['method'], by: 'Hodan Abdi Farah', receipt: !!file, status: 'approved', recurring: !!v.recurring }
    setData((d) => [e, ...d]); setCreating(false); reset(); setFile(null)
    toast.success(L(`Kharash ${fmtUSD(e.amount)} waa la diiwaangeliyay`, `Expense ${fmtUSD(e.amount)} recorded`), { description: file ? L('Rasiidka waxaa lagu kaydiyay Storage', 'Receipt saved to Storage') : undefined })
  })

  const cols = useMemo<ColumnDef<Expense, any>[]>(() => [
    { header: 'ID', accessorKey: 'id', cell: ({ row }) => <div><div className="mono text-xs font-bold">{row.original.id}</div><div className="mono text-[10px] text-muted">{row.original.date}</div></div> },
    { header: L('Qayb', 'Category'), accessorKey: 'category', cell: ({ getValue }) => { const c = EXPENSE_CATS.find((x) => x.id === getValue())!; return <span className="flex items-center gap-2 text-xs font-semibold"><span className="grid size-7 place-items-center rounded-lg" style={{ background: `${c.color}22` }}>{c.icon}</span>{L(c.so, c.label)}</span> } },
    { header: L('Sharaxaad', 'Description'), accessorKey: 'description', cell: ({ row }) => <div className="flex items-center gap-1.5">{row.original.description}{row.original.recurring && <Repeat className="size-3 text-info" />}</div> },
    { header: L('Laan', 'Branch'), accessorKey: 'branch', cell: ({ getValue }) => <span className="text-xs">{branchName(getValue())}</span> },
    { header: L('Hab', 'Method'), accessorKey: 'method', cell: ({ getValue }) => <span className="text-xs">{payMeta[getValue() as Expense['method']].label}</span> },
    { header: L('Rasiid', 'Receipt'), accessorKey: 'receipt', cell: ({ getValue }) => getValue() ? <Badge tone="success"><Paperclip className="size-3" />{L('Haa', 'Yes')}</Badge> : <Badge tone="warning">{L('Maqan', 'Missing')}</Badge> },
    { header: t('c.amount'), accessorKey: 'amount', cell: ({ getValue }) => <span className="mono font-bold">{fmtUSD(getValue())}</span> },
    { header: t('c.status'), accessorKey: 'status', cell: ({ getValue }) => <StatusBadge status={getValue()} /> },
  ], [L, t])

  return (
    <div className="space-y-6">
      <PageHeader crumbs={['Manager', t('g.finance'), t('nav.expenses')]} title={t('nav.expenses')} icon={<HandCoins />}
        subtitle={L('Kharashaadka shirkadda, miisaaniyadda qayb kasta & rasiidhada (Storage).', 'Company expenses, budgets per category and receipts (Storage).')}
        actions={<Button variant="primary" onClick={() => setCreating(true)}><Plus />{L('Kharash cusub', 'New expense')}</Button>} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard index={0} label={L('Kharashka bishan', 'This month')} value={total} format={(n) => fmtUSD(n)} icon={<HandCoins />} delta={-3.1} />
        <KpiCard index={1} label={L('Miisaaniyadda haray', 'Budget left')} value={Object.values(BUDGET).reduce((a, b) => a + b, 0) - total} format={(n) => fmtUSD(n)} tone="c-success" icon={<PiggyBank />} />
        <KpiCard index={2} label={L('Sugaya ansixin', 'Pending approval')} value={data.filter((e) => e.status === 'pending').length} tone="c-warning" icon={<Clock />} />
        <KpiCard index={3} label={L('Rasiid la\'aan', 'Missing receipts')} value={data.filter((e) => !e.receipt).length} tone="c-danger" icon={<Paperclip />} />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_1.4fr]">
        <Card>
          <CardHeader icon={<HandCoins />} title={L('Kharashka qaybaha', 'Spend by category')} />
          <div className="flex justify-center"><Donut3D size={300} data={byCat.map((c) => ({ label: L(c.so, c.label), value: c.v, color: c.color }))} center={fmtUSD(total)} sub={L('wadar', 'total')} /></div>
        </Card>
        <Card>
          <CardHeader icon={<PiggyBank />} title={L('Miisaaniyadda vs dhabta', 'Budget vs actual')} subtitle="December 2026" />
          <div className="grid gap-3 sm:grid-cols-2">
            {byCat.map((c, i) => { const pct = (c.v / BUDGET[c.id]) * 100; return (
              <motion.button key={c.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }} onClick={() => setCat(cat === c.id ? 'all' : c.id)} className={`slab-flat p-3 text-left transition hover:-translate-y-0.5 cursor-pointer ${cat === c.id ? 'ring-glow' : ''}`}>
                <div className="flex items-center gap-2 text-sm"><span>{c.icon}</span><span className="flex-1 font-semibold">{L(c.so, c.label)}</span><span className="mono text-xs">{fmtUSD(c.v)} / {fmtUSD(BUDGET[c.id])}</span></div>
                <Meter className="mt-2" value={c.v} max={BUDGET[c.id]} tone={pct > 100 ? 'danger' : pct > 80 ? 'warning' : 'success'} />
              </motion.button>
            ) })}
          </div>
        </Card>
      </div>

      <DataTable data={list} columns={cols} exportName="expenses" selectable
        toolbar={cat !== 'all' && <Badge tone="brand">{EXPENSE_CATS.find((c) => c.id === cat)?.label} <button className="ml-1 cursor-pointer" onClick={() => setCat('all')}>✕</button></Badge>}
        bulkActions={(rows, clear) => <Button size="sm" variant="success" onClick={() => { setData((d) => d.map((e) => (rows.includes(e) ? { ...e, status: 'approved' } : e))); clear(); toast.success(L('La ansixiyay', 'Approved')) }}><CheckCircle2 />{L('Ansixi', 'Approve')}</Button>} />

      <SideSheet open={creating} onOpenChange={setCreating} title={L('Kharash cusub', 'New expense')} subtitle={L('Rasiidka sawir ka qaad ama soo geli', 'Snap or upload the receipt')}
        footer={<><Button onClick={() => setCreating(false)}>{t('c.cancel')}</Button><Button variant="primary" onClick={onSave}>{t('c.save')}</Button></>}>
        <form onSubmit={onSave} className="space-y-4">
          <Field label={L('Sharaxaad', 'Description')} error={errors.description?.message}><Input {...register('description')} placeholder={L('Tusaale: Biilka korontada', 'e.g. Electricity bill')} /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label={L('Qayb', 'Category')}><Select {...register('category')}>{EXPENSE_CATS.map((c) => <option key={c.id} value={c.id}>{c.icon} {L(c.so, c.label)}</option>)}</Select></Field>
            <Field label={L('Laan', 'Branch')}><Select {...register('branch')}>{shopBranches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</Select></Field>
            <Field label={L('Qaddarka $', 'Amount $')} error={errors.amount?.message}><Input type="number" step="0.01" {...register('amount')} /></Field>
            <Field label={L('Hab', 'Method')}><Select {...register('method')}><option value="cash">Cash</option><option value="evc">EVC Plus</option><option value="zaad">Zaad</option><option value="bank">Bank</option></Select></Field>
          </div>
          <label className="flex items-center justify-between rounded-xl bg-surface-3 p-3 text-sm"><span className="flex items-center gap-2"><Repeat className="size-4 text-info" />{L('Kharash soo noqnoqda (bil kasta)', 'Recurring monthly')}</span><Switch checked={!!watch('recurring')} onCheckedChange={(v) => setValue('recurring', v)} /></label>
          <label className="grid cursor-pointer place-items-center rounded-2xl border-2 border-dashed border-line-strong bg-surface-3 p-8 text-center text-sm text-muted hover:border-accent/50">
            <input type="file" accept="image/*,application/pdf" className="hidden" onChange={(e) => setFile(e.target.files?.[0]?.name ?? null)} />
            {file ? <><FileImage className="mb-2 size-7 text-success" /><span className="font-semibold text-fg">{file}</span></> : <><Upload className="mb-2 size-7 text-accent" />{L('Guji si aad u soo geliso rasiidka', 'Click to upload receipt')}<span className="text-[11px]">JPG · PNG · PDF</span></>}
          </label>
          <Field label={L('Xusuus', 'Notes')}><Textarea /></Field>
        </form>
      </SideSheet>
    </div>
  )
}
