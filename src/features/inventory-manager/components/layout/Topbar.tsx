import { useLocation, useNavigate } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { toast } from 'sonner'
import { Bell, Check, ChevronDown, Wallet, LogOut, Menu, Moon, Search, Server, Settings, Sun, UserRound, Receipt, Package, CheckCircle2, Store, Warehouse, PackagePlus, ScanLine, FileBarChart, Layers } from 'lucide-react'
import { useInv } from '@inventory/store/inv'
import { ScanDialog } from '@inventory/components/inv/ScanDialog'
import { branches } from '@inventory/data/mock'
import { useUI } from '@inventory/store/ui'
import { useAuth } from '@inventory/store/auth'
import { useNotifications } from '@inventory/store/notifications'
import { useT } from '@inventory/i18n'
import { ALL_NAV } from './nav'
import { cn } from '@inventory/lib/utils'
import { Avatar, Kbd, Popover, PopoverContent, PopoverTrigger, Tip } from '@inventory/components/ui/primitives'
import { Dropdown, DropdownContent, DropdownItem, DropdownLabel, DropdownSeparator, DropdownTrigger } from '@inventory/components/ui/overlays'
import type { NotifKind } from '@inventory/data/mock'

export const notifIcon: Record<NotifKind, { icon: typeof Bell; cls: string }> = {
  sale: { icon: Receipt, cls: '' },
  payment: { icon: Wallet, cls: 'c-success' },
  stock: { icon: Package, cls: 'c-warning' },
  approval: { icon: CheckCircle2, cls: 'c-violet' },
  system: { icon: Server, cls: 'c-info' },
}

