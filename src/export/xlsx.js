/* Minimal .xlsx writer (no library): a zip of uncompressed XML parts.
   sheets: [{ name, head: [], rows: [[]] }] */
const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
  return n >>> 0;
});
/* style 2 in styles.xml: thousands separators, shown the way the reader's device writes them */
const THOUSANDS = ' s="2"';
const shownLength = (v) => (typeof v === 'number' ? v.toLocaleString('en-US') : String(v)).length;

function zip(files) {
  const enc = new TextEncoder(),
    parts = [],
    dir = [];
  let at = 0;
  const bytes = (list) => {
    const out = [];
    for (const [v, n] of list) for (let i = 0; i < n; i++) out.push((v >>> (8 * i)) & 255);
    return new Uint8Array(out);
  };
  for (const [name, text] of files) {
    const n = enc.encode(name),
      b = enc.encode(text);
    let c = ~0;
    for (const x of b) c = CRC_TABLE[(c ^ x) & 255] ^ (c >>> 8);
    c = ~c >>> 0;
    const meta = [
      [20, 2],
      [0x800, 2],
      [0, 2],
      [0, 2],
      [0x21, 2],
      [c, 4],
      [b.length, 4],
      [b.length, 4],
      [n.length, 2],
      [0, 2],
    ];
    parts.push(bytes([[0x04034b50, 4], ...meta]), n, b);
    dir.push(
      bytes([[0x02014b50, 4], [20, 2], ...meta, [0, 2], [0, 2], [0, 2], [0, 4], [at, 4]]),
      n,
    );
    at += 30 + n.length + b.length;
  }
  const size = dir.reduce((s, x) => s + x.length, 0);
  return new Blob(
    [
      ...parts,
      ...dir,
      bytes([
        [0x06054b50, 4],
        [0, 4],
        [files.length, 2],
        [files.length, 2],
        [size, 4],
        [at, 4],
        [0, 2],
      ]),
    ],
    { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
  );
}
export function createXlsx(sheets) {
  const x = (v) =>
    String(v)
      .replace(/[^\t\n\r\x20-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu, '')
      .replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const col = (i) =>
    (i > 25 ? col(Math.floor(i / 26) - 1) : '') + String.fromCharCode(65 + (i % 26));
  const cell = (v, c, r, s) =>
    typeof v === 'number'
      ? `<c r="${col(c)}${r}"${s || THOUSANDS}><v>${v}</v></c>`
      : `<c r="${col(c)}${r}" t="inlineStr"${s}><is><t>${x(v)}</t></is></c>`;
  const ns = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"',
    rel = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const sheet = (s) => {
    const last = col(s.head.length - 1) + (s.rows.length + 1);
    const width = (i) =>
      Math.min(30, Math.max(s.head[i].length + 4, ...s.rows.map((r) => shownLength(r[i]) + 2)));
    return `<worksheet ${ns}><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${s.head.map((_, i) => `<col min="${i + 1}" max="${i + 1}" width="${width(i)}" customWidth="1"/>`).join('')}</cols><sheetData>${[s.head, ...s.rows].map((row, r) => `<row r="${r + 1}">${row.map((v, c) => cell(v, c, r + 1, r ? '' : ' s="1"')).join('')}</row>`).join('')}</sheetData><autoFilter ref="A1:${last}"/></worksheet>`;
  };
  const type = 'application/vnd.openxmlformats-officedocument.spreadsheetml';
  return zip([
    [
      '[Content_Types].xml',
      `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${type}.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${type}.styles+xml"/>${sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="${type}.worksheet+xml"/>`).join('')}</Types>`,
    ],
    [
      '_rels/.rels',
      `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${rel}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    ],
    [
      'xl/workbook.xml',
      `<workbook ${ns} xmlns:r="${rel}"><sheets>${sheets.map((s, i) => `<sheet name="${x(s.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets><definedNames>${sheets.map((s, i) => `<definedName name="_xlnm._FilterDatabase" localSheetId="${i}" hidden="1">'${x(s.name)}'!$A$1:$${col(s.head.length - 1)}$${s.rows.length + 1}</definedName>`).join('')}</definedNames></workbook>`,
    ],
    [
      'xl/_rels/workbook.xml.rels',
      `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${rel}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length + 1}" Type="${rel}/styles" Target="styles.xml"/></Relationships>`,
    ],
    [
      'xl/styles.xml',
      `<styleSheet ${ns}><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF0B1D4A"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="3"><xf/><xf fontId="1" fillId="2" applyFont="1" applyFill="1"/><xf numFmtId="3" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`,
    ],
    ...sheets.map((s, i) => [`xl/worksheets/sheet${i + 1}.xml`, sheet(s)]),
  ]);
}
