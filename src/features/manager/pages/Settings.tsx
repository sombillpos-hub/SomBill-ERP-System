import { useState } from 'react'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { Settings, Building2, Coins, Receipt, Bell, Plug, RefreshCw, ArrowRightLeft, Hash, Printer, ShieldCheck } from 'lucide-react'
import { Card, CardHeader, PageHeader, Tilt3D } from '@manager/components/three'
import { Barcode } from '@manager/components/three/extra'
import { Badge, Button, Field, Input, Select, Switch, Tabs, TabsContent, TabsList, TabsTrigger, Textarea } from '@manager/components/ui/primitives'
import { useL, useT } from '@manager/i18n'
import { BUSINESS } from '@manager/data/mock'
import { cn } from '@manager/lib/utils'
import logo from '@manager/assets/sombill-logo.jpeg'
import { useSession } from '@/stores/session'
import { sombillApi } from '@/lib/sombill-api'
import { ImageUploadField } from '@/components/shared/ImageUploadField'

export default function SettingsPage() {
  const L = useL()
  const t = useT()
  const { session, setSession } = useSession()
  const org = session?.organization
  const [bizName, setBizName] = useState(org?.name || 'SomBill ERP')
  const [tin, setTin] = useState(org?.tin || '')
  const [logoUrl, setLogoUrl] = useState<string | null>(org?.logoUrl ?? null)
  const [rate, setRate] = useState(Number(org?.fxRate) || BUSINESS.rate)
  const [slsh, setSlsh] = useState(8600)
  const [usd, setUsd] = useState(100)
  const [saving, setSaving] = useState(false)
  const [rc, setRc] = useState({ header: (org?.name || 'SomBill ERP').toUpperCase(), footer: org?.receiptFooter || 'Mahadsanid! Alaabta lama celin karo 7 maalmood kadib.', showSos: true, showBarcode: true, showLogo: true, width: '80' })

  const save = async () => {
    setSaving(true)
    try {
      await sombillApi.patch('/organization', {
        name: bizName.trim() || 'SomBill ERP',
        tin: tin.trim() || null,
        logoUrl,
        receiptFooter: rc.footer.trim() || null,
        fxRate: rate,
      })
      if (session?.organization) {
        setSession({
          ...session,
          organization: {
            ...session.organization,
            name: bizName.trim() || 'SomBill ERP',
            tin: tin.trim() || null,
            logoUrl,
            receiptFooter: rc.footer.trim() || null,
            fxRate: rate,
          },
        })
      }
      toast.success(L('Dejinta & Branding-ka waa la kaydiyay', 'White-label branding & settings saved to Supabase'))
    } catch {
      toast.error(L('Kaydinta dejinta way fashilantay', 'Failed to save settings'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader crumbs={['Manager', t('g.admin'), t('nav.settings')]} title={t('nav.settings')} icon={<Settings />}
        subtitle={L('Profile-ka ganacsiga, logo, lacagta & sarifka, qaabka rasiidka iyo ogeysiisyada.', 'Business profile, logo, currency & exchange rates, receipt template and notifications.')}
        actions={<Button variant="primary" disabled={saving} onClick={() => void save()}>{saving ? 'Saving…' : t('c.save')}</Button>} />

      <Tabs defaultValue="profile">
        <TabsList className="mb-5">
          <TabsTrigger value="profile"><Building2 />{L('Ganacsiga', 'Business')}</TabsTrigger>
          <TabsTrigger value="currency"><Coins />{L('Lacagta', 'Currency')}</TabsTrigger>
          <TabsTrigger value="receipt"><Receipt />{L('Rasiidka', 'Receipt')}</TabsTrigger>
          <TabsTrigger value="notif"><Bell />{L('Ogeysiisyada', 'Notifications')}</TabsTrigger>
          <TabsTrigger value="integrations"><Plug />{L('Isku xirka', 'Integrations')}</TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <div className="grid gap-5 xl:grid-cols-[1fr_2fr]">
            <Tilt3D max={10}>
              <div className="slab beam h-full p-6 text-center">
                <div className="relative mx-auto size-36" style={{ transform: 'translateZ(50px)' }}>
                  <img src={logoUrl || logo} alt={bizName} className="size-full rounded-[32px] object-cover" style={{ boxShadow: '0 1px 0 #7a0005,0 2px 0 #6a0004,0 3px 0 #5a0003,0 4px 0 #4a0003,0 24px 40px -10px rgba(188,0,7,.8)' }} />
                </div>
                <div className="mt-5 font-display text-xl font-bold">{bizName}</div>
                <div className="text-sm text-muted">{tin ? `TIN: ${tin}` : 'White-Label ERP Tenant'}</div>
                <div className="mt-3 flex justify-center gap-2"><Badge tone="brand">Business Pro</Badge><Badge tone="success" dot>{L('Firfircoon', 'Active')}</Badge></div>
                <div className="mt-4 text-xs text-muted">{L('Xirmada waxay dhacaysaa', 'Plan renews')} 12 Jan 2027</div>
              </div>
            </Tilt3D>
            <Card>
              <CardHeader icon={<Building2 />} title={L('Profile-ka ganacsiga & White-Label Branding', 'Business profile & White-Label Branding')} />
              <div className="mb-4">
                <ImageUploadField label={L('Logo-da Shirkadda (PDF, Excel & 80mm Receipts)', 'Business Logo (PDF, Excel & 80mm Receipts)')} value={logoUrl} onChange={setLogoUrl} />
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <Field label={L('Magaca ganacsiga', 'Business name')}><Input value={bizName} onChange={(e) => setBizName(e.target.value)} /></Field>
                <Field label={L('Lambarka Canshuurta (TIN)', 'Tax / TIN Number')}><Input className="mono" value={tin} onChange={(e) => setTin(e.target.value)} placeholder="SL-TIN-2026-0041" /></Field>
                <Field label={L('Telefoon', 'Phone')}><Input className="mono" defaultValue={BUSINESS.phone} /></Field>
                <Field label="Email"><Input defaultValue="info@hodanfashion.so" /></Field>
                <Field label={L('Magaalada', 'City')}><Input defaultValue="Mogadishu" /></Field>
                <Field label={L('Lambarka ganacsiga', 'Business license #')}><Input className="mono" defaultValue="BRA-2019-04412" /></Field>
                <Field label={L('Nooca ganacsiga', 'Industry')}><Select defaultValue="fashion"><option value="fashion">Fashion & Footwear</option><option>Electronics</option><option>Grocery / Supermarket</option><option>Pharmacy</option><option>Hardware</option></Select></Field>
                <Field label={L('Waqtiga', 'Timezone')}><Select><option>Africa/Mogadishu (EAT, UTC+3)</option></Select></Field>
                <div className="md:col-span-2"><Field label={L('Cinwaanka', 'Address')}><Textarea defaultValue="Hodan District, KM4 junction, Maka Al-Mukarama Rd, Mogadishu" /></Field></div>
              </div>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="currency">
          <div className="grid gap-5 xl:grid-cols-2">
            <Card>
              <CardHeader icon={<Coins />} title={L('Lacagaha & sarifka', 'Currencies & exchange rates')} action={<Button size="sm" onClick={() => { setRate(25750); toast.success(L('Sarifka waa la cusboonaysiiyay', 'Rates refreshed')) }}><RefreshCw />{L('Cusboonaysii', 'Refresh')}</Button>} />
              <div className="space-y-3">
                {[{ c: 'USD', n: 'US Dollar', f: '🇺🇸', base: true, v: 1 }, { c: 'SOS', n: 'Somali Shilling', f: '🇸🇴', v: rate, set: setRate }, { c: 'SLSH', n: 'Somaliland Shilling', f: '🇸🇴', v: slsh, set: setSlsh }, { c: 'KES', n: 'Kenyan Shilling', f: '🇰🇪', v: 129.4 }, { c: 'ETB', n: 'Ethiopian Birr', f: '🇪🇹', v: 124.8 }].map((x) => (
                  <div key={x.c} className="slab-flat flex items-center gap-3 p-3">
                    <span className="text-2xl">{x.f}</span><div className="flex-1"><div className="mono font-bold">{x.c}</div><div className="text-xs text-muted">{x.n}</div></div>
                    {x.base ? <Badge tone="brand">{L('Asaasi', 'Base')}</Badge> : <><span className="mono text-xs text-muted">1 USD =</span><Input type="number" className="w-28" value={x.v} onChange={(e) => x.set?.(Number(e.target.value))} readOnly={!x.set} /></>}
                  </div>
                ))}
              </div>
            </Card>
            <Card className="beam">
              <CardHeader icon={<ArrowRightLeft />} title={L('Beddele degdeg ah', 'Quick converter')} />
              <div className="grid items-center gap-4 md:grid-cols-[1fr_auto_1fr]">
                <Field label="USD"><Input type="number" className="mono" value={usd} onChange={(e) => setUsd(Number(e.target.value))} /></Field>
                <motion.div animate={{ rotate: [0, 180, 360] }} transition={{ duration: 4, repeat: Infinity }} className="cube mx-auto size-10"><ArrowRightLeft className="size-4" /></motion.div>
                <Field label="SOS"><div className="mono flex h-10 items-center rounded-xl bg-surface-3 px-3 font-bold">{(usd * rate).toLocaleString()}</div></Field>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <label className="flex items-center justify-between rounded-xl bg-surface-3 p-3 text-sm">{L('Muuji SOS rasiidka', 'Show SOS on receipt')}<Switch defaultChecked /></label>
                <label className="flex items-center justify-between rounded-xl bg-surface-3 p-3 text-sm">{L('Lacag-bixin SOS', 'Accept SOS payments')}<Switch defaultChecked /></label>
                <Field label={L('Jajab tobanle', 'Decimals')}><Select><option>2 (12.50)</option><option>0 (13)</option></Select></Field>
                <Field label={L('Wareegid', 'Rounding')}><Select><option>{L('Ugu dhow 0.05', 'Nearest 0.05')}</option><option>{L('Ugu dhow 1', 'Nearest 1')}</option></Select></Field>
              </div>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="receipt">
          <div className="grid gap-5 xl:grid-cols-[1.2fr_1fr]">
            <Card>
              <CardHeader icon={<Receipt />} title={L('Qaabka rasiidka', 'Receipt template')} />
              <div className="grid gap-4 md:grid-cols-2">
                <div className="md:col-span-2"><Field label={L('Cinwaanka sare', 'Header')}><Input value={rc.header} onChange={(e) => setRc({ ...rc, header: e.target.value })} /></Field></div>
                <div className="md:col-span-2"><Field label={L('Qoraalka hoose', 'Footer')}><Textarea value={rc.footer} onChange={(e) => setRc({ ...rc, footer: e.target.value })} /></Field></div>
                <Field label={L('Ballaca warqadda', 'Paper width')}><Select value={rc.width} onChange={(e) => setRc({ ...rc, width: e.target.value })}><option value="58">58 mm</option><option value="80">80 mm</option><option value="a4">A4 (wholesale)</option></Select></Field>
                <Field label={L('Lambarka rasiidka', 'Invoice numbering')}><Input className="mono" defaultValue="INV-{YY}{#####}" /></Field>
                {([['showLogo', L('Muuji logo', 'Show logo')], ['showSos', L('Muuji SOS', 'Show SOS total')], ['showBarcode', L('Muuji barcode', 'Show barcode')]] as const).map(([k, l]) => <label key={k} className="flex items-center justify-between rounded-xl bg-surface-3 p-3 text-sm">{l}<Switch checked={rc[k]} onCheckedChange={(v) => setRc({ ...rc, [k]: v })} /></label>)}
                <label className="flex items-center justify-between rounded-xl bg-surface-3 p-3 text-sm"><span className="flex items-center gap-2"><Printer className="size-4 text-accent" />{L('Daabac si toos ah', 'Auto-print')}</span><Switch defaultChecked /></label>
              </div>
            </Card>
            <div className="grid place-items-center rounded-[22px] border border-line bg-surface-3/60 p-6" style={{ perspective: 900 }}>
              <motion.div key={rc.width} initial={{ rotateX: -50, opacity: 0 }} animate={{ rotateX: 8, opacity: 1 }} whileHover={{ rotateX: 0, rotateY: -8 }} style={{ transformOrigin: 'top' }}
                className={cn('receipt-paper p-5 pb-8 font-mono text-[11px] shadow-[0_40px_60px_-20px_rgba(0,0,0,.7)]', rc.width === '58' ? 'w-[220px]' : rc.width === 'a4' ? 'w-[380px]' : 'w-[290px]')}>
                {rc.showLogo && <img src={logo} className="mx-auto mb-2 size-12 rounded-xl" />}
                <div className="text-center font-black">{rc.header}</div>
                <div className="text-center text-[10px]">Hodan HQ · {BUSINESS.phone}</div>
                <div className="my-2 border-t border-dashed border-black/40" />
                <div className="flex justify-between"><span>INV-2604820</span><span>18/12 14:32</span></div>
                <div className="my-2 border-t border-dashed border-black/40" />
                <div className="flex justify-between"><span>Air Max 270 · 42</span><span>89.00</span></div>
                <div className="flex justify-between"><span>Running Socks ×2</span><span>12.00</span></div>
                <div className="my-2 border-t border-dashed border-black/40" />
                <div className="flex justify-between text-sm font-black"><span>TOTAL</span><span>$101.00</span></div>
                {rc.showSos && <div className="flex justify-between"><span>≈ SOS</span><span>{(101 * rate).toLocaleString()}</span></div>}
                <div className="flex justify-between"><span>EVC Plus</span><span>101.00</span></div>
                {rc.showBarcode && <div className="mt-2"><Barcode value="INV2604820" height={32} /></div>}
                <div className="mt-2 text-center text-[10px]">{rc.footer}</div>
              </motion.div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="notif">
          <Card>
            <CardHeader icon={<Bell />} title={L('Ogeysiisyada', 'Notification preferences')} />
            <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-left text-[11px] uppercase tracking-wider text-muted"><th className="py-2">{L('Dhacdo', 'Event')}</th><th className="text-center">In-app</th><th className="text-center">WhatsApp</th><th className="text-center">Email</th></tr></thead>
              <tbody>{[[L('Stock yar', 'Low stock alert'), 1, 1, 0], [L('Codsi celin', 'Return request'), 1, 1, 0], [L('Iib weyn (> $1,000)', 'Large sale (> $1,000)'), 1, 1, 1], [L('Shift-ka oo la xiray (farqi)', 'Shift closed with variance'), 1, 1, 1], [L('Deyn dib u dhacday', 'Overdue debt'), 1, 0, 1], [L('Alaab la keenay', 'Goods received'), 1, 0, 0], [L('Z-report maalinlaha', 'Daily Z-report'), 0, 1, 1], [L('Gal cusub (amni)', 'New login (security)'), 1, 1, 1]].map(([l, a, b, c]) => (
                <tr key={String(l)} className="border-t border-line"><td className="py-3 font-medium">{String(l)}</td>{[a, b, c].map((v, i) => <td key={i} className="text-center"><Switch defaultChecked={Boolean(v)} /></td>)}</tr>
              ))}</tbody></table></div>
          </Card>
        </TabsContent>

        <TabsContent value="integrations">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {[{ n: 'EVC Plus (Hormuud)', d: 'Merchant *712*553311#', on: true, c: '#E94312', i: '📱' }, { n: 'Zaad (Telesom)', d: 'Merchant 44120', on: true, c: '#5B9BFF', i: '📲' }, { n: 'eDahab (Somtel)', d: 'Merchant 7781', on: true, c: '#FFB547', i: '💳' }, { n: 'Premier Bank', d: 'Acc •••• 4410 · auto-reconcile', on: true, c: '#22D39A', i: '🏦' }, { n: 'WhatsApp Business', d: '+252 61 555 0142 · verified', on: true, c: '#25D366', i: '💬' }, { n: 'Zebra / Xprinter', d: 'ZD421 · USB + Bluetooth', on: false, c: '#9C7F77', i: '🖨️' }].map((x, i) => (
              <motion.div key={x.n} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <Tilt3D max={10}><div className="slab flex h-full items-center gap-4 p-5">
                  <div className="grid size-14 place-items-center rounded-2xl text-2xl" style={{ background: `${x.c}22`, boxShadow: `inset 0 0 0 1px ${x.c}55, 0 3px 0 ${x.c}44` }}>{x.i}</div>
                  <div className="min-w-0 flex-1"><div className="font-semibold">{x.n}</div><div className="mono truncate text-xs text-muted">{x.d}</div></div>
                  <Switch defaultChecked={x.on} onCheckedChange={(v) => toast(v ? L('La xiray', 'Connected') : L('La gooyay', 'Disconnected'), { description: x.n })} />
                </div></Tilt3D>
              </motion.div>
            ))}
          </div>
          <Card className="mt-5"><CardHeader icon={<ShieldCheck />} title={L('Amniga ganacsiga', 'Business security')} />
            <div className="grid gap-3 md:grid-cols-3">{[[L('Ku qasab 2FA dhammaan shaqaalaha', 'Require 2FA for all staff'), true], [L('Xadid IP-yada POS', 'Restrict POS to shop IPs'), false], [L('Ka bax 12 saac kadib', 'Auto-logout after 12h'), true]].map(([l, v]) => <label key={String(l)} className="flex items-center justify-between rounded-xl bg-surface-3 p-3 text-sm">{String(l)}<Switch defaultChecked={Boolean(v)} /></label>)}</div>
            <div className="mt-3 flex items-center gap-2 text-xs text-muted"><Hash className="size-3" />Tenant ID <span className="mono">tn_hodan_7f3a91</span></div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
