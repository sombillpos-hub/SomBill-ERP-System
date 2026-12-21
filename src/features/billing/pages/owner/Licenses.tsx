import { useState } from 'react'
import { useNavigate } from 'react-router'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { QRCodeSVG } from 'qrcode.react'
import { Copy, KeyRound, Link2, MonitorSmartphone, Plus, QrCode, ShieldCheck, Smartphone, Store, Tablet, Trash2, Unlink, Wifi, WifiOff, Warehouse } from 'lucide-react'
import { KpiCard, PageHeader, Tilt3D } from '@billing/components/three'
import { Badge, Button, Field, Input, Meter, StatusBadge } from '@billing/components/ui/primitives'
import { Dialog, SideSheet } from '@billing/components/ui/overlays'
import { KeyCardFace } from '@billing/components/billing/viz'
import { useLimitGuard } from '@billing/components/billing/flows'
import { TENANT, type License } from '@billing/data/billing'
import { useBilling } from '@billing/store/billing'
import { useL } from '@billing/i18n'

export default function LicensesPage() {
  const L = useL()
  const nav = useNavigate()
  const licenses = useBilling((s) => s.licenses)
  const assign = useBilling((s) => s.assignLicense)
  const release = useBilling((s) => s.releaseLicense)
  const removeDevice = useBilling((s) => s.removeDevice)
  const used = useBilling((s) => s.used('branches'))
  const limit = useBilling((s) => s.limit('branches'))
  const { guard, wall } = useLimitGuard()
  const [sheet, setSheet] = useState<License | null>(null)
  const [assignTo, setAssignTo] = useState<License | null>(null)
  const [pair, setPair] = useState<License | null>(null)
  const [name, setName] = useState('')
  const [city, setCity] = useState('')
  const devices = licenses.flatMap((l) => l.devices)
  const online = devices.filter((d) => d.online).length
  const unassigned = licenses.filter((l) => l.status === 'unassigned')
  const live = sheet ? licenses.find((l) => l.id === sheet.id) ?? null : null

  const addBranch = () => guard('branches', () => {
    const free = unassigned[0]
    if (free) { setAssignTo(free); setName(''); setCity('') }
    else nav('/billing/addons?buy=branch')
  })

  return (
    <div className="space-y-5">
      <PageHeader crumbs={[L('Biilasha', 'Billing'), L('Liisamada', 'Licenses')]} title={L('Liisamada laamaha', 'Branch licenses')} subtitle={L('Laan kasta waxay leedahay fure liisan, kuraas isticmaale iyo qalab POS ah oo ku xiran.', 'Every branch has its own license key, user seats and paired POS devices.')} icon={<KeyRound />}
        actions={<><Button onClick={() => nav('/billing/addons?buy=branch')}><KeyRound />{L('Iibso liisan', 'Buy license')}</Button><Button variant="primary" onClick={addBranch}><Plus />{L('Ku dar laan', 'Add branch')}</Button></>} />

      <div className="grid grid-cols-2 gap-5 xl:grid-cols-4">
        <KpiCard index={0} label={L('Laamo / xad', 'Branches / limit')} value={used} format={(n) => `${n} / ${limit ?? '∞'}`} icon={<Store />} />
        <KpiCard index={1} label={L('Liisamo firfircoon', 'Active licenses')} value={licenses.filter((l) => l.status === 'active').length} icon={<ShieldCheck />} tone="c-success" />
        <KpiCard index={2} label={L('Aan la qoondeyn', 'Unassigned')} value={unassigned.length} icon={<Unlink />} tone="c-warning" foot={L('Diyaar u ah laan cusub', 'Ready for a new branch')} />
        <KpiCard index={3} label={L('Qalab khadka ku jira', 'Devices online')} value={online} format={(n) => `${n} / ${devices.length}`} icon={<MonitorSmartphone />} tone="c-info" />
      </div>

      <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
        {licenses.map((l, i) => (
          <motion.div key={l.id} initial={{ opacity: 0, y: 40, rotateX: -25 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ delay: i * 0.07, type: 'spring', stiffness: 110, damping: 16 }} style={{ transformPerspective: 1000 }}>
            <Tilt3D max={8}>
              <div className="slab h-full !p-3">
                <KeyCardFace name={l.branchName} city={l.city} keyCode={l.key.slice(0, 14) + '…'} hue={l.hue} status={l.status}>
                  <div className="flex items-start justify-between">
                    <div className="grid size-11 place-items-center rounded-2xl bg-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,.4)] backdrop-blur">{l.isWarehouse ? <Warehouse className="size-5" /> : l.status === 'unassigned' ? <KeyRound className="size-5" /> : <Store className="size-5" />}</div>
                    <div className="flex flex-col items-end gap-1">
                      <span className="rounded-full bg-black/25 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider">{l.source === 'plan' ? L('Qorshe', 'Plan') : L('Dheeri', 'Add-on')}</span>
                      <span className="mono text-[10px] opacity-80">{L('Cusboonaysiin', 'Renews')} {l.renewsOn}</span>
                    </div>
                  </div>
                </KeyCardFace>
                <div className="space-y-3 p-3">
                  <div className="flex items-center justify-between text-sm"><StatusBadge status={l.status} /><span className="mono text-xs text-muted">{L('Kuraas', 'Seats')} {l.seatsUsed}/{l.seats}</span></div>
                  <Meter value={l.seatsUsed} max={l.seats} height={6} tone={l.seatsUsed >= l.seats ? 'warning' : 'brand'} />
                  <div className="flex flex-wrap gap-1.5">
                    {l.devices.map((d) => (
                      <span key={d.id} className={`mono inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[10px] ${d.online ? 'border-success/30 bg-success/10 text-success' : 'border-line bg-surface-3 text-muted'}`}>{d.online ? <Wifi className="size-3" /> : <WifiOff className="size-3" />}{d.name}</span>
                    ))}
                    {!l.devices.length && <span className="text-xs text-muted">{L('Qalab lama xirin', 'No devices paired')}</span>}
                  </div>
                  <div className="flex gap-2 pt-1">
                    {l.status === 'unassigned'
                      ? <Button size="sm" variant="primary" className="flex-1" onClick={() => { setAssignTo(l); setName(''); setCity('') }}><Link2 />{L('U qoondee laan', 'Assign to branch')}</Button>
                      : <Button size="sm" className="flex-1" onClick={() => setSheet(l)}><MonitorSmartphone />{L('Maamul qalabka', 'Manage devices')}</Button>}
                    <Button size="icon-sm" variant="ghost" title="Copy key" onClick={() => { navigator.clipboard?.writeText(l.key); toast.success(L('Furaha waa la koobiyay', 'License key copied'), { description: l.key }) }}><Copy /></Button>
                  </div>
                </div>
              </div>
            </Tilt3D>
          </motion.div>
        ))}
        <button onClick={addBranch} className="grid min-h-[300px] place-items-center rounded-[28px] border-2 border-dashed border-line-strong text-muted transition hover:border-accent hover:text-accent cursor-pointer">
          <div className="text-center"><div className="cube mx-auto size-14 [&_svg]:size-6"><Plus /></div><div className="mt-3 font-semibold">{L('Fur laan cusub', 'Open a new branch')}</div><div className="text-xs">{L('$15/bil liisan kasta', '$15/mo per extra license')}</div></div>
        </button>
      </div>

      <SideSheet open={!!live} onOpenChange={(v) => !v && setSheet(null)} title={live?.branchName} subtitle={live?.key} width={520}
        footer={<><Button variant="danger" onClick={() => { release(live!.id); setSheet(null); toast(L('Liisanka waa laga furay laanta', 'License released from branch')) }}><Unlink />{L('Ka fur laanta', 'Release')}</Button><Button variant="primary" onClick={() => setPair(live)}><QrCode />{L('Ku xir qalab', 'Pair device')}</Button></>}>
        {live && (
          <div className="space-y-3">
            <div className="rounded-2xl border border-line bg-surface-3 p-4 text-sm">
              <div className="flex justify-between"><span className="text-muted">{L('La hawlgeliyay', 'Activated')}</span><span className="mono">{live.activatedOn}</span></div>
              <div className="mt-1 flex justify-between"><span className="text-muted">{L('Cusboonaysiin', 'Renews')}</span><span className="mono">{live.renewsOn}</span></div>
              <div className="mt-1 flex justify-between"><span className="text-muted">{L('Isha', 'Source')}</span><span>{live.source === 'plan' ? L('Qorshaha', 'Included in plan') : L('Dheeri $15/bil', 'Add-on $15/mo')}</span></div>
            </div>
            {live.devices.map((d) => {
              const I = d.kind === 'tablet' ? Tablet : d.kind === 'phone' ? Smartphone : MonitorSmartphone
              return (
                <div key={d.id} className="flex items-center gap-3 rounded-2xl border border-line bg-surface-3 p-3">
                  <div className={`cube size-10 [&_svg]:size-5 ${d.online ? 'c-success' : ''}`}><I /></div>
                  <div className="min-w-0 flex-1"><div className="mono font-semibold">{d.name}</div><div className="text-xs text-muted">{d.online ? L('Khadka ku jira', 'Online') : L('Khadka ka maqan', 'Offline')} · {d.lastSeen}</div></div>
                  <Button size="icon-sm" variant="ghost" onClick={() => { removeDevice(live.id, d.id); toast(L('Qalabka waa la saaray', 'Device removed'), { description: d.name }) }}><Trash2 /></Button>
                </div>
              )
            })}
          </div>
        )}
      </SideSheet>

      <Dialog open={!!assignTo} onOpenChange={(v) => !v && setAssignTo(null)} title={L('U qoondee liisan laan cusub', 'Assign license to a new branch')} icon={<Store />}
        footer={<><Button onClick={() => setAssignTo(null)}>{L('Jooji', 'Cancel')}</Button><Button variant="primary" disabled={name.length < 3} onClick={() => { assign(assignTo!.id, name, city || 'Somalia'); setAssignTo(null); toast.success(L('Laanta cusub waa la furay 🎉', 'New branch is live 🎉'), { description: name }) }}><KeyRound />{L('Hawlgeli', 'Activate')}</Button></>}>
        <div className="space-y-3">
          <Field label={L('Magaca laanta', 'Branch name')}><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Kismayo Port Shop" /></Field>
          <Field label={L('Magaalada / degmada', 'City / district')}><Input value={city} onChange={(e) => setCity(e.target.value)} placeholder="Kismayo · Farjano" /></Field>
          <div className="mono rounded-xl bg-surface-3 p-3 text-xs text-muted">{assignTo?.key}</div>
        </div>
      </Dialog>

      <Dialog open={!!pair} onOpenChange={(v) => !v && setPair(null)} title={L('Ku xir qalab POS', 'Pair a POS device')} icon={<QrCode />} description={L('Ku iskaan garee QR-kan app-ka SomBill POS ee qalabka cusub.', 'Scan this QR with the SomBill POS app on the new device.')}>
        {pair && (
          <div className="flex flex-col items-center gap-4">
            <div className="rounded-3xl bg-white p-4 shadow-2xl"><QRCodeSVG value={`sombill://pair?tenant=${TENANT.id}&lic=${pair.key}`} size={180} fgColor="#1C0F0C" /></div>
            <div className="flex items-center gap-2"><span className="text-xs text-muted">{L('Koodhka', 'Code')}</span><Badge tone="brand" className="mono !text-base">{pair.key.slice(-4)}-{pair.seats}{pair.devices.length}</Badge></div>
            <p className="text-center text-xs text-muted">{L('Koodhku wuxuu dhacayaa 10 daqiiqo kadib.', 'The code expires in 10 minutes.')}</p>
          </div>
        )}
      </Dialog>
      {wall}
    </div>
  )
}
