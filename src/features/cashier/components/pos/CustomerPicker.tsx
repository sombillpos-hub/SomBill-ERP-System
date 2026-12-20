import { useState } from 'react'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { Check, Phone, Search, UserPlus, UserRound, Footprints } from 'lucide-react'
import { Dialog } from '@cashier/components/ui/overlays'
import { Avatar, Badge, Button, Input } from '@cashier/components/ui/primitives'
import { usePos } from '@cashier/store/pos'
import { useL } from '@cashier/i18n'
import { cn, fmtUSD } from '@cashier/lib/utils'

export function CustomerPicker({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const L = useL()
  const { customers, customerId, setCustomer, addCustomer } = usePos()
  const [q, setQ] = useState('')
  const [adding, setAdding] = useState(false)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('+252 61 ')
  const list = customers.filter((c) => `${c.name} ${c.phone} ${c.id}`.toLowerCase().includes(q.toLowerCase())).slice(0, 40)
  const pick = (id: string | null) => { setCustomer(id); onOpenChange(false) }
  return (
    <Dialog open={open} onOpenChange={onOpenChange} icon={<UserRound className="size-5" />} title={L('Dooro macmiil', 'Select customer')} description={L('Raadi magac ama telefoon — ama diiwaangeli macmiil cusub.', 'Search by name or phone — or register a new customer.')} className="max-w-xl">
      <div className="flex gap-2">
        <Input autoFocus icon={<Search />} className="flex-1" value={q} onChange={(e) => setQ(e.target.value)} placeholder={L('Magac, telefoon, ID…', 'Name, phone, ID…')} />
        <Button variant={adding ? 'secondary' : 'primary'} onClick={() => setAdding(!adding)}><UserPlus />{L('Cusub', 'New')}</Button>
      </div>
      {adding && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-3 grid gap-2 rounded-2xl border border-accent/30 bg-accent/5 p-3 sm:grid-cols-[1fr_1fr_auto]">
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder={L('Magaca buuxa', 'Full name')} />
          <Input icon={<Phone />} className="mono" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <Button variant="primary" disabled={name.trim().length < 3 || phone.replace(/\D/g, '').length < 9} onClick={() => {
            const c = addCustomer({ name: name.trim(), phone, type: 'retail', city: 'Mogadishu', creditLimit: 0 })
            toast.success(L('Macmiil cusub waa la diiwaangeliyay', 'New customer registered'), { description: `${c.id} · ${c.name}` })
            pick(c.id)
          }}><Check />{L('Kaydi', 'Save')}</Button>
        </motion.div>
      )}
      <div className="mt-3 max-h-[46vh] space-y-1.5 overflow-y-auto pr-1">
        <button onClick={() => pick(null)} className={cn('flex w-full items-center gap-3 rounded-xl border p-2.5 text-left cursor-pointer', !customerId ? 'border-accent/50 bg-accent/10' : 'border-line hover:bg-surface-3')}>
          <div className="cube c-info size-9 [&_svg]:size-4"><Footprints /></div>
          <div className="flex-1"><div className="text-sm font-semibold">{L('Macmiil socod (Walk-in)', 'Walk-in customer')}</div><div className="text-xs text-muted">{L('Iib degdeg ah, magac la\'aan', 'Quick sale, no name')}</div></div>
          {!customerId && <Check className="size-4 text-accent" />}
        </button>
        {list.map((c) => (
          <button key={c.id} onClick={() => pick(c.id)} className={cn('flex w-full items-center gap-3 rounded-xl border p-2.5 text-left cursor-pointer transition', customerId === c.id ? 'border-accent/50 bg-accent/10' : 'border-transparent hover:border-line hover:bg-surface-3')}>
            <Avatar name={c.name} hue={c.hue} size={36} />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2"><span className="truncate text-sm font-semibold">{c.name}</span>{c.type === 'wholesale' && <Badge tone="violet">{L('Jumlo', 'Wholesale')}</Badge>}{c.tier === 'gold' && <span>⭐</span>}</div>
              <div className="mono text-xs text-muted">{c.phone} · {c.id}</div>
            </div>
            <div className="text-right">
              {c.balance > 0 ? <div className="mono text-xs font-bold text-danger">{L('Deyn', 'Owes')} {fmtUSD(c.balance)}</div> : <div className="text-xs text-success">{L('Deyn ma laha', 'No balance')}</div>}
              {c.creditLimit > 0 && <div className="mono text-[10px] text-muted">{L('Xad', 'Limit')} {fmtUSD(c.creditLimit)}</div>}
            </div>
            {customerId === c.id && <Check className="size-4 text-accent" />}
          </button>
        ))}
      </div>
    </Dialog>
  )
}
