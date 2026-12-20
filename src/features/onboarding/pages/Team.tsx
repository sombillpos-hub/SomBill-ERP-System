import * as React from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Eye, EyeOff, KeyRound, Mail, MessageCircle, Phone, RefreshCw, Send, ShieldCheck, Smartphone, Trash2, UserPlus, Users, Crown } from 'lucide-react'
import { toast } from 'sonner'
import { useL } from '@onboarding/i18n'
import { useUI } from '@onboarding/store/ui'
import { genPin, uid, useSetup, type Staff } from '@onboarding/store/setup'
import { PERMS, ROLES, type RoleKey } from '@onboarding/data/setup'
import { cn } from '@onboarding/lib/utils'
import { Avatar, Input, Select } from '@onboarding/components/ui/primitives'
import { Hint, Panel, Seg, StepFooter, StepHeader } from '@onboarding/components/setup/bits'

function PinDigits({ pin, show }: { pin: string; show: boolean }) {
  return (
    <div className="flex gap-1.5">
      {pin.split('').map((d, i) => (
        <motion.span key={i + d + show} initial={{ rotateX: -90 }} animate={{ rotateX: 0 }} transition={{ delay: i * 0.06 }} className="key-3d !h-10 !min-w-9 !text-base">{show ? d : '•'}</motion.span>
      ))}
    </div>
  )
}

const SAMPLE = [
  { name: 'Ayaan Xasan Cali', phone: '+252 61 220 4410', role: 'cashier' as RoleKey },
  { name: 'Naima Shire Maxamed', phone: '+252 61 330 1188', role: 'accountant' as RoleKey },
  { name: 'Yusuf Daahir Warsame', phone: '+252 61 909 7722', role: 'inventory' as RoleKey },
  { name: 'Mahad Cabdi Nuur', phone: '+252 61 455 6610', role: 'sales' as RoleKey },
  { name: 'Faadumo Jaamac', phone: '+252 61 712 3344', role: 'cashier' as RoleKey },
]

