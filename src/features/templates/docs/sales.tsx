import { Fragment } from 'react'
import { amountWords, fdate, num, sos, usd } from '@templates/lib/utils'
import { creditNote, customer, invoice, lineTotal, proforma, r2, receipt, sum, type Line } from '@templates/data/samples'
import { Band, Barcode, Doc, Footer, Meta, Money, Page, Party, PayRails, QR, SomBillMark, Sign, Sos, Stamp, T, TENANT, Th, TotalsBox, useDoc, Variant } from './kit'

/* ════════════════════ THERMAL RECEIPT (58 / 80 mm) ════════════════════ */
export function ReceiptDoc() {
  const { opts, t, p } = useDoc()
  const w = opts.width
  const sub = sum(receipt.lines)
  const total = sub - receipt.discount
  const paid = receipt.tenders.reduce((a, x) => a + x.amt, 0)
  const change = paid - total
  const L = (so: string, en: string) => (opts.lang === 'bi' ? `${so}/${en}` : t(so, en))
  const Row = ({ l, r, b }: { l: React.ReactNode; r: React.ReactNode; b?: boolean }) => (
    <div className="flex justify-between gap-[2mm]" style={{ fontWeight: b ? 800 : 400 }}><span>{l}</span><span style={{ whiteSpace: 'nowrap' }}>{r}</span></div>
  )
  return (
    <Doc className={`thermal w${w} ink-mono`}>
      <Page w={w} h="auto" style={{ padding: w === 80 ? '5mm 4.5mm 6mm' : '4mm 2.5mm 5mm' }}>
        <div className="flex flex-col items-center text-center">
          <div className="flex items-center gap-[2mm]">
            <span style={{ width: '9mm', height: '9mm', borderRadius: '2mm', background: '#000', color: '#fff', display: 'grid', placeItems: 'center', fontFamily: 'Outfit Variable, Outfit, sans-serif', fontWeight: 800, fontSize: '16pt' }}>H</span>
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontFamily: 'Outfit Variable, Outfit, sans-serif', fontWeight: 800, fontSize: w === 80 ? '12pt' : '10pt', lineHeight: 1 }}>HODAN</div>
              <div style={{ fontSize: '6pt', letterSpacing: '.18em' }}>FASHION & FOOTWEAR</div>
            </div>
          </div>
          <div style={{ marginTop: '2mm' }}>{receipt.branch.name} · {receipt.branch.addr}</div>
          <div>Tel {receipt.branch.phone}</div>
          <div>{TENANT.tin}</div>
        </div>
        <div className="dbl" />
        <div className="text-center" style={{ fontWeight: 800, fontSize: '9pt', letterSpacing: '.12em' }}>{L('RASIID IIB', 'SALES RECEIPT')}</div>
        {opts.stamp !== 'none' && <div className="text-center" style={{ fontWeight: 800, border: '.4mm solid #000', margin: '1.4mm 6mm 0', padding: '.6mm 0' }}>*** {opts.stamp === 'copy' ? L('NUQUL', 'COPY') : opts.stamp === 'paid' ? L('LA BIXIYAY', 'PAID') : opts.stamp.toUpperCase()} ***</div>}
        <div className="dash" />
        <Row l={`${L('Rasiid', 'Receipt')} #`} r={receipt.no} />
        <Row l={L('Taariikh', 'Date')} r={`${fdate(receipt.date, p('so', 'en') as 'so' | 'en')} ${receipt.time}`} />
        <Row l={L('Khasnaji', 'Cashier')} r={`${receipt.cashier} · ${receipt.till}`} />
        <Row l={L('Macmiil', 'Customer')} r={receipt.customer.name} />
        <div className="dash" />
        {receipt.lines.map((l) => (
          <div key={l.sku} style={{ marginBottom: '1.4mm' }}>
            <div style={{ fontWeight: 700 }}>{l.name}</div>
            <Row l={<span>&nbsp;&nbsp;{l.qty} × {usd(l.price)}{l.size ? ` · ${l.size}` : ''}{l.color ? ` · ${l.color}` : ''}</span>} r={usd(lineTotal(l))} />
          </div>
        ))}
        <div className="dash" />
        <Row l={L('Wadar-hoosaad', 'Subtotal')} r={usd(sub)} />
        <Row l={L('Qiimo-dhimis', 'Discount')} r={`-${usd(receipt.discount)}`} />
        <div className="dbl" />
        <div className="flex justify-between" style={{ fontWeight: 800, fontSize: w === 80 ? '12pt' : '10pt' }}><span>{L('WADARTA', 'TOTAL')}</span><span>{usd(total)}</span></div>
        {opts.dual && <Row l={L('Shilin', 'In SOS')} r={sos(total)} />}
        <div className="dash" />
        {receipt.tenders.map((x) => (
          <Fragment key={x.m}>
            <Row l={x.m} r={usd(x.amt)} />
            {x.ref && <div style={{ fontSize: '.9em' }}>&nbsp;&nbsp;Ref {x.ref} · {x.phone}</div>}
          </Fragment>
        ))}
        <Row l={L('Baaqi (Change)', 'Change')} r={usd(change)} b />
        <div className="dash" />
        <div className="text-center">
          <div style={{ fontWeight: 700 }}>★ {L('Dhibcaha Daacadda', 'Loyalty points')}: +{receipt.customer.earned} → {num(receipt.customer.points + receipt.customer.earned)}</div>
          <div style={{ marginTop: '1.4mm' }}>{L('Celin/beddel 7 maalmood gudahood rasiidkan la socda.', 'Returns/exchanges within 7 days with this receipt.')}</div>
        </div>
        <div className="flex flex-col items-center" style={{ marginTop: '3mm', gap: '2.4mm' }}>
          <Barcode value={receipt.no} height={w === 80 ? 9 : 7} width={w === 80 ? 1.35 : 1.05} fontSize={10} color="#000" />
          {opts.qr && (
            <div className="flex items-center gap-[2.4mm]" style={{ textAlign: 'left' }}>
              <QR value={`https://verify.sombill.so/r/${receipt.no}`} size={w === 80 ? 18 : 15} fg="#000" />
              <div style={{ fontSize: '.92em', maxWidth: w === 80 ? '38mm' : '26mm' }}>{L('Iska hubi rasiidka ama ka hel WhatsApp', 'Scan to verify or get it on WhatsApp')}</div>
            </div>
          )}
        </div>
        <div className="dash" />
        <div className="text-center" style={{ fontWeight: 800, fontSize: '9pt' }}>{L('MAHADSANID!', 'THANK YOU!')}</div>
        <div className="flex items-center justify-center gap-[1.4mm]" style={{ marginTop: '1.6mm', fontSize: '.86em' }}>
          <span>{L('Waxaa awood u siiyay', 'Powered by')}</span>
          <SomBillMark tone="mono" height={3.6} />
        </div>
      </Page>
    </Doc>
  )
}

