/* Informe de Pruebas TDD — DHRICO SalesPro (español)
   Receta de portada: R1 (Pure Paragraph Left) + paleta DM-1 (Deep Cyan, tech)
   Estructura: Template C (Testing Report) del skill docx */
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  ImageRun, PageBreak, Header, Footer, PageNumber, NumberFormat,
  AlignmentType, HeadingLevel, WidthType, BorderStyle, ShadingType,
  SectionType, TableOfContents, TableLayoutType,
} = require("docx");
const fs = require("fs");

// ── Paleta DM-1 (Deep Cyan — tech) ──────────────────────────────────────────
const P = {
  bg: "162235", accent: "37DCF2",
  titleColor: "FFFFFF", subtitleColor: "B0B8C0", metaColor: "90989F", footerColor: "687078",
  primary: "162235",
  table: { headerBg: "1B6B7A", headerText: "FFFFFF", accentLine: "1B6B7A", innerLine: "C8DDE2", surface: "EDF3F5" },
};
const BODY = "000000"; // Perfil A formal: texto negro puro
const FONT = { ascii: "Times New Roman", eastAsia: "Times New Roman" };
const FONT_H = { ascii: "Times New Roman", eastAsia: "Times New Roman" };

const NB = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const noBorders = { top: NB, bottom: NB, left: NB, right: NB };
const allNoBorders = { top: NB, bottom: NB, left: NB, right: NB, insideHorizontal: NB, insideVertical: NB };

// ── Helpers del skill (design-system.md) ────────────────────────────────────
function splitTitleLines(title, charsPerLine) {
  if (title.length <= charsPerLine) return [title];
  const breakAfter = new Set([..."，。、；：！？", ..."的与和及之在于为", ..."-_—–·/", ..." \t"]);
  const lines = [];
  let remaining = title;
  while (remaining.length > charsPerLine) {
    let breakAt = -1;
    for (let i = charsPerLine; i >= Math.floor(charsPerLine * 0.6); i--) {
      if (i < remaining.length && breakAfter.has(remaining[i - 1])) { breakAt = i; break; }
    }
    if (breakAt === -1) {
      const limit = Math.min(remaining.length, Math.ceil(charsPerLine * 1.3));
      for (let i = charsPerLine + 1; i < limit; i++) {
        if (breakAfter.has(remaining[i - 1])) { breakAt = i; break; }
      }
    }
    if (breakAt === -1) breakAt = charsPerLine;
    lines.push(remaining.slice(0, breakAt).trim());
    remaining = remaining.slice(breakAt).trim();
  }
  if (remaining) lines.push(remaining);
  if (lines.length > 1 && lines[lines.length - 1].length <= 2) {
    const last = lines.pop();
    lines[lines.length - 1] += last;
  }
  return lines;
}

function calcTitleLayout(title, maxWidthTwips, preferredPt = 40, minPt = 24) {
  // Texto latino: ancho medio de carácter ≈ pt × 10 twips (más estrecho que CJK)
  const charWidth = (pt) => pt * 11;
  const charsPerLine = (pt) => Math.floor(maxWidthTwips / charWidth(pt));
  let titlePt = preferredPt;
  let lines;
  while (titlePt >= minPt) {
    const cpl = charsPerLine(titlePt);
    if (cpl < 2) { titlePt -= 2; continue; }
    lines = splitTitleLines(title, cpl);
    if (lines.length <= 3) break;
    titlePt -= 2;
  }
  if (!lines || lines.length > 3) {
    lines = splitTitleLines(title, charsPerLine(minPt));
    titlePt = minPt;
  }
  return { titlePt, titleLines: lines };
}

