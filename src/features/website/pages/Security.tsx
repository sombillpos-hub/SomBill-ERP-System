import * as React from 'react'
import { motion } from 'framer-motion'
import { Check, Download, Fingerprint, KeyRound, Lock, ShieldCheck, Server, Eye, FileLock2, Users } from 'lucide-react'
import { toast } from 'sonner'
import { useL } from '@website/i18n'
import { exportLuxuryPDF } from '@/lib/export-engine'
import { useUI } from '@website/store/ui'
import { SECURITY } from '@website/data/site'
import { Reveal, StaggerContainer, StaggerItem } from '@website/components/web/motion'
import { Vault } from '@website/components/web/visuals'
import { PageHero, Wrap, SectionTitle, Cta } from '@website/components/web/kit'

const LAYERS = [
  { icon: Fingerprint, so: 'Aqoonsi', en: 'Identity', d: { so: 'OTP, PIN khasnaji, Face ID app-ka', en: 'OTP, cashier PINs, Face ID on mobile' } },
  { icon: Users, so: 'Ogolaansho', en: 'Permissions', d: { so: '6 door + xad ansixin $', en: '6 roles + $ approval limits' } },
  { icon: Lock, so: 'Qarin', en: 'Encryption', d: { so: 'TLS 1.3 socod · AES-256 kayd', en: 'TLS 1.3 in transit · AES-256 at rest' } },
  { icon: Server, so: 'Kala-saar', en: 'Isolation', d: { so: 'Row-Level Security shirkad kasta', en: 'Row-level security per tenant' } },
  { icon: Eye, so: 'Raadraac', en: 'Audit', d: { so: 'Ficil kasta: yaa, goorma, xaggee', en: 'Every action: who, when, where' } },
]

