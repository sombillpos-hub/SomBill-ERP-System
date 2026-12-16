// Unified report export utilities (PDF, Excel .xlsx, and CSV).
// Libraries are dynamically imported so reporting bundles stay code-split from initial page load.

export interface ExportColumn<T> {
  header: string;
  key: keyof T & string;
  width?: number;
}

function triggerBrowserDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export async function exportToCsv<T extends Record<string, unknown>>(
  filename: string,
  columns: readonly ExportColumn<T>[],
  rows: readonly T[]
): Promise<void> {
  const Papa = (await import('papaparse')).default;
  const formatted = rows.map((row) => {
    const record: Record<string, unknown> = {};
    for (const col of columns) {
      record[col.header] = row[col.key] ?? '';
    }
    return record;
  });

  const csv = Papa.unparse(formatted);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  triggerBrowserDownload(blob, filename.endsWith('.csv') ? filename : `${filename}.csv`);
}

export async function exportToExcel<T extends Record<string, unknown>>(
  filename: string,
  sheetName: string,
  columns: readonly ExportColumn<T>[],
  rows: readonly T[]
): Promise<void> {
  const ExcelJS = (await import('exceljs')).default;
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet(sheetName);

  sheet.columns = columns.map((col) => ({
    header: col.header,
    key: col.key,
    width: col.width ?? 18,
  }));

  const headerRow = sheet.getRow(1);
  headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  headerRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF0F172A' },
  };

  for (const row of rows) {
    const record: Record<string, unknown> = {};
    for (const col of columns) {
      record[col.key] = row[col.key] ?? '';
    }
    sheet.addRow(record);
  }

  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  triggerBrowserDownload(blob, filename.endsWith('.xlsx') ? filename : `${filename}.xlsx`);
}

export async function exportToPdf<T extends Record<string, unknown>>(
  filename: string,
  title: string,
  columns: readonly ExportColumn<T>[],
  rows: readonly T[]
): Promise<void> {
  const { jsPDF } = await import('jspdf');
  const { default: autoTable } = await import('jspdf-autotable');

  const doc = new jsPDF({ orientation: 'landscape' });
  doc.setFontSize(14);
  doc.text(title, 14, 16);
  doc.setFontSize(9);
  doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 22);

  autoTable(doc, {
    startY: 28,
    head: [columns.map((c) => c.header)],
    body: rows.map((row) => columns.map((c) => String(row[c.key] ?? ''))),
    styles: { fontSize: 9 },
    headStyles: { fillColor: [15, 23, 42] },
  });

  doc.save(filename.endsWith('.pdf') ? filename : `${filename}.pdf`);
}
