/* Payment + upgrade flows shared by every billing page. */
import * as React from 'react'
import { useNavigate } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { toast } from 'sonner'
import { ArrowRight, Check, CheckCircle2, Copy, Crown, KeyRound, Lock, MessageCircle, Printer, Rocket, ShieldCheck, Sparkles, Store, Ticket } from 'lucide-react'
import { Dialog } from '@billing/components/ui/overlays'
import { Badge, Button, Field, Input } from '@billing/components/ui/primitives'
import { MethodCard, UssdPhone } from './viz'
import { PROVIDERS, TENANT, LIMIT_META, provider, planById, type Invoice, type InvLine, type LimitKey, type MethodKind } from '@billing/data/billing'
import { useBilling } from '@billing/store/billing'
import { useNotifications } from '@billing/store/notifications'
import { useUI } from '@billing/store/ui'
import { useL } from '@billing/i18n'
import { cn, fmtUSD } from '@billing/lib/utils'
import logo from '@billing/assets/sombill-logo.jpeg'

/* ───────── Confetti burst ───────── */
export function Confetti({ n = 36 }: { n?: number }) {
  const colors = ['#BC0007', '#E94312', '#F36A19', '#FC8321', '#FFD3A8', '#22D39A']
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: n }, (_, i) => (
        <motion.span key={i} className="absolute left-1/2 top-1/3 block h-2.5 w-1.5 rounded-sm" style={{ background: colors[i % colors.length] }}
          initial={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
          animate={{ x: (Math.cos(i * 2.4) * 220) * (0.4 + (i % 5) / 5), y: [0, -120 - (i % 7) * 18, 260], rotate: 360 + i * 40, opacity: [1, 1, 0] }}
          transition={{ duration: 1.8 + (i % 4) * 0.2, ease: 'easeOut' }} />
      ))}
    </div>
  )
}