function calcCoverSpacing(params) {
  const {
    titleLineCount = 1, titlePt = 36, hasSubtitle = false, hasEnglishLabel = false,
    metaLineCount = 0, fixedHeight = 800, pageHeight = 16838, marginTop = 0, marginBottom = 0,
  } = params;
  const SAFETY = 1200;
  const usableHeight = pageHeight - marginTop - marginBottom - SAFETY;
  const titleHeight = titleLineCount * (titlePt * 23 + 200);
  const subtitleHeight = hasSubtitle ? (12 * 23 + 600) : 0;
  const englishLabelHeight = hasEnglishLabel ? (9 * 23 + 600) : 0;
  const metaHeight = metaLineCount * (10 * 23 + 100);
  const implicitParaHeight = 3 * 300;
  const contentHeight = titleHeight + subtitleHeight + englishLabelHeight + metaHeight + fixedHeight + implicitParaHeight;
  const remainingSpace = usableHeight - contentHeight;
  const safeRemaining = Math.max(remainingSpace, 400);
  const FOOTER_MIN = 800;
  const rawTop = Math.floor(safeRemaining * 0.45);
  const rawBottom = Math.floor(safeRemaining * 0.45);
  const bottomSpacing = Math.max(rawBottom, FOOTER_MIN);
  const topSpacing = Math.max(rawTop - Math.max(0, FOOTER_MIN - rawBottom), 400);
  const midSpacing = Math.max(safeRemaining - topSpacing - bottomSpacing, 0);
  return { topSpacing, midSpacing, bottomSpacing };
}

// ── Portada R1 ───────────────────────────────────────────────────────────────
function buildCoverR1(config) {
  const padL = 1200, padR = 800;
  const availableWidth = 11906 - padL - padR - 300;
  const { titlePt, titleLines } = calcTitleLayout(config.title, availableWidth, 40, 24);
  const titleSize = titlePt * 2;
  const spacing = calcCoverSpacing({
    titleLineCount: titleLines.length, titlePt,
    hasSubtitle: !!config.subtitle, hasEnglishLabel: !!config.englishLabel,
    metaLineCount: (config.metaLines || []).length, fixedHeight: 400,
  });
  const accentLeft = { style: BorderStyle.SINGLE, size: 8, color: P.accent, space: 12 };
  const children = [];

  children.push(new Paragraph({ spacing: { before: spacing.topSpacing } }));

  if (config.englishLabel) {
    children.push(new Paragraph({
      indent: { left: padL, right: padR }, spacing: { after: 500 },
      border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: P.accent, space: 8 } },
      children: [new TextRun({ text: config.englishLabel.split("").join("  "), size: 18, color: P.accent, font: { ascii: "Arial" }, characterSpacing: 40 })],
    }));
  }

  for (let i = 0; i < titleLines.length; i++) {
    children.push(new Paragraph({
      indent: { left: padL },
      spacing: { after: i < titleLines.length - 1 ? 100 : 300, line: Math.ceil(titlePt * 23), lineRule: "atLeast" },
      children: [new TextRun({ text: titleLines[i], size: titleSize, bold: true, color: P.titleColor, font: { eastAsia: "SimHei", ascii: "Arial" } })],
    }));
  }

  if (config.subtitle) {
    children.push(new Paragraph({
      indent: { left: padL, right: padR }, spacing: { after: 800, line: Math.ceil(12 * 23), lineRule: "atLeast" },
      children: [new TextRun({ text: config.subtitle, size: 24, color: P.subtitleColor, font: { ascii: "Arial" } })],
    }));
  }

  for (const line of (config.metaLines || [])) {
    children.push(new Paragraph({
      indent: { left: padL + 200, right: padR }, spacing: { after: 80 },
      border: { left: accentLeft },
      children: [new TextRun({ text: line, size: 24, color: P.metaColor, font: { ascii: "Arial" } })],
    }));
  }

  children.push(new Paragraph({ spacing: { before: spacing.bottomSpacing } }));

  children.push(new Paragraph({
    indent: { left: padL, right: padR },
    border: { top: { style: BorderStyle.SINGLE, size: 2, color: P.accent, space: 8 } },
    spacing: { before: 200 },
    children: [
      new TextRun({ text: config.footerLeft || "", size: 16, color: P.footerColor, font: { ascii: "Arial" } }),
      new TextRun({ text: "                                        " }),
      new TextRun({ text: config.footerRight || "", size: 16, color: P.footerColor, font: { ascii: "Arial" } }),
    ],
  }));

  return [new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.FIXED,
    borders: allNoBorders,
    rows: [new TableRow({
      height: { value: 16838, rule: "exact" },
      children: [new TableCell({
        shading: { type: ShadingType.CLEAR, fill: P.bg }, borders: noBorders,
        children,
      })],
    })],
  })];
}

