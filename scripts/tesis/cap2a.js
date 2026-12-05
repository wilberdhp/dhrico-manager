// Capítulo 2 (parte A): visión, definición del producto, requisitos, CU del sistema
const { body, item, h1, h2, h3, figure, table } = require("./helpers");

const DIR = "/home/z/my-project/scripts/diagramas";
const children = [];

children.push(h1("Capítulo 2. Propuesta de solución"));

// ---------------------------------------------------------------- 2.1
children.push(h2("2.1 Visión del producto"));

children.push(body(
  "El producto propuesto es DHRICO SalesPro, un sistema de gestión de ventas e inventarios multiusuario que se entrega como aplicación web de una sola pieza (monolítica) construida con el framework Next.js: la interfaz de usuario y los servicios de datos (frontend y backend) se desarrollan y despliegan conjuntamente en una única aplicación, lo que simplifica la instalación, el versionado y el mantenimiento respecto a arquitecturas de dos o más componentes separados. El sistema se instala en el servidor de la empresa y los trabajadores acceden desde el navegador de las terminales de las dos sucursales, sin instalación alguna en los equipos cliente."
));

children.push(body(
  "Los clientes potenciales del producto son la propia DHRICO I & E —su matriz de São Paulo y su filial de Río de Janeiro— y, por la generalidad de su modelo de datos, pequeñas y medianas empresas de comercio minorista con operación multisucursal que necesiten control de stock, facturación normalizada y auditoría. La necesidad que origina el producto es la gestión manual y dispersa de las ventas y del inventario descrita en el Capítulo 1, con sus errores de stock, facturas heterogéneas, descuentos sin límite verificable y ausencia de trazabilidad."
));

children.push(body(
  "Los factores distintivos del producto son su tamaño y su complejidad funcional: diez módulos de negocio (panel de indicadores, punto de venta, histórico de ventas, productos, categorías, movimentación de stock, clientes, usuarios, configuración y auditoría) sobre un modelo de datos de diez entidades; control de acceso basado en roles (RBAC) con cinco roles jerárquicos y una matriz de veintidós permisos; auditoría de doce tipos de acciones con dirección IP y agente de usuario; notificaciones en tiempo real mediante WebSocket; facturación en formato A4 imprimible y descargable en PDF; y datos de demostración precargados con dos sucursales, cuatro categorías, diez productos, cinco clientes y seis cuentas de usuario. La complejidad técnica se concentra en la transacción de venta, que crea de forma atómica la venta, sus ítems, los movimientos de stock y el correlativo de facturación."
));

children.push(body(
  "Los principales beneficios para el cliente son la eliminación del registro manual duplicado, la garantía de unicidad del SKU y del código de barras del catálogo, la emisión de facturas uniformes con correlativo único, el límite de descuento por vendedor, la restauración automática del stock al anular una venta, la visibilidad inmediata de los indicadores por rol y la trazabilidad completa de las operaciones. El producto está preparado para su extensión futura: el modelo de datos admite nuevas categorías y sucursales sin cambios de esquema, y la arquitectura de rutas de API permite incorporar nuevos módulos (por ejemplo, compras a proveedores o informes fiscales) sin modificar los existentes."
));

// ---------------------------------------------------------------- 2.2
children.push(h2("2.2 Definición del producto"));

children.push(h3("2.2.1 Definición de los usuarios del sistema"));

children.push(body(
  "Los usuarios del sistema son los cinco roles de trabajadores del negocio identificados en el Capítulo 1, a los que se añade una jerarquía explícita de niveles para resolver los permisos. La jerarquía establece que el superadministrador (nivel 1) es el más potente, seguido del administrador (nivel 2); el contador, el vendedor y el almacenista (nivel 4) son roles especializados no comparables entre sí, por lo que sus permisos se definen de forma independiente en la matriz de permisos del sistema. En la Tabla 6 se definen los usuarios y su justificación."
));

