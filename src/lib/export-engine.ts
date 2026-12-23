// Ultra-Luxury Branded Export Engine for SomBill ERP System
// Supports: Executive PDF (jsPDF + autoTable), Styled Excel (.xlsx via ExcelJS),
// UTF-8 BOM CSV (PapaParse), Structured JSON, and Clean Print View.
import Papa from 'papaparse';
import { loadSession } from '@/lib/sombill-api';

export type ExportFormat = 'pdf' | 'xlsx' | 'csv' | 'json' | 'print';

export interface ExportKpi {
  label: string;
  value: string;
}

export interface ExportTable {
  title: string;
  subtitle?: string;
  columns: string[];
  rows: (string | number)[][];
  totals?: (string | number)[];
  kpis?: ExportKpi[];
  meta?: string;
}

function getOrgContext() {
  const session = loadSession();
  return {
    orgName: session?.organization?.name || 'SomBill ERP',
    logoUrl: session?.organization?.logoUrl || null,
    tin: session?.organization?.tin || null,
    userName: session?.user?.name || 'SomBill Executive',
    currency: session?.organization?.baseCurrency || 'USD',
  };
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function formatHeaderLabel(key: string): string {
  return key
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase())
    .trim();
}

function sanitizeCellValue(val: unknown): string | number {
  if (val === null || val === undefined) return '';
  if (typeof val === 'number') return Number.isFinite(val) ? val : '';
  if (typeof val === 'boolean') return val ? 'Yes' : 'No';
  if (typeof val === 'string') return val;
  if (Array.isArray(val)) return val.length > 0 ? `${val.length} items` : '0';
  if (typeof val === 'object') {
    const obj = val as Record<string, unknown>;
    if (typeof obj.name === 'string') return obj.name;
    if (typeof obj.label === 'string') return obj.label;
    return JSON.stringify(val);
  }
  return String(val);
}

const SKIP_KEYS = new Set(['hue', 'avatarHue', 'variants', 'lines', 'tenders', 'notes', 'aging', 'tags']);

/** Smartly converts any array of table row objects into a structured ExportTable. */
export function recordsToExportTable(
  records: Record<string, unknown>[],
  title: string,
  subtitle?: string
): ExportTable {
  if (!records.length) {
    return {
      title,
      subtitle: subtitle ?? 'No records matched the current filter',
      columns: ['Info'],
      rows: [['No records available']],
    };
  }

  const rawKeys = Object.keys(records[0] ?? {}).filter((k) => !SKIP_KEYS.has(k) && !k.startsWith('__'));
  const keys = rawKeys.slice(0, 12);
  const columns = keys.map(formatHeaderLabel);

  const rows: (string | number)[][] = records.map((rec) =>
    keys.map((k) => sanitizeCellValue(rec[k]))
  );

  // Auto-detect numeric money/total columns for summary row
  const moneyPattern = /(total|amount|mrr|arr|revenue|profit|cost|price|balance|paid|subtotal|gmv|value|salary|commission|payable|credit|debit|budget|actual|variance)/i;
  const hasMoneyCol = keys.some((k) => moneyPattern.test(k));
  let totals: (string | number)[] | undefined;

  if (hasMoneyCol && rows.length > 1) {
    totals = keys.map((k, idx) => {
      if (idx === 0) return `Total (${rows.length})`;
      if (!moneyPattern.test(k)) return '';
      const sum = rows.reduce((acc, r) => acc + (typeof r[idx] === 'number' ? (r[idx] as number) : 0), 0);
      return Number(sum.toFixed(2));
    });
  }

  return {
    title,
    subtitle: subtitle ?? `${records.length} records · Exported ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`,
    columns,
    rows,
    totals,
  };
}

/** 1. UTF-8 BOM CSV Export (opens Somali/Unicode cleanly in Excel & Sheets) */
export function exportLuxuryCSV(table: ExportTable, filename: string): void {
  const cleanName = filename.replace(/\.csv$/i, '');
  const csv = Papa.unparse({
    fields: table.columns,
    data: [...table.rows, ...(table.totals ? [table.totals] : [])],
  });
  triggerDownload(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }), `${cleanName}.csv`);
}

