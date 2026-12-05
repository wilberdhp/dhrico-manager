// Conclusiones, Recomendaciones, Bibliografía, Glosario y Anexos
const { body, item, h1, h2, h3, figure, table } = require("./helpers");

const SHOTS = "/home/z/my-project/scripts/shots";
const children = [];

// ---------------------------------------------------------------- Conclusiones
children.push(h1("Conclusiones"));

children.push(body(
  "El desarrollo del trabajo de curso permitió cumplir el objetivo general propuesto: se obtuvo DHRICO SalesPro, un sistema web de gestión de ventas e inventarios multiusuario construido íntegramente con Next.js —frontend y backend en una única aplicación— que centraliza la operación comercial de las dos sucursales de DHRICO I & E sobre una base de datos común, con diez módulos funcionales y un modelo de datos de diez entidades."
));

children.push(body(
  "El modelado del negocio con casos de uso del negocio, actores, trabajadores y reglas permitió derivar con trazabilidad los requisitos del sistema: los cinco roles identificados se materializaron en una jerarquía de control de acceso con una matriz de permisos, y las doce reglas del negocio se implementaron y verificaron en las pruebas, entre ellas la unicidad del código de barras y del SKU, el correlativo único de facturación, el límite de descuento por vendedor, el bloqueo de cuentas por intentos fallidos y la restauración del stock en las anulaciones."
));

children.push(body(
  "La arquitectura monolítica en capas sobre Next.js, con la API de rutas como capa de servicios, el ORM Prisma sobre SQLite como capa de datos y un servidor de notificaciones socket.io para el tiempo real, demostró ser adecuada para el problema: la transacción de la venta persiste de forma atómica la venta, sus ítems, los movimientos de stock y el correlativo de facturación, y toda operación relevante queda auditada con usuario, IP y agente."
));

children.push(body(
  "La validación de la propuesta confirmó su factibilidad: la estimación por puntos de casos de uso arrojó 142,2 puntos y un esfuerzo de referencia de 2 844 horas para el desarrollo completo desde cero, muy por encima del esfuerzo efectivo gracias a la reutilización de componentes maduros de código abierto; la planificación en cuatro fases y cuatro iteraciones de construcción se cumplió con los hitos previstos; y los siete casos de prueba ejecutados de caja negra sobre el sistema en operación, junto con el análisis del camino básico (complejidad ciclomática 17) de la función de autenticación, arrojaron resultados conformes en todas las reglas del negocio verificadas."
));

children.push(body(
  "Los beneficios esperados para la empresa son tangibles e intangibles: entre los primeros, la eliminación del registro manual duplicado de ventas y existencias, la reducción de errores de stock y de pérdidas por ventas sin existencia, y la conciliación contable inmediata; entre los segundos, la trazabilidad completa de las operaciones, la equidad del control de descuentos, la normalización de la facturación y la mejora de la atención al cliente con alertas de reposición en tiempo real."
));

// ---------------------------------------------------------------- Recomendaciones
children.push(h1("Recomendaciones"));

children.push(body("Para la utilización de los resultados del trabajo se recomienda:", { after: 60 }));
children.push(item("Desplegar el sistema en el servidor de la empresa con el proxy inverso Caddy, cargar los datos reales del catálogo y capacitar al personal por roles, aprovechando la base de demostración como material de entrenamiento."));
children.push(item("Migrar la base de datos de SQLite a un gestor de servidor (por ejemplo, PostgreSQL) cuando el volumen de operaciones o la concurrencia de las dos sucursales lo requieran; el ORM Prisma admite el cambio de proveedor con ajustes mínimos del esquema."));
children.push(item("Configurar las políticas de seguridad acordes con la operación real (intentos máximos, minutos de bloqueo, aprobación de cuentas y horario laboral) en el módulo de configuración, y revisar periódicamente el log de auditoría."));