/* ════════════════════ shared A4 items table ════════════════════ */
function ItemsTable({ lines, showDisc = true }: { lines: Line[]; showDisc?: boolean }) {
  const { opts } = useDoc()
  return (
    <table>
      <thead className="d-thead">
        <tr>
          <th style={{ width: '7mm' }}>#</th>
          <Th so="Alaabta" en="Item" />
          <Th so="Qty" en="Qty" className="num" style={{ width: '14mm' }} />
          <Th so="Qiimaha" en="Unit price" className="num" style={{ width: '20mm' }} />
          {showDisc && <Th so="Dhimis" en="Disc." className="num" style={{ width: '13mm' }} />}
          <Th so="Wadarta" en="Amount" className="num" style={{ width: '25mm' }} />
        </tr>
      </thead>
      <tbody className="d-tbody">
        {lines.map((l, i) => (
          <tr key={l.sku}>
            <td className="d-mono" style={{ color: 'var(--ink-3)' }}>{String(i + 1).padStart(2, '0')}</td>
            <td>
              <div style={{ fontWeight: 650 }}>{opts.lang === 'so' && l.so ? l.so : l.name}{opts.lang === 'bi' && l.so && <span className="d-inline-en"> · {l.so}</span>}</div>
              <div className="flex flex-wrap items-center" style={{ marginTop: '.8mm', gap: '.6mm' }}>
                <span className="d-mono" style={{ fontSize: '6.4pt', color: 'var(--ink-3)', marginRight: '1.2mm' }}>{l.sku}</span>
                <Variant size={l.size} color={l.color} hex={l.hex} />
              </div>
            </td>
            <td className="num d-mono">{num(l.qty)}</td>
            <td className="num"><Money v={l.price} /></td>
            {showDisc && <td className="num d-mono" style={{ color: l.disc ? 'var(--brand)' : 'var(--ink-3)' }}>{l.disc ? `${l.disc}%` : '—'}</td>}
            <td className="num"><Money v={lineTotal(l)} strong /></td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function Words({ v }: { v: number }) {
  const { opts } = useDoc()
  return (
    <div className="d-card" style={{ padding: '2.4mm 3mm', background: 'var(--wash)' }}>
      <div className="d-cap"><T so="Lacagta oo qoraal ah" en="Amount in words" inline /></div>
      <div style={{ fontSize: '7.8pt', fontWeight: 600, marginTop: '.8mm', fontStyle: 'italic' }}>{amountWords(v, opts.lang === 'en' ? 'en' : 'so')}</div>
      {opts.lang === 'bi' && <div style={{ fontSize: '6.8pt', color: 'var(--ink-3)', marginTop: '.4mm', fontStyle: 'italic' }}>{amountWords(v, 'en')}</div>}
    </div>
  )
}

/* ════════════════════ A4 TAX INVOICE ════════════════════ */
export function InvoiceDoc() {
  const { opts, primary } = useDoc()
  const gross = invoice.lines.reduce((a, l) => a + l.qty * l.price, 0)
  const sub = sum(invoice.lines)
  const disc = gross - sub
  const tax = r2(sub * 0.05)
  const total = r2(sub + tax + invoice.shipping)
  const due = r2(total - invoice.paid)
  return (
    <Doc>
      <Page w={210} h={297}>
        <Band title={{ so: 'Qaansheeg', en: 'Tax Invoice' }} number={invoice.no} />
        <div style={{ padding: '7mm 12mm 0', display: 'flex', flexDirection: 'column', gap: '5mm', flex: 1 }}>
          <Meta items={[
            { so: 'Taariikhda', en: 'Issue date', v: fdate(invoice.date, primary) },
            { so: 'Waqtiga bixinta', en: 'Due date', v: fdate(invoice.due, primary), strong: true },
            { so: 'Shuruudaha', en: 'Terms', v: <T so={invoice.terms.so} en={invoice.terms.en} inline /> },
            { so: 'Dalabka', en: 'Sales order', v: <span className="d-mono">{invoice.order}</span> },
            { so: 'Laanta', en: 'Branch', v: invoice.branch },
          ]} />
          <div className="grid gap-[3mm]" style={{ gridTemplateColumns: '1fr 1fr 34mm' }}>
            <Party so="Qaansheegga loo diray" en="Bill to" name={customer.name} lines={[
              <T key="a" so={customer.addr.so} en={customer.addr.en} inline />,
              <span key="b">{customer.contact} · {customer.phone}</span>,
              <span key="c" className="d-mono">{customer.tin} · {customer.acct}</span>,
            ]} />
            <Party so="Meesha loo dirayo" en="Ship to" accent="var(--accent)" name={`${customer.name} — Bakhaar`} lines={[
              <T key="a" so="Bakaara, Bakhaarka 3aad, Albaabka B" en="Bakaara, Store 3, Gate B" inline />,
              <span key="b"><T so="Iibiye" en="Sales rep" inline />: {invoice.rep}</span>,
              <span key="c"><T so="Gaadiid" en="Delivery" inline />: SomBill Fleet · TRK-22</span>,
            ]} />
            <div className="d-card flex flex-col items-center justify-center text-center" style={{ padding: '2mm' }}>
              {opts.qr ? <QR value={`https://verify.sombill.so/i/${invoice.no}`} size={21} /> : <Barcode value={invoice.no} height={8} width={.8} fontSize={7} />}
              <div className="d-cap" style={{ marginTop: '1.2mm' }}><T so="Hubi & bixi" en="Verify & pay" /></div>
            </div>
          </div>

          <ItemsTable lines={invoice.lines} />

          <div className="flex justify-between gap-[6mm]">
            <div className="flex flex-col gap-[3mm]" style={{ flex: 1 }}>
              <Words v={due} />
              <div>
                <div className="d-cap" style={{ marginBottom: '1.4mm' }}><T so="Habka lacag-bixinta · tixraac" en="Pay via · reference" inline /> <span className="d-mono" style={{ color: 'var(--brand)' }}>{invoice.no}</span></div>
                <PayRails compact />
              </div>
              <div style={{ fontSize: '6.8pt', color: 'var(--ink-2)' }}>
                <div className="d-cap" style={{ marginBottom: '.8mm' }}><T so="Shuruudaha" en="Terms & notes" inline /></div>
                <T so="Alaabta la iibiyay waxaa lagu celin karaa 14 maalmood gudahood haddii aysan isticmaalin. Lacag-bixinta daahda waxaa lagu dari karaa 1.5% bishii." en="Unused goods may be returned within 14 days. Late payments may attract 1.5% per month." />
              </div>
            </div>
            <div className="relative">
              <TotalsBox
                rows={[
                  { so: 'Wadarta alaabta', en: 'Gross', v: gross, muted: true },
                  { so: 'Qiimo-dhimis', en: 'Discounts', v: disc, neg: true },
                  { so: 'Wadar-hoosaad', en: 'Subtotal', v: sub },
                  { so: 'Canshuurta iibka 5%', en: 'Sales tax 5%', v: tax },
                  { so: 'Gaadiid', en: 'Delivery', v: invoice.shipping },
                  { so: 'Wadarta qaansheegga', en: 'Invoice total', v: total },
                  { so: 'Horay loo bixiyay', en: 'Paid on account', v: invoice.paid, neg: true },
                ]}
                total={due}
                totalLabel={{ so: 'Lagu leeyahay', en: 'Balance due' }}
              />
              <Stamp size={.9} style={{ top: '20mm', left: '12mm' }} />
            </div>
          </div>

          <div className="flex gap-[10mm]" style={{ marginTop: 'auto', paddingBottom: '4mm' }}>
            <Sign so="Waxaa diyaariyay" en="Prepared by" name="Mahad Cabdi Nuur" role="Sales · SP-07" signed />
            <Sign so="Waxaa ansixiyay" en="Authorised" name="Naima Shire" role="Accountant · ACC-02" signed />
            <Sign so="Macmiilka (helay)" en="Received by customer" name="" role={customer.contact} />
          </div>
        </div>
        <Footer page={1} pages={1} />
      </Page>
    </Doc>
  )
}

/* ════════════════════ PROFORMA / QUOTATION ════════════════════ */
export function ProformaDoc() {
  const { opts, primary } = useDoc()
  const sub = sum(proforma.lines)
  const units = proforma.lines.reduce((a, l) => a + l.qty, 0)
  const disc = r2(sub * proforma.discountPct / 100)
  const total = r2(sub - disc)
  return (
    <Doc>
      <Page w={210} h={297}>
        <Band title={{ so: 'Proforma', en: 'Quotation' }} number={proforma.no} />
        <div style={{ padding: '7mm 12mm 0', display: 'flex', flexDirection: 'column', gap: '5mm', flex: 1 }}>
          <div className="grid gap-[3mm]" style={{ gridTemplateColumns: '1.2fr 1fr' }}>
            <Party so="Loo diyaariyay" en="Prepared for" name={proforma.customer.name} lines={[
              <T key="a" so={proforma.customer.addr.so} en={proforma.customer.addr.en} inline />,
              <span key="b">{proforma.customer.contact} · {proforma.customer.phone}</span>,
              <span key="c" className="d-mono">{proforma.customer.acct}</span>,
            ]} />
            {/* validity "countdown" card */}
            <div className="d-card relative overflow-hidden" style={{ padding: '2.6mm 3.2mm' }}>
              <div className="d-cap"><T so="Wuu shaqaynayaa ilaa" en="Valid until" /></div>
              <div className="flex items-end justify-between">
                <div className="d-display" style={{ fontSize: '15pt', fontWeight: 800, color: 'var(--brand)', marginTop: '1mm' }}>{fdate(proforma.valid, primary)}</div>
                <div className="text-right">
                  <div className="d-mono" style={{ fontSize: '17pt', fontWeight: 800, lineHeight: 1 }}>14</div>
                  <div className="d-cap"><T so="maalmood" en="days" /></div>
                </div>
              </div>
              <div className="flex gap-[.6mm]" style={{ marginTop: '2mm' }}>
                {Array.from({ length: 14 }).map((_, i) => <span key={i} style={{ flex: 1, height: '1.6mm', borderRadius: '.6mm', background: i < 1 ? 'var(--ink)' : 'var(--grad)', opacity: i < 1 ? .25 : 1 - i * 0.045 }} />)}
              </div>
              <div style={{ fontSize: '6.6pt', color: 'var(--ink-3)', marginTop: '1.4mm' }}><T so="La soo saaray" en="Issued" inline />: {fdate(proforma.date, primary)} · {proforma.rep}</div>
            </div>
          </div>

          <ItemsTable lines={proforma.lines} showDisc={false} />

          {/* volume tiers */}
          <div className="d-card" style={{ padding: '2.6mm 3.2mm' }}>
            <div className="flex items-center justify-between">
              <div className="d-cap"><T so="Qiimo-dhimis xaddiga (kartoon)" en="Volume discount tiers" inline /></div>
              <div style={{ fontSize: '7pt' }}><T so="Dalabkaagu" en="Your order" inline />: <b className="d-mono">{units}</b> <T so="xabbo" en="units" /></div>
            </div>
            <div className="flex items-end gap-[2mm]" style={{ marginTop: '2mm' }}>
              {proforma.tiers.map((tr, i) => {
                const hit = units >= tr.min
                return (
                  <div key={i} style={{ flex: 1 }}>
                    <div style={{ height: `${6 + i * 3.5}mm`, borderRadius: '1.2mm', background: hit ? 'var(--grad)' : 'var(--wash-2)', boxShadow: hit ? '0 .6mm 0 #8E0005' : '0 .6mm 0 var(--rule)', color: hit ? '#fff' : 'var(--ink-3)', display: 'grid', placeItems: 'center', fontWeight: 800 }} className="d-mono">−{tr.off}%</div>
                    <div className="d-mono text-center" style={{ fontSize: '6.6pt', marginTop: '1mm', color: 'var(--ink-3)' }}>≥ {tr.min}</div>
                  </div>
                )
              })}
              <div style={{ flex: 2, fontSize: '7pt', color: 'var(--ink-2)', paddingLeft: '3mm' }}>
                <T so={`Waxaad heshay ${proforma.discountPct}% dhimis. Ku dar ${200 - units} xabbo si aad u hesho 8%.`} en={`You qualify for ${proforma.discountPct}% off. Add ${200 - units} units to unlock 8%.`} />
              </div>
            </div>
          </div>

          <div className="flex justify-between gap-[6mm]">
            <div className="flex flex-col gap-[3mm]" style={{ flex: 1 }}>
              <Words v={total} />
              <div className="flex items-center gap-[3mm] d-card" style={{ padding: '2.4mm 3mm' }}>
                {opts.qr && <QR value={`https://sombill.so/q/${proforma.no}/accept`} size={19} />}
                <div style={{ fontSize: '7.2pt' }}>
                  <div style={{ fontWeight: 700 }}><T so="Aqbal hal-guji" en="One-tap acceptance" /></div>
                  <div style={{ color: 'var(--ink-2)' }}><T so="Iskaan garee si aad u aqbasho; dalabka si toos ah ayuu iib u noqonayaa, rasiidkana WhatsApp ayaa laguu soo diri doonaa." en="Scan to accept — it converts to an order automatically and you get the invoice on WhatsApp." /></div>
                </div>
              </div>
            </div>
            <div className="relative">
              <TotalsBox rows={[
                { so: 'Wadar-hoosaad', en: 'Subtotal', v: sub },
                { so: `Dhimis xaddi ${proforma.discountPct}%`, en: `Volume discount ${proforma.discountPct}%`, v: disc, neg: true },
                { so: 'Canshuur (lama dabaqin)', en: 'Tax (not applied)', v: 0, muted: true },
              ]} total={total} totalLabel={{ so: 'Wadarta la qiyaasay', en: 'Quoted total' }} />
              <Stamp size={.9} style={{ top: '-2mm', left: '16mm' }} />
            </div>
          </div>

          <div className="grid gap-[3mm]" style={{ gridTemplateColumns: 'repeat(3, minmax(0,1fr))' }}>
            {[
              { so: 'Gaarsiinta', en: 'Delivery', b: { so: '3–5 maalmood ka dib aqbalaadda · bilaash Muqdisho gudaheeda', en: '3–5 days after acceptance · free within Mogadishu' } },
              { so: 'Lacag-bixinta', en: 'Payment', b: { so: '50% markaad aqbasho, 50% marka la keeno · EVC, Zaad, eDahab, bangi', en: '50% on acceptance, 50% on delivery · EVC, Zaad, eDahab, bank' } },
              { so: 'Dammaanad', en: 'Guarantee', b: { so: 'Beddel cabbir bilaash ah 14 maalmood · alaab asal ah 100%', en: 'Free size exchange for 14 days · 100% genuine stock' } },
            ].map((c) => (
              <div key={c.en} className="d-card" style={{ padding: '2.6mm 3mm', borderTop: '1mm solid var(--brand-3)' }}>
                <div className="d-cap"><T so={c.so} en={c.en} inline /></div>
                <div style={{ fontSize: '7pt', color: 'var(--ink-2)', marginTop: '1mm' }}><T so={c.b.so} en={c.b.en} /></div>
              </div>
            ))}
          </div>
          {opts.lang !== 'bi' && <PayRails />}

          <div className="flex gap-[10mm]" style={{ marginTop: 'auto', paddingBottom: '4mm' }}>
            <Sign so="Iibiyaha" en="Sales representative" name="Mahad Cabdi Nuur" role="SP-07 · +252 61 330 7712" signed />
            <Sign so="Aqbalaadda macmiilka" en="Customer acceptance" name="" role={<T so="Magac, saxiix & taariikh" en="Name, signature & date" inline />} />
          </div>
        </div>
        <Footer page={1} pages={1} note={opts.lang === 'en' ? 'This proforma is not a tax invoice. Prices may change after the validity date.' : 'Proforma-gani ma aha qaansheeg canshuureed. Qiimaha waa la beddeli karaa ka dib taariikhda dhicitaanka.'} />
      </Page>
    </Doc>
  )
}

/* ════════════════════ CREDIT NOTE ════════════════════ */
export function CreditNoteDoc() {
  const { primary } = useDoc()
  const sub = sum(creditNote.lines)
  const tax = r2(sub * 0.05)
  const total = r2(sub + tax)
  return (
    <Doc>
      <Page w={210} h={148}>
        <Band compact title={{ so: 'Warqad Deyn-celin', en: 'Credit Note' }} number={creditNote.no} />
        <div style={{ padding: '5mm 12mm 0', display: 'flex', flexDirection: 'column', gap: '4mm', flex: 1 }}>
          <div className="grid gap-[3mm]" style={{ gridTemplateColumns: '1.1fr 1fr 1fr' }}>
            <Party so="Macmiilka" en="Customer" name={customer.name} lines={[<span key="a" className="d-mono">{customer.acct} · {customer.phone}</span>]} />
            <Meta cols={1} items={[{ so: 'Qaansheegga asalka', en: 'Original invoice', v: <span className="d-mono">{creditNote.invoice}</span> }]} />
            <Meta cols={1} items={[{ so: 'Taariikhda', en: 'Date', v: fdate(creditNote.date, primary) }]} />
          </div>
          <div className="d-card d-rule-l" style={{ padding: '2mm 3mm', fontSize: '7.6pt' }}>
            <span className="d-cap"><T so="Sababta" en="Reason" inline />: </span><T so={creditNote.reason.so} en={creditNote.reason.en} />
          </div>
          <div className="flex gap-[6mm] items-start">
            <div style={{ flex: 1 }}><ItemsTable lines={creditNote.lines} showDisc={false} /></div>
            <div className="relative">
              <TotalsBox rows={[{ so: 'Wadar-hoosaad', en: 'Subtotal', v: sub }, { so: 'Canshuur 5%', en: 'Tax 5%', v: tax }]} total={total} totalLabel={{ so: 'Deyn la celiyay', en: 'Credit issued' }}
                sub={<div style={{ fontSize: '6.6pt', color: 'var(--ink-2)', marginTop: '2mm' }}><T so={creditNote.refund.so} en={creditNote.refund.en} /></div>} />
              <Stamp size={.8} style={{ top: '-4mm', left: '-18mm' }} />
            </div>
          </div>
        </div>
        <Footer />
      </Page>
    </Doc>
  )
}

export { Sos }
