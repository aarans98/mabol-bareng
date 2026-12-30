/* Minimal .xlsx writer (no library): XML parts inside a zip.
   sheets: [{ name, head: [], rows: [[]] }] */
import { zip } from './zip.js';

/* style 2 in styles.xml: thousands separators, shown the way the reader's device writes them */
const THOUSANDS = ' s="2"';
const HEADING = ' s="1"';
const NS = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"';
const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml';

const STYLES = `<styleSheet ${NS}><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF0B1D4A"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="3"><xf/><xf fontId="1" fillId="2" applyFont="1" applyFill="1"/><xf numFmtId="3" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;

const escapeXml = (value) =>
  String(value)
    .replace(/[^\t\n\r\x20-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu, '')
    .replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** 0 is A, 25 is Z, 26 is AA. */
const column = (i) =>
  (i > 25 ? column(Math.floor(i / 26) - 1) : '') + String.fromCharCode(65 + (i % 26));

const shownLength = (value) =>
  (typeof value === 'number' ? value.toLocaleString('en-US') : String(value)).length;

function cell(value, col, row, style) {
  const at = `${column(col)}${row}`;
  if (typeof value === 'number') return `<c r="${at}"${style || THOUSANDS}><v>${value}</v></c>`;
  return `<c r="${at}" t="inlineStr"${style}><is><t>${escapeXml(value)}</t></is></c>`;
}

function columnWidths({ head, rows }) {
  const width = (i) =>
    Math.min(30, Math.max(head[i].length + 4, ...rows.map((row) => shownLength(row[i]) + 2)));
  return head
    .map((_, i) => `<col min="${i + 1}" max="${i + 1}" width="${width(i)}" customWidth="1"/>`)
    .join('');
}

/** The heading line is styled and stays in view while scrolling. */
function sheetData({ head, rows }) {
  return [head, ...rows]
    .map((line, r) => {
      const cells = line.map((value, c) => cell(value, c, r + 1, r ? '' : HEADING));
      return `<row r="${r + 1}">${cells.join('')}</row>`;
    })
    .join('');
}

function worksheet(sheet) {
  const last = column(sheet.head.length - 1) + (sheet.rows.length + 1);
  return `<worksheet ${NS}><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${columnWidths(sheet)}</cols><sheetData>${sheetData(sheet)}</sheetData><autoFilter ref="A1:${last}"/></worksheet>`;
}

const contentTypes = (sheets) =>
  `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${TYPE}.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${TYPE}.styles+xml"/>${sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="${TYPE}.worksheet+xml"/>`).join('')}</Types>`;

const ROOT_RELS = `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${REL}/officeDocument" Target="xl/workbook.xml"/></Relationships>`;

const workbook = (sheets) =>
  `<workbook ${NS} xmlns:r="${REL}"><sheets>${sheets.map((s, i) => `<sheet name="${escapeXml(s.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets><definedNames>${sheets.map((s, i) => `<definedName name="_xlnm._FilterDatabase" localSheetId="${i}" hidden="1">'${escapeXml(s.name)}'!$A$1:$${column(s.head.length - 1)}$${s.rows.length + 1}</definedName>`).join('')}</definedNames></workbook>`;

const workbookRels = (sheets) =>
  `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${REL}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length + 1}" Type="${REL}/styles" Target="styles.xml"/></Relationships>`;

export function createXlsx(sheets) {
  const parts = [
    ['[Content_Types].xml', contentTypes(sheets)],
    ['_rels/.rels', ROOT_RELS],
    ['xl/workbook.xml', workbook(sheets)],
    ['xl/_rels/workbook.xml.rels', workbookRels(sheets)],
    ['xl/styles.xml', STYLES],
    ...sheets.map((sheet, i) => [`xl/worksheets/sheet${i + 1}.xml`, worksheet(sheet)]),
  ];
  return zip(parts, `${TYPE}.sheet`);
}