children.push(body("Para completar o extender el trabajo se recomienda:", { after: 60 }));
children.push(item("Incorporar el módulo de compras a proveedores con órdenes de compra y recepción parcial, que hoy se registra como movimientos de tipo compra."));
children.push(item("Añadir informes fiscales y la exportación contable del histórico de ventas para la integración con el sistema de contabilidad externo de la empresa."));
children.push(item("Automatizar la suite de pruebas (unitarias y de extremo a extremo) en la integración continua, para proteger las regresiones de las futuras extensiones."));
children.push(item("Realar pruebas de carga y de concurrencia con volúmenes reales de las dos sucursales, así como la autenticación en dos pasos para los roles administrativos."));

// ---------------------------------------------------------------- Bibliografía
children.push(h1("Bibliografía"));

const refs = [
  "Cockburn, A. (2001). Writing Effective Use Cases. Boston: Addison-Wesley.",
  "Jacobson, I., Booch, G. y Rumbaugh, J. (2000). El Proceso Unificado de Desarrollo de Software. Madrid: Addison-Wesley.",
  "Karner, T. (1993). Metrics for Objectory. Estocolmo: Objective Systems SF AB.",
  "Kruchten, P. (2003). The Rational Unified Process: An Introduction (3.ª ed.). Boston: Addison-Wesley.",
  "Larman, C. (2003). UML y Patrones (2.ª ed.). Madrid: Pearson Educación.",
  "McCabe, T. J. (1976). A Complexity Measure. IEEE Transactions on Software Engineering, SE-2(4), 308-320.",
  "OMG (2017). OMG Unified Modeling Language (OMG UML), Version 2.5.1. Recuperado de https://www.omg.org/spec/UML/2.5.1",
  "Pressman, R. S. (2010). Ingeniería del Software: Un Enfoque Práctico (7.ª ed.). México: McGraw-Hill.",
  "Sommerville, I. (2011). Ingeniería de Software (9.ª ed.). México: Pearson Educación.",
  "Next.js (s. f.). Next.js Documentation. Recuperado el 15 de junio de 2024, de https://nextjs.org/docs",
  "Prisma (s. f.). Prisma ORM Documentation. Recuperado el 15 de junio de 2024, de https://www.prisma.io/docs",
  "NextAuth.js (s. f.). NextAuth.js Documentation. Recuperado el 15 de junio de 2024, de https://next-auth.js.org",
  "React (s. f.). React Documentation. Recuperado el 15 de junio de 2024, de https://react.dev",
  "Tailwind CSS (s. f.). Tailwind CSS Documentation. Recuperado el 15 de junio de 2024, de https://tailwindcss.com/docs",
  "TanStack (s. f.). TanStack Query Documentation. Recuperado el 15 de junio de 2024, de https://tanstack.com/query/latest",
  "Socket.IO (s. f.). Socket.IO Documentation. Recuperado el 15 de junio de 2024, de https://socket.io/docs",
  "SQLite (s. f.). SQLite Documentation. Recuperado el 15 de junio de 2024, de https://www.sqlite.org/docs.html",
  "Zod (s. f.). Zod Documentation. Recuperado el 15 de junio de 2024, de https://zod.dev",
];

refs.forEach((r, i) => {
  children.push(new (require("docx").Paragraph)({
    indent: { left: 480, hanging: 480 },
    spacing: { line: 360, after: 80 },
    alignment: require("docx").AlignmentType.JUSTIFIED,
    children: [new (require("docx").TextRun)({
      text: `${i + 1}. ${r}`, size: 22, font: { ascii: "Times New Roman", eastAsia: "Times New Roman" }, color: "000000" })],
  }));
});

// ---------------------------------------------------------------- Glosario
children.push(h1("Glosario de términos y siglas"));

