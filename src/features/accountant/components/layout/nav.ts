import { LayoutDashboard, BookOpen, BookText, Receipt, ArrowLeftRight, Wallet, FileBarChart, Landmark, PiggyBank, Scale, LockKeyhole, Bell, UserRound, Trash2, Printer, type LucideIcon } from 'lucide-react'
import type { TKey } from '@accountant/i18n'

export interface NavItem { key: TKey; to: string; icon: LucideIcon; badge?: { value: string; tone: 'brand' | 'danger' | 'success' }; kbd?: string; extra?: boolean }
export interface NavGroup { key: TKey; items: NavItem[] }

const A = '/accountant'
export const NAV: NavGroup[] = [
  { key: 'g.overview', items: [
    { key: 'nav.dashboard', to: `${A}/dashboard`, icon: LayoutDashboard },
  ] },
  { key: 'g.accounting', items: [
    { key: 'nav.accounts', to: `${A}/accounts`, icon: BookOpen },
    { key: 'nav.journals', to: `${A}/journals`, icon: BookText, badge: { value: '2', tone: 'brand' }, kbd: 'J' },
  ] },
  { key: 'g.cash', items: [
    { key: 'nav.expenses', to: `${A}/expenses`, icon: Receipt, badge: { value: '5', tone: 'danger' }, kbd: 'E' },
    { key: 'nav.payments', to: `${A}/payments`, icon: ArrowLeftRight, badge: { value: '4', tone: 'danger' } },
    { key: 'nav.banking', to: `${A}/banking`, icon: Landmark, extra: true },
    { key: 'nav.payroll', to: `${A}/payroll`, icon: Wallet },
  ] },
  { key: 'g.statements', items: [
    { key: 'nav.reports', to: `${A}/reports`, icon: FileBarChart, kbd: 'R' },
    { key: 'nav.budgets', to: `${A}/budgets`, icon: PiggyBank, extra: true },
    { key: 'nav.tax', to: `${A}/tax-zakat`, icon: Scale, extra: true },
    { key: 'nav.close', to: `${A}/period-close`, icon: LockKeyhole, extra: true },
    { key: 'nav.printStudio', to: '/templates/t/invoice', icon: Printer, extra: true },
  ] },
  { key: 'g.account', items: [
    { key: 'nav.notifications', to: `${A}/notifications`, icon: Bell },
    { key: 'nav.recycleBin', to: `${A}/recycle-bin`, icon: Trash2 },
    { key: 'nav.profile', to: `${A}/profile`, icon: UserRound },
  ] },
]

export const ALL_NAV = NAV.flatMap((g) => g.items)
