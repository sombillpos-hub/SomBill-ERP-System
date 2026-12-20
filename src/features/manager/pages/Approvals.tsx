import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { toast } from 'sonner'
import { ArrowLeftRight, BadgePercent, Check, CheckCircle2, CreditCard, HandCoins, RotateCcw, Tag, X, AlertTriangle, Clock, Undo2 } from 'lucide-react'
import { Card, CardHeader, KpiCard, PageHeader, Tilt3D } from '@manager/components/three'
import { Avatar, Badge, Button, PillTabs, Textarea } from '@manager/components/ui/primitives'
import { Dialog } from '@manager/components/ui/overlays'
import { useL, useT } from '@manager/i18n'
import { approvals as seed, branchName, employees, type Approval } from '@manager/data/mock'
import { cn, fmtUSD } from '@manager/lib/utils'
import { useLiveApprovals, useDecideApproval } from '@/hooks/useLiveErp'

const KIND: Record<Approval['kind'], { icon: typeof Check; cls: string; so: string; en: string }> = {
  return: { icon: RotateCcw, cls: 'c-danger', so: 'Celin / Beddel', en: 'Return / Exchange' },
  discount: { icon: BadgePercent, cls: '', so: 'Qiimo-dhimis', en: 'Discount' },
  transfer: { icon: ArrowLeftRight, cls: 'c-info', so: 'U-wareejin', en: 'Transfer' },
  expense: { icon: HandCoins, cls: 'c-warning', so: 'Kharash', en: 'Expense' },
  credit: { icon: CreditCard, cls: 'c-violet', so: 'Xadka deynta', en: 'Credit limit' },
  price: { icon: Tag, cls: 'c-success', so: 'Beddelka qiimaha', en: 'Price change' },
}

