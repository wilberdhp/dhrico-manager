// Helpers de construcción para la tesis DHRICO SalesPro (docx-js)
const {
  Paragraph, TextRun, Table, TableRow, TableCell, ImageRun, PageBreak,
  AlignmentType, HeadingLevel, WidthType, BorderStyle, ShadingType, VerticalAlign,
} = require("docx");
const fs = require("fs");

// ------- perfil tipográfico académico (español) -------
const F = { ascii: "Times New Roman", eastAsia: "Times New Roman" };
const BLACK = "000000";

// ------- contadores de figuras y tablas -------
let figN = 0;
let tabN = 0;

// ------- dimensiones PNG (cabecera IHDR) -------
function pngSize(buf) {
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

function safeText(value, placeholder) {
  if (value === undefined || value === null || value === "" ||
      String(value) === "NaN" || String(value) === "undefined") {
    return placeholder || "【Completar】";
  }
  return String(value);
}

// ------- párrafo de cuerpo (justificado, sangría, 1.5) -------
function body(text, opts = {}) {
  return new Paragraph({
    alignment: AlignmentType.JUSTIFIED,
    indent: { firstLine: opts.noIndent ? 0 : 480 },
    spacing: { line: 360, after: opts.after !== undefined ? opts.after : 120 },
    keepNext: opts.keepNext || false,
    children: (Array.isArray(text) ? text : [{ text }]).map((r) =>
      new TextRun({ text: r.text, bold: r.bold || false, italics: r.italics || false,
        size: r.size || 24, font: F, color: BLACK })),
  });
}

// ------- ítem de lista con sangría francesa (sin viñetas automáticas) -------
function item(text, opts = {}) {
  return new Paragraph({
    alignment: AlignmentType.JUSTIFIED,
    indent: { left: 480, hanging: 240 },
    spacing: { line: 360, after: 60 },
    children: [new TextRun({ text, size: opts.size || 24, font: F, color: BLACK, bold: opts.bold })],
  });
}

// ------- ítem numerado manual "a)" o "1." -------
function itemNum(num, text) {
  return new Paragraph({
    alignment: AlignmentType.JUSTIFIED,
    indent: { left: 720, hanging: 360 },
    spacing: { line: 360, after: 60 },
    children: [new TextRun({ text: `${num} ${text}`, size: 24, font: F, color: BLACK })],
  });
}

// ------- encabezados -------
function h1(text, pageBreakBefore = true) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    pageBreakBefore,
    alignment: AlignmentType.CENTER,
    spacing: { before: 240, after: 360, line: 400 },
    children: [new TextRun({ text, bold: true, size: 32, font: F, color: BLACK })],
  });
}

function h2(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 360, after: 240, line: 380 },
    children: [new TextRun({ text, bold: true, size: 30, font: F, color: BLACK })],
  });
}

function h3(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_3,
    spacing: { before: 240, after: 160, line: 360 },
    children: [new TextRun({ text, bold: true, size: 28, font: F, color: BLACK })],
  });
}

function h4(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_4,
    spacing: { before: 200, after: 120, line: 360 },
    children: [new TextRun({ text, bold: true, size: 26, font: F, color: BLACK })],
  });
}

// ------- figura con pie numerado -------
function figure(path, caption, opts = {}) {
  figN += 1;
  const buf = fs.readFileSync(path);
  const { width, height } = pngSize(buf);
  const maxW = opts.maxW || 600;
  const maxH = opts.maxH || 750;
  const scale = Math.min(maxW / width, maxH / height, 1);
  const w = Math.round(width * scale);
  const h = Math.round(height * scale);
  return [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 160, after: 60, line: 240 },
      keepNext: true,
      children: [new ImageRun({ data: buf, transformation: { width: w, height: h }, type: "png" })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 240, line: 300 },
      children: [new TextRun({ text: `Figura ${figN}. ${caption}`, size: 21, font: F, color: BLACK })],
    }),
  ];
}

// ------- tabla con bordes finos (estilo plantilla ISW) -------
const B = { style: BorderStyle.SINGLE, size: 4, color: "444444" };
const NB = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };

function cell(content, opts = {}) {
  const runs = (Array.isArray(content) ? content : [{ text: String(content) }]).map((r) =>
    new TextRun({ text: r.text, bold: r.bold || opts.bold || false, italics: r.italics || false,
      size: r.size || opts.size || 21, font: F, color: BLACK }));
  return new TableCell({
    verticalAlign: VerticalAlign.CENTER,
    shading: opts.fill ? { type: ShadingType.CLEAR, fill: opts.fill } : undefined,
    margins: { top: 60, bottom: 60, left: 100, right: 100 },
    columnSpan: opts.span || undefined,
    width: opts.width ? { size: opts.width, type: WidthType.PERCENTAGE } : undefined,
    children: [new Paragraph({
      alignment: opts.center ? AlignmentType.CENTER : AlignmentType.LEFT,
      spacing: { line: 300, after: 0 },
      children: runs,
    })],
  });
}

function table(caption, header, rows, widths) {
  tabN += 1;
  const out = [];
  out.push(new Paragraph({
    keepNext: true,
    alignment: AlignmentType.CENTER,
    spacing: { before: 160, after: 80, line: 300 },
    children: [new TextRun({ text: `Tabla ${tabN}. ${caption}`, size: 21, bold: true, font: F, color: BLACK })],
  }));
  const trs = [];
  if (header && header.length) {
    trs.push(new TableRow({
      tableHeader: true,
      cantSplit: true,
      children: header.map((hc, i) => cell(hc, { bold: true, center: true, fill: "EFEFEF", width: widths ? widths[i] : undefined })),
    }));
  }
  rows.forEach((r) => {
    trs.push(new TableRow({
      cantSplit: true,
      children: r.map((c, i) => {
        if (c && c.__span) {
          return cell([{ text: c.text, bold: c.bold }], { span: c.__span, center: c.center, width: c.width, fill: c.fill });
        }
        return cell(c, { width: widths ? widths[i] : undefined });
      }),
    }));
  });
  out.push(new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: { top: B, bottom: B, left: B, right: B, insideHorizontal: B, insideVertical: B },
    rows: trs,
  }));
  out.push(new Paragraph({ spacing: { after: 160, line: 240 }, children: [] }));
  return out;
}

// fila de tabla con celda combinada (encabezado de sección dentro de la tabla)
function spanRow(text) {
  return [{ __span: 2, text, bold: true, fill: "E8E8E8" }];
}

module.exports = { F, BLACK, body, item, itemNum, h1, h2, h3, h4, figure, table, cell, spanRow, safeText, pngSize };
