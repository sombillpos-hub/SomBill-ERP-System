import { useState } from 'react'
import { useNavigate } from 'react-router'
import { motion, AnimatePresence } from 'framer-motion'
import { toast } from 'sonner'
import { LockKeyhole, CheckCircle2, Circle, ArrowRight, Cpu, Lock, CalendarCheck, AlertTriangle, ShieldCheck } from 'lucide-react'
import { Card, CardHeader, PageHeader } from '@accountant/components/three'
import { VaultDoor } from '@accountant/components/three/acct'
import { Avatar, Badge, Button } from '@accountant/components/ui/primitives'
import { Dialog } from '@accountant/components/ui/overlays'
import { useAcct } from '@accountant/store/acct'
import { useUI } from '@accountant/store/ui'
import { CLOSED_PERIODS, MONTHS, MONTHS_SO, typeTotal } from '@accountant/data/acct'
import { useT, useL } from '@accountant/i18n'
import { cn, fmtUSD } from '@accountant/lib/utils'

export default function PeriodClosePage() {
  const t = useT()
  const L = useL()
  const nav = useNavigate()
  const lang = useUI((s) => s.lang)
  const { close, toggleTask, closedDec, closePeriod, accounts, journals } = useAcct()
  const [confirm, setConfirm] = useState(false)
  const done = close.filter((c) => c.done).length
  const pct = closedDec ? 100 : Math.round((done / close.length) * 100)
  const ready = done === close.length
  const openJ = journals.filter((j) => j.status === 'draft' || j.status === 'pending_approval').length
  const net = typeTotal(accounts, 'revenue') - typeTotal(accounts, 'expense')
  return (
    <div className="space-y-5">
      <PageHeader crumbs={[L('Xisaabiye', 'Accountant'), t('g.statements'), t('nav.close')]} title={t('nav.close')} icon={<LockKeyhole />}
        subtitle={L('Liiska hubinta xiritaanka bisha — marka dhammaan la dhammeeyo, muddada waa la quflayaa si aan wax journal ah loogu dari karin.', 'Month-end close checklist — once complete, the period is locked so no journal can be posted into it.')} />

      <div className="grid gap-5 xl:grid-cols-[420px_1fr]">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="slab beam relative flex flex-col items-center overflow-hidden p-8 text-center">
          <div className="pointer-events-none absolute inset-0" style={{ background: closedDec ? 'radial-gradient(70% 80% at 50% 30%, rgba(34,211,154,.25), transparent 60%)' : 'radial-gradient(70% 80% at 50% 30%, rgba(233,67,18,.3), transparent 60%)' }} />
          <Badge tone={closedDec ? 'success' : 'warning'} className="relative">{closedDec ? <Lock className="size-3" /> : <CalendarCheck className="size-3" />}{L('Disembar 2026', 'December 2026')}</Badge>
          <div className="relative my-6"><VaultDoor progress={pct} locked={closedDec} size={250} /></div>
          <div className="relative mono text-4xl font-black">{pct}%</div>
          <div className="relative text-sm text-muted">{closedDec ? L('Muddada waa la quflay 🔒 — Janaayo 2027 waa furan', 'Period locked 🔒 — January 2027 is now open') : `${done}/${close.length} ${L('hawl ayaa dhammaatay', 'tasks complete')}`}</div>
          {!closedDec && <Button variant="primary" size="lg" className="relative mt-6 w-full" onClick={() => setConfirm(true)}><LockKeyhole />{L('Xir & qufl Disembar', 'Close & lock December')}</Button>}
          <div className="relative mt-5 grid w-full grid-cols-2 gap-2 text-left">
            <div className="rounded-xl bg-surface-3 p-3"><div className="text-[10px] font-bold uppercase tracking-wider text-muted">{L('Faa’iido YTD', 'YTD net profit')}</div><div className="mono font-bold text-success">{fmtUSD(net)}</div></div>
            <div className="rounded-xl bg-surface-3 p-3"><div className="text-[10px] font-bold uppercase tracking-wider text-muted">{L('Journal furan', 'Open journals')}</div><div className={cn('mono font-bold', openJ ? 'text-warning' : 'text-success')}>{openJ}</div></div>
          </div>
        </motion.div>

        <div className="space-y-5">
          <Card>
            <CardHeader title={L('Liiska hubinta', 'Close checklist')} subtitle={L('Guji si aad u calaamadeyso · fallaarta si aad u tagto', 'Tick to complete · arrow to jump to the task')} icon={<CheckCircle2 />} />
            <div className="space-y-2" style={{ perspective: 1000 }}>
              <AnimatePresence initial={false}>
                {close.map((c, i) => (
                  <motion.div key={c.id} layout initial={{ opacity: 0, rotateX: -40 }} animate={{ opacity: 1, rotateX: 0 }} transition={{ delay: i * 0.04 }}
                    className={cn('flex items-center gap-3 rounded-2xl border p-3 transition', c.done ? 'border-success/25 bg-success/5' : 'border-line bg-surface-3/60 hover:border-accent/40')}>
                    <button disabled={closedDec || c.auto} onClick={() => toggleTask(c.id)} className="cursor-pointer disabled:cursor-default">
                      <motion.span key={String(c.done)} initial={{ scale: 0.4, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} className={cn('grid size-8 place-items-center rounded-xl', c.done ? 'bg-success text-white shadow-[0_2px_0_#0a6a49]' : 'border-2 border-line-strong text-muted')}>{c.done ? <CheckCircle2 className="size-5" /> : <Circle className="size-4 opacity-0" />}</motion.span>
                    </button>
                    <div className="min-w-0 flex-1">
                      <div className={cn('text-sm font-medium', c.done && 'text-muted line-through decoration-success/50')}>{L(c.so, c.en)}</div>
                      <div className="flex items-center gap-2 text-[11px] text-muted"><Avatar name={c.owner} size={16} className="!rounded-md" />{c.owner}{c.auto && <span className="flex items-center gap-1 text-info"><Cpu className="size-3" />{L('si toos ah', 'auto-check')}</span>}</div>
                    </div>
                    {c.to && !c.done && <Button size="sm" variant="ghost" onClick={() => nav(c.to!)}>{L('Tag', 'Go')}<ArrowRight /></Button>}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </Card>
          <Card>
            <CardHeader title={L('Muddooyinka 2026', 'Fiscal periods 2026')} icon={<CalendarCheck />} />
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 xl:grid-cols-12">
              {MONTHS.map((m, i) => {
                const locked = CLOSED_PERIODS.includes(m) || (m === 'Dec' && closedDec)
                return (
                  <motion.div key={m} initial={{ rotateY: 90, opacity: 0 }} animate={{ rotateY: 0, opacity: 1 }} transition={{ delay: i * 0.04 }} style={{ transformPerspective: 600 }}
                    className={cn('flex flex-col items-center gap-1 rounded-2xl border p-3', locked ? 'border-line bg-surface-3/60 text-muted' : 'border-accent/50 bg-accent/10 text-accent shadow-[0_8px_20px_-8px_rgba(252,131,33,.6)]')}>
                    {locked ? <Lock className="size-4" /> : <LockKeyhole className="size-4" />}
                    <span className="text-xs font-bold">{lang === 'so' ? MONTHS_SO[i] : m}</span>
                    <span className="text-[9px] font-bold uppercase">{locked ? L('Xiran', 'Locked') : L('Furan', 'Open')}</span>
                  </motion.div>
                )
              })}
            </div>
          </Card>
        </div>
      </div>

      <Dialog open={confirm} onOpenChange={setConfirm} icon={<LockKeyhole className="size-5" />} title={L('Ma xiraysaa Disembar 2026?', 'Close December 2026?')}
        description={L('Muddada waa la quflayaa; isbeddel kasta wuxuu u baahan doonaa in milkiiluhu furo.', 'The period will be locked; any change will require the owner to reopen it.')}
        footer={<><Button onClick={() => setConfirm(false)}>{L('Jooji', 'Cancel')}</Button><Button variant="primary" onClick={() => { closePeriod(); setConfirm(false); toast.success(L('Disembar waa la quflay 🔒', 'December locked 🔒'), { description: L('Janaayo 2027 waa furan', 'January 2027 is now open') }) }}><Lock />{L('Qufl', 'Lock period')}</Button></>}>
        {ready ? <div className="flex items-center gap-2 rounded-xl bg-success/10 p-3 text-sm text-success"><ShieldCheck className="size-5" />{L('Dhammaan hawlaha waa dhammaadeen.', 'All checklist tasks are complete.')}</div>
          : <div className="flex items-start gap-2 rounded-xl bg-warning/10 p-3 text-sm text-warning"><AlertTriangle className="mt-0.5 size-5 shrink-0" />{L(`${close.length - done} hawl ayaan weli dhammaan. Ma hubtaa inaad xirto?`, `${close.length - done} tasks are still open. Close anyway?`)}</div>}
      </Dialog>
    </div>
  )
}
