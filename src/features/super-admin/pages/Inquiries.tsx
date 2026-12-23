import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import type { ColumnDef } from '@tanstack/react-table'
import { Building2, Columns3, Inbox, List, Mail, MapPin, MessageCircle, Phone, Send, Sparkles, Store, Trophy, UserCheck, XCircle, CalendarCheck } from 'lucide-react'
import { PageHeader, Tilt3D } from '@super-admin/components/three'
import { Avatar, Badge, Button, Meter, PillTabs, Textarea } from '@super-admin/components/ui/primitives'
import { SideSheet } from '@super-admin/components/ui/overlays'
import { DataTable } from '@super-admin/components/ui/data-table'
import { inquiries as seed, type Inquiry, type InquiryStage } from '@super-admin/data/mock'
import { useT, type TKey } from '@super-admin/i18n'
import { cn, fmtUSD } from '@super-admin/lib/utils'
import { sombillApi } from '@/lib/sombill-api'

const STAGES: { id: InquiryStage; key: TKey; icon: typeof Inbox; color: string; cube: string }[] = [
  { id: 'new', key: 'i.new', icon: Sparkles, color: '#FC8321', cube: '' },
  { id: 'contacted', key: 'i.contacted', icon: Phone, color: '#5B9BFF', cube: 'c-info' },
  { id: 'demo', key: 'i.demo', icon: CalendarCheck, color: '#A98BFF', cube: 'c-violet' },
  { id: 'won', key: 'i.won', icon: Trophy, color: '#22D39A', cube: 'c-success' },
  { id: 'lost', key: 'i.lost', icon: XCircle, color: '#FF4D6A', cube: 'c-danger' },
]
const typeTone = { Demo: 'info', Wholesale: 'violet', Pricing: 'warning', Partnership: 'brand' } as const