// ── Componentes de cuerpo ────────────────────────────────────────────────────
function h1(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 360, after: 160, line: 312 },
    children: [new TextRun({ text, bold: true, size: 32, color: P.primary, font: FONT_H })],
  });
}
function h2(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 240, after: 120, line: 312 },
    children: [new TextRun({ text, bold: true, size: 28, color: P.primary, font: FONT_H })],
  });
}
function body(text, opts = {}) {
  return new Paragraph({
    alignment: AlignmentType.JUSTIFIED,
    spacing: { line: 312, after: opts.after ?? 120 },
    children: [new TextRun({ text, size: 24, color: BODY, font: FONT })],
  });
}
function bodyRuns(runs, opts = {}) {
  return new Paragraph({
    alignment: AlignmentType.JUSTIFIED,
    spacing: { line: 312, after: opts.after ?? 120 },
    children: runs.map((r) => new TextRun({ size: 24, color: BODY, font: FONT, ...r })),
  });
}
function caption(text) {
  return new Paragraph({
    keepNext: true,
    alignment: AlignmentType.CENTER,
    spacing: { before: 120, after: 80, line: 312 },
    children: [new TextRun({ text, bold: true, size: 21, color: P.primary, font: FONT })],
  });
}
function tableNote(text) {
  return new Paragraph({
    alignment: AlignmentType.JUSTIFIED,
    spacing: { before: 80, after: 200, line: 312 },
    children: [new TextRun({ text, italics: true, size: 21, color: "555555", font: FONT })],
  });
}

function cell(text, { header = false, width = 20, align = AlignmentType.LEFT, fill = null } = {}) {
  return new TableCell({
    children: [new Paragraph({
      alignment: align,
      spacing: { line: 312 },
      children: [new TextRun({
        text, bold: header, size: 21,
        color: header ? P.table.headerText : BODY, font: FONT,
      })],
    })],
    shading: header
      ? { type: ShadingType.CLEAR, fill: P.table.headerBg }
      : (fill ? { type: ShadingType.CLEAR, fill } : undefined),
    margins: { top: 60, bottom: 60, left: 120, right: 120 },
    width: { size: width, type: WidthType.PERCENTAGE },
  });
}

function dataTable(headers, widths, rows) {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: { style: BorderStyle.SINGLE, size: 4, color: P.table.accentLine },
      bottom: { style: BorderStyle.SINGLE, size: 4, color: P.table.accentLine },
      left: NB, right: NB,
      insideHorizontal: { style: BorderStyle.SINGLE, size: 1, color: P.table.innerLine },
      insideVertical: NB,
    },
    rows: [
      new TableRow({
        tableHeader: true, cantSplit: true,
        children: headers.map((t, i) => cell(t, { header: true, width: widths[i], align: i === 0 ? AlignmentType.LEFT : AlignmentType.LEFT })),
      }),
      ...rows.map((r, ri) => new TableRow({
        cantSplit: true,
        children: r.map((t, i) => cell(t, { width: widths[i], fill: ri % 2 === 0 ? P.table.surface : undefined })),
      })),
    ],
  });
}

// ── Contenido ────────────────────────────────────────────────────────────────
const chartBuf = fs.readFileSync("/home/z/my-project/scripts/assets_tests/chart_modulos.png");
const CHART_W = 560, CHART_H = Math.round(560 * 736 / 1312); // mantiene aspecto (1312×736 px)

const bodyChildren = [];

