// Dateien erzeugen: vCard (Handy-Kontakte), Excel, ZIP ohne Fremdbibliothek.
const T = (() => { const t = new Uint32Array(256); for (let i = 0; i < 256; i++) { let c = i; for (let k = 0; k < 8; k++) c = c & 1 ? c >>> 1 ^ 0xEDB88320 : c >>> 1; t[i] = c >>> 0; } return t; })();
const crc = b => { let c = ~0; for (const x of b) c = T[(c ^ x) & 255] ^ c >>> 8; return ~c >>> 0; };
export function zip(files) {
  const enc = new TextEncoder(), out = [], dir = []; let at = 0;
  for (const [name, data] of files) {
    const n = enc.encode(name), d = typeof data === 'string' ? enc.encode(data) : data, h = new DataView(new ArrayBuffer(30)), c = new DataView(new ArrayBuffer(46)), sum = crc(d);
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x800, true); h.setUint16(12, 33, true); h.setUint32(14, sum, true); h.setUint32(18, d.length, true); h.setUint32(22, d.length, true); h.setUint16(26, n.length, true);
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x800, true); c.setUint16(14, 33, true); c.setUint32(16, sum, true); c.setUint32(20, d.length, true); c.setUint32(24, d.length, true); c.setUint16(28, n.length, true); c.setUint32(42, at, true);
    out.push(h, n, d); dir.push(c, n); at += 30 + n.length + d.length;
  }
  const size = dir.reduce((s, x) => s + x.byteLength, 0), e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, size, true); e.setUint32(16, at, true);
  return new Blob([...out, ...dir, e], { type: 'application/zip' });
}
const x = s => String(s ?? '').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const col = i => (i > 25 ? String.fromCharCode(64 + Math.floor(i / 26)) : '') + String.fromCharCode(65 + i % 26);
export function xlsx(rows, sheet) {
  const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', w = rows[0].map((_, i) => Math.min(45, Math.max(10, ...rows.slice(0, 200).map(r => String(r[i] ?? '').length + 2))));
  const body = rows.map((r, i) => `<row r="${i + 1}">${r.map((v, j) => `<c r="${col(j)}${i + 1}" t="inlineStr"${i ? '' : ' s="1"'}><is><t xml:space="preserve">${x(v)}</t></is></c>`).join('')}</row>`).join('');
  const b = zip([
    ['[Content_Types].xml', X + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>'],
    ['_rels/.rels', X + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
    ['xl/workbook.xml', X + `<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="${x(sheet)}" sheetId="1" r:id="rId1"/></sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels', X + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'],
    ['xl/styles.xml', X + '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="2"><xf xfId="0"/><xf xfId="0" fontId="1" applyFont="1"/></cellXfs></styleSheet>'],
    ['xl/worksheets/sheet1.xml', X + `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${w.map((n, i) => `<col min="${i + 1}" max="${i + 1}" width="${n}" customWidth="1"/>`).join('')}</cols><sheetData>${body}</sheetData><autoFilter ref="A1:${col(rows[0].length - 1)}${rows.length}"/></worksheet>`],
  ]);
  return new Blob([b], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
const v = s => String(s || '').replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([,;])/g, '\\$1');
export const vcard = (list, land, qrLabel = 'QR') => new Blob([list.map(c => {
  const n = (c.name || '').trim().split(/\s+/), last = n.length > 1 ? n.pop() : '';
  const note = [[c.event, c.date].filter(Boolean).join(', '), c.represents, c.notes, (c.tags || []).join(', '), ...(c.qr || []).map(q => `${qrLabel}: ${q}`)].filter(Boolean).join('\n');
  return ['BEGIN:VCARD', 'VERSION:3.0', `N:${v(last)};${v(n.join(' '))};;;`, `FN:${v(c.name || c.company)}`, c.company && `ORG:${v(c.company)}`, c.position && `TITLE:${v(c.position)}`,
    c.mobile && `TEL;TYPE=CELL:${v(c.mobile)}`, c.phone && `TEL;TYPE=WORK,VOICE:${v(c.phone)}`, c.email && `EMAIL;TYPE=WORK:${v(c.email)}`, c.web && `URL:${v(/^https?:/.test(c.web) ? c.web : 'https://' + c.web)}`,
    ...(c.qr || []).filter(q => /^https?:/i.test(q)).map(q => `URL:${v(q)}`),
    (c.address || c.city || c.cc) && `ADR;TYPE=WORK:;;${v(c.address)};${v(c.address?.includes(c.city) ? '' : c.city)};;;${v(land(c.cc))}`, note && `NOTE:${v(note)}`, 'END:VCARD'].filter(Boolean).join('\r\n');
}).join('\r\n') + '\r\n'], { type: 'text/vcard' });
