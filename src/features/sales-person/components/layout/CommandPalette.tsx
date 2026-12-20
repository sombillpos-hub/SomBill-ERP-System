import { useEffect } from 'react'
import { useNavigate } from 'react-router'
import { Command } from 'cmdk'
import { Dialog as DialogPrimitive } from 'radix-ui'
import { ArrowRight, Package, Languages, Search, SunMoon, UserRound, PackagePlus, UserPlus, FileText, KanbanSquare, MessageCircle, ReceiptText } from 'lucide-react'
import { useUI } from '@sales/store/ui'
import { useT } from '@sales/i18n'
import { ALL_NAV } from './nav'
import { products } from '@sales/data/mock'
import { useSales } from '@sales/store/sales'
import { fmtUSD } from '@sales/lib/utils'
import { Kbd } from '@sales/components/ui/primitives'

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
  const customers = useSales((s) => s.customers)
  const quotes = useSales((s) => s.quotes)
  const orders = useSales((s) => s.orders)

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
                <Item icon={<PackagePlus />} label={t('cmd.newOrder')} hint="N" onSelect={() => go('/sales/wholesale?new=1')} />
                <Item icon={<FileText />} label={t('cmd.newQuote')} hint="Q" onSelect={() => go('/sales/quotations?new=1')} />
                <Item icon={<UserPlus />} label={t('cmd.newCustomer')} onSelect={() => go('/sales/customers?new=1')} />
                <Item icon={<KanbanSquare />} label={t('cmd.newDeal')} onSelect={() => go('/sales/pipeline?new=1')} />
                <Item icon={<MessageCircle />} label={t('cmd.broadcast')} onSelect={() => go('/sales/whatsapp?broadcast=1')} />
                <Item icon={<SunMoon />} label={t('cmd.toggleTheme')} hint="⇧ T" onSelect={() => { toggleTheme(); setOpen(false) }} />
                <Item icon={<Languages />} label={t('cmd.toggleLang')} hint="⇧ L" onSelect={() => { toggleLang(); setOpen(false) }} />
              </Command.Group>
              <Command.Group heading={t('cmd.pages')}>
                {ALL_NAV.map((n) => (
                  <Item key={n.to} icon={<n.icon />} label={t(n.key)} hint={n.to.replace('/sales', '')} onSelect={() => go(n.to)} />
                ))}
              </Command.Group>
              <Command.Group heading={t('cmd.products')}>
                {products.slice(0, 20).map((p) => (
                  <Item key={p.id} value={`${p.name} ${p.sku} ${p.brand}`} icon={<Package />} label={`${p.emoji} ${p.name}`} hint={`${p.sku} · ${fmtUSD(p.wholesale)} ws`} onSelect={() => go(`/sales/price-list?q=${encodeURIComponent(p.name)}`)} />
                ))}
              </Command.Group>
              <Command.Group heading="Orders · Quotes">
                {[...orders.slice(0, 8).map((o) => ({ id: o.id, who: o.customer, total: o.total, to: `/sales/wholesale?id=${o.id}` })), ...quotes.slice(0, 8).map((q) => ({ id: q.id, who: q.customer, total: q.total, to: `/sales/quotations?id=${q.id}` }))].map((x) => (
                  <Item key={x.id} value={`${x.id} ${x.who}`} icon={<ReceiptText />} label={`${x.id} · ${x.who}`} hint={fmtUSD(x.total)} onSelect={() => go(x.to)} />
                ))}
              </Command.Group>
              <Command.Group heading={t('cmd.customers')}>
                {customers.slice(0, 16).map((c) => (
                  <Item key={c.id} value={`${c.name} ${c.id} ${c.phone}`} icon={<UserRound />} label={c.name} hint={`${c.id} · ${c.city}`} onSelect={() => go(`/sales/customers?id=${c.id}`)} />
                ))}
              </Command.Group>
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
