import { useEffect, useState } from 'react'
import { Keyboard } from 'lucide-react'
import { Dialog } from '@inventory/components/ui/overlays'
import { Kbd } from '@inventory/components/ui/primitives'
import { useL } from '@inventory/i18n'

export const SHORTCUTS: { keys: string[]; so: string; en: string; scope: 'global' | 'scan' }[] = [
  { keys: ['D'], so: 'Dashboard-ka bakhaarka', en: 'Inventory dashboard', scope: 'global' },
  { keys: ['P'], so: 'Alaabta & noocyada', en: 'Products & variants', scope: 'global' },
  { keys: ['S'], so: 'Stock-ga & hagaajinta', en: 'Stock & adjustments', scope: 'global' },
  { keys: ['I'], so: 'Stock geli (stock-in)', en: 'Stock in', scope: 'global' },
  { keys: ['O'], so: 'Stock bixi / dhaawac', en: 'Stock out / damage', scope: 'global' },
  { keys: ['T'], so: 'U-wareejinta', en: 'Transfers', scope: 'global' },
  { keys: ['G'], so: 'Hel alaab (GRN)', en: 'Goods receiving (GRN)', scope: 'global' },
  { keys: ['C'], so: 'Tirinta stock-ga', en: 'Stock count', scope: 'global' },
  { keys: ['A'], so: 'Digniinaha', en: 'Alerts', scope: 'global' },
  { keys: ['R'], so: 'Warbixinada', en: 'Reports', scope: 'global' },
  { keys: ['Ctrl', 'K'], so: 'Command palette', en: 'Command palette', scope: 'global' },
  { keys: ['Enter'], so: 'Xaqiiji scan-ka', en: 'Confirm a scan', scope: 'scan' },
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
