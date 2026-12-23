import { useState } from 'react'
import { toast } from 'sonner'
import { UserRound, ShieldCheck, Keyboard, Settings2, Check, X, BellRing, FileText, Award, Lock, Calculator } from 'lucide-react'
import { Card, CardHeader, PageHeader, Tilt3D } from '@accountant/components/three'
import { Avatar, Badge, Button, Field, Input, Select, Switch } from '@accountant/components/ui/primitives'
import { ShortcutsList } from '@accountant/components/layout/ShortcutsOverlay'
import { useAuth } from '@accountant/store/auth'
import { useUI } from '@accountant/store/ui'
import { useAcct } from '@accountant/store/acct'
import { ME } from '@accountant/data/acct'
import { useT, useL } from '@accountant/i18n'
import { fmtUSD, cn } from '@accountant/lib/utils'
import { useSession } from '@/stores/session'
import { sombillApi } from '@/lib/sombill-api'
import { ImageUploadField } from '@/components/shared/ImageUploadField'
import { ChangePasswordModal } from '@/components/auth/ChangePasswordModal'

export default function ProfilePage() {
  const t = useT()
  const L = useL()
  const user = useAuth((s) => s.user)!
  const { session, setSession } = useSession()
  const { lang, setLang, theme, setTheme } = useUI()
  const { journals, shifts, expenses } = useAcct()
  const [phone, setPhone] = useState(session?.user?.phone || ME.phone)
  const [avatarUrl, setAvatarUrl] = useState<string | null>(session?.user?.avatarUrl ?? null)
  const [saving, setSaving] = useState(false)
  const [pwOpen, setPwOpen] = useState(false)

  const saveProfile = async () => {
    setSaving(true)
    try {
      const res = await sombillApi.patch<{ user: NonNullable<typeof session>['user'] }>('/auth/me', { phone: phone.trim(), avatarUrl })
      if (session) setSession({ ...session, user: { ...session.user, ...res.user, avatarUrl } })
      toast.success(L('Waa la kaydiyay', 'Profile saved to Supabase'))
    } catch {
      toast.error('Failed to save profile')
    } finally {
      setSaving(false)
    }
  }
  const mine = journals.filter((j) => j.by === ME.name).length
  const can = [
    [L('Samee & dhaji journal-yo', 'Create & post journal entries'), true],
    [L(`Ansixi journal ilaa ${fmtUSD(ME.journalApproveUpTo)}`, `Approve journals up to ${fmtUSD(ME.journalApproveUpTo)}`), true],
    [L(`Ansixi kharash ilaa ${fmtUSD(ME.expenseApproveUpTo)}`, `Approve expenses up to ${fmtUSD(ME.expenseApproveUpTo)}`), true],
    [L('Isku-dheelitir bangi, EVC & shift-yada POS', 'Reconcile banks, EVC & POS shifts'), true],
    [L('Diyaari & bixi mushaharka', 'Prepare & pay payroll'), true],
    [L('Warbixinada maaliyadda & dhoofinta', 'Financial statements & exports'), true],
    [L('POS / iibinta macaamiisha', 'POS / selling to customers'), false],
    [L('Wax ka beddel alaabta & stock-ga', 'Edit products & stock'), false],
    [L('Maamul shaqaalaha & ogolaanshaha', 'Manage staff & permissions'), false],
  ] as const
  return (
    <div className="space-y-5">
      <PageHeader crumbs={[L('Xisaabiye', 'Accountant'), t('g.account'), t('nav.profile')]} title={t('nav.profile')} subtitle={L('Akoonkaaga, ogolaanshaha, amniga iyo dookhyada.', 'Your account, permissions, security and preferences.')} icon={<UserRound />} />
      <div className="grid gap-5 xl:grid-cols-3">
        <Tilt3D max={7}>
          <div className="slab beam relative h-full overflow-hidden !p-0 text-center">
            <div className="h-28 bg-brand-gradient" />
            <div className="-mt-14 flex justify-center">
              <div className="relative">
                {avatarUrl ? (
                  <img src={avatarUrl} alt={user.name} className="size-[108px] rounded-[30px] object-cover ring-4 ring-bg" />
                ) : (
                  <Avatar name={user.name} hue={user.avatarHue} size={108} className="!rounded-[30px] ring-4 ring-bg" />
                )}
              </div>
            </div>
            <div className="p-6">
              <h2 className="font-display text-2xl font-bold">{user.name}</h2>
              <div className="mono text-sm text-muted">{user.email}</div>
              <div className="mt-3 flex flex-wrap justify-center gap-2"><Badge tone="violet">{t('top.role')}</Badge><Badge tone="brand">{ME.code}</Badge><Badge tone="neutral"><Award className="size-3" />{ME.cpa}</Badge></div>
              <div className="mt-6 grid grid-cols-3 gap-2">
                {[[String(mine), L('Journal-yo', 'Journals')], [String(shifts.filter((x) => x.status === 'approved').length), L('Shift la hubiyay', 'Shifts OK')], [String(expenses.filter((e) => e.receipt === 'verified').length), L('Rasiidh', 'Receipts')]].map(([v, l]) => <div key={l} className="rounded-2xl bg-surface-3 p-3"><div className="mono text-base font-bold">{v}</div><div className="text-[10px] text-muted">{l}</div></div>)}
              </div>
            </div>
          </div>
        </Tilt3D>
        <Card className="xl:col-span-2">
          <CardHeader title={L('Xogta shakhsiga', 'Personal details')} icon={<UserRound />} />
          <div className="mb-4">
            <ImageUploadField label={L('Sawirka Profile-ka', 'Profile Photo')} value={avatarUrl} onChange={setAvatarUrl} shape="circle" />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label={L('Magaca buuxa', 'Full name')} hint={L('Waxaa beddeli kara maamulaha', 'Only your manager can change this')}><Input defaultValue={user.name} disabled /></Field>
            <Field label="Email"><Input defaultValue={user.email} disabled /></Field>
            <Field label={L('Telefoon / WhatsApp', 'Phone / WhatsApp')}><Input value={phone} onChange={(e) => setPhone(e.target.value)} className="mono" /></Field>
            <Field label={L('Xadka', 'Scope')}><Input defaultValue={L('Dhammaan laamaha (isku-dar) · USD + SOS', 'All branches (consolidated) · USD + SOS')} disabled /></Field>
            <Field label={L('Luqadda', 'Language')}><Select value={lang} onChange={(e) => setLang(e.target.value as 'so' | 'en')}><option value="so">Soomaali</option><option value="en">English</option></Select></Field>
            <Field label={t('top.theme')}><Select value={theme} onChange={(e) => setTheme(e.target.value as 'dark' | 'light')}><option value="dark">Dark</option><option value="light">Light</option></Select></Field>
          </div>
          <div className="mt-5 flex justify-end"><Button variant="primary" disabled={saving} onClick={() => void saveProfile()}>{saving ? 'Saving…' : t('c.save')}</Button></div>
        </Card>
        <Card>
          <CardHeader title={L('Amniga', 'Security')} subtitle={L('Furaha sirta & 2FA', 'Password & 2FA')} icon={<Lock />} />
          <div className="space-y-3">
            <Button className="w-full" variant="primary" onClick={() => setPwOpen(true)}><Lock />{L('Beddel Furaha Sirta', 'Change Password')}</Button>
            <div className="flex items-center justify-between rounded-xl bg-surface-3 p-3 text-sm"><span>2FA (SMS)</span><Switch defaultChecked /></div>
          </div>
        </Card>
        <Card className="xl:col-span-2">
          <CardHeader title={L('Ogolaanshahayga', 'My permissions')} subtitle={L('Waxaa dejiyay maamulaha — Staff & Permissions', 'Set by your manager — Staff & Permissions')} icon={<ShieldCheck />} />
          <div className="grid gap-2 sm:grid-cols-2">
            {can.map(([l, ok]) => <div key={l} className={cn('flex items-center gap-3 rounded-xl border p-2.5 text-sm', ok ? 'border-success/25 bg-success/5' : 'border-line bg-surface-3 text-muted')}><span className={cn('grid size-6 place-items-center rounded-lg', ok ? 'bg-success/20 text-success' : 'bg-danger/15 text-danger')}>{ok ? <Check className="size-3.5" /> : <X className="size-3.5" />}</span>{l}</div>)}
          </div>
        </Card>
        <Card className="xl:col-span-2" id="shortcuts">
          <CardHeader title={L('Furayaasha kiiboodhka', 'Keyboard shortcuts')} icon={<Keyboard />} />
          <ShortcutsList />
        </Card>
        <Card id="prefs">
          <CardHeader title={L('Dookhyada', 'Preferences')} icon={<Settings2 />} />
          {[[BellRing, L('Ogeysii farqiga shift > $10', 'Alert on shift variance > $10'), true], [Calculator, L('Auto-match bangiga (≥ 95% kalsooni)', 'Auto-match bank lines (≥ 95% confidence)'), true], [FileText, L('Warbixinada ku daabac Soomaali', 'Print statements in Somali'), false], [BellRing, L('Xasuusin biilasha 7 maalmood kahor', 'Supplier bill reminders 7 days ahead'), true]].map(([I, l, on]) => { const Icon = I as typeof BellRing; return <div key={String(l)} className="flex items-center gap-3 border-b border-line py-3 last:border-0"><Icon className="size-4 text-accent" /><span className="flex-1 text-sm">{String(l)}</span><Switch defaultChecked={Boolean(on)} /></div> })}
        </Card>
      </div>
      <ChangePasswordModal open={pwOpen} onClose={() => setPwOpen(false)} />
    </div>
  )
}