export default function InquiriesPage() {
  const t = useT()
  const [data, setData] = useState(seed)
  const [view, setView] = useState<'board' | 'list'>('board')
  const [open, setOpen] = useState<Inquiry | null>(null)
  const [drag, setDrag] = useState<string | null>(null)
  const [over, setOver] = useState<InquiryStage | null>(null)
  const [reply, setReply] = useState('')
  const [approving, setApproving] = useState(false)

  useEffect(() => {
    sombillApi
      .get<Array<{ id: string; number: string; name: string; business: string; phone: string; email: string; type: string; branches: string; message?: string; stage: InquiryStage; value?: number; createdAt: string }>>('/platform/inquiries')
      .then((rows) => {
        if (Array.isArray(rows) && rows.length > 0) {
          const mapped: Inquiry[] = rows.map((r) => ({
            id: r.id,
            company: r.business,
            name: r.name,
            phone: r.phone,
            email: r.email,
            city: 'Hargeisa',
            branches: Math.max(1, Number(r.branches) || 1),
            type: r.type === 'partnership' ? 'Partnership' : r.type === 'sales' ? 'Pricing' : 'Demo',
            source: 'Website',
            stage: r.stage,
            value: Number(r.value) || 79,
            message: r.message || 'Website onboarding request',
            received: r.createdAt?.slice(0, 10) || 'Today',
          }))
          setData([...mapped, ...seed])
        }
      })
      .catch(() => {})
  }, [])

  const isUuid = (id: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)

  const move = (id: string, stage: InquiryStage) => {
    setData((d) => d.map((x) => (x.id === id ? { ...x, stage } : x)))
    if (isUuid(id)) {
      sombillApi.patch(`/platform/inquiries/${id}`, { stage }).catch(() => {})
    }
  }

  const approveAndProvision = async (q: Inquiry) => {
    setApproving(true)
    try {
      if (isUuid(q.id)) {
        const res = await sombillApi.post<{ organization: { name: string }; owner: { email: string; tempPassword: string } }>(`/platform/inquiries/${q.id}/approve`, { plan: 'pro', status: 'trial' })
        toast.success(`${res.organization.name} approved & provisioned in Supabase!`, {
          description: `Owner: ${res.owner.email} · Temp Password: ${res.owner.tempPassword}`,
        })
      } else {
        toast.success(`${q.company} converted to tenant`, { description: 'Workspace provisioned · 14-day trial' })
      }
      move(q.id, 'won')
      setOpen(null)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to provision tenant')
    } finally {
      setApproving(false)
    }
  }
  const sources = ['Website', 'WhatsApp', 'Facebook', 'Referral', 'TikTok'].map((s) => ({ s, n: data.filter((d) => d.source === s).length }))

  const columns = useMemo<ColumnDef<Inquiry, any>[]>(() => [
    { accessorKey: 'company', header: 'Company', cell: ({ row: { original: q } }) => <div className="flex items-center gap-2.5"><Avatar name={q.company} size={32} hue={q.branches * 4} /><div><div className="font-semibold">{q.company}</div><div className="text-[11px] text-muted">{q.name}</div></div></div> },
    { accessorKey: 'type', header: 'Type', cell: ({ getValue }) => <Badge tone={typeTone[getValue() as Inquiry['type']]}>{getValue()}</Badge> },
    { accessorKey: 'source', header: 'Source' },
    { accessorKey: 'city', header: t('o.city') },
    { accessorKey: 'branches', header: t('o.branches'), cell: ({ getValue }) => <span className="mono">{getValue()}</span> },
    { accessorKey: 'value', header: 'Est. MRR', cell: ({ getValue }) => <span className="mono font-semibold">{fmtUSD(getValue())}</span> },
    { accessorKey: 'stage', header: 'Stage', cell: ({ getValue }) => { const s = STAGES.find((x) => x.id === getValue())!; return <span className="inline-flex items-center gap-1.5 text-xs font-semibold" style={{ color: s.color }}><s.icon className="size-3.5" />{t(s.key)}</span> } },
    { accessorKey: 'received', header: 'Received', cell: ({ getValue }) => <span className="mono text-xs text-muted">{getValue()}</span> },
  ], [t])

  return (
    <div className="space-y-5">
      <PageHeader crumbs={['Super Admin', t('nav.tenants'), t('i.title')]} title={t('i.title')} subtitle={t('i.sub')} icon={<Inbox />}
        actions={<PillTabs id="inq-view" value={view} onChange={setView} items={[{ value: 'board', label: t('i.pipeline'), icon: <Columns3 /> }, { value: 'list', label: t('i.list'), icon: <List /> }]} />} />

      <div className="grid gap-4 md:grid-cols-[1fr_auto]">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {STAGES.map((s) => {
            const n = data.filter((d) => d.stage === s.id)
            return (
              <div key={s.id} className="slab !p-4">
                <div className="flex items-center gap-2"><div className={cn('cube size-8 [&_svg]:size-4', s.cube)}><s.icon /></div><span className="text-xs font-semibold text-muted">{t(s.key)}</span></div>
                <div className="mono mt-2 text-2xl font-bold">{n.length}</div>
                <div className="mono text-[11px] text-muted">{fmtUSD(n.reduce((a, b) => a + b.value, 0))} pipeline</div>
              </div>
            )
          })}
        </div>
        <div className="slab !p-4 md:w-72">
          <div className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">{t('i.sources')}</div>
          <div className="space-y-2">
            {sources.map((s) => <div key={s.s} className="flex items-center gap-2 text-xs"><span className="w-16">{s.s}</span><Meter value={s.n} max={10} height={6} className="flex-1" /><span className="mono w-5 text-right">{s.n}</span></div>)}
          </div>
        </div>
      </div>

      {view === 'board' ? (
        <div className="grid gap-4 overflow-x-auto pb-2 lg:grid-cols-5" style={{ perspective: 1600 }}>
          {STAGES.map((s, si) => {
            const items = data.filter((d) => d.stage === s.id)
            return (
              <motion.div
                key={s.id}
                initial={{ opacity: 0, rotateY: -25, y: 30 }}
                animate={{ opacity: 1, rotateY: 0, y: 0 }}
                transition={{ delay: si * 0.08, type: 'spring', stiffness: 110, damping: 16 }}
                onDragOver={(e) => { e.preventDefault(); setOver(s.id) }}
                onDragLeave={() => setOver(null)}
                onDrop={() => { if (drag) { move(drag, s.id); toast.success(`Moved to ${t(s.key)}`) } setDrag(null); setOver(null) }}
                className={cn('min-w-[260px] lg:min-w-0 rounded-[24px] border border-line bg-surface-3/40 p-3 transition', over === s.id && 'border-accent bg-accent/10 ring-glow')}
              >
                <div className="mb-3 flex items-center gap-2 px-1">
                  <span className="size-2.5 rounded-full" style={{ background: s.color, boxShadow: `0 0 10px ${s.color}` }} />
                  <span className="font-display font-semibold">{t(s.key)}</span>
                  <span className="mono ml-auto rounded-md bg-surface-3 px-1.5 text-xs text-muted">{items.length}</span>
                </div>
                <div className="space-y-3">
                  {items.map((q) => (
                    <div key={q.id} draggable onDragStart={() => setDrag(q.id)} onDragEnd={() => setDrag(null)} className={cn(drag === q.id && 'opacity-40')}>
                      <Tilt3D max={7}>
                        <div onClick={() => setOpen(q)} className="slab cursor-grab !rounded-2xl !p-3.5 active:cursor-grabbing" style={{ borderTop: `2px solid ${s.color}` }}>
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0"><div className="truncate text-sm font-semibold">{q.company}</div><div className="text-[11px] text-muted">{q.name}</div></div>
                            <Badge tone={typeTone[q.type]}>{q.type}</Badge>
                          </div>
                          <p className="mt-2 line-clamp-2 text-xs text-fg-2">{q.message}</p>
                          <div className="mt-3 flex items-center justify-between text-[11px] text-muted">
                            <span className="flex items-center gap-1"><MapPin className="size-3" />{q.city}</span>
                            <span className="flex items-center gap-1"><Store className="size-3" />{q.branches}</span>
                            <span className="mono font-semibold text-accent">{fmtUSD(q.value)}</span>
                          </div>
                        </div>
                      </Tilt3D>
                    </div>
                  ))}
                </div>
              </motion.div>
            )
          })}
        </div>
      ) : (
        <DataTable data={data} columns={columns} exportName="sombill-inquiries" onRowClick={setOpen} />
      )}

      <SideSheet open={!!open} onOpenChange={(v) => !v && setOpen(null)} title={open?.company} subtitle={`${open?.id} · ${open?.type} request · ${open?.received}`}
        footer={<>
          <Button onClick={() => { if (open) { move(open.id, 'lost'); setOpen(null) } }}><XCircle />{t('i.lost')}</Button>
          <Button variant="primary" disabled={approving} onClick={() => { if (open) void approveAndProvision(open) }}><Building2 />{approving ? 'Provisioning…' : t('i.convert')}</Button>
        </>}>
        {open && (
          <div className="space-y-5">
            <div className="flex items-center gap-3"><Avatar name={open.name} size={52} hue={open.branches * 4} /><div><div className="font-display text-lg font-semibold">{open.name}</div><div className="text-sm text-muted">{open.city} · {open.branches} branches · via {open.source}</div></div></div>
            <div className="grid grid-cols-2 gap-2">
              <a className="slab-flat flex items-center gap-2 p-3 text-sm hover:border-accent/40" href={`tel:${open.phone}`}><Phone className="size-4 text-accent" /><span className="mono truncate">{open.phone}</span></a>
              <a className="slab-flat flex items-center gap-2 p-3 text-sm hover:border-accent/40" href={`mailto:${open.email}`}><Mail className="size-4 text-accent" /><span className="truncate">{open.email}</span></a>
            </div>
            <div className="rounded-2xl rounded-tl-sm border border-line bg-surface-3 p-4 text-sm leading-relaxed">“{open.message}”</div>
            <div>
              <div className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">Move stage</div>
              <div className="flex flex-wrap gap-2">
                {STAGES.map((s) => (
                  <button key={s.id} onClick={() => { move(open.id, s.id); setOpen({ ...open, stage: s.id }) }} className={cn('flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold cursor-pointer', open.stage === s.id ? 'border-transparent text-white' : 'border-line text-muted')} style={open.stage === s.id ? { background: s.color } : undefined}>
                    <s.icon className="size-3.5" />{t(s.key)}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">{t('i.reply')}</div>
              <Textarea value={reply} onChange={(e) => setReply(e.target.value)} placeholder={`Asc ${open.name.split(' ')[0]}, mahadsanid codsigaaga…`} />
              <div className="mt-2 flex gap-2">
                <Button size="sm" variant="success" onClick={() => { toast.success('WhatsApp sent', { description: open.phone }); setReply(''); move(open.id, 'contacted') }}><MessageCircle />WhatsApp</Button>
                <Button size="sm" onClick={() => { toast.success('Email sent via Resend', { description: open.email }); setReply(''); move(open.id, 'contacted') }}><Send />Email</Button>
                <Button size="sm" variant="ghost" onClick={() => { move(open.id, 'demo'); toast.success('Demo booked', { description: 'Tomorrow 10:00 EAT' }) }}><UserCheck />Book demo</Button>
              </div>
            </div>
          </div>
        )}
      </SideSheet>
    </div>
  )
}
