import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { Check, HardDrive, Headset, MessageCircle, Minus, Plus, Puzzle, ShoppingBag, Sparkles, Store, Users, WifiOff, X } from 'lucide-react'
import { Card, CardHeader, PageHeader, Tilt3D } from '@billing/components/three'
import { Badge, Button } from '@billing/components/ui/primitives'
import { Dialog } from '@billing/components/ui/overlays'
import { PayDialog } from '@billing/components/billing/flows'
import { ADDONS, LIMIT_META, addonById, type AddonId, type LimitKey } from '@billing/data/billing'
import { useBilling, daysLeft } from '@billing/store/billing'
import { useL } from '@billing/i18n'
import { fmtUSD } from '@billing/lib/utils'

const ICONS: Record<string, typeof Store> = { store: Store, users: Users, message: MessageCircle, disk: HardDrive, sparkles: Sparkles, wifi: WifiOff, headset: Headset }

export default function AddonsPage() {
  const L = useL()
  const [params, setParams] = useSearchParams()
  const owned = useBilling((s) => s.addons)
  const buy = useBilling((s) => s.buyAddon)
  const remove = useBilling((s) => s.removeAddon)
  const recurring = useBilling((s) => s.recurring())
  const waBonus = useBilling((s) => s.waBonus)
  const [pick, setPick] = useState<AddonId | null>(null)
  const [qty, setQty] = useState(1)
  const [pay, setPay] = useState(false)

  useEffect(() => {
    const b = params.get('buy') as AddonId | null
    if (b && ADDONS.some((a) => a.id === b)) { setPick(b); setQty(1); setParams({}, { replace: true }) }
  }, [params, setParams])

  const a = pick ? addonById(pick) : null
  const unit = a ? (a.per === 'month' ? +(a.price * daysLeft() / 31).toFixed(2) : a.price) : 0
  const total = +(unit * qty).toFixed(2)

  return (
    <div className="space-y-5">
      <PageHeader crumbs={[L('Biilasha', 'Billing'), L('Dheeriga', 'Add-ons')]} title={L('Dukaanka dheeriga', 'Add-ons store')} subtitle={L('Ku dar kaliya waxa aad u baahan tahay — liisan laan, isticmaalayaal, fariimo WhatsApp iyo AI.', 'Add only what you need — branch licenses, users, WhatsApp credits and AI.')} icon={<Puzzle />}
        actions={<Badge tone="brand" className="mono !px-3 !py-1.5 !text-sm">{fmtUSD(recurring)} / {L('bil', 'mo')}</Badge>} />

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {ADDONS.map((ad, i) => {
          const Icon = ICONS[ad.icon] ?? Puzzle
          const q = owned[ad.id] ?? 0
          return (
            <motion.div key={ad.id} initial={{ opacity: 0, y: 40, rotateY: -20 }} animate={{ opacity: 1, y: 0, rotateY: 0 }} transition={{ delay: i * 0.06, type: 'spring', stiffness: 110, damping: 15 }} style={{ transformPerspective: 900 }}>
              <Tilt3D max={10}>
                <div className="slab relative flex h-full flex-col overflow-hidden !rounded-[26px] p-5">
                  <div className="pointer-events-none absolute -right-12 -top-12 size-40 rounded-full opacity-50 blur-2xl" style={{ background: `hsl(${ad.hue} 90% 50%)` }} />
                  <div className="relative flex items-start justify-between" style={{ transform: 'translateZ(40px)' }}>
                    <div className="cube size-14 [&_svg]:size-6" style={{ background: `linear-gradient(145deg, hsl(${ad.hue + 20} 95% 68%), hsl(${ad.hue} 85% 42%) 55%, hsl(${ad.hue} 80% 26%))`, boxShadow: `inset 0 2px 0 rgba(255,255,255,.35), 0 1px 0 hsl(${ad.hue} 70% 22%), 0 2px 0 hsl(${ad.hue} 70% 19%), 0 3px 0 hsl(${ad.hue} 70% 16%), 0 4px 0 hsl(${ad.hue} 70% 13%), 0 14px 24px -6px hsl(${ad.hue} 90% 40%)` }}><Icon /></div>
                    {(q > 0 || (ad.id === 'wa1000' && waBonus > 0)) && <Badge tone="success"><Check className="size-3" />{ad.per === 'once' ? `+${waBonus.toLocaleString()}` : `×${q}`}</Badge>}
                  </div>
                  <div className="relative mt-4 flex-1" style={{ transform: 'translateZ(30px)' }}>
                    <div className="font-display text-lg font-bold leading-tight">{L(ad.so, ad.en)}</div>
                    <div className="mt-1 text-sm text-muted">{L(ad.descSo, ad.descEn)}</div>
                    {ad.grants && <div className="mt-3 flex flex-wrap gap-1">{Object.entries(ad.grants).map(([k, v]) => <span key={k} className="mono rounded-md bg-surface-3 px-1.5 py-0.5 text-[10px] text-fg-2">+{v} {L(LIMIT_META[k as LimitKey].so, LIMIT_META[k as LimitKey].en).split(' /')[0]}</span>)}</div>}
                  </div>
                  <div className="relative mt-5 flex items-end justify-between" style={{ transform: 'translateZ(30px)' }}>
                    <div><span className="mono text-2xl font-extrabold">{fmtUSD(ad.price)}</span><span className="text-xs text-muted">/{ad.per === 'month' ? L('bil', 'mo') : L('mar', 'once')}</span></div>
                    <div className="flex gap-1.5">
                      {q > 0 && ad.per === 'month' && <Button size="icon-sm" variant="ghost" title="Remove" onClick={() => { remove(ad.id); toast(L('Dheeriga waa la yareeyay', 'Add-on reduced'), { description: L(ad.so, ad.en) }) }}><X /></Button>}
                      <Button size="sm" variant="primary" onClick={() => { setPick(ad.id); setQty(1) }}><ShoppingBag />{L('Iibso', 'Buy')}</Button>
                    </div>
                  </div>
                </div>
              </Tilt3D>
            </motion.div>
          )
        })}
      </div>

      <Card>
        <CardHeader title={L('Dheeriga firfircoon', 'Active add-ons')} subtitle={L('Waxaa lagu darayaa biilka bil kasta', 'Billed with your plan every month')} icon={<Puzzle />} />
        <div className="space-y-2">
          {Object.entries(owned).filter(([, q]) => q).map(([id, q]) => {
            const ad = addonById(id as AddonId)
            return <div key={id} className="flex items-center justify-between rounded-xl bg-surface-3 px-4 py-3 text-sm"><span className="font-semibold">{L(ad.so, ad.en)} <span className="mono text-muted">×{q}</span></span><span className="mono font-bold">{fmtUSD(ad.price * (q ?? 0))}/{L('bil', 'mo')}</span></div>
          })}
          {waBonus > 0 && <div className="flex items-center justify-between rounded-xl bg-surface-3 px-4 py-3 text-sm"><span className="font-semibold">{L('Fariimo WhatsApp dheeri ah (bishan)', 'Extra WhatsApp credits (this month)')}</span><span className="mono font-bold">+{waBonus.toLocaleString()}</span></div>}
          {!Object.values(owned).some(Boolean) && <div className="py-6 text-center text-sm text-muted">{L('Weli dheeri ma lihid', 'No add-ons yet')}</div>}
        </div>
      </Card>

      <Dialog open={!!a && !pay} onOpenChange={(v) => !v && setPick(null)} title={a ? L(a.so, a.en) : ''} icon={<ShoppingBag />} description={a?.per === 'month' ? L(`Bishan waxaad bixinaysaa ${daysLeft()} maalmood oo kaliya (qaybin).`, `This month you only pay for the remaining ${daysLeft()} days (prorated).`) : L('Hal mar la bixiyo · isla markiiba la shubo', 'One-time · credited instantly')}
        footer={<><Button onClick={() => setPick(null)}>{L('Jooji', 'Cancel')}</Button><Button variant="primary" onClick={() => setPay(true)}>{L('Bixi', 'Pay')} {fmtUSD(total, 2)}</Button></>}>
        {a && (
          <div className="flex items-center justify-between rounded-2xl border border-line bg-surface-3 p-4">
            <div><div className="text-xs text-muted">{L('Tirada', 'Quantity')}</div><div className="mono text-3xl font-extrabold">{qty}</div></div>
            <div className="flex gap-2"><Button size="icon" onClick={() => setQty(Math.max(1, qty - 1))}><Minus /></Button><Button size="icon" onClick={() => setQty(Math.min(10, qty + 1))}><Plus /></Button></div>
            <div className="text-right"><div className="text-xs text-muted">{L('Hadda', 'Today')}</div><div className="mono text-xl font-bold">{fmtUSD(total, 2)}</div>{a.per === 'month' && <div className="mono text-[11px] text-muted">{L('kadib', 'then')} {fmtUSD(a.price * qty)}/{L('bil', 'mo')}</div>}</div>
          </div>
        )}
      </Dialog>
      {a && <PayDialog open={pay} onOpenChange={(v) => { setPay(v); if (!v) setPick(null) }} title={L(a.so, a.en)} total={total}
        lines={[{ en: `${a.en}${a.per === 'month' ? ` (prorated ${daysLeft()}d)` : ''}`, so: `${a.so}${a.per === 'month' ? ` (qayb ${daysLeft()} maalmood)` : ''}`, qty, unit, amount: total }]}
        onPaid={(m) => buy(a.id, qty, m)} />}
    </div>
  )
}
