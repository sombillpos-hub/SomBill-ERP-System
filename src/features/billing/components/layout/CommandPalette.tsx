import { useEffect } from 'react'
import { useNavigate } from 'react-router'
import { Command } from 'cmdk'
import { Dialog as DialogPrimitive } from 'radix-ui'
import { ArrowRight, Languages, Search, SunMoon, FileText, Rocket, KeyRound, MessageCircle, Wallet, Siren, TicketPercent, Building2 } from 'lucide-react'
import { useUI } from '@billing/store/ui'
import { useT, useL } from '@billing/i18n'
import { navFor } from './nav'
import { useBilling } from '@billing/store/billing'
import { useAdmin } from '@billing/store/admin'
import { useAuth } from '@billing/store/auth'
import { fmtUSD } from '@billing/lib/utils'
import { Kbd } from '@billing/components/ui/primitives'

function Item({ onSelect, icon, label, hint, value }: { onSelect: () => void; icon: React.ReactNode; label: string; hint?: string; value?: string }) {
  return (
    <Command.Item value={value ?? label} onSelect={onSelect} className="group flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-fg-2 outline-none">
      <span className="grid size-8 place-items-center rounded-lg border border-line bg-surface-3 text-accent [&_svg]:size-4">{icon}</span>
      <span className="flex-1 truncate font-medium">{label}</span>
      {hint && <span className="mono text-[11px] text-muted">{hint}</span>}
      <ArrowRight className="cmdk-arrow size-4 -translate-x-1 text-accent opacity-0 transition" />
    </Command.Item>
  )
}

export function CommandPalette() {
  const t = useT()
  const nav = useNavigate()
  const open = useUI((s) => s.cmdOpen)
  const setOpen = useUI((s) => s.setCmdOpen)
  const toggleTheme = useUI((s) => s.toggleTheme)
  const toggleLang = useUI((s) => s.toggleLang)
  const L = useL()
  const admin = useAuth((s) => s.user?.role === 'super_admin')
  const invoices = useBilling((s) => s.invoices)
  const tenants = useAdmin((s) => s.tenants)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen(!useUI.getState().cmdOpen)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [setOpen])

  const go = (to: string) => { nav(to); setOpen(false) }

  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-[90] bg-black/60 backdrop-blur-md data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content className="fixed left-1/2 top-[12vh] z-[91] w-[calc(100vw-2rem)] max-w-2xl -translate-x-1/2 outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=open]:slide-in-from-top-4">
          <DialogPrimitive.Title className="sr-only">Command palette</DialogPrimitive.Title>
          <DialogPrimitive.Description className="sr-only">Search pages, products and actions</DialogPrimitive.Description>
          <Command className="slab beam !bg-surface-2 overflow-hidden !rounded-[24px] !p-0" loop>
            <div className="flex items-center gap-3 border-b border-line px-5">
              <Search className="size-5 text-accent" />
              <Command.Input autoFocus placeholder={t('cmd.placeholder')} className="h-16 flex-1 bg-transparent text-base outline-none placeholder:text-muted" />
              <Kbd>ESC</Kbd>
            </div>
            <Command.List className="max-h-[56vh] overflow-y-auto p-2">
              <Command.Empty className="py-12 text-center text-sm text-muted">{t('cmd.empty')}</Command.Empty>
              <Command.Group heading={t('cmd.actions')}>
                {admin ? (<>
                  <Item icon={<Siren />} label={L('Isku day lacagaha fashilmay', 'Retry failed payments')} onSelect={() => go('/billing/admin/dunning')} />
                  <Item icon={<TicketPercent />} label={L('Kuuboon cusub', 'New coupon')} onSelect={() => go('/billing/admin/coupons?new=1')} />
                </>) : (<>
                  <Item icon={<Rocket />} label={L('Kor u qaad qorshaha', 'Upgrade plan')} onSelect={() => go('/billing/plans')} />
                  <Item icon={<KeyRound />} label={L('Iibso liisan laan cusub', 'Buy a branch license')} onSelect={() => go('/billing/addons?buy=branch')} />
                  <Item icon={<MessageCircle />} label={L('Ku shubo fariimo WhatsApp', 'Top up WhatsApp credits')} onSelect={() => go('/billing/addons?buy=wa1000')} />
                  <Item icon={<Wallet />} label={L('Ku dar hab lacag-bixin', 'Add payment method')} onSelect={() => go('/billing/payment-methods?new=1')} />
                </>)}
                <Item icon={<SunMoon />} label={t('cmd.toggleTheme')} onSelect={() => { toggleTheme(); setOpen(false) }} />
                <Item icon={<Languages />} label={t('cmd.toggleLang')} onSelect={() => { toggleLang(); setOpen(false) }} />
              </Command.Group>
              <Command.Group heading={t('cmd.pages')}>
                {navFor(admin ? 'super_admin' : 'owner').flatMap((g) => g.items).map((n) => (
                  <Item key={n.to} icon={<n.icon />} label={t(n.key)} hint={n.to} onSelect={() => go(n.to)} />
                ))}
              </Command.Group>
              {admin ? (
                <Command.Group heading={t('cmd.tenants')}>
                  {tenants.map((x) => (
                    <Item key={x.id} value={`${x.name} ${x.id} ${x.owner}`} icon={<Building2 />} label={x.name} hint={`${x.id} · ${x.status}`} onSelect={() => go(`/billing/admin/subscriptions?id=${x.id}`)} />
                  ))}
                </Command.Group>
              ) : (
                <Command.Group heading={t('cmd.invoices')}>
                  {invoices.map((i) => (
                    <Item key={i.id} value={`${i.number} ${i.status}`} icon={<FileText />} label={i.number} hint={`${fmtUSD(i.total, 2)} · ${i.status}`} onSelect={() => go(`/billing/invoices?id=${i.id}`)} />
                  ))}
                </Command.Group>
              )}
            </Command.List>
            <div className="flex items-center gap-4 border-t border-line px-5 py-2.5 text-[11px] text-muted">
              <span className="flex items-center gap-1"><Kbd>↑</Kbd><Kbd>↓</Kbd> navigate</span>
              <span className="flex items-center gap-1"><Kbd>↵</Kbd> select</span>
              <span className="ml-auto font-display font-semibold"><span className="text-fg">Som</span><span className="text-accent">Bill</span> Command</span>
            </div>
          </Command>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}
