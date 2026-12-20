import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Banknote, CheckCircle2, CreditCard, Plus, Smartphone, SplitSquareHorizontal, Trash2, Wallet, X } from 'lucide-react'
import { Dialog as DialogPrimitive } from 'radix-ui'
import { Badge, Button, Input, Kbd, Select } from '@cashier/components/ui/primitives'
import { payMeta, type Customer, type PayMethod } from '@cashier/data/mock'
import { SOS_RATE, type Tender } from '@cashier/data/cashier'
import { AnimatedNumber } from '@cashier/components/three'
import { useL } from '@cashier/i18n'
import { cn, fmtUSD } from '@cashier/lib/utils'

const MOBILE: { id: PayMethod; name: string; ussd: string; grad: string }[] = [
  { id: 'evc', name: 'EVC Plus', ussd: '*712*', grad: 'linear-gradient(145deg,#ff7a45,#d8170b 60%,#8f0005)' },
  { id: 'zaad', name: 'Zaad', ussd: '*220*', grad: 'linear-gradient(145deg,#8db8ff,#3d7bea 55%,#1c3f92)' },
  { id: 'edahab', name: 'eDahab', ussd: '*110*', grad: 'linear-gradient(145deg,#ffe08a,#f5a524 55%,#a35f02)' },
  { id: 'sahal', name: 'Sahal', ussd: '*828*', grad: 'linear-gradient(145deg,#c4aeff,#8a63f5 55%,#4829a0)' },
]
const r2 = (n: number) => Math.round(n * 100) / 100

