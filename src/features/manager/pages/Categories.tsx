import { useState } from 'react'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { FolderTree, Plus, Pencil, Trash2, ChevronRight, Boxes, TrendingUp, Percent } from 'lucide-react'
import { Card, CardHeader, ChartTooltip, KpiCard, PageHeader, Tilt3D } from '@manager/components/three'
import { Donut3D } from '@manager/components/three/extra'
import { Badge, Button, Field, Input, Select } from '@manager/components/ui/primitives'
import { Dialog } from '@manager/components/ui/overlays'
import { useL, useT } from '@manager/i18n'
import { categories as seed, type Category } from '@manager/data/mock'
import { fmtCompact, fmtUSD } from '@manager/lib/utils'

export default function CategoriesPage() {
  const L = useL()
  const t = useT()
  const [data, setData] = useState(seed)
  const [edit, setEdit] = useState<Partial<Category> | null>(null)
  const roots = data.filter((c) => !c.parent)

  return (
    <div className="space-y-6">
      <PageHeader crumbs={['Manager', t('g.catalog'), t('nav.categories')]} title={t('nav.categories')} icon={<FolderTree />}
        subtitle={L('Qaybaha alaabta iyo qaybaha-hoose, iyo sida ay u shaqeeyaan.', 'Product categories, sub-categories and how each one performs.')}
        actions={<Button variant="primary" onClick={() => setEdit({ icon: '📦', color: '#E94312' })}><Plus />{L('Qayb cusub', 'New category')}</Button>} />

      <div className="grid gap-4 sm:grid-cols-3">
        <KpiCard index={0} label={L('Qaybaha', 'Categories')} value={data.length} icon={<FolderTree />} foot={`${roots.length} ${L('asal', 'root')} · ${data.length - roots.length} ${L('hoose', 'sub')}`} />
        <KpiCard index={1} label={L('Qiimaha stock-ga', 'Stock value')} value={data.reduce((a, c) => a + c.stockValue, 0)} format={(n) => fmtUSD(n)} tone="c-success" icon={<Boxes />} />
        <KpiCard index={2} label={L('Iibka 30d', 'Sales 30d')} value={data.reduce((a, c) => a + c.sales30, 0)} format={(n) => fmtUSD(n)} tone="c-info" icon={<TrendingUp />} />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.6fr_1fr]">
        <div className="grid content-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {roots.map((c, i) => {
            const subs = data.filter((s) => s.parent === c.id)
            return (
              <motion.div key={c.id} initial={{ opacity: 0, y: 30, rotateY: -20 }} animate={{ opacity: 1, y: 0, rotateY: 0 }} transition={{ delay: i * 0.05 }} style={{ transformPerspective: 900 }}>
                <Tilt3D max={10}>
                  <div className="slab group relative h-full overflow-hidden p-5">
                    <div className="pointer-events-none absolute -right-8 -top-8 size-32 rounded-full opacity-40 blur-2xl" style={{ background: c.color }} />
                    <div className="relative flex items-start justify-between" style={{ transform: 'translateZ(40px)' }}>
                      <div className="grid size-14 place-items-center rounded-2xl text-3xl" style={{ background: `linear-gradient(145deg, ${c.color}, ${c.color}88)`, boxShadow: `0 1px 0 ${c.color}, 0 2px 0 ${c.color}cc, 0 3px 0 ${c.color}99, 0 4px 0 ${c.color}66, 0 14px 24px -6px ${c.color}` }}>{c.icon}</div>
                      <div className="flex gap-1 opacity-0 transition group-hover:opacity-100">
                        <Button size="icon-sm" variant="ghost" onClick={() => setEdit(c)}><Pencil /></Button>
                        <Button size="icon-sm" variant="ghost" onClick={() => { setData((d) => d.filter((x) => x.id !== c.id)); toast.success(L('La tirtiray', 'Deleted')) }}><Trash2 /></Button>
                      </div>
                    </div>
                    <div className="relative mt-4" style={{ transform: 'translateZ(30px)' }}>
                      <h3 className="font-display text-lg font-semibold">{L(c.so, c.name)}</h3>
                      <div className="text-xs text-muted">{c.products} {L('alaab', 'products')} · {L('faa\'iido', 'margin')} {c.margin}%</div>
                      <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                        <div className="slab-flat p-2"><div className="text-muted">Stock</div><div className="mono font-bold">{fmtCompact(c.stockValue)}</div></div>
                        <div className="slab-flat p-2"><div className="text-muted">{L('Iib 30d', 'Sales 30d')}</div><div className="mono font-bold">{fmtCompact(c.sales30)}</div></div>
                      </div>
                      {subs.length > 0 && <div className="mt-3 flex flex-wrap gap-1.5">{subs.map((s) => <Badge key={s.id} tone="brand"><ChevronRight className="size-3" />{s.icon} {L(s.so, s.name)}</Badge>)}</div>}
                    </div>
                  </div>
                </Tilt3D>
              </motion.div>
            )
          })}
        </div>
        <div className="space-y-5">
          <Card>
            <CardHeader icon={<Boxes />} title={L('Qaybinta stock-ga', 'Stock distribution')} subtitle={L('Qiimaha kharashka', 'At cost')} />
            <div className="flex justify-center"><Donut3D size={280} data={roots.map((c) => ({ label: L(c.so, c.name), value: c.stockValue, color: c.color }))} center={`$${fmtCompact(roots.reduce((a, c) => a + c.stockValue, 0))}`} sub="stock" /></div>
          </Card>
          <Card>
            <CardHeader icon={<Percent />} title={L('Faa\'iidada qaybaha', 'Margin by category')} />
            <div className="h-[260px]">
              <ResponsiveContainer>
                <BarChart data={[...data].sort((a, b) => b.margin - a.margin)} layout="vertical" margin={{ left: 10 }}>
                  <CartesianGrid horizontal={false} />
                  <XAxis type="number" tickLine={false} axisLine={false} unit="%" />
                  <YAxis type="category" dataKey="name" width={110} tickLine={false} axisLine={false} />
                  <Tooltip content={<ChartTooltip />} />
                  <Bar dataKey="margin" name="Margin %" radius={[0, 8, 8, 0]} barSize={14}>{[...data].sort((a, b) => b.margin - a.margin).map((c) => <Cell key={c.id} fill={c.color} />)}</Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      </div>

      <Dialog open={!!edit} onOpenChange={(v) => !v && setEdit(null)} icon={<FolderTree className="size-5" />} title={edit?.id ? L('Wax ka beddel qaybta', 'Edit category') : L('Qayb cusub', 'New category')}
        footer={<><Button onClick={() => setEdit(null)}>{t('c.cancel')}</Button><Button variant="primary" onClick={() => {
          if (!edit?.name) { toast.error(L('Magaca geli', 'Enter a name')); return }
          if (edit.id) setData((d) => d.map((c) => (c.id === edit.id ? ({ ...c, ...edit } as Category) : c)))
          else setData((d) => [...d, { id: `cat-${d.length + 1}`, so: edit.name!, products: 0, stockValue: 0, sales30: 0, margin: 40, icon: '📦', color: '#E94312', ...edit } as Category])
          setEdit(null); toast.success(L('Waa la kaydiyay', 'Saved'))
        }}>{t('c.save')}</Button></>}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={L('Magaca (EN)', 'Name (EN)')}><Input value={edit?.name ?? ''} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></Field>
          <Field label={L('Magaca (SO)', 'Name (SO)')}><Input value={edit?.so ?? ''} onChange={(e) => setEdit({ ...edit, so: e.target.value })} /></Field>
          <Field label={L('Astaan', 'Icon (emoji)')}><Input value={edit?.icon ?? ''} onChange={(e) => setEdit({ ...edit, icon: e.target.value })} /></Field>
          <Field label={L('Midab', 'Color')}><Input type="color" value={edit?.color ?? '#E94312'} onChange={(e) => setEdit({ ...edit, color: e.target.value })} /></Field>
          <div className="sm:col-span-2"><Field label={L('Qaybta waalidka', 'Parent category')}><Select value={edit?.parent ?? ''} onChange={(e) => setEdit({ ...edit, parent: e.target.value || undefined })}><option value="">— {L('Midna', 'None')} —</option>{roots.map((c) => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}</Select></Field></div>
        </div>
      </Dialog>
    </div>
  )
}
