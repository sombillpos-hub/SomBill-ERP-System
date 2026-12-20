import * as React from 'react'
import { AnimatePresence, motion, useMotionValue, useTransform, animate, type PanInfo } from 'framer-motion'
import { X, Check, Info, Undo2, Clock, Flame, CheckCircle2, XCircle, MessageSquare, Layers, List } from 'lucide-react'
import { toast } from 'sonner'
import { useL } from '@mobile/i18n'
import { useApp } from '@mobile/store/app'
import { branchById, KIND_META, type Approval, type ApprovalKind } from '@mobile/data/mobile'
import { Avatar, Textarea } from '@mobile/components/ui/primitives'
import { Sheet, ConfirmSheet, Segmented, Chips, Section, Empty, money } from '@mobile/components/mobile/bits'
import { cn } from '@mobile/lib/utils'

const NEEDS_AUTH = 1000

export default function ApprovalsPage() {
  const L = useL()
  const pending = useApp((s) => s.pending)
  const decided = useApp((s) => s.decided)
  const decide = useApp((s) => s.decide)
  const undo = useApp((s) => s.undo)
  const [view, setView] = React.useState<'deck' | 'list'>('deck')
  const [kind, setKind] = React.useState<'all' | ApprovalKind>('all')
  const [detail, setDetail] = React.useState<Approval | null>(null)
  const [confirm, setConfirm] = React.useState<{ a: Approval; ok: boolean } | null>(null)
  const [rejectFor, setRejectFor] = React.useState<Approval | null>(null)
  const [note, setNote] = React.useState('')

  const list = React.useMemo(() => pending.filter((a) => kind === 'all' || a.kind === kind), [pending, kind])
  const total = pending.reduce((a, b) => a + b.amount, 0)

  const [dir, setDir] = React.useState(1)
  const commit = React.useCallback((a: Approval, ok: boolean, n?: string) => {
    setDir(ok ? 1 : -1)
    decide(a.id, ok, n)
    toast(ok ? L('La ansixiyay ✓', 'Approved ✓') : L('La diiday', 'Rejected'), {
      description: `${L(a.title, a.titleEn)}${ok ? '' : ''} · ${L('waxaa la ogeysiiyay', 'notified')} ${a.by.split(' ')[0]}`,
      action: { label: L('Celi', 'Undo'), onClick: () => undo() },
    })
  }, [decide, undo, L])

  /** returns false if the card must spring back (auth needed first) */
  const attempt = (a: Approval, ok: boolean) => {
    if (ok && a.amount >= NEEDS_AUTH) { setConfirm({ a, ok }); return false }
    if (!ok) { setRejectFor(a); setNote(''); return false }
    commit(a, ok); return true
  }

  const kinds = Array.from(new Set(pending.map((p) => p.kind)))
  return (
    <div>
      <div className="mb-4 flex items-end justify-between px-1">
        <div>
          <h1 className="font-display text-[26px] font-black leading-tight tracking-tight">{L('Ansixinta', 'Approvals')}</h1>
          <p className="text-sm text-muted">{pending.length} {L('sugaya', 'waiting')} · <span className="mono">{money(total)}</span></p>
        </div>
        <div className="w-[120px]"><Segmented id="apv" value={view} onChange={setView} items={[{ v: 'deck', label: <Layers /> }, { v: 'list', label: <List /> }]} /></div>
      </div>
      <Chips value={kind} onChange={setKind} items={[{ v: 'all', label: L('Dhammaan', 'All'), n: pending.length }, ...kinds.map((k) => ({ v: k, label: L(KIND_META[k].so, KIND_META[k].en), n: pending.filter((p) => p.kind === k).length }))]} />

      {list.length === 0 ? (
        <Empty icon={<CheckCircle2 />} title={L('Wax sugaya ma jiraan 🎉', 'All caught up 🎉')} sub={L('Codsi cusub marka uu yimaado waan kuu soo sheegi doonaa.', 'We’ll notify you when a new request arrives.')} />
      ) : view === 'deck' ? (
        <>
          <div className="relative mx-auto mt-5 h-[400px]" style={{ perspective: 1200 }}>
            <AnimatePresence custom={dir}>
              {list.slice(0, 3).map((a, i) => <SwipeCard key={a.id} a={a} index={i} onDecide={(ok) => attempt(a, ok)} onInfo={() => setDetail(a)} />).reverse()}
            </AnimatePresence>
          </div>
          <div className="mt-2 flex items-center justify-center gap-5">
            <RoundBtn tone="danger" onClick={() => attempt(list[0]!, false)} label={L('Diid', 'Reject')}><X className="size-7" strokeWidth={3} /></RoundBtn>
            <RoundBtn tone="neutral" small onClick={() => setDetail(list[0]!)} label={L('Faahfaahin', 'Details')}><Info className="size-5" /></RoundBtn>
            <RoundBtn tone="neutral" small onClick={() => undo()} label={L('Celi', 'Undo')} disabled={!decided.length}><Undo2 className="size-5" /></RoundBtn>
            <RoundBtn tone="success" onClick={() => attempt(list[0]!, true)} label={L('Ansixi', 'Approve')}><Check className="size-7" strokeWidth={3} /></RoundBtn>
          </div>
          <p className="mt-3 text-center text-[11px] text-muted">{L(`Wixii ka badan $${NEEDS_AUTH.toLocaleString()} waxay u baahan yihiin Face ID / PIN`, `Anything over $${NEEDS_AUTH.toLocaleString()} needs Face ID / PIN`)}</p>
        </>
      ) : (
        <div className="mt-4 space-y-2.5">
          <AnimatePresence initial={false}>
            {list.map((a) => (
              <motion.div key={a.id} layout exit={{ opacity: 0, x: 80, height: 0, marginTop: 0 }} className="slab overflow-hidden !rounded-[20px]">
                <button onClick={() => setDetail(a)} className="flex w-full items-center gap-3 p-3.5 text-left cursor-pointer">
                  <KindCube k={a.kind} />
                  <span className="min-w-0 flex-1"><span className="flex items-center gap-1.5 truncate text-sm font-bold">{a.urgent && <Flame className="size-3.5 shrink-0 text-danger" />}{L(a.title, a.titleEn)}</span><span className="block truncate text-xs text-muted">{a.by} · {a.time}</span></span>
                  <span className="mono text-sm font-black">{a.amount ? money(a.amount) : '—'}</span>
                </button>
                <div className="grid grid-cols-2 border-t border-line">
                  <button onClick={() => attempt(a, false)} className="flex h-11 items-center justify-center gap-1.5 text-xs font-bold text-danger active:bg-danger/10 cursor-pointer"><X className="size-4" />{L('Diid', 'Reject')}</button>
                  <button onClick={() => attempt(a, true)} className="flex h-11 items-center justify-center gap-1.5 border-l border-line text-xs font-bold text-success active:bg-success/10 cursor-pointer"><Check className="size-4" />{L('Ansixi', 'Approve')}</button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {decided.length > 0 && (
        <Section title={L('Go’aannadii maanta', 'Decided today')}>
          <div className="slab divide-y divide-line overflow-hidden !rounded-[20px]">
            {decided.map((d) => (
              <div key={d.id} className="flex items-center gap-3 px-3.5 py-2.5">
                {d.ok ? <CheckCircle2 className="size-5 text-success" /> : <XCircle className="size-5 text-danger" />}
                <span className="min-w-0 flex-1"><span className="block truncate text-[13px] font-semibold">{L(d.title, d.titleEn)}</span><span className="block truncate text-[11px] text-muted">{d.ok ? L('La ansixiyay', 'Approved') : L('La diiday', 'Rejected')} · {d.at}{d.note ? ` · “${d.note}”` : ''}</span></span>
                <span className="mono text-xs font-bold">{d.amount ? money(d.amount) : '—'}</span>
              </div>
            ))}
          </div>
        </Section>
      )}

      <DetailSheet a={detail} onClose={() => setDetail(null)} onDecide={(ok) => { const a = detail!; setDetail(null); setTimeout(() => attempt(a, ok), 250) }} />
      <ConfirmSheet open={!!confirm} onClose={() => setConfirm(null)} title={confirm ? L(confirm.a.title, confirm.a.titleEn) : ''} amount={confirm ? money(confirm.a.amount) : undefined} onConfirm={() => confirm && commit(confirm.a, confirm.ok)} />
      <Sheet open={!!rejectFor} onClose={() => setRejectFor(null)} title={L('Sababta diidmada', 'Reason for rejecting')} subtitle={rejectFor ? L(rejectFor.title, rejectFor.titleEn) : ''} icon={<MessageSquare />}
        footer={<><button onClick={() => setRejectFor(null)} className="h-12 flex-1 rounded-2xl border border-line bg-surface-3 text-sm font-bold cursor-pointer">{L('Jooji', 'Cancel')}</button><button onClick={() => { const a = rejectFor!; setRejectFor(null); commit(a, false, note || undefined) }} className="h-12 flex-[1.4] rounded-2xl bg-danger text-sm font-bold text-white shadow-[0_3px_0_#8f112e] cursor-pointer">{L('Diid & ogeysii', 'Reject & notify')}</button></>}>
        <div className="mb-3 flex flex-wrap gap-2">
          {[L('Qiimaha aad buu u hooseeyaa', 'Price too low'), L('Rasiid ma jiro', 'No receipt'), L('I soo wac', 'Call me first'), L('Sug dhammaadka bisha', 'Wait for month end')].map((t) => <button key={t} onClick={() => setNote(t)} className={cn('chip', note === t && 'on')}>{t}</button>)}
        </div>
        <Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder={L('Fariin u dir codsadaha…', 'Message to the requester…')} />
      </Sheet>
    </div>
  )
}

function KindCube({ k, size = 'size-11' }: { k: ApprovalKind; size?: string }) {
  const L = useL()
  const m = KIND_META[k]
  return <span className={cn('cube shrink-0 !rounded-2xl text-[11px] font-black', size, m.tone)}>{L(m.so, m.en).slice(0, 2).toUpperCase()}</span>
}

function RoundBtn({ children, tone, onClick, small, label, disabled }: { children: React.ReactNode; tone: 'danger' | 'success' | 'neutral'; onClick: () => void; small?: boolean; label: string; disabled?: boolean }) {
  return (
    <motion.button whileTap={{ scale: 0.86, y: 3 }} disabled={disabled} onClick={onClick} aria-label={label}
      className={cn('grid place-items-center rounded-full cursor-pointer disabled:opacity-40', small ? 'size-12 border border-line-strong bg-surface-2 text-fg-2 shadow-[0_2px_0_var(--slab-edge),0_3px_0_var(--slab-edge-2),0_10px_20px_-8px_rgba(0,0,0,.6)]' : 'size-[68px] text-white',
        tone === 'danger' && !small && 'bg-[linear-gradient(145deg,#FF9AAB,#F0435F_50%,#B5163A)] shadow-[inset_0_2px_0_rgba(255,255,255,.35),0_2px_0_#8f112e,0_4px_0_#6b0d22,0_16px_26px_-8px_rgba(240,67,95,.7)]',
        tone === 'success' && !small && 'bg-[linear-gradient(145deg,#4BF0B8,#15B37E_50%,#0B7A55)] shadow-[inset_0_2px_0_rgba(255,255,255,.35),0_2px_0_#095f42,0_4px_0_#074b34,0_16px_26px_-8px_rgba(21,179,126,.7)]')}>
      {children}
    </motion.button>
  )
}

function SwipeCard({ a, index, onDecide, onInfo }: { a: Approval; index: number; onDecide: (ok: boolean) => boolean; onInfo: () => void }) {
  const L = useL()
  const x = useMotionValue(0)
  const rotate = useTransform(x, [-220, 220], [-18, 18])
  const okOp = useTransform(x, [30, 120], [0, 1])
  const noOp = useTransform(x, [-120, -30], [1, 0])
  const glow = useTransform(x, [-160, 0, 160], ['0 0 60px -10px rgba(255,77,106,.9)', '0 0 0 0 rgba(0,0,0,0)', '0 0 60px -10px rgba(34,211,154,.9)'])
  const m = KIND_META[a.kind]
  const br = branchById(a.branch)
  const top = index === 0
  const onEnd = (_: unknown, info: PanInfo) => {
    const dx = info.offset.x
    if (Math.abs(dx) > 110 || Math.abs(info.velocity.x) > 700) {
      const ok = dx > 0
      const gone = onDecide(ok)
      if (!gone) animate(x, 0, { type: 'spring', stiffness: 300, damping: 22 })
    } else animate(x, 0, { type: 'spring', stiffness: 400, damping: 26 })
  }
  return (
    <motion.div
      className="absolute inset-x-1 top-0 h-[370px] touch-none"
      style={{ x: top ? x : 0, rotate: top ? rotate : 0, zIndex: 10 - index, transformOrigin: '50% 100%' }}
      initial={{ scale: 0.9, y: 40, opacity: 0 }}
      animate={{ scale: 1 - index * 0.06, y: index * 18, rotateX: index * -6, opacity: index > 2 ? 0 : 1 }}
      variants={{ out: (d: number) => ({ x: d * 520, rotate: d * 24, opacity: 0, transition: { duration: 0.4 } }) }}
      exit="out"
      transition={{ type: 'spring', stiffness: 260, damping: 24 }}
      drag={top ? 'x' : false}
      dragElastic={0.9}
      onDragEnd={onEnd}
    >
      <motion.div className="slab beam relative flex h-full flex-col overflow-hidden !rounded-[30px] !bg-surface-2 p-5" style={{ boxShadow: top ? glow : undefined }}>
        <div className="pointer-events-none absolute -right-20 -top-20 size-60 rounded-full blur-3xl" style={{ background: `${m.color}33` }} />
        <motion.div style={{ opacity: okOp }} className="stamp pointer-events-none absolute left-5 top-6 z-10 -rotate-12 text-success">{L('Ansixi', 'Approve')}</motion.div>
        <motion.div style={{ opacity: noOp }} className="stamp pointer-events-none absolute right-5 top-6 z-10 rotate-12 text-danger">{L('Diid', 'Reject')}</motion.div>
        <div className="relative flex items-center justify-between">
          <span className="rounded-full px-2.5 py-1 text-[10px] font-black uppercase tracking-widest" style={{ background: `${m.color}22`, color: m.color }}>{L(m.so, m.en)} · {a.id}</span>
          {a.urgent ? <span className="flex items-center gap-1 rounded-full bg-danger/15 px-2 py-1 text-[10px] font-black text-danger"><Flame className="size-3" />{L('DEGDEG', 'URGENT')}</span> : <span className="flex items-center gap-1 text-[11px] text-muted"><Clock className="size-3" />{a.time}</span>}
        </div>
        <div className="relative mt-5 flex items-center gap-4">
          <KindCube k={a.kind} size="size-16" />
          <div className="min-w-0"><h3 className="font-display text-xl font-bold leading-tight">{L(a.title, a.titleEn)}</h3><p className="mt-1 line-clamp-2 text-xs text-muted">{a.detail}</p></div>
        </div>
        <div className="relative mt-5 rounded-2xl bg-surface-3/70 p-4 text-center">
          <div className="text-[10px] font-bold uppercase tracking-[.2em] text-muted">{L('Qaddarka', 'Amount')}</div>
          <div className="extrude-brand mono text-[40px] font-black leading-tight">{a.amount ? money(a.amount) : L('Bilaash', 'No cost')}</div>
          {a.amount >= NEEDS_AUTH && <div className="text-[10px] font-bold text-accent">🔒 Face ID</div>}
        </div>
        <div className="relative mt-auto flex items-center gap-3 pt-4">
          <Avatar name={a.by} hue={(a.by.length * 37) % 360} size={36} />
          <div className="min-w-0 flex-1"><div className="truncate text-sm font-bold">{a.by}</div><div className="truncate text-[11px] text-muted">{a.role} · {br?.name ?? L('Bakhaarka Dhexe', 'Central Warehouse')}</div></div>
          <button onPointerDown={(e) => e.stopPropagation()} onClick={onInfo} className="grid size-9 place-items-center rounded-xl border border-line bg-surface-3 cursor-pointer" aria-label="info"><Info className="size-4" /></button>
        </div>
      </motion.div>
    </motion.div>
  )
}

function DetailSheet({ a, onClose, onDecide }: { a: Approval | null; onClose: () => void; onDecide: (ok: boolean) => void }) {
  const L = useL()
  const [last, setLast] = React.useState<Approval | null>(a)
  React.useEffect(() => { if (a) setLast(a) }, [a])
  const x = a ?? last
  return (
    <Sheet open={!!a} onClose={onClose} title={x ? L(x.title, x.titleEn) : ''} subtitle={x ? `${x.id} · ${x.time}` : ''} icon={<Info />}
      footer={<><button onClick={() => onDecide(false)} className="h-12 flex-1 rounded-2xl border border-danger/40 bg-danger/10 text-sm font-bold text-danger cursor-pointer">{L('Diid', 'Reject')}</button><button onClick={() => onDecide(true)} className="btn-3d h-12 flex-[1.4] rounded-2xl text-sm font-bold cursor-pointer">{L('Ansixi', 'Approve')} {x?.amount ? money(x.amount) : ''}</button></>}>
      {x && (
        <div className="space-y-4">
          <p className="text-sm text-fg-2">{x.detail}</p>
          {x.lines && <div className="slab-flat divide-y divide-line">{x.lines.map(([k2, v]) => <div key={k2} className="flex justify-between px-3.5 py-2.5 text-sm"><span className="text-muted">{k2}</span><span className="mono font-bold">{v}</span></div>)}</div>}
          {x.note && <div className="rounded-2xl border border-accent/30 bg-accent/8 p-3 text-sm"><span className="font-bold text-accent">{x.by.split(' ')[0]}: </span>{x.note}</div>}
          <div className="flex items-center gap-3 rounded-2xl bg-surface-3 p-3"><Avatar name={x.by} hue={(x.by.length * 37) % 360} size={40} /><div className="min-w-0 flex-1"><div className="text-sm font-bold">{x.by}</div><div className="text-xs text-muted">{x.role} · {branchById(x.branch)?.name ?? 'Central Warehouse'}</div></div></div>
        </div>
      )}
    </Sheet>
  )
}
