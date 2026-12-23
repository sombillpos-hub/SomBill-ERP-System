import { useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { useReactToPrint } from 'react-to-print'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Wallet, Users, Calculator, ShieldCheck, Send, CheckCircle2, ClipboardCheck, FileText, Printer, MessageCircle, ArrowRight, ArrowLeft, Banknote, History } from 'lucide-react'
import { Card, CardHeader, ChartTooltip, KpiCard, PageHeader } from '@accountant/components/three'
import { Donut3D } from '@accountant/components/three/extra'
import { Avatar, Badge, Button, Field, StatusBadge } from '@accountant/components/ui/primitives'
import { Dialog } from '@accountant/components/ui/overlays'
import { AccountSelect, ExportMenu } from '@accountant/components/acct/bits'
import { useAcct } from '@accountant/store/acct'
import { useUI } from '@accountant/store/ui'
import { PAY_HISTORY, ME, type PayLine } from '@accountant/data/acct'
import { branchName, roleMeta } from '@accountant/data/mock'
import { useT, useL } from '@accountant/i18n'
import { cn, fmtUSD, fmtCompact } from '@accountant/lib/utils'

const STEPS = [
  { so: 'Diyaari', en: 'Prepare', icon: Calculator, d: { so: 'Xaadiris, saacado dheeri, horumarin', en: 'Attendance, overtime, advances' } },
  { so: 'Hubi', en: 'Verify', icon: ClipboardCheck, d: { so: 'Xisaabiye ayaa eegaya', en: 'Accountant review' } },
  { so: 'Ansixi', en: 'Approve', icon: ShieldCheck, d: { so: 'Milkiilaha / maamulaha', en: 'Owner sign-off' } },
  { so: 'Bixi', en: 'Pay', icon: Send, d: { so: 'Bangi · EVC · Zaad', en: 'Bank · EVC · Zaad' } },
]

