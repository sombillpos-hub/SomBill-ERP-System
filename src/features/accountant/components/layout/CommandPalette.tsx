import { useEffect } from 'react'
import { useNavigate } from 'react-router'
import { Command } from 'cmdk'
import { Dialog as DialogPrimitive } from 'radix-ui'
import { ArrowRight, Languages, Search, SunMoon, UserRound, BookPlus, Receipt, HandCoins, Send, FileBarChart, Scale, BookOpen, BookText, Truck } from 'lucide-react'
import { useUI } from '@accountant/store/ui'
import { useT } from '@accountant/i18n'
import { ALL_NAV } from './nav'
import { useAcct } from '@accountant/store/acct'
import { useUI as useUIStore } from '@accountant/store/ui'
import { suppliers, customers } from '@accountant/data/mock'
import { fmtUSD } from '@accountant/lib/utils'
import { Kbd } from '@accountant/components/ui/primitives'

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
  const accounts = useAcct((s) => s.accounts)
  const journals = useAcct((s) => s.journals)
  const lang = useUIStore((s) => s.lang)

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
                <Item icon={<BookPlus />} label={t('cmd.newJournal')} hint="J" onSelect={() => go('/accountant/journals?new=1')} />
                <Item icon={<Receipt />} label={t('cmd.newExpense')} hint="E" onSelect={() => go('/accountant/expenses?new=1')} />
                <Item icon={<HandCoins />} label={t('cmd.receive')} onSelect={() => go('/accountant/payments?tab=ar')} />
                <Item icon={<Send />} label={t('cmd.pay')} onSelect={() => go('/accountant/payments?tab=ap')} />
                <Item icon={<FileBarChart />} label={t('cmd.pl')} hint="R" onSelect={() => go('/accountant/reports?r=pl')} />
                <Item icon={<Scale />} label={t('cmd.bs')} onSelect={() => go('/accountant/reports?r=bs')} />
                <Item icon={<SunMoon />} label={t('cmd.toggleTheme')} onSelect={() => { toggleTheme(); setOpen(false) }} />
                <Item icon={<Languages />} label={t('cmd.toggleLang')} onSelect={() => { toggleLang(); setOpen(false) }} />
              </Command.Group>
              <Command.Group heading={t('cmd.pages')}>
                {ALL_NAV.map((n) => (
                  <Item key={n.to} icon={<n.icon />} label={t(n.key)} hint={n.to.replace('/accountant', '')} onSelect={() => go(n.to)} />
                ))}
              </Command.Group>
              <Command.Group heading={t('cmd.accounts')}>
                {accounts.filter((a) => !a.group).map((a) => (
                  <Item key={a.code} value={`${a.code} ${a.name} ${a.so}`} icon={<BookOpen />} label={`${a.code} · ${lang === 'so' ? a.so : a.name}`} hint={fmtUSD(a.balance)} onSelect={() => go(`/accountant/journals?tab=ledger&acc=${a.code}`)} />
                ))}
              </Command.Group>
              <Command.Group heading="Journals">
                {journals.slice(0, 14).map((j) => (
                  <Item key={j.id} value={`${j.id} ${j.memo} ${j.ref}`} icon={<BookText />} label={`${j.id} · ${j.memo}`} hint={fmtUSD(j.lines.reduce((a, l) => a + l.debit, 0))} onSelect={() => go(`/accountant/journals?id=${j.id}`)} />
                ))}
              </Command.Group>
              <Command.Group heading={t('cmd.parties')}>
                {customers.filter((c) => c.type === 'wholesale').map((c) => (
                  <Item key={c.id} value={`${c.name} ${c.id}`} icon={<UserRound />} label={c.name} hint={`AR · ${fmtUSD(c.balance)}`} onSelect={() => go(`/accountant/payments?tab=ar&q=${encodeURIComponent(c.name)}`)} />
                ))}
                {suppliers.map((s) => (
                  <Item key={s.id} value={`${s.name} ${s.id}`} icon={<Truck />} label={`${s.flag} ${s.name}`} hint={`AP · ${fmtUSD(s.payable)}`} onSelect={() => go(`/accountant/payments?tab=ap&q=${encodeURIComponent(s.name)}`)} />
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
