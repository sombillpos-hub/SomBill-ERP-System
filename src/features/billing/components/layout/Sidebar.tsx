import { NavLink, useLocation } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronsLeft, X, Zap, CreditCard, Sparkles } from 'lucide-react'
import { useAuth } from '@billing/store/auth'
import { useBilling, daysLeft } from '@billing/store/billing'
import { TENANT, planById } from '@billing/data/billing'
import { navFor, isActive } from './nav'
import { useUI } from '@billing/store/ui'
import { useT, useL } from '@billing/i18n'
import { cn } from '@billing/lib/utils'
import { Tip } from '@billing/components/ui/primitives'
import logo from '@billing/assets/sombill-logo.jpeg'

export function Logo({ compact }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <div className="relative shrink-0" style={{ perspective: 400 }}>
        <motion.img
          src={logo}
          alt="SomBill"
          className="size-11 rounded-2xl object-cover"
          style={{ boxShadow: 'inset 0 1px 0 rgba(255,255,255,.3), 0 1px 0 #7a0005, 0 2px 0 #6a0004, 0 3px 0 #5a0003, 0 4px 0 #4a0003, 0 12px 24px -6px rgba(188,0,7,.8)' }}
          whileHover={{ rotateY: 25, rotateX: -10, scale: 1.05 }}
          transition={{ type: 'spring', stiffness: 300, damping: 15 }}
        />
      </div>
      {!compact && (
        <div className="leading-none">
          <div className="font-display text-[22px] font-extrabold tracking-tight">
            <span className="text-fg">Som</span><span className="text-accent">Bill</span>
          </div>
          <div className="mt-1 text-[9px] font-bold uppercase tracking-[.22em] text-muted">Billing · Subscriptions</div>
        </div>
      )}
    </div>
  )
}

function WorkspaceChip({ collapsed }: { collapsed: boolean }) {
  const user = useAuth((s) => s.user)
  const admin = user?.role === 'super_admin'
  return (
    <div className={cn('mx-3 mb-3 flex items-center gap-2 rounded-2xl border border-line bg-surface-3/70 p-2', collapsed && 'justify-center')}>
      <div className="relative grid size-8 place-items-center rounded-xl bg-brand-gradient text-white shadow-[0_2px_0_#7a0005]">
        {admin ? <Zap className="size-4" /> : <CreditCard className="size-4" />}
      </div>
      {!collapsed && (
        <div className="min-w-0 flex-1 leading-tight">
          <div className="truncate text-xs font-semibold">{user?.business ?? 'SomBill'}</div>
          <div className="truncate text-[10px] font-bold uppercase tracking-[.14em] text-accent">{admin ? 'SaaS · Production' : <span className="mono">{TENANT.id}</span>}</div>
        </div>
      )}
    </div>
  )
}

/** Mini "plan reactor" in the sidebar footer: plan, status and renewal countdown. */
function PlanWidget() {
  const L = useL()
  const planId = useBilling((s) => s.planId)
  const status = useBilling((s) => s.status)
  const trialLeft = useBilling((s) => s.trialLeft)
  const p = planById(planId)
  const left = daysLeft()
  const pct = status === 'trialing' ? ((p.trialDays - trialLeft) / p.trialDays) * 100 : ((31 - left) / 31) * 100
  const tone = status === 'past_due' || status === 'suspended' ? 'danger' : status === 'trialing' ? 'info' : 'success'
  return (
    <NavLink to={status === 'past_due' || status === 'suspended' ? '/billing/invoices' : '/billing/plans'} className="mx-3 mb-3 block overflow-hidden rounded-2xl border border-line p-4" style={{ background: 'linear-gradient(145deg, rgba(188,0,7,.25), rgba(252,131,33,.08))' }}>
      <div className="flex items-center gap-3">
        <div className="relative size-10 shrink-0">
          <div className="absolute inset-0 animate-spin rounded-full border-2 border-dashed border-accent/60 [animation-duration:8s]" />
          <div className="absolute inset-2 rounded-full core-pulse" style={{ background: `radial-gradient(circle at 35% 30%, #FFD3A8, ${p.color} 45%, #5a0003)` }} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[10px] font-bold uppercase tracking-[.16em] text-muted">{L('Qorshahaaga', 'Your plan')}</div>
          <div className="truncate font-display text-sm font-bold">{L(p.so, p.name)}</div>
        </div>
        <span className={cn('rounded-md px-1.5 py-0.5 text-[9px] font-bold uppercase', tone === 'danger' ? 'bg-danger/15 text-danger' : tone === 'info' ? 'bg-info/15 text-info' : 'bg-success/15 text-success')}>
          {status === 'trialing' ? L('Tijaabo', 'Trial') : status === 'past_due' ? L('Dib u dhac', 'Past due') : status === 'suspended' ? L('Hakad', 'Suspended') : L('Firfircoon', 'Active')}
        </span>
      </div>
      <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-black/30 shadow-[inset_0_1px_3px_rgba(0,0,0,.5)]">
        <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }} className="h-full rounded-full bg-brand-gradient shadow-[0_0_12px_rgba(252,131,33,.8)]" />
      </div>
      <div className="mt-2 flex items-center justify-between text-[11px] text-muted">
        <span className="mono">{status === 'trialing' ? `${trialLeft} ${L('maalmood tijaabo', 'trial days left')}` : `${left} ${L('maalmood ilaa cusboonaysiinta', 'days to renewal')}`}</span>
        <Sparkles className="size-3.5 text-accent" />
      </div>
    </NavLink>
  )
}