export function CheckoutDialog({ open, onOpenChange, total, customer, onComplete }: { open: boolean; onOpenChange: (v: boolean) => void; total: number; customer: Customer | null; onComplete: (t: Tender[], change: number) => void }) {
  const L = useL()
  const [mode, setMode] = useState<'cash' | 'mobile' | 'split'>('cash')
  const [cur, setCur] = useState<'USD' | 'SOS'>('USD')
  const [given, setGiven] = useState('')
  const [prov, setProv] = useState<PayMethod>('evc')
  const [phone, setPhone] = useState('')
  const [push, setPush] = useState<'idle' | 'waiting' | 'ok'>('idle')
  const [ref, setRef] = useState('')
  const [split, setSplit] = useState<Tender[]>([])

  useEffect(() => {
    if (open) { setMode('cash'); setGiven(''); setCur('USD'); setPush('idle'); setPhone(customer?.phone.replace(/\s/g, '').replace('+252', '') ?? ''); setSplit([{ method: 'cash', amount: r2(total / 2) }, { method: 'evc', amount: r2(total - r2(total / 2)) }]) }
  }, [open, total, customer])

  const givenUsd = cur === 'USD' ? Number(given || 0) : Number(given || 0) / SOS_RATE
  const change = r2(Math.max(0, givenUsd - total))
  const splitSum = r2(split.reduce((a, t) => a + (t.amount || 0), 0))
  const remaining = r2(total - splitSum)
  const creditAvail = customer ? Math.max(0, customer.creditLimit - customer.balance) : 0

  const canPay = mode === 'cash' ? givenUsd >= total - 0.001 : mode === 'mobile' ? push === 'ok' : Math.abs(remaining) < 0.01 && split.every((t) => t.amount > 0) && (!split.some((t) => t.method === 'credit') || (customer && split.filter((t) => t.method === 'credit').reduce((a, t) => a + t.amount, 0) <= creditAvail))
  const pay = () => {
    if (!canPay) return
    if (mode === 'cash') onComplete([{ method: 'cash', amount: total }], change)
    else if (mode === 'mobile') onComplete([{ method: prov, amount: total, phone, ref }], 0)
    else onComplete(split.map((t) => (t.method !== 'cash' && t.method !== 'credit' ? { ...t, ref: `TX${Math.floor(1e7 + Math.random() * 9e7)}` } : t)), 0)
  }
  useEffect(() => {
    if (!open) return
    const k = (e: KeyboardEvent) => { if (e.key === 'Enter' && (e.target as HTMLElement).tagName !== 'BUTTON') { e.preventDefault(); pay() } if (e.key === 'F8') { e.preventDefault(); pay() } }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  })
  const sendPush = () => {
    setPush('waiting')
    setTimeout(() => { setRef(`TX${Math.floor(1e7 + Math.random() * 9e7)}`); setPush('ok') }, 2400)
  }
  const quick = cur === 'USD' ? Array.from(new Set([total, Math.ceil(total / 5) * 5, Math.ceil(total / 10) * 10, Math.ceil(total / 20) * 20, Math.ceil(total / 50) * 50, Math.ceil(total / 100) * 100])).slice(0, 6) : [Math.ceil((total * SOS_RATE) / 10000) * 10000, Math.ceil((total * SOS_RATE) / 50000) * 50000, Math.ceil((total * SOS_RATE) / 100000) * 100000]

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-md data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content className="fixed left-1/2 top-1/2 z-[61] max-h-[94vh] w-[calc(100vw-1.5rem)] max-w-4xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto outline-none data-[state=open]:animate-in data-[state=open]:zoom-in-95">
          <DialogPrimitive.Title className="sr-only">Checkout</DialogPrimitive.Title>
          <DialogPrimitive.Description className="sr-only">Take payment</DialogPrimitive.Description>
          <motion.div initial={{ rotateX: 18, y: 40 }} animate={{ rotateX: 0, y: 0 }} transition={{ type: 'spring', stiffness: 120, damping: 16 }} style={{ transformPerspective: 1400 }} className="slab beam grid !rounded-[30px] !bg-surface-2 !p-0 md:grid-cols-[1fr_300px]">
            <div className="p-6">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="font-display text-2xl font-bold">{L('Lacag-qaadasho', 'Checkout')}</h2>
                <DialogPrimitive.Close className="rounded-lg p-1.5 text-muted hover:bg-surface-3 cursor-pointer md:hidden"><X className="size-4" /></DialogPrimitive.Close>
              </div>
              <div className="mb-5 grid grid-cols-3 gap-2" style={{ perspective: 700 }}>
                {([['cash', Banknote, L('Lacag caddaan', 'Cash'), 'c-success'], ['mobile', Smartphone, 'Mobile Money', ''], ['split', SplitSquareHorizontal, L('Qaybin / Qayb', 'Split / Partial'), 'c-violet']] as const).map(([k, I, lab, tone]) => (
                  <motion.button key={k} whileHover={{ rotateX: 8, y: -2 }} onClick={() => { setMode(k); setGiven('') }} className={cn('flex flex-col items-center gap-2 rounded-2xl border p-3.5 text-sm font-bold cursor-pointer transition', mode === k ? 'border-accent bg-accent/10 shadow-[0_0_0_3px_rgba(252,131,33,.15)]' : 'border-line bg-surface-3 hover:border-line-strong')}>
                    <span className={cn('cube size-10 [&_svg]:size-5', tone)}><I /></span>{lab}
                  </motion.button>
                ))}
              </div>

              <AnimatePresence mode="wait">
                {mode === 'cash' && (
                  <motion.div key="cash" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                    <div className="flex items-center gap-2">
                      <div className="flex rounded-xl border border-line bg-surface-3 p-1">{(['USD', 'SOS'] as const).map((c) => <button key={c} onClick={() => { setCur(c); setGiven('') }} className={cn('h-8 rounded-lg px-3 text-xs font-bold cursor-pointer', cur === c ? 'bg-brand-gradient text-white' : 'text-muted')}>{c}</button>)}</div>
                      <span className="text-xs text-muted">1 USD = {SOS_RATE.toLocaleString()} SOS</span>
                    </div>
                    <div className="relative">
                      <span className="mono absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-bold text-muted">{cur === 'USD' ? '$' : 'Sh'}</span>
                      <input autoFocus inputMode="decimal" value={given} onChange={(e) => setGiven(e.target.value.replace(/[^\d.]/g, ''))} placeholder="0.00" className="mono h-20 w-full rounded-2xl border border-line bg-surface-3 pl-14 pr-4 text-4xl font-extrabold outline-none focus:border-accent/60 focus:ring-4 focus:ring-accent/10 shadow-[inset_0_3px_8px_rgba(0,0,0,.25)]" />
                    </div>
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                      {quick.map((q, i) => (
                        <motion.button whileTap={{ y: 3 }} key={q} onClick={() => setGiven(String(q))} className="mono h-12 rounded-xl border border-line bg-surface-3 text-sm font-bold cursor-pointer shadow-[0_2px_0_var(--slab-edge),0_3px_0_var(--slab-edge-2)] hover:border-accent/50">
                          {i === 0 && cur === 'USD' ? L('Sax', 'Exact') : cur === 'USD' ? `$${q}` : `${(q / 1000).toLocaleString()}k`}
                        </motion.button>
                      ))}
                    </div>
                    <div className={cn('flex items-center justify-between rounded-2xl border p-4', givenUsd >= total && given ? 'border-success/40 bg-success/10' : 'border-line bg-surface-3')}>
                      <div><div className="text-xs font-bold uppercase tracking-wider text-muted">{L('Baaqiga la celinayo', 'Change due')}</div><div className="mono text-xs text-muted">≈ {Math.round(change * SOS_RATE).toLocaleString()} SOS</div></div>
                      <div className="mono text-4xl font-extrabold text-success"><AnimatedNumber value={change} format={(n) => fmtUSD(n, 2)} duration={0.5} /></div>
                    </div>
                    {given && givenUsd < total && <div className="text-sm font-semibold text-danger">{L('Lacagta la bixiyay way ka yar tahay wadarta', 'Amount tendered is less than total')} · {fmtUSD(total - givenUsd, 2)}</div>}
                  </motion.div>
                )}
                {mode === 'mobile' && (
                  <motion.div key="mobile" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4" style={{ perspective: 700 }}>
                      {MOBILE.map((m) => (
                        <motion.button key={m.id} whileHover={{ rotateY: -10, rotateX: 6, y: -3 }} onClick={() => { setProv(m.id); setPush('idle') }} className={cn('relative h-24 overflow-hidden rounded-2xl p-3 text-left text-white cursor-pointer', prov === m.id ? 'ring-4 ring-accent/40' : 'opacity-70 hover:opacity-100')} style={{ background: m.grad, boxShadow: 'inset 0 1px 0 rgba(255,255,255,.35), 0 2px 0 rgba(0,0,0,.35), 0 4px 0 rgba(0,0,0,.25), 0 14px 24px -10px rgba(0,0,0,.6)' }}>
                          <div className="absolute -right-4 -top-4 size-16 rounded-full bg-white/15" />
                          <Wallet className="size-5 opacity-80" />
                          <div className="mt-3 font-display text-base font-bold">{m.name}</div>
                          <div className="mono text-[10px] opacity-80">{m.ussd}</div>
                          {prov === m.id && <CheckCircle2 className="absolute right-2 top-2 size-5" />}
                        </motion.button>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <Input icon={<Smartphone />} className="mono flex-1" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="61 XXX XXXX" />
                      <Button variant="primary" onClick={sendPush} disabled={phone.replace(/\D/g, '').length < 7 || push === 'waiting'}>{L('Dir codsi lacag', 'Send payment request')}</Button>
                    </div>
                    <div className="grid min-h-28 place-items-center rounded-2xl border border-line bg-surface-3 p-4">
                      {push === 'idle' && <div className="text-center text-sm text-muted">{L('Macmiilku wuxuu taleefankiisa ku heli doonaa codsi USSD si uu PIN u geliyo.', 'Customer receives a USSD prompt on their phone to enter PIN.')}</div>}
                      {push === 'waiting' && <div className="flex items-center gap-4"><div className="relative size-12"><div className="absolute inset-0 animate-spin rounded-full border-4 border-accent/20 border-t-accent" /><Smartphone className="absolute inset-0 m-auto size-5 text-accent" /></div><div><div className="font-semibold">{L('Sugaya xaqiijinta macmiilka…', 'Waiting for customer confirmation…')}</div><div className="mono text-xs text-muted">{payMeta[prov].label} · {phone} · {fmtUSD(total, 2)}</div></div></div>}
                      {push === 'ok' && <motion.div initial={{ scale: 0.6, rotateX: -60 }} animate={{ scale: 1, rotateX: 0 }} className="flex items-center gap-4"><div className="cube c-success size-12 [&_svg]:size-6"><CheckCircle2 /></div><div><div className="font-bold text-success">{L('Lacagta waa la helay ✓', 'Payment received ✓')}</div><div className="mono text-xs text-muted">{ref} · {payMeta[prov].label}</div></div></motion.div>}
                    </div>
                  </motion.div>
                )}
                {mode === 'split' && (
                  <motion.div key="split" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-3">
                    {split.map((t, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <span className="size-3 shrink-0 rounded-full" style={{ background: payMeta[t.method].color }} />
                        <Select className="w-44" value={t.method} onChange={(e) => setSplit(split.map((x, j) => (j === i ? { ...x, method: e.target.value as PayMethod } : x)))}>
                          {(['cash', 'evc', 'zaad', 'edahab', 'sahal', 'credit'] as PayMethod[]).map((m) => <option key={m} value={m} disabled={m === 'credit' && !customer}>{payMeta[m].label}</option>)}
                        </Select>
                        <Input className="mono flex-1" inputMode="decimal" value={t.amount || ''} onChange={(e) => setSplit(split.map((x, j) => (j === i ? { ...x, amount: Number(e.target.value.replace(/[^\d.]/g, '')) } : x)))} />
                        <Button size="icon" variant="ghost" onClick={() => setSplit(split.filter((_, j) => j !== i))} disabled={split.length < 2}><Trash2 /></Button>
                      </div>
                    ))}
                    <div className="flex flex-wrap gap-2">
                      <Button size="sm" onClick={() => setSplit([...split, { method: 'cash', amount: Math.max(0, remaining) }])}><Plus />{L('Hab kale', 'Add tender')}</Button>
                      {remaining > 0 && customer && creditAvail > 0 && <Button size="sm" variant="outline" onClick={() => setSplit([...split, { method: 'credit', amount: Math.min(remaining, creditAvail) }])}><CreditCard />{L('Inta hartay deyn ku qor', 'Put balance on credit')}</Button>}
                    </div>
                    <div className={cn('flex items-center justify-between rounded-2xl border p-4', Math.abs(remaining) < 0.01 ? 'border-success/40 bg-success/10' : 'border-warning/40 bg-warning/10')}>
                      <span className="text-sm font-bold">{remaining > 0 ? L('Waxaa haray', 'Remaining') : remaining < 0 ? L('Wax badan', 'Over by') : L('Waa isku dheelitiran ✓', 'Balanced ✓')}</span>
                      <span className="mono text-2xl font-extrabold">{fmtUSD(Math.abs(remaining), 2)}</span>
                    </div>
                    {!customer && <div className="text-xs text-muted">{L('Deyn (partial) waxay u baahan tahay macmiil la doortay oo leh xad deyn.', 'Credit (partial payment) needs a selected customer with a credit limit.')}</div>}
                    {customer && <div className="text-xs text-muted">{customer.name} · {L('Deyn la heli karo', 'Credit available')}: <b className="mono text-fg">{fmtUSD(creditAvail)}</b></div>}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="relative flex flex-col justify-between overflow-hidden rounded-b-[30px] border-t border-line p-6 md:rounded-b-none md:rounded-r-[30px] md:border-l md:border-t-0" style={{ background: 'linear-gradient(160deg, rgba(188,0,7,.35), rgba(252,131,33,.08) 70%)' }}>
              <div className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full blur-3xl" style={{ background: 'rgba(233,67,18,.35)' }} />
              <div className="relative">
                <div className="text-[11px] font-bold uppercase tracking-[.2em] text-muted">{L('Lacagta la bixinayo', 'Amount due')}</div>
                <div className="mono mt-1 text-5xl font-extrabold tracking-tight">{fmtUSD(total, 2)}</div>
                <div className="mono text-sm text-muted">≈ {Math.round(total * SOS_RATE).toLocaleString()} SOS</div>
                <div className="mt-5 space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-muted">{L('Macmiil', 'Customer')}</span><span className="font-semibold">{customer?.name ?? L('Socod', 'Walk-in')}</span></div>
                  {customer && customer.balance > 0 && <div className="flex justify-between"><span className="text-muted">{L('Deyn hore', 'Existing balance')}</span><span className="mono text-danger">{fmtUSD(customer.balance)}</span></div>}
                  <div className="flex justify-between"><span className="text-muted">{L('Hab', 'Method')}</span><Badge tone="brand">{mode === 'cash' ? 'Cash' : mode === 'mobile' ? payMeta[prov].label : 'Split'}</Badge></div>
                </div>
              </div>
              <div className="relative mt-8 space-y-2">
                <motion.button whileTap={{ y: 4 }} disabled={!canPay} onClick={pay} className="btn-3d flex h-16 w-full items-center justify-center gap-3 rounded-2xl text-lg font-extrabold cursor-pointer disabled:cursor-not-allowed disabled:opacity-40">
                  <CheckCircle2 className="size-6" />{L('Dhammee iibka', 'Complete sale')}<Kbd className="!border-white/30 !bg-white/15 !text-white">↵</Kbd>
                </motion.button>
                <Button variant="ghost" className="w-full" onClick={() => onOpenChange(false)}>{L('Dib ugu noqo gaadhiga', 'Back to cart')} <Kbd>Esc</Kbd></Button>
              </div>
            </div>
          </motion.div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}
