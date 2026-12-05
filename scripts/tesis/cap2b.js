// Capítulo 2 (parte B): análisis y diseño, modelo de datos, implementación
const { body, h2, h3, figure, table } = require("./helpers");

const DIR = "/home/z/my-project/scripts/diagramas";
const children = [];

// ---------------------------------------------------------------- 2.3
children.push(h2("2.3 Análisis y diseño del sistema"));

children.push(h3("2.3.1 Realizaciones de los Casos de Uso del sistema"));

children.push(body(
  "Las realizaciones de los casos de uso del análisis se representan mediante diagramas de clases del análisis y diagramas de comunicación. En los diagramas de clases del análisis se emplean los estereotipos de frontera (boundary), control (control) y entidad (entity) del enfoque de Vigilancia de Casos de Uso del Proceso Unificado; a continuación se presentan las realizaciones de los cuatro casos de uso críticos descritos en el epígrafe 2.2.5."
));

children.push(body(
  "La realización del caso de uso Autenticar usuario (Figura 7) involucra a la pantalla de entrada (frontera), el controlador de autenticación que verifica el estado de la cuenta, compara la contraseña cifrada y registra los intentos fallidos, y las entidades Usuario y Log de auditoría. La realización de Registrar venta (Figura 8) es la más compleja: la vista del punto de venta delega en el controlador de ventas, que lee las entidades Producto y Configuración para validar stock y límite de descuento, crea la entidad Venta con sus ítems, y genera los movimientos de stock, con las multiplicidades que garantizan la integridad referencial del modelo."
));

children.push(...figure(`${DIR}/d07_cls_analisis_autenticar.png`, "Diagrama de clases del análisis del CU Autenticar usuario.", { maxW: 560, maxH: 480 }));

children.push(...figure(`${DIR}/d08_cls_analisis_venta.png`, "Diagrama de clases del análisis del CU Registrar venta (POS).", { maxW: 540, maxH: 640 }));

children.push(body(
  "La realización de Gestionar productos (Figura 9) muestra la vista de catálogo, el controlador con las operaciones de creación, actualización, desactivación y eliminación definitiva y las validaciones de SKU y código de barras, y las entidades Producto, Categoría (con su jerarquía de subcategorías), Movimiento de stock y Log de auditoría. La realización de Anular venta (Figura 10) representa la vista del detalle de la venta, el controlador de anulación con la verificación de permisos y la restauración de existencias, y las entidades Venta, Producto, Movimiento de stock y Log de auditoría."
));

children.push(...figure(`${DIR}/d09_cls_analisis_productos.png`, "Diagrama de clases del análisis del CU Gestionar productos.", { maxW: 400, maxH: 620 }));

children.push(...figure(`${DIR}/d10_cls_analisis_anular.png`, "Diagrama de clases del análisis del CU Anular venta.", { maxW: 470, maxH: 500 }));

children.push(body(
  "Los diagramas de comunicación de las Figuras 11 a 14 muestran, para una sección de cada caso de uso, los objetos intercambiados y los mensajes numerados: la sección Crear del caso de uso Registrar venta; la sección Recuperar (listar) de Gestionar productos; la sección Actualizar de Gestionar usuarios; y la sección Anular de Anular venta. Se aprecia el patrón común de interacción: la vista remite la solicitud al controlador, este consulta y persiste en las entidades y devuelve la respuesta que la vista presenta al usuario."
));

children.push(...figure(`${DIR}/d11_com_venta_crear.png`, "Diagrama de comunicación de la sección Crear del CU Registrar venta.", { maxW: 580, maxH: 400 }));

children.push(...figure(`${DIR}/d12_com_productos_detalle.png`, "Diagrama de comunicación de la sección Recuperar del CU Gestionar productos.", { maxW: 520, maxH: 440 }));

children.push(...figure(`${DIR}/d13_com_usuarios_actualizar.png`, "Diagrama de comunicación de la sección Actualizar del CU Gestionar usuarios.", { maxW: 500, maxH: 460 }));

children.push(...figure(`${DIR}/d14_com_anular.png`, "Diagrama de comunicación de la sección Anular del CU Anular venta.", { maxW: 580, maxH: 330 }));

// ---------------------------------------------------------------- 2.3.2
children.push(h3("2.3.2 Descripción de la arquitectura"));