children.push(...table("Usuarios del sistema y su justificación", ["Usuario", "Descripción y justificación"], [
  ["SUPER_ADMIN", "Superadministrador. Accede a todos los módulos; único rol que puede eliminar definitivamente productos y categorías, borrar el log de auditoría y asignar el rol de superadministrador. Justifica su existencia la necesidad de un control de última instancia sobre el sistema."],
  ["ADMIN", "Administrador. Gestiona productos, categorías, clientes, usuarios, configuración y auditoría; registra y anula ventas; filtra la información por sucursal. Es el rol de gestión diaria de la empresa."],
  ["CONTADOR", "Contador. Consulta el panel financiero (ingresos, margen, comparaciones de período) y el histórico de ventas; no opera el punto de venta ni el inventario, y no ve el detalle de stock bajo, acorde con su función analítica."],
  ["VENDEDOR", "Vendedor. Opera el punto de venta, consulta productos (sin ver el precio de costo ni el margen), gestiona sus clientes y consulta su propio histórico de ventas. Su límite personal de descuento restringe las operaciones de venta."],
  ["ALMACENISTA", "Almacenista. Gestiona productos y categorías, registra movimientos de stock (entrada, salida, ajuste y compra) y consulta el panel de almacén con alertas de stock bajo. No accede al punto de venta ni a los clientes."],
], [20, 80]));

// ---------------------------------------------------------------- 2.2.2
children.push(h3("2.2.2 Requisitos funcionales"));

children.push(body(
  "A partir del modelo de negocio se especificaron los requisitos funcionales del sistema, agrupados por módulos. Cada requisito se numeró de forma secuencial para su trazabilidad con los casos de uso y las pruebas del Capítulo 3."
));

children.push(...table("Requisitos funcionales del módulo de autenticación y seguridad", ["RF", "Requisito"], [
  ["RF1", "Autenticar usuarios con correo y contraseña, con contraseñas almacenadas cifradas mediante el algoritmo bcrypt."],
  ["RF2", "Bloquear temporalmente la cuenta tras el número configurable de intentos fallidos (cinco por defecto, quince minutos de bloqueo)."],
  ["RF3", "Cerrar la sesión del usuario y registrar el evento de inicio y cierre en el log de auditoría."],
  ["RF4", "Recibir notificaciones en tiempo real (nueva venta, venta anulada, stock bajo y del sistema) mediante WebSocket, filtradas por sucursal."],
], [8, 92]));

children.push(...table("Requisitos funcionales del módulo de panel de indicadores", ["RF", "Requisito"], [
  ["RF5", "Mostrar los indicadores del día, del mes y del año (total e importe, número de ventas, ticket promedio, margen porcentual y cantidad de productos con stock bajo)."],
  ["RF6", "Mostrar la tendencia de ventas de los últimos treinta días, los productos más vendidos, las ventas por categoría, por vendedor y por forma de pago."],
  ["RF7", "Adaptar el contenido del panel al rol: financiero para el contador, comercial para el vendedor y de almacén para el almacenista."],
  ["RF8", "Permitir a los administradores filtrar los indicadores por sucursal."],
], [8, 92]));

children.push(...table("Requisitos funcionales del módulo de punto de venta", ["RF", "Requisito"], [
  ["RF9", "Registrar ventas con carrito de ítems, admitiendo la búsqueda de productos por nombre, SKU o código de barras."],
  ["RF10", "Seleccionar el cliente de la venta o operar como consumidor final."],
  ["RF11", "Aplicar descuento global y por ítem dentro del límite personal del vendedor, rechazando el exceso con mensaje explícito."],
  ["RF12", "Registrar la forma de pago: efectivo, tarjeta, transferencia o mixto."],
  ["RF13", "Generar el número de factura correlativo con el prefijo configurable de la empresa (DH-000001)."],
  ["RF14", "Verificar la existencia antes de completar la venta y bloquear los productos agotados (salvo stock negativo permitido)."],
  ["RF15", "Emitir la factura en formato A4 lista para imprimir y descargar la versión en PDF."],
], [8, 92]));

