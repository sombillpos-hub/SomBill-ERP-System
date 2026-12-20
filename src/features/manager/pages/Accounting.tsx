import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { toast } from 'sonner'
import { BookOpen, ChevronRight, Plus, Scale, Trash2, Bot, User, Library, ListTree } from 'lucide-react'
import { Card, PageHeader, Tilt3D } from '@manager/components/three'
import { Badge, Button, Field, Input, PillTabs, Select } from '@manager/components/ui/primitives'
import { SideSheet } from '@manager/components/ui/overlays'
import { useL, useT } from '@manager/i18n'
import { accounts, journals as seed, type AccType, type Journal } from '@manager/data/mock'
import { cn, fmtUSD } from '@manager/lib/utils'
import { UniversalExportMenu } from '@/components/shared/ExportMenu'

const TYPE: Record<AccType, { so: string; en: string; cls: string; color: string }> = {
  asset: { so: 'Hantida', en: 'Assets', cls: 'c-success', color: '#22D39A' },
  liability: { so: 'Deymaha', en: 'Liabilities', cls: 'c-danger', color: '#FF4D6A' },
  equity: { so: 'Raasumaalka', en: 'Equity', cls: 'c-violet', color: '#A98BFF' },
  revenue: { so: 'Dakhliga', en: 'Revenue', cls: 'c-info', color: '#5B9BFF' },
  expense: { so: 'Kharashaadka', en: 'Expenses', cls: 'c-warning', color: '#FFB547' },
}