function SidebarBody({ collapsed, onNavigate }: { collapsed: boolean; onNavigate?: () => void }) {
  const t = useT()
  const loc = useLocation()
  const toggle = useUI((s) => s.toggleCollapsed)
  const role = useAuth((s) => s.user?.role ?? 'owner')

  return (
    <div className="flex h-full flex-col">
      <div className={cn('flex items-center px-4 pb-4 pt-5', collapsed ? 'justify-center' : 'justify-between')}>
        <Logo compact={collapsed} />
      </div>

      <WorkspaceChip collapsed={collapsed} />

      <nav className="flex-1 space-y-5 overflow-y-auto overflow-x-hidden px-3 pb-4">
        {navFor(role).map((g) => (
          <div key={g.key}>
            {!collapsed ? (
              <div className="mb-1.5 flex items-center gap-2 px-3 text-[10px] font-bold uppercase tracking-[.2em] text-muted">
                <span className="truncate">{t(g.key)}</span>
                <span className="h-px flex-1 bg-gradient-to-r from-line-strong to-transparent" />
              </div>
            ) : (
              <div className="mx-auto mb-2 h-px w-6 bg-line-strong" />
            )}
            <ul className="space-y-1">
              {g.items.map((it) => {
                const active = isActive(loc.pathname, it.to)
                const Icon = it.icon
                const link = (
                  <NavLink
                    to={it.to}
                    onClick={onNavigate}
                    className={cn(
                      'group relative flex h-11 items-center gap-3 rounded-2xl px-3 text-sm font-medium transition-colors',
                      collapsed && 'justify-center px-0',
                      active ? 'text-white' : 'text-fg-2 hover:text-fg',
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="nav-active"
                        className="absolute inset-0 -z-0 rounded-2xl bg-brand-gradient"
                        style={{ boxShadow: 'inset 0 1px 0 rgba(255,255,255,.35), 0 1px 0 #8f0005, 0 2px 0 #7f0005, 0 3px 0 #6f0004, 0 14px 28px -10px rgba(233,67,18,.9)' }}
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      />
                    )}
                    {!active && <span className="absolute inset-0 rounded-2xl bg-surface-3 opacity-0 transition-opacity group-hover:opacity-100" />}
                    <span className={cn('relative z-10 grid size-7 place-items-center rounded-lg transition-transform group-hover:scale-110', active ? 'bg-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,.3)]' : '')}>
                      <Icon className="size-[18px]" />
                    </span>
                    {!collapsed && <span className="relative z-10 flex-1 truncate">{t(it.key)}</span>}
                    {!collapsed && it.badge && (
                      <span className={cn(
                        'mono relative z-10 rounded-md px-1.5 py-0.5 text-[10px] font-bold',
                        active ? 'bg-white/25 text-white' : it.badge.tone === 'danger' ? 'bg-danger/15 text-danger' : it.badge.tone === 'success' ? 'bg-success/15 text-success' : 'bg-accent/15 text-accent',
                      )}>
                        {it.badge.value}
                      </span>
                    )}
                    {collapsed && it.badge && <span className="absolute right-1.5 top-1.5 z-10 size-2 rounded-full bg-accent ring-2 ring-bg" />}
                  </NavLink>
                )
                return <li key={it.to}>{collapsed ? <Tip content={t(it.key)} side="right">{link}</Tip> : link}</li>
              })}
            </ul>
          </div>
        ))}
      </nav>

      {!collapsed && role === 'owner' && <PlanWidget />}

      <button onClick={toggle} className="mx-3 mb-4 hidden h-9 items-center justify-center gap-2 rounded-xl text-xs font-semibold text-muted hover:bg-surface-3 hover:text-fg lg:flex cursor-pointer">
        <ChevronsLeft className={cn('size-4 transition-transform', collapsed && 'rotate-180')} />
        {!collapsed && t('nav.collapse')}
      </button>
    </div>
  )
}

export function Sidebar() {
  const collapsed = useUI((s) => s.collapsed)
  const mobile = useUI((s) => s.mobileNav)
  const setMobile = useUI((s) => s.setMobileNav)
  return (
    <>
      <motion.aside
        animate={{ width: collapsed ? 88 : 284 }}
        transition={{ type: 'spring', stiffness: 260, damping: 30 }}
        className="sticky top-3 z-40 ml-3 mt-3 hidden h-[calc(100vh-1.5rem)] shrink-0 lg:block"
      >
        <div className="slab h-full !rounded-[28px] !p-0">
          <SidebarBody collapsed={collapsed} />
        </div>
      </motion.aside>

      <AnimatePresence>
        {mobile && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm lg:hidden" onClick={() => setMobile(false)} />
            <motion.aside initial={{ x: -320, rotateY: 30 }} animate={{ x: 0, rotateY: 0 }} exit={{ x: -320, rotateY: 30 }} transition={{ type: 'spring', stiffness: 260, damping: 28 }} className="fixed inset-y-2 left-2 z-50 w-[284px] lg:hidden" style={{ transformPerspective: 1000 }}>
              <div className="slab relative h-full !rounded-[28px] !bg-surface-2 !p-0">
                <button onClick={() => setMobile(false)} className="absolute right-3 top-6 z-10 rounded-lg p-1.5 text-muted hover:bg-surface-3"><X className="size-4" /></button>
                <SidebarBody collapsed={false} onNavigate={() => setMobile(false)} />
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