children.push(...table("Requisitos funcionales del módulo de productos", ["RF", "Requisito"], [
  ["RF16", "Gestionar el alta, la consulta, la modificación y la baja de productos con SKU, código de barras, nombre, descripción, precios (costo, varejo y atacado), existencias mínima, máxima y actual, categoría, sucursal e imagen."],
  ["RF17", "Validar la unicidad del SKU y del código de barras, rechazando el registro o la modificación que duplique un código existente."],
  ["RF18", "Registrar el movimiento de entrada inicial cuando un producto se crea con existencia distinta de cero."],
  ["RF19", "Desactivar productos (eliminación lógica) preservando el histórico; la eliminación definitiva solo para el superadministrador y solo sin ventas ni movimientos asociados."],
  ["RF20", "Ocultar el precio de costo, el precio de atacado y el margen a los usuarios con rol de vendedor."],
], [8, 92]));

children.push(...table("Requisitos funcionales del módulo de categorías", ["RF", "Requisito"], [
  ["RF21", "Gestionar el alta, la consulta y la modificación de categorías con nombre, slug, descripción y categoría padre (jerarquía de subcategorías)."],
  ["RF22", "Activar y desactivar categorías (alternar el estado) preservando el histórico del catálogo."],
  ["RF23", "Desactivar una categoría como eliminación lógica; la eliminación definitiva solo procede sin productos ni subcategorías asociadas y la ejecuta el superadministrador."],
  ["RF24", "Contar y mostrar los productos y subcategorías asociados a cada categoría."],
], [8, 92]));

children.push(...table("Requisitos funcionales de los módulos de ventas y clientes", ["RF", "Requisito"], [
  ["RF25", "Consultar el histórico de ventas con filtros por número de factura, estado, forma de pago y sucursal."],
  ["RF26", "Consultar el detalle de una venta con sus ítems, cliente, vendedor, importes y motivo de anulación cuando exista."],
  ["RF27", "Anular ventas (solo administradores) con motivo obligatorio, restaurando la existencia y registrando el movimiento y el evento de auditoría correspondientes."],
  ["RF28", "Imprimir la factura A4 y descargarla en PDF desde el detalle del histórico."],
  ["RF29", "Gestionar clientes con nombre, correo, teléfono, tipo (persona natural, MIPYME, empresa o TCP), documento, dirección y notas."],
  ["RF30", "Buscar clientes por nombre, correo, teléfono o documento."],
], [8, 92]));

children.push(...table("Requisitos funcionales de los módulos de stock, usuarios, configuración y auditoría", ["RF", "Requisito"], [
  ["RF31", "Registrar movimientos manuales de stock de tipo entrada, salida, ajuste y compra, con normalización del signo de la cantidad."],
  ["RF32", "Consultar el histórico de movimientos con filtros por producto, tipo y sucursal, mostrando el motivo y la referencia."],
  ["RF33", "Generar automáticamente los movimientos de venta y de anulación dentro de la transacción de la venta."],
  ["RF34", "Gestionar usuarios con nombre, correo, rol, sucursal, límite de descuento y contraseña; activar, desactivar y aprobar cuentas."],
  ["RF35", "Registrar en el log los cambios de rol de usuario con el papel anterior y el nuevo."],
  ["RF36", "Configurar los parámetros de la empresa (nombre, razón social, CNPJ, moneda, prefijo de factura), de seguridad (intentos máximos, minutos de bloqueo, aprobación de cuentas, horario laboral) y de inventario (stock negativo, alertas)."],
  ["RF37", "Consultar el log de auditoría con filtros por acción, usuario, entidad y rango de fechas, y exportarlo a CSV."],
  ["RF38", "Cargar datos iniciales de demostración (empresa, sucursales, usuarios, categorías, productos y clientes) en una base vacía."],
], [8, 92]));

// ---------------------------------------------------------------- 2.2.3
children.push(h3("2.2.3 Requisitos no funcionales"));

children.push(body(
  "Los requisitos no funcionales se especificaron siguiendo las categorías de la plantilla del curso. Cada requisito tiene impacto directo en la arquitectura y se verificó en la estrategia de pruebas del Capítulo 3."
));