children.push(body(
  "DHRICO SalesPro se estructura según una arquitectura web monolítica en capas construida sobre Next.js, framework que integra en una misma aplicación el renderizado de la interfaz (React 19) y la capa de servicios (route handlers que exponen la API REST interna). El patrón arquitectónico dominante es cliente-servidor en tres niveles: el navegador del cliente ejecuta la aplicación de interfaz (componentes React con la caché de datos de TanStack Query), el servidor Next.js atiende las solicitudes HTTP de la API bajo el prefijo /api y el archivo SQLite persiste el estado del negocio accedido mediante el ORM Prisma. Un servidor de notificaciones independiente, basado en socket.io, completa la arquitectura para la difusión en tiempo real mediante el patrón de publicación-suscripción: los manejadores de la API publican los eventos (nueva venta, anulación, stock bajo) por HTTP y el servidor de notificaciones los distribuye a los clientes suscritos por WebSocket, filtrados por sucursal."
));

children.push(body(
  "Dentro del servidor, la organización interna sigue una variante del patrón modelo-vista-controlador apropiada a Next.js: los componentes de módulo (vista) invocan a los manejadores de ruta (controladores), que validan la sesión y los permisos, verifican los datos de entrada contra esquemas declarativos de la biblioteca Zod y operan sobre la base de datos a través del cliente Prisma (modelo). La matriz de permisos y el registro de auditoría constituyen un subsistema transversal de seguridad: cada manejador consulta los permisos del rol de la sesión antes de ejecutar la operación y los eventos relevantes se persisten con la dirección IP y el agente de usuario de la solicitud. La autenticación se resuelve con el proveedor de credenciales de NextAuth, que cifra la comparación de contraseñas con bcrypt."
));

children.push(body(
  "El sistema se descompone en diez módulos funcionales correspondientes a los casos de uso del epígrafe 2.2.4: el módulo de panel incluye los casos de uso Consultar panel de indicadores y Recibir notificaciones; el módulo de punto de venta, Registrar venta con sus inclusiones; el módulo de histórico, Consultar histórico e Imprimir factura; el módulo de productos, Gestionar productos; el de categorías, Gestionar categorías; el de clientes, Gestionar clientes; el de stock, Registrar movimiento de stock; el de usuarios, Gestionar usuarios; el de configuración, Gestionar configuración; y el de auditoría, Consultar auditoría. El caso de uso Autenticar usuario es transversal a todos los módulos y da inicio a cualquier sesión de trabajo."
));

// ---------------------------------------------------------------- 2.3.3
children.push(h3("2.3.3 Realizaciones de los Casos de Uso del Diseño"));

children.push(body(
  "Las realizaciones del diseño refinan las clases del análisis con las clases concretas de la implementación: los componentes de React de la vista, los manejadores de ruta con sus esquemas de validación, las bibliotecas internas (autenticación, permisos, facturación, notificaciones) y el cliente Prisma. Las Figuras 15 a 18 muestran las clases de diseño de los cuatro casos de uso críticos con sus operaciones reales; por ejemplo, el controlador de ventas se materializa en el manejador POST de la ruta /api/sales, que ejecuta la validación de esquema, la verificación de stock y de límite de descuento y la transacción prisma.$transaction."
));

children.push(...figure(`${DIR}/d15_cls_diseno_autenticar.png`, "Diagrama de clases del diseño del CU Autenticar usuario.", { maxW: 360, maxH: 620 }));

children.push(...figure(`${DIR}/d16_cls_diseno_venta.png`, "Diagrama de clases del diseño del CU Registrar venta (POS).", { maxW: 520, maxH: 560 }));

children.push(...figure(`${DIR}/d17_cls_diseno_productos.png`, "Diagrama de clases del diseño del CU Gestionar productos.", { maxW: 400, maxH: 560 }));

children.push(...figure(`${DIR}/d18_cls_diseno_anular.png`, "Diagrama de clases del diseño del CU Anular venta.", { maxW: 420, maxH: 560 }));

children.push(body(
  "Los diagramas de secuencia de las Figuras 19 a 22 muestran la interacción temporal de las mismas cuatro secciones, ya con los artefactos reales: el componente de interfaz, el manejador de ruta, el cliente Prisma y, cuando interviene, el servidor de notificaciones. La secuencia de la sección Crear de Registrar venta evidencia la transacción atómica y la emisión del evento de nueva venta; la de Recuperar de Gestionar productos muestra el ocultamiento del precio de costo para el rol de vendedor en la respuesta del manejador."
));

