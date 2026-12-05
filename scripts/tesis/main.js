// Ensamblado de la tesis DHRICO SalesPro (Trabajo de Curso de ISW)
const {
  Document, Packer, Paragraph, TextRun, Header, Footer, PageNumber, NumberFormat,
  AlignmentType, HeadingLevel, SectionType, TableOfContents, BorderStyle,
} = require("docx");
const fs = require("fs");

const F = { ascii: "Times New Roman", eastAsia: "Times New Roman" };
const BLACK = "000000";

const pgSize = { width: 11906, height: 16838 };
const pgMargin = { top: 1440, bottom: 1440, left: 1701, right: 1417, header: 850, footer: 992 };

// ---------------------------------------------------------------- portada
function buildCover() {
  const NB = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
  const { Table, TableRow, TableCell, WidthType } = require("docx");

  const infoRows = [
    ["Autor:", "【Nombre del estudiante】"],
    ["Tutor:", "【Nombre del tutor】"],
    ["Curso:", "2024"],
  ];
  const infoTable = new Table({
    width: { size: 60, type: WidthType.PERCENTAGE },
    alignment: AlignmentType.CENTER,
    borders: { top: NB, bottom: NB, left: NB, right: NB, insideHorizontal: NB, insideVertical: NB },
    rows: infoRows.map(([label, value]) => new TableRow({
      cantSplit: true,
      children: [
        new TableCell({
          width: { size: 32, type: WidthType.PERCENTAGE },
          borders: { bottom: { style: BorderStyle.SINGLE, size: 1, color: BLACK }, top: NB, left: NB, right: NB },
          margins: { top: 60, bottom: 60, left: 120, right: 120 },
          children: [new Paragraph({
            alignment: AlignmentType.RIGHT,
            spacing: { line: 400 },
            children: [new TextRun({ text: label, size: 28, bold: true, font: F, color: BLACK })],
          })],
        }),
        new TableCell({
          width: { size: 68, type: WidthType.PERCENTAGE },
          borders: { bottom: { style: BorderStyle.SINGLE, size: 1, color: BLACK }, top: NB, left: NB, right: NB },
          margins: { top: 60, bottom: 60, left: 120, right: 120 },
          children: [new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { line: 400 },
            children: [new TextRun({ text: value, size: 28, font: F, color: BLACK })],
          })],
        }),
      ],
    })),
  });

  return [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 1400, after: 240, line: 500, lineRule: "atLeast" },
      children: [new TextRun({ text: "Universidad de Camagüey “Ignacio Agramonte Loynaz”", size: 36, bold: true, font: F, color: BLACK })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 900, line: 460, lineRule: "atLeast" },
      children: [new TextRun({ text: "Facultad de Informática y Ciencias Exactas", size: 32, bold: true, font: F, color: BLACK })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 700, line: 440, lineRule: "atLeast" },
      children: [new TextRun({ text: "TRABAJO DE CURSO DE INGENIERÍA DE SOFTWARE", size: 30, font: F, color: BLACK })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 160, line: 480, lineRule: "atLeast" },
      children: [new TextRun({ text: "DHRICO SalesPro: sistema de gestión de ventas", size: 36, bold: true, font: F, color: BLACK })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 160, line: 480, lineRule: "atLeast" },
      children: [new TextRun({ text: "e inventarios multiusuario para la empresa", size: 36, bold: true, font: F, color: BLACK })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 1200, line: 480, lineRule: "atLeast" },
      children: [new TextRun({ text: "DHRICO I & E (Brasil)", size: 36, bold: true, font: F, color: BLACK })],
    }),
    infoTable,
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 1300, line: 400, lineRule: "atLeast" },
      children: [new TextRun({ text: "Camagüey, 2024", size: 28, font: F, color: BLACK })],
    }),
  ];
}

// ---------------------------------------------------------------- pie de página
function pageFooter() {
  return new Footer({
    children: [new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({ text: "- ", size: 21, font: F, color: BLACK }),
        new TextRun({ children: [PageNumber.CURRENT], size: 21, font: F, color: BLACK }),
        new TextRun({ text: " -", size: 21, font: F, color: BLACK }),
      ],
    })],
  });
}

