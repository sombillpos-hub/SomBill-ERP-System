import { useLocation, useNavigate } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { Bell, Check, ChevronDown, CreditCard, Globe2, Inbox, LogOut, Menu, Moon, Search, Server, Settings, ShieldAlert, Sun, UserRound, Building2, MapPin } from 'lucide-react'
import { useUI } from '@super-admin/store/ui'
import { useAuth } from '@super-admin/store/auth'
import { useNotifications } from '@super-admin/store/notifications'
import { useT } from '@super-admin/i18n'
import { ALL_NAV } from './nav'
import { cn } from '@super-admin/lib/utils'
import { Avatar, Kbd, Popover, PopoverContent, PopoverTrigger, Tip } from '@super-admin/components/ui/primitives'
import { Dropdown, DropdownContent, DropdownItem, DropdownLabel, DropdownSeparator, DropdownTrigger } from '@super-admin/components/ui/overlays'
import type { NotifKind } from '@super-admin/data/mock'

export const notifIcon: Record<NotifKind, { icon: typeof Bell; cls: string }> = {
  tenant: { icon: Building2, cls: '' },
  billing: { icon: CreditCard, cls: 'c-success' },
  security: { icon: ShieldAlert, cls: 'c-danger' },
  system: { icon: Server, cls: 'c-info' },
  inquiry: { icon: Inbox, cls: 'c-violet' },
}

const REGIONS = [
  { id: 'all', label: 'All regions', flag: '🌍', count: 487 },
  { id: 'banadir', label: 'Banadir · Mogadishu', flag: '🇸🇴', count: 212 },
  { id: 'somaliland', label: 'Hargeisa · Berbera', flag: '🇸🇴', count: 96 },
  { id: 'puntland', label: 'Garowe · Bosaso', flag: '🇸🇴', count: 74 },
  { id: 'jubaland', label: 'Kismayo · Baidoa', flag: '🇸🇴', count: 51 },
  { id: 'intl', label: 'Nairobi · Djibouti', flag: '🌐', count: 54 },
]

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
        <button onClick={() => nav('/super-admin/notifications')} className="w-full border-t border-line py-3 text-center text-xs font-semibold text-accent hover:bg-surface-3 cursor-pointer">{t('top.viewAll')} →</button>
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

function RegionSwitcher() {
  const t = useT()
  const region = useUI((s) => s.region)
  const setRegion = useUI((s) => s.setRegion)
  const cur = REGIONS.find((r) => r.id === region) ?? REGIONS[0]!
  return (
    <Dropdown>
      <DropdownTrigger asChild>
        <button className="hidden h-10 items-center gap-2 rounded-xl border border-line bg-surface-3 pl-2.5 pr-2 text-sm font-semibold text-fg-2 hover:text-fg xl:flex cursor-pointer shadow-[0_2px_0_var(--slab-edge-2)]">
          <MapPin className="size-4 text-accent" />
          <span className="max-w-36 truncate">{cur.id === 'all' ? t('top.allRegions') : cur.label}</span>
          <ChevronDown className="size-3.5 text-muted" />
        </button>
      </DropdownTrigger>
      <DropdownContent className="w-72">
        <DropdownLabel>{t('top.region')}</DropdownLabel>
        {REGIONS.map((r) => (
          <DropdownItem key={r.id} onSelect={() => setRegion(r.id)}>
            <span className="text-base">{r.flag}</span>
            <span className="flex-1">{r.id === 'all' ? t('top.allRegions') : r.label}</span>
            <span className="mono text-[10px] text-muted">{r.count}</span>
            {r.id === region && <Check className="text-accent" />}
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
        <button className="flex h-10 items-center gap-2.5 rounded-xl border border-line bg-surface-3 pl-1 pr-2.5 hover:border-line-strong cursor-pointer shadow-[0_2px_0_var(--slab-edge-2)]">
          <Avatar name={user.name} hue={user.avatarHue} size={32} />
          <div className="hidden text-left leading-tight md:block">
            <div className="max-w-32 truncate text-xs font-semibold">{user.name}</div>
            <div className="text-[10px] font-semibold text-accent">{t('top.superAdmin')}</div>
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
        <DropdownItem onSelect={() => nav('/super-admin/profile')}><UserRound />{t('top.profile')}</DropdownItem>
        <DropdownItem onSelect={() => nav('/super-admin/settings')}><Settings />{t('top.settings')}</DropdownItem>
        <DropdownItem onSelect={() => nav('/super-admin/system-health')}><Globe2 />{t('nav.health')}</DropdownItem>
        <DropdownSeparator />
        <DropdownItem danger onSelect={() => { logout(); nav('/login') }}><LogOut />{t('top.logout')}</DropdownItem>
      </DropdownContent>
    </Dropdown>
  )
}

export function Topbar() {
  const t = useT()
  const loc = useLocation()
  const setCmd = useUI((s) => s.setCmdOpen)
  const setMobile = useUI((s) => s.setMobileNav)
  const current = ALL_NAV.find((n) => loc.pathname.startsWith(n.to))

  return (
    <header className="sticky top-3 z-30 mx-3 mt-3 lg:ml-4">
      <div className="slab flex h-[68px] items-center gap-3 !rounded-[22px] px-3 sm:px-4">
        <button onClick={() => setMobile(true)} className="grid size-10 place-items-center rounded-xl border border-line bg-surface-3 lg:hidden cursor-pointer"><Menu className="size-5" /></button>

        <div className="hidden w-[190px] shrink-0 md:block">
          <div className="whitespace-nowrap text-[10px] font-bold uppercase tracking-[.2em] text-muted">/super-admin</div>
          <div className="truncate font-display text-base font-semibold">{current ? t(current.key) : 'SomBill'}</div>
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
          <div className="hidden items-center gap-1.5 rounded-xl border border-success/25 bg-success/10 px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-success 2xl:flex">
            <span className="live-dot size-1.5 rounded-full bg-success" /> Realtime
          </div>
          <RegionSwitcher />
          <div className="hidden sm:block"><LangToggle /></div>
          <ThemeToggle />
          <NotificationBell />
          <ProfileMenu />
        </div>
      </div>
    </header>
  )
}
