import { AnimatePresence, motion } from 'framer-motion'
import { Clock, Crown, MapPin, Monitor, Phone, Plus, Store, Trash2, Warehouse, Building } from 'lucide-react'
import { toast } from 'sonner'
import { useL } from '@onboarding/i18n'
import { useSetup, uid, type Branch, type BranchKind } from '@onboarding/store/setup'
import { CITIES } from '@onboarding/data/setup'
import { cn } from '@onboarding/lib/utils'
import { Input, Meter, Select } from '@onboarding/components/ui/primitives'
import { Hint, Panel, Seg, StepFooter, StepHeader } from '@onboarding/components/setup/bits'

const PLAN_LIMIT = 5

export default function BranchesPage() {
  const L = useL()
  const branches = useSetup((s) => s.branches)
  const team = useSetup((s) => s.team)
  const setAll = useSetup((s) => s.set)
  const upd = (id: string, v: Partial<Branch>) => setAll('branches', branches.map((b) => (b.id === id ? { ...b, ...v } : b)))
  const add = (kind: BranchKind) => {
    if (branches.length >= PLAN_LIMIT) { toast.error(L('Business Pro wuxuu oggol yahay 5 goobood — u gudub Enterprise', 'Business Pro allows 5 locations — upgrade to Enterprise')); return }
    const n = branches.length + 1
    const code = kind === 'warehouse' ? `WH-${String(branches.filter((b) => b.kind === 'warehouse').length + 1).padStart(2, '0')}` : `BR-${String(n).padStart(2, '0')}`
    const presets: Record<BranchKind, { name: string; city: string; address: string }> = {
      shop: [{ name: 'Hodan — KM4', city: 'Muqdisho', address: 'Isgoysyada KM4, Hodan' }, { name: 'Hodan — Hargeysa', city: 'Hargeysa', address: 'Suuqa Waaheen' }, { name: 'Hodan — Garoowe', city: 'Garoowe', address: 'Wadada Weyn' }][n % 3]!,
      warehouse: { name: 'Bakhaarka Dhexe', city: 'Muqdisho', address: 'Ceelgaab, Warehouse Zone' },
      both: { name: 'Hodan — Kismaayo', city: 'Kismaayo', address: 'Suuqa Dalxiiska' },
    }
    const p = presets[kind]
    setAll('branches', [...branches, { id: uid('br'), code, name: p.name, kind, city: p.city, address: p.address, phone: '+252 6', terminals: kind === 'warehouse' ? 0 : 1, main: false, hours: kind === 'warehouse' ? '07:00 – 18:00' : '08:00 – 21:00' }])
  }
  const remove = (id: string) => {
    const b = branches.find((x) => x.id === id)!
    if (b.main) { toast.error(L('Laanta koowaad lama tirtiri karo', "The main branch can't be removed")); return }
    setAll('branches', branches.filter((x) => x.id !== id))
  }
  const terminals = branches.reduce((a, b) => a + b.terminals, 0)

  return (
    <>
      <StepHeader step="branches" extra={
        <div className="slab-flat w-full max-w-60 p-3">
          <div className="flex items-center justify-between text-xs font-bold"><span className="flex items-center gap-1.5"><Crown className="size-3.5 text-accent" />Business Pro</span><span className="mono">{branches.length}/{PLAN_LIMIT}</span></div>
          <Meter value={branches.length} max={PLAN_LIMIT} className="mt-2" />
        </div>
      } />

      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        {([
          ['shop', Store, L('Ku dar dukaan', 'Add a shop'), L('POS + stock + iib', 'POS + stock + sales'), ''],
          ['warehouse', Warehouse, L('Ku dar bakhaar', 'Add a warehouse'), L('Stock kaliya, POS ma leh', 'Stock only, no POS'), 'c-info'],
          ['both', Building, L('Dukaan + bakhaar', 'Shop + storeroom'), L('Iib iyo kayd isku meel', 'Sell and store together'), 'c-violet'],
        ] as const).map(([k, I, t, s, tone]) => (
          <motion.button key={k} whileHover={{ y: -4 }} whileTap={{ y: 1 }} onClick={() => add(k)} className="slab group flex cursor-pointer items-center gap-3 p-4 text-left">
            <span className={cn('cube size-11 [&_svg]:size-5', tone)}><I /></span>
            <div className="min-w-0 flex-1"><div className="text-sm font-bold">{t}</div><div className="text-xs text-muted">{s}</div></div>
            <Plus className="size-5 text-muted transition group-hover:rotate-90 group-hover:text-accent" />
          </motion.button>
        ))}
      </div>

      <div className="space-y-4">
        <AnimatePresence initial={false}>
          {branches.map((b, i) => {
            const staff = team.filter((t) => t.branchId === b.id).length
            return (
              <motion.div key={b.id} layout initial={{ opacity: 0, y: -20, rotateX: -25 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} exit={{ opacity: 0, x: 80, rotateZ: 4 }} transition={{ type: 'spring', stiffness: 150, damping: 18 }} style={{ transformPerspective: 900 }}>
                <Panel className={cn(b.main && 'beam')}>
                  <div className="flex flex-wrap items-start gap-4">
                    <div className="flex items-center gap-3">
                      <div className={cn('cube size-14 !rounded-2xl [&_svg]:size-6', b.kind === 'warehouse' ? 'c-info' : b.kind === 'both' ? 'c-violet' : '')}>{b.kind === 'warehouse' ? <Warehouse /> : b.kind === 'both' ? <Building /> : <Store />}</div>
                      <div>
                        <div className="flex items-center gap-2">
                          <input value={b.code} onChange={(e) => upd(b.id, { code: e.target.value.toUpperCase().slice(0, 6) })} className="mono w-16 rounded-lg border border-line bg-surface-3 px-2 py-0.5 text-xs font-black text-accent outline-none" />
                          {b.main && <span className="rounded-full bg-brand-gradient px-2 py-0.5 text-[10px] font-extrabold uppercase text-white">{L('Xarunta', 'Main')}</span>}
                          <span className="text-[11px] text-muted">#{i + 1} · {staff} {L('shaqaale', 'staff')}</span>
                        </div>
                        <input value={b.name} onChange={(e) => upd(b.id, { name: e.target.value })} className="mt-1 w-full min-w-56 bg-transparent font-display text-xl font-bold outline-none" />
                      </div>
                    </div>
                    <div className="ml-auto flex items-center gap-2">
                      <Seg value={b.kind} onChange={(v) => upd(b.id, { kind: v, terminals: v === 'warehouse' ? 0 : Math.max(1, b.terminals) })} items={[{ v: 'shop', l: L('Dukaan', 'Shop') }, { v: 'warehouse', l: L('Bakhaar', 'Warehouse') }, { v: 'both', l: L('Labadaba', 'Both') }]} />
                      {!b.main && <button onClick={() => setAll('branches', branches.map((x) => ({ ...x, main: x.id === b.id })))} className="h-9 cursor-pointer rounded-xl border border-line px-3 text-xs font-bold text-muted hover:text-fg">{L('Ka dhig xarun', 'Make main')}</button>}
                      <button onClick={() => remove(b.id)} className="grid size-9 cursor-pointer place-items-center rounded-xl border border-line text-muted hover:border-danger/40 hover:text-danger" aria-label="remove"><Trash2 className="size-4" /></button>
                    </div>
                  </div>
                  <div className="mt-5 grid gap-3 md:grid-cols-[1fr_1.4fr_1fr_1fr_auto]">
                    <Select value={b.city} onChange={(e) => upd(b.id, { city: e.target.value })}>{CITIES.map((c) => <option key={c}>{c}</option>)}</Select>
                    <Input icon={<MapPin />} value={b.address} onChange={(e) => upd(b.id, { address: e.target.value })} />
                    <Input icon={<Phone />} value={b.phone} onChange={(e) => upd(b.id, { phone: e.target.value })} />
                    <Input icon={<Clock />} value={b.hours} onChange={(e) => upd(b.id, { hours: e.target.value })} />
                    <div className={cn('flex h-10 items-center gap-1 rounded-xl border border-line bg-surface-3 px-1', b.kind === 'warehouse' && 'opacity-40')}>
                      <Monitor className="mx-1.5 size-4 text-muted" />
                      <button disabled={b.kind === 'warehouse'} onClick={() => upd(b.id, { terminals: Math.max(1, b.terminals - 1) })} className="key-3d !h-7 !min-w-7 cursor-pointer !rounded-lg !text-xs">−</button>
                      <span className="mono w-6 text-center font-black">{b.terminals}</span>
                      <button disabled={b.kind === 'warehouse'} onClick={() => upd(b.id, { terminals: Math.min(10, b.terminals + 1) })} className="key-3d !h-7 !min-w-7 cursor-pointer !rounded-lg !text-xs">+</button>
                    </div>
                  </div>
                  {b.terminals > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {Array.from({ length: b.terminals }).map((_, k) => <span key={k} className="mono rounded-lg border border-line bg-surface-3 px-2 py-1 text-[10.5px] font-bold text-fg-2">POS-{b.code}-{String(k + 1).padStart(2, '0')}</span>)}
                    </div>
                  )}
                </Panel>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>
      <div className="mt-5 grid gap-3 md:grid-cols-2">
        <Hint>{L('Talo: Haddii aad leedahay bakhaar dhexe oo laamaha u qaybiya alaabta, ku dar “Bakhaar” — Stock Transfers ayaa si toos ah u shaqayn doona.', 'Tip: if a central warehouse supplies your shops, add it as a “Warehouse” — stock transfers will work automatically.')}</Hint>
        <Hint tone="info">{L(`Wadar: ${branches.length} goobood · ${terminals} POS terminal · Laan kasta waxay helaysaa stock, shift iyo warbixin gooni ah.`, `Total: ${branches.length} locations · ${terminals} POS terminals · each gets its own stock, shifts and reports.`)}</Hint>
      </div>
      <StepFooter step="branches" validate={() => (branches.some((b) => b.name.trim().length < 2) ? L('Laan kasta magac sii', 'Give every branch a name') : new Set(branches.map((b) => b.code)).size !== branches.length ? L('Koodhadhka laamaha waa inay kala duwanaadaan', 'Branch codes must be unique') : null)} summary={<>{branches.length} {L('goobood', 'locations')} · {terminals} POS</>} />
    </>
  )
}