children.push(...table("Glosario de términos y siglas", ["Término", "Definición"], [
  ["Atacado", "Venta al por mayor; precio aplicado a la venta de cantidades mayores."],
  ["CNPJ", "Cadastro Nacional da Pessoa Jurídica; identificador fiscal brasileño de las personas jurídicas."],
  ["CPF", "Cadastro de Pessoas Físicas; identificador fiscal brasileño de las personas naturales."],
  ["cuid", "Identificador único de registro generado por colisión-resistente usado como clave primaria."],
  ["EAN", "Código de barras del European Article Numbering, empleado para identificar los productos en el punto de venta."],
  ["MIPYME", "Micro, pequeña y mediana empresa."],
  ["ORM", "Object-Relational Mapping; mapeo objeto-relacional que traduce los objetos del código a tablas de la base de datos."],
  ["POS", "Point of Sale; punto de venta donde se registra la operación comercial."],
  ["R$", "Real brasileño, moneda de operación del sistema (BRL)."],
  ["RBAC", "Role-Based Access Control; control de acceso basado en roles."],
  ["RUP", "Rational Unified Process; Proceso Unificado de desarrollo de software."],
  ["SKU", "Stock Keeping Unit; código único de identificación de un producto en el catálogo."],
  ["Soft delete", "Eliminación lógica: el registro se marca como inactivo y se conserva en la base de datos para preservar el histórico."],
  ["TCP", "Trabalhador por Conta Própria; trabajador por cuenta propia."],
  ["UCP", "Use Case Points; puntos por casos de uso, método de estimación del esfuerzo."],
  ["UML", "Unified Modeling Language; lenguaje de modelado unificado."],
  ["WebSocket", "Protocolo de comunicación bidireccional persistente empleado para las notificaciones en tiempo real."],
], [22, 78]));

// ---------------------------------------------------------------- Anexos
children.push(h1("Anexos"));

children.push(h2("Anexo A. Matriz de permisos por rol"));
children.push(body(
  "La Tabla 27 resume la matriz de permisos implementada en el sistema (src/lib/permissions.ts): cada permiso se concede a los roles marcados; los permisos no marcados se deniegan con código 403. El superadministrador, además, es el único rol con permiso de eliminación definitiva de productos y categorías, de borrado del log de auditoría y de asignación del propio rol."
));

children.push(...table("Matriz de permisos por rol (× concede permiso)", ["Permiso", "SUPER_ADMIN", "ADMIN", "CONTADOR", "VENDEDOR", "ALMACENISTA"], [
  ["Panel financiero (dashboard)", "×", "×", "×", "", ""],
  ["Panel de vendedor (propias ventas)", "×", "×", "", "×", ""],
  ["Panel de almacén (stock)", "×", "×", "", "", "×"],
  ["Ver productos", "×", "×", "×", "×", "×"],
  ["Crear / editar productos", "×", "×", "", "", "×"],
  ["Eliminar definitivamente productos", "×", "", "", "", ""],
  ["Ver precio de costo y margen", "×", "×", "×", "", "×"],
  ["Registrar movimientos de stock", "×", "×", "", "", "×"],
  ["Acceso al punto de venta", "×", "×", "", "×", ""],
  ["Anular ventas", "×", "×", "", "", ""],
  ["Cambiar precios fuera del rango (override)", "×", "×", "", "", ""],
  ["Gestionar todos los clientes", "×", "×", "", "", ""],
  ["Crear clientes", "×", "×", "", "×", ""],
  ["Exportar clientes", "×", "×", "", "", ""],
  ["Gestionar usuarios", "×", "×", "", "", ""],
  ["Gestionar configuración", "×", "×", "", "", ""],
  ["Consultar auditoría", "×", "×", "", "", ""],
  ["Borrar log de auditoría", "×", "", "", "", ""],
  ["Asignar rol SUPER_ADMIN", "×", "", "", "", ""],
], [40, 12, 12, 12, 12, 12]));

children.push(h2("Anexo B. Capturas de los módulos del sistema"));

children.push(body(
  "Se relacionan las capturas de los módulos del prototipo sobre la base de datos de demostración: módulo de productos (Figura 34), categorías con el control de activación y desactivación (Figura 35), movimentación de stock (Figura 36), clientes (Figura 37), usuarios (Figura 38), configuración (Figura 39), auditoría con exportación a CSV (Figura 40), histórico de ventas con filtros (Figura 41), validación del código de barras duplicado en el alta de productos (Figura 42), intento de inicio de sesión con contraseña incorrecta (Figura 43), productos vistos por un vendedor sin precio de costo (Figura 44) y venta completada en el punto de venta con el número de factura generado (Figura 45)."
));

