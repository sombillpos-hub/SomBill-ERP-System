import { useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { toast } from 'sonner'
import Papa from 'papaparse'
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Landmark, ArrowRightLeft, Upload, Link2, Sparkles, CheckCircle2, CircleDashed, BookPlus, RefreshCw, Smartphone, Wallet } from 'lucide-react'
import { Card, CardHeader, ChartTooltip, PageHeader, RingGauge } from '@accountant/components/three'
import { WalletCard } from '@accountant/components/three/acct'
import { Badge, Button, Field, Input, PillTabs, StatusBadge } from '@accountant/components/ui/primitives'
import { Dialog } from '@accountant/components/ui/overlays'
import { AccountSelect, Money, useAccName } from '@accountant/components/acct/bits'
import { useAcct } from '@accountant/store/acct'
import { WALLETS, TODAY, dailyCash, type StmtLine } from '@accountant/data/acct'
import { useT, useL } from '@accountant/i18n'
import { cn, fmtUSD } from '@accountant/lib/utils'

export default function BankingPage() {
  const t = useT()
  const L = useL()
  const name = useAccName()
  const { accounts, statement, journals, matchLine, bookStatementLine, importStatement, transfer } = useAcct()
  const [sel, setSel] = useState('1030')
  const [trf, setTrf] = useState(false)
  const [tf, setTf] = useState({ from: '1030', to: '1020', amount: 5000 })
  const [book, setBook] = useState<StmtLine | null>(null)
  const [bookAcc, setBookAcc] = useState('6080')
  const [f, setF] = useState<'all' | StmtLine['status']>('all')
  const fileRef = useRef<HTMLInputElement>(null)
  const bal = (c: string) => accounts.find((a) => a.code === c)?.balance ?? 0
  const w = WALLETS.find((x) => x.code === sel)!
  const total = WALLETS.reduce((a, x) => a + bal(x.code), 0)
  const matched = statement.filter((s) => s.status === 'matched').length
  const pct = Math.round((matched / statement.length) * 100)
  const stmtBal = 96200 - statement.filter((s) => s.status !== 'matched').reduce((a, s) => a + s.amount, 0)
  const list = statement.filter((s) => f === 'all' || s.status === f)
  const bookLines = useMemo(() => journals.filter((j) => j.status === 'posted' && j.lines.some((l) => l.account === sel)).slice(0, 10), [journals, sel])
  const flows = dailyCash.slice(-14).map((d) => ({ d: d.d, inflow: Math.round(d.inflow * (sel === '1030' ? 0.6 : sel === '1020' ? 0.45 : 0.2)), outflow: Math.round(d.outflow * (sel === '1030' ? 0.7 : 0.25)) }))

  const onFile = (file: File) => {
    Papa.parse<Record<string, string>>(file, {
      header: true, skipEmptyLines: true,
      complete: (res) => {
        const rows = res.data.map((r) => ({ date: r.date ?? r.Date ?? TODAY, desc: (r.description ?? r.Description ?? r.desc ?? 'Imported line').toUpperCase(), amount: Number(r.amount ?? r.Amount ?? 0) })).filter((r) => r.amount)
        if (!rows.length) { toast.error(L('CSV-ga waa inuu leeyahay: date, description, amount', 'CSV needs columns: date, description, amount')); return }
        importStatement(rows); toast.success(`${rows.length} ${L('saf ayaa la soo geliyay', 'lines imported')}`, { description: file.name })
      },
    })
  }

  return (
    <div className="space-y-5">
      <PageHeader crumbs={[L('Xisaabiye', 'Accountant'), t('g.cash'), t('nav.banking')]} title={t('nav.banking')} icon={<Landmark />}
        subtitle={L('Bangiyada, EVC Plus, Zaad, eDahab iyo khasnadaha — haraag toos ah, wareejin, iyo isku-dheelitirka bayaanka bangiga.', 'Banks, EVC Plus, Zaad, eDahab and cash drawers — live balances, transfers and bank statement reconciliation.')}
        actions={<><Button onClick={async () => { const t0 = performance.now(); await fetch('/api/health').catch(() => null); const ms = Math.round(performance.now() - t0); toast.success(L('Bank feed waa la cusbooneysiiyay', 'Bank & mobile feeds synced'), { description: `Premier · Salaam · Hormuud · Telesom · ${ms} ms` }) }}><RefreshCw />{L('Cusbooneysii', 'Sync feeds')}</Button><Button variant="primary" onClick={() => setTrf(true)}><ArrowRightLeft />{L('Wareeji', 'Transfer')}</Button></>} />

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><div className="text-[11px] font-bold uppercase tracking-[.18em] text-muted">{L('Wadarta lacagta & bangiga', 'Total cash & bank')}</div><div className="mono text-4xl font-extrabold">{fmtUSD(total)}</div></div>
        <div className="flex gap-2">
          <Badge tone="info"><Landmark className="size-3" />Bank {fmtUSD(bal('1030') + bal('1031'))}</Badge>
          <Badge tone="brand"><Smartphone className="size-3" />Mobile {fmtUSD(bal('1020') + bal('1021') + bal('1022'))}</Badge>
          <Badge tone="success"><Wallet className="size-3" />Cash {fmtUSD(bal('1010') + bal('1011'))}</Badge>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4" style={{ perspective: 1400 }}>
        {WALLETS.map((x, i) => (
          <motion.div key={x.code} initial={{ opacity: 0, rotateY: -40, y: 30 }} animate={{ opacity: 1, rotateY: 0, y: 0 }} transition={{ delay: i * 0.07, type: 'spring', stiffness: 90 }}>
            <WalletCard name={x.name} institution={x.institution} number={x.number} balance={bal(x.code)} grad={x.grad} logo={x.logo} kind={x.kind === 'bank' ? L('Bangi', 'Bank') : x.kind === 'mobile' ? 'Mobile money' : L('Caddaan', 'Cash')} active={sel === x.code} onClick={() => setSel(x.code)}
              foot={<span>{x.unreconciled ? `${x.unreconciled} ${L('aan la waafajin', 'unreconciled')}` : L('✓ waa la waafajiyay', '✓ reconciled')} · {L('u dambeeyay', 'last')} {x.lastRecon.slice(5)}</span>} />
          </motion.div>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title={`${w.name} · ${L('socodka 14 maalmood', '14-day flows')}`} subtitle={`GL ${w.code} · ${name(w.code)}`} icon={<Wallet />} />
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={flows} margin={{ top: 6, right: 4, left: -10, bottom: 0 }} barGap={2}>
              <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
              <XAxis dataKey="d" tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)', fontSize: 10 }} />
              <YAxis tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)', fontSize: 10 }} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
              <Tooltip content={<ChartTooltip money />} cursor={{ fill: 'rgba(252,131,33,.06)' }} />
              <Legend iconType="circle" wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="inflow" name={L('Soo gal', 'In')} fill="#22D39A" radius={[4, 4, 0, 0]} maxBarSize={14} />
              <Bar dataKey="outflow" name={L('Ka bax', 'Out')} fill="#FF4D6A" radius={[4, 4, 0, 0]} maxBarSize={14} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card>
          <CardHeader title={L('Dhaqdhaqaaqa buugga', 'Book activity')} subtitle={`GL ${w.code}`} icon={<BookPlus />} />
          <div className="max-h-[260px] space-y-1 overflow-y-auto">
            {bookLines.map((j) => { const l = j.lines.find((x) => x.account === sel)!; return <div key={j.id} className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs hover:bg-surface-3"><span className="mono text-muted">{j.date.slice(5)}</span><span className="min-w-0 flex-1 truncate">{j.memo}</span><Money v={l.debit - l.credit} sign className="text-xs font-semibold" /></div> })}
            {!bookLines.length && <p className="text-sm text-muted">—</p>}
          </div>
        </Card>
      </div>

      <div className="slab overflow-hidden !p-0">
        <div className="relative flex flex-wrap items-center gap-6 border-b border-line p-5">
          <RingGauge value={pct} size={110} stroke={11} sub={L('la waafajiyay', 'matched')} />
          <div className="min-w-0 flex-1">
            <h3 className="font-display text-xl font-bold">{L('Isku-dheelitirka bangiga · Premier Bank', 'Bank reconciliation · Premier Bank')}</h3>
            <p className="text-sm text-muted">{L('Bayaanka 1–18 Dis 2026 vs buugga GL 1030. Auto-match wuxuu soo jeediyaa journal-ka ku habboon.', 'Statement 1–18 Dec 2026 vs GL 1030. Auto-match suggests the most likely journal.')}</p>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[[L('Haraaga bayaanka', 'Statement balance'), stmtBal], [L('Haraaga buugga', 'Book balance'), bal('1030')], [L('Aan la waafajin', 'Unreconciled'), statement.filter((s) => s.status !== 'matched').reduce((a, s) => a + s.amount, 0)], [L('Farqi', 'Difference'), +(bal('1030') - stmtBal - statement.filter((s) => s.status !== 'matched').reduce((a, s) => a + s.amount, 0)).toFixed(2)]].map(([k, v]) => (
                <div key={String(k)} className="rounded-xl bg-surface-3 p-2.5"><div className="text-[10px] font-bold uppercase tracking-wider text-muted">{k}</div><Money v={Number(v)} className="text-sm font-bold" /></div>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} />
            <Button onClick={() => fileRef.current?.click()}><Upload />{L('Soo geli CSV', 'Import CSV')}</Button>
            <Button variant="primary" disabled={!statement.some((s) => s.status === 'suggested')} onClick={() => { const n = statement.filter((s) => s.status === 'suggested'); n.forEach((s) => matchLine(s.id)); toast.success(`${n.length} ${L('ayaa la waafajiyay', 'auto-matched')}`) }}><Sparkles />{L('Aqbal dhammaan', 'Accept all suggestions')}</Button>
          </div>
        </div>
        <div className="flex items-center gap-2 border-b border-line px-5 py-3"><PillTabs id="bf" size="sm" value={f} onChange={setF} items={[{ value: 'all', label: L('Dhammaan', 'All'), count: statement.length }, { value: 'suggested', label: L('La soo jeediyay', 'Suggested'), count: statement.filter((s) => s.status === 'suggested').length }, { value: 'unmatched', label: L('Aan la waafajin', 'Unmatched'), count: statement.filter((s) => s.status === 'unmatched').length }, { value: 'matched', label: L('La waafajiyay', 'Matched'), count: matched }]} /></div>
        <div className="divide-y divide-line">
          <AnimatePresence initial={false}>
            {list.map((s) => (
              <motion.div layout key={s.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="grid items-center gap-4 px-5 py-3 md:grid-cols-[1fr_140px_40px_1fr_180px]">
                <div className="min-w-0"><div className="mono truncate text-sm font-semibold">{s.desc}</div><div className="mono text-[11px] text-muted">{s.date} · {s.id}</div></div>
                <Money v={s.amount} sign className="text-right font-bold" />
                <div className="hidden justify-center md:flex">{s.status === 'matched' ? <Link2 className="size-5 text-success" /> : s.status === 'suggested' ? <Sparkles className="size-5 text-violet" /> : <CircleDashed className="size-5 text-warning" />}</div>
                <div className="min-w-0 text-sm">{s.match ? <span className="flex items-center gap-2"><Badge tone="success" className="mono">{s.match}</Badge><span className="truncate text-muted">{journals.find((j) => j.ref === s.id)?.memo ?? L('Journal-ka buugga ayaa la xiriiriyay', 'Linked to book entry')}</span></span> : s.suggested ? <span className="flex items-center gap-2"><Badge tone="violet" className="mono">{s.suggested}</Badge><span className="text-xs text-muted">{L('kalsooni', 'confidence')} 96%</span></span> : <span className="text-xs text-muted">{L('Journal ku habboon lama helin', 'No matching journal found')}</span>}</div>
                <div className="flex justify-end gap-1.5">
                  <StatusBadge status={s.status} />
                  {s.status === 'suggested' && <Button size="sm" variant="success" onClick={() => { matchLine(s.id); toast.success(L('Waa la waafajiyay', 'Matched'), { description: `${s.id} ↔ ${s.suggested}` }) }}><CheckCircle2 /></Button>}
                  {s.status === 'unmatched' && <Button size="sm" onClick={() => { setBook(s); setBookAcc(s.amount < 0 ? '6080' : '4030') }}><BookPlus />{L('Diiwaangeli', 'Book')}</Button>}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      <Dialog open={trf} onOpenChange={setTrf} icon={<ArrowRightLeft className="size-5" />} title={L('Wareejin gudaha ah', 'Internal transfer')} description={L('Tus. ku shub EVC float ka Premier Bank', 'e.g. top up EVC float from Premier Bank')}
        footer={<><Button onClick={() => setTrf(false)}>{L('Jooji', 'Cancel')}</Button><Button variant="primary" disabled={tf.from === tf.to || tf.amount <= 0} onClick={() => { transfer(tf.from, tf.to, tf.amount, `Transfer ${name(tf.from)} → ${name(tf.to)}`); toast.success(L('Wareejinta waa la dhajiyay', 'Transfer posted'), { description: `${fmtUSD(tf.amount)} · ${tf.from} → ${tf.to}` }); setTrf(false) }}><ArrowRightLeft />{L('Wareeji', 'Transfer')}</Button></>}>
        <div className="grid gap-4">
          <Field label={L('Ka', 'From')}><AccountSelect value={tf.from} onChange={(v) => setTf({ ...tf, from: v })} filter={(a) => a.parent === '1001'} /></Field>
          <div className="flex justify-center"><motion.div animate={{ y: [0, 6, 0] }} transition={{ repeat: Infinity, duration: 1.4 }} className="cube size-10"><ArrowRightLeft className="size-4 rotate-90" /></motion.div></div>
          <Field label={L('U', 'To')}><AccountSelect value={tf.to} onChange={(v) => setTf({ ...tf, to: v })} filter={(a) => a.parent === '1001'} /></Field>
          <Field label={L('Qaddar', 'Amount')}><Input type="number" value={tf.amount} onChange={(e) => setTf({ ...tf, amount: +e.target.value })} className="mono text-lg" /></Field>
          {tf.amount > bal(tf.from) && <p className="text-xs text-danger">{L('Haraaga ma filna', 'Insufficient balance')} ({fmtUSD(bal(tf.from))})</p>}
        </div>
      </Dialog>
      <Dialog open={!!book} onOpenChange={(v) => !v && setBook(null)} icon={<BookPlus className="size-5" />} title={L('Ka samee journal', 'Create journal from bank line')} description={book ? `${book.desc} · ${fmtUSD(book.amount, 2)}` : ''}
        footer={<><Button onClick={() => setBook(null)}>{L('Jooji', 'Cancel')}</Button><Button variant="primary" onClick={() => { if (book) { bookStatementLine(book.id, bookAcc); toast.success(L('Journal waa la sameeyay & la waafajiyay', 'Journal posted & matched')) } setBook(null) }}><CheckCircle2 />{L('Dhaji & waafaji', 'Post & match')}</Button></>}>
        <Field label={book && book.amount < 0 ? L('Xisaabta kharashka', 'Expense account') : L('Xisaabta dakhliga', 'Income account')}><AccountSelect value={bookAcc} onChange={setBookAcc} /></Field>
        <p className={cn('mt-3 rounded-xl bg-surface-3 p-3 text-xs text-muted')}>{book && (book.amount < 0 ? `Dr ${bookAcc} · Cr 1030` : `Dr 1030 · Cr ${bookAcc}`)} — {book && fmtUSD(Math.abs(book.amount), 2)}</p>
      </Dialog>
    </div>
  )
}