/* ───────── Pay dialog: method → USSD push / card 3DS / bank → receipt ───────── */
type Phase = 'method' | 'process' | 'done' | 'fail'
export function PayDialog({ open, onOpenChange, title, lines, total, onPaid, cta }: {
  open: boolean; onOpenChange: (v: boolean) => void; title: string; lines: InvLine[]; total: number
  onPaid: (method: MethodKind) => Invoice | null | void; cta?: string
}) {
  const L = useL()
  const lang = useUI((s) => s.lang)
  const nav = useNavigate()
  const methods = useBilling((s) => s.methods)
  const push = useNotifications((s) => s.push)
  const [phase, setPhase] = React.useState<Phase>('method')
  const [sel, setSel] = React.useState<string>('')
  const [other, setOther] = React.useState<MethodKind>('evc')
  const [phone, setPhone] = React.useState('')
  const [ussd, setUssd] = React.useState<'push' | 'pin' | 'ok' | 'fail'>('push')
  const [pin, setPin] = React.useState(0)
  const [receipt, setReceipt] = React.useState<Invoice | null>(null)
  const [paid, setPaid] = React.useState(total) // frozen at start: the caller's total may change once the plan switches

  React.useEffect(() => {
    if (open) { setPhase('method'); setSel(methods.find((m) => m.isDefault)?.id ?? 'other'); setUssd('push'); setPin(0); setReceipt(null); setPhone('') }
  }, [open, methods])

  const chosen = methods.find((m) => m.id === sel)
  const kind: MethodKind = chosen?.kind ?? other
  const number = chosen?.label ?? `${provider(other).prefix ?? ''} ${phone}`
  const willFail = sel === 'other' && phone.replace(/\D/g, '').endsWith('0000')

  const start = () => {
    setPaid(total)
    setPhase('process')
    if (kind === 'card' || kind === 'bank') {
      window.setTimeout(() => finish(), kind === 'card' ? 2200 : 1600)
      return
    }
    setUssd('push')
    window.setTimeout(() => setUssd('pin'), 1400)
    ;[0, 1, 2, 3].forEach((i) => window.setTimeout(() => setPin(i + 1), 1800 + i * 260))
    window.setTimeout(() => {
      if (willFail) { setUssd('fail'); window.setTimeout(() => setPhase('fail'), 900); return }
      setUssd('ok'); window.setTimeout(() => finish(), 900)
    }, 3100)
  }
  const finish = () => {
    const inv = onPaid(kind)
    setReceipt(inv ?? null)
    setPhase('done')
    push({ kind: 'payment', title: L('Lacag la bixiyay ✓', 'Payment successful ✓'), body: `${fmtUSD(paid, 2)} · ${provider(kind).name}` })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange} title={phase === 'done' ? L('Mahadsanid! Lacagta waa la helay', 'Thank you! Payment received') : title} className="max-w-3xl" icon={phase === 'done' ? <CheckCircle2 /> : <Lock />}
      description={phase === 'method' ? L('Dooro sida aad u bixinayso. Lacagta mobile-ka waxaa lagu xaqiijiyaa telefoonkaaga (USSD).', 'Choose how to pay. Mobile money is confirmed on your phone (USSD push).') : undefined}>
      <AnimatePresence mode="wait">
        {phase === 'method' && (
          <motion.div key="m" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="grid gap-5 md:grid-cols-[1fr_260px]">
            <div className="space-y-3">
              <div className="text-[11px] font-bold uppercase tracking-[.16em] text-muted">{L('Hababka la kaydiyay', 'Saved methods')}</div>
              <div className="grid grid-cols-2 gap-3">
                {methods.map((m) => <MethodCard key={m.id} kind={m.kind} label={m.label} compact isDefault={m.isDefault} selected={sel === m.id} onClick={() => setSel(m.id)} />)}
              </div>
              <button onClick={() => setSel('other')} className={cn('w-full rounded-2xl border p-3 text-left transition cursor-pointer', sel === 'other' ? 'border-accent bg-accent/8' : 'border-line bg-surface-3 hover:border-line-strong')}>
                <div className="text-sm font-semibold">{L('Lambar kale / boorso kale', 'Another number / wallet')}</div>
                {sel === 'other' && (
                  <div className="mt-3 space-y-3" onClick={(e) => e.stopPropagation()}>
                    <div className="flex flex-wrap gap-1.5">
                      {PROVIDERS.filter((p) => p.ussd).map((p) => (
                        <button key={p.id} onClick={() => setOther(p.id)} className={cn('rounded-lg px-2.5 py-1.5 text-xs font-bold text-white cursor-pointer transition', other === p.id ? 'scale-105 ring-2 ring-white/60' : 'opacity-60')} style={{ background: p.color }}>{p.name}</button>
                      ))}
                    </div>
                    <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="61 555 0142" icon={<span className="mono text-[11px] font-bold">{provider(other).prefix}</span>} className="[&_input]:pl-16" />
                    <p className="text-[11px] text-muted">{L('Tijaabo: lambar ku dhammaada 0000 wuu fashilmayaa.', 'Demo: a number ending in 0000 will be declined.')}</p>
                  </div>
                )}
              </button>
            </div>
            <div className="slab-flat flex flex-col rounded-2xl border border-line bg-surface-3 p-4">
              <div className="text-[11px] font-bold uppercase tracking-[.16em] text-muted">{L('Kooban', 'Summary')}</div>
              <div className="mt-3 flex-1 space-y-2 text-sm">
                {lines.map((l, i) => (
                  <div key={i} className="flex justify-between gap-3"><span className="text-fg-2">{lang === 'so' ? l.so : l.en}{l.qty > 1 && <span className="mono text-muted"> ×{l.qty}</span>}</span><span className={cn('mono shrink-0 font-semibold', l.amount < 0 && 'text-success')}>{l.amount < 0 ? '−' : ''}{fmtUSD(Math.abs(l.amount), 2)}</span></div>
                ))}
              </div>
              <div className="mt-4 rounded-xl p-3 text-white" style={{ background: 'var(--sb-gradient)' }}>
                <div className="text-[10px] font-bold uppercase tracking-wider opacity-80">{L('Hadda la bixinayo', 'Due today')}</div>
                <div className="mono text-2xl font-extrabold">{fmtUSD(total, 2)}</div>
              </div>
              <Button variant="primary" size="lg" className="mt-3 w-full" disabled={sel === 'other' && phone.replace(/\D/g, '').length < 7} onClick={start}>
                <ShieldCheck />{cta ?? L('Bixi hadda', 'Pay now')}
              </Button>
              <div className="mt-2 flex items-center justify-center gap-1.5 text-[10px] text-muted"><Lock className="size-3" />{L('Ammaan · PCI-DSS · Waafi/Hormuud API', 'Secure · PCI-DSS · Waafi/Hormuud API')}</div>
            </div>
          </motion.div>
        )}

        {phase === 'process' && (
          <motion.div key="p" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="grid items-center gap-6 py-2 md:grid-cols-2">
            {kind === 'card' ? (
              <div className="mx-auto w-full max-w-[300px]"><motion.div animate={{ rotateY: [0, 12, -12, 0] }} transition={{ repeat: Infinity, duration: 2.4 }}><MethodCard kind="card" label={number} holder={chosen?.holder} expiry={chosen?.expiry} /></motion.div></div>
            ) : kind === 'bank' ? (
              <div className="rounded-2xl border border-line bg-surface-3 p-5 text-sm">
                <div className="font-semibold">Premier Bank · SomBill Technologies</div>
                <div className="mono mt-2 text-lg font-bold">0101-7730-22</div>
                <div className="mt-1 text-xs text-muted">{L('Tixraac', 'Reference')}: <span className="mono font-bold text-fg">{TENANT.id}</span></div>
              </div>
            ) : (
              <UssdPhone kind={kind} amount={paid} phase={ussd} pinLen={pin} />
            )}
            <div>
              <div className="flex items-center gap-2 text-sm font-semibold"><span className="size-2 rounded-full bg-accent live-dot text-accent" />{kind === 'card' ? L('Xaqiijinta 3-D Secure…', 'Verifying 3-D Secure…') : kind === 'bank' ? L('Xawilaadda waa la diiwaangeliyay…', 'Recording bank transfer…') : L(`Fariin USSD ayaa loo diray ${number}`, `USSD push sent to ${number}`)}</div>
              <ol className="mt-4 space-y-3 text-sm">
                {(kind === 'card' || kind === 'bank'
                  ? [L('Xog ammaan ah ayaa la dirayaa', 'Encrypting details'), L('Bangiga ayaa xaqiijinaya', 'Bank authorising'), L('Biilka ayaa la xirayaa', 'Closing the invoice')]
                  : [L('Telefoonka ayaa la wacay', 'Phone prompted'), L('PIN-ka ayaa la gelinayaa', 'Customer enters PIN'), L(`${provider(kind).operator} ayaa xaqiijinaya`, `${provider(kind).operator} confirms`)]).map((s, i) => {
                  const done = kind === 'card' || kind === 'bank' ? true : (i === 0) || (i === 1 && ussd !== 'push') || (i === 2 && (ussd === 'ok'))
                  return (
                    <motion.li key={s} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.5 }} className="flex items-center gap-3">
                      <span className={cn('grid size-7 place-items-center rounded-full border text-xs', done ? 'border-success/40 bg-success/15 text-success' : 'border-line text-muted')}>{done ? <Check className="size-3.5" /> : i + 1}</span>{s}
                    </motion.li>
                  )
                })}
              </ol>
              <div className="mono mt-5 text-3xl font-extrabold">{fmtUSD(paid, 2)}</div>
            </div>
          </motion.div>
        )}

        {phase === 'fail' && (
          <motion.div key="f" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="py-4 text-center">
            <div className="cube c-danger mx-auto size-16 [&_svg]:size-7"><Lock /></div>
            <div className="mt-4 font-display text-xl font-bold">{L('Lacag-bixintu way fashilantay', 'Payment declined')}</div>
            <p className="mt-1 text-sm text-muted">{L('Haraaga boorsadu kuma filna. Isku day hab kale ama lambar kale.', 'Insufficient wallet balance. Try another method or number.')}</p>
            <Button className="mt-5" variant="primary" onClick={() => setPhase('method')}>{L('Isku day mar kale', 'Try again')}</Button>
          </motion.div>
        )}

        {phase === 'done' && (
          <motion.div key="d" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="relative py-2 text-center">
            <Confetti />
            <motion.div initial={{ rotateY: -180 }} animate={{ rotateY: 0 }} transition={{ type: 'spring', stiffness: 90 }} className="cube c-success mx-auto size-20 [&_svg]:size-9" style={{ transformPerspective: 600 }}><CheckCircle2 /></motion.div>
            <div className="mono mt-4 text-4xl font-extrabold">{fmtUSD(paid, 2)}</div>
            <div className="mt-1 text-sm text-muted">{provider(kind).name} · {number}</div>
            {receipt && <div className="mt-3 inline-flex items-center gap-2 rounded-xl border border-line bg-surface-3 px-3 py-1.5 text-xs"><span className="text-muted">{L('Biil', 'Invoice')}</span><span className="mono font-bold">{receipt.number}</span><span className="text-muted">·</span><span className="mono">{receipt.ref}</span></div>}
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              {receipt && <Button onClick={() => { onOpenChange(false); nav(`/billing/invoices?id=${receipt.id}`) }}><Printer />{L('Eeg rasiidka', 'View receipt')}</Button>}
              <Button onClick={() => toast.success(L('Rasiidka waxaa loo diray WhatsApp', 'Receipt sent to WhatsApp'), { description: TENANT.phone })}><MessageCircle />WhatsApp</Button>
              <Button variant="primary" onClick={() => onOpenChange(false)}>{L('Dhammaystir', 'Done')}<ArrowRight /></Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Dialog>
  )
}

