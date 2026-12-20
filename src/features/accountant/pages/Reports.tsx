import { useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { useReactToPrint } from 'react-to-print'
import { FileBarChart, TrendingUp, Scale, ListChecks, Waves, Printer, CalendarRange, GitCompare, CheckCircle2, Sparkles } from 'lucide-react'
import { Card, CardHeader, PageHeader, Tilt3D } from '@accountant/components/three'
import { BalanceScale, EquationTowers, Waterfall3D } from '@accountant/components/three/acct'
import { Badge, Button, PillTabs, Select, Switch } from '@accountant/components/ui/primitives'
import { ExportMenu } from '@accountant/components/acct/bits'
import { useAcct } from '@accountant/store/acct'
import { useUI } from '@accountant/store/ui'
import { monthlyPL, MONTHS, MONTHS_SO, TYPE_META, WALLETS, typeTotal, type Acc } from '@accountant/data/acct'
import type { ReportTable } from '@accountant/lib/export'
import { useT, useL } from '@accountant/i18n'
import { cn, fmtUSD } from '@accountant/lib/utils'

type R = 'pl' | 'bs' | 'tb' | 'cf'
type Period = 'mtd' | 'q4' | 'h2' | 'ytd'
const RANGES: Record<Period, [number, number]> = { mtd: [11, 11], q4: [9, 11], h2: [6, 11], ytd: [0, 11] }
const PRIOR: Record<Period, [number, number] | null> = { mtd: [10, 10], q4: [6, 8], h2: [0, 5], ytd: null }

interface Line { label: string; v: number; prior?: number; level: 0 | 1 | 2; bold?: boolean; total?: boolean; code?: string }

export default function ReportsPage() {
  const t = useT()
  const L = useL()
  const lang = useUI((s) => s.lang)
  const [sp, setSp] = useSearchParams()
  const r = (sp.get('r') as R) ?? 'pl'
  const setR = (v: R) => setSp((p) => { p.set('r', v); return p })
  const [period, setPeriod] = useState<Period>('ytd')
  const [compare, setCompare] = useState(true)
  const accounts = useAcct((s) => s.accounts)
  const ref = useRef<HTMLDivElement>(null)
  const print = useReactToPrint({ contentRef: ref, documentTitle: `SomBill-${r}` })
  const nm = (a: Acc) => (lang === 'so' ? a.so : a.name)
  const leaf = accounts.filter((a) => !a.group)
  const bal = (c: string) => accounts.find((a) => a.code === c)?.balance ?? 0
  const mLabel = (i: number) => (lang === 'so' ? MONTHS_SO[i] : MONTHS[i])

  const share = (range: [number, number] | null, k: 'revenue' | 'cogs' | 'opex') => {
    if (!range) return 0
    const all = monthlyPL.reduce((a, m) => a + m[k], 0)
    return monthlyPL.slice(range[0], range[1] + 1).reduce((a, m) => a + m[k], 0) / all
  }
  const pl = useMemo(() => {
    const rg = RANGES[period], pr = compare ? PRIOR[period] : null
    const sh = (a: Acc, range: [number, number] | null) => a.balance * share(range, a.type === 'revenue' ? 'revenue' : a.parent === '5000' ? 'cogs' : 'opex')
    const group = (parent: string) => leaf.filter((a) => a.parent === parent)
    const rev = group('4000'), cogs = group('5000'), opex = group('6000')
    const sum = (xs: Acc[], range: [number, number] | null) => xs.reduce((s, a) => s + sh(a, range), 0)
    const R = sum(rev, rg), C = sum(cogs, rg), O = sum(opex, rg)
    const Rp = sum(rev, pr), Cp = sum(cogs, pr), Op = sum(opex, pr)
    const lines: Line[] = [
      { label: L('DAKHLIGA', 'REVENUE'), v: 0, level: 0, bold: true },
      ...rev.map((a) => ({ label: nm(a), code: a.code, v: sh(a, rg), prior: sh(a, pr), level: 1 as const })),
      { label: L('Wadarta dakhliga', 'Total revenue'), v: R, prior: Rp, level: 0, total: true },
      { label: L('QIIMAHA ALAABTA LA IIBIYAY', 'COST OF SALES'), v: 0, level: 0, bold: true },
      ...cogs.map((a) => ({ label: nm(a), code: a.code, v: -sh(a, rg), prior: -sh(a, pr), level: 1 as const })),
      { label: L('Faa’iidada guud', 'Gross profit'), v: R - C, prior: Rp - Cp, level: 0, total: true },
      { label: L('KHARASHAADKA HAWLGALKA', 'OPERATING EXPENSES'), v: 0, level: 0, bold: true },
      ...opex.map((a) => ({ label: nm(a), code: a.code, v: -sh(a, rg), prior: -sh(a, pr), level: 1 as const })),
      { label: L('Wadarta kharashaadka', 'Total operating expenses'), v: -O, prior: -Op, level: 0, total: true },
      { label: L('FAA’IIDADA SAAFIGA AH', 'NET PROFIT'), v: R - C - O, prior: Rp - Cp - Op, level: 0, total: true, bold: true },
    ]
    return { lines, R, C, O, net: R - C - O, margin: ((R - C - O) / R) * 100, gm: ((R - C) / R) * 100 }
  }, [accounts, period, compare, lang]) // eslint-disable-line react-hooks/exhaustive-deps

  const rev = typeTotal(accounts, 'revenue'), exp = typeTotal(accounts, 'expense'), cye = rev - exp
  const bs = useMemo(() => {
    const sect = (parent: string) => leaf.filter((a) => a.parent === parent)
    const grp = (code: string) => accounts.find((a) => a.code === code)!
    const assetGroups = ['1001', '1100', '1200', '1500']
    const lines: Line[] = [{ label: L('HANTIDA', 'ASSETS'), v: 0, level: 0, bold: true }]
    assetGroups.forEach((g) => { lines.push({ label: nm(grp(g)), v: 0, level: 1, bold: true }); sect(g).forEach((a) => lines.push({ label: nm(a), code: a.code, v: a.balance, level: 2 })); lines.push({ label: `${L('Wadarta', 'Total')} ${nm(grp(g)).toLowerCase()}`, v: sect(g).reduce((s, a) => s + a.balance, 0), level: 1, total: true }) })
    const A = typeTotal(accounts, 'asset')
    lines.push({ label: L('WADARTA HANTIDA', 'TOTAL ASSETS'), v: A, level: 0, total: true, bold: true })
    lines.push({ label: L('DEYMAHA', 'LIABILITIES'), v: 0, level: 0, bold: true })
    sect('2000').forEach((a) => lines.push({ label: nm(a), code: a.code, v: a.balance, level: 2 }))
    const Lb = typeTotal(accounts, 'liability')
    lines.push({ label: L('Wadarta deymaha', 'Total liabilities'), v: Lb, level: 0, total: true })
    lines.push({ label: L('RAASUMAALKA', 'EQUITY'), v: 0, level: 0, bold: true })
    sect('3000').forEach((a) => lines.push({ label: nm(a), code: a.code, v: a.balance, level: 2 }))
    lines.push({ label: L('Faa’iidada sannadkan', 'Current-year earnings'), v: cye, level: 2 })
    const E = typeTotal(accounts, 'equity') + cye
    lines.push({ label: L('Wadarta raasumaalka', 'Total equity'), v: E, level: 0, total: true })
    lines.push({ label: L('DEYMAHA + RAASUMAALKA', 'TOTAL LIABILITIES + EQUITY'), v: Lb + E, level: 0, total: true, bold: true })
    return { lines, A, Lb, E }
  }, [accounts, lang]) // eslint-disable-line react-hooks/exhaustive-deps

  const tb = useMemo(() => {
    const rows = leaf.map((a) => {
      const dn = TYPE_META[a.type].normal === 'debit'
      const signed = dn ? a.balance : -a.balance
      return { a, dr: signed > 0 ? signed : 0, cr: signed < 0 ? -signed : 0 }
    })
    return { rows, dr: rows.reduce((s, x) => s + x.dr, 0), cr: rows.reduce((s, x) => s + x.cr, 0) }
  }, [accounts]) // eslint-disable-line react-hooks/exhaustive-deps

  const cf = useMemo(() => {
    const dep = bal('6090'), dAR = -8420, dInv = -46300, dPre = -1200, dAP = 12650, dAcc = 3140, dTax = 1260
    const op = cye + dep + dAR + dInv + dPre + dAP + dAcc + dTax
    const inv = -14800
    const fin = -12000 + bal('3030')
    const net = op + inv + fin
    const closing = WALLETS.reduce((a, w) => a + bal(w.code), 0)
    const lines: Line[] = [
      { label: L('HAWLGALKA', 'OPERATING ACTIVITIES'), v: 0, level: 0, bold: true },
      { label: L('Faa’iidada saafiga ah', 'Net profit'), v: cye, level: 1 },
      { label: L('Ku dar: qiimo-dhac', 'Add: depreciation'), v: dep, level: 1 },
      { label: L('Kordhinta deymaha macaamiisha', 'Increase in receivables'), v: dAR, level: 1 },
      { label: L('Kordhinta alaabta bakhaarka', 'Increase in inventory'), v: dInv, level: 1 },
      { label: L('Kordhinta kiro hore', 'Increase in prepayments'), v: dPre, level: 1 },
      { label: L('Kordhinta deymaha alaab-qeybiyeyaasha', 'Increase in payables'), v: dAP, level: 1 },
      { label: L('Kharash la urursaday & canshuur', 'Accruals & sales tax'), v: dAcc + dTax, level: 1 },
      { label: L('Lacagta saafiga ah ee hawlgalka', 'Net cash from operations'), v: op, level: 0, total: true },
      { label: L('MAALGASHIGA', 'INVESTING ACTIVITIES'), v: 0, level: 0, bold: true },
      { label: L('Iibsiga qalabka & shelves', 'Purchase of fixtures & equipment'), v: inv, level: 1 },
      { label: L('Lacagta saafiga ah ee maalgashiga', 'Net cash from investing'), v: inv, level: 0, total: true },
      { label: L('MAALIYADDA', 'FINANCING ACTIVITIES'), v: 0, level: 0, bold: true },
      { label: L('Bixinta amaahda Salaam Bank', 'Loan repayments — Salaam Bank'), v: -12000, level: 1 },
      { label: L('La-bixida milkiilaha', "Owner's drawings"), v: bal('3030'), level: 1 },
      { label: L('Lacagta saafiga ah ee maaliyadda', 'Net cash from financing'), v: fin, level: 0, total: true },
      { label: L('ISBEDDELKA SAAFIGA AH EE LACAGTA', 'NET CHANGE IN CASH'), v: net, level: 0, total: true, bold: true },
      { label: L('Lacagta 1 Jan 2026', 'Cash at 1 Jan 2026'), v: closing - net, level: 1 },
      { label: L('Lacagta 18 Dis 2026', 'Cash at 18 Dec 2026'), v: closing, level: 0, total: true, bold: true },
    ]
    return { lines, op, inv, fin, net }
  }, [accounts, lang]) // eslint-disable-line react-hooks/exhaustive-deps

  const meta: Record<R, { so: string; en: string; icon: typeof TrendingUp; d: { so: string; en: string } }> = {
    pl: { so: 'Faa’iido & Khasaare', en: 'Profit & Loss', icon: TrendingUp, d: { so: 'Dakhli − kharash', en: 'Income statement' } },
    bs: { so: 'Balance Sheet', en: 'Balance Sheet', icon: Scale, d: { so: 'Hanti = Deyn + Raasumaal', en: 'Financial position' } },
    tb: { so: 'Trial Balance', en: 'Trial Balance', icon: ListChecks, d: { so: 'Σ Dr = Σ Cr', en: 'Σ Debits = Σ Credits' } },
    cf: { so: 'Socodka Lacagta', en: 'Cash Flow', icon: Waves, d: { so: 'Hab dadban (indirect)', en: 'Indirect method' } },
  }
  const periodLabel = period === 'mtd' ? `1–18 ${mLabel(11)} 2026` : period === 'q4' ? `Q4 2026 (${mLabel(9)}–${mLabel(11)})` : period === 'h2' ? `H2 2026 (${mLabel(6)}–${mLabel(11)})` : `1 ${mLabel(0)} – 18 ${mLabel(11)} 2026`
  const priorLabel = PRIOR[period] ? (period === 'mtd' ? `${mLabel(10)} 2026` : period === 'q4' ? 'Q3 2026' : 'H1 2026') : ''
  const showPrior = r === 'pl' && compare && !!PRIOR[period]
  const lines = r === 'pl' ? pl.lines : r === 'bs' ? bs.lines : r === 'cf' ? cf.lines : []
  const subtitle = r === 'bs' || r === 'tb' ? L('Ilaa 18 Disembar 2026 · USD', 'As at 18 December 2026 · USD') : `${periodLabel} · USD`

  const table = (): ReportTable => {
    const title = `${meta[r].en} — Hodan Fashion & Footwear`
    if (r === 'tb') return { title, subtitle: 'As at 18 Dec 2026 · USD', columns: ['Code', 'Account', 'Debit', 'Credit'], rows: tb.rows.map((x) => [x.a.code, x.a.name, x.dr ? x.dr.toFixed(2) : '', x.cr ? x.cr.toFixed(2) : '']), totals: ['', 'Totals', tb.dr.toFixed(2), tb.cr.toFixed(2)] }
    return { title, subtitle, columns: showPrior ? ['Line', 'Current', 'Prior'] : ['Line', 'Amount'], rows: lines.map((l) => [`${'  '.repeat(l.level)}${l.label}`, l.bold && !l.total ? '' : l.v.toFixed(2), ...(showPrior ? [l.bold && !l.total ? '' : (l.prior ?? 0).toFixed(2)] : [])]) }
  }

  const fmt = (v: number) => (v < 0 ? `(${fmtUSD(-v, 2)})` : fmtUSD(v, 2))

  return (
    <div className="space-y-5">
      <PageHeader crumbs={[L('Xisaabiye', 'Accountant'), t('g.statements'), t('nav.reports')]} title={t('nav.reports')} icon={<FileBarChart />}
        subtitle={L('Faa’iido & Khasaare, Balance Sheet, Trial Balance iyo Socodka Lacagta — si toos ah uga yimid General Ledger. Dhoofi PDF, Excel ama CSV.', 'Profit & Loss, Balance Sheet, Trial Balance and Cash Flow — straight from the general ledger. Export to PDF, Excel or CSV.')}
        actions={<><Button onClick={() => print()}><Printer />{L('Daabac', 'Print')}</Button><ExportMenu filename={`sombill-${r}-${period}`} table={table} /></>} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" style={{ perspective: 1200 }}>
        {(Object.keys(meta) as R[]).map((k, i) => {
          const m = meta[k]
          return (
            <motion.div key={k} initial={{ opacity: 0, rotateX: -30, y: 20 }} animate={{ opacity: 1, rotateX: 0, y: 0 }} transition={{ delay: i * 0.06 }}>
              <Tilt3D max={10}>
                <button onClick={() => setR(k)} className={cn('slab relative w-full overflow-hidden p-5 text-left cursor-pointer', r === k && 'beam')}>
                  {r === k && <div className="pointer-events-none absolute inset-0 opacity-60" style={{ background: 'radial-gradient(80% 120% at 100% 0%, rgba(233,67,18,.35), transparent 60%)' }} />}
                  <div className="relative flex items-center gap-3" style={{ transform: 'translateZ(30px)' }}>
                    <div className={cn('cube size-12 [&_svg]:size-5', r !== k && 'opacity-70')}><m.icon /></div>
                    <div><div className="font-display text-lg font-bold">{L(m.so, m.en)}</div><div className="text-xs text-muted">{L(m.d.so, m.d.en)}</div></div>
                  </div>
                  <div className="relative mt-3 mono text-xl font-bold" style={{ transform: 'translateZ(40px)' }}>
                    {k === 'pl' ? fmtUSD(pl.net) : k === 'bs' ? fmtUSD(bs.A) : k === 'tb' ? <span className="flex items-center gap-1.5 text-success"><CheckCircle2 className="size-5" />{fmtUSD(tb.dr)}</span> : fmtUSD(cf.net)}
                  </div>
                </button>
              </Tilt3D>
            </motion.div>
          )
        })}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {(r === 'pl' || r === 'cf') && <PillTabs id="per" size="sm" value={period} onChange={setPeriod} items={[{ value: 'mtd', label: L('Bishan', 'Dec MTD') }, { value: 'q4', label: 'Q4' }, { value: 'h2', label: 'H2' }, { value: 'ytd', label: 'YTD' }]} />}
        {r === 'pl' && <label className="flex items-center gap-2 rounded-xl border border-line bg-surface-3 px-3 py-1.5 text-xs font-semibold"><GitCompare className="size-4 text-accent" />{L('Isbarbar dhig', 'Compare prior')}<Switch checked={compare} onCheckedChange={setCompare} /></label>}
        <Badge tone="neutral"><CalendarRange className="size-3" />{subtitle}</Badge>
        <Select className="!h-8 !w-auto text-xs" defaultValue="usd"><option value="usd">USD</option><option value="sos">SOS (× 25,700)</option></Select>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_420px]">
        <AnimatePresence mode="wait">
          <motion.div key={r + period + compare} initial={{ opacity: 0, rotateY: -8, x: -20 }} animate={{ opacity: 1, rotateY: 0, x: 0 }} exit={{ opacity: 0, rotateY: 8, x: 20 }} transition={{ type: 'spring', stiffness: 120, damping: 18 }} style={{ transformPerspective: 1600 }}>
            <div ref={ref} className="relative overflow-hidden rounded-[26px] bg-[#FFFDFB] text-[#1C0F0C] shadow-[0_1px_0_#E2D2CB,0_2px_0_#D6C1B8,0_3px_0_#cbb3a8,0_40px_80px_-30px_rgba(0,0,0,.8)]">
              <div className="h-2 bg-[linear-gradient(90deg,#BC0007,#E94312,#FC8321)]" />
              <div className="flex items-start justify-between p-8 pb-4">
                <div><div className="font-display text-2xl font-extrabold">Som<span className="text-[#FC8321]">Bill</span></div><div className="text-[11px] text-[#8A706A]">Hodan Fashion & Footwear · Hodan Trading Co. Ltd · Mogadishu</div></div>
                <div className="text-right"><div className="font-display text-xl font-bold">{L(meta[r].so, meta[r].en)}</div><div className="text-xs text-[#8A706A]">{subtitle}</div></div>
              </div>
              <div className="px-8 pb-8">
                {r === 'tb' ? (
                  <table className="w-full text-sm">
                    <thead><tr className="border-b-2 border-[#1C0F0C] text-[10px] uppercase tracking-wider text-[#8A706A]"><th className="py-2 text-left">{L('Koodh', 'Code')}</th><th className="text-left">{L('Xisaabta', 'Account')}</th><th className="text-right">Debit</th><th className="text-right">Credit</th></tr></thead>
                    <tbody>{tb.rows.map((x) => <tr key={x.a.code} className="border-b border-[#F0E4DD]"><td className="mono py-1.5 text-xs text-[#BC0007]">{x.a.code}</td><td>{nm(x.a)}</td><td className="mono text-right">{x.dr ? fmtUSD(x.dr, 2) : ''}</td><td className="mono text-right">{x.cr ? fmtUSD(x.cr, 2) : ''}</td></tr>)}</tbody>
                    <tfoot><tr className="border-t-2 border-[#1C0F0C] font-bold"><td colSpan={2} className="py-2">{L('Wadarta', 'Totals')}</td><td className="mono text-right underline decoration-double">{fmtUSD(tb.dr, 2)}</td><td className="mono text-right underline decoration-double">{fmtUSD(tb.cr, 2)}</td></tr></tfoot>
                  </table>
                ) : (
                  <table className="w-full text-sm">
                    {showPrior && <thead><tr className="text-[10px] uppercase tracking-wider text-[#8A706A]"><th /><th className="pb-2 text-right">{periodLabel}</th><th className="pb-2 text-right">{priorLabel}</th><th className="pb-2 text-right">Δ%</th></tr></thead>}
                    <tbody>
                      {lines.map((l, i) => {
                        const header = l.bold && !l.total
                        const d = l.prior ? ((l.v - l.prior) / Math.abs(l.prior)) * 100 : 0
                        return (
                          <tr key={i} className={cn(l.total && 'border-t border-[#1C0F0C]/40', l.total && l.bold && 'bg-[#FFF1E8]')}>
                            <td className={cn('py-1.5', header && 'pt-4 text-[11px] font-bold tracking-wider text-[#BC0007]', l.total && 'font-semibold', l.bold && l.total && 'font-display text-base font-extrabold')} style={{ paddingLeft: l.level * 18 + (l.total && l.bold ? 8 : 0) }}>{l.code && <span className="mono mr-2 text-[10px] text-[#8A706A]">{l.code}</span>}{l.label}</td>
                            <td className={cn('mono text-right', l.v < 0 && 'text-[#D21F3C]', l.total && 'font-bold', l.bold && l.total && 'pr-2 text-base underline decoration-double')}>{header ? '' : fmt(l.v)}</td>
                            {showPrior && <td className="mono text-right text-[#8A706A]">{header ? '' : fmt(l.prior ?? 0)}</td>}
                            {showPrior && <td className={cn('mono text-right text-[11px]', d >= 0 ? 'text-[#0F9D6B]' : 'text-[#D21F3C]')}>{header || !l.prior ? '' : `${d >= 0 ? '+' : ''}${d.toFixed(1)}%`}</td>}
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                )}
                <div className="mt-8 flex items-end justify-between text-[10px] text-[#8A706A]">
                  <div><div className="mb-6 w-44 border-b border-[#1C0F0C]/40" />{L('Diyaariyay', 'Prepared by')}: Naima Shire, Senior Accountant</div>
                  <div className="text-right"><div className="mb-6 ml-auto w-44 border-b border-[#1C0F0C]/40" />{L('Ansixiyay', 'Approved by')}: Hodan Abdi Farah, Owner</div>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="space-y-5">
          {r === 'pl' && <Card><CardHeader title={L('Buundada faa’iidada', 'Profit bridge')} subtitle={periodLabel} icon={<TrendingUp />} />
            <Waterfall3D height={260} steps={[{ label: L('Dakhli', 'Revenue'), value: pl.R, kind: 'total' }, { label: 'COGS', value: pl.C, kind: 'down' }, { label: L('Guud', 'Gross'), value: pl.R - pl.C, kind: 'total' }, { label: 'Opex', value: pl.O, kind: 'down' }, { label: L('Saafi', 'Net'), value: pl.net, kind: 'total' }]} />
            <div className="mt-3 grid grid-cols-2 gap-2">{[[L('Faa’iido guud %', 'Gross margin'), `${pl.gm.toFixed(1)}%`], [L('Faa’iido saafi %', 'Net margin'), `${pl.margin.toFixed(1)}%`]].map(([k, v]) => <div key={k} className="rounded-xl bg-surface-3 p-3"><div className="text-[10px] font-bold uppercase tracking-wider text-muted">{k}</div><div className="mono text-xl font-bold">{v}</div></div>)}</div>
          </Card>}
          {r === 'bs' && <Card><CardHeader title={L('Isla’egta', 'The equation')} subtitle={L('Hanti = Deyn + Raasumaal', 'Assets = Liabilities + Equity')} icon={<Scale />} />
            <EquationTowers assets={bs.A} liabilities={bs.Lb} equity={bs.E} labels={[L('Hanti', 'Assets'), L('Deyn', 'Liabilities'), L('Raasumaal', 'Equity')]} />
            <div className="mt-2 grid grid-cols-2 gap-2">{[[L('Saamiga deynta', 'Debt-to-equity'), (bs.Lb / bs.E).toFixed(2)], [L('Saamiga lacagta', 'Current ratio'), ((bal('1010') + bal('1011') + bal('1020') + bal('1021') + bal('1022') + bal('1030') + bal('1031') + bal('1110') + bal('1210') + bal('1220')) / bs.Lb).toFixed(1) + '×']].map(([k, v]) => <div key={k} className="rounded-xl bg-surface-3 p-3"><div className="text-[10px] font-bold uppercase tracking-wider text-muted">{k}</div><div className="mono text-xl font-bold">{v}</div></div>)}</div>
          </Card>}
          {r === 'tb' && <Card><CardHeader title={L('Miisaanka', 'In balance?')} subtitle={`${tb.rows.length} ${L('xisaab', 'accounts')}`} icon={<ListChecks />} />
            <div className="flex justify-center"><BalanceScale debit={tb.dr} credit={tb.cr} size={330} /></div>
            <div className={cn('mt-3 flex items-center justify-center gap-2 rounded-xl p-3 text-sm font-bold', Math.abs(tb.dr - tb.cr) < 1 ? 'bg-success/12 text-success' : 'bg-danger/12 text-danger')}><CheckCircle2 className="size-5" />{Math.abs(tb.dr - tb.cr) < 1 ? L('Σ Debit = Σ Credit — buugaagtu waa sax', 'Σ Debits = Σ Credits — books balance') : `${L('Farqi', 'Out by')} ${fmtUSD(tb.dr - tb.cr, 2)}`}</div>
          </Card>}
          {r === 'cf' && <Card><CardHeader title={L('Saddexda qaybood', 'Three activities')} icon={<Waves />} />
            <Waterfall3D height={260} steps={[{ label: L('Bilow', 'Opening'), value: cf.lines.at(-2)!.v, kind: 'total' }, { label: L('Hawlgal', 'Operating'), value: Math.abs(cf.op), kind: cf.op >= 0 ? 'up' : 'down' }, { label: L('Maalgashi', 'Investing'), value: Math.abs(cf.inv), kind: cf.inv >= 0 ? 'up' : 'down' }, { label: L('Maaliyad', 'Financing'), value: Math.abs(cf.fin), kind: cf.fin >= 0 ? 'up' : 'down' }, { label: L('Xiritaan', 'Closing'), value: cf.lines.at(-1)!.v, kind: 'total' }]} />
          </Card>}
          <Card>
            <CardHeader title={L('Warbixino kale', 'More reports')} icon={<Sparkles />} />
            <div className="space-y-1.5 text-sm">
              {[[L('Iibka laamaha', 'Sales by branch'), 'CSV · Excel'], [L('Da’da AR / AP', 'AR / AP aging'), 'PDF · Excel'], [L('Kharashaadka qaybaha', 'Expense by category'), 'PDF'], [L('Diiwaanka mushaharka', 'Payroll register'), 'Excel'], [L('Canshuurta iibka', 'Sales tax return'), 'PDF']].map(([k, v]) => <div key={k} className="flex items-center justify-between rounded-xl bg-surface-3 px-3 py-2"><span>{k}</span><span className="text-[10px] font-bold text-muted">{v}</span></div>)}
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