// 1. Resumen ejecutivo
bodyChildren.push(h1("1. Resumen ejecutivo"));
bodyChildren.push(body("Este informe documenta la campaña de pruebas de la aplicación DHRICO SalesPro aplicando desarrollo guiado por pruebas (Test-Driven Development, TDD). La campaña cubrió la totalidad de la capa de API del sistema: los catorce puntos de acceso (routes handlers) de Next.js que concentran toda la lógica de negocio, incluyendo autenticación, control de acceso por roles (RBAC), catálogo de productos, punto de venta, anulación de ventas, clientes, usuarios, movimientos de inventario, auditoría y configuraciones del sistema."));
bodyChildren.push(body("La estrategia consistió en escribir primero la suite de pruebas sobre una base de datos SQLite dedicada (db/test.db), ejecutarla contra el código existente, y corregir el código de la aplicación cuando la evidencia de las pruebas reveló defectos, repitiendo el ciclo hasta que la totalidad de la suite quedara en verde. El resultado final es de 155 casos de prueba distribuidos en 10 archivos, con 155 aprobados, 0 fallidos y 0 omitidos."));
bodyChildren.push(body("Durante la fase roja se confirmaron tres defectos reales de la aplicación, todos del mismo tipo: carencia de validación de sucursal y de jerarquía de roles en operaciones de escritura. Se corrigieron en el código fuente y la suite volvió a ejecutarse con resultado conforme. Además se aplicó una mejora preventiva de robustez sobre el contador de facturas para eliminar una condición de carrera potencial. El veredicto de la campaña es: APROBADO, con la suite de regresión instalada permanentemente en el proyecto mediante el comando npm test."));

// 2. Alcance y entorno
bodyChildren.push(h1("2. Alcance y entorno de pruebas"));
bodyChildren.push(body("El alcance funcional abarca todos los módulos expuestos por la API: autenticación con bloqueo por intentos fallidos, matriz de permisos de 21 entradas por 5 roles, productos con unicidad de SKU y código de barras, categorías con slug y árbol de subcategorías, ventas con correlativo de factura, descuentos, impuestos y verificación de stock, anulación con restauración de inventario, clientes con propiedad por vendedor, usuarios con jerarquía de roles, movimientos de stock con normalización de signos, auditoría consultable y purgable, y configuraciones con lista blanca de campos."));
bodyChildren.push(body("Quedan fuera del alcance de esta campaña las pruebas de interfaz visual (los flujos de pantalla ya fueron verificados manualmente con evidencias en la fase de pruebas funcionales del proyecto) y las pruebas de carga. El entorno de pruebas utilizado fue Node.js 24 con Vitest 3 como ejecutor, Prisma 6 sobre SQLite en modo archivo dedicado, y bcryptjs 3 para la verificación de contraseñas. La base de datos de pruebas se crea con prisma db push a partir del mismo esquema de producción y se siembra al inicio de cada caso con dos sucursales, cinco usuarios (uno por rol), una categoría, dos productos, un cliente y la fila única de configuraciones."));
bodyChildren.push(body("Cada caso de prueba opera de forma aislada: la siembra se reconstruye antes de cada test, de modo que un fallo no contamina a los siguientes. Las sesiones de usuario se simulan mediante un mock de getServerSession que permite personificar a cualquiera de los cinco roles sin necesidad de un servidor NextAuth, y el servicio de notificaciones en tiempo real se sustituye por un doble de prueba que registra las emisiones sin abrir puertos."));

// 3. Estrategia TDD
bodyChildren.push(h1("3. Estrategia TDD y diseño de casos"));
bodyChildren.push(body("El ciclo TDD aplicado tuvo tres fases. En la fase roja se redactaron los 155 casos a partir de la especificación del sistema: la matriz de permisos, las doce reglas de negocio (RN1 a RN12) y los requisitos no funcionales de seguridad. Cada caso expresa un escenario observable: entrada, rol del actor y respuesta esperada de la API junto con el efecto persistido en la base de datos o en la auditoría. A continuación se ejecutó la suite completa contra el código existente, obteniéndose 148 casos en verde y 5 en rojo."));
bodyChildren.push(body("En la fase de diagnóstico se analizó cada caso en rojo para clasificarlo: tres correspondían a expectativas de test que no describían correctamente el comportamiento especificado (el idioma portugués de los mensajes de negocio, el orden de las validaciones de precio para el vendedor y la ausencia de movimientos previos en la semilla para el borrado físico), y dos correspondían a defectos reales de la aplicación que se describen en el capítulo 5. En la fase verde se corrigió el código de la aplicación, se ajustaron las tres expectativas, se añadieron dos casos nuevos para la misma clase de defecto en movimientos de stock, y la suite se re-ejecutó hasta el resultado final de 155 casos aprobados."));
bodyChildren.push(body("El diseño de casos sigue cuatro familias complementarias: casos de camino feliz que verifican el resultado correcto y sus efectos colaterales obligatorios (auditoría, notificación, movimiento de stock); casos de regla de negocio que fuerzan cada restricción (correlativo, unicidad, límite de descuento, stock insuficiente, horario laboral); casos de seguridad que recorren la matriz de permisos rol por rol y operación por operación, incluyendo sesiones nulas y roles no autorizados; y casos de datos inválidos que comprueban el rechazo por esquema (Zod) de cargas malformadas."));

