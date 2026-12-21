import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { BellRing, CheckCircle2, Plus, RefreshCcw, ShieldCheck, Star, Trash2, Wallet } from 'lucide-react'
import { Card, CardHeader, PageHeader } from '@billing/components/three'
import { Badge, Button, Field, Input, Switch } from '@billing/components/ui/primitives'
import { Dialog } from '@billing/components/ui/overlays'
import { MethodCard } from '@billing/components/billing/viz'
import { PROVIDERS, provider, type MethodKind } from '@billing/data/billing'
import { useBilling } from '@billing/store/billing'
import { useL } from '@billing/i18n'
import { cn } from '@billing/lib/utils'

export default function MethodsPage() {
  const L = useL()
  const [params, setParams] = useSearchParams()
  const s = useBilling()
  const [open, setOpen] = useState(false)
  const [kind, setKind] = useState<MethodKind>('edahab')
  const [num, setNum] = useState('')
  const [holder, setHolder] = useState('Hodan Abdi Warsame')
  const [otp, setOtp] = useState<'idle' | 'sent'>('idle')
  const [code, setCode] = useState('')
  const [hover, setHover] = useState<number | null>(null)

  useEffect(() => { if (params.get('new')) { setOpen(true); setParams({}, { replace: true }) } }, [params, setParams])

  const add = () => {
    const p = provider(kind)
    const label = kind === 'card' ? `•••• ${num.slice(-4)}` : kind === 'bank' ? `${num}` : `${p.prefix} ${num}`
    s.addMethod({ kind, label, holder, expiry: kind === 'card' ? '12/29' : undefined })
    setOpen(false); setOtp('idle'); setNum(''); setCode('')
    toast.success(L('Habka lacag-bixinta waa la daray', 'Payment method added'), { description: `${p.name} · ${label}` })
  }

  return (
    <div className="space-y-5">
      <PageHeader crumbs={[L('Biilasha', 'Billing'), L('Hababka', 'Methods')]} title={L('Hababka lacag-bixinta', 'Payment methods')} subtitle={L('Boorsooyinka mobile-ka, kaararka iyo bangiga. Haddii mid fashilmo, kan xiga ayaa la isku dayaa.', 'Mobile wallets, cards and bank. If one fails, we try the next one automatically.')} icon={<Wallet />}
        actions={<Button variant="primary" onClick={() => setOpen(true)}><Plus />{L('Ku dar hab', 'Add method')}</Button>} />

      <div className="grid gap-5 xl:grid-cols-[1.2fr_1fr]">
        <Card className="overflow-hidden">
          <CardHeader title={L('Boorsadaada', 'Your wallet')} subtitle={L('Dul mar si aad u kala bixiso', 'Hover to fan out')} icon={<Wallet />} />
          <div className="relative mx-auto h-[360px] max-w-md" style={{ perspective: 1200 }} onMouseLeave={() => setHover(null)}>
            {s.methods.map((m, i) => {
              const n = s.methods.length
              const fanned = hover !== null
              return (
                <motion.div key={m.id} className="absolute inset-x-6 top-4" onMouseEnter={() => setHover(i)}
                  animate={{ y: fanned ? i * 72 : i * 22, rotateX: fanned ? 0 : 38, scale: hover === i ? 1.04 : 1 - (n - 1 - i) * 0.02, z: i * 10 }}
                  transition={{ type: 'spring', stiffness: 160, damping: 20 }} style={{ zIndex: i, transformStyle: 'preserve-3d' }}>
                  <MethodCard kind={m.kind} label={m.label} holder={m.holder} expiry={m.expiry} isDefault={m.isDefault} />
                </motion.div>
              )
            })}
          </div>
        </Card>

        <div className="space-y-5">
          <Card>
            <CardHeader title={L('Kala horreynta isku dayga', 'Charge order')} subtitle={L('Default-ka ayaa marka hore la isku dayaa', 'Default is tried first, then the rest')} icon={<RefreshCcw />} />
            <div className="space-y-2">
              {[...s.methods].sort((a, b) => Number(b.isDefault) - Number(a.isDefault)).map((m, i) => {
                const p = provider(m.kind)
                return (
                  <div key={m.id} className={cn('flex items-center gap-3 rounded-2xl border p-3', m.isDefault ? 'border-accent/40 bg-accent/8' : 'border-line bg-surface-3')}>
                    <span className="mono grid size-7 place-items-center rounded-lg bg-surface-2 text-xs font-bold">{i + 1}</span>
                    <span className="grid size-9 place-items-center rounded-xl text-[10px] font-black text-white" style={{ background: `linear-gradient(135deg, ${p.color}, ${p.color2})` }}>{p.name.slice(0, 3).toUpperCase()}</span>
                    <div className="min-w-0 flex-1"><div className="truncate text-sm font-semibold">{p.name}</div><div className="mono truncate text-xs text-muted">{m.label}</div></div>
                    {m.verified && <CheckCircle2 className="size-4 text-success" />}
                    {m.isDefault ? <Badge tone="brand"><Star className="size-3" />Default</Badge> : <>
                      <Button size="sm" variant="ghost" onClick={() => { s.setDefault(m.id); toast.success(L('Default waa la beddelay', 'Default updated'), { description: p.name }) }}>{L('Ka dhig default', 'Make default')}</Button>
                      <Button size="icon-sm" variant="ghost" onClick={() => { s.removeMethod(m.id); toast(L('Waa la saaray', 'Removed'), { description: m.label }) }}><Trash2 /></Button>
                    </>}
                  </div>
                )
              })}
            </div>
          </Card>
          <Card>
            <CardHeader title={L('Bixinta otomaatigga', 'Autopay & reminders')} icon={<BellRing />} />
            <div className="space-y-3">
              {[
                { t: L('Autopay', 'Autopay'), d: L('Ka jar default-ka maalinta cusboonaysiinta', 'Charge the default method on renewal day'), v: s.autopay, on: (v: boolean) => s.setAutopay(v) },
                { t: L('Xasuusin WhatsApp 3 maalmood ka hor', 'WhatsApp reminder 3 days before'), d: '+252 61 555 0142', v: true, on: () => toast.success(L('Waa la kaydiyay', 'Saved')) },
                { t: L('Rasiid email', 'Email receipts'), d: 'finance@hodanfashion.so', v: true, on: () => toast.success(L('Waa la kaydiyay', 'Saved')) },
              ].map((x) => <div key={x.t} className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-surface-3 p-3"><div><div className="text-sm font-semibold">{x.t}</div><div className="text-xs text-muted">{x.d}</div></div><Switch defaultChecked={x.v} onCheckedChange={x.on} /></div>)}
            </div>
          </Card>
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen} title={L('Ku dar hab lacag-bixin', 'Add a payment method')} icon={<ShieldCheck />} className="max-w-xl"
        footer={<><Button onClick={() => setOpen(false)}>{L('Jooji', 'Cancel')}</Button>
          {kind !== 'card' && kind !== 'bank' && otp === 'idle'
            ? <Button variant="primary" disabled={num.replace(/\D/g, '').length < 7} onClick={() => { setOtp('sent'); toast(L('Koodh xaqiijin ayaa loo diray', 'Verification code sent'), { description: `${provider(kind).prefix} ${num} · demo: 4821` }) }}>{L('Dir koodh', 'Send code')}</Button>
            : <Button variant="primary" disabled={(kind === 'card' || kind === 'bank') ? num.length < 4 : code !== '4821'} onClick={add}><CheckCircle2 />{L('Xaqiiji & kaydi', 'Verify & save')}</Button>}</>}>
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-2">
            {PROVIDERS.map((p) => (
              <button key={p.id} onClick={() => { setKind(p.id); setOtp('idle'); setNum('') }} className={cn('rounded-xl p-2.5 text-left text-white transition cursor-pointer', kind === p.id ? 'scale-[1.03] ring-2 ring-accent ring-offset-2 ring-offset-bg' : 'opacity-70 hover:opacity-100')} style={{ background: `linear-gradient(135deg, ${p.color}, ${p.color2})` }}>
                <div className="text-xs font-bold">{p.name}</div><div className="text-[10px] opacity-75">{p.operator}</div>
              </button>
            ))}
          </div>
          <MethodCard kind={kind} label={kind === 'card' ? `•••• ${num.slice(-4) || '0000'}` : kind === 'bank' ? num || 'Account no.' : `${provider(kind).prefix} ${num || '— — —'}`} holder={holder} expiry={kind === 'card' ? '12/29' : undefined} className="mx-auto max-w-xs" />
          <Field label={kind === 'card' ? L('Lambarka kaarka', 'Card number') : kind === 'bank' ? L('Lambarka akoonka', 'Account number') : L('Lambarka telefoonka', 'Phone number')}><Input value={num} onChange={(e) => setNum(e.target.value)} placeholder={kind === 'card' ? '4242 4242 4242 4242' : kind === 'bank' ? 'Dahabshil · 0022-1180' : '61 555 0199'} /></Field>
          <Field label={L('Magaca milkiilaha', 'Holder name')}><Input value={holder} onChange={(e) => setHolder(e.target.value)} /></Field>
          {otp === 'sent' && <Field label={L('Koodhka xaqiijinta (demo 4821)', 'Verification code (demo 4821)')}><Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="••••" className="mono" /></Field>}
        </div>
      </Dialog>
    </div>
  )
}
