import { useLocation, useNavigate } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { toast } from 'sonner'
import { Bell, Check, ChevronDown, Wallet, LogOut, Menu, Moon, Search, Server, Settings, Sun, UserRound, Receipt, KeyRound, Gauge, ArrowLeft, AlertTriangle, Hourglass, Rocket } from 'lucide-react'
import { useBilling } from '@billing/store/billing'
import { planById } from '@billing/data/billing'
import { useUI } from '@billing/store/ui'
import { useAuth } from '@billing/store/auth'
import { useNotifications } from '@billing/store/notifications'
import { useT, useL } from '@billing/i18n'
import { ALL_NAV } from './nav'
import { cn } from '@billing/lib/utils'
import { Avatar, Kbd, Popover, PopoverContent, PopoverTrigger, Tip } from '@billing/components/ui/primitives'
import { Dropdown, DropdownContent, DropdownItem, DropdownSeparator, DropdownTrigger } from '@billing/components/ui/overlays'
import type { NotifKind } from '@billing/data/billing'

export const notifIcon: Record<NotifKind, { icon: typeof Bell; cls: string }> = {
  billing: { icon: Receipt, cls: '' },
  payment: { icon: Wallet, cls: 'c-success' },
  limit: { icon: Gauge, cls: 'c-warning' },
  license: { icon: KeyRound, cls: 'c-violet' },
  system: { icon: Server, cls: 'c-info' },
}

