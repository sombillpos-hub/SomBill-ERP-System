import { useState } from 'react'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { UserCog, Users, Banknote, CalendarCheck, FileText, Play, Check, Printer, MessageCircle, Gift, MinusCircle } from 'lucide-react'
import { Card, CardHeader, KpiCard, PageHeader, Tilt3D } from '@manager/components/three'
import { Avatar, Badge, Button, Input, PillTabs, StatusBadge } from '@manager/components/ui/primitives'
import { Dialog } from '@manager/components/ui/overlays'
import { useL, useT } from '@manager/i18n'
import { exportLuxuryPDF } from '@/lib/export-engine'
import { attendance, branchName, employees, payrollRuns as seed, roleMeta, type Employee } from '@manager/data/mock'
import { cn, fmtUSD } from '@manager/lib/utils'

const ATT = { present: 'bg-success/70', late: 'bg-warning/80', absent: 'bg-danger/80', off: 'bg-surface-3' }

export default function HrPayrollPage() {
  const L = useL()
  const t = useT()
  const [tab, setTab] = useState<'payroll' | 'staff' | 'attendance'>('payroll')
  const [runs, setRuns] = useState(seed)
  const [adj, setAdj] = useState<Record<string, { bonus: number; ded: number }>>({ 'E-105': { bonus: 50, ded: 0 }, 'E-107': { bonus: 0, ded: 20 } })
  const [slip, setSlip] = useState<Employee | null>(null)
  const draft = runs[0]!
  const active = employees.filter((e) => e.status !== 'disabled')
  const gross = active.reduce((a, e) => a + e.salary, 0)
  const bon = Object.values(adj).reduce((a, x) => a + x.bonus, 0)
  const ded = Object.values(adj).reduce((a, x) => a + x.ded, 0)

  const step = (s: 'approved' | 'paid') => {
    setRuns((r) => r.map((x, i) => (i === 0 ? { ...x, status: s, bonuses: bon, deductions: ded, net: gross + bon - ded, paidOn: s === 'paid' ? '2026-12-18' : undefined } : x)))
    toast.success(s === 'approved' ? L('Mushaharka waa la ansixiyay', 'Payroll approved') : L(`${fmtUSD(gross + bon - ded)} waa la bixiyay · ${active.length} payslip WhatsApp ayaa loo diray`, `${fmtUSD(gross + bon - ded)} paid · ${active.length} payslips sent via WhatsApp`))
  }

  return (
    <div className="space-y-6">
      <PageHeader crumbs={['Manager', t('g.finance'), t('nav.hr')]} title={t('nav.hr')} icon={<UserCog />}
        subtitle={L('Diiwaanka shaqaalaha, imaanshaha, mushaharka bisha (Payroll Runs) iyo payslips.', 'Staff records, attendance, monthly payroll runs and payslips.')} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard index={0} label={L('Shaqaale', 'Employees')} value={employees.length} icon={<Users />} foot={`${employees.filter((e) => e.status === 'on_leave').length} ${L('fasax', 'on leave')}`} />
        <KpiCard index={1} label={L('Mushaharka bisha', 'Monthly payroll')} value={gross} format={(n) => fmtUSD(n)} tone="c-success" icon={<Banknote />} />
        <KpiCard index={2} label={L('Imaanshaha', 'Attendance rate')} value={94.6} format={(n) => `${n.toFixed(1)}%`} tone="c-info" icon={<CalendarCheck />} />
        <KpiCard index={3} label={L('Celceliska mushaharka', 'Avg salary')} value={gross / active.length} format={(n) => fmtUSD(n)} tone="c-violet" icon={<UserCog />} />
      </div>

      <PillTabs id="hr" value={tab} onChange={setTab} items={[{ value: 'payroll', label: 'Payroll', icon: <Banknote /> }, { value: 'staff', label: L('Shaqaalaha', 'Staff directory'), icon: <Users /> }, { value: 'attendance', label: L('Imaanshaha', 'Attendance'), icon: <CalendarCheck /> }]} />

      <motion.div key={tab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        {tab === 'payroll' && (
          <div className="grid gap-5 xl:grid-cols-[1.6fr_1fr]">
            <Card className="beam !p-0">
              <div className="flex flex-wrap items-center gap-3 border-b border-line p-5">
                <div className="cube size-12"><Banknote className="size-5" /></div>
                <div className="flex-1"><div className="font-display text-xl font-bold">Payroll · {draft.period}</div><div className="text-xs text-muted">{draft.id} · {active.length} {L('shaqaale', 'employees')}</div></div>
                <StatusBadge status={draft.status} />
              </div>
              <div className="flex items-center gap-2 px-5 py-4">
                {(['draft', 'approved', 'paid'] as const).map((s, i) => { const reached = ['draft', 'approved', 'paid'].indexOf(draft.status) >= i; return (
                  <div key={s} className="flex flex-1 items-center gap-2"><div className={cn('grid size-8 place-items-center rounded-full text-xs font-bold', reached ? 'btn-3d' : 'bg-surface-3 text-muted')}>{i + 1}</div><span className={cn('text-xs font-semibold capitalize', !reached && 'text-muted')}>{s}</span>{i < 2 && <div className={cn('h-0.5 flex-1 rounded', reached ? 'bg-accent' : 'bg-line')} />}</div>
                ) })}
              </div>
              <div className="max-h-[420px] overflow-y-auto">
                <table className="w-full text-sm">
                  <thead className="sticky top-0 bg-surface-2"><tr className="text-left text-[11px] uppercase tracking-wider text-muted"><th className="px-5 py-2">{L('Shaqaale', 'Employee')}</th><th>{L('Mushahar', 'Base')}</th><th>{L('Gunno', 'Bonus')}</th><th>{L('Jarid', 'Deduction')}</th><th className="text-right">Net</th><th className="px-5" /></tr></thead>
                  <tbody>{active.map((e) => { const a = adj[e.id] ?? { bonus: 0, ded: 0 }; return (
                    <tr key={e.id} className="border-t border-line hover:bg-surface-3/40">
                      <td className="px-5 py-2"><div className="flex items-center gap-2"><Avatar name={e.name} hue={e.hue} size={30} /><div><div className="text-sm font-semibold">{e.name}</div><div className="text-[10px] text-muted">{L(roleMeta[e.role].so, roleMeta[e.role].label)} · {branchName(e.branch)}</div></div></div></td>
                      <td className="mono">{fmtUSD(e.salary)}</td>
                      <td><Input type="number" className="w-20" value={a.bonus} disabled={draft.status !== 'draft'} onChange={(ev) => setAdj({ ...adj, [e.id]: { ...a, bonus: Number(ev.target.value) } })} /></td>
                      <td><Input type="number" className="w-20" value={a.ded} disabled={draft.status !== 'draft'} onChange={(ev) => setAdj({ ...adj, [e.id]: { ...a, ded: Number(ev.target.value) } })} /></td>
                      <td className="mono text-right font-bold">{fmtUSD(e.salary + a.bonus - a.ded)}</td>
                      <td className="px-5 text-right"><Button size="icon-sm" variant="ghost" onClick={() => setSlip(e)}><FileText /></Button></td>
                    </tr>
                  ) })}</tbody>
                </table>
              </div>
              <div className="flex flex-wrap items-center gap-4 border-t border-line p-5">
                <div className="mono text-sm"><span className="text-muted">Gross</span> <b>{fmtUSD(gross)}</b> · <span className="text-success"><Gift className="inline size-3" /> +{fmtUSD(bon)}</span> · <span className="text-danger"><MinusCircle className="inline size-3" /> -{fmtUSD(ded)}</span></div>
                <div className="ml-auto flex items-center gap-3"><span className="mono text-2xl font-black text-gradient">{fmtUSD(gross + bon - ded)}</span>
                  {draft.status === 'draft' && <Button variant="primary" onClick={() => step('approved')}><Check />{L('Ansixi', 'Approve')}</Button>}
                  {draft.status === 'approved' && <Button variant="primary" onClick={() => step('paid')}><Play />{L('Bixi hadda', 'Pay now')}</Button>}
                  {draft.status === 'paid' && <Badge tone="success" dot>{L('La bixiyay', 'Paid')} ✓</Badge>}
                </div>
              </div>
            </Card>
            <Card>
              <CardHeader icon={<CalendarCheck />} title={L('Taariikhda mushaharka', 'Payroll history')} />
              <div className="space-y-2">
                {runs.map((r, i) => (
                  <motion.div key={r.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }} className="slab-flat flex items-center gap-3 p-3">
                    <div className="grid size-10 place-items-center rounded-xl bg-surface-2 text-center leading-none"><div><div className="text-[9px] font-bold uppercase text-accent">{r.period.slice(0, 3)}</div><div className="mono text-xs font-bold">{r.period.slice(-2)}</div></div></div>
                    <div className="flex-1"><div className="text-sm font-semibold">{r.period}</div><div className="text-[11px] text-muted">{r.employees} {L('shaqaale', 'staff')}{r.paidOn ? ` · ${r.paidOn}` : ''}</div></div>
                    <div className="text-right"><div className="mono text-sm font-bold">{fmtUSD(r.net)}</div><StatusBadge status={r.status} /></div>
                  </motion.div>
                ))}
              </div>
            </Card>
          </div>
        )}

        {tab === 'staff' && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {employees.map((e, i) => (
              <motion.div key={e.id} initial={{ opacity: 0, rotateY: -30 }} animate={{ opacity: 1, rotateY: 0 }} transition={{ delay: i * 0.03 }} style={{ transformPerspective: 900 }}>
                <Tilt3D max={10}>
                  <div className="slab relative h-full overflow-hidden p-5 text-center">
                    <div className="absolute inset-x-0 top-0 h-16 opacity-60" style={{ background: `linear-gradient(180deg, hsl(${e.hue} 90% 50% / .45), transparent)` }} />
                    <div className="relative" style={{ transform: 'translateZ(40px)' }}><Avatar name={e.name} hue={e.hue} size={64} className="mx-auto !rounded-2xl" /></div>
                    <div className="relative mt-3 font-display font-semibold">{e.name}</div>
                    <Badge tone={roleMeta[e.role].tone} className="mt-1">{L(roleMeta[e.role].so, roleMeta[e.role].label)}</Badge>
                    <div className="mt-3 grid grid-cols-2 gap-2 text-xs"><div className="slab-flat p-2"><div className="text-muted">{L('Laan', 'Branch')}</div><div className="truncate font-semibold">{branchName(e.branch)}</div></div><div className="slab-flat p-2"><div className="text-muted">{L('Mushahar', 'Salary')}</div><div className="mono font-bold">{fmtUSD(e.salary)}</div></div></div>
                    <div className="mt-3 flex items-center justify-between text-[11px] text-muted"><span>{L('Ku biiray', 'Joined')} {e.joined}</span><StatusBadge status={e.status} /></div>
                  </div>
                </Tilt3D>
              </motion.div>
            ))}
          </div>
        )}

        {tab === 'attendance' && (
          <Card>
            <CardHeader icon={<CalendarCheck />} title={L('Imaanshaha December', 'December attendance')} action={<div className="flex gap-3 text-[11px]">{Object.entries(ATT).map(([k, c]) => <span key={k} className="flex items-center gap-1 capitalize"><span className={cn('size-3 rounded', c)} />{k}</span>)}</div>} />
            <div className="overflow-x-auto">
              <table className="text-xs"><thead><tr><th className="sticky left-0 bg-surface-2 px-2 text-left text-muted" />{Array.from({ length: 24 }).map((_, d) => <th key={d} className="mono px-0.5 pb-2 text-[10px] font-normal text-muted">{d + 1}</th>)}<th className="px-2 text-muted">%</th></tr></thead>
                <tbody>{employees.map((e, i) => { const row = attendance[i]!.days; const pct = Math.round((row.filter((d) => d === 'present' || d === 'late').length / row.filter((d) => d !== 'off').length) * 100); return (
                  <tr key={e.id}><td className="sticky left-0 bg-surface-2 py-1 pr-3"><div className="flex items-center gap-2 whitespace-nowrap"><Avatar name={e.name} hue={e.hue} size={22} />{e.name}</div></td>
                    {row.map((d, k) => <td key={k} className="p-0.5"><motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: (i * 24 + k) * 0.002 }} className={cn('size-5 rounded-[5px] shadow-[inset_0_1px_0_rgba(255,255,255,.25)]', ATT[d])} title={d} /></td>)}
                    <td className={cn('mono px-2 font-bold', pct < 90 ? 'text-warning' : 'text-success')}>{pct}</td></tr>
                ) })}</tbody></table>
            </div>
          </Card>
        )}
      </motion.div>

      <Dialog open={!!slip} onOpenChange={(v) => !v && setSlip(null)} icon={<FileText className="size-5" />} title="Payslip" description={`${slip?.name} · ${draft.period}`}
        footer={<><Button onClick={() => { if (!slip) return; void exportLuxuryPDF({ title: `Payslip — ${slip.name}`, subtitle: `${slip.role} · Base ${fmtUSD(slip.salary)}`, columns: ['Component', 'Amount (USD)'], rows: [['Base Salary', slip.salary], ['Tax / Deductions', 0]], totals: ['Net Pay', slip.salary] }, `Payslip-${slip.name.replace(/\s+/g, '-')}`); toast.success('Payslip PDF downloaded') }}><Printer />PDF</Button><Button variant="primary" onClick={() => { if (!slip) return; const msg = encodeURIComponent(`SomBill ERP Payslip\nEmployee: ${slip.name} (${slip.role})\nNet Salary: ${fmtUSD(slip.salary)}`); window.open(`https://wa.me/252638486667?text=${msg}`, '_blank', 'noopener,noreferrer'); toast.success(L('Payslip WhatsApp ayaa la furay', 'Payslip opened in WhatsApp')); setSlip(null) }}><MessageCircle />WhatsApp</Button></>}>
        {slip && (() => { const a = adj[slip.id] ?? { bonus: 0, ded: 0 }; return (
          <div className="rounded-2xl bg-white p-5 font-mono text-xs text-neutral-800">
            <div className="flex justify-between border-b pb-2"><b className="text-[#BC0007]">HODAN FASHION</b><span>{draft.id}</span></div>
            <div className="mt-2 grid grid-cols-2 gap-1"><span>Name: <b>{slip.name}</b></span><span>ID: {slip.id}</span><span>Role: {roleMeta[slip.role].label}</span><span>Branch: {branchName(slip.branch)}</span></div>
            <div className="mt-3 space-y-1 border-t pt-2"><div className="flex justify-between"><span>Basic salary</span><span>{slip.salary.toFixed(2)}</span></div><div className="flex justify-between text-green-700"><span>Bonus / overtime</span><span>+{a.bonus.toFixed(2)}</span></div><div className="flex justify-between text-red-700"><span>Deductions / advance</span><span>-{a.ded.toFixed(2)}</span></div></div>
            <div className="mt-2 flex justify-between border-t pt-2 text-sm font-black"><span>NET PAY (USD)</span><span>{(slip.salary + a.bonus - a.ded).toFixed(2)}</span></div>
            <div className="mt-2 text-[10px] text-neutral-500">Paid via EVC Plus · {slip.phone}</div>
          </div>
        ) })()}
      </Dialog>
    </div>
  )
}
