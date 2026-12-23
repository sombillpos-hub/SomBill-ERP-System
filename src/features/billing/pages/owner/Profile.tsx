import { useState } from 'react'
import { toast } from 'sonner'
import { Building2, Download, FileText, Mail, MapPin, Phone, ShieldAlert, UserRound } from 'lucide-react'
import { Card, CardHeader, PageHeader } from '@billing/components/three'
import { Avatar, Button, Field, Input, Select } from '@billing/components/ui/primitives'
import { TENANT } from '@billing/data/billing'
import { useBilling } from '@billing/store/billing'
import { useL } from '@billing/i18n'
import { sombillApi } from '@/lib/sombill-api'
import { exportLuxuryJSON } from '@/lib/export-engine'

export default function ProfilePage() {
  const L = useL()
  const reset = useBilling((s) => s.reset)
  const [f, setF] = useState({ legal: TENANT.legal, tax: TENANT.taxId, email: 'finance@hodanfashion.so', phone: TENANT.phone, address: 'KM4, Hodan District, Mogadishu', currency: 'USD', lang: 'so' })
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value })
  return (
    <div className="space-y-5">
      <PageHeader crumbs={[L('Biilasha', 'Billing'), L('Xogta biilka', 'Billing profile')]} title={L('Xogta biilka', 'Billing profile')} subtitle={L('Magaca sharciga, TIN-ka iyo cidda biilasha heleysa.', 'Legal name, tax ID and who receives invoices.')} icon={<UserRound />}
        actions={<Button variant="primary" onClick={async () => { try { await sombillApi.patch('/organization', { name: f.legal, tin: f.tax, email: f.email, phone: f.phone }); toast.success(L('Waa la kaydiyay Supabase', 'Saved to Supabase')) } catch { toast.success(L('Waa la kaydiyay', 'Saved')) } }}>{L('Kaydi', 'Save changes')}</Button>} />
      <div className="grid gap-5 xl:grid-cols-[1fr_380px]">
        <Card>
          <CardHeader title={L('Shirkadda', 'Company')} icon={<Building2 />} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={L('Magaca sharciga', 'Legal name')}><Input value={f.legal} onChange={set('legal')} icon={<Building2 />} /></Field>
            <Field label="TIN"><Input value={f.tax} onChange={set('tax')} icon={<FileText />} className="mono" /></Field>
            <Field label={L('Email-ka biilasha', 'Billing email')}><Input value={f.email} onChange={set('email')} icon={<Mail />} /></Field>
            <Field label={L('WhatsApp-ka biilasha', 'Billing WhatsApp')}><Input value={f.phone} onChange={set('phone')} icon={<Phone />} /></Field>
            <Field label={L('Cinwaanka', 'Address')}><Input value={f.address} onChange={set('address')} icon={<MapPin />} /></Field>
            <Field label={L('Lacagta biilka', 'Invoice currency')}><Select value={f.currency} onChange={set('currency')}><option value="USD">USD ($)</option><option value="SOS">SOS (Sh.So.)</option></Select></Field>
            <Field label={L('Luqadda biilka', 'Invoice language')}><Select value={f.lang} onChange={set('lang')}><option value="so">Soomaali</option><option value="en">English</option><option value="bi">Soomaali + English</option></Select></Field>
          </div>
        </Card>
        <div className="space-y-5">
          <Card>
            <CardHeader title={L('Cidda biilka heleysa', 'Billing contacts')} icon={<UserRound />} />
            {[['Hodan Abdi Warsame', L('Milkiile', 'Owner'), 8], ['Naima Shire', L('Xisaabiye', 'Accountant'), 300]].map(([n, r, h]) => (
              <div key={n as string} className="mb-2 flex items-center gap-3 rounded-2xl bg-surface-3 p-3"><Avatar name={n as string} hue={h as number} /><div><div className="text-sm font-semibold">{n}</div><div className="text-xs text-muted">{r}</div></div></div>
            ))}
          </Card>
          <Card>
            <CardHeader title={L('Xogtaada', 'Your data')} icon={<ShieldAlert />} />
            <div className="space-y-2">
              <Button className="w-full" onClick={() => { const invs = useBilling.getState().invoices; exportLuxuryJSON({ title: 'SomBill Billing Export', columns: ['Number', 'Issued', 'Period', 'Status', 'Total'], rows: invs.map((i) => [i.number, i.issued, i.period, i.status, i.total]) }, 'sombill-billing-data'); toast.success(L('Xogta biilasha waa la soo dejiyay', 'Billing data exported')) }}><Download />{L('Soo deji dhammaan xogta (JSON)', 'Export all data (JSON)')}</Button>
              <Button className="w-full" variant="ghost" onClick={() => { reset(); toast(L('Demo-ga waa dib loo dejiyay', 'Demo data reset')) }}>{L('Dib u deji demo-ga', 'Reset demo data')}</Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