// 4. Resultados
bodyChildren.push(h1("4. Resultados por módulo"));
bodyChildren.push(body("La tabla 1 resume el resultado final por archivo de pruebas. Todos los módulos alcanzaron el 100 por ciento de casos aprobados en la ejecución final. La distribución de casos refleja la criticidad de cada módulo: ventas y sus validaciones concentran la mayor cantidad de escenarios, seguida de la matriz de permisos que se verifica de forma exhaustiva para los cinco roles."));
bodyChildren.push(caption("Tabla 1: Resultados de la ejecución final por módulo"));
bodyChildren.push(dataTable(
  ["Módulo", "Archivo de pruebas", "Casos", "Aprobados"],
  [30, 40, 15, 15],
  [
    ["Permisos RBAC", "tests/permissions.test.ts", "26", "26"],
    ["Ventas (POS)", "tests/sales.test.ts", "29", "29"],
    ["Anulación de ventas", "tests/sales-cancel.test.ts", "8", "8"],
    ["Productos", "tests/products.test.ts", "24", "24"],
    ["Usuarios", "tests/users.test.ts", "13", "13"],
    ["Clientes", "tests/customers.test.ts", "12", "12"],
    ["Categorías", "tests/categories.test.ts", "11", "11"],
    ["Movimientos de stock", "tests/stock-movements.test.ts", "11", "11"],
    ["Auditoría y configuraciones", "tests/audit-settings.test.ts", "11", "11"],
    ["Autenticación", "tests/auth.test.ts", "10", "10"],
    ["Total", "10 archivos", "155", "155"],
  ]
));
bodyChildren.push(tableNote("Ejecución final: npx vitest run — 10 archivos, 155 casos, 0 fallos, duración aproximada de 5 segundos."));
bodyChildren.push(caption("Figura 1: Distribución de casos de prueba por módulo"));
bodyChildren.push(new Paragraph({
  alignment: AlignmentType.CENTER,
  spacing: { after: 200 },
  children: [new ImageRun({ data: chartBuf, transformation: { width: CHART_W, height: CHART_H }, type: "png" })],
}));
bodyChildren.push(body("Los casos de seguridad merecen mención específica: la matriz de permisos se verificó en ambas direcciones, es decir, comprobando que cada rol concedido puede ejecutar su operación y que cada rol no concedido recibe el código 403. La autenticación se probó contra las cinco ramas de rechazo de la función authorize (credenciales ausentes, usuario inexistente, cuenta no aprobada, cuenta desactivada y cuenta bloqueada), verificando en cada una que el intento queda registrado en la auditoría con la acción correspondiente."));

