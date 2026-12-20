import * as React from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Banknote, CreditCard, HandCoins, Landmark, Scissors, Smartphone, SplitSquareHorizontal, Wallet, Check } from 'lucide-react'
import { useL } from '@onboarding/i18n'
import { useUI } from '@onboarding/store/ui'
import { useSetup, type PayMethod } from '@onboarding/store/setup'
import { PAY_METHODS, BANK_SWIFT } from '@onboarding/data/setup'
import { cn } from '@onboarding/lib/utils'
import { Input, Switch } from '@onboarding/components/ui/primitives'
import { Hint, Panel, StepFooter, StepHeader, ToggleRow } from '@onboarding/components/setup/bits'

const KIND_ICON = { cash: Banknote, mobile: Smartphone, bank: Landmark, other: CreditCard }

function PayCard({ m, cfg, onChange }: { m: (typeof PAY_METHODS)[number]; cfg: PayMethod; onChange: (v: Partial<PayMethod>) => void }) {
  const L = useL()
  const lang = useUI((s) => s.lang)
  const I = KIND_ICON[m.kind]
  const needsAcc = m.kind === 'mobile' || m.kind === 'bank'
  return (
    <motion.div layout className={cn('relative overflow-hidden rounded-3xl border transition', cfg.enabled ? 'border-transparent' : 'border-line bg-surface-3/50')} style={cfg.enabled ? { boxShadow: `0 2px 0 ${m.color2}, 0 4px 0 ${m.color2}aa, 0 26px 40px -20px ${m.color}` } : undefined}>
      <div className={cn('relative p-4 transition', cfg.enabled ? 'text-white' : '')} style={cfg.enabled ? { background: `radial-gradient(120% 140% at 0% 0%, ${m.color}, ${m.color2})` } : undefined}>
        {cfg.enabled && <div className="pointer-events-none absolute -right-8 -top-10 size-36 rounded-full border-[18px] border-white/10" />}
        <div className="relative flex items-start justify-between">
          <span className={cn('grid size-10 place-items-center rounded-xl', cfg.enabled ? 'bg-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,.4)]' : 'bg-surface-2 text-muted')}><I className="size-5" /></span>
          <Switch checked={cfg.enabled} onCheckedChange={(v) => onChange({ enabled: v })} />
        </div>
        <div className="relative mt-3 font-display text-lg font-black leading-tight">{m.name}</div>
        <div className={cn('relative text-[11px]', cfg.enabled ? 'text-white/80' : 'text-muted')}>{m.operator[lang]}</div>
        {cfg.enabled && needsAcc && cfg.account && <div className="mono relative mt-2 text-sm font-bold tracking-wider">{m.kind === 'mobile' ? `${m.prefix}${cfg.account}*$#` : cfg.account}</div>}
      </div>
      <AnimatePresence>
        {cfg.enabled && (needsAcc || m.key === 'cash' || m.key === 'credit') && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="bg-surface-2">
            <div className="space-y-2 p-3">
              {needsAcc && <Input className="mono" placeholder={m.kind === 'mobile' ? L('Lambarka merchant-ka', 'Merchant number') : L('Lambarka akoonka', 'Account number')} value={cfg.account} onChange={(e) => onChange({ account: e.target.value })} />}
              {m.kind === 'bank' && <div className="mono text-[10.5px] text-muted">SWIFT · {BANK_SWIFT[m.key] ?? '—'}</div>}
              <div className="mono flex items-center justify-between rounded-lg bg-surface-3 px-2.5 py-1.5 text-[10.5px] text-muted"><span>Ledger</span><span className="font-bold text-fg-2">{m.ledger}</span></div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

function PhoneDemo({ merchant, biz }: { merchant: string; biz: string }) {
  const L = useL()
  const [step, setStep] = React.useState(0)
  React.useEffect(() => { const t = setInterval(() => setStep((s) => (s + 1) % 3), 2400); return () => clearInterval(t) }, [])
  return (
    <div className="mx-auto w-[200px]" style={{ perspective: 900 }}>
      <motion.div animate={{ rotateY: [-8, 4, -8], rotateX: [4, 1, 4] }} transition={{ repeat: Infinity, duration: 7 }} className="rounded-[34px] border-[7px] border-[#1a0b09] bg-[#0b0504] p-3 shadow-[6px_8px_0_#000,0_40px_60px_-20px_rgba(0,0,0,.8)]">
        <div className="mx-auto mb-3 h-1.5 w-16 rounded-full bg-white/10" />
        <div className="min-h-[260px] rounded-2xl bg-[#0f1a2b] p-3 text-white">
          <div className="flex items-center justify-between text-[9px] text-white/60"><span>Hormuud</span><span>9:41</span></div>
          <AnimatePresence mode="wait">
            <motion.div key={step} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="mt-6">
              {step === 0 && <div className="rounded-xl bg-white/10 p-3 text-center"><div className="mono break-all text-sm font-bold">*712*{merchant || '617742210'}*12.40#</div><div className="mt-2 text-[10px] text-white/60">{L('Macmiilku wuu garaacayaa', 'Customer dials')}</div></div>}
              {step === 1 && <div className="rounded-xl bg-white p-3 text-[11px] text-black"><div className="font-bold">EVC Plus</div><div className="mt-1">{L(`Ma u dirtaa $12.40 ${biz}?`, `Send $12.40 to ${biz}?`)}</div><div className="mt-2 flex gap-2 text-center font-bold"><span className="flex-1 rounded bg-[#0B4FA8] py-1 text-white">1. Haa</span><span className="flex-1 rounded bg-gray-200 py-1">2. Maya</span></div></div>}
              {step === 2 && <div className="text-center"><motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="mx-auto grid size-14 place-items-center rounded-full bg-[#22D39A] text-black"><Check className="size-8" strokeWidth={3} /></motion.div><div className="mt-3 text-sm font-bold">{L('Lacagta waa la helay', 'Payment received')}</div><div className="mono mt-1 text-[10px] text-white/60">TXN 7F2K-91QA · POS-HQ-01</div></div>}
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  )
}

export default function PaymentsPage() {
  const L = useL()
  const pay = useSetup((s) => s.payments)
  const branches = useSetup((s) => s.branches)
  const biz = useSetup((s) => s.company.tradeName)
  const patch = useSetup((s) => s.patch)
  const upd = (key: string, v: Partial<PayMethod>) => patch('payments', { methods: pay.methods.map((m) => (m.key === key ? { ...m, ...v } : m)) })
  const enabled = pay.methods.filter((m) => m.enabled)
  const groups: [string, (typeof PAY_METHODS)[number]['kind'][]][] = [[L('Lacag caddaan & Mobile Money', 'Cash & mobile money'), ['cash', 'mobile']], [L('Bangiyada & kuwo kale', 'Banks & other'), ['bank', 'other']]]

  return (
    <>
      <StepHeader step="payments" />
      <div className="grid gap-5 xl:grid-cols-[1fr_250px]">
        <div className="space-y-5">
          {groups.map(([title, kinds]) => (
            <Panel key={title} title={title} icon={kinds[0] === 'cash' ? <Smartphone /> : <Landmark />} tone={kinds[0] === 'cash' ? 'c-success' : 'c-info'}>
              <div className="grid items-start gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-2 min-[1700px]:grid-cols-3">
                {PAY_METHODS.filter((m) => kinds.includes(m.kind)).map((m) => <PayCard key={m.key} m={m} cfg={pay.methods.find((x) => x.key === m.key)!} onChange={(v) => upd(m.key, v)} />)}
              </div>
            </Panel>
          ))}
        </div>
        <div className="space-y-5">
          <Panel title={L('Sida uu u shaqeeyo', 'How it works')} icon={<Smartphone />}>
            <PhoneDemo merchant={pay.methods.find((m) => m.key === 'evc')?.account ?? ''} biz={biz} />
          </Panel>
        </div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Panel title={L('Xeerarka lacag-bixinta', 'Checkout rules')} icon={<Wallet />} tone="c-violet">
          <div className="space-y-2.5">
            <ToggleRow icon={<SplitSquareHorizontal />} title={L('Lacag-bixin qaybsan (split)', 'Split payments')} sub={L('Tusaale: $20 cash + $15 EVC', 'e.g. $20 cash + $15 EVC')} checked={pay.split} onChange={(v) => patch('payments', { split: v })} />
            <ToggleRow icon={<Scissors />} title={L('Lacag-bixin qayb ah (partial)', 'Partial payments')} sub={L('Inta hartay waxay noqonaysaa deyn', 'Remainder becomes customer credit')} checked={pay.partial} onChange={(v) => patch('payments', { partial: v })} />
            <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface-3/70 p-3.5">
              <span className="grid size-9 place-items-center rounded-xl bg-accent/12 text-accent"><HandCoins className="size-4" /></span>
              <div className="flex-1"><div className="text-sm font-bold">{L('Xadka deynta macmiil cusub', 'Default credit limit')}</div><div className="text-xs text-muted">{L('Wixii ka badan → ansixinta Maamulaha', 'Above this → manager approval')}</div></div>
              <div className="mono flex h-10 w-28 items-center rounded-xl border border-line bg-surface-2 px-2 font-black">$<input type="number" value={pay.creditLimit} onChange={(e) => patch('payments', { creditLimit: Number(e.target.value) })} className="w-full bg-transparent text-right outline-none" /></div>
            </div>
          </div>
        </Panel>
        <Panel title={L('Lacagta khasnadda (opening float)', 'Cash drawer opening float')} sub={L('Lacagta lagu bilaabo shift kasta', 'Cash each shift starts with')} icon={<Banknote />} tone="c-success">
          <div className="space-y-2">
            {branches.filter((b) => b.kind !== 'warehouse').map((b) => (
              <div key={b.id} className="flex items-center gap-3 rounded-xl border border-line bg-surface-3/60 px-3 py-2">
                <span className="mono rounded-md bg-accent/12 px-2 py-0.5 text-[11px] font-black text-accent">{b.code}</span>
                <span className="min-w-0 flex-1 truncate text-sm font-semibold">{b.name}</span>
                <span className="text-xs text-muted">{b.terminals}× POS</span>
                <div className="mono flex h-9 w-24 items-center rounded-lg border border-line bg-surface-2 px-2 text-sm font-black">$<input type="number" value={pay.floats[b.id] ?? 50} onChange={(e) => patch('payments', { floats: { ...pay.floats, [b.id]: Number(e.target.value) } })} className="w-full bg-transparent text-right outline-none" /></div>
              </div>
            ))}
          </div>
        </Panel>
      </div>
      <div className="mt-4"><Hint>{L('Lacag kasta oo la helo waxay si toos ah ugu dhacaysaa ledger-keeda — Accountant-ku wuxuu ku waafajin karaa bayaanka EVC/bangiga (Bank & Mobile Money reconciliation).', 'Every payment posts to its own ledger automatically — the accountant can reconcile it against EVC/bank statements.')}</Hint></div>
      <StepFooter step="payments" validate={() => (!enabled.length ? L('Shid ugu yaraan hal hab', 'Enable at least one method') : enabled.some((m) => { const d = PAY_METHODS.find((p) => p.key === m.key)!; return (d.kind === 'mobile' || d.kind === 'bank') && m.account.trim().length < 5 }) ? L('Geli lambarka akoonka habab kasta oo la shiday', 'Enter the account number for every enabled wallet/bank') : null)} summary={<>{enabled.map((m) => PAY_METHODS.find((p) => p.key === m.key)!.name.split(' ')[0]).join(' · ')}</>} />
    </>
  )
}
