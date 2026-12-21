import { LayoutDashboard, Layers, KeyRound, Puzzle, Gauge, Receipt, Wallet, Bell, UserRound, TrendingUp, Building2, Siren, TicketPercent, Settings2, type LucideIcon } from 'lucide-react'
import type { TKey } from '@billing/i18n'
import type { Role } from '@billing/store/auth'

export interface NavItem { key: TKey; to: string; icon: LucideIcon; badge?: { value: string; tone: 'brand' | 'danger' | 'success' } }
export interface NavGroup { key: TKey; items: NavItem[] }

export const OWNER_NAV: NavGroup[] = [
  { key: 'g.billing', items: [
    { key: 'nav.overview', to: '/billing', icon: LayoutDashboard },
    { key: 'nav.plans', to: '/billing/plans', icon: Layers },
    { key: 'nav.licenses', to: '/billing/licenses', icon: KeyRound },
    { key: 'nav.addons', to: '/billing/addons', icon: Puzzle },
    { key: 'nav.usage', to: '/billing/usage', icon: Gauge },
    { key: 'nav.invoices', to: '/billing/invoices', icon: Receipt },
    { key: 'nav.methods', to: '/billing/payment-methods', icon: Wallet },
  ] },
  { key: 'g.account', items: [
    { key: 'nav.notifications', to: '/billing/notifications', icon: Bell },
    { key: 'nav.profile', to: '/billing/profile', icon: UserRound },
  ] },
]

export const ADMIN_NAV: NavGroup[] = [
  { key: 'g.platform', items: [
    { key: 'nav.revenue', to: '/billing/admin/revenue', icon: TrendingUp },
    { key: 'nav.subs', to: '/billing/admin/subscriptions', icon: Building2 },
  ] },
  { key: 'g.ops', items: [
    { key: 'nav.dunning', to: '/billing/admin/dunning', icon: Siren, badge: { value: '9', tone: 'danger' } },
    { key: 'nav.coupons', to: '/billing/admin/coupons', icon: TicketPercent },
    { key: 'nav.settings', to: '/billing/admin/settings', icon: Settings2 },
  ] },
  { key: 'g.account', items: [
    { key: 'nav.notifications', to: '/billing/admin/notifications', icon: Bell },
  ] },
]

export const navFor = (role: Role) => (role === 'super_admin' ? ADMIN_NAV : OWNER_NAV)
export const ALL_NAV = [...OWNER_NAV, ...ADMIN_NAV].flatMap((g) => g.items)
/** Exact match for index routes, prefix match otherwise (/billing vs /billing/plans). */
export const isActive = (path: string, to: string) => (to === '/billing' ? path === to : path === to || path.startsWith(to + '/'))