// 5. Defectos
bodyChildren.push(h1("5. Defectos detectados y corregidos"));
bodyChildren.push(body("La fase roja confirmó tres defectos reales de la aplicación, todos de la misma familia: operaciones de escritura que no revalidaban la sucursal del actor ni la jerarquía de roles en el servidor. Los tres eran explotables desde la API aunque la interfaz no ofreciera la opción, por lo que la corrección se aplicó en la capa de negocio y no en la de presentación. La tabla 2 los resume y las subsecciones siguientes detallan cada uno."));
bodyChildren.push(caption("Tabla 2: Defectos confirmados y su estado final"));
bodyChildren.push(dataTable(
  ["ID", "Módulo", "Descripción del defecto", "Severidad", "Estado"],
  [13, 19, 40, 13, 15],
  [
    ["BUG-01", "Ventas", "Un vendedor podía registrar una venta en una sucursal distinta de la suya enviando un branchId arbitrario; la venta y sus movimientos quedaban atribuidos a la sucursal inyectada.", "Alta", "Corregido"],
    ["BUG-02", "Usuarios", "Un administrador podía modificar la cuenta de un superadministrador, incluido degradar su rol a vendedor; solo se bloqueaba la elevación, no la modificación.", "Alta", "Corregido"],
    ["BUG-03", "Movimientos de stock", "Un almacenista podía registrar un movimiento de inventario en una sucursal arbitraria mediante la misma inyección de branchId.", "Media", "Corregido"],
    ["MEJ-01", "Ventas", "El contador de facturas se leía fuera de la transacción; bajo ventas simultáneas dos solicitudes podían obtener el mismo número de factura y la segunda fallaba.", "Media", "Corregido"],
  ]
));

bodyChildren.push(h2("5.1 BUG-01: venta en sucursal arbitraria"));
bodyChildren.push(body("El controlador de ventas tomaba la sucursal del cuerpo de la solicitud con la expresión data.branchId || userBranchId, de modo que cualquier actor con permiso de venta podía atribuir la operación a otra sucursal enviando el campo branchId en el JSON. La corrección introduce una validación de rol antes de crear la venta: solo los roles SUPER_ADMIN y ADMIN pueden elegir sucursal, y el resto queda fijado a la sucursal asignada en su sesión. La prueba de regresión verifica que un vendedor que envía la sucursal de Río de Janeiro obtiene su venta registrada en São Paulo, y que un administrador sí puede registrar en cualquier sucursal conforme al requisito multi-sucursal."));

bodyChildren.push(h2("5.2 BUG-02: degradación de un superadministrador"));
bodyChildren.push(body("El controlador de usuarios bloqueaba la elevación hacia SUPER_ADMIN a quien no fuera superadministrador, pero no protegía la cuenta existente de un superadministrador frente a otras modificaciones: un administrador podía cambiar su rol a VENDEDOR, desactivarlo o alterar su límite de descuento. Es una escalada de privilegios por reducción, tan peligrosa como la elevación porque elimina la supervisión del sistema. La corrección añade una guarda previa: cualquier modificación sobre una cuenta con rol SUPER_ADMIN exige el permiso roleToSuperAdmin, reservado al SUPER_ADMIN. La prueba verifica que el intento del administrador recibe 403 y que la cuenta permanece intacta."));

bodyChildren.push(h2("5.3 BUG-03 y MEJ-01: misma clase de defecto y robustez transaccional"));
bodyChildren.push(body("El controlador de movimientos de stock presentaba la misma inyección de sucursal que el de ventas, y se corrigió con el mismo criterio de roles. La mejora MEJ-01 reubicó la lectura del contador de facturas dentro de la transacción de creación de la venta: antes se leía una vez fuera y se incrementaba dentro, de modo que dos ventas concurrentes podían calcular el mismo número; ahora el número se calcula dentro del bloque transaccional, que SQLite serializa, y se propaga desde el objeto de venta persistido para la auditoría y la notificación. Este tipo de defecto no se manifiesta en pruebas secuenciales, pero la corrección elimina la clase de fallo completa con un cambio de tres líneas."));

bodyChildren.push(h2("5.4 Ajustes de expectativas en los casos de prueba"));
bodyChildren.push(body("Tres casos en rojo no indicaban defectos de la aplicación sino expectativas mal formuladas del test, y se corrigieron en la suite. Primero, el mensaje de venta ya anulada llega en portugués (Venda já está anulada) porque la aplicación dirige sus mensajes de negocio al usuario brasileño, conforme a la especificación de usabilidad; la expectativa ahora verifica el texto real. Segundo, para un vendedor que envía un precio por debajo del costo, la validación de alteración de precio dispara antes que la de venta bajo costo y el mensaje correcto es el de precio; el código 403 era el esperado en ambos casos. Tercero, el borrado físico de producto exige que no existan movimientos previos; la semilla original no creaba movimientos, por lo que el caso creaba primero un movimiento de entrada para reproducir el escenario que pretendía bloquear. Estos ajustes quedaron documentados en el código de los tests como parte del contrato de la API."));

