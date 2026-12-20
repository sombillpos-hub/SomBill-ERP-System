import * as React from 'react'
import { Link } from 'react-router'
import { motion, AnimatePresence } from 'framer-motion'
import { Check, Crown, Rocket, Sparkles, Building } from 'lucide-react'
import { PLANS, type PlanKey } from '@website/data/site'
import { useL, useT } from '@website/i18n'
import { useUI } from '@website/store/ui'
import { cn } from '@website/lib/utils'
import { Tilt3D } from '@website/components/three'
import { BorderBeamCard, StaggerContainer, StaggerItem } from './motion'

export type Billing = 'monthly' | 'yearly'
export const yearlyMonthly = (p: number) => Math.round(p * 0.8)

export function BillingToggle({ value, onChange }: { value: Billing; onChange: (b: Billing) => void }) {
  const t = useT()
  const L = useL()
  return (
    <div className="flex items-center justify-center gap-3">
      <div className="relative inline-flex rounded-2xl border border-line bg-surface-3 p-1 shadow-[inset_0_2px_6px_rgba(0,0,0,.2)]">
        {(['monthly', 'yearly'] as const).map((b) => (
          <button key={b} onClick={() => onChange(b)} className={cn('relative z-0 h-10 cursor-pointer rounded-xl px-6 text-sm font-bold transition-colors', value === b ? 'text-white' : 'text-muted hover:text-fg')}>
            {value === b && <motion.span layoutId="billing-pill" className="absolute inset-0 -z-10 rounded-xl bg-brand-gradient shadow-[inset_0_1px_0_rgba(255,255,255,.3),0_2px_0_#7f0005,0_8px_18px_-6px_rgba(188,0,7,.7)]" transition={{ type: 'spring', stiffness: 400, damping: 30 }} />}
            {t(b === 'monthly' ? 'common.monthly' : 'common.yearly')}
          </button>
        ))}
      </div>
      <motion.span animate={{ rotate: [-3, 3, -3] }} transition={{ repeat: Infinity, duration: 2.4 }} className="rounded-full bg-success/15 px-3 py-1 text-xs font-extrabold text-success">−20% {L('sannadle', 'yearly')}</motion.span>
    </div>
  )
}

const ICON: Record<PlanKey, React.ElementType> = { starter: Rocket, pro: Crown, enterprise: Building }

export function PricingCards({ billing }: { billing: Billing }) {
  const t = useT()
  const L = useL()
  const lang = useUI((s) => s.lang)
  const unl = (v: string) => (v === 'Unlimited' ? '∞' : v)
  return (
    <StaggerContainer className="grid items-stretch gap-6 lg:grid-cols-3">
      {PLANS.map((p) => {
        const Icon = ICON[p.key]
        const price = billing === 'monthly' ? p.price : yearlyMonthly(p.price)
        const card = (
          <BorderBeamCard active={!!p.popular} className={cn('flex h-full flex-col !rounded-[28px] p-7', p.popular && 'lg:-my-4 lg:py-11')}>
            {p.popular && (
              <>
                <div className="pointer-events-none absolute inset-0 rounded-[28px]" style={{ background: 'radial-gradient(90% 60% at 50% 0%, rgba(233,67,18,.22), transparent 70%)' }} />
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2"><span className="btn-3d inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-extrabold"><Sparkles className="size-3.5" />{t('common.popular')}</span></div>
              </>
            )}
            <div className="relative flex items-center gap-3">
              <div className={cn('cube size-12', p.key === 'starter' && 'c-info', p.key === 'enterprise' && 'c-violet')}><Icon className="size-5" /></div>
              <div>
                <h3 className="font-display text-2xl font-bold">{p.name}</h3>
                <p className="text-xs text-muted">{p.tag[lang]}</p>
              </div>
            </div>
            <div className="relative mt-7 flex items-end gap-1">
              <span className="mono text-2xl font-bold text-muted">$</span>
              <AnimatePresence mode="popLayout">
                <motion.span key={price} initial={{ y: 30, opacity: 0, rotateX: -60 }} animate={{ y: 0, opacity: 1, rotateX: 0 }} exit={{ y: -30, opacity: 0, rotateX: 60 }} className={cn('mono text-6xl font-black tracking-tight', p.popular && 'text-gradient')}>{price}</motion.span>
              </AnimatePresence>
              <span className="mb-2 text-sm font-semibold text-muted">{t('common.mo')}</span>
            </div>
            <p className="relative mt-1 h-5 text-xs text-muted">{billing === 'yearly' ? L(`$${price * 12} sannadkii · waxaad kaydisay $${(p.price - price) * 12}`, `$${price * 12} billed yearly · save $${(p.price - price) * 12}`) : L('Bil kasta · jooji goor kasta', 'Billed monthly · cancel anytime')}</p>
            <div className="relative mt-6 grid grid-cols-3 gap-2 rounded-2xl border border-line bg-surface-3/60 p-3 text-center">
              {[[L('Laamo', 'Branches'), p.limits.branches], [L('Users', 'Users'), p.limits.users], [L('Alaab', 'Products'), p.limits.products]].map(([k, v]) => (
                <div key={k}><div className="mono truncate text-sm font-extrabold">{unl(v!)}</div><div className="text-[10px] font-bold uppercase tracking-wider text-muted">{k}</div></div>
              ))}
            </div>
            <ul className="relative mt-6 flex-1 space-y-3">
              {p.features.map((f) => (
                <li key={f.en} className="flex items-start gap-3 text-sm"><span className={cn('mt-0.5 grid size-5 shrink-0 place-items-center rounded-full', p.popular ? 'bg-brand-gradient text-white' : 'bg-success/15 text-success')}><Check className="size-3" strokeWidth={3} /></span>{f[lang]}</li>
              ))}
            </ul>
            <Link to={`/register?plan=${p.key}&billing=${billing}`} className={cn('relative mt-8 flex h-12 items-center justify-center gap-2 rounded-2xl text-sm font-bold', p.popular ? 'btn-3d' : 'border border-line-strong bg-surface-3 hover:bg-surface-2')}>
              {p.key === 'enterprise' ? L('Bilow ama la hadal iibka', 'Start or talk to sales') : t('cta.trial14')}
            </Link>
          </BorderBeamCard>
        )
        return <StaggerItem key={p.key} className="h-full"><Tilt3D max={5} glare>{card}</Tilt3D></StaggerItem>
      })}
    </StaggerContainer>
  )
}