export default function AccountingPage() {
  const L = useL()
  const t = useT()
  const [tab, setTab] = useState<'coa' | 'journal' | 'ledger'>('coa')
  const [jes, setJes] = useState(seed)
  const [expanded, setExpanded] = useState<Record<string, boolean>>({ '1000': true, '2000': true })
  const [creating, setCreating] = useState(false)
  const [ledgerAcc, setLedgerAcc] = useState('1030')
  const [form, setForm] = useState({ memo: '', lines: [{ account: '6030 Utilities', debit: 250, credit: 0 }, { account: '1010 Cash on Hand', debit: 0, credit: 250 }] })
  const roots = accounts.filter((a) => !a.parent)
  const dr = form.lines.reduce((a, l) => a + Number(l.debit), 0)
  const cr = form.lines.reduce((a, l) => a + Number(l.credit), 0)
  const balanced = dr === cr && dr > 0
  const leaf = accounts.filter((a) => a.parent)

  const ledger = useMemo(() => {
    const acc = accounts.find((a) => a.code === ledgerAcc)!
    let bal = acc.balance - 8000
    return jes.flatMap((j) => j.lines.filter((l) => l.account.startsWith(ledgerAcc)).map((l) => ({ ...l, date: j.date, id: j.id, memo: j.memo }))).concat(
      Array.from({ length: 8 }).map((_, i) => ({ account: acc.name, debit: i % 2 ? 0 : 400 + i * 120, credit: i % 2 ? 300 + i * 90 : 0, date: `2026-12-${String(10 - i).padStart(2, '0')}`, id: `JE-08${90 - i}`, memo: i % 2 ? 'Supplier settlement' : 'Daily takings deposit' })),
    ).reverse().map((r) => { bal += r.debit - r.credit; return { ...r, bal } }).reverse()
  }, [jes, ledgerAcc])

  return (
    <div className="space-y-6">
      <PageHeader crumbs={['Manager', t('g.finance'), t('nav.accounting')]} title={t('nav.accounting')} icon={<BookOpen />}
        subtitle={L('Jaantuska xisaabaadka (Chart of Accounts), Journal Entries (double-entry) iyo General Ledger.', 'Chart of accounts, double-entry journal entries and the general ledger.')}
        actions={<><UniversalExportMenu filename="trial-balance" label="Trial balance" size="md" getTable={() => ({ title: 'Trial Balance', subtitle: 'SomBill ERP · General Ledger', columns: ['Code', 'Account', 'Type', 'Balance (USD)'], rows: accounts.map((a) => [a.code, a.name, a.type, a.balance]), totals: ['', 'Total Balance', '', accounts.reduce((s, a) => s + a.balance, 0)] })} /><Button variant="primary" onClick={() => setCreating(true)}><Plus />{L('Journal cusub', 'New journal entry')}</Button></>} />

      <div className="grid gap-4 sm:grid-cols-3 2xl:grid-cols-5" style={{ perspective: 1200 }}>
        {roots.map((a, i) => { const m = TYPE[a.type]; return (
          <motion.div key={a.code} initial={{ opacity: 0, rotateX: -50, y: 30 }} animate={{ opacity: 1, rotateX: 0, y: 0 }} transition={{ delay: i * 0.07 }}>
            <Tilt3D max={12}>
              <div className="slab relative h-full overflow-hidden p-5">
                <div className="absolute inset-x-0 bottom-0 h-1" style={{ background: m.color }} />
                <div className="flex items-center gap-3" style={{ transform: 'translateZ(30px)' }}><div className={cn('cube size-10 [&_svg]:size-4', m.cls)}><Library /></div><div><div className="mono text-[10px] text-muted">{a.code}</div><div className="font-display font-semibold">{L(m.so, m.en)}</div></div></div>
                <div className="mono mt-4 text-2xl font-bold" style={{ transform: 'translateZ(40px)' }}>{fmtUSD(a.balance)}</div>
                <div className="text-[11px] text-muted">{a.children} {L('xisaab', 'accounts')}</div>
              </div>
            </Tilt3D>
          </motion.div>
        ) })}
      </div>

      <div className="slab flex flex-wrap items-center gap-4 !p-4">
        <Scale className="size-6 text-accent" />
        <div className="mono text-sm"><span className="text-muted">Assets</span> <b>{fmtUSD(742600)}</b> <span className="text-muted">=</span> <span className="text-muted">Liabilities</span> <b>{fmtUSD(98650)}</b> <span className="text-muted">+</span> <span className="text-muted">Equity</span> <b>{fmtUSD(643950)}</b></div>
        <Badge tone="success" dot className="ml-auto">{L('Waa isku dheelitiran', 'Balanced')} ✓</Badge>
      </div>

      <PillTabs id="acc" value={tab} onChange={setTab} items={[{ value: 'coa', label: 'Chart of Accounts', icon: <ListTree /> }, { value: 'journal', label: 'Journal Entries', icon: <BookOpen />, count: jes.length }, { value: 'ledger', label: 'General Ledger', icon: <Library /> }]} />

      <motion.div key={tab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        {tab === 'coa' && (
          <Card className="!p-0">
            <div className="grid grid-cols-[100px_1fr_140px_160px] border-b border-line px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-muted"><span>Code</span><span>{L('Xisaab', 'Account')}</span><span>{L('Nooc', 'Type')}</span><span className="text-right">{L('Haraaga', 'Balance')}</span></div>
            {roots.map((r) => (
              <div key={r.code}>
                <button onClick={() => setExpanded({ ...expanded, [r.code]: !expanded[r.code] })} className="grid w-full grid-cols-[100px_1fr_140px_160px] items-center bg-surface-3/50 px-5 py-3 text-left font-semibold hover:bg-surface-3 cursor-pointer">
                  <span className="mono text-accent">{r.code}</span><span className="flex items-center gap-2"><ChevronRight className={cn('size-4 transition-transform', expanded[r.code] && 'rotate-90')} />{r.name}</span><span><Badge tone="neutral"><span className="size-1.5 rounded-full" style={{ background: TYPE[r.type].color }} />{L(TYPE[r.type].so, TYPE[r.type].en)}</Badge></span><span className="mono text-right">{fmtUSD(r.balance)}</span>
                </button>
                <AnimatePresence>
                  {expanded[r.code] && accounts.filter((a) => a.parent === r.code).map((a, i) => (
                    <motion.div key={a.code} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ delay: i * 0.03 }} className="grid grid-cols-[100px_1fr_140px_160px] items-center border-t border-line px-5 py-2.5 text-sm hover:bg-surface-3/40">
                      <span className="mono text-muted">{a.code}</span><span className="pl-6">{a.name}</span><span className="text-xs text-muted">{L(TYPE[a.type].so, TYPE[a.type].en)}</span><button onClick={() => { setLedgerAcc(a.code); setTab('ledger') }} className="mono text-right hover:text-accent cursor-pointer">{fmtUSD(a.balance)}</button>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            ))}
          </Card>
        )}

        {tab === 'journal' && (
          <div className="space-y-3">
            {jes.map((j: Journal, i) => (
              <motion.div key={j.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }} className="slab !p-0">
                <div className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-3">
                  <span className="mono font-bold text-accent">{j.id}</span><span className="mono text-xs text-muted">{j.date}</span><span className="flex-1 font-semibold">{j.memo}</span>
                  <Badge tone={j.auto ? 'info' : 'neutral'}>{j.auto ? <><Bot className="size-3" />Auto</> : <><User className="size-3" />{j.by}</>}</Badge><span className="mono text-xs text-muted">{j.ref}</span>
                </div>
                <table className="w-full text-sm"><tbody>{j.lines.map((l, k) => <tr key={k} className="border-b border-line/50 last:border-0"><td className={cn('px-5 py-2', l.credit && 'pl-12 text-fg-2')}>{l.account}</td><td className="mono w-32 px-3 text-right">{l.debit ? fmtUSD(l.debit) : ''}</td><td className="mono w-32 px-5 text-right">{l.credit ? fmtUSD(l.credit) : ''}</td></tr>)}</tbody></table>
              </motion.div>
            ))}
          </div>
        )}

        {tab === 'ledger' && (
          <Card className="!p-0">
            <div className="flex flex-wrap items-center gap-3 border-b border-line p-4"><Select className="w-80" value={ledgerAcc} onChange={(e) => setLedgerAcc(e.target.value)}>{leaf.map((a) => <option key={a.code} value={a.code}>{a.code} · {a.name}</option>)}</Select><span className="ml-auto text-sm text-muted">{L('Haraaga hadda', 'Current balance')}: <b className="mono text-fg">{fmtUSD(accounts.find((a) => a.code === ledgerAcc)!.balance)}</b></span></div>
            <table className="w-full text-sm">
              <thead><tr className="text-left text-[11px] uppercase tracking-wider text-muted"><th className="px-5 py-2">{t('c.date')}</th><th>JE</th><th>{L('Faahfaahin', 'Memo')}</th><th className="text-right">Debit</th><th className="text-right">Credit</th><th className="px-5 text-right">{L('Haraaga', 'Balance')}</th></tr></thead>
              <tbody>{ledger.map((r, i) => <tr key={i} className="border-t border-line hover:bg-surface-3/50"><td className="mono px-5 py-2 text-xs">{r.date}</td><td className="mono text-xs text-accent">{r.id}</td><td>{r.memo}</td><td className="mono text-right text-success">{r.debit ? fmtUSD(r.debit) : ''}</td><td className="mono text-right text-danger">{r.credit ? fmtUSD(r.credit) : ''}</td><td className="mono px-5 text-right font-bold">{fmtUSD(r.bal)}</td></tr>)}</tbody>
            </table>
          </Card>
        )}
      </motion.div>

      <SideSheet open={creating} onOpenChange={setCreating} width={680} title={L('Journal Entry cusub', 'New journal entry')} subtitle={L('Debit iyo credit waa inay isku dheelitiran yihiin', 'Debits must equal credits')}
        footer={<><Button onClick={() => setCreating(false)}>{t('c.cancel')}</Button><Button variant="primary" disabled={!balanced} onClick={() => { setJes((d) => [{ id: `JE-0${921 + d.length - 10}`, date: '2026-12-18', memo: form.memo || 'Manual entry', ref: 'MANUAL', lines: form.lines, by: 'Hodan Abdi Farah', auto: false }, ...d]); setCreating(false); setTab('journal'); toast.success(L('Journal entry waa la dhigay', 'Journal entry posted')) }}>{L('Dhig (Post)', 'Post entry')}</Button></>}>
        <div className="space-y-4">
          <Field label={L('Faahfaahin', 'Memo')}><Input value={form.memo} onChange={(e) => setForm({ ...form, memo: e.target.value })} placeholder="e.g. Generator fuel — Garowe" /></Field>
          {form.lines.map((l, i) => (
            <div key={i} className="slab-flat grid grid-cols-[1fr_100px_100px_auto] items-end gap-2 p-3">
              <Field label={L('Xisaab', 'Account')}><Select value={l.account} onChange={(e) => { const lines = [...form.lines]; lines[i] = { ...l, account: e.target.value }; setForm({ ...form, lines }) }}>{leaf.map((a) => <option key={a.code}>{a.code} {a.name}</option>)}</Select></Field>
              <Field label="Debit"><Input type="number" value={l.debit} onChange={(e) => { const lines = [...form.lines]; lines[i] = { ...l, debit: Number(e.target.value) }; setForm({ ...form, lines }) }} /></Field>
              <Field label="Credit"><Input type="number" value={l.credit} onChange={(e) => { const lines = [...form.lines]; lines[i] = { ...l, credit: Number(e.target.value) }; setForm({ ...form, lines }) }} /></Field>
              <Button size="icon" variant="ghost" onClick={() => setForm({ ...form, lines: form.lines.filter((_, k) => k !== i) })}><Trash2 /></Button>
            </div>
          ))}
          <Button className="w-full" onClick={() => setForm({ ...form, lines: [...form.lines, { account: leaf[0]!.code + ' ' + leaf[0]!.name, debit: 0, credit: 0 }] })}><Plus />{L('Ku dar saf', 'Add line')}</Button>
          <div className={cn('slab flex items-center justify-between p-4', balanced ? 'ring-1 ring-success/40' : 'ring-1 ring-danger/40')}>
            <motion.div animate={{ rotate: balanced ? 0 : dr > cr ? -8 : 8 }} transition={{ type: 'spring', stiffness: 120 }}><Scale className={cn('size-8', balanced ? 'text-success' : 'text-danger')} /></motion.div>
            <div className="mono text-sm">Dr <b>{fmtUSD(dr)}</b> · Cr <b>{fmtUSD(cr)}</b></div>
            <Badge tone={balanced ? 'success' : 'danger'}>{balanced ? L('Isku dheelitiran', 'Balanced') : `${L('Farqi', 'Off by')} ${fmtUSD(Math.abs(dr - cr))}`}</Badge>
          </div>
        </div>
      </SideSheet>
    </div>
  )
}