children.push(...table("Requisitos no funcionales", ["Categoría", "RNF", "Descripción"], [
  ["Usabilidad", "RNF1", "Interfaz en portugués de Brasil, coherente con el idioma de operación de la empresa, con identidad visual propia (colores corporativos) y navegación por menú lateral de diez módulos; las operaciones frecuentes se completan en un máximo de tres interacciones."],
  ["Usabilidad", "RNF2", "Tiempo de entrenamiento inferior a una jornada para usuarios con experiencia básica en ofimática: cada módulo replica el flujo manual del proceso que automatiza."],
  ["Usabilidad", "RNF3", "Retroalimentación inmediata de las operaciones mediante mensajes emergentes de éxito y de error, y estados de carga visibles en las consultas."],
  ["Fiabilidad", "RNF4", "Las ventas y sus anulaciones se ejecutan como transacciones atómicas: o se registran todos los elementos (venta, ítems, movimientos y correlativo) o no se registra ninguno."],
  ["Fiabilidad", "RNF5", "Toda operación relevante persiste en el log de auditoría, de modo que ningún cambio quede sin responsable identificado."],
  ["Fiabilidad", "RNF6", "Validación de los datos de entrada en el servidor con esquemas declarativos, con rechazo explícito de datos malformados antes de tocar la base de datos."],
  ["Eficiencia", "RNF7", "La caché de datos en el cliente mantiene las consultas frecuentes (productos, ventas, panel) disponibles sin repetir peticiones durante la sesión (tiempo de frescura de treinta segundos)."],
  ["Eficiencia", "RNF8", "Índices de base de datos en las columnas de consulta frecuente (rol, sucursal, categoría, vendedor, estado y fecha de la venta) para mantener tiempos de respuesta del orden de los milisegundos con el volumen de demostración."],
  ["Eficiencia", "RNF9", "Las notificaciones se distribuyen por WebSocket sin sondeo periódico, reduciendo el tráfico de red del panel."],
  ["Soporte", "RNF10", "Código en TypeScript con verificación estática de tipos y configuración de ESLint, para reducir defectos y facilitar el mantenimiento."],
  ["Soporte", "RNF11", "Estructura modular por rutas de API y componentes de módulo independientes, que permite modificar un módulo sin afectar a los demás."],
  ["Restricciones de diseño", "RNF12", "El frontend y el backend se implementan en una única aplicación Next.js con TypeScript; no se emplean servidores de aplicación externos."],
  ["Restricciones de diseño", "RNF13", "El acceso a la base de datos se realiza exclusivamente mediante el ORM Prisma con el esquema declarativo del Apéndice; no hay SQL directo en los módulos."],
  ["Restricciones de diseño", "RNF14", "La base de datos es SQLite en archivo, administrada por Prisma; la moneda de operación es el real brasileño (R$)."],
  ["Restricciones de diseño", "RNF15", "La interfaz se construye con Tailwind CSS y el repertorio de componentes shadcn/ui sobre React 19; los gráficos del panel con Recharts y la factura en PDF con React-PDF."],
  ["Interfaces de usuario", "RNF16", "Aplicación utilizable desde el navegador en escritorio; el diseño de la interfaz es fluido y se adapta al ancho de la terminal."],
  ["Interfaces de software", "RNF17", "La API interna es REST bajo el prefijo /api con carga JSON y códigos de estado HTTP estándar (200, 201, 400, 401, 403)."],
  ["Interfaces de comunicación", "RNF18", "Notificaciones en tiempo real por WebSocket (socket.io) en un servidor de notificaciones propio, con emisión interna de eventos por HTTP."],
  ["Licencias", "RNF19", "Todos los componentes del software son de código abierto con licencias permisivas (MIT, Apache 2.0); no existen componentes propietarios ni costos de licenciamiento."],
  ["Estándares aplicables", "RNF20", "El modelado sigue UML 2.5; el proceso de desarrollo, las fases y la documentación siguen el Proceso Unificado; la estimación del esfuerzo, el método de puntos por casos de uso."],
], [16, 10, 74]));

// ---------------------------------------------------------------- 2.2.4
children.push(h3("2.2.4 Diagrama de Casos de Uso del sistema"));

children.push(body(
  "El diagrama de casos de uso del sistema de la Figura 5 muestra los cinco actores (roles) y los diecisiete casos de uso agrupados por módulos, con las relaciones de inclusión (include) y extensión (extend) identificadas. Los casos de uso de seguridad (Autenticarse) y de auditoría condicionan a los demás; la relación de generalización entre el superadministrador y el administrador hereda las asociaciones de este."
));