/** 2. Structured Executive JSON Export */
export function exportLuxuryJSON(table: ExportTable, filename: string): void {
  const cleanName = filename.replace(/\.json$/i, '');
  const { orgName, userName, currency } = getOrgContext();
  const records = table.rows.map((row) =>
    Object.fromEntries(table.columns.map((col, idx) => [col, row[idx] ?? '']))
  );
  const payload = {
    system: 'SomBill ERP System',
    organization: orgName,
    exportedBy: userName,
    exportedAt: new Date().toISOString(),
    currency,
    report: {
      title: table.title,
      subtitle: table.subtitle ?? null,
      count: records.length,
      totals: table.totals
        ? Object.fromEntries(table.columns.map((col, idx) => [col, table.totals![idx] ?? '']))
        : null,
    },
    records,
  };
  triggerDownload(
    new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' }),
    `${cleanName}.json`
  );
}

/** 3. Ultra-Luxury Branded Excel (.xlsx) Workbook Export via ExcelJS */
export async function exportLuxuryExcel(table: ExportTable, filename: string): Promise<void> {
  const cleanName = filename.replace(/\.xlsx$/i, '');
  const { orgName, tin, userName } = getOrgContext();
  const ExcelJS = (await import('exceljs')).default;
  const wb = new ExcelJS.Workbook();
  wb.creator = `${userName} — ${orgName} (Powered by SomBill ERP)`;
  wb.created = new Date();
  wb.modified = new Date();

  const sheetTitle = table.title.replace(/[\\/*?:[\]]/g, '').slice(0, 31) || 'SomBill Report';
  const ws = wb.addWorksheet(sheetTitle, {
    views: [{ state: 'frozen', ySplit: 5 }],
    pageSetup: { orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0 },
  });

  const colCount = Math.max(table.columns.length, 4);

  // Row 1: Crimson Executive Brand Banner
  ws.mergeCells(1, 1, 1, colCount);
  const titleCell = ws.getCell(1, 1);
  titleCell.value = `${orgName.toUpperCase()}${tin ? `  (TIN: ${tin})` : ''}  —  ${table.title}  ·  Powered by SomBill ERP`;
  titleCell.font = { name: 'Calibri', size: 15, bold: true, color: { argb: 'FFFFFFFF' } };
  titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFBC0007' } };
  titleCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
  ws.getRow(1).height = 34;

  // Row 2: Ember Accent Stripe
  ws.mergeCells(2, 1, 2, colCount);
  const stripeCell = ws.getCell(2, 1);
  stripeCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFC8321' } };
  ws.getRow(2).height = 5;

  // Row 3: Subtitle & Metadata Strip
  ws.mergeCells(3, 1, 3, colCount);
  const metaCell = ws.getCell(3, 1);
  metaCell.value = `${table.subtitle || 'Executive Export'}   |   Prepared by: ${userName}   |   Generated: ${new Date().toLocaleString('en-GB')}   |   Records: ${table.rows.length}`;
  metaCell.font = { name: 'Calibri', size: 10, italic: true, color: { argb: 'FF4A3430' } };
  metaCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFBF4F1' } };
  metaCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
  ws.getRow(3).height = 22;

  // Row 4: Breathing Spacer
  ws.getRow(4).height = 8;

  // Row 5: Dark Espresso Styled Column Headers
  const headerRow = ws.addRow(table.columns);
  headerRow.height = 26;
  headerRow.eachCell((cell, colIdx) => {
    cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1C0F0C' } };
    cell.alignment = {
      vertical: 'middle',
      horizontal: colIdx === 1 ? 'left' : 'center',
      wrapText: true,
    };
    cell.border = {
      top: { style: 'medium', color: { argb: 'FFBC0007' } },
      bottom: { style: 'medium', color: { argb: 'FFFC8321' } },
      left: { style: 'thin', color: { argb: 'FF3A2420' } },
      right: { style: 'thin', color: { argb: 'FF3A2420' } },
    };
  });

  // Enable AutoFilter on header row
  ws.autoFilter = {
    from: { row: 5, column: 1 },
    to: { row: 5, column: table.columns.length },
  };

  // Detect numeric columns
  const isNumericCol = table.columns.map((_, ci) =>
    table.rows.some((r) => typeof r[ci] === 'number')
  );

  // Data rows with Warm Porcelain zebra striping
  table.rows.forEach((r, rowIdx) => {
    const row = ws.addRow(r);
    row.height = 21;
    const isAlt = rowIdx % 2 === 1;
    row.eachCell({ includeEmpty: true }, (cell, colNumber) => {
      if (colNumber > table.columns.length) return;
      cell.font = { name: 'Calibri', size: 10, color: { argb: 'FF1C0F0C' } };
      if (isAlt) {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFBF4F1' } };
      }
      cell.border = {
        bottom: { style: 'thin', color: { argb: 'FFEADBD3' } },
        left: { style: 'hair', color: { argb: 'FFEADBD3' } },
        right: { style: 'hair', color: { argb: 'FFEADBD3' } },
      };
      if (isNumericCol[colNumber - 1] && typeof cell.value === 'number') {
        cell.numFmt = '#,##0.00;[Red]-#,##0.00';
        cell.alignment = { vertical: 'middle', horizontal: 'right' };
      } else {
        cell.alignment = { vertical: 'middle', horizontal: 'left' };
      }
    });
  });

  // Executive Totals Row
  if (table.totals) {
    const totalRow = ws.addRow(table.totals);
    totalRow.height = 25;
    totalRow.eachCell({ includeEmpty: true }, (cell, colNumber) => {
      if (colNumber > table.columns.length) return;
      cell.font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FF8E0005' } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFF0E6' } };
      cell.border = {
        top: { style: 'medium', color: { argb: 'FFE94312' } },
        bottom: { style: 'double', color: { argb: 'FFBC0007' } },
      };
      if (typeof cell.value === 'number') {
        cell.numFmt = '#,##0.00;[Red]-#,##0.00';
        cell.alignment = { vertical: 'middle', horizontal: 'right' };
      } else {
        cell.alignment = { vertical: 'middle', horizontal: colNumber === 1 ? 'left' : 'right' };
      }
    });
  }

  // Footer note
  const footerRow = ws.addRow([]);
  footerRow.height = 10;
  const signRow = ws.addRow([`Generated by SomBill ERP System · ${orgName} · Confidential`]);
  ws.mergeCells(signRow.number, 1, signRow.number, colCount);
  signRow.getCell(1).font = { name: 'Calibri', size: 9, italic: true, color: { argb: 'FF8A706A' } };

  // Smart Auto-Fit Column Widths
  ws.columns.forEach((col, i) => {
    const headerLen = (table.columns[i] ?? '').length;
    const maxDataLen = table.rows.slice(0, 100).reduce((max, r) => {
      const len = String(r[i] ?? '').length;
      return Math.max(max, len);
    }, headerLen);
    col.width = Math.min(44, Math.max(13, maxDataLen + 4));
  });

  const buffer = await wb.xlsx.writeBuffer();
  triggerDownload(
    new Blob([buffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    }),
    `${cleanName}.xlsx`
  );
}

/** 4. Ultra-Luxury Branded Executive PDF Export via jsPDF + autoTable */
export async function exportLuxuryPDF(table: ExportTable, filename: string): Promise<void> {
  const cleanName = filename.replace(/\.pdf$/i, '');
  const { orgName, logoUrl, tin, userName } = getOrgContext();
  const { jsPDF } = await import('jspdf');
  const autoTable = (await import('jspdf-autotable')).default;

  const isWide = table.columns.length > 6;
  const doc = new jsPDF({
    unit: 'pt',
    format: 'a4',
    orientation: isWide ? 'landscape' : 'portrait',
  });

  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 36;
  const refCode = `SB-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 8999)}`;

  // ── Full-bleed Luxury Crimson-to-Ember Header Banner ──
  const bannerH = 88;
  // Simulated 4-band gradient across banner
  const bands: [number, number, number][] = [
    [142, 0, 5],
    [188, 0, 7],
    [216, 23, 11],
    [233, 67, 18],
  ];
  const bandW = pageW / bands.length;
  bands.forEach(([r, g, b], idx) => {
    doc.setFillColor(r, g, b);
    doc.rect(idx * bandW, 0, bandW + 1, bannerH, 'F');
  });

  // Subtle decorative geometric accent circles on right
  doc.setFillColor(252, 131, 33);
  doc.setGState(doc.GState({ opacity: 0.18 }));
  doc.circle(pageW - 40, 20, 70, 'F');
  doc.circle(pageW - 110, 75, 45, 'F');
  doc.setGState(doc.GState({ opacity: 1 }));

  // Bright Ember bottom edge stripe
  doc.setFillColor(252, 131, 33);
  doc.rect(0, bannerH - 4, pageW, 4, 'F');

  // Brand Monogram Cube or White-Label Tenant Logo
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(margin, 20, 42, 42, 10, 10, 'F');
  let drewLogo = false;
  if (logoUrl && logoUrl.startsWith('data:image/')) {
    try {
      const fmt = logoUrl.includes('image/png') ? 'PNG' : logoUrl.includes('image/webp') ? 'WEBP' : 'JPEG';
      doc.addImage(logoUrl, fmt, margin + 2, 22, 38, 38);
      drewLogo = true;
    } catch {
      drewLogo = false;
    }
  }
  if (!drewLogo) {
    doc.setTextColor(188, 0, 7);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(17);
    doc.text(orgName.slice(0, 2).toUpperCase() || 'SB', margin + 9, 47);
  }

  // White-Label Business Name + Powered by SomBill ERP
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text(orgName, margin + 54, 39);

  doc.setTextColor(255, 238, 230);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(
    `${tin ? `TIN: ${tin}  ·  ` : ''}Powered by SomBill ERP`,
    margin + 54,
    56
  );

  // Right-side Document Ref Pill
  doc.setFillColor(255, 255, 255);
  doc.setGState(doc.GState({ opacity: 0.16 }));
  doc.roundedRect(pageW - margin - 165, 20, 165, 44, 8, 8, 'F');
  doc.setGState(doc.GState({ opacity: 1 }));
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('DOCUMENT REFERENCE', pageW - margin - 155, 34);
  doc.setFont('courier', 'bold');
  doc.setFontSize(10);
  doc.text(refCode, pageW - margin - 155, 48);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }), pageW - margin - 155, 59);

  // ── Report Title & Subtitle Section ──
  let cursorY = bannerH + 28;
  doc.setTextColor(28, 15, 12);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.text(table.title, margin, cursorY);

  cursorY += 16;
  doc.setTextColor(138, 112, 106);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(
    table.subtitle || `${table.rows.length} records · Prepared by ${userName}`,
    margin,
    cursorY
  );

  // ── Executive KPI Summary Strip (3 cards) ──
  cursorY += 14;
  const kpis: ExportKpi[] =
    table.kpis && table.kpis.length > 0
      ? table.kpis.slice(0, 4)
      : [
          { label: 'TOTAL RECORDS', value: table.rows.length.toLocaleString() },
          { label: 'ORGANIZATION', value: orgName },
          { label: 'PREPARED BY', value: userName },
          { label: 'GENERATED', value: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) },
        ];

  const gap = 10;
  const cardW = (pageW - margin * 2 - gap * (kpis.length - 1)) / kpis.length;
  const cardH = 44;

  kpis.forEach((kpi, idx) => {
    const x = margin + idx * (cardW + gap);
    doc.setFillColor(251, 244, 241);
    doc.setDrawColor(234, 219, 211);
    doc.roundedRect(x, cursorY, cardW, cardH, 6, 6, 'FD');
    // Left crimson accent bar
    doc.setFillColor(idx === 0 ? 188 : 233, idx === 0 ? 0 : 67, idx === 0 ? 7 : 18);
    doc.rect(x, cursorY + 6, 3, cardH - 12, 'F');
    doc.setTextColor(138, 112, 106);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.text(kpi.label.toUpperCase(), x + 10, cursorY + 15);
    doc.setTextColor(28, 15, 12);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text(String(kpi.value).slice(0, 26), x + 10, cursorY + 33);
  });

  cursorY += cardH + 16;

  // Smart column alignment (right-align numeric columns)
  const colStyles: Record<number, { halign: 'left' | 'right' }> = {};
  table.columns.forEach((_, idx) => {
    const numeric = table.rows.some((r) => typeof r[idx] === 'number');
    colStyles[idx] = { halign: idx === 0 ? 'left' : numeric ? 'right' : 'left' };
  });

  // Format numeric cells cleanly for PDF display
  const formattedBody = table.rows.map((r) =>
    r.map((cell) =>
      typeof cell === 'number'
        ? cell.toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(cell) ? 0 : 2, maximumFractionDigits: 2 })
        : String(cell)
    )
  );
  const formattedFoot = table.totals
    ? [
        table.totals.map((cell) =>
          typeof cell === 'number'
            ? cell.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
            : String(cell)
        ),
      ]
    : undefined;

  autoTable(doc, {
    startY: cursorY,
    margin: { left: margin, right: margin, bottom: 48 },
    head: [table.columns],
    body: formattedBody,
    foot: formattedFoot,
    showFoot: 'lastPage',
    styles: {
      font: 'helvetica',
      fontSize: isWide ? 8 : 8.8,
      cellPadding: { top: 6, right: 7, bottom: 6, left: 7 },
      textColor: [28, 15, 12],
      lineColor: [234, 219, 211],
      lineWidth: 0.4,
    },
    headStyles: {
      fillColor: [28, 15, 12],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: isWide ? 7.5 : 8.2,
    },
    footStyles: {
      fillColor: [255, 240, 230],
      textColor: [142, 0, 5],
      fontStyle: 'bold',
      lineColor: [233, 67, 18],
      lineWidth: 0.8,
    },
    alternateRowStyles: {
      fillColor: [251, 244, 241],
    },
    columnStyles: colStyles,
    didDrawPage: () => {
      const currentPage = doc.getNumberOfPages();
      // Footer line
      doc.setDrawColor(234, 219, 211);
      doc.setLineWidth(0.7);
      doc.line(margin, pageH - 34, pageW - margin, pageH - 34);
      doc.setTextColor(138, 112, 106);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.text(
        `${table.meta ?? `Prepared by ${userName}`}  ·  ${orgName}  ·  Powered by SomBill ERP`,
        margin,
        pageH - 20
      );
      // Crimson page pill
      const pgText = `Page ${currentPage}`;
      doc.setFillColor(188, 0, 7);
      doc.roundedRect(pageW - margin - 52, pageH - 29, 52, 15, 4, 4, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.text(pgText, pageW - margin - 40, pageH - 19);
    },
  });

  doc.save(`${cleanName}.pdf`);
}

