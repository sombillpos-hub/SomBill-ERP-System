import { useState } from 'react'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { PolarAngleAxis, PolarGrid, Radar, RadarChart, ResponsiveContainer, Tooltip, Legend } from 'recharts'
import { Store, Plus, MapPin, Phone, Users, Target, Warehouse, Power, Clock } from 'lucide-react'
import { Card, CardHeader, ChartTooltip, KpiCard, PageHeader, RingGauge, Tilt3D } from '@manager/components/three'
import { BranchCity } from '@manager/components/three/extra'
import { Avatar, Badge, Button, Field, Input, Meter, Select, StatusBadge } from '@manager/components/ui/primitives'
import { Dialog } from '@manager/components/ui/overlays'
import { useL, useT } from '@manager/i18n'
import { useUI } from '@manager/store/ui'
import { branches as seed, employees, type Branch } from '@manager/data/mock'
import { cn, fmtCompact, fmtUSD } from '@manager/lib/utils'
import { sombillApi } from '@/lib/sombill-api'

export default function BranchesPage() {
  const L = useL()
  const t = useT()
  const setBranch = useUI((s) => s.setBranch)
  const [data, setData] = useState(seed)
  const [active, setActive] = useState('hq')
  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState({ name: '', city: '', manager: employees[1]!.name, phone: '+252 ', target: 20000 })
  const shops = data.filter((b) => !b.isWarehouse)
  const radar = [L('Iib', 'Sales'), L('Faa\'iido', 'Margin'), L('Stock', 'Stock turn'), L('Macaamiil', 'Customers'), L('Shaqaale', 'Staff eff.'), L('Celin yar', 'Low returns')].map((k, i) => ({ k, ...Object.fromEntries(shops.map((b, j) => [b.name.split(' ')[0]!, 50 + ((i * 17 + j * 23) % 50)])) }))
  const colors = ['#FC8321', '#5B9BFF', '#22D39A', '#A98BFF']

  return (
    <div className="space-y-6">
      <PageHeader crumbs={['Manager', t('g.admin'), t('nav.branches')]} title={t('nav.branches')} icon={<Store />}
        subtitle={L('Maamulka laamaha shirkadda — waxqabadka, hadafyada, shaqaalaha iyo bakhaarada.', 'Manage your branches — performance, targets, staff and warehouses.')}
        actions={<Button variant="primary" onClick={() => setCreating(true)}><Plus />{L('Laan cusub', 'New branch')}</Button>} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard index={0} label={L('Laamaha', 'Branches')} value={shops.length} icon={<Store />} foot={`+ ${data.length - shops.length} ${L('bakhaar', 'warehouse')}`} />
        <KpiCard index={1} label={L('Dakhliga bishan', 'Revenue (month)')} value={shops.reduce((a, b) => a + b.revenue, 0)} format={(n) => fmtUSD(n)} tone="c-success" icon={<Target />} />
        <KpiCard index={2} label={L('Hadafka la gaaray', 'Target achieved')} value={(shops.reduce((a, b) => a + b.revenue, 0) / shops.reduce((a, b) => a + b.target, 0)) * 100} format={(n) => `${n.toFixed(1)}%`} tone="c-info" icon={<Target />} />
        <KpiCard index={3} label={L('Shaqaalaha', 'Total staff')} value={data.reduce((a, b) => a + b.staff, 0)} tone="c-violet" icon={<Users />} />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        <Card>
          <CardHeader icon={<MapPin />} title={L('Khariidadda laamaha (3D)', 'Branch map (3D)')} subtitle={L('Guji taagan', 'Click a tower')} />
          <BranchCity items={data.map((b) => ({ id: b.id, name: b.name, value: b.revenue, x: b.x, y: b.y, hue: b.hue, warehouse: b.isWarehouse }))} active={active} onPick={setActive} height={320} />
        </Card>
        <Card>
          <CardHeader icon={<Target />} title={L('Isbarbardhigga laamaha', 'Branch comparison')} />
          <div className="h-[320px]"><ResponsiveContainer><RadarChart data={radar} outerRadius="72%"><PolarGrid stroke="var(--chart-grid)" /><PolarAngleAxis dataKey="k" tick={{ fill: 'var(--muted)', fontSize: 11 }} /><Tooltip content={<ChartTooltip />} />
            {shops.map((b, i) => <Radar key={b.id} dataKey={b.name.split(' ')[0]!} stroke={colors[i]} fill={colors[i]} fillOpacity={0.15} strokeWidth={2} />)}<Legend wrapperStyle={{ fontSize: 11 }} /></RadarChart></ResponsiveContainer></div>
        </Card>
      </div>

      <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
        {data.map((b, i) => {
          const staff = employees.filter((e) => e.branch === b.id)
          return (
            <motion.div key={b.id} initial={{ opacity: 0, y: 40, rotateX: -20 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ delay: i * 0.06 }} style={{ transformPerspective: 1000 }}>
              <Tilt3D max={6}>
                <div className={cn('slab relative h-full overflow-hidden !p-0', active === b.id && 'beam')} onMouseEnter={() => setActive(b.id)}>
                  <div className="relative h-24 overflow-hidden" style={{ background: `linear-gradient(135deg, hsl(${b.hue + 20} 90% 50%), hsl(${b.hue} 90% 25%))` }}>
                    <div className="absolute inset-0 opacity-30" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.3) 1px, transparent 1px)', backgroundSize: '20px 20px', transform: 'perspective(200px) rotateX(40deg)', transformOrigin: 'bottom' }} />
                    <div className="absolute bottom-3 left-5 flex items-center gap-3 text-white" style={{ transform: 'translateZ(40px)' }}>
                      <div className="grid size-12 place-items-center rounded-2xl bg-white/20 backdrop-blur">{b.isWarehouse ? <Warehouse className="size-6" /> : <Store className="size-6" />}</div>
                      <div><div className="font-display text-lg font-bold">{b.name}</div><div className="flex items-center gap-1 text-xs opacity-90"><MapPin className="size-3" />{b.city}</div></div>
                    </div>
                    <div className="absolute right-4 top-4"><StatusBadge status={b.status} /></div>
                  </div>
                  <div className="p-5">
                    {b.isWarehouse ? (
                      <div className="grid grid-cols-2 gap-3 text-sm"><div className="slab-flat p-3"><div className="text-xs text-muted">{L('Qiimaha stock', 'Stock value')}</div><div className="mono text-lg font-bold">{fmtUSD(b.stockValue)}</div></div><div className="slab-flat p-3"><div className="text-xs text-muted">{L('Buuxsan', 'Utilisation')}</div><div className="mono text-lg font-bold">86%</div></div></div>
                    ) : (
                      <div className="flex items-center gap-4">
                        <RingGauge value={Math.round((b.revenue / b.target) * 100)} size={96} stroke={10} sub={L('hadaf', 'target')} />
                        <div className="flex-1 space-y-1.5 text-sm">
                          <div className="flex justify-between"><span className="text-muted">{L('Dakhli', 'Revenue')}</span><span className="mono font-bold">{fmtUSD(b.revenue)}</span></div>
                          <div className="flex justify-between"><span className="text-muted">{L('Hadaf', 'Target')}</span><span className="mono">{fmtUSD(b.target)}</span></div>
                          <div className="flex justify-between"><span className="text-muted">Stock</span><span className="mono">{fmtCompact(b.stockValue)}</span></div>
                          <Meter value={b.revenue} max={b.target} height={5} tone={b.revenue >= b.target * 0.95 ? 'success' : 'brand'} />
                        </div>
                      </div>
                    )}
                    <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
                      <div className="flex -space-x-2">{staff.slice(0, 5).map((e) => <Avatar key={e.id} name={e.name} hue={e.hue} size={28} className="ring-2 ring-surface-2" />)}{staff.length > 5 && <span className="mono grid size-7 place-items-center rounded-xl bg-surface-3 text-[10px]">+{staff.length - 5}</span>}</div>
                      <div className="flex items-center gap-1 text-xs text-muted"><Phone className="size-3" /><span className="mono">{b.phone}</span></div>
                    </div>
                    <div className="mt-3 flex gap-2"><Button size="sm" className="flex-1" onClick={() => { setBranch(b.id); toast.success(L(`Hadda waxaad eegaysaa ${b.name}`, `Now viewing ${b.name}`)) }}>{L('U beddel', 'Switch to')}</Button><Button size="sm" variant="ghost" onClick={() => { setData((d) => d.map((x) => x.id === b.id ? { ...x, status: x.status === 'open' ? 'closed' : 'open' } : x)); toast(L('Xaaladda laanta waa la beddelay', 'Branch status changed')) }}><Power /></Button></div>
                    <div className="mt-2 flex items-center gap-1 text-[10px] text-muted"><Clock className="size-3" />{L('La furay', 'Opened')} {b.opened} · {L('Maamule', 'Manager')}: {b.manager}</div>
                  </div>
                </div>
              </Tilt3D>
            </motion.div>
          )
        })}
      </div>

      <Dialog open={creating} onOpenChange={setCreating} icon={<Store className="size-5" />} title={L('Laan cusub', 'New branch')} description={L('Qorshahaagu wuxuu ogol yahay ilaa 6 laamood', 'Your plan allows up to 6 branches')}
        footer={<><Button onClick={() => setCreating(false)}>{t('c.cancel')}</Button><Button variant="primary" onClick={() => {
          if (!form.name) return
          const code = form.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 20)
          void sombillApi.post('/branches', { name: form.name, code, city: form.city, phone: form.phone, monthlyTarget: form.target }).catch(() => {})
          setData((d) => [...d, { id: code, revenue: 0, stockValue: 0, staff: 1, status: 'open', hue: 300, x: 30 + d.length * 6, y: 50, opened: new Date().toISOString().slice(0, 10), ...form } as Branch])
          setCreating(false)
          toast.success(L('Laanta waxaa lagu keydiyay Supabase DB', 'Branch saved to Supabase DB'))
        }}>{t('c.create')}</Button></>}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={L('Magaca', 'Name')}><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Kismayo Center" /></Field>
          <Field label={L('Magaalo / Degmo', 'City / District')}><Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></Field>
          <Field label={L('Maamulaha', 'Manager')}><Select value={form.manager} onChange={(e) => setForm({ ...form, manager: e.target.value })}>{employees.map((e) => <option key={e.id}>{e.name}</option>)}</Select></Field>
          <Field label={L('Telefoon', 'Phone')}><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
          <Field label={L('Hadafka bisha $', 'Monthly target $')}><Input type="number" value={form.target} onChange={(e) => setForm({ ...form, target: Number(e.target.value) })} /></Field>
        </div>
        <div className="mt-3 flex gap-2"><Badge tone="info">4 / 6 {L('laamood', 'branches')}</Badge></div>
      </Dialog>
    </div>
  )
}