export default function SecurityPage() {
  const L = useL()
  const lang = useUI((s) => s.lang)
  const [layer, setLayer] = React.useState(0)
  return (
    <>
      <PageHero
        index="08"
        crumbs={[{ label: L('Amniga', 'Security') }]}
        kicker={L('Xarunta kalsoonida', 'Trust center')}
        title={<>{L('Xogtaadu waa', 'Your data is')}<br /><span className="x-grad-text">{L('qasnad xidhan.', 'a locked vault.')}</span></>}
        sub={L('Shan lakab oo ilaalin ah oo u dhexeeya ganacsigaaga iyo qof kasta oo aan loo oggolayn.', 'Five layers of protection between your business and anyone who shouldn\'t be there.')}
        actions={<><Cta to="/register"><ShieldCheck className="size-4" />{L('Bilow si ammaan ah', 'Start securely')}</Cta><button onClick={() => { void exportLuxuryPDF({ title: 'SomBill ERP Security & Compliance Whitepaper', subtitle: 'Multi-Tenant Isolation · Supabase PostgreSQL · Per-Tab Auth · Audit Trail', columns: ['Control', 'Implementation', 'Status'], rows: [['Tenant Isolation', 'Strict org_id + branch_id JWT & DB scoping', 'Enforced'], ['Session Security', 'Per-Tab sessionStorage + IdleLockGuard + 8-Digit OTP', 'Active'], ['Data Recovery', 'Soft-Delete Recycle Bin + Point-in-Time Backups', 'Active'], ['Encryption', 'TLS 1.3 in transit · scrypt password/PIN hashing', 'Active']] }, 'SomBill-ERP-Security-Whitepaper'); toast.success(L('Warqadda amniga PDF waa la soo dejiyay', 'Security whitepaper PDF downloaded')) }} className="x-btn-ghost h-12 cursor-pointer rounded-2xl px-5"><Download className="size-4" />{L('Warqadda amniga', 'Security whitepaper')}</button></>}
        aside={<div className="grid place-items-center"><Vault /></div>}
      />
      <Wrap className="!pt-0">
        <SectionTitle kicker={L('Lakabyada', 'The layers')} title={L('Ilaalin lakab-lakab ah', 'Defence in depth')} />
        <div className="grid items-center gap-10 lg:grid-cols-[1fr_1fr]">
          <div className="relative mx-auto h-[380px] w-full max-w-[460px]" style={{ perspective: 1000 }}>
            {LAYERS.map((l, i) => (
              <motion.button key={l.en} onMouseEnter={() => setLayer(i)} onClick={() => setLayer(i)}
                animate={{ y: i * 58 - (layer === i ? 14 : 0), rotateX: 58, z: layer === i ? 40 : 0, scale: layer === i ? 1.04 : 1 }}
                transition={{ type: 'spring', stiffness: 200, damping: 20 }}
                className="absolute inset-x-0 top-0 flex h-36 cursor-pointer items-center justify-center gap-3 rounded-[28px] border font-display text-xl font-bold"
                style={{ zIndex: 10 - i, transformStyle: 'preserve-3d', borderColor: layer === i ? 'transparent' : 'var(--line-strong)', background: layer === i ? 'linear-gradient(135deg,#BC0007,#E94312 60%,#FC8321)' : 'var(--surface-2)', color: layer === i ? '#fff' : 'var(--fg-2)', boxShadow: layer === i ? '0 3px 0 #7f0005, 0 30px 60px -20px rgba(188,0,7,.8)' : '0 3px 0 var(--slab-edge-2)' }}>
                <l.icon className="size-6" />{lang === 'so' ? l.so : l.en}
              </motion.button>
            ))}
          </div>
          <motion.div key={layer} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="x-panel p-8">
            <div className="x-mono text-xs text-muted">{L('Lakab', 'Layer')} {layer + 1} / {LAYERS.length}</div>
            <div className="mt-3 flex items-center gap-3"><span className="x-ico">{React.createElement(LAYERS[layer]!.icon)}</span><h3 className="font-display text-3xl font-black">{lang === 'so' ? LAYERS[layer]!.so : LAYERS[layer]!.en}</h3></div>
            <p className="mt-4 text-lg text-fg-2">{LAYERS[layer]!.d[lang]}</p>
            <div className="mt-6 flex gap-1.5">{LAYERS.map((_, i) => <button key={i} onClick={() => setLayer(i)} aria-label={`Layer ${i + 1}`} className="h-1.5 flex-1 cursor-pointer rounded-full" style={{ background: i <= layer ? 'linear-gradient(90deg,#BC0007,#FC8321)' : 'var(--surface-3)' }} />)}</div>
          </motion.div>
        </div>
      </Wrap>
      <Wrap>
        <StaggerContainer className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SECURITY.map((s) => (
            <StaggerItem key={s.code} className="x-panel x-panel-hover p-6">
              <span className="x-ico"><s.icon /></span>
              <div className="mt-4 font-display text-lg font-bold">{s.title[lang]}</div>
              <p className="mt-1 text-sm text-muted">{s.desc[lang]}</p>
              <div className="x-mono mt-4 text-[11px] text-accent">{s.code}</div>
            </StaggerItem>
          ))}
          <StaggerItem className="x-panel p-6">
            <span className="x-ico"><FileLock2 /></span>
            <div className="mt-4 font-display text-lg font-bold">{L('Xogtaadu adiga ayay leedahay', 'You own your data')}</div>
            <ul className="mt-3 space-y-1.5 text-sm text-fg-2">
              {[L('Dhoofi wax kasta wakhti kasta', 'Export everything, anytime'), L('Ma iibinno xogtaada', 'We never sell your data'), L('Tirtir akoonka — 30 maalmood', 'Account deletion within 30 days')].map((x) => <li key={x} className="flex gap-2"><Check className="mt-0.5 size-4 text-success" />{x}</li>)}
            </ul>
          </StaggerItem>
        </StaggerContainer>
      </Wrap>
      <Wrap>
        <Reveal className="x-panel grid gap-6 p-8 md:grid-cols-[1fr_auto] md:items-center">
          <div className="flex items-start gap-4"><span className="x-ico"><KeyRound /></span><div><div className="font-display text-xl font-bold">{L('Ma heshay dhibaato amni?', 'Found a security issue?')}</div><p className="text-sm text-muted">{L('Si mas\'uuliyad leh noogu soo sheeg: security@sombill.so — 24 saacadood gudahood ayaan kuu jawaabnaa.', 'Report it responsibly to security@sombill.so — we reply within 24 hours.')}</p></div></div>
          <a href="mailto:security@sombill.so" className="btn-3d inline-flex h-12 items-center gap-2 rounded-2xl px-6 text-sm font-bold">security@sombill.so</a>
        </Reveal>
      </Wrap>
    </>
  )
}
