import { useEffect, useState } from 'react'
import { Keyboard } from 'lucide-react'
import { Dialog } from '@accountant/components/ui/overlays'
import { Kbd } from '@accountant/components/ui/primitives'
import { useL } from '@accountant/i18n'

export const SHORTCUTS: { keys: string[]; so: string; en: string; scope: 'global' | 'journal' }[] = [
  { keys: ['J'], so: 'Journal entry cusub', en: 'New journal entry', scope: 'global' },
  { keys: ['E'], so: 'Diiwaangeli kharash', en: 'Record expense', scope: 'global' },
  { keys: ['L'], so: 'General Ledger', en: 'General ledger', scope: 'global' },
  { keys: ['R'], so: 'Warbixinada maaliyadda', en: 'Financial reports', scope: 'global' },
  { keys: ['B'], so: 'Bangiga & mobile money', en: 'Bank & mobile money', scope: 'global' },
  { keys: ['D'], so: 'Dashboard', en: 'Dashboard', scope: 'global' },
  { keys: ['Ctrl', 'K'], so: 'Command palette', en: 'Command palette', scope: 'global' },
  { keys: ['Alt', 'N'], so: 'Ku dar saf cusub', en: 'Add a journal line', scope: 'journal' },
  { keys: ['Ctrl', 'Enter'], so: 'Dhaji (post) journal-ka', en: 'Post the journal', scope: 'journal' },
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
