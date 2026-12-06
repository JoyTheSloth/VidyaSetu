// Shared, real client-side download helpers (Blob + object URL).

export function downloadBlob(filename: string, content: string | Blob, mime = 'text/plain;charset=utf-8') {
  const blob = content instanceof Blob ? content : new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function toCSV(rows: (string | number | undefined | null)[][]): string {
  return rows
    .map(row =>
      row
        .map(cell => {
          const value = cell === undefined || cell === null ? '' : String(cell);
          return /[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
        })
        .join(',')
    )
    .join('\n');
}

export function downloadCSV(filename: string, rows: (string | number | undefined | null)[][]) {
  downloadBlob(filename, toCSV(rows), 'text/csv;charset=utf-8');
}

// Generate a real, valid single/multi-page PDF from plain text lines (no external deps).
// Used so "Download" actions produce an actual openable file rather than a toast.
export function downloadTextPdf(filename: string, title: string, lines: string[]) {
  const ascii = (s: string) =>
    s.replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"')
      .replace(/[\u2013\u2014]/g, '-').replace(/\u2022/g, '*')
      .replace(/[^\x20-\x7E]/g, '');
  const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');

  const wrapped: string[] = [];
  lines.forEach(raw => {
    const t = ascii(raw);
    if (t.length <= 90) { wrapped.push(t); return; }
    let cur = '';
    t.split(' ').forEach(word => {
      if ((cur + ' ' + word).trim().length > 90) { wrapped.push(cur.trim()); cur = word; }
      else cur += ' ' + word;
    });
    if (cur.trim()) wrapped.push(cur.trim());
  });

  // Paginate at ~46 body lines per A4 page.
  const perPage = 46;
  const pages: string[][] = [];
  for (let i = 0; i < wrapped.length; i += perPage) pages.push(wrapped.slice(i, i + perPage));
  if (pages.length === 0) pages.push([]);

  const objects: string[] = [];
  const pageObjIds: number[] = [];
  // Reserve: 1 Catalog, 2 Pages, 3 Font. Page objects start at 4.
  const fontId = 3;
  pages.forEach((_, i) => pageObjIds.push(4 + i * 2));

  objects.push('<< /Type /Catalog /Pages 2 0 R >>');
  objects.push(`<< /Type /Pages /Kids [${pageObjIds.map(id => `${id} 0 R`).join(' ')}] /Count ${pages.length} >>`);
  objects.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');

  pages.forEach((pageLines, i) => {
    const contentId = pageObjIds[i] + 1;
    const stream = [
      'BT', '/F1 16 Tf', '50 792 Td', `(${esc(ascii(title))}) Tj`,
      '/F1 11 Tf', '0 -26 Td', '15 TL',
      ...pageLines.map(l => `(${esc(l)}) Tj T*`),
      'ET',
    ].join('\n');
    objects.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 ${fontId} 0 R >> >> /Contents ${contentId} 0 R >>`
    );
    objects.push(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
  });

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [];
  objects.forEach((body, i) => {
    offsets.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${body}\nendobj\n`;
  });
  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  offsets.forEach(o => { pdf += `${String(o).padStart(10, '0')} 00000 n \n`; });
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

  downloadBlob(filename, pdf, 'application/pdf');
}

// Build a printable HTML report and trigger the browser print dialog (Save as PDF).
export function printReport(title: string, bodyHtml: string) {
  const win = window.open('', '_blank', 'width=900,height=650');
  if (!win) return;
  win.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${title}</title>
  <style>
    *{box-sizing:border-box}
    body{font-family:'Source Sans 3',Arial,sans-serif;color:#6B1D2F;margin:32px}
    h1{font-size:20px;margin:0 0 4px}
    .sub{color:#687789;font-size:12px;margin-bottom:20px}
    table{width:100%;border-collapse:collapse;font-size:12px;margin-top:8px}
    th,td{border:1px solid #E3EAF0;padding:8px 10px;text-align:left}
    th{background:#F7F9FC;font-weight:700}
    .brand{font-weight:800;letter-spacing:-0.01em;color:#159D96}
    @media print{ body{margin:0} }
  </style></head><body>${bodyHtml}</body></html>`);
  win.document.close();
  win.focus();
  setTimeout(() => win.print(), 300);
}
