import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { toast } from 'sonner'
import { ScanLine, Plus, Play, CheckCircle2, Target, AlertTriangle, Keyboard, Camera, ListChecks, Minus, Send, CalendarClock } from 'lucide-react'
import { Card, CardHeader, KpiCard, PageHeader, RingGauge } from '@inventory/components/three'
import { ScannerGun } from '@inventory/components/three/inv'
import { Badge, Button, Field, Input, Meter, Select, StatusBadge } from '@inventory/components/ui/primitives'
import { Dialog } from '@inventory/components/ui/overlays'
import { ScanDialog } from '@inventory/components/inv/ScanDialog'
import { useInv } from '@inventory/store/inv'
import { useL, useT } from '@inventory/i18n'
import { branches, branchName } from '@inventory/data/mock'
import { ME, TODAY, ZONES, type CountSession } from '@inventory/data/inv'
import { cn, fmtUSD } from '@inventory/lib/utils'

export default function StockCountPage() {
  const L = useL()
  const t = useT()
  const { counts, products, setCountLine, postCount, addCount, setCountStatus } = useInv()
  const [activeId, setActiveId] = useState(counts.find((c) => c.status === 'running')?.id ?? counts[0]!.id)
  const [code, setCode] = useState('')
  const [cam, setCam] = useState(false)
  const [flash, setFlash] = useState<{ sku: string; ok: boolean } | null>(null)
  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState({ zone: 'B', branch: 'wh', name: 'Rack B · Formal shoes', blind: true })
  const inputRef = useRef<HTMLInputElement>(null)
  const c = counts.find((x) => x.id === activeId)!
  const done = c.lines.filter((l) => l.counted !== null)
  const variance = done.filter((l) => l.counted !== l.expected)
  const accuracy = done.length ? (done.filter((l) => l.counted === l.expected).length / done.length) * 100 : 100
  const varValue = variance.reduce((a, l) => { const p = products.find((x) => x.variants.some((v) => v.sku === l.sku)); return a + ((l.counted ?? 0) - l.expected) * (p?.cost ?? 20) }, 0)
  const history = counts.filter((x) => x.status === 'done')

  useEffect(() => { inputRef.current?.focus() }, [activeId])

  const hit = (raw: string) => {
    if (c.status === 'done') return toast.error(L('Tirintan waa la xiray', 'This count is closed'))
    const prod = products.find((p) => p.variants.some((v) => v.barcode === raw || v.sku === raw) || p.barcode === raw)
    let line = c.lines.find((l) => l.sku === raw || prod?.variants.find((v) => v.barcode === raw)?.sku === l.sku)
    if (!line) line = c.lines.find((l) => l.counted === null) // demo: map unknown scans to next open line
    if (!line) return toast.success(L('Dhammaan safafka waa la tiriyay ✓', 'All lines counted ✓'))
    const next = (line.counted ?? 0) + 1
    setCountLine(c.id, line.sku, next)
    setFlash({ sku: line.sku, ok: next <= line.expected })
    setTimeout(() => setFlash(null), 600)
  }
  const onSubmitCode = (e: React.FormEvent) => { e.preventDefault(); if (!code.trim()) return; hit(code.trim()); setCode('') }
  const fillRemaining = () => { c.lines.filter((l) => l.counted === null).forEach((l, i) => setCountLine(c.id, l.sku, Math.max(0, l.expected - (i % 6 === 2 ? 1 : 0)))); toast(L('Safafka harsan waa la buuxiyay (demo)', 'Remaining lines filled (demo)')) }
  const post = () => { const n = postCount(c.id); toast.success(L(`${c.id} waa la dhajiyay · ${n} hagaajin`, `${c.id} posted · ${n} adjustments`), { description: L('Ledger-ka stock-ga waa la cusboonaysiiyay', 'Stock ledger updated') }) }

  const create = () => {
    const zoneProducts = products.slice(ZONES.findIndex((z) => z.id === form.zone) * 4, ZONES.findIndex((z) => z.id === form.zone) * 4 + 10)
    const s: CountSession = { id: `CC-26${13 + counts.length}`, name: form.name, zone: form.zone, branch: form.branch, date: TODAY, by: ME.name, status: 'scheduled', lines: zoneProducts.map((p, i) => { const v = p.variants[i % p.variants.length]!; return { sku: v.sku, product: p.name, variant: `${v.color} / ${v.size}`, bin: `${form.zone}-${(i % 3) + 1}-${String((i % 6) + 1).padStart(2, '0')}`, expected: v.stock[form.branch] ?? 0, counted: null } }) }
    addCount(s); setActiveId(s.id); setCreating(false); toast.success(L(`${s.id} waa la sameeyay`, `${s.id} created`), { description: form.blind ? L('Tirin indho-la’ (blind) — tirada la filayo waa qarsoon', 'Blind count — expected qty hidden') : undefined })
  }

  return (
    <div className="space-y-6">
      <PageHeader crumbs={[L('Bakhaarka', 'Inventory'), t('g.catalog'), t('nav.counts')]} title={t('nav.counts')} icon={<ScanLine />}
        subtitle={L('Tirinta wareegga (cycle count) ee khaanad kasta — scan garee barcode-ka, eeg farqiga, kadibna dhaji hagaajinta.', 'Cycle counts per rack — scan barcodes, see variances live, then post adjustments.')}
        actions={<Button variant="primary" onClick={() => setCreating(true)}><Plus />{L('Tirin cusub', 'New count')}</Button>} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard index={0} label={L('Saxnaanta (celcelis)', 'Avg accuracy')} value={history.reduce((a, x) => a + (x.accuracy ?? 0), 0) / Math.max(1, history.length)} format={(n) => `${n.toFixed(1)}%`} icon={<Target />} tone="c-success" />
        <KpiCard index={1} label={L('Tirinno socda', 'Counts in progress')} value={counts.filter((x) => x.status === 'running').length} icon={<Play />} />
        <KpiCard index={2} label={L('Jadwalaysan', 'Scheduled')} value={counts.filter((x) => x.status === 'scheduled').length} icon={<CalendarClock />} tone="c-info" />
        <KpiCard index={3} label={L('Farqiga tirintan', 'This count variance')} value={varValue} format={(n) => fmtUSD(n)} icon={<AlertTriangle />} tone={varValue < 0 ? 'c-danger' : 'c-warning'} />
      </div>

      <div className="grid gap-5 xl:grid-cols-[320px_1fr]">
        <div className="space-y-3">
          {counts.map((x) => {
            const d = x.lines.filter((l) => l.counted !== null).length
            return (
              <button key={x.id} onClick={() => setActiveId(x.id)} className={cn('slab w-full !rounded-2xl p-4 text-left transition hover:-translate-y-0.5 cursor-pointer', x.id === activeId && 'ring-2 ring-accent')}>
                <div className="flex items-center justify-between"><span className="mono text-xs font-bold text-accent">{x.id}</span><StatusBadge status={x.status} /></div>
                <div className="mt-1 truncate font-semibold">{x.name}</div>
                <div className="mt-1 text-[11px] text-muted">{branchName(x.branch)} · {x.date} · {x.by.split(' ')[0]}</div>
                <Meter value={d} max={x.lines.length} height={5} className="mt-2" tone={x.status === 'done' ? 'success' : 'brand'} />
                <div className="mono mt-1 flex justify-between text-[10px] text-muted"><span>{d}/{x.lines.length}</span>{x.accuracy !== undefined && <span className="text-success">{x.accuracy}%</span>}</div>
              </button>
            )
          })}
        </div>

        <div className="space-y-5">
          <Card beam>
            <div className="grid items-center gap-6 lg:grid-cols-[1fr_200px_200px]">
              <div>
                <div className="flex flex-wrap items-center gap-2"><span className="mono text-sm font-bold text-accent">{c.id}</span><StatusBadge status={c.status} /><Badge>{L('Khaanad', 'Zone')} {c.zone}</Badge><Badge tone="info">{branchName(c.branch)}</Badge></div>
                <h2 className="mt-1 font-display text-2xl font-bold">{c.name}</h2>
                <form onSubmit={onSubmitCode} className="mt-4 flex gap-2">
                  <Input ref={inputRef} value={code} onChange={(e) => setCode(e.target.value)} placeholder={L('Scan ama qor barcode / SKU kadibna Enter', 'Scan or type barcode / SKU, then Enter')} icon={<Keyboard />} className="flex-1" disabled={c.status === 'done'} />
                  <Button type="button" onClick={() => setCam(true)} disabled={c.status === 'done'}><Camera /></Button>
                  <Button type="submit" variant="primary" disabled={c.status === 'done'}><ScanLine />Scan</Button>
                </form>
                <div className="mt-3 flex flex-wrap gap-2">
                  {c.status !== 'done' && <Button size="sm" onClick={fillRemaining}><ListChecks />{L('Buuxi intii harsan (demo)', 'Fill remaining (demo)')}</Button>}
                  {c.status === 'scheduled' && <Button size="sm" onClick={() => setCountStatus(c.id, 'running')}><Play />{L('Bilow', 'Start')}</Button>}
                  {c.status !== 'done' && <Button size="sm" variant="primary" disabled={!done.length} onClick={post}><Send />{L('Dhaji hagaajinta', 'Post adjustments')} ({variance.length})</Button>}
                </div>
              </div>
              <div className="relative hidden lg:block"><ScannerGun beam={c.status !== 'done'} /></div>
              <div className="grid place-items-center"><RingGauge value={accuracy} size={170} stroke={14} label={<span className="mono text-3xl font-extrabold">{accuracy.toFixed(0)}%</span>} sub={L('saxnaan', 'accuracy')} /></div>
            </div>
          </Card>

          <Card>
            <CardHeader icon={<ListChecks />} title={L('Safafka tirinta', 'Count sheet')} subtitle={`${done.length}/${c.lines.length} ${L('la tiriyay', 'counted')} · ${variance.length} ${L('farqi', 'variances')}`} />
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="text-left text-[11px] uppercase tracking-wider text-muted"><th className="py-2">Bin</th><th>{L('Alaab', 'Product')}</th><th className="text-center">{L('La filayo', 'Expected')}</th><th className="text-center">{L('La tiriyay', 'Counted')}</th><th className="text-center">{L('Farqi', 'Variance')}</th><th className="text-right">±</th></tr></thead>
                <tbody>
                  <AnimatePresence initial={false}>
                    {c.lines.map((l) => {
                      const diff = l.counted === null ? null : l.counted - l.expected
                      const isFlash = flash?.sku === l.sku
                      return (
                        <motion.tr key={l.sku} layout animate={isFlash ? { backgroundColor: flash!.ok ? 'rgba(34,211,154,.18)' : 'rgba(255,77,106,.18)' } : { backgroundColor: 'rgba(0,0,0,0)' }} className="border-t border-line">
                          <td className="mono py-2.5 text-xs font-bold text-accent">{l.bin}</td>
                          <td><div className="font-semibold">{l.product}</div><div className="mono text-[10px] text-muted">{l.variant} · {l.sku}</div></td>
                          <td className="mono text-center text-muted">{l.expected}</td>
                          <td className="text-center"><motion.span key={l.counted ?? 'x'} initial={{ scale: 1.6 }} animate={{ scale: 1 }} className={cn('mono inline-grid h-8 min-w-10 place-items-center rounded-lg font-bold', l.counted === null ? 'bg-surface-3 text-muted' : 'bg-accent/15 text-accent')}>{l.counted ?? '—'}</motion.span></td>
                          <td className="text-center">{diff === null ? <span className="text-muted">·</span> : diff === 0 ? <CheckCircle2 className="mx-auto size-5 text-success" /> : <Badge tone={diff < 0 ? 'danger' : 'warning'}>{diff > 0 ? '+' : ''}{diff}</Badge>}</td>
                          <td className="text-right">{c.status !== 'done' && <span className="inline-flex gap-1"><Button size="icon" variant="ghost" onClick={() => setCountLine(c.id, l.sku, Math.max(0, (l.counted ?? 0) - 1))}><Minus /></Button><Button size="icon" variant="ghost" onClick={() => setCountLine(c.id, l.sku, (l.counted ?? 0) + 1)}><Plus /></Button></span>}</td>
                        </motion.tr>
                      )
                    })}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </div>

      <ScanDialog open={cam} onOpenChange={setCam} onCode={hit} />
      <Dialog open={creating} onOpenChange={setCreating} icon={<ScanLine className="size-5" />} title={L('Tirin cusub (cycle count)', 'New cycle count')} description={L('Dooro khaanad iyo goob', 'Pick a zone and location')}
        footer={<><Button onClick={() => setCreating(false)}>{t('c.cancel')}</Button><Button variant="primary" onClick={create}><Plus />{t('c.create')}</Button></>}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><Field label={L('Magaca', 'Name')}><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field></div>
          <Field label={L('Khaanadda', 'Zone')}><Select value={form.zone} onChange={(e) => { const z = ZONES.find((x) => x.id === e.target.value)!; setForm({ ...form, zone: z.id, name: z.name }) }}>{ZONES.filter((z) => z.kind === 'rack').map((z) => <option key={z.id} value={z.id}>{z.id} · {L(z.so, z.name)}</option>)}</Select></Field>
          <Field label={L('Goobta', 'Location')}><Select value={form.branch} onChange={(e) => setForm({ ...form, branch: e.target.value })}>{branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</Select></Field>
          <label className="sm:col-span-2 flex items-center gap-2 text-sm"><input type="checkbox" checked={form.blind} onChange={(e) => setForm({ ...form, blind: e.target.checked })} className="accent-[#E94312]" />{L('Tirin indho-la’ (qari tirada la filayo)', 'Blind count (hide expected quantities)')}</label>
        </div>
      </Dialog>
    </div>
  )
}