function NotificationBell() {
  const t = useT()
  const nav = useNavigate()
  const { items, markAll, markRead } = useNotifications()
  const role = useAuth((s) => s.user?.role)
  const unread = items.filter((i) => !i.read).length
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button className="relative grid size-10 place-items-center rounded-xl border border-line bg-surface-3 text-fg-2 transition hover:text-fg cursor-pointer shadow-[0_2px_0_var(--slab-edge-2)]">
          <motion.span key={unread} initial={{ rotate: -25 }} animate={{ rotate: [-25, 20, -12, 8, 0] }} transition={{ duration: 0.7 }}>
            <Bell className="size-[18px]" />
          </motion.span>
          <AnimatePresence>
            {unread > 0 && (
              <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="mono absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-brand-gradient px-1 text-[10px] font-bold text-white ring-2 ring-bg shadow-[0_0_12px_rgba(252,131,33,.8)]">
                {unread}
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-[380px] !p-0">
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <div className="flex items-center gap-2">
            <h4 className="font-display font-semibold">{t('top.notifications')}</h4>
            <span className="flex items-center gap-1 rounded-full bg-success/12 px-2 py-0.5 text-[10px] font-bold uppercase text-success"><span className="live-dot size-1.5 rounded-full bg-success" />{t('top.live')}</span>
          </div>
          <button onClick={markAll} className="flex items-center gap-1 text-xs font-semibold text-accent hover:underline cursor-pointer"><Check className="size-3.5" />{t('top.markAll')}</button>
        </div>
        <div className="max-h-[380px] overflow-y-auto p-2">
          <AnimatePresence initial={false}>
            {items.slice(0, 8).map((n) => {
              const I = notifIcon[n.kind]
              return (
                <motion.button
                  layout
                  key={n.id}
                  initial={{ opacity: 0, height: 0, rotateX: -60 }}
                  animate={{ opacity: 1, height: 'auto', rotateX: 0 }}
                  onClick={() => markRead(n.id)}
                  className={cn('flex w-full gap-3 rounded-xl p-2.5 text-left transition hover:bg-surface-3 cursor-pointer', !n.read && 'bg-accent/5')}
                >
                  <div className={cn('cube size-9 shrink-0 [&_svg]:size-4', I.cls)}><I.icon /></div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-semibold">{n.title}</p>
                      {!n.read && <span className="size-2 shrink-0 rounded-full bg-accent shadow-[0_0_8px_#FC8321]" />}
                    </div>
                    <p className="line-clamp-2 text-xs text-muted">{n.body}</p>
                    <p className="mono mt-1 text-[10px] text-muted/80">{n.time}</p>
                  </div>
                </motion.button>
              )
            })}
          </AnimatePresence>
        </div>
        <button onClick={() => nav(role === 'super_admin' ? '/billing/admin/notifications' : '/billing/notifications')} className="w-full border-t border-line py-3 text-center text-xs font-semibold text-accent hover:bg-surface-3 cursor-pointer">{t('top.viewAll')} →</button>
      </PopoverContent>
    </Popover>
  )
}

function ThemeToggle() {
  const theme = useUI((s) => s.theme)
  const toggle = useUI((s) => s.toggleTheme)
  const t = useT()
  return (
    <Tip content={t('top.theme')}>
      <button onClick={toggle} className="relative grid size-10 place-items-center overflow-hidden rounded-xl border border-line bg-surface-3 text-fg-2 hover:text-fg cursor-pointer shadow-[0_2px_0_var(--slab-edge-2)]" style={{ perspective: 300 }}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={theme} initial={{ rotateX: 90, opacity: 0 }} animate={{ rotateX: 0, opacity: 1 }} exit={{ rotateX: -90, opacity: 0 }} transition={{ duration: 0.25 }}>
            {theme === 'dark' ? <Moon className="size-[18px] text-accent" /> : <Sun className="size-[18px] text-brand-3" />}
          </motion.span>
        </AnimatePresence>
      </button>
    </Tip>
  )
}

function LangToggle() {
  const lang = useUI((s) => s.lang)
  const setLang = useUI((s) => s.setLang)
  return (
    <div className="flex h-10 items-center rounded-xl border border-line bg-surface-3 p-1 shadow-[0_2px_0_var(--slab-edge-2)]">
      {(['so', 'en'] as const).map((l) => (
        <button key={l} onClick={() => setLang(l)} className={cn('relative h-8 w-9 rounded-lg text-xs font-bold uppercase cursor-pointer', lang === l ? 'text-white' : 'text-muted hover:text-fg')}>
          {lang === l && <motion.span layoutId="lang-pill" className="absolute inset-0 rounded-lg bg-brand-gradient shadow-[inset_0_1px_0_rgba(255,255,255,.3),0_2px_0_#7f0005]" />}
          <span className="relative">{l}</span>
        </button>
      ))}
    </div>
  )
}

/** Quick return to the main ERP dashboard for the logged-in user's role. */
function PortalSwitch() {
  const L = useL()
  const nav = useNavigate()
  const user = useAuth((s) => s.user)
  const admin = user?.role === 'super_admin'
  return (
    <button
      onClick={() => nav(admin ? '/super-admin/dashboard' : '/manager/dashboard')}
      className="hidden h-10 items-center gap-2 rounded-xl border border-line bg-surface-3 px-3 text-sm font-semibold text-fg-2 hover:border-line-strong hover:text-fg xl:flex cursor-pointer shadow-[0_2px_0_var(--slab-edge-2)]"
    >
      <ArrowLeft className="size-4 text-accent" />
      <span className="max-w-36 truncate">{admin ? L('Super Admin ERP', 'Super Admin ERP') : L('Manager ERP', 'Manager ERP')}</span>
    </button>
  )
}

/** Context-aware billing CTA: trial countdown, past-due pay button, or upgrade. */
function BillingCta() {
  const t = useT()
  const L = useL()
  const nav = useNavigate()
  const status = useBilling((s) => s.status)
  const trialLeft = useBilling((s) => s.trialLeft)
  const planId = useBilling((s) => s.planId)
  if (status === 'past_due' || status === 'suspended')
    return <button onClick={() => nav('/billing/invoices?pay=latest')} className="hidden h-10 items-center gap-2 whitespace-nowrap rounded-xl border border-danger/40 bg-danger/15 px-3.5 text-sm font-bold text-danger lg:flex cursor-pointer animate-pulse"><AlertTriangle className="size-4" />{t('top.payNow')}</button>
  if (status === 'trialing')
    return <button onClick={() => nav('/billing/plans')} className="hidden h-10 items-center gap-2 whitespace-nowrap rounded-xl border border-info/40 bg-info/12 px-3.5 text-sm font-bold text-info lg:flex cursor-pointer"><Hourglass className="size-4" /><span className="mono">{trialLeft}</span>{L('maalmood tijaabo', 'trial days')}</button>
  if (planById(planId).id === 'enterprise') return null
  return <button onClick={() => nav('/billing/plans')} className="btn-3d hidden h-10 items-center gap-2 whitespace-nowrap rounded-xl px-3.5 text-sm font-bold lg:flex cursor-pointer"><Rocket className="size-4" />{t('top.upgrade')}</button>
}

function ProfileMenu() {
  const t = useT()
  const nav = useNavigate()
  const user = useAuth((s) => s.user)
  const logout = useAuth((s) => s.logout)
  if (!user) return null
  const admin = user.role === 'super_admin'
  return (
    <Dropdown>
      <DropdownTrigger asChild>
        <button className="flex h-10 items-center gap-2.5 rounded-xl border border-line bg-surface-3 pl-1 pr-2.5 hover:border-line-strong cursor-pointer shadow-[0_2px_0_var(--slab-edge-2)]">
          <Avatar name={user.name} hue={user.avatarHue} size={32} />
          <div className="hidden text-left leading-tight md:block">
            <div className="max-w-32 truncate text-xs font-semibold">{user.name}</div>
            <div className="text-[10px] font-semibold text-accent">{admin ? t('top.superAdmin') : t('top.owner')}</div>
          </div>
          <ChevronDown className="hidden size-3.5 text-muted md:block" />
        </button>
      </DropdownTrigger>
      <DropdownContent className="w-64">
        <div className="mb-1 flex items-center gap-3 rounded-xl p-2.5" style={{ background: 'var(--sb-gradient-soft)' }}>
          <Avatar name={user.name} hue={user.avatarHue} size={40} />
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold">{user.name}</div>
            <div className="mono truncate text-[11px] text-muted">{user.email}</div>
          </div>
        </div>
        {!admin && <DropdownItem onSelect={() => nav('/billing/profile')}><UserRound />{t('top.profile')}</DropdownItem>}
        {!admin && <DropdownItem onSelect={() => nav('/billing/invoices')}><Receipt />{t('nav.invoices')}</DropdownItem>}
        {!admin && <DropdownItem onSelect={() => nav('/billing/payment-methods')}><Wallet />{t('nav.methods')}</DropdownItem>}
        {admin && <DropdownItem onSelect={() => nav('/billing/admin/settings')}><Settings />{t('nav.settings')}</DropdownItem>}
        <DropdownItem onSelect={() => nav(admin ? '/super-admin/dashboard' : '/manager/dashboard')}><ArrowLeft />{admin ? 'Super Admin ERP' : 'Manager ERP'}</DropdownItem>
        <DropdownSeparator />
        <DropdownItem danger onSelect={() => { logout(); nav('/login'); toast(t('top.logout')) }}><LogOut />{t('top.logout')}</DropdownItem>
      </DropdownContent>
    </Dropdown>
  )
}

export function Topbar() {
  const t = useT()
  const loc = useLocation()
  const setCmd = useUI((s) => s.setCmdOpen)
  const setMobile = useUI((s) => s.setMobileNav)
  const role = useAuth((s) => s.user?.role)
  const current = [...ALL_NAV].sort((a, b) => b.to.length - a.to.length).find((n) => loc.pathname === n.to || loc.pathname.startsWith(n.to + '/'))

  return (
    <header className="sticky top-3 z-30 mx-3 mt-3 lg:ml-4">
      <div className="slab flex h-[68px] items-center gap-3 !rounded-[22px] px-3 sm:px-4">
        <button onClick={() => setMobile(true)} className="grid size-10 place-items-center rounded-xl border border-line bg-surface-3 lg:hidden cursor-pointer"><Menu className="size-5" /></button>

        <div className="hidden w-[190px] shrink-0 md:block">
          <div className="whitespace-nowrap text-[10px] font-bold uppercase tracking-[.2em] text-muted">{role === 'super_admin' ? '/admin' : '/billing'}</div>
          <div className="truncate font-display text-base font-semibold">{current ? t(current.key) : loc.pathname.includes('checkout') ? t('nav.checkout') : 'SomBill'}</div>
        </div>

        <button
          onClick={() => setCmd(true)}
          className="group mx-auto flex h-11 w-full max-w-[460px] items-center gap-3 rounded-2xl border border-line bg-surface-3 px-3.5 text-sm text-muted transition hover:border-accent/40 cursor-pointer shadow-[inset_0_2px_6px_rgba(0,0,0,.18)]"
        >
          <Search className="size-4 text-accent transition-transform group-hover:scale-110" />
          <span className="flex-1 truncate text-left">{t('top.search')}</span>
          <span className="hidden items-center gap-1 sm:flex"><Kbd>Ctrl</Kbd><Kbd>K</Kbd></span>
        </button>

        <div className="flex items-center gap-2">
          {role === 'owner' && <BillingCta />}
          <PortalSwitch />
          <div className="hidden sm:block"><LangToggle /></div>
          <ThemeToggle />
          <NotificationBell />
          <ProfileMenu />
        </div>
      </div>
    </header>
  )
}