export default function PayrollPage() {
  const t = useT()
  const L = useL()
  const lang = useUI((s) => s.lang)
  const { payLines, run, updatePayLine, setRunStep, payRun } = useAcct()
  const [slip, setSlip] = useState<PayLine | null>(null)
  const [payOpen, setPayOpen] = useState(false)
  const [payAcc, setPayAcc] = useState('1030')
  const editable = run.step === 1 && run.status !== 'paid'
  const gross = payLines.reduce((a, l) => a + l.base + l.allowance + l.overtime + l.bonus, 0)
  const ded = payLines.reduce((a, l) => a + l.advance + l.deduction, 0)
  const net = payLines.reduce((a, l) => a + l.net, 0)
  const byRole = useMemo(() => (Object.keys(roleMeta) as (keyof typeof roleMeta)[]).map((r, i) => ({ label: lang === 'so' ? roleMeta[r].so : roleMeta[r].label, value: payLines.filter((l) => l.role === r).reduce((a, l) => a + l.net, 0), color: ['#BC0007', '#5B9BFF', '#A98BFF', '#22D39A', '#FFB547'][i]! })), [payLines, lang])
  const byMethod = (['bank', 'evc', 'zaad', 'cash'] as const).map((m) => ({ m, n: payLines.filter((l) => l.method === m).length, v: payLines.filter((l) => l.method === m).reduce((a, l) => a + l.net, 0) }))
  const hist = [...PAY_HISTORY].reverse().map((h) => ({ p: h.period.slice(0, 3), net: h.net, ded: h.deductions }))
  const stepDone = run.status === 'paid' ? 5 : run.step

  const Num = ({ l, k }: { l: PayLine; k: 'allowance' | 'overtime' | 'bonus' | 'advance' | 'absentDays' }) => editable ? (
    <input type="number" min={0} value={l[k]} onChange={(e) => { const v = Math.max(0, +e.target.value); updatePayLine(l.empId, k === 'absentDays' ? { absentDays: v, deduction: Math.round((l.base / 26) * v) } : { [k]: v }) }}
      className="mono h-8 w-16 rounded-lg border border-line bg-surface-3 px-1.5 text-right text-xs outline-none focus:border-accent/60" />
  ) : <span className="mono text-xs">{k === 'absentDays' ? l[k] : l[k] ? fmtUSD(l[k]) : '—'}</span>

  return (
    <div className="space-y-5">
      <PageHeader crumbs={[L('Xisaabiye', 'Accountant'), t('g.cash'), t('nav.payroll')]} title={t('nav.payroll')} icon={<Wallet />}
        subtitle={L('Diyaarinta, hubinta, ansixinta iyo bixinta mushaharka bisha — payslip kasta waxaa lagu daabaci karaa ama WhatsApp lagu diri karaa.', 'Prepare, verify, approve and pay the monthly payroll — every payslip can be printed or sent on WhatsApp.')}
        actions={<ExportMenu filename={`payroll-${run.id}`} table={() => ({ title: `Payroll register — ${run.period}`, subtitle: `${run.id} · ${payLines.length} employees`, columns: ['Employee', 'Role', 'Base', 'Allowance', 'Overtime', 'Bonus', 'Advance', 'Absence', 'Net', 'Method'], rows: payLines.map((l) => [l.name, roleMeta[l.role].label, l.base, l.allowance, l.overtime, l.bonus, -l.advance, -l.deduction, l.net, l.method.toUpperCase()]), totals: ['Total', '', payLines.reduce((a, l) => a + l.base, 0), '', '', '', -payLines.reduce((a, l) => a + l.advance, 0), -payLines.reduce((a, l) => a + l.deduction, 0), net, ''] })} />} />

      <div className="slab beam relative overflow-hidden p-6">
        <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(60% 140% at 100% 0%, rgba(233,67,18,.3), transparent 60%)' }} />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div><div className="flex items-center gap-2"><Badge tone="brand" className="mono">{run.id}</Badge><StatusBadge status={run.status} /></div><h2 className="mt-1 font-display text-2xl font-bold">{L('Mushaharka', 'Payroll run')} · {run.period}</h2><p className="text-sm text-muted">{payLines.length} {L('shaqaale', 'employees')} · {L('bixinta', 'pay date')} 25 Dec 2026</p></div>
          <div className="flex gap-2">
            {run.step > 1 && run.status !== 'paid' && <Button onClick={() => setRunStep(run.step - 1)}><ArrowLeft />{L('Dib', 'Back')}</Button>}
            {run.step < 3 && <Button variant="primary" onClick={() => { setRunStep(run.step + 1); toast.success(run.step === 1 ? L('U gudbiyay hubinta', 'Moved to verification') : L('U diray ansixin', 'Sent for approval'), { description: run.id }) }}>{run.step === 1 ? L('U gudbi hubinta', 'Submit for review') : L('Hubi & u dir ansixin', 'Verify & send for approval')}<ArrowRight /></Button>}
            {run.step === 3 && run.status !== 'paid' && <Button variant="primary" onClick={() => setPayOpen(true)}><Send />{L('Bixi mushaharka', 'Pay payroll')}</Button>}
            {run.status === 'paid' && <Badge tone="success" className="!px-3 !py-1.5 !text-sm"><CheckCircle2 className="size-4" />{L('La bixiyay', 'Paid')} {run.paidOn}</Badge>}
          </div>
        </div>
        <div className="relative mt-6 grid grid-cols-2 gap-3 md:grid-cols-4" style={{ perspective: 900 }}>
          {STEPS.map((s, i) => {
            const n = i + 1, done = stepDone > n || (run.status === 'paid'), cur = stepDone === n
            return (
              <motion.div key={s.en} initial={{ rotateX: -40, opacity: 0 }} animate={{ rotateX: 0, opacity: 1, y: cur ? -4 : 0 }} transition={{ delay: i * 0.08 }} className={cn('relative rounded-2xl border p-4', cur ? 'border-accent/60 bg-accent/10 shadow-[0_10px_30px_-10px_rgba(252,131,33,.6)]' : done ? 'border-success/30 bg-success/8' : 'border-line bg-surface-3/60')}>
                <div className="flex items-center gap-3"><div className={cn('cube size-10 [&_svg]:size-4', done ? 'c-success' : cur ? '' : 'opacity-50')}>{done ? <CheckCircle2 /> : <s.icon />}</div><div><div className="text-[10px] font-bold uppercase tracking-wider text-muted">{L('Tallaabo', 'Step')} {n}</div><div className="font-display font-semibold">{L(s.so, s.en)}</div></div></div>
                <p className="mt-2 text-[11px] text-muted">{L(s.d.so, s.d.en)}</p>
                {i < 3 && <div className="absolute -right-2 top-1/2 z-10 hidden size-4 -translate-y-1/2 rotate-45 border-r border-t border-line-strong bg-bg md:block" />}
              </motion.div>
            )
          })}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard index={0} label={L('Mushaharka guud', 'Gross pay')} value={gross} format={(n) => fmtUSD(n)} icon={<Banknote />} />
        <KpiCard index={1} label={L('Ka-jarid & horumarin', 'Deductions & advances')} value={ded} format={(n) => fmtUSD(n)} icon={<Calculator />} tone="c-danger" />
        <KpiCard index={2} label={L('Mushaharka saafiga', 'Net pay')} value={net} format={(n) => fmtUSD(n)} icon={<Wallet />} tone="c-success" delta={+(((net / PAY_HISTORY[0]!.net) - 1) * 100).toFixed(1)} />
        <KpiCard index={3} label={L('Shaqaalaha', 'Employees')} value={payLines.length} icon={<Users />} tone="c-info" foot={<span>{byMethod.map((m) => `${m.m.toUpperCase()} ${m.n}`).join(' · ')}</span>} />
      </div>

      <div className="slab overflow-hidden !p-0">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line p-4">
          <h3 className="font-display text-lg font-semibold">{L('Diiwaanka mushaharka', 'Payroll register')}</h3>
          {editable ? <Badge tone="warning">{L('Wax ka beddel waa furan yahay', 'Editable — step 1')}</Badge> : <Badge tone="neutral">{L('Quful', 'Locked')}</Badge>}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-sm">
            <thead className="bg-surface-3/80"><tr className="text-[10px] font-bold uppercase tracking-[.12em] text-muted">{[L('Shaqaale', 'Employee'), L('Mushahar', 'Base'), L('Gunno', 'Allow.'), L('Saacado+', 'Overtime'), 'Bonus', L('Horumarin', 'Advance'), L('Maqnaansho', 'Absent d'), L('Saafi', 'Net'), L('Hab', 'Via'), ''].map((h, i) => <th key={h} className={cn('px-3 py-3', i === 0 ? 'text-left' : 'text-right')}>{h}</th>)}</tr></thead>
            <tbody>
              {payLines.map((l, i) => (
                <motion.tr key={l.empId} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.02 }} className="border-t border-line hover:bg-surface-3/60">
                  <td className="px-3 py-2"><div className="flex items-center gap-2.5"><Avatar name={l.name} hue={l.hue} size={30} /><div><div className="font-medium">{l.name}</div><div className="text-[10px] text-muted">{lang === 'so' ? roleMeta[l.role].so : roleMeta[l.role].label} · {branchName(l.branch)}</div></div></div></td>
                  <td className="mono px-3 text-right text-xs">{fmtUSD(l.base)}</td>
                  <td className="px-3 text-right"><Num l={l} k="allowance" /></td>
                  <td className="px-3 text-right"><Num l={l} k="overtime" /></td>
                  <td className="px-3 text-right"><Num l={l} k="bonus" /></td>
                  <td className="px-3 text-right text-danger"><Num l={l} k="advance" /></td>
                  <td className="px-3 text-right"><Num l={l} k="absentDays" /></td>
                  <td className="mono px-3 text-right font-bold">{fmtUSD(l.net)}</td>
                  <td className="px-3 text-right"><Badge tone={l.method === 'bank' ? 'info' : l.method === 'zaad' ? 'success' : 'brand'}>{l.method.toUpperCase()}</Badge></td>
                  <td className="px-3 text-right"><Button size="icon-sm" variant="ghost" onClick={() => setSlip(l)}><FileText /></Button></td>
                </motion.tr>
              ))}
            </tbody>
            <tfoot><tr className="border-t-2 border-line-strong bg-surface-3/60 font-bold"><td className="px-3 py-3">{L('Wadarta', 'Total')}</td><td className="mono px-3 text-right text-xs">{fmtUSD(payLines.reduce((a, l) => a + l.base, 0))}</td><td colSpan={5} /><td className="mono px-3 text-right">{fmtUSD(net)}</td><td colSpan={2} /></tr></tfoot>
          </table>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <Card>
          <CardHeader title={L('Doorarka', 'Net by role')} icon={<Users />} />
          <div className="flex justify-center"><Donut3D data={byRole} size={210} center={<span className="mono">{fmtCompact(net)}</span>} sub={L('saafi', 'net')} /></div>
          <div className="mt-3 grid grid-cols-2 gap-1.5">{byRole.map((r) => <div key={r.label} className="flex items-center gap-1.5 text-[11px]"><span className="size-2 rounded-full" style={{ background: r.color }} /><span className="flex-1 truncate">{r.label}</span><span className="mono">{fmtCompact(r.value)}</span></div>)}</div>
        </Card>
        <Card className="xl:col-span-2">
          <CardHeader title={L('Taariikhda mushaharka', 'Payroll history')} subtitle={L('6-dii bilood ee u dambeeyay', 'Last 6 runs')} icon={<History />} />
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={hist} margin={{ top: 6, right: 4, left: -10, bottom: 0 }}>
              <defs><linearGradient id="pr-net" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FC8321" /><stop offset="1" stopColor="#BC0007" /></linearGradient></defs>
              <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
              <XAxis dataKey="p" tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)', fontSize: 11 }} />
              <YAxis tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)', fontSize: 11 }} tickFormatter={(v) => `${(v / 1000).toFixed(1)}k`} />
              <Tooltip content={<ChartTooltip money />} cursor={{ fill: 'rgba(252,131,33,.06)' }} />
              <Bar dataKey="net" name={L('Saafi', 'Net pay')} fill="url(#pr-net)" radius={[4, 4, 0, 0]} maxBarSize={36} />
            </BarChart>
          </ResponsiveContainer>
          <div className="mt-3 grid gap-2 sm:grid-cols-3">{PAY_HISTORY.slice(0, 3).map((h) => <div key={h.id} className="flex items-center justify-between rounded-xl bg-surface-3 px-3 py-2 text-xs"><span><b className="mono">{h.id}</b> · {h.period}</span><span className="mono font-semibold">{fmtUSD(h.net)}</span></div>)}</div>
        </Card>
      </div>

      <PayslipDialog line={slip} period={run.period} runId={run.id} onClose={() => setSlip(null)} />
      <Dialog open={payOpen} onOpenChange={setPayOpen} icon={<Send className="size-5" />} title={L('Bixi mushaharka', 'Pay payroll')} description={`${run.period} · ${fmtUSD(net)} · ${payLines.length} ${L('shaqaale', 'employees')}`}
        footer={<><Button onClick={() => setPayOpen(false)}>{L('Jooji', 'Cancel')}</Button><Button variant="primary" onClick={() => { payRun(payAcc); setPayOpen(false); toast.success(L('Mushaharka waa la bixiyay 🎉', 'Payroll paid 🎉'), { description: L('Journal waa la dhajiyay · payslips WhatsApp ayaa loo diray', 'Journal posted · payslips sent on WhatsApp') }) }}><CheckCircle2 />{L('Xaqiiji bixinta', 'Confirm payment')}</Button></>}>
        <div className="space-y-3">
          {byMethod.filter((m) => m.n).map((m) => <div key={m.m} className="flex items-center justify-between rounded-xl bg-surface-3 px-3 py-2.5 text-sm"><span className="font-semibold">{m.m === 'bank' ? 'Premier Bank batch' : m.m.toUpperCase()} · {m.n}</span><span className="mono font-bold">{fmtUSD(m.v)}</span></div>)}
          <Field label={L('Laga bixinayo', 'Fund from')}><AccountSelect value={payAcc} onChange={setPayAcc} filter={(a) => a.parent === '1001'} /></Field>
          <p className="rounded-xl border border-line p-3 text-xs text-muted">Journal: Dr 6020 Salaries · Cr 1150 Staff advances · Cr {payAcc}</p>
        </div>
      </Dialog>
    </div>
  )
}