function NotificationBell() {
  const t = useT()
  const nav = useNavigate()
  const { items, markAll, markRead } = useNotifications()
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
        <button onClick={() => nav('/inventory/notifications')} className="w-full border-t border-line py-3 text-center text-xs font-semibold text-accent hover:bg-surface-3 cursor-pointer">{t('top.viewAll')} →</button>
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

function BranchSwitcher() {
  const t = useT()
  const branch = useUI((s) => s.branch)
  const setBranch = useUI((s) => s.setBranch)
  const cur = branches.find((b) => b.id === branch)
  return (
    <Dropdown>
      <DropdownTrigger asChild>
        <button className="hidden h-10 shrink-0 items-center gap-1.5 rounded-xl border border-line bg-surface-3 pl-2.5 pr-2 text-xs font-semibold text-fg-2 hover:text-fg xl:flex cursor-pointer shadow-[0_2px_0_var(--slab-edge-2)]">
          {cur ? <Store className="size-4 shrink-0 text-accent" /> : <Layers className="size-4 shrink-0 text-accent" />}
          <span className="max-w-24 truncate">{cur ? cur.name : t('top.allBranches').split(' (')[0]}</span>
          <ChevronDown className="size-3.5 shrink-0 text-muted" />
        </button>
      </DropdownTrigger>
      <DropdownContent className="w-80">
        <DropdownLabel>{t('top.branch')}</DropdownLabel>
        <DropdownItem onSelect={() => setBranch('all')}>
          <span className="grid size-8 place-items-center rounded-lg bg-brand-gradient text-white"><Layers /></span>
          <span className="min-w-0 flex-1"><span className="block truncate">{t('top.allBranches')}</span><span className="block truncate text-[10px] text-muted">4 shops + warehouse</span></span>
          {branch === 'all' && <Check className="text-accent" />}
        </DropdownItem>
        {branches.map((b) => (
          <DropdownItem key={b.id} onSelect={() => setBranch(b.id)}>
            <span className="grid size-8 place-items-center rounded-lg text-white" style={{ background: `linear-gradient(145deg,hsl(${b.hue + 20} 95% 58%),hsl(${b.hue} 90% 38%))` }}>{b.isWarehouse ? <Warehouse /> : <Store />}</span>
            <span className="min-w-0 flex-1"><span className="block truncate">{b.name}</span><span className="block truncate text-[10px] text-muted">{b.city}</span></span>
            <span className="mono rounded-md bg-info/15 px-1.5 text-[9px] font-bold text-info">{b.isWarehouse ? 'WH' : 'SHOP'}</span>
            {b.id === branch && <Check className="text-accent" />}
          </DropdownItem>
        ))}
      </DropdownContent>
    </Dropdown>
  )
}

function ProfileMenu() {
  const t = useT()
  const nav = useNavigate()
  const user = useAuth((s) => s.user)
  const logout = useAuth((s) => s.logout)
  if (!user) return null
  return (
    <Dropdown>
      <DropdownTrigger asChild>
        <button className="flex h-10 shrink-0 items-center gap-2 rounded-xl border border-line bg-surface-3 p-1 2xl:pr-2.5 hover:border-line-strong cursor-pointer shadow-[0_2px_0_var(--slab-edge-2)]">
          <Avatar name={user.name} hue={user.avatarHue} size={32} />
          <div className="hidden text-left leading-tight 2xl:block">
            <div className="max-w-28 truncate text-xs font-semibold">{user.name}</div>
            <div className="text-[10px] font-semibold text-accent">{t('top.role')}</div>
          </div>
          <ChevronDown className="hidden size-3.5 text-muted 2xl:block" />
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
        <DropdownItem onSelect={() => nav('/inventory/profile')}><UserRound />{t('top.profile')}</DropdownItem>
        <DropdownItem onSelect={() => nav('/inventory/profile#prefs')}><Settings />{t('top.settings')}</DropdownItem>
        <DropdownItem onSelect={() => nav('/inventory/reports')}><FileBarChart />{t('nav.reports')}</DropdownItem>
        <DropdownItem onSelect={() => nav('/inventory/stock?move=in')}><PackagePlus />{t('cmd.stockIn')}</DropdownItem>
        <DropdownSeparator />
        <DropdownItem danger onSelect={() => { logout(); nav('/login') }}><LogOut />{t('top.logout')}</DropdownItem>
      </DropdownContent>
    </Dropdown>
  )
}

function ScanButton() {
  const t = useT()
  const nav = useNavigate()
  const [open, setOpen] = useState(false)
  const onCode = (code: string) => {
    const p = useInv.getState().products.find((x) => x.barcode === code || x.variants.some((v) => v.barcode === code))
    if (p) { toast.success(p.name, { description: `${code} · ${p.sku}` }); nav(`/inventory/products?id=${p.id}`) } else toast.error('Barcode not found', { description: code })
  }
  return (
    <>
      <Tip content={t('top.scan')}>
        <button onClick={() => setOpen(true)} className="hidden h-10 items-center gap-2 rounded-xl border border-success/25 bg-success/10 px-3 text-xs font-bold text-success 2xl:flex cursor-pointer">
          <ScanLine className="size-4" /><span className="mono">SCAN</span><span className="size-1.5 rounded-full bg-success live-dot" />
        </button>
      </Tip>
      <ScanDialog open={open} onOpenChange={setOpen} onCode={onCode} />
    </>
  )
}

export function Topbar() {
  const t = useT()
  const loc = useLocation()
  const setCmd = useUI((s) => s.setCmdOpen)
  const setMobile = useUI((s) => s.setMobileNav)
  const current = ALL_NAV.find((n) => (loc.pathname === n.to || loc.pathname.startsWith(n.to + '/')))
  const navTo = useNavigate()

  return (
    <header className="sticky top-3 z-30 mx-3 mt-3 lg:ml-4">
      <div className="slab flex h-[68px] items-center gap-2.5 !rounded-[22px] px-3 sm:px-4">
        <button onClick={() => setMobile(true)} className="grid size-10 shrink-0 place-items-center rounded-xl border border-line bg-surface-3 lg:hidden cursor-pointer"><Menu className="size-5" /></button>

        <div className="hidden min-w-0 max-w-[140px] shrink-0 xl:block">
          <div className="whitespace-nowrap text-[10px] font-bold uppercase tracking-[.2em] text-muted">/inventory</div>
          <div className="truncate font-display text-sm font-semibold">{current ? t(current.key) : 'SomBill'}</div>
        </div>

        <button
          onClick={() => setCmd(true)}
          className="group flex h-10 min-w-0 flex-1 max-w-[360px] items-center gap-2.5 rounded-2xl border border-line bg-surface-3 px-3 text-sm text-muted transition hover:border-accent/40 cursor-pointer shadow-[inset_0_2px_6px_rgba(0,0,0,.18)]"
        >
          <Search className="size-4 shrink-0 text-accent transition-transform group-hover:scale-110" />
          <span className="min-w-0 flex-1 truncate text-left">{t('top.search')}</span>
          <span className="hidden shrink-0 items-center gap-1 sm:flex"><Kbd>Ctrl</Kbd><Kbd>K</Kbd></span>
        </button>

        <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
          <ScanButton />
          <button onClick={() => navTo('/inventory/purchases?tab=receive')} className="btn-3d hidden h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3 text-xs font-bold lg:flex cursor-pointer"><PackagePlus className="size-4" />{t('top.receive')}<Kbd className="!border-white/30 !bg-white/15 !text-white">G</Kbd></button>
          <BranchSwitcher />
          <div className="hidden sm:block"><LangToggle /></div>
          <ThemeToggle />
          <NotificationBell />
          <ProfileMenu />
        </div>
      </div>
    </header>
  )
}
