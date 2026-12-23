import { useState } from 'react'
import { toast } from 'sonner'
import { BellRing, CalendarClock, Landmark, Percent, Plug, Receipt, Settings2 } from 'lucide-react'
import { Card, CardHeader, PageHeader } from '@billing/components/three'
import { Badge, Button, Field, Input, Select, Switch } from '@billing/components/ui/primitives'
import { PROVIDERS } from '@billing/data/billing'
import { DEFAULT_SETTINGS, useAdmin, type BillingSettings } from '@billing/store/admin'
import { useL } from '@billing/i18n'

export default function SettingsPage() {
  const L = useL()
  const saved = useAdmin((s) => s.settings)
  const save = useAdmin((s) => s.saveSettings)
  const [s, set] = useState<BillingSettings>(saved)
  const gw = (id: string, patch: Partial<BillingSettings['gateways'][string]>) => set({ ...s, gateways: { ...s.gateways, [id]: { ...s.gateways[id]!, ...patch } } })

  return (
    <div className="space-y-5">
      <PageHeader crumbs={['Super Admin', L('Dejinta', 'Settings')]} title={L('Dejinta biilasha', 'Billing settings')} subtitle={L('Albaabada lacag-bixinta, xeerarka dunning, tijaabada, canshuurta iyo lambarada biilasha.', 'Payment gateways, dunning rules, trials, tax and invoice numbering.')} icon={<Settings2 />}
        actions={<><Button onClick={() => set(DEFAULT_SETTINGS)}>{L('Dib u deji', 'Reset')}</Button><Button variant="primary" onClick={() => { save(s); toast.success(L('Dejinta waa la kaydiyay', 'Settings saved')) }}>{L('Kaydi', 'Save changes')}</Button></>} />

      <Card>
        <CardHeader title={L('Albaabada lacag-bixinta', 'Payment gateways')} subtitle="Hormuud · Telesom · Somtel · Golis · Stripe · Premier Bank" icon={<Plug />} />
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {PROVIDERS.map((p) => {
            const g = s.gateways[p.id]!
            return (
              <div key={p.id} className="overflow-hidden rounded-2xl border border-line bg-surface-3">
                <div className="flex items-center justify-between p-3 text-white" style={{ background: `linear-gradient(135deg, ${p.color}, ${p.color2})` }}>
                  <div><div className="font-display font-bold">{p.name}</div><div className="text-[10px] uppercase tracking-wider opacity-80">{p.operator}{p.ussd && ` · ${p.ussd}`}</div></div>
                  <Switch checked={g.enabled} onCheckedChange={(v) => gw(p.id, { enabled: v })} />
                </div>
                <div className="space-y-2 p-3">
                  <Input value={g.merchant} onChange={(e) => gw(p.id, { merchant: e.target.value })} placeholder="Merchant ID" className="mono" />
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex gap-1">{(['live', 'sandbox'] as const).map((env) => <button key={env} onClick={() => gw(p.id, { env })} className={`rounded-md px-2 py-1 font-semibold cursor-pointer ${g.env === env ? (env === 'live' ? 'bg-success/15 text-success' : 'bg-warning/15 text-warning') : 'text-muted'}`}>{env}</button>)}</div>
                    <span className="text-muted">{L('Khidmad', 'Fee')} <span className="mono">{p.fee}%</span></span>
                  </div>
                  <Button size="sm" className="w-full" onClick={async () => { const t0 = performance.now(); try { await fetch('/api/health'); const ms = Math.round(performance.now() - t0); toast.success(`${p.name}: ${L('xiriirku waa shaqeynayaa', 'connection OK')}`, { description: `${g.env} · ${ms} ms (live)` }) } catch { toast.error(`${p.name}: unreachable`) } }}>{L('Tijaabi xiriirka', 'Test connection')}</Button>
                </div>
              </div>
            )
          })}
        </div>
      </Card>

      <div className="grid gap-5 xl:grid-cols-3">
        <Card>
          <CardHeader title="Dunning" icon={<BellRing />} />
          <div className="space-y-3">
            <Field label={L('Maalmaha isku-dayga (comma)', 'Retry days (comma separated)')}><Input className="mono" value={s.retryDays.join(', ')} onChange={(e) => set({ ...s, retryDays: e.target.value.split(',').map((x) => +x.trim()).filter(Boolean) })} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label={L('Muddo raaf (maalmood)', 'Grace (days)')}><Input type="number" className="mono" value={s.graceDays} onChange={(e) => set({ ...s, graceDays: +e.target.value })} /></Field>
              <Field label={L('Hakin maalinta', 'Suspend on day')}><Input type="number" className="mono" value={s.suspendAfter} onChange={(e) => set({ ...s, suspendAfter: +e.target.value })} /></Field>
            </div>
            {(['whatsapp', 'sms', 'email'] as const).map((k) => <div key={k} className="flex items-center justify-between rounded-xl bg-surface-3 px-3 py-2 text-sm"><span className="capitalize">{k} {L('xasuusin', 'reminders')}</span><Switch checked={s.reminders[k]} onCheckedChange={(v) => set({ ...s, reminders: { ...s.reminders, [k]: v } })} /></div>)}
            <div className="flex items-center justify-between rounded-xl bg-surface-3 px-3 py-2 text-sm"><span>{L('Hakin otomaatig ah', 'Auto-suspend')}</span><Switch checked={s.autoSuspend} onCheckedChange={(v) => set({ ...s, autoSuspend: v })} /></div>
          </div>
        </Card>
        <Card>
          <CardHeader title={L('Tijaabo & qaybin', 'Trials & proration')} icon={<CalendarClock />} />
          <div className="space-y-3">
            <Field label={L('Dhererka tijaabada (maalmood)', 'Trial length (days)')}><Input type="number" className="mono" value={s.trialDays} onChange={(e) => set({ ...s, trialDays: +e.target.value })} /></Field>
            <div className="flex items-center justify-between rounded-xl bg-surface-3 px-3 py-2 text-sm"><span>{L('Qaybi kor-u-qaadyada', 'Prorate upgrades')}</span><Switch checked={s.prorate} onCheckedChange={(v) => set({ ...s, prorate: v })} /></div>
            <div className="rounded-xl border border-line p-3 text-xs text-muted">{L('Hoos-u-dhiggu wuxuu dhaqan galaa dhammaadka muddada. Kor-u-qaadku isla markiiba, waqtiga aan la isticmaalin waa credit.', 'Downgrades apply at period end. Upgrades apply instantly; unused time becomes credit.')}</div>
          </div>
        </Card>
        <Card>
          <CardHeader title={L('Biilasha & canshuurta', 'Invoices & tax')} icon={<Receipt />} />
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <Field label={L('Horgale', 'Prefix')}><Input className="mono" value={s.invoicePrefix} onChange={(e) => set({ ...s, invoicePrefix: e.target.value })} /></Field>
              <Field label={L('Canshuur %', 'Tax %')}><Input type="number" className="mono" value={s.taxRate} onChange={(e) => set({ ...s, taxRate: +e.target.value })} icon={<Percent />} /></Field>
              <Field label={L('Lacagta', 'Currency')}><Select value={s.currency} onChange={(e) => set({ ...s, currency: e.target.value as 'USD' | 'SOS' })}><option>USD</option><option>SOS</option></Select></Field>
              <Field label="USD → SOS"><Input type="number" className="mono" value={s.sosRate} onChange={(e) => set({ ...s, sosRate: +e.target.value })} icon={<Landmark />} /></Field>
            </div>
            <div className="rounded-xl bg-surface-3 p-3 text-sm">{L('Tusaale', 'Preview')}: <Badge tone="brand" className="mono">{s.invoicePrefix}-2026-22301</Badge></div>
          </div>
        </Card>
      </div>
    </div>
  )
}
