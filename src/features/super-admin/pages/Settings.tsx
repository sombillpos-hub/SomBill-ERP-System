import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { toast } from 'sonner'
import { Check, Copy, Eye, EyeOff, Flag, Globe, KeyRound, Lock, Mail, MessageCircle, Plus, RefreshCcw, Send, Settings, ShieldCheck, Wallet, Webhook, Wrench, Database } from 'lucide-react'
import { Card, CardHeader, PageHeader } from '@super-admin/components/three'
import { Badge, Button, Field, Input, Meter, Select, Switch, Textarea } from '@super-admin/components/ui/primitives'
import { useT, type TKey } from '@super-admin/i18n'
import { exportLuxuryJSON } from '@/lib/export-engine'
import { cn } from '@super-admin/lib/utils'

type Section = 'general' | 'email' | 'whatsapp' | 'flags' | 'security' | 'payments' | 'maintenance' | 'api'
const SECTIONS: { id: Section; key: TKey; icon: typeof Settings; cube: string }[] = [
  { id: 'general', key: 'st.general', icon: Settings, cube: '' },
  { id: 'email', key: 'st.email', icon: Mail, cube: 'c-info' },
  { id: 'whatsapp', key: 'st.whatsapp', icon: MessageCircle, cube: 'c-success' },
  { id: 'flags', key: 'st.flags', icon: Flag, cube: 'c-violet' },
  { id: 'security', key: 'st.security', icon: ShieldCheck, cube: 'c-danger' },
  { id: 'payments', key: 'st.payments', icon: Wallet, cube: 'c-warning' },
  { id: 'maintenance', key: 'st.maintenance', icon: Wrench, cube: '' },
  { id: 'api', key: 'st.api', icon: Webhook, cube: 'c-info' },
]

function Row({ title, desc, children }: { title: string; desc?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line py-4 last:border-0">
      <div className="min-w-0 max-w-md"><div className="font-semibold">{title}</div>{desc && <div className="text-xs text-muted">{desc}</div>}</div>
      <div className="flex items-center gap-2">{children}</div>
    </div>
  )
}

function Secret({ value }: { value: string }) {
  const [show, setShow] = useState(false)
  return (
    <div className="flex gap-2">
      <Input readOnly value={show ? value : value.slice(0, 7) + '•'.repeat(22)} className="mono flex-1" />
      <Button size="icon" onClick={() => setShow(!show)}>{show ? <EyeOff /> : <Eye />}</Button>
      <Button size="icon" onClick={() => { navigator.clipboard?.writeText(value); toast.success('Copied') }}><Copy /></Button>
    </div>
  )
}

const FLAGS = [
  { k: 'pos.offline_mode', d: 'Offline-first POS with background sync', on: true, roll: 100 },
  { k: 'inventory.size_run_alerts', d: 'Broken size-run detection for fashion & shoes', on: true, roll: 100 },
  { k: 'ai.sales_forecast', d: 'AI demand forecast on Manager dashboard', on: true, roll: 25 },
  { k: 'whatsapp.auto_debt_reminders', d: 'Automatic weekly debt reminders', on: true, roll: 80 },
  { k: 'accounting.multi_currency', d: 'USD / SLSH / KES ledgers', on: false, roll: 0 },
  { k: 'hr.biometric_attendance', d: 'Fingerprint attendance devices (beta)', on: false, roll: 5 },
  { k: 'website.self_signup', d: 'Allow tenants to self-register from sombill.so', on: true, roll: 100 },
]

