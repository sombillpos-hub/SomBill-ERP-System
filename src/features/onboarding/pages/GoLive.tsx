import * as React from 'react'
import { createPortal } from 'react-dom'
import { Link, useNavigate } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { AlertTriangle, ArrowRight, BookOpen, CheckCircle2, CircleDashed, FlaskConical, MessageCircle, Package, Play, Printer, Rocket, ScanLine, ShoppingCart, Smartphone, GraduationCap, CalendarCheck } from 'lucide-react'
import { toast } from 'sonner'
import { useL } from '@onboarding/i18n'
import { useUI } from '@onboarding/store/ui'
import { allVariants, useSetup } from '@onboarding/store/setup'
import { PAY_METHODS, STEPS } from '@onboarding/data/setup'
import { useReadiness } from '@onboarding/lib/progress'
import { cn, fmtNum } from '@onboarding/lib/utils'
import { Reactor } from '@onboarding/components/three'
import { Hint, Panel, StepHeader } from '@onboarding/components/setup/bits'

function useSummaries() {
  const L = useL()
  const s = useSetup()
  const v = allVariants(s.catalog.products)
  const units = Object.values(s.stock.qty).reduce((a, r) => a + Object.values(r).reduce((x, y) => x + y, 0), 0)
  return {
    company: `${s.company.tradeName} · ${s.company.city}`,
    branches: `${s.branches.length} ${L('goobood', 'locations')} · ${s.branches.reduce((a, b) => a + b.terminals, 0)} POS`,
    currency: `${s.currency.base}${s.currency.secondary ? ' + SOS' : ''} · 1$ = ${fmtNum(s.currency.rate)}`,
    tax: s.tax.enabled ? `${s.tax.name} ${s.tax.rate}%` : L('Canshuur la’aan · Zakat ', 'No sales tax · Zakat ') + (s.tax.zakat ? '✓' : '—'),
    team: `${s.team.length} ${L('shaqaale', 'people')} · ${s.team.filter((t) => t.status !== 'draft').length} ${L('la casuumay', 'invited')}`,
    catalog: `${s.catalog.products.length} ${L('alaab', 'products')} · ${v.length} SKU`,
    stock: `${fmtNum(units)} ${L('xabbo', 'units')}`,
    payments: s.payments.methods.filter((m) => m.enabled).map((m) => PAY_METHODS.find((p) => p.key === m.key)!.name.split(' ')[0]).join(' · '),
    receipts: `${s.receipts.paper === 'a4' ? 'A4' : s.receipts.paper + 'mm'} · WhatsApp ${s.whatsapp.connected ? '✓' : '—'}`,
    golive: '',
  } as Record<string, string>
}

const SIM = [
  { i: ScanLine, so: 'Iskaan: Nike Air Max 90 · 42 · Madow', en: 'Scan: Nike Air Max 90 · 42 · Black' },
  { i: ShoppingCart, so: 'Gaadhiga: 1 shay · $65.00', en: 'Cart: 1 item · $65.00' },
  { i: Smartphone, so: 'EVC Plus: $65.00 waa la helay', en: 'EVC Plus: $65.00 received' },
  { i: Printer, so: 'Rasiid R-HQ-TEST-001 waa la daabacay', en: 'Receipt R-HQ-TEST-001 printed' },
  { i: Package, so: 'Stock-ga HQ: 42/Madow −1', en: 'HQ stock: 42/Black −1' },
  { i: BookOpen, so: 'Journal: Dr 1031 EVC · Cr 4000 Sales', en: 'Journal: Dr 1031 EVC · Cr 4000 Sales' },
  { i: MessageCircle, so: 'WhatsApp rasiid ayaa loo diray macmiilka', en: 'WhatsApp receipt sent to customer' },
]

