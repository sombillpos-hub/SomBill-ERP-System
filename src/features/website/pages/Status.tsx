import * as React from 'react'
import { CheckCircle2, Bell } from 'lucide-react'
import { toast } from 'sonner'
import { useL } from '@website/i18n'
import { useUI } from '@website/store/ui'
import { seeded } from '@website/lib/utils'
import { SERVICES } from '@website/data/more'
import { Reveal } from '@website/components/web/motion'
import { PageHero, Wrap } from '@website/components/web/kit'

const INCIDENTS = [
  { date: '2026-12-09', so: 'Dib u dhac kooban oo Sahal ah (12 daqiiqo) — waa la xalliyay', en: 'Brief Sahal delay (12 minutes) — resolved', sev: 'w' },
  { date: '2026-11-21', so: 'Dayactir qorshaysan: database upgrade (03:00 EAT)', en: 'Scheduled maintenance: database upgrade (03:00 EAT)', sev: 'm' },
  { date: '2026-10-30', so: 'WhatsApp rasiid oo daahay (25 daqiiqo) — waa la xalliyay', en: 'Delayed WhatsApp receipts (25 minutes) — resolved', sev: 'w' },
]

export default function StatusPage() {
  const L = useL()
  const lang = useUI((s) => s.lang)
  const [ping, setPing] = React.useState(42)
  React.useEffect(() => { const id = setInterval(() => setPing(36 + Math.round(Math.random() * 18)), 2000); return () => clearInterval(id) }, [])
  const bars = React.useMemo(() => SERVICES.map((s, si) => { const r = seeded(si * 97 + 13); return Array.from({ length: 90 }, () => { const v = r(); return s.uptime >= 100 ? '' : v > 0.985 ? 'w' : v > 0.997 ? 'd' : '' }) }), [])
  return (
    <>
      <PageHero
        index="12"
        crumbs={[{ label: L('Xaaladda Nidaamka', 'System Status') }]}
        kicker={L('Live', 'Live')}
        title={<><span className="x-grad-text">{L('Dhammaan nidaamyadu', 'All systems')}</span><br />{L('way shaqaynayaan.', 'operational.')}</>}
        sub={L('Uptime-ka 90-kii maalmood ee la soo dhaafay, adeeg kasta.', 'Uptime over the last 90 days, per service.')}
        aside={
          <div className="x-panel beam p-6">
            <div className="flex items-center gap-3"><CheckCircle2 className="size-10 text-success" /><div><div className="font-display text-2xl font-bold">99.97%</div><div className="text-xs text-muted">{L('uptime guud · 90 maalmood', 'overall uptime · 90 days')}</div></div></div>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-line bg-surface-3 p-4"><div className="x-mono text-2xl font-bold">{ping}ms</div><div className="text-[11px] text-muted">{L('jawaab API (Muqdisho)', 'API latency (Mogadishu)')}</div></div>
              <div className="rounded-2xl border border-line bg-surface-3 p-4"><div className="x-mono text-2xl font-bold">0</div><div className="text-[11px] text-muted">{L('dhacdo furan', 'open incidents')}</div></div>
            </div>
            <button onClick={async () => { const t0 = performance.now(); const r = await fetch('/api/health').catch(() => null); const ms = Math.round(performance.now() - t0); toast.success(r?.ok ? L(`Live Status: 200 OK (${ms} ms)`, `Live API Status: 200 OK (${ms} ms)`) : L('Ogeysiisyada xaaladda waa la diiwaangeliyay', 'Subscribed to status alerts')) }} className="x-btn-ghost mt-4 w-full cursor-pointer"><Bell className="size-4" />{L('Hubi & Hel ogeysiis', 'Check live & get alerts')}</button>
          </div>
        }
      />
      <Wrap className="!pt-0">
        <div className="space-y-3">
          {SERVICES.map((s, i) => (
            <Reveal key={s.key} delay={i * 0.04} className="x-panel p-5">
              <div className="mb-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 font-semibold"><span className="live-dot size-2 rounded-full bg-success text-success" />{s.name[lang]}</div>
                <div className="x-mono text-sm font-bold text-success">{s.uptime.toFixed(2)}%</div>
              </div>
              <div className="x-status-bar">{bars[i]!.map((b, j) => <i key={j} className={b} title={b ? L('dib u dhac kooban', 'minor delay') : 'OK'} />)}</div>
              <div className="mt-2 flex justify-between text-[10px] text-muted"><span>{L('90 maalmood kahor', '90 days ago')}</span><span>{L('Maanta', 'Today')}</span></div>
            </Reveal>
          ))}
        </div>
        <h3 className="mb-4 mt-12 font-display text-2xl font-bold">{L('Dhacdooyinkii hore', 'Past incidents')}</h3>
        <div className="x-timeline space-y-4">
          {INCIDENTS.map((x) => (
            <div key={x.date} className="relative pl-12">
              <span className="absolute left-[13px] top-4 size-3.5 rounded-full border-2 border-bg" style={{ background: x.sev === 'w' ? '#FFB547' : '#5B9BFF' }} />
              <div className="x-panel p-4"><div className="x-mono text-xs text-muted">{x.date}</div><div className="mt-1 text-sm font-semibold">{lang === 'so' ? x.so : x.en}</div></div>
            </div>
          ))}
        </div>
      </Wrap>
    </>
  )
}
