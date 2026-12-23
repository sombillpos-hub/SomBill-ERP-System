import { LayoutDashboard, Package, Boxes, ArrowLeftRight, ShoppingCart, Truck, Siren, ScanLine, Warehouse, FileBarChart, Bell, UserRound, Trash2, Printer, type LucideIcon } from 'lucide-react'
import type { TKey } from '@inventory/i18n'

export interface NavItem { key: TKey; to: string; icon: LucideIcon; badge?: { value: string; tone: 'brand' | 'danger' | 'success' }; kbd?: string; extra?: boolean }
export interface NavGroup { key: TKey; items: NavItem[] }

export const A = '/inventory'
export const NAV: NavGroup[] = [
  { key: 'g.overview', items: [
    { key: 'nav.dashboard', to: `${A}/dashboard`, icon: LayoutDashboard, kbd: 'D' },
  ] },
  { key: 'g.catalog', items: [
    { key: 'nav.products', to: `${A}/products`, icon: Package, kbd: 'P' },
    { key: 'nav.stock', to: `${A}/stock`, icon: Boxes, kbd: 'S' },
    { key: 'nav.transfers', to: `${A}/transfers`, icon: ArrowLeftRight, badge: { value: '3', tone: 'brand' }, kbd: 'T' },
    { key: 'nav.counts', to: `${A}/stock-count`, icon: ScanLine, extra: true, kbd: 'C' },
    { key: 'nav.warehouse', to: `${A}/warehouse`, icon: Warehouse, extra: true },
    { key: 'nav.labelStudio', to: '/templates/t/labels-sheet', icon: Printer, extra: true },
  ] },
  { key: 'g.supply', items: [
    { key: 'nav.purchases', to: `${A}/purchases`, icon: ShoppingCart, badge: { value: '4', tone: 'brand' }, kbd: 'G' },
    { key: 'nav.suppliers', to: `${A}/suppliers`, icon: Truck },
    { key: 'nav.alerts', to: `${A}/alerts`, icon: Siren, badge: { value: '!', tone: 'danger' }, kbd: 'A' },
    { key: 'nav.reports', to: `${A}/reports`, icon: FileBarChart, extra: true, kbd: 'R' },
  ] },
  { key: 'g.account', items: [
    { key: 'nav.notifications', to: `${A}/notifications`, icon: Bell },
    { key: 'nav.recycleBin', to: `${A}/recycle-bin`, icon: Trash2 },
    { key: 'nav.profile', to: `${A}/profile`, icon: UserRound },
  ] },
]

export const ALL_NAV = NAV.flatMap((g) => g.items)
