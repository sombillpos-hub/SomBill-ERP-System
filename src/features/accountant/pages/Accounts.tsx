import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { BookOpen, Plus, ChevronRight, Lock, Search, FolderTree, Coins, BookText, Power } from 'lucide-react'
import { Card, CardHeader, PageHeader, Tilt3D, AnimatedNumber } from '@accountant/components/three'
import { Donut3D } from '@accountant/components/three/extra'
import { Badge, Button, Field, Input, PillTabs, Select, Switch } from '@accountant/components/ui/primitives'
import { Dialog, SideSheet } from '@accountant/components/ui/overlays'
import { ExportMenu, Money } from '@accountant/components/acct/bits'
import { useAcct } from '@accountant/store/acct'
import { useUI } from '@accountant/store/ui'
import { rollup, TYPE_META, type Acc, type AccType } from '@accountant/data/acct'
import { useT, useL } from '@accountant/i18n'
import { cn, fmtUSD, fmtCompact } from '@accountant/lib/utils'

const TYPES: AccType[] = ['asset', 'liability', 'equity', 'revenue', 'expense']

export default function AccountsPage() {
  const t = useT()
  const L = useL()
  const nav = useNavigate()
  const lang = useUI((s) => s.lang)
  const { accounts, journals, toggleAccount, addAccount } = useAcct()
  const tree = useMemo(() => rollup(accounts), [accounts])
  const [type, setType] = useState<'all' | AccType>('all')
  const [q, setQ] = useState('')
  const [open, setOpen] = useState<Record<string, boolean>>({ '1000': true, '1001': true, '2000': true, '3000': true, '4000': true, '6000': true, '5000': true, '1100': false, '1200': true, '1500': false })
  const [sel, setSel] = useState<Acc | null>(null)
  const [newOpen, setNewOpen] = useState(false)
  const nm = (a: Acc) => (lang === 'so' ? a.so : a.name)
  const totals = TYPES.map((ty) => ({ ty, v: tree.filter((a) => a.type === ty && !a.parent).reduce((s, a) => s + a.balance, 0), n: accounts.filter((a) => a.type === ty && !a.group).length }))
  const activity = (code: string) => journals.filter((j) => j.status === 'posted' && j.lines.some((l) => l.account === code)).length

  const match = (a: Acc) => !q || `${a.code} ${a.name} ${a.so}`.toLowerCase().includes(q.toLowerCase())
  const visibleRoots = tree.filter((a) => !a.parent && (type === 'all' || a.type === type))
  const children = (code: string) => tree.filter((a) => a.parent === code)
  const subtreeMatch = (a: Acc): boolean => match(a) || children(a.code).some(subtreeMatch)

  const Row = ({ a, depth }: { a: Acc; depth: number }) => {
    if (!subtreeMatch(a)) return null
    const kids = children(a.code)
    const isOpen = q ? true : open[a.code]
    const meta = TYPE_META[a.type]
    return (
      <>
        <motion.div layout initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
          onClick={() => (a.group ? setOpen((o) => ({ ...o, [a.code]: !o[a.code] })) : setSel(a))}
          className={cn('group grid cursor-pointer grid-cols-[1fr_110px_140px_70px] items-center gap-3 border-b border-line px-4 py-2.5 transition hover:bg-surface-3/70', a.group && depth === 0 && 'bg-surface-3/40', !a.active && 'opacity-45')}>
          <div className="flex min-w-0 items-center gap-2" style={{ paddingLeft: depth * 22 }}>
            {a.group ? <ChevronRight className={cn('size-4 shrink-0 text-muted transition-transform', isOpen && 'rotate-90 text-accent')} /> : <span className="ml-1.5 size-1.5 shrink-0 rounded-full" style={{ background: meta.color }} />}
            <span className={cn('mono shrink-0 text-xs font-bold', a.group ? 'text-fg' : 'text-accent')}>{a.code}</span>
            <span className={cn('truncate text-sm', a.group ? 'font-display font-semibold' : 'font-medium')}>{nm(a)}</span>
            {a.contra && <Badge tone="warning" className="!px-1.5 !text-[9px]">CONTRA</Badge>}
            {a.system && !a.group && <Lock className="size-3 shrink-0 text-muted" />}
          </div>
          <span className="text-right text-[10px] font-bold uppercase tracking-wider text-muted">{a.group ? `${kids.length} ${L('hoos', 'sub')}` : meta.normal === 'debit' ? 'Dr' : 'Cr'}</span>
          <Money v={a.balance} className={cn('text-right', a.group ? 'text-[15px] font-bold' : 'text-sm')} />
          <div className="flex justify-end" onClick={(e) => e.stopPropagation()}>{!a.group && <Switch checked={a.active} disabled={a.system} onCheckedChange={() => { toggleAccount(a.code); toast(a.active ? L('Xisaabta waa la xiray', 'Account deactivated') : L('Xisaabta waa la furay', 'Account activated'), { description: `${a.code} · ${nm(a)}` }) }} />}</div>
        </motion.div>
        <AnimatePresence initial={false}>{isOpen && kids.map((k) => <Row key={k.code} a={k} depth={depth + 1} />)}</AnimatePresence>
      </>
    )
  }

  const assetMix = tree.filter((a) => a.parent === '1000').map((a, i) => ({ label: nm(a), value: Math.max(0, a.balance), color: ['#FC8321', '#E94312', '#BC0007', '#FFB547'][i % 4]! }))

  return (
    <div className="space-y-5">
      <PageHeader crumbs={[L('Xisaabiye', 'Accountant'), t('g.accounting'), t('nav.accounts')]} title={t('nav.accounts')} icon={<BookOpen />}
        subtitle={L('Hantida, Deymaha, Raasumaalka, Dakhliga iyo Kharashaadka — geed (tree) leh haraagyo tooska ah oo ka imanaya journal-yada.', 'Assets, Liabilities, Equity, Revenue and Expenses — a live tree with balances rolled up from posted journals.')}
        actions={<>
          <ExportMenu filename="chart-of-accounts" table={() => ({ title: 'Chart of Accounts', subtitle: 'As at 18 Dec 2026 · USD', columns: ['Code', 'Account', 'Type', 'Normal', 'Balance'], rows: tree.map((a) => [a.code, `${a.parent ? '   ' : ''}${a.name}`, TYPE_META[a.type].en, TYPE_META[a.type].normal, a.balance.toFixed(2)]) })} />
          <Button variant="primary" onClick={() => setNewOpen(true)}><Plus />{L('Xisaab cusub', 'New account')}</Button>
        </>} />

      <div className="grid gap-4 sm:grid-cols-3 xl:grid-cols-5">
        {totals.map(({ ty, v, n }, i) => {
          const m = TYPE_META[ty]
          return (
            <motion.div key={ty} initial={{ opacity: 0, y: 20, rotateX: -20 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ delay: i * 0.06 }} style={{ transformPerspective: 900 }}>
              <Tilt3D max={10}>
                <button onClick={() => setType(type === ty ? 'all' : ty)} className={cn('slab relative h-full w-full overflow-hidden p-4 text-left cursor-pointer', type === ty && 'beam')}>
                  <div className="pointer-events-none absolute -right-8 -top-8 size-28 rounded-full opacity-40 blur-2xl" style={{ background: m.color }} />
                  <div className="relative flex items-center justify-between" style={{ transform: 'translateZ(30px)' }}>
                    <div className={cn('cube size-10 [&_svg]:size-4', m.cube)}><FolderTree /></div>
                    <span className="mono text-[10px] font-bold text-muted">{m.range}</span>
                  </div>
                  <div className="relative mt-3" style={{ transform: 'translateZ(40px)' }}>
                    <div className="text-[11px] font-bold uppercase tracking-[.14em] text-muted">{L(m.so, m.en)}</div>
                    <div className="mono text-2xl font-bold"><AnimatedNumber value={v} format={(x) => fmtCompact(x)} /></div>
                    <div className="mt-1 text-[11px] text-muted">{n} {L('xisaab', 'accounts')} · {L('dabeecad', 'normal')} {m.normal === 'debit' ? 'Dr' : 'Cr'}</div>
                  </div>
                </button>
              </Tilt3D>
            </motion.div>
          )
        })}
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
        <div className="slab overflow-hidden !p-0">
          <div className="flex flex-wrap items-center gap-2 border-b border-line p-4">
            <Input icon={<Search />} value={q} onChange={(e) => setQ(e.target.value)} placeholder={L('Raadi koodh ama magac…', 'Search code or name…')} className="w-full sm:w-72" />
            <PillTabs id="acct-type" size="sm" value={type} onChange={setType} items={[{ value: 'all', label: t('c.all') }, ...TYPES.map((ty) => ({ value: ty, label: L(TYPE_META[ty].so, TYPE_META[ty].en) }))]} />
            <div className="ml-auto flex gap-1">
              <Button size="sm" variant="ghost" onClick={() => setOpen(Object.fromEntries(tree.filter((a) => a.group).map((a) => [a.code, true])))}>{L('Fur dhammaan', 'Expand all')}</Button>
              <Button size="sm" variant="ghost" onClick={() => setOpen({})}>{L('Xir', 'Collapse')}</Button>
            </div>
          </div>
          <div className="grid grid-cols-[1fr_110px_140px_70px] gap-3 border-b border-line bg-surface-3/80 px-4 py-2.5 text-[11px] font-bold uppercase tracking-[.12em] text-muted"><span>{L('Xisaabta', 'Account')}</span><span className="text-right">{L('Dabeecad', 'Normal')}</span><span className="text-right">{L('Haraaga', 'Balance')}</span><span className="text-right">{L('Firfircoon', 'Active')}</span></div>
          <div className="max-h-[680px] overflow-y-auto">{visibleRoots.map((a) => <Row key={a.code} a={a} depth={0} />)}</div>
        </div>
        <div className="space-y-5">
          <Card>
            <CardHeader title={L('Qaybaha hantida', 'Asset composition')} subtitle={fmtUSD(totals[0]!.v)} icon={<Coins />} />
            <div className="flex justify-center"><Donut3D data={assetMix} size={230} center={<span className="mono">{fmtCompact(totals[0]!.v)}</span>} sub={L('Hanti', 'Assets')} /></div>
            <div className="mt-3 space-y-1.5">{assetMix.map((m) => <div key={m.label} className="flex items-center justify-between text-xs"><span className="flex items-center gap-2"><span className="size-2.5 rounded-full" style={{ background: m.color }} />{m.label}</span><span className="mono font-semibold">{fmtUSD(m.value)}</span></div>)}</div>
          </Card>
          <Card>
            <CardHeader title={L('Xeerarka koodhka', 'Numbering rules')} icon={<FolderTree />} />
            <div className="space-y-2">{TYPES.map((ty) => <div key={ty} className="flex items-center justify-between rounded-xl bg-surface-3 px-3 py-2 text-sm"><span className="flex items-center gap-2"><span className="size-2.5 rounded-full" style={{ background: TYPE_META[ty].color }} />{L(TYPE_META[ty].so, TYPE_META[ty].en)}</span><span className="mono text-xs text-muted">{TYPE_META[ty].range} · {TYPE_META[ty].normal === 'debit' ? 'Dr' : 'Cr'}</span></div>)}</div>
            <p className="mt-3 flex items-start gap-2 text-[11px] text-muted"><Lock className="mt-0.5 size-3 shrink-0" />{L('Xisaabaadka system-ka (🔒) waxaa si toos ah u isticmaala POS, iibka, iibsiga iyo mushaharka — lama xiri karo.', 'System accounts (🔒) are used automatically by POS, sales, purchasing and payroll — they cannot be deactivated.')}</p>
          </Card>
        </div>
      </div>

      <SideSheet open={!!sel} onOpenChange={(v) => !v && setSel(null)} title={sel ? <span><span className="mono text-accent">{sel.code}</span> · {nm(sel)}</span> : ''} subtitle={sel ? `${L(TYPE_META[sel.type].so, TYPE_META[sel.type].en)} · ${L('dabeecad', 'normal')} ${TYPE_META[sel.type].normal}` : ''}
        footer={sel && <Button variant="primary" onClick={() => nav(`/accountant/journals?tab=ledger&acc=${sel.code}`)}><BookText />{L('Fur General Ledger', 'Open general ledger')}</Button>}>
        {sel && (() => {
          const live = accounts.find((a) => a.code === sel.code) ?? sel
          const recent = journals.filter((j) => j.lines.some((l) => l.account === sel.code)).slice(0, 8)
          return (
            <div className="space-y-5">
              <div className="rounded-3xl p-5 text-white" style={{ background: `linear-gradient(135deg, ${TYPE_META[sel.type].color}, #3d0002)` }}>
                <div className="text-[11px] font-bold uppercase tracking-[.18em] opacity-80">{L('Haraaga hadda', 'Current balance')}</div>
                <div className="mono text-4xl font-extrabold">{fmtUSD(live.balance, 2)}</div>
                <div className="mt-2 flex gap-2 text-xs"><span className="rounded-full bg-white/20 px-2 py-0.5">{activity(sel.code)} {L('dhaqdhaqaaq', 'postings')}</span><span className="rounded-full bg-white/20 px-2 py-0.5">{live.currency}</span>{live.system && <span className="rounded-full bg-white/20 px-2 py-0.5">🔒 system</span>}</div>
              </div>
              {live.desc && <p className="text-sm text-muted">{live.desc}</p>}
              <div>
                <div className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">{L('Dhaqdhaqaaqii u dambeeyay', 'Recent postings')}</div>
                <div className="space-y-1.5">
                  {recent.map((j) => { const l = j.lines.find((x) => x.account === sel.code)!; return (
                    <div key={j.id} className="flex items-center gap-3 rounded-xl bg-surface-3 px-3 py-2 text-sm"><span className="mono text-xs text-muted">{j.date.slice(5)}</span><span className="min-w-0 flex-1 truncate">{j.memo}</span><span className={cn('mono font-semibold', l.debit ? 'text-fg' : 'text-success')}>{l.debit ? `Dr ${fmtUSD(l.debit)}` : `Cr ${fmtUSD(l.credit)}`}</span></div>
                  ) })}
                  {!recent.length && <p className="text-sm text-muted">{L('Wax dhaqdhaqaaq ah ma jiro 42-kii maalmood ee la soo dhaafay.', 'No postings in the last 42 days.')}</p>}
                </div>
              </div>
              <Button className="w-full" disabled={live.system} onClick={() => { toggleAccount(live.code) }}><Power />{live.active ? L('Xir xisaabta', 'Deactivate account') : L('Fur xisaabta', 'Activate account')}</Button>
            </div>
          )
        })()}
      </SideSheet>
      <NewAccountDialog open={newOpen} onOpenChange={setNewOpen} onCreate={(a) => { addAccount(a); toast.success(L('Xisaab cusub ayaa la abuuray', 'Account created'), { description: `${a.code} · ${a.name}` }) }} />
    </div>
  )
}

