import { LayoutDashboard, PackagePlus, FileText, KanbanSquare, History, Users, MessageCircle, Tags, Trophy, Bell, UserRound, Trash2, type LucideIcon } from 'lucide-react'
import type { TKey } from '@sales/i18n'

export interface NavItem { key: TKey; to: string; icon: LucideIcon; badge?: { value: string; tone: 'brand' | 'danger' | 'success' }; kbd?: string; extra?: boolean }
export interface NavGroup { key: TKey; items: NavItem[] }

const S = '/sales'
export const NAV: NavGroup[] = [
  { key: 'g.overview', items: [
    { key: 'nav.dashboard', to: `${S}/dashboard`, icon: LayoutDashboard },
  ] },
  { key: 'g.selling', items: [
    { key: 'nav.wholesale', to: `${S}/wholesale`, icon: PackagePlus, kbd: 'N' },
    { key: 'nav.quotations', to: `${S}/quotations`, icon: FileText, badge: { value: '5', tone: 'brand' } },
    { key: 'nav.pipeline', to: `${S}/pipeline`, icon: KanbanSquare, extra: true },
    { key: 'nav.history', to: `${S}/history`, icon: History },
  ] },
  { key: 'g.outreach', items: [
    { key: 'nav.customers', to: `${S}/customers`, icon: Users, badge: { value: '4', tone: 'danger' } },
    { key: 'nav.whatsapp', to: `${S}/whatsapp`, icon: MessageCircle, badge: { value: '6', tone: 'success' } },
    { key: 'nav.pricelist', to: `${S}/price-list`, icon: Tags, extra: true },
  ] },
  { key: 'g.performance', items: [
    { key: 'nav.commissions', to: `${S}/commissions`, icon: Trophy, extra: true },
  ] },
  { key: 'g.account', items: [
    { key: 'nav.notifications', to: `${S}/notifications`, icon: Bell },
    { key: 'nav.recycleBin', to: `${S}/recycle-bin`, icon: Trash2 },
    { key: 'nav.profile', to: `${S}/profile`, icon: UserRound },
  ] },
]

export const ALL_NAV = NAV.flatMap((g) => g.items)