function TestSale() {
  const L = useL()
  const lang = useUI((s) => s.lang)
  const done = useSetup((s) => s.testSale)
  const set = useSetup((s) => s.set)
  const [k, setK] = React.useState(done ? SIM.length : -1)
  const run = () => {
    setK(0)
    let n = 0
    const t = setInterval(() => { n++; setK(n); if (n >= SIM.length) { clearInterval(t); set('testSale', true); toast.success(L('Iibka tijaabada ah wuu guulaystay — waa la tirtiray (sandbox)', 'Test sale passed — rolled back (sandbox)')) } }, 520)
  }
  return (
    <Panel title={L('Iib tijaabo ah', 'Run a test sale')} sub={L('Sandbox — xogtaada dhabta ah ma taabanayso', 'Sandbox — your real data is untouched')} icon={<FlaskConical />} tone="c-info" action={<button onClick={run} disabled={k >= 0 && k < SIM.length} className="btn-3d inline-flex h-9 cursor-pointer items-center gap-2 rounded-xl px-3 text-xs font-bold"><Play className="size-3.5" />{done ? L('Mar kale', 'Run again') : L('Bilow', 'Run')}</button>}>
      <div className="relative space-y-1.5">
        {SIM.map((x, i) => {
          const state = k > i ? 'ok' : k === i ? 'run' : 'idle'
          return (
            <motion.div key={i} animate={{ opacity: state === 'idle' ? 0.45 : 1, x: state === 'run' ? 6 : 0 }} className={cn('flex items-center gap-3 rounded-xl border px-3 py-2 text-sm', state === 'ok' ? 'border-success/25 bg-success/[.06]' : state === 'run' ? 'border-accent/40 bg-accent/[.08]' : 'border-line')}>
              <span className={cn('grid size-8 place-items-center rounded-lg', state === 'ok' ? 'bg-success/15 text-success' : state === 'run' ? 'bg-brand-gradient text-white' : 'bg-surface-3 text-muted')}><x.i className="size-4" /></span>
              <span className="flex-1 font-semibold">{lang === 'so' ? x.so : x.en}</span>
              {state === 'ok' ? <CheckCircle2 className="size-4 text-success" /> : state === 'run' ? <span className="size-4 animate-spin rounded-full border-2 border-accent/30 border-t-accent" /> : <CircleDashed className="size-4 text-muted" />}
            </motion.div>
          )
        })}
      </div>
    </Panel>
  )
}

