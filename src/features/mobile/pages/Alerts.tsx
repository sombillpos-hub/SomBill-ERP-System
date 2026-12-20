import * as React from 'react'
import { useNavigate } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { Siren, Boxes, Wallet, Undo2, HandCoins, Clock, Server, Target, Check, ShieldCheck } from 'lucide-react'
import { toast } from 'sonner'
import { useL } from '@mobile/i18n'
import { useApp } from '@mobile/store/app'
import { branchById, type AlertKind, type Severity } from '@mobile/data/mobile'
import { Chips, Empty } from '@mobile/components/mobile/bits'
import { cn } from '@mobile/lib/utils'

const ICON: Record<AlertKind, typeof Siren> = { stock: Boxes, cash: Wallet, refund: Undo2, debt: HandCoins, shift: Clock, system: Server, target: Target }
const TONE: Record<Severity, string> = { critical: 'c-danger', warning: 'c-warning', info: 'c-info' }

export default function AlertsPage() {
  const L = useL()
  const nav = useNavigate()
  const alerts = useApp((s) => s.alerts)
  const resolve = useApp((s) => s.resolveAlert)
  const [f, setF] = React.useState<'all' | Severity>('all')
  const list = alerts.filter((a) => f === 'all' || a.sev === f)
  const n = (s: Severity) => alerts.filter((a) => a.sev === s).length
  return (
    <div>
      <div className="mb-4 flex items-center gap-4 px-1">
        <div className="relative grid size-16 shrink-0 place-items-center">
          <span className="absolute inset-0 animate-ping rounded-full bg-danger/25" style={{ animationDuration: '2s' }} />
          <span className="cube c-danger relative size-14 !rounded-full [&_svg]:size-7"><Siren /></span>
        </div>
        <div>
          <h1 className="font-display text-[26px] font-black leading-tight tracking-tight">{L('Digniinaha', 'Alerts')}</h1>
          <p className="text-sm text-muted"><span className="font-bold text-danger">{n('critical')} {L('halis', 'critical')}</span> · {n('warning')} {L('digniin', 'warnings')} · {n('info')} {L('xog', 'info')}</p>
        </div>
      </div>
      <Chips value={f} onChange={setF} items={[{ v: 'all', label: L('Dhammaan', 'All'), n: alerts.length }, { v: 'critical', label: L('Halis', 'Critical'), n: n('critical') }, { v: 'warning', label: L('Digniin', 'Warning'), n: n('warning') }, { v: 'info', label: L('Xog', 'Info'), n: n('info') }]} />
      <div className="mt-4 space-y-3">
        <AnimatePresence initial={false}>
          {list.map((a, i) => {
            const I = ICON[a.kind]
            return (
              <motion.div key={a.id} layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0, transition: { delay: i * 0.04 } }} exit={{ opacity: 0, x: 120, height: 0, marginTop: 0, transition: { duration: 0.3 } }}
                className={cn('slab relative overflow-hidden !rounded-[22px]', a.sev === 'critical' && '!border-danger/40')}>
                {a.sev === 'critical' && <div className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-danger to-brand" />}
                <div className="flex gap-3 p-3.5">
                  <span className={cn('cube size-11 shrink-0 !rounded-2xl [&_svg]:size-5', TONE[a.sev])}><I /></span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2"><h3 className="text-sm font-bold leading-snug">{L(a.title, a.titleEn)}</h3><span className="shrink-0 text-[10px] text-muted">{a.time}</span></div>
                    <p className="mt-0.5 text-xs leading-relaxed text-fg-2">{L(a.body, a.bodyEn)}</p>
                    {a.branch && <span className="mt-1.5 inline-block rounded-full bg-surface-3 px-2 py-0.5 text-[10px] font-bold text-muted">{branchById(a.branch)?.name ?? L('Bakhaarka Dhexe', 'Central Warehouse')}</span>}
                  </div>
                </div>
                <div className="grid grid-cols-2 border-t border-line">
                  <button onClick={() => { resolve(a.id); toast.success(L('Waa la xalliyay', 'Marked resolved')) }} className="flex h-10 items-center justify-center gap-1.5 text-xs font-bold text-muted active:bg-surface-3 cursor-pointer"><Check className="size-4" />{L('Xalli', 'Resolve')}</button>
                  <button onClick={() => { if (a.to) nav(a.to); else toast(L(a.action, a.actionEn), { description: L(a.title, a.titleEn) }) }} className="flex h-10 items-center justify-center gap-1.5 border-l border-line text-xs font-bold text-accent active:bg-accent/10 cursor-pointer">{L(a.action, a.actionEn)} →</button>
                </div>
              </motion.div>
            )
          })}
        </AnimatePresence>
        {list.length === 0 && <Empty icon={<ShieldCheck />} title={L('Wax walba waa nabad ✓', 'All clear ✓')} sub={L('Ma jiro digniin firfircoon.', 'No active alerts.')} />}
      </div>
    </div>
  )
}
