import { LayoutDashboard, ScanBarcode, PackageSearch, History, ReceiptText, Users, Undo2, Vault, MonitorSmartphone, Bell, UserRound, Trash2, Printer, type LucideIcon } from 'lucide-react'
import type { TKey } from '@cashier/i18n'

export interface NavItem { key: TKey; to: string; icon: LucideIcon; badge?: { value: string; tone: 'brand' | 'danger' | 'success' }; kbd?: string }
export interface NavGroup { key: TKey; items: NavItem[] }

const C = '/cashier'
export const NAV: NavGroup[] = [
  { key: 'g.overview', items: [
    { key: 'nav.dashboard', to: `${C}/dashboard`, icon: LayoutDashboard },
  ] },
  { key: 'g.sales', items: [
    { key: 'nav.pos', to: `${C}/pos`, icon: ScanBarcode, kbd: 'F2' },
    { key: 'nav.products', to: `${C}/products`, icon: PackageSearch },
    { key: 'nav.history', to: `${C}/sales-history`, icon: History },
    { key: 'nav.receipts', to: `${C}/receipts`, icon: ReceiptText },
  ] },
  { key: 'g.ops', items: [
    { key: 'nav.customers', to: `${C}/customers`, icon: Users },
    { key: 'nav.returns', to: `${C}/returns`, icon: Undo2 },
    { key: 'nav.shifts', to: `${C}/shifts`, icon: Vault },
    { key: 'nav.display', to: `${C}/customer-display`, icon: MonitorSmartphone },
    { key: 'nav.printTemplates', to: '/templates/t/receipt', icon: Printer },
  ] },
  { key: 'g.account', items: [
    { key: 'nav.notifications', to: `${C}/notifications`, icon: Bell },
    { key: 'nav.recycleBin', to: `${C}/recycle-bin`, icon: Trash2 },
    { key: 'nav.profile', to: `${C}/profile`, icon: UserRound },
  ] },
]

export const ALL_NAV = NAV.flatMap((g) => g.items)