/** 5. Branded Clean Print View */
export function printLuxuryReport(table: ExportTable): void {
  const { orgName, userName } = getOrgContext();
  const win = window.open('', '_blank', 'width=1024,height=768');
  if (!win) {
    window.print();
    return;
  }
  const esc = (s: unknown) =>
    String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const headHtml = table.columns.map((c) => `<th>${esc(c)}</th>`).join('');
  const bodyHtml = table.rows
    .map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`)
    .join('');
  const footHtml = table.totals
    ? `<tfoot><tr>${table.totals.map((c) => `<td>${esc(c)}</td>`).join('')}</tr></tfoot>`
    : '';

  win.document.write(`<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${esc(table.title)} — SomBill ERP</title>
  <style>
    body { font-family: Inter, "Segoe UI", Arial, sans-serif; color: #1C0F0C; margin: 0; padding: 28px; background: #fff; }
    .banner { background: linear-gradient(120deg, #8E0005, #BC0007 40%, #E94312 75%, #FC8321); color: #fff; padding: 22px 26px; border-radius: 14px; display: flex; justify-content: space-between; align-items: center; }
    .brand { font-size: 22px; font-weight: 900; letter-spacing: -0.02em; }
    .brand span { color: #FFD0A0; }
    .sub { font-size: 12px; opacity: 0.9; margin-top: 4px; }
    h1 { margin: 22px 0 4px; font-size: 20px; }
    .meta { color: #8A706A; font-size: 12px; margin-bottom: 18px; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    thead th { background: #1C0F0C; color: #fff; text-align: left; padding: 9px 10px; font-size: 11px; text-transform: uppercase; letter-spacing: .06em; }
    tbody td { padding: 8px 10px; border-bottom: 1px solid #EADBD3; }
    tbody tr:nth-child(even) td { background: #FBF4F1; }
    tfoot td { background: #FFF0E6; color: #8E0005; font-weight: 800; padding: 9px 10px; border-top: 2px solid #E94312; }
    .foot { margin-top: 22px; font-size: 11px; color: #8A706A; border-top: 1px solid #EADBD3; padding-top: 10px; display: flex; justify-content: space-between; }
    @media print { body { padding: 0; } .banner { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
  </style>
</head>
<body>
  <div class="banner">
    <div>
      <div class="brand">Som<span>Bill</span> ERP</div>
      <div class="sub">${esc(orgName)} · Executive Report</div>
    </div>
    <div style="text-align:right;font-size:11px;">
      <div>Prepared by: <b>${esc(userName)}</b></div>
      <div>${esc(new Date().toLocaleString('en-GB'))}</div>
    </div>
  </div>
  <h1>${esc(table.title)}</h1>
  <div class="meta">${esc(table.subtitle || `${table.rows.length} records`)}</div>
  <table>
    <thead><tr>${headHtml}</tr></thead>
    <tbody>${bodyHtml}</tbody>
    ${footHtml}
  </table>
  <div class="foot">
    <span>SomBill ERP System · Confidential</span>
    <span>${table.rows.length} records</span>
  </div>
  <script>window.onload = () => { setTimeout(() => { window.print(); }, 250); };</script>
</body>
</html>`);
  win.document.close();
}

/** Unified dispatcher */
export async function runLuxuryExport(
  format: ExportFormat,
  table: ExportTable,
  filename: string
): Promise<void> {
  if (format === 'pdf') return exportLuxuryPDF(table, filename);
  if (format === 'xlsx') return exportLuxuryExcel(table, filename);
  if (format === 'csv') return exportLuxuryCSV(table, filename);
  if (format === 'json') return exportLuxuryJSON(table, filename);
  if (format === 'print') return printLuxuryReport(table);
}
