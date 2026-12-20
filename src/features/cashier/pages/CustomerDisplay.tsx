import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { QRCodeSVG } from 'qrcode.react'
import { MonitorSmartphone, ExternalLink, Sparkles } from 'lucide-react'
import { PageHeader, Card, CardHeader } from '@cashier/components/three'
import { Button, Badge } from '@cashier/components/ui/primitives'
import { ProductArt } from '@cashier/components/pos/VariantPicker'
import { usePos, totals } from '@cashier/store/pos'
import { SOS_RATE, TODAY } from '@cashier/data/cashier'
import { useL, useT } from '@cashier/i18n'
import { fmtUSD } from '@cashier/lib/utils'
import logo from '@cashier/assets/sombill-logo.jpeg'

const PROMOS = [
  { e: '👟', so: 'Sneakers cusub — Nike & Adidas', en: 'New sneakers — Nike & Adidas', sub: '2026 collection' },
  { e: '🧕', so: 'Cabaayado Premium · 10% dhimis', en: 'Premium Abayas · 10% off', sub: 'This week only' },
  { e: '🎁', so: 'Ku biir WhatsApp-ka, hel rasiid dijitaal', en: 'Join WhatsApp for digital receipts', sub: 'Scan the QR' },
]

function Screen() {
  const L = useL()
  const { cart, disc, customers, customerId, sales } = usePos()
  const t = totals(cart, disc)
  const cust = customers.find((c) => c.id === customerId)
  const [i, setI] = useState(0)
  useEffect(() => { const id = setInterval(() => setI((x) => (x + 1) % PROMOS.length), 4000); return () => clearInterval(id) }, [])
  useEffect(() => {
    const onStore = (e: StorageEvent) => { if (e.key?.startsWith('sombill-cashier-pos')) usePos.persist.rehydrate() }
    window.addEventListener('storage', onStore)
    return () => window.removeEventListener('storage', onStore)
  }, [])
  const last = sales[0]
  const justPaid = !cart.length && last && last.date === TODAY && Date.now() - new Date(`${TODAY}T${last.time}`).getTime() < 60_000
  const p = PROMOS[i]!
  return (
    <div className="relative grid h-full grid-cols-[1.2fr_1fr] overflow-hidden rounded-[inherit]" style={{ background: 'radial-gradient(80% 100% at 100% 0%, rgba(233,67,18,.35), transparent 60%), #0b0605' }}>
      <div className="flex flex-col p-8 text-white">
        <div className="flex items-center gap-3"><img src={logo} className="size-12 rounded-2xl" /><div><div className="font-display text-2xl font-extrabold">Hodan <span className="text-accent">Fashion</span></div><div className="text-[10px] font-bold uppercase tracking-[.25em] text-white/50">Powered by SomBill</div></div></div>
        <div className="mt-6 min-h-0 flex-1 space-y-2 overflow-hidden">
          <AnimatePresence initial={false}>
            {cart.map((l) => (
              <motion.div layout key={l.key} initial={{ opacity: 0, x: -60, rotateY: 40 }} animate={{ opacity: 1, x: 0, rotateY: 0 }} exit={{ opacity: 0, x: 60 }} className="flex items-center gap-4 rounded-2xl bg-white/5 p-3 backdrop-blur">
                <ProductArt p={{ emoji: l.emoji, hue: l.hue ?? 10 }} size={52} />
                <div className="flex-1"><div className="text-lg font-semibold">{l.name}</div><div className="mono text-sm text-white/60">{l.color} · {l.size} · {l.qty} × {fmtUSD(l.price, 2)}</div></div>
                <div className="mono text-xl font-bold">{fmtUSD(l.qty * (l.price - l.discount), 2)}</div>
              </motion.div>
            ))}
          </AnimatePresence>
          {!cart.length && (
            <AnimatePresence mode="wait">
              {justPaid ? (
                <motion.div key="ty" initial={{ scale: 0.7, opacity: 0, rotateX: -40 }} animate={{ scale: 1, opacity: 1, rotateX: 0 }} className="grid h-full place-items-center text-center">
                  <div><div className="text-7xl">🙏</div><div className="mt-4 font-display text-5xl font-extrabold">{L('Mahadsanid!', 'Thank you!')}</div><div className="mono mt-2 text-xl text-white/70">{last!.id} · {fmtUSD(last!.total, 2)}</div>{last!.change > 0 && <div className="mt-4 inline-block rounded-2xl bg-success/20 px-5 py-2 text-2xl font-bold text-success">{L('Baaqigaaga', 'Your change')}: {fmtUSD(last!.change, 2)}</div>}</div>
                </motion.div>
              ) : (
                <motion.div key={i} initial={{ opacity: 0, rotateY: -50, x: 40 }} animate={{ opacity: 1, rotateY: 0, x: 0 }} exit={{ opacity: 0, rotateY: 50, x: -40 }} transition={{ type: 'spring', stiffness: 80 }} style={{ transformPerspective: 900 }} className="grid h-full place-items-center text-center">
                  <div><div className="text-8xl" style={{ filter: 'drop-shadow(0 20px 20px rgba(0,0,0,.6))' }}>{p.e}</div><div className="mt-5 font-display text-4xl font-extrabold">{L(p.so, p.en)}</div><div className="mt-2 text-sm font-bold uppercase tracking-[.25em] text-accent">{p.sub}</div></div>
                </motion.div>
              )}
            </AnimatePresence>
          )}
        </div>
      </div>
      <div className="relative flex flex-col justify-between border-l border-white/10 bg-black/30 p-8 text-white">
        <div>
          <div className="text-sm font-bold uppercase tracking-[.25em] text-white/50">{cust ? `${L('Ku soo dhawoow', 'Welcome')}, ${cust.name.split(' ')[0]}` : L('Ku soo dhawoow', 'Welcome')}</div>
          {t.discount > 0 && <div className="mt-6 flex justify-between text-lg"><span className="text-white/60">{L('Dhimis', 'You save')}</span><span className="mono font-bold text-success">−{fmtUSD(t.discount, 2)}</span></div>}
          <div className="mt-3 flex justify-between text-lg"><span className="text-white/60">{L('Xabbo', 'Items')}</span><span className="mono font-bold">{t.items}</span></div>
        </div>
        <div>
          <div className="text-sm font-bold uppercase tracking-[.25em] text-white/50">{L('Wadarta', 'Total')}</div>
          <motion.div key={t.total} initial={{ scale: 1.08, color: '#FC8321' }} animate={{ scale: 1, color: '#ffffff' }} className="mono text-7xl font-extrabold tracking-tight">{fmtUSD(t.total, 2)}</motion.div>
          <div className="mono mt-1 text-xl text-white/60">≈ {Math.round(t.total * SOS_RATE).toLocaleString()} SOS</div>
          <div className="mt-6 flex items-center gap-4 rounded-2xl bg-white p-3 text-black"><QRCodeSVG value="https://wa.me/252615550142" size={74} /><div className="text-sm font-semibold leading-snug">{L('Scan si aad rasiidka WhatsApp ugu hesho & dalabyo gaar ah', 'Scan for WhatsApp receipts & exclusive offers')}</div></div>
          <div className="mt-4 flex gap-2 text-xs font-bold">{['EVC Plus', 'Zaad', 'eDahab', 'Sahal', 'Cash'].map((m) => <span key={m} className="rounded-lg bg-white/10 px-2 py-1">{m}</span>)}</div>
        </div>
      </div>
    </div>
  )
}

