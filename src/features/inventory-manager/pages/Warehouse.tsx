import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { Warehouse, MapPin, Boxes, Grid3x3, Forklift, ArrowRightLeft, PackageOpen, Snowflake, ShieldAlert, Truck, Search, Sparkles } from 'lucide-react'
import { Card, CardHeader, KpiCard, PageHeader } from '@inventory/components/three'
import { IsoWarehouse, Cube3D } from '@inventory/components/three/inv'
import { Barcode } from '@inventory/components/three/extra'
import { Badge, Button, Input, Meter } from '@inventory/components/ui/primitives'
import { SideSheet } from '@inventory/components/ui/overlays'
import { useInv } from '@inventory/store/inv'
import { useL, useT } from '@inventory/i18n'
import { exportLuxuryPDF } from '@/lib/export-engine'
import { BINS, ZONES, type Bin } from '@inventory/data/inv'
import { totalStock } from '@inventory/data/mock'
import { cn, fmtNum } from '@inventory/lib/utils'

const KIND_ICON = { rack: Grid3x3, bulk: Boxes, cold: Snowflake, dock: Truck, quarantine: ShieldAlert }

export default function WarehousePage() {
  const L = useL()
  const t = useT()
  const products = useInv((s) => s.products)
  const [zone, setZone] = useState('A')
  const [bin, setBin] = useState<Bin | null>(null)
  const [q, setQ] = useState('')
  const z = ZONES.find((x) => x.id === zone)!
  const bins = BINS.filter((b) => b.zone === zone)
  const cap = ZONES.reduce((a, x) => a + x.capacity, 0)
  const used = ZONES.reduce((a, x) => a + x.used, 0)
  const found = useMemo(() => (q.length > 1 ? BINS.filter((b) => `${b.product ?? ''} ${b.sku ?? ''} ${b.code}`.toLowerCase().includes(q.toLowerCase())).slice(0, 6) : []), [q])
  const binProduct = bin ? products.find((p) => p.sku === bin.sku) : undefined
  const putaway = [...BINS].filter((b) => b.fill < 30).slice(0, 4)

  return (
    <div className="space-y-6">
      <PageHeader crumbs={[L('Bakhaarka', 'Inventory'), t('g.catalog'), t('nav.warehouse')]} title={t('nav.warehouse')} icon={<Warehouse />}
        subtitle={L('Khariidadda 3D ee bakhaarka dhexe — khaanadaha, heerarka, bin-yada, meelaha bannaan iyo tilmaamaha dhigista (put-away).', '3D map of the central warehouse — racks, levels, bins, free space and put-away suggestions.')}
        actions={<div className="w-72"><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={L('Raadi alaab ama bin…', 'Find product or bin…')} icon={<Search />} /></div>} />

      {found.length > 0 && (
        <div className="slab flex flex-wrap gap-2 !p-3">
          {found.map((b) => <button key={b.code} onClick={() => { setZone(b.zone); setBin(b) }} className="flex items-center gap-2 rounded-xl border border-line bg-surface-3 px-3 py-1.5 text-xs hover:border-accent/40 cursor-pointer"><MapPin className="size-3.5 text-accent" /><span className="mono font-bold">{b.code}</span><span className="text-muted">{b.product}</span></button>)}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard index={0} label={L('Awoodda guud', 'Total capacity')} value={cap} format={(n) => fmtNum(Math.round(n))} icon={<Warehouse />} foot={`${ZONES.length} ${L('aag', 'zones')} · ${BINS.length} bins`} />
        <KpiCard index={1} label={L('La isticmaalay', 'Utilisation')} value={(used / cap) * 100} format={(n) => `${n.toFixed(1)}%`} icon={<Boxes />} tone="c-warning" foot={`${fmtNum(used)} ${L('xabbo', 'units')}`} />
        <KpiCard index={2} label={L('Bin bannaan', 'Empty bins')} value={BINS.filter((b) => b.fill === 0).length} icon={<PackageOpen />} tone="c-success" />
        <KpiCard index={3} label={L('Dhigis sugaya (dock)', 'Awaiting put-away')} value={ZONES.find((x) => x.kind === 'dock')!.used} icon={<Forklift />} tone="c-info" foot={L('Albaabka helitaanka', 'At receiving dock')} />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.6fr_1fr]">
        <Card beam>
          <CardHeader icon={<Warehouse />} title={L('Bakhaarka dhexe · Port Rd', 'Central Warehouse · Port Rd')} subtitle={L('Guji khaanad · forklift-ku wuxuu muujinayaa wadada dhigista', 'Click a zone · the forklift shows the put-away route')} />
          <IsoWarehouse zones={ZONES.map((x) => ({ id: x.id, label: x.name, x: x.x, y: x.y, w: x.w, d: x.d, h: x.h, fill: Math.round((x.used / x.capacity) * 100), hue: x.hue, kind: x.kind }))} active={zone} onPick={setZone} height={420} />
        </Card>
        <div className="space-y-3">
          {ZONES.map((x, i) => {
            const Icon = KIND_ICON[x.kind]
            const pct = Math.round((x.used / x.capacity) * 100)
            return (
              <motion.button key={x.id} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }} onClick={() => setZone(x.id)} className={cn('slab flex w-full items-center gap-3 !rounded-2xl p-3 text-left transition hover:-translate-y-0.5 cursor-pointer', zone === x.id && 'ring-2 ring-accent')}>
                <div className={cn('cube size-11 shrink-0 [&_svg]:size-5', x.kind === 'quarantine' ? 'c-danger' : x.kind === 'dock' ? 'c-info' : '')}><Icon /></div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between text-sm"><span className="truncate font-semibold">{x.id} · {L(x.so, x.name)}</span><span className={cn('mono text-xs font-bold', pct > 85 ? 'text-danger' : 'text-muted')}>{pct}%</span></div>
                  <Meter value={pct} height={6} className="mt-1.5" tone={pct > 85 ? 'danger' : pct > 65 ? 'warning' : 'success'} />
                </div>
              </motion.button>
            )
          })}
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.6fr_1fr]">
        <Card>
          <CardHeader icon={<Grid3x3 />} title={`${L('Bin-yada khaanadda', 'Bins in zone')} ${z.id}`} subtitle={z.kind === 'rack' ? L(`${z.h} heer × 6 god · guji bin`, `${z.h} levels × 6 slots · click a bin`) : L('Aagan bin ma laha — kartoonno waaweyn', 'No bins — bulk / floor storage')} />
          {bins.length ? (
            <div className="space-y-2" style={{ perspective: 900 }}>
              {Array.from({ length: z.h }).map((_, lv) => z.h - 1 - lv).map((level) => (
                <div key={level} className="flex items-center gap-2">
                  <span className="mono w-8 text-[10px] font-bold text-muted">L{level + 1}</span>
                  <div className="grid flex-1 grid-cols-6 gap-2 rounded-xl border-b-4 border-[#FC8321]/60 pb-1.5" style={{ transform: 'rotateX(12deg)' }}>
                    {bins.filter((b) => b.level === level).map((b) => (
                      <motion.button key={b.code} whileHover={{ y: -4, scale: 1.04 }} onClick={() => setBin(b)} className={cn('relative h-16 overflow-hidden rounded-lg border text-left cursor-pointer', bin?.code === b.code ? 'border-accent ring-2 ring-accent' : 'border-line')} style={{ background: 'var(--surface-3)' }}>
                        <motion.div initial={{ height: 0 }} animate={{ height: `${b.fill}%` }} transition={{ duration: 0.8, delay: b.slot * 0.04 }} className="absolute inset-x-0 bottom-0" style={{ background: b.fill > 85 ? 'linear-gradient(#FF4D6A,#BC0007)' : b.fill > 50 ? 'linear-gradient(#FC8321,#D8170B)' : b.fill > 0 ? 'linear-gradient(#22D39A,#0F9D6B)' : 'transparent', boxShadow: 'inset 0 2px 0 rgba(255,255,255,.3)' }} />
                        <span className="mono absolute left-1 top-1 text-[9px] font-bold text-fg">{b.code}</span>
                        <span className="mono absolute bottom-1 right-1 rounded bg-black/40 px-1 text-[9px] font-bold text-white">{b.fill}%</span>
                      </motion.button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid place-items-center gap-4 py-8"><div className="flex gap-3">{[0, 1, 2].map((i) => <motion.div key={i} animate={{ y: [0, -6, 0] }} transition={{ duration: 2.4, delay: i * 0.3, repeat: Infinity }}><Cube3D size={70} /></motion.div>)}</div><div className="mono text-sm text-muted">{fmtNum(z.used)} / {fmtNum(z.capacity)} {L('xabbo', 'units')}</div></div>
          )}
        </Card>
        <Card>
          <CardHeader icon={<Sparkles />} title={L('Tilmaamaha dhigista (put-away)', 'Put-away suggestions')} subtitle={L('Alaabta albaabka ku jirta → bin-yada bannaan', 'Dock goods → best free bins')} />
          <div className="space-y-2">
            {putaway.map((b, i) => {
              const p = products[(i * 5 + 3) % products.length]!
              return (
                <div key={b.code} className="flex items-center gap-3 rounded-2xl border border-line bg-surface-3/60 p-3">
                  <span className="text-2xl">{p.emoji}</span>
                  <div className="min-w-0 flex-1"><div className="truncate text-sm font-semibold">{p.name}</div><div className="text-[11px] text-muted">{p.cartonQty * 2} {L('xabbo', 'units')} · DK → <span className="mono font-bold text-accent">{b.code}</span></div></div>
                  <Button size="sm" variant="primary" onClick={() => { setBin(b); toast.success(L(`La dhigay ${b.code}`, `Put away queued to ${b.code}`)) }}><Forklift /></Button>
                </div>
              )
            })}
          </div>
        </Card>
      </div>

      <SideSheet open={!!bin} onOpenChange={(v) => !v && setBin(null)} title={bin ? `Bin ${bin.code}` : ''} subtitle={bin ? `${L('Khaanad', 'Zone')} ${bin.zone} · ${L('heer', 'level')} ${bin.level + 1} · ${L('god', 'slot')} ${bin.slot + 1}` : ''}
        footer={bin && <><Button onClick={() => { void exportLuxuryPDF({ title: `Warehouse Bin Label — ${bin.code}`, subtitle: `Zone ${bin.zone} · Level ${bin.level + 1} · Slot ${bin.slot + 1}`, columns: ['Bin Code', 'Zone', 'Level', 'Fill (%)'], rows: [[bin.code, bin.zone, bin.level + 1, `${bin.fill}%`]] }, `Bin-${bin.code}`); toast.success(L('Calaamadda bin-ka PDF waa la soo dejiyay', 'Bin label PDF downloaded')) }}>{L('Daabac calaamad', 'Print label')}</Button><Button variant="primary" onClick={() => { toast.success(L(`Bin ${bin.code} relocate task logged`, `Bin ${bin.code} move task created`)); setBin(null) }}><ArrowRightLeft />{L('U guuri', 'Relocate')}</Button></>}>
        {bin && (
          <div className="space-y-5">
            <div className="grid place-items-center rounded-2xl bg-surface-3 p-6"><Cube3D size={110} spin label={bin.code} /></div>
            <div><div className="mb-1 flex justify-between text-xs"><span className="text-muted">{L('Buuxsanka', 'Fill')}</span><span className="mono font-bold">{bin.fill}%</span></div><Meter value={bin.fill} tone={bin.fill > 85 ? 'danger' : 'brand'} height={10} /></div>
            {binProduct ? (
              <div className="slab-flat flex items-center gap-3 p-3"><span className="text-3xl">{binProduct.emoji}</span><div className="min-w-0 flex-1"><div className="font-semibold">{binProduct.name}</div><div className="mono text-[11px] text-muted">{binProduct.sku} · WH {totalStock(binProduct, 'wh')}</div></div><Badge tone="brand">{binProduct.brand}</Badge></div>
            ) : <div className="rounded-xl border border-dashed border-line-strong p-4 text-center text-sm text-muted">{L('Bin-kan waa bannaan yahay', 'This bin is empty')}</div>}
            <div className="rounded-xl bg-white p-3"><Barcode value={bin.code} height={48} /><div className="mt-1 text-center font-mono text-xs text-black">{bin.code}</div></div>
          </div>
        )}
      </SideSheet>
    </div>
  )
}