/* ───────── Upgrade wall: shown when an action would exceed a plan limit ───────── */
export function UpgradeWall({ open, onOpenChange, limit }: { open: boolean; onOpenChange: (v: boolean) => void; limit: LimitKey }) {
  const L = useL()
  const nav = useNavigate()
  const planId = useBilling((s) => s.planId)
  const used = useBilling((s) => s.used(limit))
  const max = useBilling((s) => s.limit(limit))
  const p = planById(planId)
  const meta = LIMIT_META[limit]
  const addon = limit === 'branches' || limit === 'terminals' ? 'branch' : limit === 'users' ? 'users5' : limit === 'whatsapp' ? 'wa1000' : limit === 'storageGb' ? 'storage10' : null
  return (
    <Dialog open={open} onOpenChange={onOpenChange} title={L(`Waxaad gaartay xadka ${meta.so.toLowerCase()}`, `You've reached your ${meta.en.toLowerCase()} limit`)} icon={<Lock />} className="max-w-xl"
      description={L(`Qorshaha ${p.so} wuxuu ogol yahay ${max} ${meta.so.toLowerCase()}. Hadda waxaad isticmaashaa ${used}.`, `${p.name} includes ${max} ${meta.en.toLowerCase()}. You're using ${used}.`)}>
      <div className="relative mb-5 grid h-28 place-items-center overflow-hidden rounded-2xl border border-line" style={{ background: 'radial-gradient(60% 120% at 50% 100%, rgba(233,67,18,.35), transparent)' }}>
        <div className="flex items-end gap-2">
          {Array.from({ length: Math.min(10, max ?? 10) }, (_, i) => (
            <motion.div key={i} initial={{ height: 0 }} animate={{ height: 28 + (i % 3) * 10 }} transition={{ delay: i * 0.05 }} className="w-6 rounded-t-md bg-gradient-to-b from-[#FFC08A] to-[#BC0007] shadow-[inset_0_1px_0_rgba(255,255,255,.4)]" />
          ))}
          <motion.div initial={{ scale: 0 }} animate={{ scale: [0, 1.2, 1] }} transition={{ delay: 0.6 }} className="grid h-14 w-8 place-items-center rounded-t-md border-2 border-dashed border-danger text-danger"><Lock className="size-4" /></motion.div>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {addon && (
          <button onClick={() => { onOpenChange(false); nav(`/billing/addons?buy=${addon}`) }} className="group rounded-2xl border border-line bg-surface-3 p-4 text-left transition hover:border-accent/50 cursor-pointer">
            <div className="cube size-10 [&_svg]:size-5">{limit === 'branches' ? <Store /> : <KeyRound />}</div>
            <div className="mt-3 font-semibold">{L('Ku dar dheeri', 'Buy an add-on')}</div>
            <div className="text-xs text-muted">{L('Kaliya waxa aad u baahan tahay, bil kasta', 'Only what you need, monthly')}</div>
            <div className="mt-2 flex items-center gap-1 text-sm font-bold text-accent">{L('Dukaanka dheeriga', 'Add-ons store')}<ArrowRight className="size-4 transition group-hover:translate-x-1" /></div>
          </button>
        )}
        <button onClick={() => { onOpenChange(false); nav('/billing/plans?highlight=enterprise') }} className="group relative overflow-hidden rounded-2xl border border-accent/40 p-4 text-left text-white cursor-pointer" style={{ background: 'var(--sb-gradient)' }}>
          <Sparkles className="absolute right-3 top-3 size-5 opacity-70" />
          <div className="grid size-10 place-items-center rounded-xl bg-white/20"><Crown className="size-5" /></div>
          <div className="mt-3 font-semibold">{L('U gudub Enterprise', 'Upgrade to Enterprise')}</div>
          <div className="text-xs opacity-85">{L('Laamo & isticmaalayaal aan xad lahayn', 'Unlimited branches & users')}</div>
          <div className="mt-2 flex items-center gap-1 text-sm font-bold"><Rocket className="size-4" />{L('Eeg qorshayaasha', 'Compare plans')}</div>
        </button>
      </div>
    </Dialog>
  )
}