export default function ApprovalsPage() {
  const L = useL()
  const t = useT()
  const { data: liveApprovals } = useLiveApprovals()
  const decideMutation = useDecideApproval()
  const [items, setItems] = useState(seed)
  const [done, setDone] = useState<(Approval & { decision: 'approved' | 'rejected' })[]>([])
  const [f, setF] = useState<'all' | Approval['kind']>('all')
  const [reject, setReject] = useState<Approval | null>(null)

  useEffect(() => {
    if (liveApprovals) {
      const mapped: Approval[] = liveApprovals
        .filter((a) => a.status === 'pending')
        .map((a) => ({
          id: a.id,
          kind: a.kind,
          title: a.title,
          detail: a.detail,
          by: a.requestedByName ?? 'Staff',
          branch: a.branch ?? 'hq',
          amount: Number(a.amount ?? 0),
          urgent: Boolean(a.urgent),
          time: new Date(a.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        }))
      setItems(mapped)
    }
  }, [liveApprovals])

  const list = items.filter((a) => f === 'all' || a.kind === f)

  const decide = (a: Approval, decision: 'approved' | 'rejected') => {
    setItems((s) => s.filter((x) => x.id !== a.id))
    setDone((d) => [{ ...a, decision }, ...d])
    if (liveApprovals?.some((x) => x.id === a.id)) {
      decideMutation.mutate(
        { id: a.id, decision },
        {
          onError: () => {
            setItems((s) => [a, ...s])
            setDone((d) => d.filter((x) => x.id !== a.id))
            toast.error(L('Way fashilantay — isku day mar kale', 'Failed to save decision — please retry'))
          },
        }
      )
    }
    toast[decision === 'approved' ? 'success' : 'error'](`${decision === 'approved' ? L('La ansixiyay', 'Approved') : L('La diiday', 'Rejected')} · ${a.title}`, {
      description: liveApprovals
        ? L('Waxaa lagu keydiyay Supabase DB · ogeysiis toos ah waa la diray', 'Saved to Supabase DB · realtime notification sent')
        : L(`${a.by} waxaa loo diray ogeysiis toos ah`, `${a.by} was notified in realtime`),
      action: { label: L('Dib u celi', 'Undo'), onClick: () => { setItems((s) => [a, ...s]); setDone((d) => d.filter((x) => x.id !== a.id)) } },
    })
  }

  return (
    <div className="space-y-6">
      <PageHeader crumbs={['Manager', t('g.overview'), t('nav.approvals')]} title={t('nav.approvals')} icon={<CheckCircle2 />}
        subtitle={L('Hal meel oo aad ka ansixiso celinta, qiimo-dhimista, u-wareejinta, kharashaadka iyo xadka deynta.', 'One place to approve returns, discounts, transfers, expenses and credit limits.')}
        actions={<Button variant="primary" disabled={!items.length} onClick={() => items.filter((a) => !a.urgent && a.amount < 500).forEach((a) => decide(a, 'approved'))}><Check />{L('Ansixi kuwa yaryar (< $500)', 'Approve small (< $500)')}</Button>} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard index={0} label={L('Sugaya', 'Pending')} value={items.length} icon={<Clock />} />
        <KpiCard index={1} label={L('Degdeg ah', 'Urgent')} value={items.filter((a) => a.urgent).length} tone="c-danger" icon={<AlertTriangle />} />
        <KpiCard index={2} label={L('Maanta la go\'aamiyay', 'Decided today')} value={done.length + 14} tone="c-success" icon={<CheckCircle2 />} />
        <KpiCard index={3} label={L('Wakhtiga jawaabta', 'Avg response')} value={11} format={(n) => `${Math.round(n)} min`} tone="c-info" icon={<Undo2 />} />
      </div>

      <PillTabs id="apf" value={f} onChange={setF} items={[
        { value: 'all', label: t('c.all'), count: items.length },
        ...(Object.keys(KIND) as Approval['kind'][]).map((k) => ({ value: k, label: L(KIND[k].so, KIND[k].en), count: items.filter((a) => a.kind === k).length })),
      ]} />

      <div className="grid gap-5 xl:grid-cols-[1.6fr_1fr]">
        <div className="grid gap-4 md:grid-cols-2" style={{ perspective: 1400 }}>
          <AnimatePresence mode="popLayout">
            {list.map((a, i) => {
              const K = KIND[a.kind]
              const emp = employees.find((e) => e.name === a.by)
              return (
                <motion.div key={a.id} layout initial={{ opacity: 0, rotateY: -25, y: 20 }} animate={{ opacity: 1, rotateY: 0, y: 0 }} exit={{ opacity: 0, rotateX: 70, y: -40, scale: 0.8 }} transition={{ delay: i * 0.04, type: 'spring', stiffness: 120, damping: 16 }}>
                  <Tilt3D max={6}>
                    <div className={cn('slab flex h-full flex-col p-5', a.urgent && 'beam')}>
                      <div className="flex items-start gap-3" style={{ transform: 'translateZ(30px)' }}>
                        <div className={cn('cube size-11 shrink-0 [&_svg]:size-5', K.cls)}><K.icon /></div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5"><Badge tone="neutral">{L(K.so, K.en)}</Badge>{a.urgent && <Badge tone="danger" dot>{L('Degdeg', 'Urgent')}</Badge>}</div>
                          <h3 className="mt-1.5 font-display text-base font-semibold leading-snug">{a.title}</h3>
                        </div>
                      </div>
                      <p className="mt-3 flex-1 text-sm text-muted">{a.detail}</p>
                      <div className="mt-4 flex items-center gap-2 border-t border-line pt-3">
                        <Avatar name={a.by} hue={emp?.hue ?? 10} size={28} />
                        <div className="min-w-0 flex-1 text-xs"><div className="truncate font-semibold">{a.by}</div><div className="text-muted">{branchName(a.branch)} · {a.time}</div></div>
                        {a.amount > 0 && <span className="mono text-sm font-bold">{fmtUSD(a.amount)}</span>}
                      </div>
                      <div className="mt-3 grid grid-cols-2 gap-2">
                        <Button variant="danger" size="sm" onClick={() => setReject(a)}><X />{L('Diid', 'Reject')}</Button>
                        <Button variant="primary" size="sm" onClick={() => decide(a, 'approved')}><Check />{L('Ansixi', 'Approve')}</Button>
                      </div>
                    </div>
                  </Tilt3D>
                </motion.div>
              )
            })}
          </AnimatePresence>
          {!list.length && (
            <div className="slab col-span-full grid place-items-center p-14 text-center">
              <motion.div initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} className="cube c-success mb-4 size-16 [&_svg]:size-8"><CheckCircle2 /></motion.div>
              <h3 className="font-display text-xl font-bold">{L('Wax sugaya ma jiraan 🎉', 'Inbox zero 🎉')}</h3>
              <p className="text-sm text-muted">{L('Dhammaan codsiyada waa la go\'aamiyay.', 'Every request has been decided.')}</p>
            </div>
          )}
        </div>
        <Card>
          <CardHeader icon={<Clock />} title={L('Taariikhda go\'aannada', 'Decision history')} subtitle={L('Fadhigan', 'This session')} />
          <div className="space-y-2">
            {done.length === 0 && <p className="py-10 text-center text-sm text-muted">{L('Weli wax go\'aan ah lama gaarin.', 'No decisions yet.')}</p>}
            {done.map((d) => (
              <motion.div key={d.id} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} className="slab-flat flex items-center gap-3 p-3">
                <div className={cn('grid size-8 place-items-center rounded-lg', d.decision === 'approved' ? 'bg-success/15 text-success' : 'bg-danger/15 text-danger')}>{d.decision === 'approved' ? <Check className="size-4" /> : <X className="size-4" />}</div>
                <div className="min-w-0 flex-1"><div className="truncate text-sm font-semibold">{d.title}</div><div className="text-xs text-muted">{d.by}</div></div>
                <Badge tone={d.decision === 'approved' ? 'success' : 'danger'}>{d.decision === 'approved' ? L('La ansixiyay', 'Approved') : L('La diiday', 'Rejected')}</Badge>
              </motion.div>
            ))}
          </div>
        </Card>
      </div>

      <Dialog open={!!reject} onOpenChange={(v) => !v && setReject(null)} title={L('Diid codsiga', 'Reject request')} description={reject?.title} icon={<X className="size-5" />}
        footer={<><Button onClick={() => setReject(null)}>{t('c.cancel')}</Button><Button variant="danger" onClick={() => { if (reject) decide(reject, 'rejected'); setReject(null) }}><X />{L('Diid & ogeysii', 'Reject & notify')}</Button></>}>
        <Textarea placeholder={L('Sababta diidmada (waxaa loo diri doonaa shaqaalaha)…', 'Reason (sent to the staff member)…')} defaultValue={L('Fadhlan la xiriir maamulaha laanta.', 'Please talk to your branch manager.')} />
      </Dialog>
    </div>
  )
}
