import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { toast } from 'sonner'
import {
  Camera, CirclePause, History, Minus, Percent, Plus, Printer, ScanBarcode, ShoppingBag, Trash2, UserRound, X, MessageCircle, CheckCircle2, Tag, ShieldAlert, Vault, ChevronRight, Sparkles, MonitorSmartphone,
} from 'lucide-react'
import { Avatar, Badge, Button, Input, Kbd, Popover, PopoverContent, PopoverTrigger } from '@cashier/components/ui/primitives'
import { Dialog, SideSheet } from '@cashier/components/ui/overlays'
import { AnimatedNumber } from '@cashier/components/three'
import { ProductArt, VariantPicker } from '@cashier/components/pos/VariantPicker'
import { CustomerPicker } from '@cashier/components/pos/CustomerPicker'
import { ScanDialog } from '@cashier/components/pos/ScanDialog'
import { CheckoutDialog } from '@cashier/components/pos/CheckoutDialog'
import { Receipt, useReceiptPrinter, WhatsAppDialog } from '@cashier/components/pos/Receipt'
import { PinPad } from '@cashier/components/pos/PinPad'
import { categories, products, type Product } from '@cashier/data/mock'
import { ME, MANAGER_PIN, SOS_RATE, type MySale } from '@cashier/data/cashier'
import { totals, usePos, type Disc } from '@cashier/store/pos'
import { useUI } from '@cashier/store/ui'
import { useL } from '@cashier/i18n'
import { cn, fmtUSD } from '@cashier/lib/utils'

if (typeof window !== 'undefined') (window as unknown as { __sbProducts: Product[] }).__sbProducts = products
const stockAt = (p: Product, b: string) => p.variants.reduce((a, v) => a + (v.stock[b] ?? 0), 0)
const findByCode = (code: string) => {
  const c = code.trim().toUpperCase()
  for (const p of products) {
    const v = p.variants.find((x) => x.barcode === c || x.sku.toUpperCase() === c)
    if (v) return { p, v }
  }
  return null
}

