import { useEffect } from 'react'
import { useNavigate } from 'react-router'
import { Command } from 'cmdk'
import { Dialog as DialogPrimitive } from 'radix-ui'
import { ArrowRight, Languages, Search, SunMoon, PackagePlus, PackageMinus, ArrowLeftRight, ShoppingCart, ScanLine, Printer, Package, FileText, Truck, Plus } from 'lucide-react'
import { useUI } from '@inventory/store/ui'
import { useT } from '@inventory/i18n'
import { ALL_NAV } from './nav'
import { useInv } from '@inventory/store/inv'
import { totalStock } from '@inventory/data/mock'
import { fmtUSD } from '@inventory/lib/utils'
import { Kbd } from '@inventory/components/ui/primitives'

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
  const products = useInv((s) => s.products)
  const purchases = useInv((s) => s.purchases)
  const transfers = useInv((s) => s.transfers)
  const suppliers = useInv((s) => s.suppliers)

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
                <Item icon={<PackagePlus />} label={t('cmd.stockIn')} hint="I" onSelect={() => go('/inventory/stock?move=in')} />
                <Item icon={<PackageMinus />} label={t('cmd.stockOut')} hint="O" onSelect={() => go('/inventory/stock?move=damaged')} />
                <Item icon={<ShoppingCart />} label={t('cmd.newPO')} onSelect={() => go('/inventory/purchases?new=1')} />
                <Item icon={<ArrowLeftRight />} label={t('cmd.newTransfer')} onSelect={() => go('/inventory/transfers?new=1')} />
                <Item icon={<ScanLine />} label={t('cmd.count')} hint="C" onSelect={() => go('/inventory/stock-count')} />
                <Item icon={<Printer />} label={t('cmd.labels')} onSelect={() => go('/inventory/products?labels=1')} />
                <Item icon={<Plus />} label={t('cmd.newProduct')} onSelect={() => go('/inventory/products?new=1')} />
                <Item icon={<SunMoon />} label={t('cmd.toggleTheme')} onSelect={() => { toggleTheme(); setOpen(false) }} />
                <Item icon={<Languages />} label={t('cmd.toggleLang')} onSelect={() => { toggleLang(); setOpen(false) }} />
              </Command.Group>
              <Command.Group heading={t('cmd.pages')}>
                {ALL_NAV.map((n) => (
                  <Item key={n.to} icon={<n.icon />} label={t(n.key)} hint={n.to.replace('/inventory', '')} onSelect={() => go(n.to)} />
                ))}
              </Command.Group>
              <Command.Group heading={t('cmd.products')}>
                {products.map((p) => (
                  <Item key={p.id} value={`${p.name} ${p.sku} ${p.barcode} ${p.brand}`} icon={<Package />} label={`${p.emoji} ${p.name}`} hint={`${p.sku} · ${totalStock(p)}`} onSelect={() => go(`/inventory/products?id=${p.id}`)} />
                ))}
              </Command.Group>
              <Command.Group heading={t('cmd.docs')}>
                {purchases.slice(0, 12).map((po) => (
                  <Item key={po.id} value={`${po.id} ${po.supplier}`} icon={<FileText />} label={`${po.id} · ${po.supplier}`} hint={fmtUSD(po.subtotal)} onSelect={() => go(`/inventory/purchases?id=${po.id}`)} />
                ))}
                {transfers.slice(0, 10).map((tr) => (
                  <Item key={tr.id} value={`${tr.id} ${tr.from} ${tr.to}`} icon={<ArrowLeftRight />} label={`${tr.id} · ${tr.from} → ${tr.to}`} hint={tr.status} onSelect={() => go(`/inventory/transfers?id=${tr.id}`)} />
                ))}
                {suppliers.map((s) => (
                  <Item key={s.id} value={`${s.name} ${s.id}`} icon={<Truck />} label={`${s.flag} ${s.name}`} hint={`${s.leadDays}d lead`} onSelect={() => go(`/inventory/suppliers?id=${s.id}`)} />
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