/** Hook: run `action` if under the limit, otherwise open the upgrade wall. */
export function useLimitGuard() {
  const [hit, setHit] = React.useState<LimitKey | null>(null)
  const guard = (k: LimitKey, action: () => void) => {
    const s = useBilling.getState()
    const l = s.limit(k)
    if (l !== null && s.used(k) + 1 > l) setHit(k)
    else action()
  }
  const wall = hit ? <UpgradeWall open onOpenChange={(v) => !v && setHit(null)} limit={hit} /> : null
  return { guard, wall }
}

/* ───────── Printable invoice document ───────── */
export function InvoiceDoc({ inv }: { inv: Invoice }) {
  const lang = useUI((s) => s.lang)
  const so = lang === 'so'
  const stamp = inv.status === 'paid' ? (so ? 'LA BIXIYAY' : 'PAID') : inv.status === 'refunded' ? (so ? 'LA CELIYAY' : 'REFUNDED') : inv.status === 'failed' || inv.status === 'overdue' ? (so ? 'LAMA BIXIN' : 'UNPAID') : (so ? 'FURAN' : 'OPEN')
  const tone = inv.status === 'paid' ? '#0F9D6B' : inv.status === 'refunded' ? '#7C4DFF' : '#D21F3C'
  return (
    <div className="print-area paper-doc relative overflow-hidden rounded-3xl p-7 shadow-2xl">
      <div className="absolute inset-x-0 top-0 h-2" style={{ background: 'var(--sb-gradient)' }} />
      <div className="pointer-events-none absolute bottom-40 right-10 rotate-[-14deg] rounded-xl border-4 px-4 py-1 font-display text-3xl font-black tracking-widest opacity-25" style={{ borderColor: tone, color: tone }}>{stamp}</div>
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <img src={logo} className="size-14 rounded-xl object-cover" />
          <div><div className="font-display text-xl font-extrabold"><span>Som</span><span style={{ color: '#FC8321' }}>Bill</span></div><div className="text-[10px] uppercase tracking-[.2em] text-[#8A706A]">Trusted Hospitality Partner</div></div>
        </div>
        <div className="text-right">
          <div className="font-display text-2xl font-bold">{so ? 'BIIL' : 'INVOICE'}</div>
          <div className="mono text-sm">{inv.number}</div>
        </div>
      </div>
      <div className="mt-6 grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
        <div><div className="text-[10px] font-bold uppercase tracking-wider text-[#8A706A]">{so ? 'Ka yimid' : 'From'}</div><div className="font-semibold">SomBill Technologies</div><div className="text-xs text-[#4A3430]">Maka Al-Mukarama Rd, Mogadishu</div></div>
        <div><div className="text-[10px] font-bold uppercase tracking-wider text-[#8A706A]">{so ? 'Loo diray' : 'Bill to'}</div><div className="font-semibold">{TENANT.legal}</div><div className="mono text-xs text-[#4A3430]">{TENANT.id} · {TENANT.taxId}</div></div>
        <div><div className="text-[10px] font-bold uppercase tracking-wider text-[#8A706A]">{so ? 'La soo saaray' : 'Issued'}</div><div className="mono">{inv.issued}</div></div>
        <div><div className="text-[10px] font-bold uppercase tracking-wider text-[#8A706A]">{so ? 'Muddada' : 'Period'}</div><div className="mono text-xs">{inv.period}</div></div>
      </div>
      <table className="mt-6 w-full text-sm">
        <thead><tr className="border-b-2 border-[#BC0007] text-left text-[10px] uppercase tracking-wider text-[#8A706A]"><th className="py-2">{so ? 'Faahfaahin' : 'Description'}</th><th className="py-2 text-center">{so ? 'Tiro' : 'Qty'}</th><th className="py-2 text-right">{so ? 'Qiime' : 'Unit'}</th><th className="py-2 text-right">{so ? 'Wadar' : 'Amount'}</th></tr></thead>
        <tbody>
          {inv.lines.map((l, i) => (
            <tr key={i} className="border-b border-[#eee]"><td className="py-2.5">{so ? l.so : l.en}</td><td className="mono py-2.5 text-center">{l.qty}</td><td className="mono py-2.5 text-right">{fmtUSD(l.unit, 2)}</td><td className="mono py-2.5 text-right">{fmtUSD(l.amount, 2)}</td></tr>
          ))}
        </tbody>
      </table>
      <div className="ml-auto mt-4 w-64 space-y-1.5 text-sm">
        <div className="flex justify-between"><span className="text-[#8A706A]">{so ? 'Wadarta hoose' : 'Subtotal'}</span><span className="mono">{fmtUSD(inv.subtotal, 2)}</span></div>
        {inv.credit > 0 && <div className="flex justify-between text-[#0F9D6B]"><span>{so ? 'Deyn akoon (credit)' : 'Account credit'}</span><span className="mono">−{fmtUSD(inv.credit, 2)}</span></div>}
        <div className="flex justify-between"><span className="text-[#8A706A]">{so ? 'Canshuur (0%)' : 'Tax (0%)'}</span><span className="mono">$0.00</span></div>
      </div>
      <div className="mt-4 flex items-center justify-between rounded-2xl p-4 text-white" style={{ background: 'var(--sb-gradient)' }}>
        <span className="font-semibold">{so ? 'Wadarta guud (USD)' : 'Total (USD)'}</span><span className="mono text-2xl font-extrabold">{fmtUSD(inv.total, 2)}</span>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#4A3430]">
        <span>{inv.method ? <>{so ? 'Lagu bixiyay' : 'Paid via'} <b>{provider(inv.method).name}</b> · <span className="mono">{inv.ref}</span>{inv.paidOn && <> · {inv.paidOn}</>}</> : (so ? 'Weli lama bixin' : 'Not yet paid')}</span>
        <span className="mono">≈ {(inv.total * 25700).toLocaleString('en-US')} SOS</span>
      </div>
      <div className="mt-5 border-t border-dashed border-[#ddd] pt-3 text-center text-[10px] text-[#8A706A]">{so ? 'Mahadsanid ganacsigaaga · hello@sombill.so · +252 61 555 0100' : 'Thank you for your business · hello@sombill.so · +252 61 555 0100'}</div>
    </div>
  )
}