// 6. Riesgos
bodyChildren.push(h1("6. Riesgos y asuntos pendientes"));
bodyChildren.push(body("La campaña deja tres asuntos abiertos que no afectan al veredicto pero conviene atender. Primero, el módulo de panel de control (dashboard) solo se probó de forma ligera (autenticación y respuesta 200) porque su lógica es de agregación de lectura sin reglas de negocio; una ampliación natural sería fijar el valor esperado de cada indicador con datos sembrados controlados. Segundo, el repositorio conserva una carpeta backend con un prototipo NestJS de fases anteriores del proyecto que no forma parte de la aplicación y que hoy rompe la compilación de tipos del monorepo; se recomienda archivarla o eliminarla para no confundir a futuros colaboradores. Tercero, la suite actual cubre la capa de API; las pruebas de componentes de la interfaz y de extremo a extremo (por ejemplo con Playwright) son la siguiente etapa natural del plan de pruebas, junto con la integración de la suite en un flujo de integración continua."));
bodyChildren.push(body("Respecto al rendimiento, la base SQLite en archivo es adecuada para el volumen actual de la empresa y las consultas críticas ya usan índices; si el volumen de ventas creciera de forma sostenida, la migración a PostgreSQL prevista en las recomendaciones del proyecto debería acompañarse de pruebas de carga que hoy quedan fuera del alcance."));

// 7. Conclusiones
bodyChildren.push(h1("7. Conclusiones y veredicto"));
bodyChildren.push(body("La aplicación DHRICO SalesPro supera la totalidad de los 155 casos de prueba de la suite de regresión, que cubre las reglas de negocio críticas (RN1 correlativo de factura, RN2 unicidad de SKU y código de barras, RN5 control de stock negativo, RN6 límite de descuento del vendedor, RN7 anulación con restauración de inventario y RN8 auditoría de operaciones), la matriz completa de permisos por rol y el ciclo de vida de autenticación con bloqueo de cuentas."));
bodyChildren.push(body("El ciclo TDD demostró su valor en doble dirección: confirmó tres defectos reales de seguridad que la revisión manual no había detectado y que fueron corregidos en la capa de negocio, y a la vez corrigió tres expectativas de prueba mal formuladas, dejando documentado el contrato observable de la API. El sistema queda, tras las correcciones, en condiciones de APROBADO para la defensa, con la suite ejecutable mediante npm test como salvaguarda permanente frente a regresiones futuras."));

// 8. Apéndice
bodyChildren.push(h1("8. Apéndice A: ejecución de la suite"));
bodyChildren.push(body("La suite es reproducible en cualquier entorno con Node.js instalado mediante los comandos de la tabla 3. La base de datos de pruebas se genera automáticamente y no interfiere con la base de demostración de la aplicación."));
bodyChildren.push(caption("Tabla 3: Comandos de la campaña de pruebas"));
bodyChildren.push(dataTable(
  ["Paso", "Comando", "Propósito"],
  [8, 52, 40],
  [
    ["1", "npm install -D vitest", "Instalar el ejecutor de pruebas (ya instalado en el proyecto)"],
    ["2", "DATABASE_URL=file:/home/z/my-project/db/test.db npx prisma db push --skip-generate", "Crear la base de datos de pruebas con el esquema del proyecto"],
    ["3", "npm test", "Ejecutar los 155 casos (vitest run)"],
    ["4", "npx vitest run tests/sales.test.ts", "Ejecutar un módulo concreto durante una corrección"],
  ]
));
bodyChildren.push(body("Los archivos de la suite residen en la carpeta tests/ del proyecto: setup.ts contiene la siembra, los mocks de sesión y las utilidades comunes; los nueve archivos restantes agrupan los casos por módulo siguiendo la estructura de la tabla 1.", { after: 0 }));

