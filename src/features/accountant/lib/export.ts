import Papa from 'papaparse'

export interface ReportTable { title: string; subtitle?: string; columns: string[]; rows: (string | number)[][]; totals?: (string | number)[]; meta?: string }

const save = (blob: Blob, filename: string) => {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

export function exportCSV(t: ReportTable, filename: string) {
  const csv = Papa.unparse({ fields: t.columns, data: [...t.rows, ...(t.totals ? [t.totals] : [])] })
  save(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }), `${filename}.csv`)
}

export async function exportExcel(t: ReportTable, filename: string) {
  const ExcelJS = (await import('exceljs')).default
  const wb = new ExcelJS.Workbook()
  wb.creator = 'SomBill ERP'
  const ws = wb.addWorksheet(t.title.slice(0, 30))
  ws.mergeCells(1, 1, 1, t.columns.length)
  ws.getCell(1, 1).value = `Hodan Fashion & Footwear — ${t.title}`
  ws.getCell(1, 1).font = { bold: true, size: 14, color: { argb: 'FFBC0007' } }
  ws.mergeCells(2, 1, 2, t.columns.length)
  ws.getCell(2, 1).value = t.subtitle ?? ''
  ws.getCell(2, 1).font = { italic: true, color: { argb: 'FF8A706A' } }
  const header = ws.addRow(t.columns)
  header.eachCell((c) => { c.font = { bold: true, color: { argb: 'FFFFFFFF' } }; c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE94312' } } })
  t.rows.forEach((r) => ws.addRow(r))
  if (t.totals) { const tr = ws.addRow(t.totals); tr.font = { bold: true }; tr.eachCell((c) => { c.border = { top: { style: 'thin' }, bottom: { style: 'double' } } }) }
  ws.columns.forEach((col, i) => { col.width = i === 0 ? 38 : 18; if (i > 0) col.numFmt = '#,##0.00;[Red]-#,##0.00' })
  const buf = await wb.xlsx.writeBuffer()
  save(new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), `${filename}.xlsx`)
}

export async function exportPDF(t: ReportTable, filename: string) {
  const { jsPDF } = await import('jspdf')
  const autoTable = (await import('jspdf-autotable')).default
  const doc = new jsPDF({ unit: 'pt', format: 'a4' })
  const w = doc.internal.pageSize.getWidth()
  doc.setFillColor(188, 0, 7); doc.rect(0, 0, w, 74, 'F')
  doc.setFillColor(252, 131, 33); doc.rect(0, 70, w, 4, 'F')
  doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold'); doc.setFontSize(20)
  doc.text('Som', 40, 44); doc.setTextColor(255, 190, 140); doc.text('Bill', 40 + doc.getTextWidth('Som'), 44)
  doc.setTextColor(255, 255, 255); doc.setFontSize(9); doc.setFont('helvetica', 'normal'); doc.text('Hodan Fashion & Footwear · Hodan Trading Co. Ltd · Mogadishu', 40, 60)
  doc.setTextColor(28, 15, 12); doc.setFont('helvetica', 'bold'); doc.setFontSize(16); doc.text(t.title, 40, 108)
  doc.setFont('helvetica', 'normal'); doc.setFontSize(10); doc.setTextColor(138, 112, 106); doc.text(t.subtitle ?? '', 40, 124)
  autoTable(doc, {
    startY: 140, head: [t.columns], body: t.rows.map((r) => r.map(String)), foot: t.totals ? [t.totals.map(String)] : undefined,
    styles: { fontSize: 9, cellPadding: 5 }, headStyles: { fillColor: [233, 67, 18], textColor: 255 }, footStyles: { fillColor: [255, 240, 230], textColor: [28, 15, 12], fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [251, 244, 241] }, columnStyles: Object.fromEntries(t.columns.map((_, i) => [i, { halign: i === 0 ? 'left' : 'right' }])),
  })
  const h = doc.internal.pageSize.getHeight()
  doc.setFontSize(8); doc.setTextColor(138, 112, 106)
  doc.text(`${t.meta ?? 'Prepared by Naima Shire, Senior Accountant'} · Generated ${new Date().toLocaleString()} · SomBill ERP`, 40, h - 24)
  doc.save(`${filename}.pdf`)
}
