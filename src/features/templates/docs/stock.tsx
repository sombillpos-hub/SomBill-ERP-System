import { fdate, num, usd } from '@templates/lib/utils'
import { carton, grn, labelItems, po, r2, supplier, transfer, lineTotal } from '@templates/data/samples'
import { Band, Barcode, Doc, Footer, Meta, Money, Page, Party, QR, Section, Sign, Stamp, T, TENANT, Th, TotalsBox, useDoc, Variant } from './kit'

/* ════════════════════ PURCHASE ORDER ════════════════════ */
export function PurchaseOrderDoc() {
  const { primary, opts } = useDoc()
  const sub = po.lines.reduce((a, l) => a + lineTotal(l), 0)
  const adv = r2(sub * 0.3)
  const steps = [
    { so: 'La dalbaday', en: 'Ordered', d: '02 Dec', on: true },
    { so: 'Warshadda', en: 'In production', d: '10 Dec', on: true },
    { so: 'Markab saaran', en: 'Shipped', d: '18 Dec', on: false },
    { so: 'Dekedda Xamar', en: 'At port', d: '05 Jan', on: false },
    { so: 'Bakhaarka', en: 'Received', d: '08 Jan', on: false },
  ]
  return (
    <Doc>
      <Page w={210} h={297}>
        <Band title={{ so: 'Dalab Iibsi', en: 'Purchase Order' }} number={po.no} />
        <div style={{ padding: '7mm 12mm 0', display: 'flex', flexDirection: 'column', gap: '5mm', flex: 1 }}>
          <Meta items={[
            { so: 'Taariikhda', en: 'PO date', v: fdate(po.date, primary) },
            { so: 'La filayo', en: 'Expected', v: fdate(po.eta, primary), strong: true },
            { so: 'Incoterm', en: 'Incoterm', v: po.incoterm },
            { so: 'Lacag-bixinta', en: 'Payment', v: <T so={po.pay.so} en={po.pay.en} /> },
            { so: 'Lacagta', en: 'Currency', v: 'USD' },
          ]} />
          <div className="grid gap-[3mm]" style={{ gridTemplateColumns: '1fr 1fr' }}>
            <Party so="Alaab-qeybiyaha" en="Supplier" name={supplier.name} lines={[
              <T key="a" so={supplier.addr.so} en={supplier.addr.en} inline />,
              <span key="b">{supplier.contact} · {supplier.phone}</span>,
              <span key="c" className="d-mono">{supplier.email} · {supplier.code}</span>,
            ]} />
            <Party so="Geynta" en="Deliver to" accent="var(--accent)" name={po.shipTo} lines={[
              <T key="a" so="Wadada Dekedda, Muqdisho · Albaabka 4" en="Port Road, Mogadishu · Gate 4" inline />,
              <span key="b">Yusuf Daahir Warsame · +252 61 555 9020</span>,
              <span key="c" className="d-mono">{TENANT.tin}</span>,
            ]} />
          </div>

          {/* shipment tracker */}
          <div className="d-card" style={{ padding: '3mm 4mm' }}>
            <div className="flex items-start">
              {steps.map((s, i) => (
                <div key={i} className="flex flex-col items-center text-center" style={{ flex: 1, position: 'relative' }}>
                  {i > 0 && <span style={{ position: 'absolute', zIndex: 0, top: '2.8mm', right: '50%', width: '100%', height: '.8mm', background: s.on ? 'var(--grad)' : 'repeating-linear-gradient(90deg, var(--rule) 0 2mm, transparent 2mm 3.4mm)' }} />}
                  <span className={s.on ? 'd-cube' : ''} style={{ position: 'relative', zIndex: 1, width: '6.4mm', height: '6.4mm', borderRadius: '1.6mm', background: s.on ? undefined : '#fff', border: s.on ? undefined : '.35mm solid var(--rule)', fontSize: '7pt', fontWeight: 800, display: 'grid', placeItems: 'center', color: s.on ? '#fff' : 'var(--ink-3)' }}>{i + 1}</span>
                  <div style={{ fontSize: '7pt', fontWeight: 700, marginTop: '1.4mm' }}><T so={s.so} en={s.en} /></div>
                  <div className="d-mono" style={{ fontSize: '6.4pt', color: 'var(--ink-3)' }}>{s.d}</div>
                </div>
              ))}
            </div>
          </div>

          <table>
            <thead className="d-thead">
              <tr>
                <th style={{ width: '7mm' }}>#</th>
                <Th so="Alaabta" en="Item" />
                <Th so="Kartoon" en="Cartons" className="num" style={{ width: '16mm' }} />
                <Th so="Xabbo" en="Units" className="num" style={{ width: '16mm' }} />
                <Th so="Kharash/xabbo" en="Unit cost" className="num" style={{ width: '20mm' }} />
                <Th so="Wadarta" en="Amount" className="num" style={{ width: '25mm' }} />
              </tr>
            </thead>
            <tbody className="d-tbody">
              {po.lines.map((l, i) => (
                <tr key={l.sku}>
                  <td className="d-mono" style={{ color: 'var(--ink-3)' }}>{String(i + 1).padStart(2, '0')}</td>
                  <td>
                    <div style={{ fontWeight: 650 }}>{l.name}</div>
                    <div className="flex items-center" style={{ marginTop: '.8mm' }}>
                      <span className="d-mono" style={{ fontSize: '6.4pt', color: 'var(--ink-3)', marginRight: '1.2mm' }}>{l.sku}</span>
                      <Variant size={l.size} color={l.color} hex={l.hex} />
                    </div>
                  </td>
                  <td className="num d-mono">{num(l.qty / po.cartons[i])} <span style={{ color: 'var(--ink-3)', fontSize: '6.4pt' }}>×{po.cartons[i]}</span></td>
                  <td className="num d-mono">{num(l.qty)}</td>
                  <td className="num"><Money v={l.price} /></td>
                  <td className="num"><Money v={lineTotal(l)} strong /></td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="flex justify-between gap-[6mm]">
            <div style={{ flex: 1, fontSize: '7pt', color: 'var(--ink-2)' }} className="flex flex-col gap-[2.4mm]">
              <Section so="Tilmaamaha alaab-qeybiyaha" en="Supplier instructions" />
              {[
                { so: 'Kartoon kasta ku dhaji summadda SKU + cabbirka + tirada.', en: 'Mark every carton with SKU, size run and quantity.' },
                { so: 'Ku lifaaq packing list, commercial invoice iyo certificate of origin.', en: 'Attach packing list, commercial invoice and certificate of origin.' },
                { so: 'Wax ka duwan dalabkan (cabbir, midab, tiro) waa in qoraal lagu ogolaadaa.', en: 'Any deviation (size, colour, qty) must be approved in writing.' },
              ].map((x, i) => (
                <div key={i} className="flex gap-[2mm]"><span className="d-mono" style={{ color: 'var(--brand)', fontWeight: 700 }}>0{i + 1}</span><span><T so={x.so} en={x.en} /></span></div>
              ))}
              {opts.qr && (
                <div className="flex items-center gap-[2.4mm]" style={{ marginTop: '1mm' }}>
                  <QR value={`https://sombill.so/supplier/${po.no}`} size={16} />
                  <span><T so="Alaab-qeybiyaha: iskaan si aad u xaqiijiso dalabka & u cusboonaysiiso taariikhda rarka." en="Supplier portal: scan to confirm this PO and update shipping dates." /></span>
                </div>
              )}
            </div>
            <div className="relative">
              <TotalsBox rows={[
                { so: 'Wadar-hoosaad', en: 'Subtotal', v: sub },
                { so: 'Rar + caymis (CIF)', en: 'Freight + insurance (CIF)', v: 0, muted: true },
                { so: 'Horumaris 30% (la bixiyay)', en: '30% advance (paid)', v: adv, neg: true },
              ]} total={r2(sub - adv)} totalLabel={{ so: 'Haraaga markuu yimaado', en: 'Balance on arrival' }} />
            </div>
          </div>

          <div className="flex gap-[10mm]" style={{ marginTop: 'auto', paddingBottom: '4mm' }}>
            <Sign so="Waxaa codsaday" en="Requested by" name="Yusuf Daahir Warsame" role="Inventory Manager · INV-01" signed />
            <div className="relative flex" style={{ flex: 1 }}><Sign so="Waxaa ansixiyay" en="Approved by" name="Hodan Abdi" role="Owner / Managing Director" signed /><Stamp size={.8} style={{ top: '-10mm', left: '22mm' }} /></div>
            <Sign so="Alaab-qeybiyaha" en="Supplier acknowledgement" name="" role={supplier.name} />
          </div>
        </div>
        <Footer page={1} pages={1} />
      </Page>
    </Doc>
  )
}

/* ════════════════════ GOODS RECEIVED NOTE ════════════════════ */
export function GrnDoc() {
  const { primary } = useDoc()
  const value = grn.lines.reduce((a, l) => a + (l.received - l.damaged) * l.cost, 0)
  const landedTotal = grn.landed.reduce((a, x) => a + x.v, 0)
  const factor = landedTotal / value
  const colors = ['#BC0007', '#E94312', '#FC8321', '#F7B27A']
  return (
    <Doc>
      <Page w={210} h={297}>
        <Band title={{ so: 'Helitaanka Alaabta', en: 'Goods Received Note' }} number={grn.no} />
        <div style={{ padding: '7mm 12mm 0', display: 'flex', flexDirection: 'column', gap: '5mm', flex: 1 }}>
          <Meta items={[
            { so: 'Taariikhda', en: 'Received', v: fdate(grn.date, primary) },
            { so: 'Dalabka', en: 'Purchase order', v: <span className="d-mono">{grn.po}</span>, strong: true },
            { so: 'B/L', en: 'Bill of lading', v: <span className="d-mono">{grn.bl}</span> },
            { so: 'Konteenar', en: 'Container', v: <span className="d-mono" style={{ fontSize: '7.4pt' }}>{grn.container}</span> },
            { so: 'Dekedda', en: 'Dock', v: grn.dock },
          ]} />
          <div className="grid gap-[3mm]" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
            <Party so="Alaab-qeybiyaha" en="Supplier" name={supplier.name} lines={[<span key="a" className="d-mono">{supplier.code} · {supplier.phone}</span>]} />
            <Party so="Bakhaarka" en="Received at" accent="var(--accent)" name="Central Warehouse" lines={[<span key="a">Yusuf Daahir · INV-01</span>]} />
            <div className="d-card" style={{ padding: '2.4mm 3mm' }}>
              <div className="d-cap"><T so="Hubinta tayada (QC)" en="Quality check" inline /></div>
              {[
                { so: 'Shaabadda konteenarka waa sax', en: 'Container seal intact', ok: true },
                { so: 'Tirinta la xaqiijiyay (2 qof)', en: 'Count verified (2-person)', ok: true },
                { so: '14 sawir dhaawac ah la kaydiyay', en: '14 damage photos stored', ok: true },
                { so: 'Farqiga AD-SMB: −4 xabbo', en: 'Short on AD-SMB: −4 units', ok: false },
              ].map((c, i) => (
                <div key={i} className="flex items-center gap-[1.6mm]" style={{ fontSize: '6.8pt', marginTop: '.8mm' }}>
                  <span style={{ width: '3mm', height: '3mm', borderRadius: '.8mm', display: 'grid', placeItems: 'center', background: c.ok ? '#0F8A5F' : '#E5A400', color: '#fff', fontSize: '6pt', fontWeight: 800 }}>{c.ok ? '✓' : '!'}</span>
                  <T so={c.so} en={c.en} />
                </div>
              ))}
            </div>
          </div>

          <table>
            <thead className="d-thead">
              <tr>
                <Th so="Alaabta" en="Item" />
                <Th so="La dalbaday" en="Ordered" className="num" />
                <Th so="La helay" en="Received" className="num" />
                <Th so="Farqi" en="Var." className="num" />
                <Th so="Dhaawac" en="Damaged" className="num" />
                <Th so="Kharash" en="FOB cost" className="num" />
                <Th so="Kharash dhab" en="Landed" className="num" />
                <Th so="Qiimaha" en="Value" className="num" />
              </tr>
            </thead>
            <tbody className="d-tbody">
              {grn.lines.map((l) => {
                const varc = l.received - l.ordered
                const landed = l.cost * (1 + factor)
                return (
                  <tr key={l.sku}>
                    <td><div style={{ fontWeight: 650 }}>{l.name}</div><div className="d-mono" style={{ fontSize: '6.4pt', color: 'var(--ink-3)' }}>{l.sku}</div></td>
                    <td className="num d-mono">{num(l.ordered)}</td>
                    <td className="num d-mono" style={{ fontWeight: 700 }}>{num(l.received)}</td>
                    <td className="num d-mono" style={{ color: varc ? 'var(--brand)' : 'var(--ink-3)' }}>{varc ? varc : '0'}</td>
                    <td className="num d-mono" style={{ color: l.damaged ? '#B26B00' : 'var(--ink-3)' }}>{l.damaged || '—'}</td>
                    <td className="num"><Money v={l.cost} /></td>
                    <td className="num" style={{ color: 'var(--brand)' }}><Money v={landed} strong /></td>
                    <td className="num"><Money v={(l.received - l.damaged) * landed} strong /></td>
                  </tr>
                )
              })}
            </tbody>
          </table>

          <div className="flex justify-between gap-[6mm]">
            <div style={{ flex: 1 }}>
              <Section so="Qaybinta kharashka dhabta ah" en="Landed cost allocation" right={<span className="d-mono" style={{ fontSize: '7pt', color: 'var(--brand)', fontWeight: 700 }}>+{(factor * 100).toFixed(1)}% {`→`} <T so="qiimaha" en="by value" /></span>} />
              <div className="flex" style={{ height: '7mm', borderRadius: '1.6mm', overflow: 'hidden', boxShadow: '0 .8mm 0 #8E0005' }}>
                {grn.landed.map((x, i) => <div key={i} style={{ width: `${(x.v / landedTotal) * 100}%`, background: colors[i], color: i > 2 ? 'var(--ink)' : '#fff', display: 'grid', placeItems: 'center', fontSize: '6.6pt', fontWeight: 700 }} className="d-mono">{Math.round((x.v / landedTotal) * 100)}%</div>)}
              </div>
              <div className="grid gap-[1.4mm]" style={{ gridTemplateColumns: '1fr 1fr', marginTop: '2.4mm' }}>
                {grn.landed.map((x, i) => (
                  <div key={i} className="flex items-center justify-between" style={{ fontSize: '7pt' }}>
                    <span className="flex items-center gap-[1.4mm]"><span style={{ width: '2.4mm', height: '2.4mm', borderRadius: '.6mm', background: colors[i] }} /><T so={x.so} en={x.en} /></span>
                    <span className="d-mono">{usd(x.v)}</span>
                  </div>
                ))}
              </div>
              <div style={{ fontSize: '6.8pt', color: 'var(--ink-2)', marginTop: '3mm' }}>
                <T so="7 xabbo oo dhaawac ah ayaa loo wareejiyay Quarantine (Q-01) si alaab-qeybiyaha loogu soo celiyo. Farqiga waxaa loo diray Claim #CL-0031." en="7 damaged units moved to Quarantine (Q-01) for supplier return. Shortage raised as claim #CL-0031." />
              </div>
            </div>
            <div className="relative">
              <TotalsBox rows={[
                { so: 'Qiimaha FOB (la aqbalay)', en: 'FOB value (accepted)', v: value },
                { so: 'Kharashyada soo dejinta', en: 'Landed charges', v: landedTotal },
              ]} total={value + landedTotal} totalLabel={{ so: 'Qiimaha kaydka cusub', en: 'Stock value added' }} />
              <Stamp style={{ top: '-6mm', left: '-26mm' }} />
            </div>
          </div>

          <div className="grid gap-[3mm]" style={{ gridTemplateColumns: '1.5fr 1fr' }}>
            <div className="d-card" style={{ padding: '3mm 3.4mm' }}>
              <Section so="Meelaynta bakhaarka (putaway)" en="Putaway to bins" />
              <div className="grid gap-[1.6mm]" style={{ gridTemplateColumns: 'repeat(4, minmax(0,1fr))' }}>
                {[{ b: 'A-03', s: 'NK-AF1-W', q: 238, z: 'Zone A · Kabo' }, { b: 'A-05', s: 'AD-SMB-BK', q: 176, z: 'Zone A · Kabo' }, { b: 'C-01', s: 'AB-LIN-BG', q: 295, z: 'Zone C · Dhar' }, { b: 'D-02', s: 'DR-CHF-MX', q: 800, z: 'Zone D · Garbasaar' }].map((x) => (
                  <div key={x.b} style={{ border: '.3mm solid var(--rule)', borderRadius: '1.6mm', padding: '1.6mm 2mm', background: 'var(--wash)' }}>
                    <div className="d-mono" style={{ fontSize: '11pt', fontWeight: 800, color: 'var(--brand)' }}>{x.b}</div>
                    <div className="d-mono" style={{ fontSize: '6.2pt', color: 'var(--ink-3)' }}>{x.s}</div>
                    <div style={{ fontSize: '7pt', fontWeight: 700, marginTop: '.6mm' }}>{x.q} <T so="xabbo" en="units" /></div>
                    <div style={{ fontSize: '6pt', color: 'var(--ink-3)' }}>{x.z}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="d-card d-rule-l" style={{ padding: '3mm 3.4mm', borderLeftColor: '#E5A400' }}>
              <div className="d-cap"><T so="Dacwad alaab-qeybiye" en="Supplier claim" inline /></div>
              <div className="d-mono" style={{ fontSize: '11pt', fontWeight: 800, marginTop: '1mm' }}>CL-0031</div>
              <div style={{ fontSize: '7pt', color: 'var(--ink-2)', marginTop: '1mm' }}><T so="4 × AD-SMB-BK maqan + 7 dhaawac → $391.86 credit la sugayo" en="4 × AD-SMB-BK short + 7 damaged → $391.86 credit pending" /></div>
              <div className="d-mono" style={{ fontSize: '6.6pt', color: 'var(--ink-3)', marginTop: '1mm' }}>→ export@baiyunfootwear.cn</div>
            </div>
          </div>

          <div className="flex gap-[10mm]" style={{ marginTop: 'auto', paddingBottom: '4mm' }}>
            <Sign so="Waxaa helay" en="Received by" name="Yusuf Daahir Warsame" role="INV-01" signed />
            <Sign so="Waxaa tiriyay" en="Counted by" name="Bashiir Cali" role="Storekeeper · WH" signed />
            <Sign so="Xisaabiyaha" en="Accounts" name="Naima Shire" role="ACC-02" />
          </div>
        </div>
        <Footer page={1} pages={1} />
      </Page>
    </Doc>
  )
}

/* ════════════════════ STOCK TRANSFER NOTE ════════════════════ */
function Truck() {
  return (
    <svg viewBox="0 0 64 30" style={{ height: '9mm' }}>
      <rect x="1" y="4" width="38" height="18" rx="2" fill="url(#tg)" />
      <path d="M39 9 h12 l8 7 v6 h-20 z" fill="#1C0F0C" />
      <rect x="43" y="11" width="8" height="5" rx="1" fill="#8fc3ff" />
      <circle cx="12" cy="24" r="4.4" fill="#1C0F0C" /><circle cx="12" cy="24" r="1.6" fill="#fff" />
      <circle cx="50" cy="24" r="4.4" fill="#1C0F0C" /><circle cx="50" cy="24" r="1.6" fill="#fff" />
      <text x="20" y="16" textAnchor="middle" fill="#fff" fontSize="6" fontWeight="800" fontFamily="Outfit Variable, Outfit">SomBill</text>
      <defs><linearGradient id="tg" x1="0" x2="1"><stop offset="0" stopColor="#BC0007" /><stop offset="1" stopColor="#FC8321" /></linearGradient></defs>
    </svg>
  )
}
export function TransferDoc() {
  const { primary, opts } = useDoc()
  const units = transfer.lines.reduce((a, l) => a + l.qty, 0)
  const ctns = transfer.lines.reduce((a, l) => a + l.cartons, 0)
  const End = ({ code, b, so, en }: { code: string; b: typeof transfer.from; so: string; en: string }) => (
    <div className="d-card" style={{ padding: '3mm 3.4mm', width: '58mm' }}>
      <div className="d-cap"><T so={so} en={en} inline /></div>
      <div className="flex items-center gap-[2.4mm]" style={{ marginTop: '1.2mm' }}>
        <span className="d-cube d-mono" style={{ width: '13mm', height: '9mm', fontSize: '9pt', fontWeight: 800 }}>{code}</span>
        <div>
          <div className="d-display" style={{ fontSize: '10.5pt', fontWeight: 700, lineHeight: 1.1 }}>{b.name}</div>
          <div style={{ fontSize: '6.8pt', color: 'var(--ink-3)' }}>{b.city}</div>
        </div>
      </div>
      <div style={{ fontSize: '6.8pt', marginTop: '1.4mm', color: 'var(--ink-2)' }}>{b.who}</div>
    </div>
  )
  return (
    <Doc>
      <Page w={210} h={297}>
        <Band title={{ so: 'U-wareejinta Kaydka', en: 'Stock Transfer Note' }} number={transfer.no} />
        <div style={{ padding: '7mm 12mm 0', display: 'flex', flexDirection: 'column', gap: '5mm', flex: 1 }}>
          {/* route */}
          <div className="flex items-center justify-between gap-[3mm]">
            <End code="CWH" b={transfer.from} so="Laga diray" en="From" />
            <div className="flex flex-col items-center" style={{ flex: 1 }}>
              <Truck />
              <div style={{ width: '100%', height: '.8mm', marginTop: '1mm', background: 'repeating-linear-gradient(90deg, var(--brand) 0 2.4mm, transparent 2.4mm 4mm)' }} />
              <div className="d-mono" style={{ fontSize: '6.8pt', marginTop: '1.2mm', color: 'var(--ink-2)' }}>~1,480 km · ETA {fdate(transfer.eta, primary)}</div>
            </div>
            <End code="HGA" b={transfer.to} so="Loo diray" en="To" />
          </div>
          <Meta items={[
            { so: 'Taariikhda', en: 'Date', v: fdate(transfer.date, primary) },
            { so: 'Kartoonada', en: 'Cartons', v: <span className="d-mono">{ctns}</span>, strong: true },
            { so: 'Xabbo', en: 'Units', v: <span className="d-mono">{num(units)}</span>, strong: true },
            { so: 'Gaadiidka', en: 'Vehicle', v: transfer.vehicle },
            { so: 'Darawalka', en: 'Driver', v: <span style={{ fontSize: '7.2pt' }}>{transfer.driver}</span> },
          ]} />

          <table>
            <thead className="d-thead">
              <tr>
                <Th so="Bin" en="Bin" style={{ width: '19mm' }} />
                <Th so="Alaabta" en="Item" />
                <Th so="Cabbir" en="Size" className="ctr" style={{ width: '12mm' }} />
                <Th so="Kartoon" en="Ctns" className="num" style={{ width: '14mm' }} />
                <Th so="La diray" en="Sent" className="num" style={{ width: '15mm' }} />
                <Th so="La helay" en="Received" className="ctr" style={{ width: '18mm' }} />
                <Th so="Faallo" en="Note" style={{ width: '22mm' }} />
              </tr>
            </thead>
            <tbody className="d-tbody">
              {transfer.lines.map((l) => (
                <tr key={l.sku}>
                  <td className="d-mono" style={{ fontWeight: 700, color: 'var(--brand)', whiteSpace: 'nowrap' }}>{l.bin}</td>
                  <td><div style={{ fontWeight: 650 }}>{l.name}</div><div className="d-mono" style={{ fontSize: '6.4pt', color: 'var(--ink-3)' }}>{l.sku}</div></td>
                  <td className="ctr" style={{ fontWeight: 700 }}>{l.size}</td>
                  <td className="num d-mono">{l.cartons}</td>
                  <td className="num d-mono" style={{ fontWeight: 700 }}>{l.qty}</td>
                  <td className="ctr"><span style={{ display: 'inline-block', width: '12mm', height: '5mm', border: '.3mm solid var(--ink-3)', borderRadius: '1mm' }} /></td>
                  <td><span style={{ display: 'block', borderBottom: '.25mm dotted var(--ink-3)', height: '4mm' }} /></td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="flex gap-[5mm]">
            <div className="d-card flex-1" style={{ padding: '3mm 3.4mm', fontSize: '7pt', color: 'var(--ink-2)' }}>
              <Section so="Tilmaamaha" en="Instructions" />
              <div><T so="1. Laanta helaysa: iskaan garee kartoon kasta ama QR-ka hoose si kaydku si toos ah ugu soo galo." en="1. Receiving branch: scan each carton or the QR below to book stock in automatically." /></div>
              <div style={{ marginTop: '1mm' }}><T so="2. Farqi ama dhaawac? Ku qor tiirka 'Faallo' oo sawir ku soo dir app-ka." en="2. Shortage or damage? Write it in 'Note' and attach a photo in the app." /></div>
              <div style={{ marginTop: '1mm' }}><T so="3. Kartoonada waxay leeyihiin shaabad amni (seal) — ha aqbalin haddii la jabiyay." en="3. Cartons are security-sealed — do not accept if a seal is broken." /></div>
            </div>
            <div className="d-card flex flex-col items-center justify-center" style={{ padding: '3mm', width: '40mm', position: 'relative' }}>
              {opts.qr ? <QR value={`https://sombill.so/rcv/${transfer.no}`} size={22} /> : <Barcode value={transfer.no} height={9} width={.9} fontSize={7} />}
              <div className="d-cap" style={{ marginTop: '1.4mm', textAlign: 'center' }}><T so="Iskaan si loo helo" en="Scan to receive" /></div>
              <Stamp size={.7} style={{ top: '-8mm', left: '-14mm' }} />
            </div>
          </div>

          <div className="d-card" style={{ padding: '3mm 3.4mm' }}>
            <Section so="Liiska kartoonada (12)" en="Carton manifest (12)" right={<span style={{ fontSize: '6.6pt', color: 'var(--ink-3)' }}><T so="Calaamadee ✓ marka la helo" en="Tick ✓ on arrival" inline /></span>} />
            <div className="grid gap-[2mm]" style={{ gridTemplateColumns: 'repeat(12, minmax(0,1fr))' }}>
              {Array.from({ length: 12 }).map((_, i) => (
                <div key={i} className="flex flex-col items-center gap-[1mm]">
                  <span className="d-cube d-mono" style={{ width: '9mm', height: '8mm', fontSize: '7.4pt', fontWeight: 800 }}>{String(i + 1).padStart(2, '0')}</span>
                  <span className="d-mono" style={{ fontSize: '5.6pt', color: 'var(--ink-3)' }}>{['A-03', 'A-03', 'A-03', 'A-03', 'A-03', 'A-05', 'A-05', 'C-01', 'C-01', 'C-01', 'C-01', 'D-02'][i]}</span>
                  <span style={{ width: '4mm', height: '4mm', border: '.3mm solid var(--ink-3)', borderRadius: '.8mm' }} />
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-[8mm]" style={{ marginTop: 'auto', paddingBottom: '4mm' }}>
            <Sign so="Waxaa diray" en="Dispatched by" name={transfer.from.who} role="Central Warehouse" signed />
            <Sign so="Darawalka" en="Driver" name="Cumar Jaamac" role={transfer.vehicle} signed />
            <Sign so="Waxaa helay" en="Received by" name={transfer.to.who} role={transfer.to.name} />
          </div>
        </div>
        <Footer page={1} pages={1} />
      </Page>
    </Doc>
  )
}

/* ════════════════════ PRODUCT LABELS ════════════════════ */
function Label({ it, w, h }: { it: (typeof labelItems)[number]; w: number; h: number }) {
  const { t } = useDoc()
  const small = w < 60
  return (
    <div style={{ width: `${w}mm`, height: `${h}mm`, padding: small ? '1.6mm 2mm' : '2.2mm 3mm', display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden', background: '#fff' }}>
      <div style={{ position: 'absolute', right: 0, top: 0, width: small ? '5mm' : '7mm', height: small ? '5mm' : '7mm', background: 'linear-gradient(225deg, #FC8321 50%, transparent 50%)' }} />
      <div className="flex items-center justify-between" style={{ fontSize: '5.4pt', fontWeight: 800, letterSpacing: '.14em' }}>
        <span style={{ color: 'var(--brand)' }}>HODAN</span>
        <span style={{ color: 'var(--ink-3)', marginRight: small ? '4mm' : '6mm', letterSpacing: '.06em' }}>{t(it.cat.so, it.cat.en).toUpperCase()}</span>
      </div>
      <div className="d-display" style={{ fontSize: small ? '7.4pt' : '8.6pt', fontWeight: 700, lineHeight: 1.1, marginTop: '.6mm', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{it.name}</div>
      <div className="flex items-end justify-between" style={{ marginTop: '.4mm' }}>
        <div className="flex items-center gap-[.8mm]">
          <span style={{ background: 'var(--ink)', color: '#fff', borderRadius: '1mm', padding: '0 1.4mm', fontWeight: 800, fontSize: small ? '7pt' : '8pt' }} className="d-mono">{it.size}</span>
          {!small && <span className="chip"><span className="swatch" style={{ background: it.hex }} />{it.color}</span>}
        </div>
        <div className="text-right" style={{ lineHeight: 1 }}>
          {it.was && <div className="d-mono" style={{ fontSize: '6pt', color: 'var(--ink-3)', textDecoration: 'line-through' }}>{usd(it.was)}</div>}
          <div className="d-mono" style={{ fontSize: small ? '11pt' : '13pt', fontWeight: 800, color: it.was ? 'var(--brand)' : 'var(--ink)' }}>{usd(it.price)}</div>
        </div>
      </div>
      <div style={{ marginTop: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'center' }}><Barcode value={it.ean} format="EAN13" height={small ? 8 : 11} width={small ? 1.3 : 1.75} fontSize={small ? 9 : 11} /></div>
      </div>
    </div>
  )
}
export function LabelsDoc() {
  const { opts } = useDoc()
  if (opts.labelKind === 'roll') {
    // continuous thermal roll 50 × 30 mm with 2 mm gaps
    return (
      <Doc>
        <Page w={54} h="auto" style={{ padding: '2mm', background: '#F4EEE9' }}>
          <div className="flex flex-col gap-[2mm]">
            {labelItems.map((it) => (
              <div key={it.sku} style={{ borderRadius: '1.6mm', overflow: 'hidden', boxShadow: '0 0 0 .2mm #ddd' }}><Label it={it} w={50} h={30} /></div>
            ))}
          </div>
        </Page>
      </Doc>
    )
  }
  // A4 sheet 3 × 8 (70 × 37 mm, e.g. Avery 3474)
  const cells = Array.from({ length: 24 }, (_, i) => labelItems[i % labelItems.length])
  return (
    <Doc>
      <Page w={210} h={297} style={{ padding: '0.5mm 0' }}>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(3, 70mm)', gridAutoRows: '37mm' }}>
          {cells.map((it, i) => (
            <div key={i} style={{ outline: '.2mm dashed #E5D6CE', outlineOffset: '-.1mm' }}><Label it={it} w={70} h={37} /></div>
          ))}
        </div>
      </Page>
    </Doc>
  )
}

/* ════════════════════ CARTON / SHIPPING LABEL 100 × 150 ════════════════════ */
function Handling() {
  const s = { width: '9mm', height: '9mm', border: '.4mm solid #000', borderRadius: '1.4mm', display: 'grid', placeItems: 'center' } as const
  return (
    <div className="flex gap-[1.6mm]">
      <div style={s}><svg viewBox="0 0 24 24" width="22" height="22"><path d="M7 20V7M7 4l-3 4h6zM17 20V7M17 4l-3 4h6z" stroke="#000" strokeWidth="2" fill="#000" /></svg></div>
      <div style={s}><svg viewBox="0 0 24 24" width="22" height="22"><path d="M8 3h8l-1 7a3 3 0 01-6 0zM12 13v7M8 21h8" stroke="#000" strokeWidth="2" fill="none" /><path d="M10 6l2 2 2-2" stroke="#000" strokeWidth="1.4" fill="none" /></svg></div>
      <div style={s}><svg viewBox="0 0 24 24" width="22" height="22"><path d="M4 12a8 8 0 0116 0zM12 12v7a2 2 0 01-4 0" stroke="#000" strokeWidth="2" fill="none" /><path d="M3 3l18 18" stroke="#000" strokeWidth="2" /></svg></div>
    </div>
  )
}
export function CartonDoc() {
  const { t } = useDoc()
  return (
    <Doc className="ink-mono">
      <Page w={100} h={150} style={{ padding: '3mm', color: '#000' }}>
        <div style={{ border: '.6mm solid #000', borderRadius: '2mm', height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <div className="flex items-center justify-between" style={{ background: '#000', color: '#fff', padding: '2mm 3mm' }}>
            <div className="d-display" style={{ fontWeight: 800, fontSize: '11pt' }}>HODAN <span style={{ fontWeight: 500, fontSize: '7pt', letterSpacing: '.2em' }}>LOGISTICS</span></div>
            <div className="d-mono" style={{ fontSize: '7pt' }}>{carton.transfer}</div>
          </div>
          <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', borderBottom: '.5mm solid #000' }}>
            {[{ c: 'CWH', so: 'KA', en: 'FROM', n: 'Central Warehouse', s: 'Mogadishu · Port Rd' }, { c: 'HGA', so: 'KU', en: 'TO', n: 'Hargeisa Center', s: 'Hargeisa · Waheen' }].map((x, i) => (
              <div key={i} style={{ padding: '2mm 3mm', borderRight: i === 0 ? '.5mm solid #000' : undefined }}>
                <div className="d-cap" style={{ color: '#000' }}>{t(x.so, x.en)}</div>
                <div className="d-mono" style={{ fontSize: '24pt', fontWeight: 800, lineHeight: 1 }}>{x.c}</div>
                <div style={{ fontSize: '7pt', fontWeight: 700 }}>{x.n}</div>
                <div style={{ fontSize: '6.4pt' }}>{x.s}</div>
              </div>
            ))}
          </div>
          <div className="flex items-stretch" style={{ borderBottom: '.5mm solid #000' }}>
            <div style={{ padding: '2mm 3mm', flex: 1 }}>
              <div className="d-cap" style={{ color: '#000' }}>{t('Kartoon', 'Carton')}</div>
              <div className="d-mono" style={{ fontWeight: 800, lineHeight: 1 }}><span style={{ fontSize: '30pt' }}>{String(carton.idx).padStart(2, '0')}</span><span style={{ fontSize: '13pt' }}> / {carton.of}</span></div>
            </div>
            <div style={{ padding: '2mm 3mm', borderLeft: '.5mm solid #000', fontSize: '7pt' }} className="flex flex-col justify-center gap-[.8mm]">
              <div><b>{t('Miisaan', 'Weight')}:</b> {carton.weight}</div>
              <div><b>{t('Cabbir', 'Dims')}:</b> {carton.dims}</div>
              <Handling />
            </div>
          </div>
          <div style={{ padding: '2mm 3mm', borderBottom: '.5mm solid #000', fontSize: '7pt' }}>
            <div className="d-cap" style={{ color: '#000', marginBottom: '.8mm' }}>{t('Waxa ku jira', 'Contents')}</div>
            {carton.contents.map((c) => (
              <div key={c.sku} className="flex justify-between"><span>{c.name}</span><b className="d-mono">× {c.qty}</b></div>
            ))}
          </div>
          <div className="flex items-center gap-[3mm]" style={{ padding: '2mm 3mm', borderBottom: '.5mm solid #000' }}>
            <QR value={`https://sombill.so/rcv/${carton.transfer}/${carton.no}`} size={27} fg="#000" />
            <div style={{ fontSize: '6.8pt' }}>
              <div className="d-mono" style={{ fontSize: '12pt', fontWeight: 800 }}>{carton.no}</div>
              <div style={{ fontWeight: 700, margin: '.6mm 0' }}>{t('Qabo si taxadar leh · Ha rogin', 'Handle with care · Keep upright')}</div>
              <div>{t('Iskaan garee marka la helo — kaydka si toos ah ayuu u galayaa.', 'Scan on arrival — stock is booked in automatically.')}</div>
            </div>
          </div>
          <div style={{ padding: '2mm 3mm 1.6mm', marginTop: 'auto' }}>
            <div className="d-cap" style={{ color: '#000' }}>SSCC</div>
            <Barcode value={carton.sscc} height={24} width={1.28} fontSize={11} color="#000" />
          </div>
        </div>
      </Page>
    </Doc>
  )
}
export { TENANT }