// ── Documento ────────────────────────────────────────────────────────────────
const pgSize = { width: 11906, height: 16838 };
const pgMargin = { top: 1440, bottom: 1440, left: 1701, right: 1417 };

const pageFooter = () => new Footer({
  children: [new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ children: [PageNumber.CURRENT], size: 18, color: "808080", font: FONT })],
  })],
});
const pageHeader = () => new Header({
  children: [new Paragraph({
    alignment: AlignmentType.CENTER,
    border: { bottom: { style: BorderStyle.SINGLE, size: 2, color: "CCCCCC", space: 4 } },
    children: [new TextRun({ text: "Informe de Pruebas TDD · DHRICO SalesPro", size: 18, color: "808080", font: FONT })],
  })],
});

const doc = new Document({
  styles: {
    default: {
      document: {
        run: { font: FONT, size: 24, color: BODY },
        paragraph: { spacing: { line: 312 } },
      },
      heading1: {
        run: { font: FONT_H, size: 32, bold: true, color: P.primary },
        paragraph: { spacing: { before: 360, after: 160, line: 312 }, outlineLevel: 0 },
      },
      heading2: {
        run: { font: FONT_H, size: 28, bold: true, color: P.primary },
        paragraph: { spacing: { before: 240, after: 120, line: 312 }, outlineLevel: 1 },
      },
    },
  },
  sections: [
    // Sección 1: Portada (margen 0, sin numeración)
    {
      properties: { page: { size: pgSize, margin: { top: 0, bottom: 0, left: 0, right: 0 } } },
      children: buildCoverR1({
        title: "Informe de Pruebas TDD",
        subtitle: "DHRICO SalesPro · Sistema de gestión de ventas e inventarios multiusuario",
        englishLabel: "TESTING REPORT",
        metaLines: [
          "Proyecto: DHRICO SalesPro (Next.js 15 · Prisma 6 · SQLite)",
          "Estrategia: Test-Driven Development con Vitest 3",
          "Resultado: 155 casos · 10 módulos · 155 aprobados",
          "Fecha: 3 de diciembre de 2026",
        ],
        footerLeft: "DHRICO I & E",
        footerRight: "Trabajo de Curso de Ingeniería de Software",
        palette: P,
      }),
    },
    // Sección 2: Índice (romanos)
    {
      properties: {
        type: SectionType.NEXT_PAGE,
        page: { size: pgSize, margin: pgMargin, pageNumbers: { start: 1, formatType: NumberFormat.UPPER_ROMAN } },
      },
      footers: { default: pageFooter() },
      children: [
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 480, after: 360 },
          children: [new TextRun({ text: "Índice", bold: true, size: 32, color: P.primary, font: FONT_H })],
        }),
        new TableOfContents("Tabla de contenidos", { hyperlink: true, headingStyleRange: "1-2" }),
        new Paragraph({
          spacing: { before: 200 },
          children: [new TextRun({
            text: "Nota: este índice se genera mediante códigos de campo. Para actualizar la numeración de páginas tras editar el documento, haga clic derecho sobre el índice y seleccione Actualizar campos.",
            italics: true, size: 18, color: "888888", font: FONT,
          })],
        }),
        // Sin PageBreak: la sección 3 (NEXT_PAGE) ya inicia página nueva;
        // un PageBreak adicional provocaría una página en blanco.
      ],
    },
    // Sección 3: Cuerpo (arábigos desde 1)
    {
      properties: {
        type: SectionType.NEXT_PAGE,
        page: { size: pgSize, margin: pgMargin, pageNumbers: { start: 1, formatType: NumberFormat.DECIMAL } },
      },
      headers: { default: pageHeader() },
      footers: { default: pageFooter() },
      children: bodyChildren,
    },
  ],
});

Packer.toBuffer(doc).then((buf) => {
  fs.writeFileSync("/home/z/my-project/download/Informe de Pruebas DHRICO SalesPro.docx", buf);
  console.log("OK docx", buf.length, "bytes");
});