function PayslipDialog({ line, period, runId, onClose }: { line: PayLine | null; period: string; runId: string; onClose: () => void }) {
  const L = useL()
  const ref = useRef<HTMLDivElement>(null)
  const print = useReactToPrint({ contentRef: ref, documentTitle: `Payslip-${line?.empId}-${period}` })
  if (!line) return <Dialog open={false} onOpenChange={onClose} title="" />
  const earn: [string, number][] = [[L('Mushaharka asalka', 'Basic salary'), line.base], [L('Gunno', 'Allowance'), line.allowance], [L('Saacado dheeri', 'Overtime'), line.overtime], ['Bonus', line.bonus]]
  const deds: [string, number][] = [[L('Horumarin', 'Salary advance'), line.advance], [`${L('Maqnaansho', 'Absence')} (${line.absentDays}d)`, line.deduction]]
  return (
    <Dialog open onOpenChange={(v) => !v && onClose()} icon={<FileText className="size-5" />} title="Payslip" description={`${line.name} · ${period}`} className="max-w-2xl"
      footer={<><Button onClick={() => { const msg = encodeURIComponent(`SomBill ERP Payslip\nEmployee: ${line.name}\nBase: ${fmtUSD(line.base)}\nNet Pay: ${fmtUSD(line.net)}`); window.open(`https://wa.me/252638486667?text=${msg}`, '_blank', 'noopener,noreferrer'); toast.success(L('Payslip WhatsApp waa la furay', 'Payslip opened in WhatsApp'), { description: line.name }) }}><MessageCircle />WhatsApp</Button><Button variant="primary" onClick={() => print()}><Printer />{L('Daabac', 'Print')}</Button></>}>
      <div ref={ref} className="rounded-2xl bg-white p-6 text-[#1C0F0C]">
        <div className="flex items-start justify-between border-b-4 border-[#BC0007] pb-3">
          <div><div className="font-display text-2xl font-extrabold">Som<span className="text-[#FC8321]">Bill</span></div><div className="text-[10px] text-[#8A706A]">Hodan Fashion & Footwear · Hodan Trading Co. Ltd</div></div>
          <div className="text-right"><div className="font-display text-lg font-bold">PAYSLIP</div><div className="mono text-xs text-[#8A706A]">{runId} · {period}</div></div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
          <div><div className="text-[#8A706A]">{L('Shaqaale', 'Employee')}</div><div className="font-bold">{line.name} · <span className="mono">{line.empId}</span></div></div>
          <div className="text-right"><div className="text-[#8A706A]">{L('Door / laan', 'Role / branch')}</div><div className="font-bold">{roleMeta[line.role].label} · {branchName(line.branch)}</div></div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-4 text-xs">
          <div><div className="mb-1 font-bold uppercase tracking-wider text-[#0F9D6B]">{L('Dakhli', 'Earnings')}</div>{earn.map(([k, v]) => <div key={k} className="flex justify-between border-b border-[#eee] py-1"><span>{k}</span><span className="mono">{fmtUSD(v, 2)}</span></div>)}</div>
          <div><div className="mb-1 font-bold uppercase tracking-wider text-[#D21F3C]">{L('Ka-jarid', 'Deductions')}</div>{deds.map(([k, v]) => <div key={k} className="flex justify-between border-b border-[#eee] py-1"><span>{k}</span><span className="mono">{fmtUSD(v, 2)}</span></div>)}</div>
        </div>
        <div className="mt-5 flex items-center justify-between rounded-xl bg-gradient-to-r from-[#BC0007] to-[#FC8321] p-4 text-white"><span className="font-bold uppercase tracking-wider">{L('Mushaharka saafiga', 'Net pay')}</span><span className="mono text-2xl font-black">{fmtUSD(line.net, 2)}</span></div>
        <div className="mt-3 flex justify-between text-[10px] text-[#8A706A]"><span>{L('Lagu bixiyay', 'Paid via')} {line.method.toUpperCase()}</span><span>{L('Diyaariyay', 'Prepared by')} {ME.name}</span></div>
      </div>
    </Dialog>
  )
}