children.push(body(
  "Entre las relaciones más relevantes se destacan: Registrar venta incluye Verificar stock disponible, Actualizar inventario, Generar factura A4 y el registro en auditoría; Anular venta incluye la restauración del inventario (Actualizar inventario); e Imprimir factura desde el detalle extiende a Consultar histórico de ventas, pues es una funcionalidad opcional que se dispara desde el detalle de una venta consultada."
));

children.push(...figure(`${DIR}/d05_cu_sistema.png`, "Diagrama de Casos de Uso del sistema DHRICO SalesPro.", { maxW: 540, maxH: 720 }));

// ---------------------------------------------------------------- 2.2.5
children.push(h3("2.2.5 Descripción de los casos de uso del sistema"));

children.push(body(
  "Se describen a continuación los cuatro casos de uso críticos o arquitectónicamente significativos del sistema, seleccionados por su impacto en la arquitectura: Autenticar usuario (seguridad), Registrar venta (transacción distribuida de datos), Gestionar productos (ciclo completo de CRUD con validación de unicidad) y Anular venta (integridad transaccional con restauración de estado)."
));

// CU1: Autenticar
children.push(...table("Caso de uso Autenticar usuario", ["Campo", "Contenido"], [
  ["Caso de uso", "Autenticar usuario"],
  ["Actores", "Todos los usuarios (inician)"],
  ["Resumen", "Permite a un usuario acceder al sistema con su correo y contraseña; verifica el estado de la cuenta, cifra y compara la contraseña, registra el evento y concede la sesión."],
  ["Precondiciones", "El usuario posee una cuenta creada y activa, y aprobada por la administración."],
  ["Referencias", "RF1, RF2, RF3; reglas del negocio RN9"],
  ["Prioridad", "Crítico (primera iteración de construcción)"],
  ["Sección «Crear» — crear sesión", "Acción del actor: 1. El usuario introduce el correo y la contraseña y solicita entrar. Respuesta del sistema: 1.1. Verifica que las credenciales estén presentes. 1.2. Busca el usuario por correo. 1.3. Comprueba aprobación, activación y bloqueo temporal. 1.4. Compara la contraseña con el hash almacenado. 1.5. Restablece el contador de intentos fallidos, actualiza fecha, IP y agente del último acceso y registra LOGIN en auditoría. 1.6. Emite el token de sesión y muestra el panel del rol."],
  ["Sección «Recuperar» — recuperar contraseña", "Acción del actor: 2. El usuario con sesión iniciada consulta su perfil. Respuesta: 2.1. El sistema devuelve nombre, correo, rol y sucursal de la sesión."],
  ["Sección «Actualizar» — actualizar intentos", "Acción: 3. El usuario introduce una contraseña incorrecta. Respuesta: 3.1. El sistema incrementa el contador de intentos fallidos y registra FAILED_LOGIN con la descripción «Senha incorreta (n/5)». 3.2. Al alcanzar el máximo de intentos, fija la fecha de bloqueo y registra LOCK_ACCOUNT."],
  ["Sección «Eliminar» — cerrar sesión", "Acción: 4. El usuario solicita salir. Respuesta: 4.1. El sistema invalida la sesión, registra LOGOUT y regresa a la pantalla de entrada."],
  ["Flujos alternos", "E1. Credenciales vacías: se rechaza sin consulta a la base. E2. Cuenta inexistente, no aprobada o desactivada: se registra el intento fallido y se niega el acceso. E3. Cuenta bloqueada: se registra el intento sobre cuenta bloqueada hasta la fecha límite. E4. Contraseña incorrecta: flujo de la sección Actualizar."],
  ["Poscondiciones", "El usuario autenticado dispone de una sesión con su rol; el evento de acceso quedó registrado."],
], [24, 76]));