function NewAccountDialog({ open, onOpenChange, onCreate }: { open: boolean; onOpenChange: (v: boolean) => void; onCreate: (a: Acc) => void }) {
  const L = useL()
  const accounts = useAcct((s) => s.accounts)
  const schema = z.object({
    code: z.string().regex(/^\d{4}$/, L('4 god', '4 digits')).refine((c) => !accounts.some((a) => a.code === c), L('Koodhkan waa la isticmaalay', 'Code already used')),
    name: z.string().min(3), so: z.string().min(3), type: z.enum(['asset', 'liability', 'equity', 'revenue', 'expense']), parent: z.string().min(1), currency: z.enum(['USD', 'SOS']),
  }).refine((v) => v.code[0] === ({ asset: '1', liability: '2', equity: '3', revenue: '4', expense: v.code[0] === '5' ? '5' : '6' } as Record<string, string>)[v.type], { message: L('Koodhku kuma jiro qaybta saxda ah', 'Code is outside the range for this type'), path: ['code'] })
  type F = z.infer<typeof schema>
  const { register, handleSubmit, watch, reset, formState: { errors } } = useForm<F>({ resolver: zodResolver(schema), defaultValues: { code: '6110', name: '', so: '', type: 'expense', parent: '6000', currency: 'USD' } })
  const ty = watch('type')
  const groups = accounts.filter((a) => a.group && a.type === ty)
  return (
    <Dialog open={open} onOpenChange={(v) => { onOpenChange(v); if (!v) reset() }} icon={<Plus className="size-5" />} title={L('Xisaab cusub', 'New account')} description={L('Ku dar Jaantuska Xisaabaadka', 'Add to the chart of accounts')}
      footer={<><Button onClick={() => onOpenChange(false)}>{L('Jooji', 'Cancel')}</Button><Button variant="primary" onClick={handleSubmit((v) => { onCreate({ ...v, balance: 0, active: true }); onOpenChange(false); reset() })}>{L('Samee', 'Create')}</Button></>}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={L('Nooca', 'Type')}><Select {...register('type')}>{TYPES.map((x) => <option key={x} value={x}>{L(TYPE_META[x].so, TYPE_META[x].en)} ({TYPE_META[x].range})</option>)}</Select></Field>
        <Field label={L('Koodh', 'Code')} error={errors.code?.message}><Input {...register('code')} className="mono" /></Field>
        <Field label="Name (EN)" error={errors.name?.message}><Input {...register('name')} placeholder="Security services" /></Field>
        <Field label="Magaca (SO)" error={errors.so?.message}><Input {...register('so')} placeholder="Adeegga ilaalada" /></Field>
        <Field label={L('Waalidka', 'Parent group')}><Select {...register('parent')}>{groups.map((g) => <option key={g.code} value={g.code}>{g.code} · {g.name}</option>)}</Select></Field>
        <Field label={L('Lacagta', 'Currency')}><Select {...register('currency')}><option>USD</option><option>SOS</option></Select></Field>
      </div>
    </Dialog>
  )
}
