import { useState } from 'react'
import { toast } from 'sonner'
import { UserRound, KeyRound, ShieldCheck, Keyboard, Settings2, Check, X, Volume2, Printer, MessageCircle, MonitorSmartphone } from 'lucide-react'
import { Card, CardHeader, PageHeader, Tilt3D } from '@cashier/components/three'
import { Avatar, Badge, Button, Field, Input, Select, Switch } from '@cashier/components/ui/primitives'
import { ShortcutsList } from '@cashier/components/layout/ShortcutsOverlay'
import { useAuth } from '@cashier/store/auth'
import { useUI } from '@cashier/store/ui'
import { usePos } from '@cashier/store/pos'
import { ME, TODAY } from '@cashier/data/cashier'
import { branchName } from '@cashier/data/mock'
import { useT, useL } from '@cashier/i18n'
import { fmtUSD, cn } from '@cashier/lib/utils'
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
  const { shifts, sales } = usePos()
  const [phone, setPhone] = useState(session?.user?.phone || ME.phone)
  const [avatarUrl, setAvatarUrl] = useState<string | null>(session?.user?.avatarUrl ?? null)
  const [saving, setSaving] = useState(false)
  const [newPin, setNewPin] = useState('')
  const [pinBusy, setPinBusy] = useState(false)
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

  const updatePin = async () => {
    if (!/^\d{4,6}$/.test(newPin)) {
      toast.error(L('Geli PIN ah 4–6 lambar', 'Enter a 4–6 digit numeric PIN'))
      return
    }
    setPinBusy(true)
    try {
      await sombillApi.post('/auth/me/pin', { pin: newPin })
      setNewPin('')
      toast.success(L('PIN-ka waa la cusboonaysiiyay', 'POS PIN updated in Supabase'))
    } catch {
      toast.error('Failed to update PIN')
    } finally {
      setPinBusy(false)
    }
  }
  const month = sales.filter((s) => s.date.slice(0, 7) === TODAY.slice(0, 7)).reduce((a, s) => a + s.total, 0)
  const acc = Math.round((shifts.filter((s) => s.variance === 0).length / Math.max(1, shifts.length)) * 100)
  const can = [[L('POS & lacag-qaadasho', 'POS & checkout'), true], [L(`Qiimo-dhimis ilaa ${ME.discountLimit}%`, `Discounts up to ${ME.discountLimit}%`), true], [L('Codsi celin & beddelaad cabbir', 'Return requests & size exchange'), true], [L('Diiwaangelinta macaamiisha', 'Register customers'), true], [L('Arag qiimaha iibsiga (cost)', 'See cost price'), false], [L('Faa\'iidada & warbixinada maaliyadda', 'Profit & financial reports'), false], [L('Kharashaadka & iibsiga', 'Expenses & purchasing'), false], [L('Xisaabaadka, HR & shaqaalaha', 'Accounting, HR & staff'), false]] as const
  return (
    <div className="space-y-5">
      <PageHeader crumbs={['Cashier', t('g.account'), t('nav.profile')]} title={t('nav.profile')} subtitle={L('Akoonkaaga, PIN-ka, ogolaanshaha iyo dookhyada POS-ka.', 'Your account, PIN, permissions and POS preferences.')} icon={<UserRound />} />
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
              <div className="mt-3 flex flex-wrap justify-center gap-2"><Badge tone="info">{t('top.role')}</Badge><Badge tone="brand">{branchName(ME.homeBranch)}</Badge><Badge tone="neutral" className="mono">{ME.id}</Badge></div>
              <div className="mt-6 grid grid-cols-3 gap-2">
                {[[String(shifts.length), L('Shift', 'Shifts')], [`${acc}%`, L('Saxnaan', 'Accuracy')], [fmtUSD(month), L('Bishan', 'This month')]].map(([v, l]) => <div key={l} className="rounded-2xl bg-surface-3 p-3"><div className="mono text-base font-bold">{v}</div><div className="text-[10px] text-muted">{l}</div></div>)}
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
            <Field label={L('Telefoon', 'Phone')}><Input value={phone} onChange={(e) => setPhone(e.target.value)} className="mono" /></Field>
            <Field label={L('Laamaha', 'Branches')}><Input defaultValue={ME.branches.map(branchName).join(' · ')} disabled /></Field>
            <Field label={L('Luqadda', 'Language')}><Select value={lang} onChange={(e) => setLang(e.target.value as 'so' | 'en')}><option value="so">Soomaali</option><option value="en">English</option></Select></Field>
            <Field label={t('top.theme')}><Select value={theme} onChange={(e) => setTheme(e.target.value as 'dark' | 'light')}><option value="dark">Dark</option><option value="light">Light</option></Select></Field>
          </div>
          <div className="mt-5 flex justify-end gap-2">
            <Button onClick={() => setPwOpen(true)}><KeyRound />{L('Beddel Furaha Sirta', 'Change Password')}</Button>
            <Button variant="primary" disabled={saving} onClick={() => void saveProfile()}>{saving ? 'Saving…' : t('c.save')}</Button>
          </div>
        </Card>
        <Card>
          <CardHeader title={L('PIN-ka POS', 'POS PIN')} subtitle={L('Lagu furo shaashadda (F12)', 'Unlocks the terminal (F12)')} icon={<KeyRound />} />
          <div className="space-y-3">
            <Field label={L('PIN cusub (4–6 lambar)', 'New PIN (4–6 digits)')}><Input type="password" inputMode="numeric" maxLength={6} value={newPin} onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))} className="mono tracking-[.5em]" placeholder="••••" /></Field>
            <Button className="w-full" disabled={pinBusy} onClick={() => void updatePin()}><KeyRound />{pinBusy ? 'Saving…' : L('Beddel PIN', 'Change PIN')}</Button>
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
        <Card>
          <CardHeader title={L('Dookhyada POS', 'POS preferences')} icon={<Settings2 />} />
          {[[Volume2, L('Cod marka la scan gareeyo', 'Beep on scan'), true], [Printer, L('Si toos ah u daabac rasiidka', 'Auto-print receipt'), false], [MessageCircle, L('WhatsApp toos ah (macmiil leh tel)', 'Auto WhatsApp (if phone)'), true], [MonitorSmartphone, L('Shaashadda macmiilka', 'Customer display'), true]].map(([I, l, on]) => { const Icon = I as typeof Volume2; return <div key={String(l)} className="flex items-center gap-3 border-b border-line py-3 last:border-0"><Icon className="size-4 text-accent" /><span className="flex-1 text-sm">{String(l)}</span><Switch defaultChecked={Boolean(on)} /></div> })}
        </Card>
      </div>
      <ChangePasswordModal open={pwOpen} onClose={() => setPwOpen(false)} />
    </div>
  )
}
