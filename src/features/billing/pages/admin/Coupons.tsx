import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { Copy, Plus, Scissors, TicketPercent } from 'lucide-react'
import { PageHeader, Tilt3D } from '@billing/components/three'
import { Badge, Button, Field, Input, Meter, Select, Switch } from '@billing/components/ui/primitives'
import { Dialog } from '@billing/components/ui/overlays'
import { PLANS, planById, type Coupon, type PlanId } from '@billing/data/billing'
import { useAdmin } from '@billing/store/admin'
import { useL } from '@billing/i18n'
import { cn } from '@billing/lib/utils'

function Ticket({ c, i }: { c: Coupon; i: number }) {
  const L = useL()
  const toggle = useAdmin((s) => s.toggleCoupon)
  const val = c.kind === 'percent' ? `${c.value}%` : c.kind === 'amount' ? `$${c.value}` : `${c.value}d`
  return (
    <motion.div initial={{ opacity: 0, y: 40, rotateZ: -4 }} animate={{ opacity: 1, y: 0, rotateZ: 0 }} transition={{ delay: i * 0.06, type: 'spring', stiffness: 120 }}>
      <Tilt3D max={10}>
        <div className={cn('relative flex overflow-hidden rounded-[24px] text-white', !c.active && 'grayscale opacity-60')} style={{ background: `linear-gradient(135deg, hsl(${c.hue + 20} 90% 55%), hsl(${c.hue} 85% 32%))`, boxShadow: `inset 0 1px 0 rgba(255,255,255,.35), 0 1px 0 hsl(${c.hue} 70% 20%), 0 2px 0 hsl(${c.hue} 70% 17%), 0 3px 0 hsl(${c.hue} 70% 14%), 0 4px 0 hsl(${c.hue} 70% 11%), 0 24px 40px -18px hsl(${c.hue} 90% 40%)` }}>
          <div className="holo pointer-events-none absolute inset-0 opacity-25 mix-blend-color-dodge" />
          <div className="relative grid w-28 shrink-0 place-items-center border-r-2 border-dashed border-white/40 p-4">
            <div className="text-center"><div className="mono text-3xl font-black leading-none">{val}</div><div className="mt-1 text-[10px] font-bold uppercase tracking-wider opacity-80">{c.kind === 'trial' ? L('tijaabo', 'trial') : L('qiimo dhimis', 'off')}</div></div>
            <span className="absolute -right-3 -top-3 size-6 rounded-full bg-bg" /><span className="absolute -bottom-3 -right-3 size-6 rounded-full bg-bg" />
          </div>
          <div className="relative min-w-0 flex-1 p-4">
            <div className="flex items-start justify-between gap-2">
              <button onClick={() => { navigator.clipboard?.writeText(c.code); toast.success('Copied', { description: c.code }) }} className="mono flex items-center gap-1.5 rounded-lg bg-black/25 px-2 py-1 text-sm font-bold tracking-wider cursor-pointer">{c.code}<Copy className="size-3" /></button>
              <Switch checked={c.active} onCheckedChange={() => { toggle(c.id); toast(c.active ? L('Waa la demiyay', 'Disabled') : L('Waa la shiday', 'Enabled'), { description: c.code }) }} />
            </div>
            <div className="mt-2 truncate text-sm font-semibold">{L(c.so, c.en)}</div>
            <div className="mt-1 flex flex-wrap gap-1">{c.plans.map((p) => <span key={p} className="rounded-md bg-white/20 px-1.5 text-[10px] font-semibold">{planById(p).name}</span>)}<span className="rounded-md bg-black/20 px-1.5 text-[10px]">{c.duration === 'repeating' ? `${c.months} ${L('bilood', 'mo')}` : c.duration}</span></div>
            <div className="mt-3 flex items-center justify-between text-[11px]"><span className="mono">{c.redeemed}{c.max ? ` / ${c.max}` : ''} {L('la isticmaalay', 'redeemed')}</span>{c.expires && <span className="mono opacity-80">⏳ {c.expires}</span>}</div>
            {c.max && <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-black/25"><div className="h-full rounded-full bg-white/90" style={{ width: `${(c.redeemed / c.max) * 100}%` }} /></div>}
          </div>
        </div>
      </Tilt3D>
    </motion.div>
  )
}

export default function CouponsPage() {
  const L = useL()
  const [params, setParams] = useSearchParams()
  const coupons = useAdmin((s) => s.coupons)
  const add = useAdmin((s) => s.addCoupon)
  const [open, setOpen] = useState(false)
  const [d, setD] = useState({ code: 'SOMBILL20', en: 'Launch promo', kind: 'percent' as Coupon['kind'], value: 20, duration: 'repeating' as Coupon['duration'], months: 3, plans: ['starter', 'pro'] as PlanId[], max: 100, expires: '2027-03-31' })
  useEffect(() => { if (params.get('new')) { setOpen(true); setParams({}, { replace: true }) } }, [params, setParams])
  const redeemed = coupons.reduce((a, c) => a + c.redeemed, 0)

  return (
    <div className="space-y-5">
      <PageHeader crumbs={['Super Admin', L('Kuuboonno', 'Coupons')]} title={L('Kuuboonno & dalacsiin', 'Coupons & promotions')} subtitle={L('Qiimo dhimis, tijaabo dheer iyo dalacsiin la-shaqeeyayaal. Macaamiishu waxay geliyaan marka ay bixinayaan.', 'Discounts, extended trials and partner deals. Tenants enter them at checkout.')} icon={<TicketPercent />}
        actions={<><Badge tone="brand" className="mono !px-3 !py-1.5">{redeemed} {L('la isticmaalay', 'redemptions')}</Badge><Button variant="primary" onClick={() => setOpen(true)}><Plus />{L('Kuuboon cusub', 'New coupon')}</Button></>} />
      <div className="grid gap-5 lg:grid-cols-2 2xl:grid-cols-3">{coupons.map((c, i) => <Ticket key={c.id} c={c} i={i} />)}</div>

      <Dialog open={open} onOpenChange={setOpen} title={L('Samee kuuboon', 'Create coupon')} icon={<Scissors />} className="max-w-xl"
        footer={<><Button onClick={() => setOpen(false)}>{L('Jooji', 'Cancel')}</Button><Button variant="primary" disabled={d.code.length < 4} onClick={() => { add({ code: d.code, en: d.en, so: d.en, kind: d.kind, value: d.value, duration: d.duration, months: d.months, plans: d.plans, max: d.max, expires: d.expires, active: true, hue: Math.floor(Math.random() * 360) }); setOpen(false); toast.success(L('Kuuboonka waa la sameeyay', 'Coupon created'), { description: d.code }) }}><Plus />{L('Samee', 'Create')}</Button></>}>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label={L('Koodh', 'Code')}><Input className="mono" value={d.code} onChange={(e) => setD({ ...d, code: e.target.value.toUpperCase().replace(/\s/g, '') })} /></Field>
          <Field label={L('Magac', 'Name')}><Input value={d.en} onChange={(e) => setD({ ...d, en: e.target.value })} /></Field>
          <Field label={L('Nooc', 'Type')}><Select value={d.kind} onChange={(e) => setD({ ...d, kind: e.target.value as Coupon['kind'] })}><option value="percent">% {L('dhimis', 'off')}</option><option value="amount">$ {L('dhimis', 'off')}</option><option value="trial">{L('Tijaabo dheer (maalmood)', 'Extended trial (days)')}</option></Select></Field>
          <Field label={L('Qiime', 'Value')}><Input type="number" className="mono" value={d.value} onChange={(e) => setD({ ...d, value: +e.target.value })} /></Field>
          <Field label={L('Muddo', 'Duration')}><Select value={d.duration} onChange={(e) => setD({ ...d, duration: e.target.value as Coupon['duration'] })}><option value="once">{L('Hal mar', 'Once')}</option><option value="repeating">{L('Bilo go\'an', 'Repeating')}</option><option value="forever">{L('Weligeed', 'Forever')}</option></Select></Field>
          <Field label={L('Ugu badnaan', 'Max redemptions')}><Input type="number" className="mono" value={d.max} onChange={(e) => setD({ ...d, max: +e.target.value })} /></Field>
          <Field label={L('Dhacaya', 'Expires')}><Input type="date" value={d.expires} onChange={(e) => setD({ ...d, expires: e.target.value })} /></Field>
          <Field label={L('Qorshayaasha', 'Plans')}>
            <div className="flex flex-wrap gap-1.5">{PLANS.map((p) => <button key={p.id} type="button" onClick={() => setD({ ...d, plans: d.plans.includes(p.id) ? d.plans.filter((x) => x !== p.id) : [...d.plans, p.id] })} className={cn('rounded-lg border px-2.5 py-1.5 text-xs font-semibold cursor-pointer', d.plans.includes(p.id) ? 'border-accent bg-accent/12 text-accent' : 'border-line text-muted')}>{p.name}</button>)}</div>
          </Field>
        </div>
        <Meter value={d.value} max={d.kind === 'percent' ? 100 : d.kind === 'trial' ? 60 : 200} className="mt-4" />
      </Dialog>
    </div>
  )
}