function docHeader() {
  return new Header({
    children: [new Paragraph({
      alignment: AlignmentType.CENTER,
      border: { bottom: { style: BorderStyle.SINGLE, size: 1, color: BLACK } },
      children: [new TextRun({ text: "DHRICO SalesPro — Trabajo de Curso de Ingeniería de Software", size: 18, color: "333333", font: F })],
    })],
  });
}

// ---------------------------------------------------------------- contenido
const intro = require("./intro");
const cap1 = require("./cap1");
const cap2a = require("./cap2a");
const cap2b = require("./cap2b");
const cap3 = require("./cap3");
const finales = require("./finales");

// Tabla de contenido (título sin estilo Heading para no indexarse a sí mismo)
const tocChildren = [
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 240, after: 360, line: 400 },
    children: [new TextRun({ text: "Tabla de contenido", bold: true, size: 32, font: F, color: BLACK })],
  }),
  new TableOfContents("Tabla de contenido", {
    hyperlink: true,
    headingStyleRange: "1-3",
  }),
  new Paragraph({
    spacing: { before: 200 },
    children: [new TextRun({
      text: "Nota: esta tabla de contenido se genera mediante códigos de campo. Para actualizar los números de página después de editar el documento, haga clic derecho sobre la tabla y seleccione «Actualizar campos».",
      italics: true, size: 18, color: "888888", font: F,
    })],
  }),
];

// ---------------------------------------------------------------- documento
const doc = new Document({
  creator: "【Nombre del estudiante】",
  title: "DHRICO SalesPro: sistema de gestión de ventas e inventarios multiusuario",
  description: "Trabajo de Curso de Ingeniería de Software",
  styles: {
    default: {
      document: {
        run: { font: F, size: 24, color: BLACK },
        paragraph: { spacing: { line: 360 } },
      },
      heading1: {
        run: { font: F, size: 32, bold: true, color: BLACK },
        paragraph: { alignment: AlignmentType.CENTER, spacing: { before: 240, after: 360, line: 400 }, outlineLevel: 0 },
      },
      heading2: {
        run: { font: F, size: 30, bold: true, color: BLACK },
        paragraph: { spacing: { before: 360, after: 240, line: 380 }, outlineLevel: 1 },
      },
      heading3: {
        run: { font: F, size: 28, bold: true, color: BLACK },
        paragraph: { spacing: { before: 240, after: 160, line: 360 }, outlineLevel: 2 },
      },
      heading4: {
        run: { font: F, size: 26, bold: true, color: BLACK },
        paragraph: { spacing: { before: 200, after: 120, line: 360 }, outlineLevel: 3 },
      },
    },
  },
  sections: [
    // Sección 1: portada (sin numeración ni pie)
    {
      properties: { page: { size: pgSize, margin: pgMargin } },
      children: buildCover(),
    },
    // Sección 2: tabla de contenido (números romanos)
    {
      properties: {
        type: SectionType.NEXT_PAGE,
        page: {
          size: pgSize, margin: pgMargin,
          pageNumbers: { start: 1, formatType: NumberFormat.UPPER_ROMAN },
        },
      },
      footers: { default: pageFooter() },
      children: tocChildren,
    },
    // Sección 3: cuerpo (números arábigos desde 1)
    {
      properties: {
        type: SectionType.NEXT_PAGE,
        page: {
          size: pgSize, margin: pgMargin,
          pageNumbers: { start: 1, formatType: NumberFormat.DECIMAL },
        },
      },
      headers: { default: docHeader() },
      footers: { default: pageFooter() },
      children: [...intro, ...cap1, ...cap2a, ...cap2b, ...cap3, ...finales],
    },
  ],
});

Packer.toBuffer(doc).then((buf) => {
  const out = "/home/z/my-project/download/Tesis DHRICO SalesPro.docx";
  fs.writeFileSync(out, buf);
  console.log("OK:", out, buf.length, "bytes");
});