export function CouponField({ onApply, applied }: { onApply: (code: string | null) => void; applied: string | null }) {
  const L = useL()
  const [code, setCode] = React.useState('')
  if (applied) return <div className="flex items-center justify-between rounded-xl border border-success/30 bg-success/10 px-3 py-2 text-sm"><span className="flex items-center gap-2 font-semibold text-success"><Ticket className="size-4" />{applied}</span><button onClick={() => onApply(null)} className="text-xs text-muted hover:text-fg cursor-pointer">{L('Ka saar', 'Remove')}</button></div>
  return (
    <Field label={L('Kuuboon', 'Coupon code')}>
      <div className="flex gap-2">
        <Input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="RAMADAN26" icon={<Ticket />} />
        <Button onClick={() => { if (code === 'RAMADAN26') { onApply(code); toast.success(L('Kuuboonka waa la aqbalay −30%', 'Coupon applied −30%')) } else toast.error(L('Kuuboon khaldan', 'Invalid coupon')) }}>{L('Codso', 'Apply')}</Button>
      </div>
    </Field>
  )
}

export function CopyChip({ value }: { value: string }) {
  return <button onClick={() => { navigator.clipboard?.writeText(value); toast.success('Copied', { description: value }) }} className="mono inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-3 px-2 py-1 text-[11px] hover:border-accent/40 cursor-pointer">{value}<Copy className="size-3" /></button>
}

export { Badge }
