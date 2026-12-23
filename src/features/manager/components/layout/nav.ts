import {
  LayoutDashboard, Package, FolderTree, Award, Warehouse, ArrowLeftRight, Truck, ShoppingCart, Receipt, FileText, Users, CheckCircle2,
  Wallet, HandCoins, BookOpen, LineChart, UserCog, MessageCircle, FileBarChart, Store, ShieldCheck, Settings, Bell, UserRound, History, CreditCard, Trash2, Rocket, ShoppingBag, Smartphone, Printer,
  type LucideIcon,
} from 'lucide-react'
import type { TKey } from '@manager/i18n'

export interface NavItem { key: TKey; to: string; icon: LucideIcon; badge?: { value: string; tone: 'brand' | 'danger' | 'success' } }
export interface NavGroup { key: TKey; items: NavItem[] }

const M = '/manager'
export const NAV: NavGroup[] = [
  { key: 'g.overview', items: [
    { key: 'nav.dashboard', to: `${M}/dashboard`, icon: LayoutDashboard },
    { key: 'nav.approvals', to: `${M}/approvals`, icon: CheckCircle2, badge: { value: '7', tone: 'danger' } },
  ] },
  { key: 'g.catalog', items: [
    { key: 'nav.products', to: `${M}/products`, icon: Package, badge: { value: '36', tone: 'brand' } },
    { key: 'nav.categories', to: `${M}/categories`, icon: FolderTree },
    { key: 'nav.brands', to: `${M}/brands`, icon: Award },
    { key: 'nav.inventory', to: `${M}/inventory`, icon: Warehouse, badge: { value: '8', tone: 'danger' } },
    { key: 'nav.transfers', to: `${M}/stock-transfers`, icon: ArrowLeftRight, badge: { value: '2', tone: 'success' } },
  ] },
  { key: 'g.purchasing', items: [
    { key: 'nav.suppliers', to: `${M}/suppliers`, icon: Truck },
    { key: 'nav.purchases', to: `${M}/purchases`, icon: ShoppingCart },
  ] },
  { key: 'g.sales', items: [
    { key: 'nav.sales', to: `${M}/sales`, icon: Receipt },
    { key: 'nav.quotations', to: `${M}/quotations`, icon: FileText, badge: { value: '4', tone: 'brand' } },
    { key: 'nav.customers', to: `${M}/customers`, icon: Users },
  ] },
  { key: 'g.finance', items: [
    { key: 'nav.payments', to: `${M}/payments`, icon: Wallet },
    { key: 'nav.expenses', to: `${M}/expenses`, icon: HandCoins },
    { key: 'nav.accounting', to: `${M}/accounting`, icon: BookOpen },
    { key: 'nav.financial', to: `${M}/financial`, icon: LineChart },
    { key: 'nav.hr', to: `${M}/hr-payroll`, icon: UserCog },
  ] },
  { key: 'g.admin', items: [
    { key: 'nav.whatsapp', to: `${M}/whatsapp`, icon: MessageCircle, badge: { value: '3', tone: 'success' } },
    { key: 'nav.reports', to: `${M}/reports`, icon: FileBarChart },
    { key: 'nav.branches', to: `${M}/branches`, icon: Store },
    { key: 'nav.employees', to: `${M}/employees`, icon: ShieldCheck },
    { key: 'nav.activity', to: `${M}/activity`, icon: History },
    { key: 'nav.billing', to: '/billing', icon: CreditCard, badge: { value: 'PRO', tone: 'brand' } },
    { key: 'nav.onboarding', to: '/onboarding/welcome', icon: Rocket },
    { key: 'nav.storefront', to: '/store', icon: ShoppingBag, badge: { value: 'LIVE', tone: 'success' } },
    { key: 'nav.mobileApp', to: '/mobile', icon: Smartphone },
    { key: 'nav.printStudio', to: '/templates', icon: Printer },
    { key: 'nav.settings', to: `${M}/settings`, icon: Settings },
  ] },
  { key: 'g.account', items: [
    { key: 'nav.notifications', to: `${M}/notifications`, icon: Bell },
    { key: 'nav.recycleBin', to: `${M}/recycle-bin`, icon: Trash2 },
    { key: 'nav.profile', to: `${M}/profile`, icon: UserRound },
  ] },
]

export const ALL_NAV = NAV.flatMap((g) => g.items)