export default function TeamPage() {
  const L = useL()
  const lang = useUI((s) => s.lang)
  const team = useSetup((s) => s.team)
  const branches = useSetup((s) => s.branches)
  const setAll = useSetup((s) => s.set)
  const [draft, setDraft] = React.useState<Omit<Staff, 'id' | 'status'>>({ name: '', phone: '+252 ', email: '', role: 'cashier', branchId: branches[0]!.id, pin: genPin(), invite: 'whatsapp' })
  const [reveal, setReveal] = React.useState<string | null>(null)
  const [showPin, setShowPin] = React.useState(true)

  const add = (m?: Partial<Staff>) => {
    const d = { ...draft, ...m }
    if (d.name.trim().length < 3) { toast.error(L('Geli magaca shaqaalaha', 'Enter the staff name')); return }
    if (team.some((t) => t.pin === d.pin)) d.pin = genPin()
    setAll('team', [...team, { ...d, id: uid('st'), status: 'draft' }])
    setDraft({ ...draft, name: '', phone: '+252 ', email: '', pin: genPin() })
    if (!m) toast.success(L(`${d.name} waa lagu daray`, `${d.name} added`))
  }
  const quickFill = () => {
    let list = [...team]
    SAMPLE.forEach((s, i) => { if (!list.some((t) => t.name === s.name)) list = [...list, { ...s, email: '', id: uid('st'), status: 'draft', pin: genPin(), invite: 'whatsapp', branchId: branches[i % branches.length]!.id }] })
    setAll('team', list)
  }
  const sendAll = () => {
    const pending = team.filter((t) => t.status === 'draft')
    if (!pending.length) { toast(L('Dhammaan waa la casuumay', 'Everyone is already invited')); return }
    setAll('team', team.map((t) => (t.status === 'draft' ? { ...t, status: 'sent' } : t)))
    toast.success(L(`${pending.length} casuumaad ayaa loo diray WhatsApp / SMS`, `${pending.length} invites sent via WhatsApp / SMS`))
  }
  const counts = Object.fromEntries(ROLES.map((r) => [r.key, team.filter((t) => t.role === r.key).length])) as Record<RoleKey, number>

  return (
    <>
      <StepHeader step="team" extra={<button onClick={quickFill} className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-dashed border-accent/50 px-4 text-xs font-bold text-accent hover:bg-accent/5"><Users className="size-4" />{L('Ku dar tusaale kooxeed', 'Add sample team')}</button>} />

      <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
        {ROLES.map((r, i) => (
          <motion.button key={r.key} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} whileHover={{ y: -4, rotateX: 8 }} onClick={() => setDraft({ ...draft, role: r.key })} style={{ transformPerspective: 600 }}
            className={cn('slab cursor-pointer p-3.5 text-left', draft.role === r.key && '!border-accent/50 ring-glow')}>
            <div className="flex items-center justify-between"><span className="text-2xl">{r.emoji}</span><span className="mono text-2xl font-black">{counts[r.key]}</span></div>
            <div className="mt-2 text-sm font-bold">{r.label[lang]}</div>
            <div className="line-clamp-1 text-[11px] text-muted">{r.desc[lang]}</div>
          </motion.button>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_1.1fr]">
        <Panel title={L('Ku dar shaqaale', 'Add a team member')} icon={<UserPlus />} tone="c-success">
          <div className="space-y-3">
            <Input icon={<Users />} placeholder={L('Magaca oo buuxa', 'Full name')} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} onKeyDown={(e) => e.key === 'Enter' && add()} />
            <div className="grid gap-3 sm:grid-cols-2">
              <Input icon={<Phone />} value={draft.phone} onChange={(e) => setDraft({ ...draft, phone: e.target.value })} />
              <Input icon={<Mail />} placeholder={L('Email (ikhtiyaari)', 'Email (optional)')} value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} />
              <Select value={draft.role} onChange={(e) => setDraft({ ...draft, role: e.target.value as RoleKey })}>{ROLES.map((r) => <option key={r.key} value={r.key}>{r.emoji} {r.label[lang]}</option>)}</Select>
              <Select value={draft.branchId} onChange={(e) => setDraft({ ...draft, branchId: e.target.value })}>{branches.map((b) => <option key={b.id} value={b.id}>{b.code} · {b.name}</option>)}</Select>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface-3/60 p-3">
              <div>
                <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted"><KeyRound className="size-3.5" />{L('PIN-ka POS (4 god)', 'POS PIN (4 digits)')}</div>
                <PinDigits pin={draft.pin} show={showPin} />
              </div>
              <div className="flex gap-2">
                <button onClick={() => setShowPin(!showPin)} className="grid size-10 cursor-pointer place-items-center rounded-xl border border-line text-muted hover:text-fg">{showPin ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button>
                <button onClick={() => setDraft({ ...draft, pin: genPin() })} className="grid size-10 cursor-pointer place-items-center rounded-xl border border-line text-accent hover:rotate-180 transition-transform duration-500"><RefreshCw className="size-4" /></button>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Seg value={draft.invite} onChange={(v) => setDraft({ ...draft, invite: v })} items={[{ v: 'whatsapp', l: 'WhatsApp' }, { v: 'sms', l: 'SMS' }, { v: 'email', l: 'Email' }]} />
              <button onClick={() => add()} className="btn-3d inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl px-4 text-sm font-bold"><UserPlus className="size-4" />{L('Ku dar', 'Add')}</button>
            </div>
          </div>
        </Panel>

        <Panel title={L('Kooxdaada', 'Your team')} sub={`${team.length} ${L('qof', 'people')} · ${team.filter((t) => t.status === 'draft').length} ${L('aan la casuumin', 'not invited')}`} icon={<Users />} action={<button onClick={sendAll} className="btn-3d inline-flex h-9 cursor-pointer items-center gap-2 rounded-xl px-3 text-xs font-bold"><Send className="size-3.5" />{L('Dir casuumaadaha', 'Send invites')}</button>}>
          <div className="max-h-[420px] space-y-2 overflow-y-auto pr-1">
            <AnimatePresence initial={false}>
              {team.map((m) => {
                const r = ROLES.find((x) => x.key === m.role)!
                const br = branches.find((b) => b.id === m.branchId)
                return (
                  <motion.div key={m.id} layout initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 40, height: 0 }} className="flex items-center gap-3 rounded-2xl border border-line bg-surface-3/70 p-2.5">
                    <Avatar name={m.name} hue={r.hue} size={40} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 truncate text-sm font-bold">{m.name}{m.owner && <Crown className="size-3.5 text-accent" />}</div>
                      <div className="truncate text-[11px] text-muted">{r.emoji} {r.label[lang]} · {br?.code} · <span className="mono">{m.phone}</span></div>
                    </div>
                    <button onClick={() => setReveal(reveal === m.id ? null : m.id)} className="mono hidden cursor-pointer rounded-lg border border-line bg-surface-2 px-2 py-1 text-xs font-black tracking-[.3em] sm:block">{reveal === m.id ? m.pin : '••••'}</button>
                    <span className={cn('flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-extrabold', m.status === 'active' ? 'bg-success/12 text-success' : m.status === 'sent' ? 'bg-info/12 text-info' : 'bg-surface-2 text-muted')}>
                      {m.status === 'sent' ? (m.invite === 'whatsapp' ? <MessageCircle className="size-3" /> : m.invite === 'sms' ? <Smartphone className="size-3" /> : <Mail className="size-3" />) : null}
                      {m.status === 'active' ? L('Firfircoon', 'Active') : m.status === 'sent' ? L('La diray', 'Invited') : L('Qabyo', 'Draft')}
                    </span>
                    {!m.owner && <button onClick={() => setAll('team', team.filter((t) => t.id !== m.id))} className="cursor-pointer p-1 text-muted hover:text-danger"><Trash2 className="size-4" /></button>}
                  </motion.div>
                )
              })}
            </AnimatePresence>
          </div>
        </Panel>
      </div>

      <Panel className="mt-5" title={L('Awoodaha doorarka', 'Role permissions')} sub={L('Waa la beddeli karaa goor dambe — Staff & Permissions', 'Fine-tune later in Staff & Permissions')} icon={<ShieldCheck />} tone="c-violet">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] text-sm">
            <thead><tr className="text-left text-[11px] uppercase tracking-wider text-muted"><th className="pb-3 font-bold">{L('Awood', 'Permission')}</th>{ROLES.map((r) => <th key={r.key} className="pb-3 text-center font-bold">{r.emoji}<div className="normal-case tracking-normal">{r.label[lang]}</div></th>)}</tr></thead>
            <tbody>
              {PERMS.map((p) => (
                <tr key={p.key} className="border-t border-line">
                  <td className="py-2.5 font-semibold text-fg-2">{p.label[lang]}</td>
                  {ROLES.map((r) => {
                    const v = p.v[r.key]
                    return <td key={r.key} className="py-2.5 text-center"><span className={cn('inline-block size-4 rounded-full', v === 2 ? 'bg-brand-gradient shadow-[0_2px_0_#7f0005,0_0_12px_rgba(252,131,33,.6)]' : v === 1 ? 'border-2 border-accent bg-[linear-gradient(90deg,#FC8321_50%,transparent_50%)]' : 'border-2 border-line-strong')} /></td>
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-3 flex gap-4 text-[11px] text-muted"><span className="flex items-center gap-1.5"><span className="size-3 rounded-full bg-brand-gradient" />{L('Buuxa', 'Full')}</span><span className="flex items-center gap-1.5"><span className="size-3 rounded-full border-2 border-accent bg-[linear-gradient(90deg,#FC8321_50%,transparent_50%)]" />{L('Xadidan / ansixin', 'Limited / needs approval')}</span><span className="flex items-center gap-1.5"><span className="size-3 rounded-full border-2 border-line-strong" />{L('Maya', 'None')}</span></div>
      </Panel>
      <div className="mt-4"><Hint>{L('Shaqaale kasta wuxuu helayaa fariin WhatsApp ah oo leh link + PIN-kiisa. Khasnajiyadu waxay ku galaan POS-ka PIN 4 god ah; kuwa kale email + OTP.', 'Each person receives a WhatsApp message with a link and their PIN. Cashiers sign in to POS with the 4-digit PIN; others use email + OTP.')}</Hint></div>
      <StepFooter step="team" validate={() => (team.length < 2 ? L('Ku dar ugu yaraan hal shaqaale', 'Add at least one team member') : null)} onBeforeNext={() => { if (team.some((t) => t.status === 'draft')) setAll('team', team.map((t) => (t.status === 'draft' ? { ...t, status: 'sent' } : t))) }} summary={<>{team.length} {L('shaqaale', 'people')} · {ROLES.filter((r) => counts[r.key]).length} {L('door', 'roles')}</>} />
    </>
  )
}
