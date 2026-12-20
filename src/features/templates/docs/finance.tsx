import { fdate, num, usd } from '@templates/lib/utils'
import { customer, payslip, report, statement } from '@templates/data/samples'
import { BandArt, Band, Doc, Footer, Meta, Money, Page, Party, PayRails, QR, Section, Sign, SomBillMark, Stamp, T, TENANT, TenantMark, Th, useDoc } from './kit'

/* ════════════════════ PAYSLIP (A5) ════════════════════ */
export function PayslipDoc() {
  const { primary, opts } = useDoc()
  const gross = payslip.earnings.reduce((a, x) => a + x.v, 0)
  const ded = payslip.deductions.reduce((a, x) => a + x.v, 0)
  const net = gross - ded
  const att = payslip.attendance
  return (
    <Doc>
      <Page w={148} h={210}>
        <div className="d-band relative overflow-hidden text-white" style={{ background: 'var(--grad)', padding: '6mm 8mm 5mm' }}>
          <BandArt />
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-[2.4mm]">
              <TenantMark size={9} />
              <div>
                <div className="on-band d-display" style={{ fontSize: '10.5pt', fontWeight: 800, lineHeight: 1 }}>{TENANT.name}</div>
                <div className="on-band-soft" style={{ fontSize: '6pt', color: 'rgba(255,255,255,.8)' }}>{TENANT.legal} · {TENANT.tin}</div>
              </div>
            </div>
            <div className="text-right" style={{ marginRight: '6mm' }}>
              <div className="on-band d-display" style={{ fontSize: '12pt', fontWeight: 800, textTransform: 'uppercase', lineHeight: 1 }}><T so="Mushahar" en="Payslip" inline /></div>
              <div className="on-band-soft" style={{ fontSize: '7pt', color: 'rgba(255,255,255,.85)', marginTop: '.8mm' }}><T so={payslip.period.so} en={payslip.period.en} inline /></div>
            </div>
          </div>
        </div>
        <div style={{ padding: '4mm 8mm 0', display: 'flex', flexDirection: 'column', gap: '3.4mm', flex: 1 }}>
          <div className="d-card flex items-center gap-[3mm]" style={{ padding: '2.4mm 3mm' }}>
            <span className="d-display" style={{ width: '11mm', height: '11mm', borderRadius: '99px', background: 'var(--wash-2)', display: 'grid', placeItems: 'center', fontWeight: 800, color: 'var(--brand)', fontSize: '11pt' }}>AX</span>
            <div style={{ flex: 1 }}>
              <div className="d-display" style={{ fontSize: '10pt', fontWeight: 700 }}>{payslip.emp.name}</div>
              <div style={{ fontSize: '6.8pt', color: 'var(--ink-2)' }}><T so={payslip.emp.role.so} en={payslip.emp.role.en} inline /> · {payslip.emp.branch}</div>
            </div>
            <div className="text-right" style={{ fontSize: '6.6pt' }}>
              <div className="d-mono" style={{ fontWeight: 700 }}>{payslip.emp.id}</div>
              <div style={{ color: 'var(--ink-3)' }}><T so="Bilaabay" en="Joined" inline /> {fdate(payslip.emp.joined, primary)}</div>
            </div>
          </div>

          <div className="grid gap-[3mm]" style={{ gridTemplateColumns: '1fr 1fr' }}>
            {[{ so: 'Dakhliga', en: 'Earnings', rows: payslip.earnings, tot: gross, c: '#0F8A5F' }, { so: 'Goynta', en: 'Deductions', rows: payslip.deductions, tot: ded, c: 'var(--brand)' }].map((g) => (
              <div key={g.en} className="d-card" style={{ padding: '2.4mm 2.8mm', borderTop: `1mm solid ${g.c}` }}>
                <div className="d-cap"><T so={g.so} en={g.en} inline /></div>
                {g.rows.map((r) => (
                  <div key={r.en} className="flex justify-between gap-[2mm]" style={{ fontSize: '7pt', padding: '.9mm 0', borderBottom: '.2mm dashed var(--rule)' }}>
                    <span><T so={r.so} en={r.en} /></span><span className="d-mono">{usd(r.v)}</span>
                  </div>
                ))}
                <div className="flex justify-between" style={{ fontSize: '7.6pt', fontWeight: 800, marginTop: '1.2mm', color: g.c }}><T so="Wadar" en="Total" /><span className="d-mono">{usd(g.tot)}</span></div>
              </div>
            ))}
          </div>

          <div className="relative d-total-slab flex items-center justify-between" style={{ padding: '3.4mm 4.4mm' }}>
            <div>
              <div className="on-band-soft" style={{ fontSize: '6.4pt', letterSpacing: '.14em', fontWeight: 700, textTransform: 'uppercase', color: 'rgba(255,255,255,.85)' }}><T so="Mushaharka saafiga ah" en="Net pay" inline /></div>
              <div className="on-band-soft" style={{ fontSize: '6.6pt', color: 'rgba(255,255,255,.85)' }}>{payslip.emp.bank} · {fdate(payslip.payDate, primary)}</div>
            </div>
            <div className="d-mono" style={{ fontSize: '18pt', fontWeight: 800 }}>{usd(net)}</div>
            <Stamp size={.62} style={{ top: '-9mm', right: '30mm' }} />
          </div>

          <div className="grid gap-[3mm]" style={{ gridTemplateColumns: '1.3fr 1fr' }}>
            <div className="d-card" style={{ padding: '2.4mm 2.8mm' }}>
              <div className="d-cap"><T so="Joogitaanka" en="Attendance" inline /></div>
              <div className="flex items-end gap-[.5mm]" style={{ height: '9mm', marginTop: '1.6mm' }}>
                {Array.from({ length: att.days }).map((_, i) => {
                  const late = i === 4 || i === 17, leave = i === 11
                  return <span key={i} style={{ flex: 1, height: leave ? '30%' : late ? '70%' : '100%', borderRadius: '.4mm', background: leave ? 'var(--rule)' : late ? '#E5A400' : 'var(--grad)' }} />
                })}
              </div>
              <div className="flex justify-between" style={{ fontSize: '6.4pt', marginTop: '1.2mm', color: 'var(--ink-2)' }}>
                <span><b className="d-mono">{att.present}</b>/{att.days} <T so="maalin" en="days" /></span>
                <span><b className="d-mono">{att.late}</b> <T so="daahid" en="late" /></span>
                <span><b className="d-mono">{att.leave}</b> <T so="fasax" en="leave" /></span>
                <span><b className="d-mono">{att.ot}h</b> OT</span>
              </div>
            </div>
            <div className="d-card" style={{ padding: '2.4mm 2.8mm', fontSize: '6.8pt' }}>
              <div className="d-cap"><T so="Sannadka ilaa hadda" en="Year to date" inline /></div>
              {[{ so: 'Dakhli', en: 'Gross', v: payslip.ytd.gross }, { so: 'Canshuur', en: 'Tax', v: payslip.ytd.tax }, { so: 'Saafi', en: 'Net', v: payslip.ytd.net }].map((r) => (
                <div key={r.en} className="flex justify-between" style={{ marginTop: '.7mm' }}><T so={r.so} en={r.en} /><span className="d-mono" style={{ fontWeight: 600 }}>{usd(r.v)}</span></div>
              ))}
              <div style={{ color: 'var(--ink-3)', marginTop: '1mm' }}><T so={payslip.leave.so} en={payslip.leave.en} /></div>
            </div>
          </div>

          {opts.lang !== 'bi' && <div className="grid gap-[3mm]" style={{ gridTemplateColumns: '1.3fr 1fr' }}>
            <div className="d-card" style={{ padding: '2.4mm 2.8mm' }}>
              <div className="d-cap"><T so="Mushaharka saafiga · 6 bilood" en="Net pay · last 6 months" inline /></div>
              <div className="flex items-end gap-[2mm]" style={{ height: '16mm', marginTop: '2mm' }}>
                {[{ m: 'Jul', v: 598 }, { m: 'Aug', v: 611 }, { m: 'Sep', v: 640 }, { m: 'Oct', v: 602 }, { m: 'Nov', v: 629 }, { m: 'Dec', v: net }].map((x, i) => (
                  <div key={x.m} className="flex flex-col items-center" style={{ flex: 1 }}>
                    <span className="d-mono" style={{ fontSize: '5.4pt', color: 'var(--ink-3)' }}>{Math.round(x.v)}</span>
                    <div style={{ width: '100%', height: `${(x.v / 680) * 11}mm`, borderRadius: '.8mm .8mm 0 0', background: i === 5 ? 'var(--grad)' : 'var(--wash-2)', boxShadow: i === 5 ? '.8mm 0 0 #8E0005' : '.8mm 0 0 var(--rule)' }} />
                    <span style={{ fontSize: '5.8pt', marginTop: '.6mm', fontWeight: i === 5 ? 700 : 500 }}>{x.m}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="d-card" style={{ padding: '2.4mm 2.8mm', fontSize: '6.8pt' }}>
              <div className="d-cap"><T so="Xaqiijinta lacag-dirka" en="Payout confirmation" inline /></div>
              <div className="flex items-center gap-[1.6mm]" style={{ marginTop: '1.4mm' }}><span style={{ width: '2mm', height: '6mm', borderRadius: '1mm', background: '#0A8F3C' }} /><div><b>EVC Plus · Hormuud</b><div className="d-mono" style={{ color: 'var(--ink-2)' }}>61 488 2031</div></div></div>
              <div className="flex justify-between" style={{ marginTop: '1.2mm' }}><T so="Tixraac" en="Ref" /><span className="d-mono">TX90217744</span></div>
              <div className="flex justify-between"><T so="Waqti" en="Time" /><span className="d-mono">28/12 09:14</span></div>
              <div className="flex justify-between"><T so="Xaalad" en="Status" /><b style={{ color: '#0F8A5F' }}>✓ <T so="Gaaray" en="Delivered" /></b></div>
            </div>
          </div>}

          <div className="flex items-end gap-[4mm]" style={{ marginTop: 'auto', paddingBottom: '3mm' }}>
            <Sign so="HR / Xisaabaad" en="HR / Accounts" name="Naima Shire" role="ACC-02" signed />
            <Sign so="Shaqaalaha" en="Employee" name={payslip.emp.name} />
            {opts.qr && <QR value={`https://verify.sombill.so/p/${payslip.no}`} size={14} />}
          </div>
        </div>
        <Footer note={<span className="d-mono">{payslip.no} · <T so="Sir — shaqaalaha oo keliya" en="Confidential — employee copy" /></span>} />
      </Page>
    </Doc>
  )
}

/* ════════════════════ CUSTOMER STATEMENT ════════════════════ */
export function StatementDoc() {
  const { primary } = useDoc()
  const rows = statement.rows.map((r) => (r.inv ? { ...r, dr: 9881.45 } : r))
  let bal = statement.opening
  const withBal = rows.map((r) => { bal += r.dr - r.cr; return { ...r, bal } })
  const closing = bal
  const aging = [
    { so: 'Hadda', en: 'Current', v: 9881.45, c: '#0F8A5F' },
    { so: '1–30', en: '1–30 days', v: 4380 - 476, c: '#E5A400' },
    { so: '31–60', en: '31–60 days', v: 3240.5, c: '#E94312' },
    { so: '60+', en: '60+ days', v: closing - 9881.45 - 3904 - 3240.5, c: '#BC0007' },
  ]
  const maxA = Math.max(...aging.map((a) => a.v))
  const used = (closing / statement.limit) * 100
  return (
    <Doc>
      <Page w={210} h={297}>
        <Band title={{ so: 'Bayaanka Xisaabta', en: 'Account Statement' }} number={statement.no} />
        <div style={{ padding: '7mm 12mm 0', display: 'flex', flexDirection: 'column', gap: '5mm', flex: 1 }}>
          <div className="grid gap-[3mm]" style={{ gridTemplateColumns: '1.1fr 1fr' }}>
            <Party so="Macmiilka" en="Customer" name={customer.name} lines={[
              <T key="a" so={customer.addr.so} en={customer.addr.en} inline />,
              <span key="b">{customer.contact} · {customer.phone}</span>,
              <span key="c" className="d-mono">{customer.acct} · {customer.tin}</span>,
            ]} />
            <Meta cols={2} items={[
              { so: 'Muddada', en: 'Period', v: <span style={{ fontSize: '7.6pt' }}>{fdate(statement.from, primary)} – {fdate(statement.to, primary)}</span> },
              { so: 'Haraaga furitaanka', en: 'Opening', v: <Money v={statement.opening} /> },
              { so: 'Xadka deynta', en: 'Credit limit', v: <Money v={statement.limit} /> },
              { so: 'Haraaga hadda', en: 'Closing balance', v: <Money v={closing} strong />, strong: true },
            ]} />
          </div>

          {/* aging 3D bars + credit gauge */}
          <div className="grid gap-[3mm]" style={{ gridTemplateColumns: '1.6fr 1fr' }}>
            <div className="d-card" style={{ padding: '3mm 3.4mm' }}>
              <div className="d-cap"><T so="Da'da deynta" en="Aging" inline /></div>
              <div className="flex items-end gap-[4mm]" style={{ height: '24mm', marginTop: '2mm' }}>
                {aging.map((a) => (
                  <div key={a.en} className="flex flex-col items-center" style={{ flex: 1 }}>
                    <span className="d-mono" style={{ fontSize: '6.6pt', fontWeight: 700 }}>{usd(a.v, 0)}</span>
                    <div style={{ position: 'relative', width: '70%', height: `${Math.max(8, (a.v / maxA) * 15)}mm`, marginTop: '2.6mm' }}>
                      <div style={{ position: 'absolute', inset: 0, background: a.c, borderRadius: '.8mm .8mm 0 0' }} />
                      <div style={{ position: 'absolute', top: 0, right: '-1.8mm', width: '1.8mm', height: '100%', background: a.c, filter: 'brightness(.65)', transform: 'skewY(-40deg)', transformOrigin: 'left top' }} />
                      <div style={{ position: 'absolute', top: '-1.5mm', left: '.9mm', width: '100%', height: '1.5mm', background: a.c, filter: 'brightness(1.25)', transform: 'skewX(-50deg)', transformOrigin: 'left bottom' }} />
                    </div>
                    <div style={{ fontSize: '6.6pt', marginTop: '1mm', fontWeight: 600 }}><T so={a.so} en={a.en} /></div>
                  </div>
                ))}
              </div>
            </div>
            <div className="d-card flex flex-col items-center justify-center" style={{ padding: '3mm' }}>
              <svg viewBox="0 0 100 58" style={{ width: '40mm' }}>
                <path d="M8 52 A42 42 0 0 1 92 52" stroke="#F6EAE4" strokeWidth="11" fill="none" strokeLinecap="round" />
                <path d="M8 52 A42 42 0 0 1 92 52" stroke="url(#gg)" strokeWidth="11" fill="none" strokeLinecap="round" strokeDasharray={`${(used / 100) * 132} 200`} />
                <defs><linearGradient id="gg"><stop offset="0" stopColor="#BC0007" /><stop offset="1" stopColor="#FC8321" /></linearGradient></defs>
                <text x="50" y="50" textAnchor="middle" fontSize="15" fontWeight="800" fontFamily="JetBrains Mono Variable, monospace" fill="#1C0F0C">{Math.round(used)}%</text>
              </svg>
              <div className="d-cap" style={{ textAlign: 'center' }}><T so="Xadka deynta la isticmaalay" en="Credit limit used" /></div>
            </div>
          </div>

          <table>
            <thead className="d-thead">
              <tr>
                <Th so="Taariikh" en="Date" style={{ width: '23mm' }} />
                <Th so="Tixraac" en="Reference" style={{ width: '32mm' }} />
                <Th so="Faahfaahin" en="Description" />
                <Th so="Deyn" en="Debit" className="num" style={{ width: '22mm' }} />
                <Th so="Bixin" en="Credit" className="num" style={{ width: '22mm' }} />
                <Th so="Haraag" en="Balance" className="num" style={{ width: '24mm' }} />
              </tr>
            </thead>
            <tbody className="d-tbody">
              <tr><td className="d-mono" style={{ fontSize: '7pt', whiteSpace: 'nowrap' }}>{fdate(statement.from, primary)}</td><td /><td style={{ fontWeight: 650 }}><T so="Haraaga furitaanka" en="Opening balance" /></td><td /><td /><td className="num"><Money v={statement.opening} strong /></td></tr>
              {withBal.map((r) => (
                <tr key={r.ref}>
                  <td className="d-mono" style={{ fontSize: '7pt', whiteSpace: 'nowrap' }}>{fdate(r.d, primary)}</td>
                  <td className="d-mono" style={{ fontSize: '7pt', color: 'var(--brand)' }}>{r.ref}</td>
                  <td><T so={r.so} en={r.en} /></td>
                  <td className="num">{r.dr ? <Money v={r.dr} /> : <span style={{ color: 'var(--ink-3)' }}>—</span>}</td>
                  <td className="num" style={{ color: '#0F8A5F' }}>{r.cr ? <Money v={r.cr} /> : <span style={{ color: 'var(--ink-3)' }}>—</span>}</td>
                  <td className="num"><Money v={r.bal} strong /></td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="flex gap-[5mm] items-stretch">
            <div style={{ flex: 1 }} className="flex flex-col gap-[2.4mm]">
              <Section so="Sida loo bixiyo" en="How to pay" />
              <PayRails compact />
            </div>
            <div className="relative d-total-slab flex flex-col justify-between" style={{ padding: '4mm 5mm', width: '64mm' }}>
              <div className="on-band-soft" style={{ fontSize: '6.6pt', letterSpacing: '.14em', fontWeight: 700, textTransform: 'uppercase', color: 'rgba(255,255,255,.85)' }}><T so="Lacagta lagu leeyahay" en="Amount due" inline /></div>
              <div className="d-mono" style={{ fontSize: '20pt', fontWeight: 800 }}>{usd(closing)}</div>
              <div className="on-band-soft" style={{ fontSize: '6.8pt', color: 'rgba(255,255,255,.88)' }}><T so="Fadlan bixi ka hor 05 Jan 2027" en="Please pay by 05 Jan 2027" /></div>
              <Stamp size={.8} style={{ top: '-12mm', left: '-22mm' }} />
            </div>
          </div>
        </div>
        <Footer page={1} pages={1} note={<T so="Fadlan na soo sheeg 7 maalmood gudahood haddii aad ku aragto khalad." en="Please report any discrepancy within 7 days." />} />
      </Page>
    </Doc>
  )
}

/* ════════════════════ FINANCIAL REPORT COVER + SUMMARY ════════════════════ */
function IsoCity() {
  // isometric 3D bars: quarterly revenue by branch
  const bars = report.branches.map((b, i) => ({ ...b, h: (b.v / 146200) * 70, x: 30 + i * 34, y: 120 - i * 10 }))
  return (
    <svg viewBox="0 0 220 170" style={{ width: '150mm' }}>
      <defs>
        <linearGradient id="bf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFB070" /><stop offset="1" stopColor="#FC8321" /></linearGradient>
        <linearGradient id="bs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E94312" /><stop offset="1" stopColor="#8E0005" /></linearGradient>
      </defs>
      <path d="M10 130 L120 75 L215 122 L105 177 Z" fill="rgba(255,255,255,.08)" stroke="rgba(255,255,255,.25)" strokeWidth=".5" />
      {Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M${10 + i * 18.3} ${130 - i * 9.2} L${105 + i * 18.3} ${177 - i * 9.2}`} stroke="rgba(255,255,255,.12)" strokeWidth=".4" />)}
      {bars.map((b) => {
        const w = 13, d = 7
        return (
          <g key={b.n}>
            <path d={`M${b.x} ${b.y} l${w} ${w / 2} v${-b.h} l${-w} ${-w / 2} z`} fill="url(#bs)" />
            <path d={`M${b.x + w} ${b.y + w / 2} l${d * 1.4} ${-d * .7} v${-b.h} l${-d * 1.4} ${d * .7} z`} fill="#6E0004" />
            <path d={`M${b.x} ${b.y - b.h} l${w} ${w / 2} l${d * 1.4} ${-d * .7} l${-w} ${-w / 2} z`} fill="url(#bf)" />
            <text x={b.x + 9} y={b.y - b.h - 9} textAnchor="middle" fontSize="6.4" fill="#fff" fontFamily="JetBrains Mono Variable, monospace" fontWeight="700">${Math.round(b.v / 1000)}k</text>
          </g>
        )
      })}
    </svg>
  )
}
export function ReportDoc() {
  const { opts, primary, t } = useDoc()
  const rev = report.months.reduce((a, m) => a + m.rev, 0)
  const cogs = report.months.reduce((a, m) => a + m.cogs, 0)
  const opex = report.months.reduce((a, m) => a + m.opex, 0)
  const gp = rev - cogs, np = gp - opex
  const maxRev = Math.max(...report.months.map((m) => m.rev))
  return (
    <Doc>
      {/* COVER */}
      <Page w={210} h={297} className="d-band" style={{ background: 'linear-gradient(160deg, #1C0F0C 0%, #3a0603 38%, #8E0005 70%, #E94312 100%)', color: '#fff' }}>
        <svg className="d-band-art absolute inset-0 h-full w-full" viewBox="0 0 210 297" preserveAspectRatio="none">
          <path d="M-10 250 C 70 280, 170 262, 196 200 C 212 160, 196 120, 168 100 C 222 120, 232 200, 200 236 C 160 290, 60 292, -10 262 Z" fill="#fff" opacity=".1" />
          <path d="M170 0 L 210 0 L 210 44 C 204 20, 190 6, 170 0 Z" fill="#FC8321" />
          {Array.from({ length: 14 }).map((_, i) => <line key={i} x1={i * 16} y1="0" x2={i * 16} y2="297" stroke="#fff" strokeOpacity=".035" />)}
        </svg>
        <div className="relative flex flex-col" style={{ padding: '16mm 16mm 14mm', height: '100%' }}>
          <div className="flex items-center gap-[3mm]">
            <TenantMark size={14} />
            <div>
              <div className="on-band d-display" style={{ fontSize: '14pt', fontWeight: 800 }}>{TENANT.name}</div>
              <div className="on-band-soft" style={{ fontSize: '7.4pt', opacity: .8 }}>{TENANT.legal} · {TENANT.reg}</div>
            </div>
          </div>
          <div style={{ marginTop: '26mm' }}>
            <span className="d-pill" style={{ fontSize: '7.4pt', letterSpacing: '.18em', textTransform: 'uppercase' }}>{t('Sir · Maamulka', 'Confidential · Board')}</span>
            <div className="on-band d-display" style={{ fontSize: '40pt', fontWeight: 800, lineHeight: .98, marginTop: '5mm', letterSpacing: '-0.03em' }}>
              {opts.lang === 'en' ? report.title.en : report.title.so}
            </div>
            {opts.lang === 'bi' && <div className="on-band-soft d-display" style={{ fontSize: '16pt', opacity: .7, marginTop: '2mm' }}>{report.title.en}</div>}
            <div className="on-band d-display" style={{ fontSize: '17pt', fontWeight: 600, marginTop: '4mm', color: '#FFB070' }}><T so={report.period.so} en={report.period.en} inline /></div>
            <div className="on-band-soft d-mono" style={{ fontSize: '9pt', opacity: .75, marginTop: '1.4mm' }}>{report.range}</div>
          </div>
          <div className="flex justify-center" style={{ marginTop: '8mm' }}><IsoCity /></div>
          <div className="grid gap-[3mm]" style={{ gridTemplateColumns: 'repeat(3,1fr)', marginTop: 'auto' }}>
            {[{ so: 'Dakhli', en: 'Revenue', v: rev }, { so: 'Faa\'iido saafi', en: 'Net profit', v: np }, { so: 'Kaydka', en: 'Inventory', v: report.stock }].map((k) => (
              <div key={k.en} style={{ border: '.3mm solid rgba(255,255,255,.25)', borderRadius: '2.4mm', padding: '3mm 3.4mm', background: 'rgba(255,255,255,.06)' }}>
                <div className="on-band-soft" style={{ fontSize: '6.6pt', letterSpacing: '.14em', textTransform: 'uppercase', opacity: .75 }}><T so={k.so} en={k.en} inline /></div>
                <div className="on-band d-mono" style={{ fontSize: '15pt', fontWeight: 800, marginTop: '1mm' }}>{usd(k.v, 0)}</div>
              </div>
            ))}
          </div>
          <div className="flex items-end justify-between" style={{ marginTop: '8mm', fontSize: '7.4pt' }}>
            <div className="on-band-soft" style={{ opacity: .85 }}>
              <div><T so="Waxaa diyaarisay" en="Prepared by" inline />: <b>{report.prepared}</b></div>
              <div><T so="Waxaa ansixiyay" en="Approved by" inline />: <b>{report.approved}</b></div>
              <div className="d-mono" style={{ opacity: .7, marginTop: '1mm' }}>{fdate('2027-01-06', primary)}</div>
            </div>
            <div className="flex flex-col items-end gap-[1mm]">
              <span className="on-band-soft" style={{ fontSize: '6.4pt', opacity: .7 }}>{t('Waxaa awood u siiyay', 'Powered by')}</span>
              <div style={{ background: '#BC0007', borderRadius: '1.6mm', padding: '1mm 2mm' }}><SomBillMark tone="onRed" height={6} /></div>
            </div>
          </div>
        </div>
      </Page>

      {/* SUMMARY PAGE */}
      <Page w={210} h={297}>
        <Band compact title={{ so: 'Soo Koobid', en: 'Executive Summary' }} number="FR-2026-Q4" />
        <div style={{ padding: '7mm 12mm 0', display: 'flex', flexDirection: 'column', gap: '5mm', flex: 1 }}>
          <div className="grid gap-[3mm]" style={{ gridTemplateColumns: 'repeat(4,1fr)' }}>
            {[
              { so: 'Dakhliga', en: 'Revenue', v: rev, d: '+11.8%' },
              { so: 'Faa\'iidada guud', en: 'Gross profit', v: gp, d: `${((gp / rev) * 100).toFixed(1)}%` },
              { so: 'Faa\'iido saafi', en: 'Net profit', v: np, d: `${((np / rev) * 100).toFixed(1)}%` },
              { so: 'Lacag caddaan', en: 'Cash & mobile', v: report.cash, d: 'EVC · Bank' },
            ].map((k, i) => (
              <div key={k.en} className="d-card" style={{ padding: '2.6mm 3mm', ...(i === 2 ? { background: 'var(--grad)', color: '#fff', border: 'none', boxShadow: '0 .8mm 0 #8E0005' } : {}) }}>
                <div className="d-cap" style={i === 2 ? { color: 'rgba(255,255,255,.85)' } : undefined}><T so={k.so} en={k.en} /></div>
                <div className="d-mono" style={{ fontSize: '13pt', fontWeight: 800, marginTop: '1mm' }}>{usd(k.v, 0)}</div>
                <div className="d-mono" style={{ fontSize: '6.8pt', opacity: .75 }}>{k.d}</div>
              </div>
            ))}
          </div>

          <div className="grid gap-[4mm]" style={{ gridTemplateColumns: '1.1fr 1fr' }}>
            <div className="d-card" style={{ padding: '3mm 3.4mm' }}>
              <Section so="Dakhli vs kharash (bishii)" en="Revenue vs costs (monthly)" />
              <div className="flex items-end justify-around" style={{ height: '46mm' }}>
                {report.months.map((m) => (
                  <div key={m.m.en} className="flex flex-col items-center" style={{ width: '22mm' }}>
                    <div className="flex items-end gap-[1mm]" style={{ height: '38mm' }}>
                      <div style={{ width: '6mm', height: `${(m.rev / maxRev) * 36}mm`, background: 'var(--grad)', borderRadius: '1mm 1mm 0 0', boxShadow: '1.2mm 0 0 #8E0005' }} />
                      <div style={{ width: '5mm', marginLeft: '1.2mm', height: `${(m.cogs / maxRev) * 36}mm`, background: '#1C0F0C', borderRadius: '1mm 1mm 0 0', opacity: .85 }} />
                      <div style={{ width: '4mm', height: `${(m.opex / maxRev) * 36}mm`, background: '#E5D6CE', borderRadius: '1mm 1mm 0 0' }} />
                    </div>
                    <div style={{ fontSize: '7pt', fontWeight: 700, marginTop: '1mm' }}><T so={m.m.so} en={m.m.en} inline /></div>
                  </div>
                ))}
              </div>
              <div className="flex justify-center gap-[4mm]" style={{ fontSize: '6.4pt', color: 'var(--ink-2)' }}>
                {[{ c: 'var(--grad)', so: 'Dakhli', en: 'Revenue' }, { c: '#1C0F0C', so: 'COGS', en: 'COGS' }, { c: '#E5D6CE', so: 'Kharash', en: 'Opex' }].map((l) => <span key={l.en} className="flex items-center gap-[1mm]"><span style={{ width: '2.4mm', height: '2.4mm', borderRadius: '.6mm', background: l.c }} /><T so={l.so} en={l.en} /></span>)}
              </div>
            </div>
            <div>
              <table>
                <thead className="d-thead"><tr><Th so="Faa'iido & khasaare" en="Profit & loss" /><Th so="Q4" en="Q4" className="num" /><Th so="%" en="%" className="num" /></tr></thead>
                <tbody className="d-tbody">
                  {[
                    { so: 'Dakhliga iibka', en: 'Sales revenue', v: rev, b: true },
                    { so: 'Kharashka alaabta (COGS)', en: 'Cost of goods sold', v: -cogs },
                    { so: 'Faa\'iidada guud', en: 'Gross profit', v: gp, b: true },
                    { so: 'Mushaharka', en: 'Salaries', v: -opex * 0.52 },
                    { so: 'Kirada & korontada', en: 'Rent & utilities', v: -opex * 0.27 },
                    { so: 'Suuq-geyn & kale', en: 'Marketing & other', v: -opex * 0.21 },
                    { so: 'Faa\'iido saafi', en: 'Net profit', v: np, b: true },
                  ].map((r) => (
                    <tr key={r.en}>
                      <td style={{ fontWeight: r.b ? 700 : 400 }}><T so={r.so} en={r.en} /></td>
                      <td className="num d-mono" style={{ fontWeight: r.b ? 700 : 400, color: r.v < 0 ? 'var(--brand)' : undefined }}>{r.v < 0 ? `(${num(-r.v)})` : num(r.v)}</td>
                      <td className="num d-mono" style={{ color: 'var(--ink-3)' }}>{((Math.abs(r.v) / rev) * 100).toFixed(1)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid gap-[4mm]" style={{ gridTemplateColumns: '1fr 1fr' }}>
            <div className="d-card" style={{ padding: '3mm 3.4mm' }}>
              <Section so="Laamaha (dakhli)" en="Branches (revenue)" />
              {report.branches.map((b) => (
                <div key={b.n} style={{ marginTop: '1.6mm' }}>
                  <div className="flex justify-between" style={{ fontSize: '7pt' }}><span style={{ fontWeight: 600 }}>{b.n}</span><span className="d-mono">{usd(b.v, 0)}</span></div>
                  <div style={{ height: '2.4mm', background: 'var(--wash-2)', borderRadius: '99px', marginTop: '.6mm' }}><div style={{ width: `${(b.v / 146200) * 100}%`, height: '100%', borderRadius: '99px', background: 'var(--grad)' }} /></div>
                </div>
              ))}
            </div>
            <div className="d-card" style={{ padding: '3mm 3.4mm' }}>
              <Section so="Xaaladda maaliyadda" en="Financial position" />
              {[
                { so: 'Deynta macaamiisha (AR)', en: 'Receivables (AR)', v: report.ar },
                { so: 'Deynta alaab-qeybiyeyaasha (AP)', en: 'Payables (AP)', v: report.ap },
                { so: 'Qiimaha kaydka', en: 'Inventory value', v: report.stock },
                { so: 'Sakada la qiyaasay (2.5%)', en: 'Estimated Zakat (2.5%)', v: report.zakat },
              ].map((r) => (
                <div key={r.en} className="flex justify-between" style={{ fontSize: '7.2pt', padding: '1.3mm 0', borderBottom: '.2mm dashed var(--rule)' }}><T so={r.so} en={r.en} /><span className="d-mono" style={{ fontWeight: 600 }}>{usd(r.v, 0)}</span></div>
              ))}
            </div>
          </div>

          <div className="d-card d-rule-l" style={{ padding: '3mm 3.4mm', fontSize: '7.4pt', color: 'var(--ink-2)' }}>
            <div className="d-cap" style={{ marginBottom: '1mm' }}><T so="Faallada xisaabiyaha" en="Accountant's commentary" inline /></div>
            <T so="Dakhligu wuxuu kordhay 11.8% rubucii hore marka la barbardhigo, waxaana hoggaaminayay Hodan HQ iyo iibka jumlada ee Bakaara. Kharashka alaabta wuxuu ku dhowaa 59%, kharashyada hawlgalkuna way xasilloonaayeen. Waxaan ku talinaynaa in la dardargeliyo ururinta deynta 60+ maalmood ah ka hor xilliga Ramadaanka." en="Revenue grew 11.8% quarter-on-quarter, led by Hodan HQ and Bakaara wholesale. COGS held near 59% and operating costs were stable. We recommend accelerating collection of 60+ day receivables ahead of the Ramadan season." />
          </div>

          <div className="flex gap-[10mm]" style={{ marginTop: 'auto', paddingBottom: '4mm' }}>
            <Sign so="Waxaa diyaarisay" en="Prepared by" name="Naima Shire" role="Accountant · ACC-02" signed />
            <Sign so="Waxaa ansixiyay" en="Approved by" name="Hodan Abdi" role="Owner / Managing Director" signed />
          </div>
        </div>
        <Footer page={2} pages={2} />
      </Page>
    </Doc>
  )
}