export default function PosPage() {
  const L = useL()
  const nav = useNavigate()
  const [params] = useSearchParams()
  const branch = useUI((s) => (s.branch === 'all' ? 'hq' : s.branch))
  const pos = usePos()
  const { cart, disc, customerId, held, customers, shift } = pos
  const t = totals(cart, disc)
  const customer = customers.find((c) => c.id === customerId) ?? null

  const [q, setQ] = useState(params.get('q') ?? '')
  const [cat, setCat] = useState('all')
  const [picker, setPicker] = useState<Product | null>(null)
  const [custOpen, setCustOpen] = useState(false)
  const [scanOpen, setScanOpen] = useState(false)
  const [payOpen, setPayOpen] = useState(false)
  const [heldOpen, setHeldOpen] = useState(false)
  const [discOpen, setDiscOpen] = useState(false)
  const [holdOpen, setHoldOpen] = useState(false)
  const [holdLabel, setHoldLabel] = useState('')
  const [override, setOverride] = useState<null | (() => void)>(null)
  const [done, setDone] = useState<MySale | null>(null)
  const [wa, setWa] = useState(false)
  const [flash, setFlash] = useState<string | null>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const { print, node: printNode } = useReceiptPrinter()

  const list = useMemo(() => products.filter((p) => p.status === 'active' && (cat === 'all' || p.category === cat || categories.find((c) => c.id === p.category)?.parent === cat) && `${p.name} ${p.brand} ${p.sku}`.toLowerCase().includes(q.toLowerCase())), [q, cat])

  const addVariant = useCallback((p: Product, sku: string, qty = 1) => {
    const v = p.variants.find((x) => x.sku === sku)!
    usePos.getState().add({ productId: p.id, name: p.name, sku: v.sku, size: v.size, color: v.color, emoji: p.emoji, price: p.price, hue: p.hue }, qty)
    setFlash(v.sku)
    setTimeout(() => setFlash(null), 700)
  }, [])

  const onCode = useCallback((code: string) => {
    const hit = findByCode(code)
    if (!hit) { toast.error(L('Barcode lama aqoonsan', 'Unknown barcode'), { description: code }); return false }
    if ((hit.v.stock[branch] ?? 0) <= 0) toast.warning(L('Stock-ga laantan waa eber', 'Zero stock at this branch'), { description: `${hit.p.name} · ${hit.v.color}/${hit.v.size}` })
    addVariant(hit.p, hit.v.sku)
    toast.success(`${hit.p.emoji} ${hit.p.name}`, { description: `${hit.v.color} / ${hit.v.size} · ${fmtUSD(hit.p.price, 2)}`, duration: 1400 })
    return true
  }, [addVariant, branch, L])

  // USB/HID barcode scanner: fast keystrokes ending in Enter while no input focused
  useEffect(() => {
    let buf = ''; let last = 0
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName
      const anyDialog = document.querySelector('[role="dialog"]')
      if (e.key === 'F2') { e.preventDefault(); searchRef.current?.focus(); searchRef.current?.select(); return }
      if (anyDialog) return
      if (e.key === 'F4') { e.preventDefault(); if (usePos.getState().cart.length) setHoldOpen(true); return }
      if (e.key === 'F6') { e.preventDefault(); setCustOpen(true); return }
      if (e.key === 'F7') { e.preventDefault(); setHeldOpen(true); return }
      if (e.key === 'F8') { e.preventDefault(); if (usePos.getState().cart.length) setPayOpen(true); return }
      if (e.key === 'F9') { e.preventDefault(); setDiscOpen(true); return }
      if (e.key === 'Delete' && e.ctrlKey) { e.preventDefault(); usePos.getState().clear(); return }
      if (tag === 'INPUT' || tag === 'TEXTAREA') return
      const now = Date.now()
      if (now - last > 60) buf = ''
      last = now
      if (e.key === 'Enter' && buf.length >= 6) { onCode(buf); buf = ''; return }
      if (e.key.length === 1) buf += e.key
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onCode])

  const tryDisc = (d: Disc) => {
    const after = t.subtotal - t.lineDisc
    const pct = d.type === 'pct' ? d.value : after ? (d.value / after) * 100 : 0
    if (pct > ME.discountLimit) setOverride(() => () => { pos.setDisc(d); toast.success(L('Maamulaha ayaa ansixiyay qiimo-dhimista', 'Manager approved the discount'), { description: `${pct.toFixed(1)}% · PIN override` }) })
    else pos.setDisc(d)
    setDiscOpen(false)
  }

  const complete = (tenders: MySale['tenders'], change: number) => {
    const sale = pos.checkout(tenders, change)
    setPayOpen(false)
    setDone(sale)
  }

  if (!shift) {
    return (
      <div className="grid min-h-[70vh] place-items-center">
        <motion.div initial={{ rotateX: 30, opacity: 0 }} animate={{ rotateX: 0, opacity: 1 }} style={{ transformPerspective: 1000 }} className="slab beam max-w-md p-10 text-center">
          <div className="cube c-danger mx-auto size-16 [&_svg]:size-8"><Vault /></div>
          <h2 className="mt-5 font-display text-2xl font-bold">{L('Shift ma furna', 'No open shift')}</h2>
          <p className="mt-2 text-sm text-muted">{L('Si aad iib u bilowdo, marka hore fur shift-ka oo tiri lacagta bilowga (opening cash).', 'To start selling, open your shift and count the opening cash first.')}</p>
          <Button variant="primary" size="lg" className="mt-6" onClick={() => nav('/cashier/shifts?open=1')}><Vault />{L('Fur shift', 'Open shift')}</Button>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="grid gap-5 2xl:grid-cols-[1fr_440px] xl:grid-cols-[1fr_400px]">
      {printNode}
      {/* ───────── catalog ───────── */}
      <div className="min-w-0 space-y-4">
        <div className="slab beam relative overflow-hidden !rounded-[26px] p-4">
          <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(50% 120% at 100% 0%, rgba(233,67,18,.25), transparent 60%)' }} />
          <div className="relative flex flex-wrap items-center gap-3">
            <div className="relative min-w-[260px] flex-1">
              <ScanBarcode className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-accent" />
              <input ref={searchRef} autoFocus value={q} onChange={(e) => setQ(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && q.trim()) { if (findByCode(q)) { onCode(q); setQ('') } else if (list.length === 1) setPicker(list[0]!) } }}
                placeholder={L('Scan barcode ama qor magaca / SKU…', 'Scan barcode or type name / SKU…')}
                className="h-14 w-full rounded-2xl border border-line bg-surface-3 pl-12 pr-24 text-base font-medium outline-none placeholder:text-muted focus:border-accent/60 focus:ring-4 focus:ring-accent/10 shadow-[inset_0_3px_8px_rgba(0,0,0,.22)]" />
              <span className="absolute right-3 top-1/2 flex -translate-y-1/2 items-center gap-1">{q && <button onClick={() => setQ('')} className="rounded-md p-1 text-muted hover:text-fg cursor-pointer"><X className="size-4" /></button>}<Kbd>F2</Kbd></span>
            </div>
            <Button size="lg" onClick={() => setScanOpen(true)} className="!h-14"><Camera />{L('Kamarad', 'Camera')}</Button>
            <Button size="lg" onClick={() => setHeldOpen(true)} className="relative !h-14"><History />{L('La hayo', 'Held')}<Kbd>F7</Kbd>{held.length > 0 && <span className="mono absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-brand-gradient text-[10px] font-bold text-white ring-2 ring-bg">{held.length}</span>}</Button>
          </div>
          <div className="relative mt-3 flex gap-2 overflow-x-auto pb-1">
            {[{ id: 'all', name: L('Dhammaan', 'All'), icon: '✨' }, ...categories.filter((c) => !c.parent).map((c) => ({ id: c.id, name: L(c.so, c.name), icon: c.icon }))].map((c) => (
              <button key={c.id} onClick={() => setCat(c.id)} className={cn('relative flex h-10 shrink-0 items-center gap-2 rounded-xl px-3.5 text-sm font-semibold cursor-pointer transition', cat === c.id ? 'text-white' : 'border border-line bg-surface-3 text-fg-2 hover:text-fg')}>
                {cat === c.id && <motion.span layoutId="pos-cat" className="absolute inset-0 rounded-xl bg-brand-gradient shadow-[inset_0_1px_0_rgba(255,255,255,.3),0_2px_0_#8f0005,0_3px_0_#7f0005,0_10px_18px_-8px_rgba(233,67,18,.8)]" />}
                <span className="relative">{c.icon}</span><span className="relative">{c.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5" style={{ perspective: 1400 }}>
          <AnimatePresence>
            {list.map((p, i) => {
              const n = stockAt(p, branch)
              const inCart = cart.filter((c) => c.productId === p.id).reduce((a, c) => a + c.qty, 0)
              return (
                <motion.button layout key={p.id} initial={{ opacity: 0, rotateX: -30, y: 20 }} animate={{ opacity: 1, rotateX: 0, y: 0 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ delay: Math.min(i, 14) * 0.02 }}
                  whileHover={{ y: -6, rotateX: 6 }} whileTap={{ y: 2, scale: 0.98 }}
                  onClick={() => (p.variants.length === 1 ? addVariant(p, p.variants[0]!.sku) : setPicker(p))}
                  disabled={n === 0}
                  className={cn('slab group relative flex flex-col items-stretch !p-3 text-left cursor-pointer disabled:cursor-not-allowed disabled:opacity-40', inCart > 0 && '!border-accent/50')}>
                  <div className="relative">
                    <ProductArt p={p} size={0} emoji={54} className="!h-28 !w-full !rounded-xl" />
                    {inCart > 0 && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="mono absolute -right-1.5 -top-1.5 grid size-7 place-items-center rounded-full bg-brand-gradient text-xs font-bold text-white shadow-[0_0_14px_rgba(252,131,33,.8)] ring-2 ring-bg">{inCart}</motion.span>}
                    <span className={cn('mono absolute bottom-1.5 left-1.5 rounded-md px-1.5 py-0.5 text-[10px] font-bold backdrop-blur', n === 0 ? 'bg-danger/80 text-white' : n < 10 ? 'bg-warning/85 text-black' : 'bg-black/45 text-white')}>{n === 0 ? L('Dhammaaday', 'Out') : `${n} ${p.unit === 'pair' ? L('lammaane', 'prs') : 'pcs'}`}</span>
                  </div>
                  <div className="mt-2.5 truncate text-sm font-semibold">{p.name}</div>
                  <div className="truncate text-[11px] text-muted">{p.brand} · {p.sizes.length > 1 ? `${p.sizes[0]}–${p.sizes[p.sizes.length - 1]}` : p.sizes[0]}</div>
                  <div className="mt-1.5 flex items-end justify-between">
                    <span className="mono text-lg font-extrabold">{fmtUSD(p.price, 2)}</span>
                    <span className="grid size-7 place-items-center rounded-lg bg-surface-3 text-accent transition group-hover:bg-brand-gradient group-hover:text-white"><Plus className="size-4" /></span>
                  </div>
                </motion.button>
              )
            })}
          </AnimatePresence>
          {list.length === 0 && <div className="col-span-full py-16 text-center text-muted">{L('Alaab lama helin', 'No products found')} · “{q}”</div>}
        </div>
      </div>

      {/* ───────── cart ───────── */}
      <div className="xl:sticky xl:top-[100px] xl:h-[calc(100vh-124px)]">
        <motion.div initial={{ rotateY: -14, opacity: 0, x: 30 }} animate={{ rotateY: 0, opacity: 1, x: 0 }} transition={{ type: 'spring', stiffness: 100, damping: 16 }} style={{ transformPerspective: 1400 }} className="slab beam flex h-full flex-col !rounded-[28px] !p-0">
          <div className="flex items-center gap-3 border-b border-line p-4">
            <div className="cube size-11 [&_svg]:size-5"><ShoppingBag /></div>
            <div className="flex-1">
              <div className="font-display text-lg font-bold">{L('Gaadhiga', 'Current sale')}</div>
              <div className="mono text-[11px] text-muted">INV-26{pos.seq} · {ME.terminal}</div>
            </div>
            <Button size="icon-sm" variant="ghost" onClick={() => window.open('/cashier/customer-display/full', 'sb-cd', 'width=1100,height=700')} title="Customer display"><MonitorSmartphone /></Button>
            <Button size="icon-sm" variant="danger" disabled={!cart.length} onClick={() => pos.clear()} title="Ctrl+Del"><Trash2 /></Button>
          </div>
          <button onClick={() => setCustOpen(true)} className="mx-4 mt-3 flex items-center gap-3 rounded-2xl border border-dashed border-line-strong p-2.5 text-left hover:border-accent/50 cursor-pointer">
            {customer ? <Avatar name={customer.name} hue={customer.hue} size={34} /> : <span className="grid size-[34px] place-items-center rounded-xl bg-surface-3 text-muted"><UserRound className="size-4" /></span>}
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold">{customer?.name ?? L('Macmiil socod (Walk-in)', 'Walk-in customer')}</div>
              <div className="mono truncate text-[11px] text-muted">{customer ? `${customer.phone}${customer.balance > 0 ? ` · ${L('deyn', 'owes')} ${fmtUSD(customer.balance)}` : ''}` : L('Riix si aad macmiil u doorato', 'Click to attach a customer')}</div>
            </div>
            <Kbd>F6</Kbd>
          </button>

          <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-4">
            <AnimatePresence initial={false}>
              {cart.map((l) => (
                <motion.div layout key={l.key} initial={{ opacity: 0, x: 40, rotateY: -30 }} animate={{ opacity: 1, x: 0, rotateY: 0, backgroundColor: flash === l.sku ? 'rgba(252,131,33,.18)' : 'rgba(0,0,0,0)' }} exit={{ opacity: 0, x: -40, height: 0 }}
                  className="flex items-center gap-3 rounded-2xl border border-line p-2.5">
                  <ProductArt p={{ emoji: l.emoji, hue: l.hue ?? 10 }} size={44} className="!rounded-xl" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold">{l.name}</div>
                    <div className="mono text-[11px] text-muted">{l.color} · {l.size} · {fmtUSD(l.price, 2)}</div>
                    {l.discount > 0 && <div className="mono text-[11px] text-success">−{fmtUSD(l.discount, 2)} / {L('xabbo', 'ea')}</div>}
                  </div>
                  <div className="flex items-center rounded-xl border border-line bg-surface-3">
                    <button onClick={() => pos.setQty(l.key, l.qty - 1)} className="grid size-7 place-items-center text-muted hover:text-fg cursor-pointer"><Minus className="size-3.5" /></button>
                    <span className="mono w-6 text-center text-sm font-bold">{l.qty}</span>
                    <button onClick={() => pos.setQty(l.key, l.qty + 1)} className="grid size-7 place-items-center text-muted hover:text-fg cursor-pointer"><Plus className="size-3.5" /></button>
                  </div>
                  <div className="w-16 text-right">
                    <div className="mono text-sm font-bold">{fmtUSD(l.qty * (l.price - l.discount), 2)}</div>
                    <Popover>
                      <PopoverTrigger asChild><button className="text-[10px] font-semibold text-accent hover:underline cursor-pointer"><Tag className="mr-0.5 inline size-3" />{L('dhimis', 'disc.')}</button></PopoverTrigger>
                      <PopoverContent className="w-56 !p-3">
                        <div className="mb-2 text-xs font-bold text-muted">{L('Dhimis xabbadii', 'Discount per item')} ($)</div>
                        <div className="grid grid-cols-4 gap-1.5">{[0, 1, 2, 5].map((d) => <Button key={d} size="sm" onClick={() => { const pct = (d / l.price) * 100; if (pct > ME.discountLimit) setOverride(() => () => pos.setLineDiscount(l.key, d)); else pos.setLineDiscount(l.key, d) }}>${d}</Button>)}</div>
                        <div className="mt-2 text-[10px] text-muted">{L(`>${ME.discountLimit}% wuxuu u baahan yahay PIN maamule`, `>${ME.discountLimit}% needs manager PIN`)}</div>
                      </PopoverContent>
                    </Popover>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            {!cart.length && (
              <div className="grid h-full min-h-48 place-items-center text-center">
                <div>
                  <motion.div animate={{ y: [0, -8, 0], rotateZ: [0, -4, 0] }} transition={{ duration: 3, repeat: Infinity }} className="mx-auto grid size-20 place-items-center rounded-3xl border border-dashed border-line-strong text-4xl">🛍️</motion.div>
                  <div className="mt-3 font-semibold">{L('Gaadhigu waa madhan yahay', 'Cart is empty')}</div>
                  <div className="text-xs text-muted">{L('Scan barcode ama dooro alaab', 'Scan a barcode or tap a product')}</div>
                  <Button size="sm" variant="ghost" className="mt-3" onClick={() => onCode(products[0]!.variants.find((v) => (v.stock[branch] ?? 0) > 0)!.barcode)}><Sparkles />{L('Tijaabi scan', 'Try a demo scan')}</Button>
                </div>
              </div>
            )}
          </div>

          <div className="border-t border-line p-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between"><span className="text-muted">{L('Wadar-hoosaad', 'Subtotal')} · {t.items} {L('xabbo', 'items')}</span><span className="mono">{fmtUSD(t.subtotal, 2)}</span></div>
              <div className="flex justify-between"><button onClick={() => setDiscOpen(true)} className="flex items-center gap-1.5 text-muted hover:text-accent cursor-pointer"><Percent className="size-3.5" />{L('Qiimo-dhimis', 'Discount')} <Kbd>F9</Kbd></button><span className={cn('mono', t.discount > 0 && 'text-success')}>−{fmtUSD(t.discount, 2)}{t.pct > 0 && <span className="ml-1 text-[10px]">({t.pct.toFixed(1)}%)</span>}</span></div>
            </div>
            <div className="my-3 h-px bg-gradient-to-r from-transparent via-line-strong to-transparent" />
            <div className="flex items-end justify-between">
              <div><div className="text-[11px] font-bold uppercase tracking-[.2em] text-muted">{L('Wadarta', 'Total')}</div><div className="mono text-xs text-muted">≈ {Math.round(t.total * SOS_RATE).toLocaleString()} SOS</div></div>
              <div className="mono text-[40px] font-extrabold leading-none tracking-tight"><AnimatedNumber value={t.total} format={(n) => fmtUSD(n, 2)} duration={0.4} /></div>
            </div>
            <div className="mt-4 grid grid-cols-[1fr_2fr] gap-2">
              <Button size="lg" disabled={!cart.length} onClick={() => setHoldOpen(true)} className="!h-16 flex-col !gap-0.5"><CirclePause /><span className="text-xs">{L('Hay', 'Hold')} · F4</span></Button>
              <motion.button whileTap={{ y: 4 }} disabled={!cart.length} onClick={() => setPayOpen(true)} className="btn-3d flex h-16 items-center justify-center gap-3 rounded-2xl text-lg font-extrabold cursor-pointer disabled:opacity-40">
                {L('Bixi', 'Pay')} <span className="mono">{fmtUSD(t.total, 2)}</span><Kbd className="!border-white/30 !bg-white/15 !text-white">F8</Kbd>
              </motion.button>
            </div>
          </div>
        </motion.div>
      </div>

      {/* ───────── dialogs ───────── */}
      <VariantPicker product={picker} branch={branch} open={!!picker} onOpenChange={(v) => !v && setPicker(null)} onAdd={(sku, qty) => picker && addVariant(picker, sku, qty)} />
      <CustomerPicker open={custOpen} onOpenChange={setCustOpen} />
      <ScanDialog open={scanOpen} onOpenChange={setScanOpen} onCode={onCode} />
      <CheckoutDialog open={payOpen} onOpenChange={setPayOpen} total={t.total} customer={customer} onComplete={complete} />

      <Dialog open={discOpen} onOpenChange={setDiscOpen} icon={<Percent className="size-5" />} title={L('Qiimo-dhimis gaadhiga', 'Cart discount')} description={L(`Ilaa ${ME.discountLimit}% adiga ayaa bixin kara. Wixii ka badan PIN maamule.`, `Up to ${ME.discountLimit}% on your own. Above that needs a manager PIN.`)}>
        <div className="grid grid-cols-4 gap-2">{[0, 5, 10, 15].map((p) => <Button key={p} size="lg" variant={disc.type === 'pct' && disc.value === p ? 'primary' : 'secondary'} onClick={() => tryDisc({ type: 'pct', value: p })}>{p}%{p > ME.discountLimit && <ShieldAlert className="text-warning" />}</Button>)}</div>
        <div className="mt-3 grid grid-cols-4 gap-2">{[1, 2, 5, 10].map((a) => <Button key={a} onClick={() => tryDisc({ type: 'amt', value: a })}>−${a}</Button>)}</div>
      </Dialog>

      <Dialog open={holdOpen} onOpenChange={setHoldOpen} icon={<CirclePause className="size-5" />} title={L('Hay gaadhiga', 'Hold this cart')} description={L('Sii magac si aad dib ugu soo celiso (F7).', 'Give it a label so you can resume it later (F7).')}
        footer={<Button variant="primary" onClick={() => { pos.hold(holdLabel || customer?.name || `${t.items} ${L('xabbo', 'items')} · ${fmtUSD(t.total)}`); setHoldOpen(false); setHoldLabel(''); toast.success(L('Gaadhiga waa la hayaa', 'Cart on hold')) }}><CirclePause />{L('Hay', 'Hold')}</Button>}>
        <Input autoFocus value={holdLabel} onChange={(e) => setHoldLabel(e.target.value)} placeholder={L('tusaale: Nin shaati buluug ah', 'e.g. Man in blue shirt')} onKeyDown={(e) => e.key === 'Enter' && (pos.hold(holdLabel || 'Held cart'), setHoldOpen(false), setHoldLabel(''))} />
      </Dialog>

      <SideSheet open={heldOpen} onOpenChange={setHeldOpen} title={L('Gaadhiyada la hayo', 'Held carts')} subtitle={L('Dib u soo celi iib la joojiyay — gaadhiga hadda jira si toos ah ayaa loo hayn doonaa.', 'Resume a parked sale — the current cart is auto-parked.')}>
        <div className="space-y-3" style={{ perspective: 1000 }}>
          {held.map((h, i) => {
            const ht = totals(h.lines, { type: 'pct', value: 0 })
            return (
              <motion.div key={h.id} initial={{ opacity: 0, rotateX: -40 }} animate={{ opacity: 1, rotateX: 0 }} transition={{ delay: i * 0.05 }} className="slab !p-4">
                <div className="flex items-center gap-3">
                  <div className="cube c-warning size-10 [&_svg]:size-5"><CirclePause /></div>
                  <div className="min-w-0 flex-1"><div className="truncate font-semibold">{h.label}</div><div className="mono text-[11px] text-muted">{h.id} · {h.time} · {ht.items} {L('xabbo', 'items')}</div></div>
                  <div className="mono text-lg font-bold">{fmtUSD(ht.total, 2)}</div>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">{h.lines.map((l, j) => <span key={j} className="rounded-lg bg-surface-3 px-2 py-1 text-[11px]">{l.emoji} {l.name} · {l.size}</span>)}</div>
                <div className="mt-3 flex gap-2"><Button variant="primary" size="sm" className="flex-1" onClick={() => { pos.resume(h.id); setHeldOpen(false); toast.success(L('Gaadhiga waa la soo celiyay', 'Cart resumed')) }}><ChevronRight />{L('Sii wad', 'Resume')}</Button><Button size="sm" variant="danger" onClick={() => pos.dropHeld(h.id)}><Trash2 /></Button></div>
              </motion.div>
            )
          })}
          {!held.length && <div className="py-12 text-center text-muted">{L('Gaadhi la hayo ma jiro', 'No held carts')}</div>}
        </div>
      </SideSheet>

      <Dialog open={!!override} onOpenChange={(v) => !v && setOverride(null)} icon={<ShieldAlert className="size-5" />} title={L('Ansixinta maamulaha', 'Manager approval')} description={L('Qiimo-dhimistani waxay dhaaftay xadkaaga. Maamulaha ha geliyo PIN-kiisa (demo: 1234).', 'This discount exceeds your limit. Ask a manager to enter their PIN (demo: 1234).')} className="max-w-sm">
        <PinPad size="sm" onComplete={(p) => { if (p === MANAGER_PIN) { override?.(); setOverride(null); return true } return false }} />
      </Dialog>

      {/* success */}
      <Dialog open={!!done} onOpenChange={(v) => !v && setDone(null)} title={<span className="flex items-center gap-2 text-success"><CheckCircle2 className="size-6" />{L('Iibka waa dhammaaday!', 'Sale complete!')}</span>} description={done ? `${done.id} · ${fmtUSD(done.total, 2)}${done.change ? ` · ${L('baaqi', 'change')} ${fmtUSD(done.change, 2)}` : ''}` : ''} className="max-w-xl"
        footer={done && <>
          <Button onClick={() => setWa(true)}><MessageCircle />WhatsApp</Button>
          <Button onClick={() => print(done)}><Printer />{L('Daabac', 'Print')}</Button>
          <Button variant="primary" onClick={() => { setDone(null); searchRef.current?.focus() }}><Plus />{L('Iib cusub', 'New sale')} <Kbd className="!border-white/30 !bg-white/15 !text-white">Esc</Kbd></Button>
        </>}>
        {done && (
          <div className="relative grid gap-4 sm:grid-cols-[1fr_200px]">
            <div className="relative h-[340px] overflow-hidden" style={{ perspective: 900 }}>
              <div className="absolute inset-x-6 top-0 z-10 h-4 rounded-full bg-[#2a1512] shadow-[0_4px_10px_rgba(0,0,0,.6)]" />
              <motion.div initial={{ y: -420, rotateX: 20 }} animate={{ y: 6, rotateX: 0 }} transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }} className="origin-top scale-[.86]"><Receipt sale={done} /></motion.div>
            </div>
            <div className="space-y-3">
              {done.change > 0 && <div className="rounded-2xl border border-success/40 bg-success/10 p-4 text-center"><div className="text-xs font-bold uppercase text-muted">{L('Celi baaqiga', 'Give change')}</div><div className="mono text-3xl font-extrabold text-success">{fmtUSD(done.change, 2)}</div></div>}
              {done.tenders.map((tt, i) => <div key={i} className="flex justify-between rounded-xl bg-surface-3 px-3 py-2 text-sm"><span>{tt.method.toUpperCase()}</span><span className="mono font-bold">{fmtUSD(tt.amount, 2)}</span></div>)}
              <Badge tone={done.status === 'partial' ? 'warning' : 'success'} dot>{done.status === 'partial' ? L('Qayb deyn ah', 'Partly on credit') : L('Si buuxda loo bixiyay', 'Fully paid')}</Badge>
            </div>
          </div>
        )}
      </Dialog>
      <WhatsAppDialog sale={done} open={wa} onOpenChange={setWa} />
    </div>
  )
}
