import { useState } from 'react'
import { useNavigate } from 'react-router'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { Download, Lock, MessageCircle, Wallet } from 'lucide-react'
import { World } from '@billing/components/layout/AppShell'
import { Button } from '@billing/components/ui/primitives'
import { PayDialog } from '@billing/components/billing/flows'
import { TENANT } from '@billing/data/billing'
import { useBilling } from '@billing/store/billing'
import { useL } from '@billing/i18n'
import { fmtUSD } from '@billing/lib/utils'

/** Full-screen lock shown when a tenant is suspended for non-payment. Data stays safe; paying restores instantly. */
export default function SuspendedPage() {
  const L = useL()
  const nav = useNavigate()
  const invoices = useBilling((s) => s.invoices)
  const pay = useBilling((s) => s.payInvoice)
  const status = useBilling((s) => s.status)
  const [open, setOpen] = useState(false)
  const due = invoices.find((i) => ['open', 'overdue', 'failed'].includes(i.status))
  return (
    <div className="relative grid min-h-screen place-items-center overflow-hidden p-4">
      <World />
      <motion.div initial={{ opacity: 0, rotateX: -30, y: 40 }} animate={{ opacity: 1, rotateX: 0, y: 0 }} transition={{ type: 'spring', stiffness: 80 }} style={{ transformPerspective: 1000 }} className="relative z-10 w-full max-w-xl">
        <div className="slab beam !rounded-[36px] p-10 text-center">
          <motion.div animate={{ rotateY: [0, 360] }} transition={{ repeat: Infinity, duration: 6, ease: 'linear' }} className="cube c-danger mx-auto size-24 [&_svg]:size-11" style={{ transformPerspective: 600 }}><Lock /></motion.div>
          <h1 className="mt-6 font-display text-3xl font-bold">{status === 'suspended' ? L('Akoonka waa la hakiyay', 'Account suspended') : L('Akoonku waa furan yahay', 'Account is active')}</h1>
          <p className="mt-2 text-sm text-muted">{L(`${TENANT.name} — biil aan la bixin ayaa jira. Xogtaadu waa ammaan; POS-ka iyo iibka ayaa xiran ilaa lacagta la bixiyo.`, `${TENANT.name} has an unpaid invoice. Your data is safe; POS and selling are locked until it's paid.`)}</p>
          {due && <div className="mx-auto mt-6 max-w-xs rounded-2xl p-4 text-white" style={{ background: 'var(--sb-gradient)' }}><div className="mono text-xs opacity-80">{due.number}</div><div className="mono text-3xl font-extrabold">{fmtUSD(due.total, 2)}</div></div>}
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {due && <Button variant="primary" size="lg" onClick={() => setOpen(true)}><Wallet />{L('Bixi & dib u fur', 'Pay & restore')}</Button>}
            <Button size="lg" onClick={() => { window.open(`https://wa.me/252638486667?text=${encodeURIComponent('Asc SomBill Support, fadlan naga caawi dib-u-furidda akoonkeenna SomBill ERP.')}`, '_blank', 'noopener,noreferrer'); toast.success(L('WhatsApp-ka taageerada waa la furay', 'Support WhatsApp opened')) }}><MessageCircle />{L('La xiriir taageerada', 'Contact support')}</Button>
            <Button size="lg" variant="ghost" onClick={() => toast(L('Dhoofinta xogta waa la bilaabay', 'Data export started'))}><Download />{L('Soo deji xogta', 'Export data')}</Button>
          </div>
          <button onClick={() => nav('/billing')} className="mt-6 text-xs text-muted underline cursor-pointer">{L('Ku noqo albaabka biilasha (akhris-kaliya)', 'Back to billing portal (read-only)')}</button>
        </div>
      </motion.div>
      {due && <PayDialog open={open} onOpenChange={setOpen} title={`${L('Bixi', 'Pay')} ${due.number}`} lines={due.lines} total={due.total} onPaid={(m) => { pay(due.id, m); toast.success(L('Akoonka waa la furay ✓', 'Account restored ✓')); setTimeout(() => nav('/billing'), 1800); return { ...due, status: 'paid', method: m } }} />}
    </div>
  )
}