// CU2: Registrar venta
children.push(...table("Caso de uso Registrar venta (POS)", ["Campo", "Contenido"], [
  ["Caso de uso", "Registrar venta (POS)"],
  ["Actores", "Vendedor, Administrador, Superadministrador (inician)"],
  ["Resumen", "Registra una venta completa: busca productos, arma el carrito, valida stock y límite de descuento, cobra el pago, genera la factura e imprime o descarga el comprobante."],
  ["Precondiciones", "Sesión iniciada con acceso al punto de venta; catálogo con al menos un producto activo."],
  ["Referencias", "RF9 a RF15; RN1, RN4, RN5, RN6; incluye Verificar stock, Actualizar inventario, Generar factura A4"],
  ["Prioridad", "Crítico (tercera iteración de construcción)"],
  ["Sección «Crear» — crear venta", "Acción del actor: 1. El vendedor busca el producto por nombre, SKU o código de barras y lo agrega al carrito; 2. selecciona el cliente o deja consumidor final; 3. aplica el descuento; 4. elige la forma de pago y finaliza la venta. Respuesta del sistema: 4.1. Valida el esquema de la solicitud. 4.2. Verifica la existencia de cada producto y el límite de descuento del vendedor. 4.3. Calcula subtotales, descuento, impuesto y total. 4.4. Genera el número de factura con el prefijo y correlativo de la empresa. 4.5. En una transacción atómica crea la venta, sus ítems con los instantáneos de nombre, SKU y precios, los movimientos de stock de tipo VENTA y el incremento del correlativo. 4.6. Registra el CREATE en auditoría, emite la notificación de nueva venta y abre la factura A4."],
  ["Sección «Recuperar» — consultar venta", "Acción: 5. El usuario consulta la venta en el histórico. Respuesta: 5.1. El sistema lista las ventas con filtros y muestra el detalle con ítems e importes."],
  ["Sección «Actualizar» — actualizar carrito", "Acción: 6. El vendedor modifica cantidades o quita ítems antes de finalizar. Respuesta: 6.1. El sistema recalcula los totales y valida la existencia en cada cambio."],
  ["Sección «Eliminar» — anular venta", "Acción: 7. Un administrador anula la venta con motivo (caso de uso Anular venta). Respuesta: 7.1. La venta pasa a estado ANULADA, se restauran existencias y se generan los movimientos de anulación."],
  ["Flujos alternos", "E1. Producto agotado: el botón de agregar permanece deshabilitado y no se completa la venta con ese ítem. E2. Descuento superior al límite: se rechaza con mensaje del límite aplicable. E3. Stock negativo no permitido: se rechaza la venta. E4. Fallo transaccional: no se persiste ningún elemento de la venta."],
  ["Poscondiciones", "La venta queda registrada con factura correlativa única, el inventario descontado, el movimiento y el evento de auditoría persistidos y la notificación emitida."],
], [24, 76]));

// CU3: Gestionar productos
children.push(...table("Caso de uso Gestionar productos", ["Campo", "Contenido"], [
  ["Caso de uso", "Gestionar productos"],
  ["Actores", "Almacenista, Administrador, Superadministrador (inician); Vendedor (consulta)"],
  ["Resumen", "Mantiene el catálogo de productos: crear, consultar, modificar, activar o desactivar y, con plenos poderes, eliminar definitivamente."],
  ["Precondiciones", "Sesión iniciada con permiso de edición de productos; categorías disponibles para la clasificación."],
  ["Referencias", "RF16 a RF20; RN2, RN3, RN11"],
  ["Prioridad", "Crítico (segunda iteración de construcción)"],
  ["Sección «Crear» — crear producto", "Acción del actor: 1. El usuario abre el formulario y completa SKU, código de barras, nombre, precios, existencias, categoría y sucursal. Respuesta: 1.1. El sistema valida el esquema. 1.2. Verifica que el SKU no exista. 1.3. Verifica que el código de barras no pertenezca a otro producto. 1.4. Crea el producto y, si la existencia inicial no es cero, registra el movimiento de entrada. 1.5. Registra el CREATE en auditoría y devuelve el producto creado."],
  ["Sección «Recuperar» — listar y consultar", "Acción: 2. El usuario busca por nombre, SKU o código y filtra por categoría. Respuesta: 2.1. El sistema lista los productos activos con su categoría, precios y existencias; al vendedor se le ocultan el costo, el atacado y el margen."],
  ["Sección «Actualizar» — actualizar producto", "Acción: 3. El usuario modifica precios, existencias u otros campos. Respuesta: 3.1. El sistema valida el esquema y la unicidad del código de barras respecto de los demás productos, actualiza y registra el UPDATE en auditoría."],
  ["Sección «Eliminar» — desactivar y eliminar", "Acción: 4. El usuario con permiso desactiva un producto; el superadministrador solicita la eliminación definitiva. Respuesta: 4.1. La desactivación marca el producto como inactivo y se registra como eliminación lógica. 4.2. La eliminación definitiva se niega si el producto tiene ventas o movimientos; en caso contrario borra el registro y lo registra en auditoría."],
  ["Flujos alternos", "E1. SKU duplicado: se rechaza con mensaje. E2. Código de barras duplicado: se rechaza con el mensaje «Código de barras já cadastrado em outro produto». E3. Eliminación definitiva con asociaciones: se rechaza y se sugiere la desactivación."],
  ["Poscondiciones", "El catálogo queda actualizado y cada operación con su responsable registrado."],
], [24, 76]));

