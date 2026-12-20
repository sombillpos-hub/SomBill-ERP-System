import * as React from 'react'
import { useNavigate } from 'react-router'
import { Moon, Sun, Languages, ScanFace, KeyRound, Smartphone, LogOut, Store, Bell, BarChart3, Siren, ChevronRight, Crown, HelpCircle } from 'lucide-react'
import { toast } from 'sonner'
import { useL } from '@mobile/i18n'
import { useUI } from '@mobile/store/ui'
import { useApp } from '@mobile/store/app'
import { OWNER, BUSINESS, branches } from '@mobile/data/mobile'
import { Avatar, Switch } from '@mobile/components/ui/primitives'
import { Section, Segmented, Sheet, Row } from '@mobile/components/mobile/bits'

export default function ProfilePage() {
  const L = useL()
  const nav = useNavigate()
  const theme = useUI((s) => s.theme)
  const setTheme = useUI((s) => s.setTheme)
  const lang = useUI((s) => s.lang)
  const setLang = useUI((s) => s.setLang)
  const faceId = useApp((s) => s.faceId)
  const setFaceId = useApp((s) => s.setFaceId)
  const prefs = useApp((s) => s.prefs)
  const setPref = useApp((s) => s.setPref)
  const logout = useApp((s) => s.logout)
  const [devices, setDevices] = React.useState(false)
  const ico = (I: typeof Moon, tone = '') => <span className={`cube size-9 shrink-0 !rounded-xl [&_svg]:size-4 ${tone}`}><I /></span>
  return (
    <div>
      <div className="slab relative overflow-hidden !rounded-[28px] p-5 text-center">
        <div className="absolute inset-x-0 top-0 h-24 bg-brand-gradient opacity-90" />
        <div className="absolute inset-x-0 top-0 h-24 dotgrid opacity-30" />
        <div className="relative mt-6 flex justify-center"><Avatar name={OWNER.name} hue={OWNER.hue} size={92} className="!rounded-[28px] ring-4 ring-surface-2" /></div>
        <h1 className="relative mt-3 font-display text-xl font-black">{OWNER.name}</h1>
        <p className="relative flex items-center justify-center gap-1.5 text-xs font-bold text-accent"><Crown className="size-3.5" />{L('Mulkiilaha', 'Owner')} · {BUSINESS.name}</p>
        <div className="relative mt-4 grid grid-cols-3 gap-2 text-center">
          {[[String(branches.length), L('Laamood', 'Branches')], ['28', L('Shaqaale', 'Staff')], ['Pro', L('Qorshe', 'Plan')]].map(([a, b]) => <div key={b} className="rounded-2xl bg-surface-3 py-2"><div className="mono text-lg font-black">{a}</div><div className="text-[10px] font-semibold text-muted">{b}</div></div>)}
        </div>
      </div>

      <Section title={L('Muuqaalka', 'Appearance')}>
        <div className="space-y-2.5">
          <Segmented id="th" value={theme} onChange={setTheme} items={[{ v: 'dark', label: <><Moon />{L('Mugdi', 'Dark')}</> }, { v: 'light', label: <><Sun />{L('Iftiin', 'Light')}</> }]} />
          <Segmented id="lg" value={lang} onChange={setLang} items={[{ v: 'so', label: <><Languages />Soomaali</> }, { v: 'en', label: <><Languages />English</> }]} />
        </div>
      </Section>

      <Section title={L('Ogeysiisyada push', 'Push notifications')}>
        <div className="slab divide-y divide-line overflow-hidden !rounded-[22px]">
          {[['bigSale', L('Iib weyn (> $1,000)', 'Big sales (> $1,000)')], ['approvals', L('Codsiyada ansixinta', 'Approval requests')], ['cash', L('Farqiga khasnadda', 'Cash variance')], ['stock', L('Kayd yaraaday / dhammaaday', 'Low / out of stock')], ['daily', L('Soo koobid maalinle 21:00', 'Daily summary 9 PM')], ['quiet', L('Aamusnaan 23:00 – 06:00', 'Quiet hours 11 PM – 6 AM')]].map(([k2, l]) => (
            <Row key={k2} icon={ico(k2 === 'quiet' ? Moon : Bell, k2 === 'cash' ? 'c-danger' : k2 === 'quiet' ? 'c-violet' : '')} title={l} right={<Switch checked={prefs[k2!]} onCheckedChange={(v) => setPref(k2!, v)} />} />
          ))}
        </div>
      </Section>

      <Section title={L('Amniga', 'Security')}>
        <div className="slab divide-y divide-line overflow-hidden !rounded-[22px]">
          <Row icon={ico(ScanFace, 'c-success')} title="Face ID" sub={L('Gal & ansixi adigoo wejigaaga isticmaalaya', 'Sign in & approve with your face')} right={<Switch checked={faceId} onCheckedChange={setFaceId} />} />
          <Row icon={ico(KeyRound, 'c-warning')} title={L('Beddel PIN-ka', 'Change PIN')} sub="••••" onClick={() => toast(L('PIN cusub geli', 'Enter a new PIN'))} right={<ChevronRight className="size-4 text-muted" />} />
          <Row icon={ico(Smartphone, 'c-info')} title={L('Qalabka xiran', 'Signed-in devices')} sub="iPhone 16 Pro · Samsung A55 · Web" onClick={() => setDevices(true)} right={<ChevronRight className="size-4 text-muted" />} />
        </div>
      </Section>

      <Section title={L('Gaaban', 'Shortcuts')}>
        <div className="slab divide-y divide-line overflow-hidden !rounded-[22px]">
          <Row icon={ico(Siren, 'c-danger')} title={L('Digniinaha', 'Alerts')} onClick={() => nav('/mobile/alerts')} right={<ChevronRight className="size-4 text-muted" />} />
          <Row icon={ico(BarChart3, 'c-violet')} title={L('Warbixinnada', 'Reports')} onClick={() => nav('/mobile/reports')} right={<ChevronRight className="size-4 text-muted" />} />
          <Row icon={ico(Store)} title={L('Laanta caadiga ah', 'Default branch')} sub={L('Dhammaan laamaha', 'All branches')} right={<ChevronRight className="size-4 text-muted" />} />
          <Row icon={ico(HelpCircle, 'c-info')} title={L('Caawimaad & WhatsApp support', 'Help & WhatsApp support')} sub="+252 61 555 0100" onClick={() => toast(L('Taageerada SomBill', 'SomBill support'), { description: '+252 61 555 0100' })} right={<ChevronRight className="size-4 text-muted" />} />
        </div>
      </Section>

      <button onClick={() => { logout(); nav('/mobile/login') }} className="mt-6 flex h-13 w-full items-center justify-center gap-2 rounded-2xl border border-danger/40 bg-danger/10 py-3.5 text-sm font-bold text-danger cursor-pointer"><LogOut className="size-4" />{L('Ka bax', 'Sign out')}</button>
      <p className="mt-4 text-center text-[11px] text-muted">SomBill Owner v1.0.0 · Trusted Hospitality Partner</p>

      <Sheet open={devices} onClose={() => setDevices(false)} title={L('Qalabka xiran', 'Signed-in devices')} icon={<Smartphone />}>
        <div className="slab-flat divide-y divide-line">
          {[['iPhone 16 Pro', L('Kan · Muqdisho', 'This device · Mogadishu'), true], ['Samsung Galaxy A55', L('Shalay · Hargeysa', 'Yesterday · Hargeisa'), false], ['Chrome · Windows', L('3 maalmood · Muqdisho', '3 days ago · Mogadishu'), false]].map(([n, s, me]) => (
            <Row key={n as string} icon={<Smartphone className="size-5 text-accent" />} title={n} sub={s} right={me ? <span className="text-[10px] font-bold text-success">{L('KAN', 'THIS')}</span> : <button onClick={() => toast.success(L('Waa laga saaray', 'Signed out'), { description: n as string })} className="text-xs font-bold text-danger cursor-pointer">{L('Ka saar', 'Remove')}</button>} />
          ))}
        </div>
      </Sheet>
    </div>
  )
}