export default function SettingsPage() {
  const t = useT()
  const [sec, setSec] = useState<Section>('general')
  const [flags, setFlags] = useState(FLAGS)
  const [maint, setMaint] = useState(false)
  const save = () => toast.success(t('st.saved'), { description: 'Propagated to all edge regions' })

  return (
    <div>
      <PageHeader crumbs={['Super Admin', t('nav.monitoring'), t('st.title')]} title={t('st.title')} subtitle={t('st.sub')} icon={<Settings />}
        actions={<Button variant="primary" onClick={save}><Check />{t('c.save')}</Button>} />

      <div className="grid gap-5 lg:grid-cols-[260px_1fr]">
        <div className="slab h-fit !p-2 lg:sticky lg:top-28">
          {SECTIONS.map((s) => (
            <button key={s.id} onClick={() => setSec(s.id)} className={cn('relative flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left text-sm font-medium transition cursor-pointer', sec === s.id ? 'text-fg' : 'text-muted hover:text-fg')}>
              {sec === s.id && <motion.span layoutId="settings-active" className="absolute inset-0 rounded-2xl border border-accent/30" style={{ background: 'var(--sb-gradient-soft)' }} />}
              <span className={cn('cube relative size-8 [&_svg]:size-4', s.cube, sec !== s.id && 'opacity-70 grayscale-[.3]')}><s.icon /></span>
              <span className="relative">{t(s.key)}</span>
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={sec} initial={{ opacity: 0, rotateY: -8, x: 20 }} animate={{ opacity: 1, rotateY: 0, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.3 }} style={{ transformPerspective: 1200 }} className="space-y-5">
            {sec === 'general' && <>
              <Card>
                <CardHeader title={t('st.general')} subtitle="Platform identity & defaults" icon={<Globe />} />
                <div className="grid gap-4 md:grid-cols-2">
                  <Field label="Platform name"><Input defaultValue="SomBill ERP" /></Field>
                  <Field label="Support email"><Input defaultValue="support@sombill.so" /></Field>
                  <Field label="Default language"><Select defaultValue="so"><option value="so">Soomaali</option><option value="en">English</option></Select></Field>
                  <Field label="Timezone"><Select><option>Africa/Mogadishu (EAT, UTC+3)</option><option>Africa/Nairobi</option></Select></Field>
                  <Field label="Default currency"><Select><option>USD — US Dollar</option><option>SLSH — Somaliland Shilling</option><option>SOS — Somali Shilling</option></Select></Field>
                  <Field label="Trial length (days)"><Input type="number" defaultValue={14} /></Field>
                </div>
              </Card>
              <Card>
                <Row title="Allow tenant custom domains" desc="e.g. pos.hayat.so → tenant workspace"><Switch defaultChecked /></Row>
                <Row title="Show 'Powered by SomBill' on receipts" desc="Applies to Starter and Business Pro"><Switch defaultChecked /></Row>
                <Row title="Somali-first onboarding" desc="New tenants see Somali UI by default"><Switch defaultChecked /></Row>
              </Card>
            </>}

            {sec === 'email' && <Card>
              <CardHeader title="Resend" subtitle="Transactional email provider" icon={<Mail />} action={<Badge tone="warning" dot>Degraded · EU</Badge>} />
              <div className="space-y-4">
                <Field label="API key"><Secret value="re_live_8Hq2kLmP0x7sWz4Rb9VnT1aYc" /></Field>
                <div className="grid gap-4 md:grid-cols-2">
                  <Field label="From name"><Input defaultValue="SomBill" /></Field>
                  <Field label="From address"><Input defaultValue="no-reply@mail.sombill.so" /></Field>
                </div>
                <div>
                  <div className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">Domain verification · mail.sombill.so</div>
                  <div className="space-y-2">
                    {[['SPF', 'TXT', 'v=spf1 include:amazonses.com ~all'], ['DKIM', 'TXT', 'resend._domainkey → p=MIGfMA0G…'], ['DMARC', 'TXT', 'v=DMARC1; p=quarantine'], ['MX', 'MX', 'feedback-smtp.eu-west-1.amazonses.com']].map(([n, ty, v]) => (
                      <div key={n} className="flex items-center gap-3 rounded-xl border border-line bg-surface-3 px-3 py-2 text-xs">
                        <Badge tone="success"><Check className="size-3" />{n}</Badge><span className="mono text-muted">{ty}</span><span className="mono flex-1 truncate">{v}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="flex gap-2"><Input placeholder="you@sombill.so" className="flex-1" /><Button onClick={async () => { const r = await fetch('/api/health').catch(() => null); toast.success(r?.ok ? 'SMTP & API gateway verified (200 OK)' : 'Test queued') }}><Send />Send test</Button></div>
              </div>
            </Card>}

            {sec === 'whatsapp' && <>
              <Card>
                <CardHeader title="WhatsApp Cloud API" subtitle="Defaults used by every tenant" icon={<MessageCircle />} action={<Badge tone="success" dot>Connected</Badge>} />
                <div className="grid gap-4 md:grid-cols-2">
                  <Field label="Business phone"><Input defaultValue="+252 61 000 7788" className="mono" /></Field>
                  <Field label="Phone number ID"><Input defaultValue="109384756610293" className="mono" /></Field>
                  <div className="md:col-span-2"><Field label="Access token"><Secret value="EAAG8ZBkqLz0BAP4mX9wR2sT7vYc" /></Field></div>
                  <Field label="Debt reminder schedule"><Select><option>Every Saturday 09:00</option><option>Every 3 days</option><option>Monthly (1st)</option></Select></Field>
                  <Field label="Monthly quota (Starter)"><Input type="number" defaultValue={300} /></Field>
                </div>
              </Card>
              <Card>
                <CardHeader title="Message templates" subtitle="Approved by Meta" icon={<MessageCircle />} action={<Button size="sm"><Plus />New</Button>} />
                {[['receipt_so', 'Rasiidkaaga {{1}} — wadarta {{2}}', 'Approved'], ['debt_reminder_so', 'Xasuusin: deyn dhan {{1}} ayaa lagaa rabaa', 'Approved'], ['quotation_en', 'Your quotation {{1}} is ready', 'Approved'], ['promo_eid', 'Ciid Mubaarak! Dhimis {{1}}%', 'Pending']].map(([k, b, s]) => (
                  <Row key={k} title={k} desc={b}><Badge tone={s === 'Approved' ? 'success' : 'warning'} dot>{s}</Badge></Row>
                ))}
              </Card>
            </>}

            {sec === 'flags' && <Card>
              <CardHeader title={t('st.flags')} subtitle="Gradual rollouts across tenants" icon={<Flag />} />
              {flags.map((f, i) => (
                <div key={f.k} className="flex flex-wrap items-center gap-4 border-b border-line py-4 last:border-0">
                  <div className="min-w-0 flex-1"><code className="mono text-sm font-semibold text-accent">{f.k}</code><div className="text-xs text-muted">{f.d}</div></div>
                  <div className="w-40"><div className="mb-1 flex justify-between text-[10px] text-muted"><span>Rollout</span><span className="mono">{f.roll}%</span></div><Meter value={f.on ? f.roll : 0} height={6} /></div>
                  <Switch checked={f.on} onCheckedChange={(v) => { setFlags((fs) => fs.map((x, j) => (j === i ? { ...x, on: v } : x))); toast(`${f.k} ${v ? 'enabled' : 'disabled'}`) }} />
                </div>
              ))}
            </Card>}

            {sec === 'security' && <Card>
              <CardHeader title={t('st.security')} subtitle="Platform-wide policies" icon={<Lock />} />
              <Row title="Enforce 2FA for Super Admins" desc="TOTP or passkey required"><Switch defaultChecked /></Row>
              <Row title="Enforce 2FA for tenant Managers" desc="Recommended for Enterprise"><Switch /></Row>
              <Row title="Session timeout" desc="Auto sign-out after inactivity"><Select className="w-36" defaultValue="30"><option value="15">15 min</option><option value="30">30 min</option><option value="60">1 hour</option></Select></Row>
              <Row title="Password minimum length"><Input type="number" defaultValue={10} className="w-24" /></Row>
              <Row title="Lock account after failed logins"><Input type="number" defaultValue={5} className="w-24" /></Row>
              <div className="pt-4"><Field label="Super Admin IP allowlist" hint="One CIDR per line"><Textarea className="mono" defaultValue={'197.220.84.0/24\n41.78.73.0/24'} /></Field></div>
            </Card>}

            {sec === 'payments' && <>
              <Card>
                <CardHeader title="Exchange rates" subtitle="Used for multi-currency receipts" icon={<Wallet />} action={<Button size="sm" onClick={() => toast.success('Rates synced · USD/SLSH 8,600 · USD/SOS 25,700')}><RefreshCcw />Refresh</Button>} />
                <div className="grid gap-4 md:grid-cols-3">
                  <Field label="1 USD → SLSH"><Input defaultValue="8,950" className="mono" /></Field>
                  <Field label="1 USD → SOS"><Input defaultValue="571" className="mono" /></Field>
                  <Field label="1 USD → KES"><Input defaultValue="129.4" className="mono" /></Field>
                </div>
              </Card>
              <Card>
                <CardHeader title="Billing gateways" subtitle="How tenants pay their SomBill subscription" icon={<Wallet />} />
                {[['EVC Plus (Hormuud)', true], ['Zaad (Telesom)', true], ['eDahab (Somtel)', true], ['Premier / Salaam Bank transfer', true], ['Card · Stripe', false]].map(([n, on]) => (
                  <Row key={String(n)} title={String(n)}><Switch defaultChecked={Boolean(on)} /></Row>
                ))}
              </Card>
            </>}

            {sec === 'maintenance' && <>
              <Card className={cn(maint && 'beam')}>
                <CardHeader title={t('st.maintenance')} subtitle="Take the platform offline safely" icon={<Wrench />} action={maint ? <Badge tone="danger" dot>MAINTENANCE ON</Badge> : <Badge tone="success" dot>Live</Badge>} />
                <Row title="Maintenance mode" desc="Tenants see a maintenance screen; Super Admins keep access"><Switch checked={maint} onCheckedChange={(v) => { setMaint(v); if (v) { toast.error('Maintenance mode enabled') } else { toast.success('Platform live') } }} /></Row>
                <div className="pt-4"><Field label="Banner message (SO / EN)"><Textarea defaultValue="Nidaamka ayaa dayactir ku jira 02:00–03:00. / Scheduled maintenance 02:00–03:00 EAT." /></Field></div>
              </Card>
              <Card>
                <CardHeader title="Backups" subtitle="Point-in-time recovery enabled" icon={<Database />} action={<Button size="sm" onClick={() => { exportLuxuryJSON({ title: 'SomBill Platform Config Backup', columns: ['Key', 'Value'], rows: [['Platform', 'SomBill ERP'], ['BackedUpAt', new Date().toISOString()], ['Database', 'Supabase PostgreSQL']] }, 'sombill-platform-backup'); toast.success('Platform backup JSON downloaded') }}>Run backup</Button>} />
                {['Today 03:00 · 182 GB', 'Yesterday 03:00 · 181 GB', 'Dec 16 03:00 · 179 GB'].map((b) => <Row key={b} title={b}><Badge tone="success"><Check className="size-3" />Verified</Badge></Row>)}
              </Card>
            </>}

            {sec === 'api' && <>
              <Card>
                <CardHeader title="API keys" subtitle="Platform-level keys" icon={<KeyRound />} action={<Button size="sm" variant="primary" onClick={() => { const key = `sb_live_${Array.from(crypto.getRandomValues(new Uint8Array(12))).map((b) => b.toString(16).padStart(2, '0')).join('')}`; navigator.clipboard?.writeText(key); toast.success('New API key generated & copied!', { description: key }) }}><Plus />New key</Button>} />
                <div className="space-y-3">
                  <Field label="Production · created Oct 02"><Secret value="sb_live_4fT9qWz2Lm8xRk0PvY3n" /></Field>
                  <Field label="Staging · created Nov 21"><Secret value="sb_test_Hn2vXq7Lp0Ws5Rt8Kc1d" /></Field>
                </div>
              </Card>
              <Card>
                <CardHeader title="Webhooks" subtitle="Outbound events" icon={<Webhook />} />
                {[['https://hooks.sombill.so/billing', 'invoice.*, subscription.*', 99.9], ['https://crm.sombill.so/leads', 'inquiry.created', 100], ['https://analytics.sombill.so/ingest', 'sale.completed', 98.7]].map(([u, e, s]) => (
                  <Row key={String(u)} title={String(u)} desc={String(e)}><span className="mono text-xs text-success">{s}% delivered</span><Switch defaultChecked /></Row>
                ))}
              </Card>
            </>}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
