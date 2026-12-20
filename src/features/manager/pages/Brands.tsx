import { useState } from 'react'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { Award, Plus, Globe2, Truck, TrendingUp, Crown } from 'lucide-react'
import { Card, CardHeader, KpiCard, PageHeader, Tilt3D, IsoBars } from '@manager/components/three'
import { Badge, Button, Field, Input, Meter, PillTabs, Select } from '@manager/components/ui/primitives'
import { Dialog } from '@manager/components/ui/overlays'
import { useL, useT } from '@manager/i18n'
import { brands as seed, suppliers, type Brand } from '@manager/data/mock'
import { fmtCompact, fmtUSD } from '@manager/lib/utils'

export default function BrandsPage() {
  const L = useL()
  const t = useT()
  const [data, setData] = useState(seed)
  const [tier, setTier] = useState<'all' | Brand['tier']>('all')
  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState({ name: '', origin: '', supplier: suppliers[0]!.name, tier: 'mid' as Brand['tier'] })
  const list = data.filter((b) => tier === 'all' || b.tier === tier)
  const maxS = Math.max(...data.map((b) => b.sales30))

  return (
    <div className="space-y-6">
      <PageHeader crumbs={['Manager', t('g.catalog'), t('nav.brands')]} title={t('nav.brands')} icon={<Award />}
        subtitle={L('Shirkadaha/Brands-ka aad iibiso, waxqabadkooda iyo alaab-qeybiyahooda.', 'The brands you sell, their performance and who supplies them.')}
        actions={<Button variant="primary" onClick={() => setCreating(true)}><Plus />{L('Brand cusub', 'New brand')}</Button>} />

      <div className="grid gap-4 sm:grid-cols-3">
        <KpiCard index={0} label="Brands" value={data.length} icon={<Award />} />
        <KpiCard index={1} label={L('Iibka 30d', 'Sales 30d')} value={data.reduce((a, b) => a + b.sales30, 0)} format={(n) => fmtUSD(n)} tone="c-success" icon={<TrendingUp />} />
        <KpiCard index={2} label={L('Brand-ka ugu sarreeya', 'Top brand')} value={maxS} format={(n) => `Nike · $${fmtCompact(n)}`} tone="c-warning" icon={<Crown />} />
      </div>

      <Card>
        <CardHeader icon={<TrendingUp />} title={L('Iibka brand-yada (3D)', 'Brand sales skyline (3D)')} subtitle={L('30 maalmood · $', 'Last 30 days · $')} />
        <IsoBars data={[...data].sort((a, b) => b.sales30 - a.sales30).map((b) => ({ name: b.name.split(' ')[0]!, v: Math.round(b.sales30 / 100) / 10 }))} labelKey="name" valueKey="v" height={300} />
      </Card>

      <PillTabs id="tier" value={tier} onChange={setTier} items={[{ value: 'all', label: t('c.all') }, { value: 'premium', label: 'Premium' }, { value: 'mid', label: L('Dhexe', 'Mid-range') }, { value: 'value', label: L('Jaban', 'Value') }]} />

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
        {list.map((b, i) => (
          <motion.div key={b.id} initial={{ opacity: 0, scale: 0.8, rotateX: 30 }} animate={{ opacity: 1, scale: 1, rotateX: 0 }} transition={{ delay: i * 0.04 }} style={{ transformPerspective: 900 }}>
            <Tilt3D max={12}>
              <div className="slab relative h-full overflow-hidden p-5 text-center">
                <div className="absolute inset-x-0 top-0 h-20 opacity-50" style={{ background: `linear-gradient(180deg, hsl(${b.hue} 90% 50% / .5), transparent)` }} />
                <div className="relative mx-auto grid size-20 place-items-center rounded-[26px] font-display text-2xl font-black text-white" style={{ transform: 'translateZ(50px)', background: `linear-gradient(145deg, hsl(${b.hue + 20} 95% 60%), hsl(${b.hue} 90% 35%))`, boxShadow: `0 1px 0 hsl(${b.hue} 90% 28%), 0 2px 0 hsl(${b.hue} 90% 24%), 0 3px 0 hsl(${b.hue} 90% 20%), 0 4px 0 hsl(${b.hue} 90% 16%), 0 5px 0 hsl(${b.hue} 90% 12%), 0 18px 30px -8px hsl(${b.hue} 90% 40%)` }}>{b.name.slice(0, 2).toUpperCase()}</div>
                <div className="relative mt-4" style={{ transform: 'translateZ(25px)' }}>
                  <div className="font-display text-lg font-semibold">{b.name}</div>
                  <div className="flex items-center justify-center gap-1 text-xs text-muted"><Globe2 className="size-3" />{b.origin}</div>
                  <Badge tone={b.tier === 'premium' ? 'brand' : b.tier === 'mid' ? 'info' : 'neutral'} className="mt-2">{b.tier}</Badge>
                  <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                    <div className="slab-flat p-2"><div className="text-muted">{L('Alaab', 'Products')}</div><div className="mono font-bold">{b.products}</div></div>
                    <div className="slab-flat p-2"><div className="text-muted">Stock</div><div className="mono font-bold">{fmtCompact(b.stockValue)}</div></div>
                  </div>
                  <div className="mt-3 text-left text-[11px] text-muted">{L('Iib 30d', 'Sales 30d')} <span className="mono float-right font-bold text-fg">{fmtUSD(b.sales30)}</span></div>
                  <Meter className="mt-1" value={b.sales30} max={maxS} height={6} />
                  <div className="mt-3 flex items-center justify-center gap-1.5 truncate text-[11px] text-muted"><Truck className="size-3 text-accent" />{b.supplier}</div>
                </div>
              </div>
            </Tilt3D>
          </motion.div>
        ))}
      </div>

      <Dialog open={creating} onOpenChange={setCreating} icon={<Award className="size-5" />} title={L('Brand cusub', 'New brand')}
        footer={<><Button onClick={() => setCreating(false)}>{t('c.cancel')}</Button><Button variant="primary" onClick={() => { if (!form.name) return; setData((d) => [...d, { id: `br-${d.length + 1}`, products: 0, sales30: 0, stockValue: 0, hue: 15, ...form }]); setCreating(false); toast.success(L('Brand waa la daray', 'Brand added')) }}>{t('c.create')}</Button></>}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={L('Magaca', 'Name')}><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
          <Field label={L('Dalka', 'Origin')}><Input value={form.origin} onChange={(e) => setForm({ ...form, origin: e.target.value })} /></Field>
          <Field label={L('Alaab-qeybiye', 'Supplier')}><Select value={form.supplier} onChange={(e) => setForm({ ...form, supplier: e.target.value })}>{suppliers.map((s) => <option key={s.id}>{s.name}</option>)}</Select></Field>
          <Field label={L('Heerka', 'Tier')}><Select value={form.tier} onChange={(e) => setForm({ ...form, tier: e.target.value as Brand['tier'] })}><option value="premium">Premium</option><option value="mid">Mid</option><option value="value">Value</option></Select></Field>
        </div>
      </Dialog>
    </div>
  )
}
