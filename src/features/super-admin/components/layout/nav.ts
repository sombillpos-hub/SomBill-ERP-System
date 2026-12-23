import {
  LayoutDashboard, Building2, Layers, CreditCard, Inbox, BarChart3, ShieldCheck, Settings, Activity, Bell, UserRound, TrendingUp, Trash2, Rocket, Printer,
  type LucideIcon,
} from 'lucide-react'
import type { TKey } from '@super-admin/i18n'

export interface NavItem { key: TKey; to: string; icon: LucideIcon; badge?: { value: string; tone: 'brand' | 'danger' | 'success' } }
export interface NavGroup { key: TKey; items: NavItem[] }

export const NAV: NavGroup[] = [
  { key: 'nav.overview', items: [{ key: 'nav.dashboard', to: '/super-admin/dashboard', icon: LayoutDashboard }] },
  {
    key: 'nav.tenants',
    items: [
      { key: 'nav.organizations', to: '/super-admin/organizations', icon: Building2, badge: { value: '487', tone: 'brand' } },
      { key: 'nav.plans', to: '/super-admin/plans', icon: Layers },
      { key: 'nav.subscriptions', to: '/super-admin/subscriptions', icon: CreditCard, badge: { value: '3', tone: 'danger' } },
      { key: 'nav.billingConsole', to: '/billing/admin/revenue', icon: TrendingUp, badge: { value: 'LIVE', tone: 'success' } },
      { key: 'nav.inquiries', to: '/super-admin/inquiries', icon: Inbox, badge: { value: '7', tone: 'success' } },
    ],
  },
  {
    key: 'nav.monitoring',
    items: [
      { key: 'nav.analytics', to: '/super-admin/analytics', icon: BarChart3 },
      { key: 'nav.health', to: '/super-admin/system-health', icon: Activity },
      { key: 'nav.audit', to: '/super-admin/audit-logs', icon: ShieldCheck },
      { key: 'nav.onboarding', to: '/onboarding/welcome', icon: Rocket },
      { key: 'nav.printStudio', to: '/templates', icon: Printer },
      { key: 'nav.settings', to: '/super-admin/settings', icon: Settings },
    ],
  },
  {
    key: 'nav.account',
    items: [
      { key: 'nav.notifications', to: '/super-admin/notifications', icon: Bell },
      { key: 'nav.recycleBin', to: '/super-admin/recycle-bin', icon: Trash2 },
      { key: 'nav.profile', to: '/super-admin/profile', icon: UserRound },
    ],
  },
]

export const ALL_NAV = NAV.flatMap((g) => g.items)
