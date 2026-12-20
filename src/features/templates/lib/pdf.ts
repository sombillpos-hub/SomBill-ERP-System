/** Rasterised client-side PDF export (exact what-you-see). For vector PDFs use the
 *  /print/:id route with headless Chrome (scripts/export-pdfs.mjs) — that is what the backend will do. */
export async function downloadPdf(stage: HTMLElement, fileName: string) {
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([import('html2canvas-pro'), import('jspdf')])
  const pages = Array.from(stage.querySelectorAll<HTMLElement>('.doc-page'))
  let pdf: InstanceType<typeof jsPDF> | null = null
  for (const el of pages) {
    const w = el.offsetWidth / 3.7795, h = el.offsetHeight / 3.7795
    const canvas = await html2canvas(el, { scale: 3, backgroundColor: '#ffffff', useCORS: true, logging: false })
    const img = canvas.toDataURL('image/jpeg', 0.92)
    const o = w > h ? 'l' : 'p'
    if (!pdf) pdf = new jsPDF({ unit: 'mm', format: [w, h], orientation: o, compress: true })
    else pdf.addPage([w, h], o)
    pdf.addImage(img, 'JPEG', 0, 0, w, h)
  }
  pdf?.save(fileName)
}
