import { useState } from 'react'
import { toast } from 'sonner'
import { Fingerprint, KeyRound, Laptop, LogOut, Smartphone, UserRound, ShieldCheck } from 'lucide-react'
import { Card, CardHeader, PageHeader, Tilt3D } from '@manager/components/three'
import { Avatar, Badge, Button, Field, Input, Select, Switch } from '@manager/components/ui/primitives'
import { useAuth } from '@manager/store/auth'
import { useUI } from '@manager/store/ui'
import { useT, useL } from '@manager/i18n'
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
  const [fullName, setFullName] = useState(session?.user?.name || user.name)
  const [phone, setPhone] = useState(session?.user?.phone || '+252 63 848 6667')
  const [avatarUrl, setAvatarUrl] = useState<string | null>(session?.user?.avatarUrl ?? null)
  const [saving, setSaving] = useState(false)
  const [pwOpen, setPwOpen] = useState(false)
  const revokeOthers = async () => {
    try {
      const res = await sombillApi.post<{ revoked: number }>('/auth/sessions/revoke-others', {})
      toast.success(L(`Waa laga saaray ${res.revoked} fadhi oo kale`, `Signed out ${res.revoked} other active session${res.revoked === 1 ? '' : 's'}`))
    } catch {
      toast.error('Failed to revoke other sessions')
    }
  }

  const saveProfile = async () => {
    setSaving(true)
    try {
      const res = await sombillApi.patch<{ user: NonNullable<typeof session>['user'] }>('/auth/me', {
        name: fullName.trim() || user.name,
        phone: phone.trim(),
        avatarUrl,
      })
      if (session) {
        setSession({ ...session, user: { ...session.user, ...res.user, avatarUrl } })
      }
      toast.success(L('Waa la kaydiyay', 'Saved to Supabase'))
    } catch {
      toast.error('Failed to update profile')
    } finally {
      setSaving(false)
    }
  }
  return (
    <div className="space-y-5">
      <PageHeader crumbs={['Manager', t('g.account'), t('nav.profile')]} title={t('nav.profile')} subtitle={L('Akoonkaaga, amniga iyo fadhiyada firfircoon.', 'Your account, security and active sessions.')} icon={<UserRound />} />
      <div className="grid gap-5 xl:grid-cols-3">
        <Tilt3D max={7}>
          <div className="slab beam relative h-full overflow-hidden !p-0 text-center">
            <div className="h-28 bg-brand-gradient" />
            <div className="-mt-14 flex justify-center">
              <div className="relative">
                {avatarUrl ? (
                  <img src={avatarUrl} alt={fullName} className="size-[108px] rounded-[30px] object-cover ring-4 ring-bg" />
                ) : (
                  <Avatar name={fullName} hue={user.avatarHue} size={108} className="!rounded-[30px] ring-4 ring-bg" />
                )}
              </div>
            </div>
            <div className="p-6">
              <h2 className="font-display text-2xl font-bold">{user.name}</h2>
              <div className="mono text-sm text-muted">{user.email}</div>
              <div className="mt-3 flex justify-center gap-2"><Badge tone="brand">{t('top.role')}</Badge><Badge tone="success" dot>2FA on</Badge></div>
              <div className="mt-6 grid grid-cols-3 gap-2">
                {[['4', L('Laamo','Branches')], ['18', L('Shaqaale','Staff')], ['7y', L('Xubin','Member')]].map(([v, l]) => <div key={l} className="rounded-2xl bg-surface-3 p-3"><div className="mono text-lg font-bold">{v}</div><div className="text-[10px] text-muted">{l}</div></div>)}
              </div>
            </div>
          </div>
        </Tilt3D>
        <Card className="xl:col-span-2">
          <CardHeader title={L('Xogta shakhsiga','Personal details')} icon={<UserRound />} />
          <div className="mb-4">
            <ImageUploadField label={L('Sawirka Profile-ka', 'Profile Photo')} value={avatarUrl} onChange={setAvatarUrl} shape="circle" />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label={L('Magaca buuxa','Full name')}><Input value={fullName} onChange={(e) => setFullName(e.target.value)} /></Field>
            <Field label="Email"><Input defaultValue={user.email} disabled /></Field>
            <Field label={L('Telefoon','Phone')}><Input value={phone} onChange={(e) => setPhone(e.target.value)} className="mono" /></Field>
            <Field label={L('Jagada','Title')}><Input defaultValue="Owner & General Manager" /></Field>
            <Field label={L('Luqadda','Language')}><Select value={lang} onChange={(e) => setLang(e.target.value as 'so' | 'en')}><option value="so">Soomaali</option><option value="en">English</option></Select></Field>
            <Field label={t('top.theme')}><Select value={theme} onChange={(e) => setTheme(e.target.value as 'dark' | 'light')}><option value="dark">Dark</option><option value="light">Light</option></Select></Field>
          </div>
          <div className="mt-5 flex justify-end"><Button variant="primary" disabled={saving} onClick={() => void saveProfile()}>{saving ? 'Saving…' : t('c.save')}</Button></div>
        </Card>
        <Card>
          <CardHeader title={L('Amniga','Security')} icon={<ShieldCheck />} />
          {[[Fingerprint, 'Passkey (Touch ID)', true], [Smartphone, 'Authenticator app', true], [KeyRound, 'Recovery codes', false]].map(([I, l, on]) => {
            const Icon = I as typeof Fingerprint
            return <div key={String(l)} className="flex items-center gap-3 border-b border-line py-3 last:border-0"><Icon className="size-4 text-accent" /><span className="flex-1 text-sm">{String(l)}</span><Switch defaultChecked={Boolean(on)} /></div>
          })}
          <Button className="mt-4 w-full" onClick={() => setPwOpen(true)}><KeyRound />Change password</Button>
        </Card>
        <Card className="xl:col-span-2">
          <CardHeader title={L('Fadhiyada firfircoon','Active sessions')} icon={<Laptop />} action={<Button size="sm" variant="danger" onClick={() => void revokeOthers()}><LogOut />Sign out others</Button>} />
          {[[Laptop, 'Chrome · Windows 11', 'Mogadishu · 197.220.84.12', 'This device'], [Smartphone, 'Safari · iPhone 16', 'Mogadishu · 41.78.73.4', '2h ago'], [Laptop, 'Edge · Windows', 'Nairobi · 102.68.1.9', '3d ago']].map(([I, d, loc, when]) => {
            const Icon = I as typeof Laptop
            return (
              <div key={String(d)} className="flex items-center gap-4 border-b border-line py-3 last:border-0">
                <div className="cube c-info size-10"><Icon className="size-5" /></div>
                <div className="flex-1"><div className="text-sm font-semibold">{String(d)}</div><div className="mono text-xs text-muted">{String(loc)}</div></div>
                {when === 'This device' ? <Badge tone="success" dot>{String(when)}</Badge> : <span className="text-xs text-muted">{String(when)}</span>}
              </div>
            )
          })}
        </Card>
      </div>
      <ChangePasswordModal open={pwOpen} onClose={() => setPwOpen(false)} />
    </div>
  )
}