// CU4: Anular venta
children.push(...table("Caso de uso Anular venta", ["Campo", "Contenido"], [
  ["Caso de uso", "Anular venta"],
  ["Actores", "Administrador, Superadministrador (inician)"],
  ["Resumen", "Anula una venta completada con motivo obligatorio, restaurando las existencias y dejando constancia en el inventario y en la auditoría."],
  ["Precondiciones", "Sesión iniciada con permiso de anulación; la venta está en estado COMPLETADA."],
  ["Referencias", "RF27; RN7, RN8; incluye Actualizar inventario"],
  ["Prioridad", "Secundario (cuarta iteración de construcción)"],
  ["Sección «Crear» — crear anulación", "Acción del actor: 1. El administrador consulta el detalle de la venta y solicita anularla; 2. introduce el motivo. Respuesta del sistema: 2.1. Verifica el permiso de anulación y que la venta no esté ya anulada. 2.2. En una transacción atómica marca la venta ANULADA con motivo, responsable y fecha; restaura la existencia de cada producto; crea los movimientos de stock de tipo ANULACION con la referencia de la factura. 2.3. Registra CANCEL_SALE en auditoría y emite la notificación de venta anulada."],
  ["Sección «Recuperar» — consultar anulación", "Acción: 3. Cualquier usuario autorizado consulta la venta anulada. Respuesta: 3.1. El sistema muestra el estado ANULADA, el motivo y quién anuló, junto al detalle original."],
  ["Sección «Actualizar» y «Eliminar»", "No aplican: la anulación es un proceso único que no se modifica ni se elimina; la venta anulada se conserva íntegra con su motivo."],
  ["Flujos alternos", "E1. Venta ya anulada: se rechaza la operación. E2. Usuario sin permiso: se deniega con código 403. E3. Fallo transaccional: no se modifica ni la venta ni el stock."],
  ["Poscondiciones", "La venta consta como anulada con motivo y responsable; el inventario restaurado; los movimientos y el evento de auditoría persistidos."],
], [24, 76]));

// ---------------------------------------------------------------- 2.2.6
children.push(h3("2.2.6 Diagrama de paquetes del sistema"));

children.push(body(
  "El modelo de análisis se estructuró en seis paquetes cohesivos y débilmente acoplados, representados en la Figura 6. El paquete Presentación contiene el armazón de navegación (shell), los diez módulos de interfaz y el repertorio de componentes visuales; el paquete API agrupa los trece manejadores de rutas REST; el paquete Infraestructura concentra la autenticación, el cliente de base de datos, la matriz de permisos con la auditoría y las utilidades; los paquetes Facturación y Tiempo real encapsulan la emisión de comprobantes y las notificaciones; y el paquete Datos aísla el esquema y el archivo de la base de datos. Las dependencias fluyen de la presentación hacia la API y de esta hacia la infraestructura y los datos, minimizando el acoplamiento entre módulos de negocio."
));

children.push(...figure(`${DIR}/d06_paquetes.png`, "Diagrama de paquetes del sistema.", { maxW: 580, maxH: 420 }));

module.exports = children;
