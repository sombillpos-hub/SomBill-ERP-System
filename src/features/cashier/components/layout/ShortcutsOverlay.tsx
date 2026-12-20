import { useEffect, useState } from 'react'
import { Keyboard } from 'lucide-react'
import { Dialog } from '@cashier/components/ui/overlays'
import { Kbd } from '@cashier/components/ui/primitives'
import { useL } from '@cashier/i18n'

export const SHORTCUTS: { keys: string[]; so: string; en: string; scope: 'global' | 'pos' }[] = [
  { keys: ['F2'], so: 'Fur POS / raadi & scan', en: 'Open POS / focus search & scan', scope: 'global' },
  { keys: ['F4'], so: 'Hay (Hold) gaadhiga', en: 'Hold current cart', scope: 'pos' },
  { keys: ['F6'], so: 'Dooro macmiil', en: 'Pick customer', scope: 'pos' },
  { keys: ['F7'], so: 'Gaadhiyada la hayo (Resume)', en: 'Held carts (resume)', scope: 'pos' },
  { keys: ['F8'], so: 'Lacag-qaadasho (Checkout)', en: 'Checkout / pay', scope: 'pos' },
  { keys: ['F9'], so: 'Qiimo-dhimis gaadhiga', en: 'Cart discount', scope: 'pos' },
  { keys: ['Ctrl', 'Del'], so: 'Tirtir gaadhiga', en: 'Clear cart', scope: 'pos' },
  { keys: ['Ctrl', 'K'], so: 'Command palette', en: 'Command palette', scope: 'global' },
  { keys: ['F12'], so: 'Quful shaashadda', en: 'Lock terminal', scope: 'global' },
  { keys: ['?'], so: 'Liiska furayaasha', en: 'This shortcuts sheet', scope: 'global' },
]

export function ShortcutsList() {
  const L = useL()
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {SHORTCUTS.map((s) => (
        <div key={s.en} className="flex items-center gap-3 rounded-xl border border-line bg-surface-3 px-3 py-2.5">
          <span className="flex gap-1">{s.keys.map((k) => <Kbd key={k} className="!h-7 !min-w-7 !text-xs">{k}</Kbd>)}</span>
          <span className="flex-1 text-sm">{L(s.so, s.en)}</span>
          <span className="text-[9px] font-bold uppercase tracking-wider text-muted">{s.scope}</span>
        </div>
      ))}
    </div>
  )
}

export function ShortcutsOverlay() {
  const L = useL()
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName
      if (e.key === '?' && tag !== 'INPUT' && tag !== 'TEXTAREA') { e.preventDefault(); setOpen((o) => !o) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  return (
    <Dialog open={open} onOpenChange={setOpen} icon={<Keyboard className="size-5" />} title={L('Furayaasha degdegga', 'Keyboard shortcuts')} description={L('Ka shaqee sida pro-ga — gacanta ha ka qaadin kiiboodhka.', 'Work like a pro — never leave the keyboard.')} className="max-w-2xl">
      <ShortcutsList />
    </Dialog>
  )
}