children.push(...figure(`${DIR}/d19_sec_venta_crear.png`, "Diagrama de secuencia de la sección Crear del CU Registrar venta.", { maxW: 580, maxH: 560 }));

children.push(...figure(`${DIR}/d20_sec_productos_listar.png`, "Diagrama de secuencia de la sección Recuperar del CU Gestionar productos.", { maxW: 560, maxH: 480 }));

children.push(...figure(`${DIR}/d21_sec_usuarios_atualizar.png`, "Diagrama de secuencia de la sección Actualizar del CU Gestionar usuarios.", { maxW: 560, maxH: 500 }));

children.push(...figure(`${DIR}/d22_sec_anular.png`, "Diagrama de secuencia de la sección Anular del CU Anular venta.", { maxW: 580, maxH: 520 }));

// ---------------------------------------------------------------- 2.3.4
children.push(h3("2.3.4 Definición del Modelo de Datos"));

children.push(body(
  "El modelo de datos persistente está formado por diez clases persistentes que se corresponden con las entidades del análisis: Usuario, Sucursal, Categoría, Producto, Cliente, Venta, Ítem de venta, Movimiento de stock, Log de auditoría y Configuración (registro único). La Figura 23 presenta el diagrama de clases persistentes con los atributos y las relaciones con sus multiplicidades; entre las restricciones de unicidad se destacan el correo del usuario, el código de la sucursal, el slug de la categoría, el SKU y el código de barras del producto, el número de factura de la venta y el identificador único de cada registro (cuid)."
));

children.push(...figure(`${DIR}/d23_persistentes.png`, "Diagrama de clases persistentes del sistema.", { maxW: 520, maxH: 720 }));

children.push(body(
  "El diagrama entidad-relación de la Figura 24 representa las mismas entidades con sus claves primarias (PK) y foráneas (FK) y las cardinalidades de las trece relaciones del esquema. La relación central es Venta—Ítem de venta (1:N con borrado en cascada), que conecta al mismo tiempo con Cliente, Usuario (vendedor) y Sucursal; el ítem referencia al Producto y conserva los instantáneos de nombre, SKU y precios para el cálculo histórico del margen. Producto concentra las relaciones de inventario (movimientos) y de catálogo (categoría y sucursal), y Usuario es origen de las relaciones de ventas, clientes, movimientos y auditoría."
));

children.push(...figure(`${DIR}/d24_er.png`, "Diagrama Entidad-Relación de la base de datos.", { maxW: 560, maxH: 620 }));

// ---------------------------------------------------------------- 2.4
children.push(h2("2.4 Implementación del sistema"));

children.push(h3("2.4.1 Despliegue del sistema"));

children.push(body(
  "El diagrama de despliegue de la Figura 25 muestra la topología física de la solución. En el servidor de aplicaciones, un entorno Node.js aloja la aplicación Next.js (renderizado y API en el puerto 3000), el servidor de notificaciones socket.io (WebSocket en el 3003 y HTTP interno en el 3004) y el proxy inverso Caddy (puerto 81), que publica la aplicación hacia la red de la empresa. La base de datos SQLite reside en el propio servidor como archivo administrado por Prisma, por lo que no se requiere un servidor de base de datos independiente. Las estaciones de trabajo de las sucursales (terminales de vendedores, almacenistas, contador y administración) acceden desde el navegador por HTTP/HTTPS y reciben las notificaciones por WebSocket."
));

children.push(...figure(`${DIR}/d25_despliegue.png`, "Diagrama de despliegue del sistema.", { maxW: 580, maxH: 300 }));

children.push(h3("2.4.2 Diagrama de componentes"));

children.push(body(
  "El diagrama de componentes de la Figura 26 representa los módulos del producto y sus dependencias con las plataformas empleadas. El componente DHRICO SalesPro (aplicación Next.js) se descompone en el shell de navegación, los diez módulos de negocio y los trece manejadores de ruta de la API; estos dependen de NextAuth y bcryptjs para la autenticación, de Zod para la validación, de Prisma ORM para el acceso a la base SQLite, y de TanStack Query, shadcn/ui con Tailwind CSS, Recharts, React-PDF y socket.io en el lado del cliente. El proxy Caddy completa el despliegue como componente de infraestructura. Todas las dependencias son componentes de código abierto con versiones administradas por el gestor de paquetes del proyecto."
));

children.push(...figure(`${DIR}/d26_componentes.png`, "Diagrama de componentes del sistema.", { maxW: 580, maxH: 400 }));

module.exports = children;