function Countdown({ onDone }: { onDone: () => void }) {
  const L = useL()
  const [n, setN] = React.useState(3)
  React.useEffect(() => {
    if (n === 0) { const t = setTimeout(onDone, 1400); return () => clearTimeout(t) }
    const t = setTimeout(() => setN(n - 1), 850)
    return () => clearTimeout(t)
  }, [n, onDone])
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-[100] grid place-items-center bg-black/85 backdrop-blur-md">
      <div className="spot-hero" />
      <AnimatePresence mode="wait">
        {n > 0 ? (
          <motion.div key={n} initial={{ scale: 2.4, opacity: 0, rotateX: 60 }} animate={{ scale: 1, opacity: 1, rotateX: 0 }} exit={{ scale: 0.5, opacity: 0, transition: { duration: 0.15 } }} transition={{ type: 'spring', stiffness: 220, damping: 16 }} className="relative grid place-items-center">
            <div className="reactor absolute size-[420px]"><div className="ring r1" /><div className="ring r2" /><div className="ring r3" /></div>
            <div className="extrude-brand font-display font-black leading-none" style={{ fontSize: 260 }}>{n}</div>
            <div className="mt-2 text-sm font-bold uppercase tracking-[.4em] text-white/70">{L('Diyaar garow', 'Get ready')}</div>
          </motion.div>
        ) : (
          <motion.div key="go" className="relative text-center">
            <motion.div initial={{ y: 200 }} animate={{ y: -900 }} transition={{ duration: 1.4, ease: [0.6, 0, 0.8, 0.4] }} className="text-[120px] drop-shadow-[0_0_40px_rgba(252,131,33,.9)]">🚀</motion.div>
            <motion.div initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} className="font-display text-5xl font-black text-white">{L('Shirkaddaadu way shaqaynaysaa!', 'You are LIVE!')}</motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default function GoLivePage() {
  const L = useL()
  const lang = useUI((s) => s.lang)
  const nav = useNavigate()
  const { pct, requiredLeft, done, skipped } = useReadiness()
  const markDone = useSetup((s) => s.markDone)
  const set = useSetup((s) => s.set)
  const testSale = useSetup((s) => s.testSale)
  const sums = useSummaries()
  const [launching, setLaunching] = React.useState(false)
  const ready = requiredLeft.length === 0
  const finish = React.useCallback(() => { markDone('golive'); set('launched', true); nav('/onboarding/launched') }, [markDone, set, nav])

  return (
    <>
      <StepHeader step="golive" />
      <div className="grid gap-5 lg:grid-cols-[1fr_330px]">
        <Panel title={L('Liiska hubinta', 'Readiness checklist')} sub={`${STEPS.filter((s) => done[s.key]).length}/${STEPS.length - 1} ${L('dhammaystiran', 'complete')}`} icon={<CheckCircle2 />} tone="c-success">
          <div className="space-y-1.5">
            {STEPS.filter((s) => s.key !== 'golive').map((s, i) => {
              const st = done[s.key] ? 'ok' : skipped[s.key] ? 'skip' : 'todo'
              return (
                <motion.div key={s.key} initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }} className={cn('flex items-center gap-3 rounded-2xl border px-3 py-2.5', st === 'ok' ? 'border-success/20 bg-success/[.04]' : st === 'skip' ? 'border-info/25 bg-info/[.04]' : s.required ? 'border-danger/30 bg-danger/[.05]' : 'border-line')}>
                  <span className={cn('cube size-9 !rounded-xl [&_svg]:size-4', st === 'ok' ? 'c-success' : st === 'skip' ? 'c-info' : s.required ? 'c-danger' : '')}>{st === 'ok' ? <CheckCircle2 /> : st === 'todo' && s.required ? <AlertTriangle /> : <s.icon />}</span>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-bold">{s.title[lang]}</div>
                    <div className="truncate text-[11.5px] text-muted">{st === 'ok' ? sums[s.key] : st === 'skip' ? L('La booday — goor dambe', 'Skipped — finish later') : s.required ? L('Waa qasab', 'Required') : L('Ikhtiyaari', 'Optional')}</div>
                  </div>
                  <Link to={`/setup/${s.key}`} className="inline-flex h-8 items-center gap-1 rounded-lg border border-line px-2.5 text-xs font-bold text-fg-2 hover:text-fg">{st === 'ok' ? L('Beddel', 'Edit') : L('Dhammee', 'Finish')}<ArrowRight className="size-3.5" /></Link>
                </motion.div>
              )
            })}
          </div>
        </Panel>
        <div className="space-y-5">
          <div className="slab flex flex-col items-center p-6 text-center">
            <Reactor value={`${pct}%`} label={L('DIYAAR', 'READY')} size={200} />
            <div className="mt-3 font-display text-lg font-bold">{ready ? L('Wax walba waa diyaar!', 'All systems go!') : L(`${requiredLeft.length} tallaabo qasab ah ayaa haray`, `${requiredLeft.length} required steps left`)}</div>
            <div className="text-xs text-muted">{testSale ? L('Iibka tijaabada ✓', 'Test sale ✓') : L('Ku tali: samee iib tijaabo ah', 'Recommended: run a test sale')}</div>
          </div>
          <Panel title={L('Tababarka kooxda', 'Team training')} icon={<GraduationCap />} tone="c-violet">
            <div className="flex items-center gap-3 rounded-xl bg-surface-3 p-3 text-sm"><CalendarCheck className="size-5 text-accent" /><div className="flex-1"><div className="font-bold">{L('Sabti 10:00 · 45 daqiiqo', 'Saturday 10:00 · 45 min')}</div><div className="text-[11px] text-muted">{L('Khasnajiyada + Maamulaha · Google Meet', 'Cashiers + manager · Google Meet')}</div></div></div>
            <button onClick={() => toast.success(L('Tababarka waa la qabsaday ✓', 'Training booked ✓'))} className="mt-2 h-9 w-full cursor-pointer rounded-xl border border-line text-xs font-bold hover:border-accent/40">{L('Qabso tababar bilaash ah', 'Book free training')}</button>
          </Panel>
        </div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_1fr]">
        <TestSale />
        <div className="slab beam relative grid place-items-center overflow-hidden !rounded-[30px] p-8 text-center">
          <div className="absolute inset-0" style={{ background: 'radial-gradient(60% 60% at 50% 60%, rgba(233,67,18,.25), transparent)' }} />
          <div className="relative">
            <div className="text-[10px] font-bold uppercase tracking-[.25em] text-accent">{L('Tallaabada ugu dambaysa', 'Final step')}</div>
            <h3 className="mt-1 font-display text-3xl font-black">{L('Shid SomBill', 'Launch SomBill')}</h3>
            <p className="mx-auto mt-1 max-w-xs text-xs text-muted">{L('Shaqaalaha ayaa heli doona galitaankooda, POS-kuna wuu furmayaa.', 'Your team gets access and the POS goes live.')}</p>
            <motion.button whileHover={{ scale: ready ? 1.05 : 1 }} whileTap={{ scale: 0.94, y: 8 }} onClick={() => { if (!ready) { toast.error(L('Dhammee tallaabooyinka qasabka ah marka hore', 'Finish the required steps first')); return } setLaunching(true) }}
              className={cn('relative mx-auto mt-6 grid size-44 cursor-pointer place-items-center rounded-full text-white', !ready && 'grayscale-[.7] opacity-70')}
              style={{ background: 'radial-gradient(circle at 35% 28%, #FFB070, #F36A19 25%, #D8170B 55%, #8f0005 85%)', boxShadow: 'inset 0 -10px 20px rgba(0,0,0,.35), inset 0 8px 16px rgba(255,255,255,.35), 0 6px 0 #7a0005, 0 10px 0 #5a0003, 0 14px 0 #3d0002, 0 40px 60px -10px rgba(188,0,7,.8)' }}>
              {ready && <span className="absolute inset-0 animate-ping rounded-full border-4 border-accent/40" />}
              <span className="flex flex-col items-center"><Rocket className="size-12" /><span className="mt-1 font-display text-lg font-black tracking-widest">{L('BILAAB', 'LAUNCH')}</span></span>
            </motion.button>
          </div>
        </div>
      </div>
      {!ready && <div className="mt-4"><Hint tone="warning">{L('Tallaabooyinkan qasabka ah ayaa haray: ', 'Required steps remaining: ')}{requiredLeft.map((s) => s.short[lang]).join(', ')}</Hint></div>}
      {createPortal(<AnimatePresence>{launching && <Countdown onDone={finish} />}</AnimatePresence>, document.body)}
    </>
  )
}
