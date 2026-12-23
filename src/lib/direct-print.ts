// Popup-Free Direct 80mm Thermal Print via Same-Origin Hidden Iframe.
// Never blocked by browser popup blockers and honors 80mm thermal paper width.
export function printElementDirectly(element: HTMLElement | null, title = 'SomBill Receipt', widthMm = 80): boolean {
  if (!element) return false;
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.setAttribute('aria-hidden', 'true');
  document.body.appendChild(iframe);

  const doc = iframe.contentDocument || iframe.contentWindow?.document;
  if (!doc) {
    iframe.remove();
    return false;
  }

  doc.open();
  doc.write(`<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${title}</title>
  <style>
    @page { size: ${widthMm}mm auto; margin: 0; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 4mm;
      width: ${widthMm}mm;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 11px;
      line-height: 1.45;
      color: #111;
      background: #fff;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    img { max-width: 100%; }
    .text-center { text-align: center; }
    .flex { display: flex; align-items: center; }
    .justify-between { justify-content: space-between; }
    .font-bold, .font-black { font-weight: 700; }
    .border-t { border-top: 1px dashed #444; }
    .my-2 { margin: 6px 0; }
    .mt-1 { margin-top: 4px; }
    .mt-2 { margin-top: 8px; }
    .mt-3 { margin-top: 10px; }
    .mb-1\\.5 { margin-bottom: 5px; }
  </style>
</head>
<body>${element.innerHTML}</body>
</html>`);
  doc.close();

  const cleanup = () => {
    setTimeout(() => {
      try {
        iframe.remove();
      } catch {
        // ignore cleanup error
      }
    }, 1000);
  };

  setTimeout(() => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } finally {
      cleanup();
    }
  }, 120);

  return true;
}