children.push(...figure(`${SHOTS}/05-products.png`, "Módulo de productos del catálogo.", { maxW: 560, maxH: 360 }));
children.push(...figure(`${SHOTS}/06-categories.png`, "Módulo de categorías con activación y desactivación.", { maxW: 560, maxH: 360 }));
children.push(...figure(`${SHOTS}/07-stock.png`, "Módulo de movimentación de stock.", { maxW: 560, maxH: 360 }));
children.push(...figure(`${SHOTS}/08-customers.png`, "Módulo de clientes.", { maxW: 560, maxH: 360 }));
children.push(...figure(`${SHOTS}/09-users.png`, "Módulo de usuarios con roles y límites de descuento.", { maxW: 560, maxH: 360 }));
children.push(...figure(`${SHOTS}/10-settings.png`, "Módulo de configuración de la empresa y de seguridad.", { maxW: 560, maxH: 360 }));
children.push(...figure(`${SHOTS}/11-audit.png`, "Módulo de auditoría con exportación a CSV.", { maxW: 560, maxH: 360 }));
children.push(...figure(`${SHOTS}/04-sales-history.png`, "Módulo de histórico de ventas con filtros.", { maxW: 560, maxH: 360 }));
children.push(...figure(`${SHOTS}/15-barcode-error.png`, "Alta de producto con código de barras duplicado (rechazo del servidor).", { maxW: 560, maxH: 360 }));
children.push(...figure(`${SHOTS}/16-login-fallido.png`, "Inicio de sesión con contraseña incorrecta.", { maxW: 560, maxH: 360 }));
children.push(...figure(`${SHOTS}/17-vendedor-produtos.png`, "Productos vistos por un vendedor (sin precio de costo).", { maxW: 560, maxH: 360 }));
children.push(...figure(`${SHOTS}/18-pos-venta-completada.png`, "Venta completada en el punto de venta (DH-000009).", { maxW: 560, maxH: 360 }));

children.push(h2("Anexo C. Estructura del proyecto"));
children.push(body(
  "El código fuente del proyecto se organiza en la carpeta src/ con la estructura que sigue: src/app/ contiene la raíz de la aplicación Next.js (page.tsx y layout.tsx) y las rutas de la API (src/app/api/{auth, session, products, categories, sales, customers, users, settings, audit, stock-movements, branches, dashboard, seed}/route.ts); src/components/ agrupa la pantalla de entrada (auth/), el armazón de la interfaz (shell/), los diez módulos (modules/) y el repertorio de componentes visuales (ui/); src/lib/ contiene la autenticación (auth.ts), el cliente de base de datos (db.ts), la matriz de permisos y auditoría (permissions.ts), la facturación (invoice-print.ts e invoice-pdf.ts), el tiempo real (realtime.ts y realtime-server.ts) y las utilidades; prisma/schema.prisma define el modelo de datos; el servicio de notificaciones reside en mini-services/notifications/ y el proxy Caddy se configura en el archivo Caddyfile de la raíz del proyecto."
));

children.push(h2("Anexo D. Cuentas de demostración"));
children.push(...table("Cuentas de usuario de la base de demostración", ["Cuenta", "Rol", "Sucursal", "Límite de descuento"], [
  ["superadmin@dhrico.com.br", "SUPER_ADMIN", "Todas", "100 %"],
  ["admin@dhrico.com.br", "ADMIN", "Matriz São Paulo", "100 %"],
  ["contador@dhrico.com.br", "CONTADOR", "Matriz São Paulo", "—"],
  ["vendedor@dhrico.com.br", "VENDEDOR", "Matriz São Paulo", "10 %"],
  ["ana@dhrico.com.br", "VENDEDOR", "Matriz São Paulo", "8 %"],
  ["almacenista@dhrico.com.br", "ALMACENISTA", "Matriz São Paulo", "—"],
], [34, 22, 26, 18]));
children.push(body(
  "Todas las cuentas de demostración comparten la contraseña Dhrico2026!. Los datos se cargan con el botón «Criar dados iniciais (demo)» de la pantalla de entrada o con la petición POST al endpoint /api/seed sobre una base vacía."
));

module.exports = children;