export default function CustomerDisplayPage({ full }: { full?: boolean }) {
  const L = useL()
  const t = useT()
  if (full) return <div className="h-screen w-screen bg-black p-0"><Screen /></div>
  return (
    <div className="space-y-5">
      <PageHeader crumbs={['Cashier', t('g.ops'), t('nav.display')]} title={t('nav.display')} subtitle={L('Shaashadda labaad ee macmiilka u jeedda — gaadhiga, wadarta iyo xayeysiis, si toos ah ula socota POS-ka.', 'The second, customer-facing screen — cart, total and promos, synced live with your POS.')} icon={<MonitorSmartphone />}
        actions={<Button variant="primary" onClick={() => window.open('/cashier/customer-display/full', 'sb-cd', 'width=1200,height=720')}><ExternalLink />{L('Ka fur daaqad cusub', 'Open on 2nd screen')}</Button>} />
      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <div style={{ perspective: 1600 }} className="pb-10">
          <motion.div initial={{ rotateX: 20, rotateY: -12, y: 40 }} animate={{ rotateX: 6, rotateY: -8, y: 0 }} transition={{ type: 'spring', stiffness: 60 }} style={{ transformStyle: 'preserve-3d' }} className="mx-auto max-w-5xl">
            <div className="rounded-[34px] bg-[#1b0f0d] p-4" style={{ boxShadow: "0 2px 0 #2a1512,0 4px 0 #241210,0 6px 0 #1e0f0d,0 8px 0 #180c0a,0 50px 90px -20px rgba(0,0,0,.9),0 0 0 1px rgba(255,140,100,.15)" }}>
              <div className="aspect-[16/9] overflow-hidden rounded-[22px]"><Screen /></div>
            </div>
            <div className="mx-auto h-16 w-40 bg-gradient-to-b from-[#2a1512] to-[#120807]" style={{ clipPath: 'polygon(20% 0, 80% 0, 100% 100%, 0 100%)' }} />
            <div className="mx-auto h-3 w-72 rounded-full bg-[#2a1512] shadow-[0_20px_30px_rgba(0,0,0,.7)]" />
          </motion.div>
        </div>
        <div className="space-y-5">
          <Card beam>
            <CardHeader title={L('Xaaladda', 'Status')} icon={<Sparkles />} />
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-muted">{L('Isku-xidhka', 'Sync')}</span><Badge tone="success" dot>Live</Badge></div>
              <div className="flex justify-between"><span className="text-muted">{L('Qalabka', 'Device')}</span><span>HDMI-2 · 21.5"</span></div>
              <div className="flex justify-between"><span className="text-muted">{L('Luqadda', 'Language')}</span><span>SO / EN</span></div>
            </div>
          </Card>
          <Card>
            <CardHeader title={L('Xayeysiisyada', 'Promo slides')} icon={<MonitorSmartphone />} />
            <div className="space-y-2">{PROMOS.map((p) => <div key={p.en} className="flex items-center gap-3 rounded-xl bg-surface-3 p-2.5"><span className="text-2xl">{p.e}</span><div className="text-sm">{L(p.so, p.en)}<div className="text-[10px] text-muted">{p.sub}</div></div></div>)}</div>
            <div className="mt-3 text-xs text-muted">{L('Xayeysiisyada waxaa maamula Manager-ka.', 'Promos are managed by your manager.')}</div>
          </Card>
        </div>
      </div>
    </div>
  )
}
