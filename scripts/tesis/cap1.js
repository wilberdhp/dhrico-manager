// Capítulo 1: Modelo de negocio
const { body, item, h1, h2, h3, h4, figure, table, spanRow } = require("./helpers");

const DIR = "/home/z/my-project/scripts/diagramas";
const children = [];

children.push(h1("Capítulo 1. Modelo de negocio"));

children.push(body(
  "El modelo de negocio describe los procesos que se observan en la empresa DHRICO I & E, cuáles de ellos soporta el sistema propuesto y qué trabajadores, responsabilidades y operaciones los llevan a cabo. Para su elaboración se empleó el enfoque de modelado del negocio del Proceso Unificado (Jacobson, Booch y Rumbaugh, 2000), que distingue entre los actores externos que se benefician del negocio, los trabajadores internos que ejecutan los procesos y las reglas que condicionan el funcionamiento de la organización."
));

// ---------------------------------------------------------------- 1.1
children.push(h2("1.1 Descripción detallada del negocio"));

children.push(body(
  "DHRICO I & E es una empresa de importación y exportación que comercializa al detalle y al por mayor productos de cuatro grandes familias: electrónica (teléfonos inteligentes, bocinas Bluetooth), accesorios (audífonos, cargadores, baterías externas), artículos para el hogar y la cocina (cafeteras, licuadoras, juegos de cuchillos) y herramientas (taladros, martillos). El catálogo se organiza en categorías y subcategorías; cada producto se identifica por un SKU interno y, cuando lo posee, por un código de barras (EAN) que se utiliza en el punto de venta."
));

children.push(body(
  "La empresa opera dos sucursales. La matriz, ubicada en la Av. Paulista, 1000, São Paulo, y la filial de la Av. Atlântica, 500, Río de Janeiro. Ambas funcionan de lunes a sábado en horario de 08:00 a 18:00. El personal se organiza por roles: vendedores, que atienden al público y registran las ventas; almacenistas, que reciben mercancía, controlan las existencias y registran las entradas y ajustes de stock; un contador, que analiza los resultados financieros y concilia el inventario; administradores, que gestionan el catálogo, el personal y la configuración; y un superadministrador con plenos poderes sobre el sistema."
));

children.push(body(
  "El proceso central del negocio es la venta al cliente. En su forma manual, el vendedor consulta la existencia del producto en un registro de stock, calcula el total aplicando el descuento autorizado, cobra el pago en efectivo, con tarjeta, por transferencia o en forma mixta, emite una factura en papel, anota la operación en el libro de ventas e informa al almacenista para que descuente las existencias en el kardex. Este proceso, repetido decenas de veces al día en dos sucursales, es la principal fuente de errores y demoras de la operación actual."
));

children.push(body(
  "El segundo proceso en importancia es el abastecimiento y control del inventario. El almacenista recibe la mercancía importada, la cuenta y la compara con la nota de compra, registra la entrada en el kardex y vigila que ningún producto caiga por debajo de su existencia mínima, en cuyo caso informa a la administración la necesidad de reposición. El contador, por su parte, valora y concilia periódicamente el inventario con las ventas registradas. Completran el negocio la gestión del catálogo de productos y categorías, la gestión de los clientes y la gestión del personal y la configuración de la empresa."
));

// ---------------------------------------------------------------- 1.2
children.push(h2("1.2 Reglas del negocio"));

children.push(body(
  "Las reglas del negocio describen políticas que deben cumplirse o condiciones que deben satisfacerse y regulan algún aspecto de la operación de DHRICO I & E. A continuación se relacionan las reglas identificadas, clasificadas según la tipología de reglas de estructura, de cálculo y de acción. Todas ellas se implementaron en la propuesta de solución que se presenta en el Capítulo 2."
));

const reglas = [
  ["RN1", "Toda venta se identifica con un número de factura único, formado por un prefijo configurable de la empresa (DH) seguido de un correlativo de seis dígitos; el correlativo se incrementa de forma atómica dentro de la misma transacción que registra la venta (DH-000001, DH-000002, …)."],
  ["RN2", "El SKU de un producto es único en todo el catálogo, y el código de barras, cuando se informa, también debe ser único: dos productos no pueden compartir el mismo código de barras."],
  ["RN3", "Cada producto tiene una existencia mínima y una máxima; el sistema alerta stock bajo cuando la existencia actual es menor o igual que la mínima."],
  ["RN4", "El total de la venta se calcula como la suma de los subtotales de los ítems menos el descuento más el impuesto; cada ítem guarda como instantáneo (snapshot) el nombre del producto, el SKU, el precio unitario y el precio de costo, de modo que la venta conserva su valor histórico aunque el producto cambie después."],
  ["RN5", "No se permite completar una venta si algún producto no tiene existencia suficiente, salvo que el producto o la configuración global de la empresa permitan explícitamente stock negativo."],
  ["RN6", "Un vendedor no puede aplicar a la venta un porcentaje de descuento superior al límite personal que la administración le asignó; el exceso requiere la intervención de un administrador."],
  ["RN7", "Solo los administradores pueden anular una venta; la anulación exige un motivo, restaura la existencia de los productos y queda registrada en el log de auditoría."],
  ["RN8", "Toda operación relevante (crear, actualizar, eliminar, autenticar, anular, cambios de rol y de configuración) se registra en el log de auditoría con el usuario, la acción, la entidad afectada, la dirección IP y el agente de usuario."],
  ["RN9", "Tras cinco intentos fallidos de inicio de sesión la cuenta se bloquea durante quince minutos; ambos valores son configurables por la administración."],
  ["RN10", "Una categoría con productos o subcategorías asociadas no se elimina definitivamente: se desactiva (eliminación lógica) para preservar el histórico; la eliminación definitiva solo procede sin asociaciones y la ejecuta únicamente el superadministrador."],
  ["RN11", "Un producto con ventas o movimientos de stock asociados no se elimina definitivamente: se desactiva; los vendedores no visualizan el precio de costo ni el margen de los productos."],
  ["RN12", "Los pagos se aceptan en efectivo, con tarjeta, por transferencia o en forma mixta; la moneda de operación es el real brasileño (R$)."],
];
children.push(...table("Reglas del negocio identificadas", ["Código", "Descripción"], reglas, [12, 88]));

// ---------------------------------------------------------------- 1.3
children.push(h2("1.3 Actores del negocio"));

children.push(body(
  "Los actores del negocio son las personas o entidades externas que interactúan con los procesos del negocio y se benefician de ellos, sin pertenecer a la organización. En el negocio de DHRICO I & E se identificaron dos actores, que se describen en la Tabla 2."
));

children.push(...table("Actores del negocio", ["Actor", "Descripción"], [
  ["Cliente", "Persona natural (con documento CPF), MIPYME, empresa (con CNPJ) o trabajador por cuenta propia (TCP) que compra productos en las sucursales de la empresa. Inicia el proceso de venta y recibe los productos y la factura."],
  ["Proveedor / importador", "Entidad externa que suministra la mercancía importada que el almacenista recibe, cuenta y registra en el inventario. Condiciona el proceso de abastecimiento."],
], [22, 78]));

// ---------------------------------------------------------------- 1.4
children.push(h2("1.4 Trabajadores del negocio"));

children.push(body(
  "Los trabajadores del negocio son los roles internos de la empresa que ejecutan los procesos. La jerarquía de trabajadores de DHRICO I & E refleja la estructura real del personal y se corresponde con los roles que el sistema soporta. Se describen en la Tabla 3."
));

children.push(...table("Trabajadores del negocio", ["Trabajador", "Descripción"], [
  ["Vendedor", "Atiende al cliente en el punto de venta, verifica la existencia de los productos, calcula el total y aplica descuentos dentro del límite autorizado, cobra el pago, emite la factura y registra la venta. Puede gestionar los clientes que atiende."],
  ["Almacenista", "Recibe y cuenta la mercancía, registra las entradas, salidas y ajustes de existencias, vigila los niveles mínimos de stock y gestiona el catálogo de productos y categorías."],
  ["Contador", "Analiza los resultados financieros de las ventas, consulta el histórico, concilia el inventario valorado y no interviene en la operación de venta."],
  ["Administrador", "Gestiona el catálogo, el personal, las sucursales y la configuración de la empresa; supervisa las operaciones mediante el log de auditoría y anula ventas cuando procede."],
  ["Super Administrador", "Trabajador con el máximo nivel de jerarquía: además de las funciones del administrador, es el único que puede eliminar definitivamente registros y asignar el rol de superadministrador."],
], [24, 76]));

// ---------------------------------------------------------------- 1.5
children.push(h2("1.5 Diagrama de Casos de Uso del Negocio"));

children.push(body(
  "El diagrama de casos de uso del negocio muestra los procesos que se realizan en la empresa como casos de uso del negocio (CUN), los actores y trabajadores involucrados y las relaciones entre ellos. En la Figura 1 se representan los ocho CUN identificados; el actor externo Cliente participa en los procesos de compra y venta, mientras que los trabajadores internos ejecutan los restantes procesos. La relación de generalización entre el superadministrador y el administrador expresa que el primero hereda todas las capacidades del segundo."
));

children.push(...figure(`${DIR}/d01_cun.png`, "Diagrama de Casos de Uso del Negocio de DHRICO I & E.", { maxW: 560, maxH: 560 }));

// ---------------------------------------------------------------- 1.6
children.push(h2("1.6 Casos de Uso del Negocio"));

children.push(body(
  "De los ocho CUN identificados se describen a continuación, con su descripción literal, su diagrama de actividades y su diagrama de objetos, los dos más significativos para la propuesta de solución: vender producto al cliente y abastecer y controlar el inventario. Los restantes casos de uso (gestionar catálogo de productos, gestionar clientes, analizar resultados financieros, gestionar personal y configuración y auditar operaciones) siguen patrones análogos y su informatización se aborda en el Capítulo 2."
));

// ---------------- CUN 1
children.push(h3("1.6.1 CUN Vender producto al cliente"));
children.push(h4("1.6.1.1 Descripción literal del CUN Vender producto al cliente"));

children.push(...table("Descripción literal del CUN Vender producto al cliente", ["Campo", "Contenido"], [
  ["Caso de uso del negocio", "Vender producto al cliente"],
  ["Actores", "Cliente (inicia), Vendedor"],
  ["Resumen", "El caso de uso se inicia cuando el cliente selecciona los productos que desea comprar y solicita el pago. El vendedor verifica la disponibilidad, calcula el total, cobra el pago, emite la factura y entrega los productos. Culmina cuando la venta queda registrada en el libro de ventas y las existencias descontadas del kardex."],
  ["Casos de uso asociados", "Abastecer y controlar el inventario (el descuento de existencias alimenta el control de stock)"],
  ["Curso normal de los eventos", ""],
  ["Acción del actor / respuesta del negocio", "1. El cliente selecciona los productos y solicita el pago. 2. El vendedor consulta la existencia en el registro de stock. 3. El vendedor calcula el total y aplica el descuento permitido. 4. El vendedor cobra el pago en la forma elegida. 5. El vendedor emite la factura manual. 6. El vendedor entrega los productos al cliente. 7. El vendedor anota la venta en el libro e informa al almacenista, quien descuenta el kardex."],
  ["Flujos alternativos", "A1. El producto no está disponible o sin existencia: el vendedor ofrece un producto alternativo y el caso de uso termina. A2. El stock del producto queda por debajo del mínimo: el almacenista avisa a la administración para la reposición."],
  ["Mejoras propuestas", "La verificación de existencia, el cálculo del total con límite de descuento, la emisión de la factura A4 con correlativo único, el descuento automático del inventario y la notificación de stock bajo pasan a ser ejecutados por el sistema de forma inmediata y auditada, eliminando el registro manual duplicado."],
], [26, 74]));

children.push(h4("1.6.1.2 Diagrama de actividades del CUN Vender producto al cliente"));
children.push(body(
  "El diagrama de actividades de la Figura 2 representa el flujo manual del proceso, con las acciones coloreadas según el trabajador que las ejecuta (azul: vendedor; verde: almacenista; rojo: cliente). Se aprecian los dos puntos de decisión del proceso: la verificación de disponibilidad del producto y la comprobación del nivel mínimo de stock tras el descuento."
));
children.push(...figure(`${DIR}/d02_act_vender.png`, "Diagrama de actividades del CUN Vender producto al cliente (proceso manual).", { maxW: 330, maxH: 700 }));

children.push(h4("1.6.1.3 Diagrama de objetos del CUN Vender producto al cliente"));
children.push(body(
  "El diagrama de objetos de la Figura 3 muestra una realización concreta del caso de uso: el vendedor Carlos registra la nota de venta DH-000001 por el smartphone DHRICO X1 (SKU DH-001) vendido a la clienta María, con pago en efectivo, y actualiza el registro de existencias del producto. Los objetos corresponden a conceptos del negocio que en el sistema propuesto se convierten en entidades persistentes (Venta, Item de venta, Producto, Cliente y Movimiento de stock)."
));
children.push(...figure(`${DIR}/d04_obj_vender.png`, "Diagrama de objetos del CUN Vender producto al cliente.", { maxW: 560, maxH: 400 }));

// ---------------- CUN 2
children.push(h3("1.6.2 CUN Abastecer y controlar el inventario"));
children.push(h4("1.6.2.1 Descripción literal del CUN Abastecer y controlar el inventario"));

children.push(...table("Descripción literal del CUN Abastecer y controlar el inventario", ["Campo", "Contenido"], [
  ["Caso de uso del negocio", "Abastecer y controlar el inventario"],
  ["Actores", "Proveedor (inicia con la entrega), Almacenista, Contador"],
  ["Resumen", "El caso de uso se inicia cuando el almacenista recibe la mercancía importada. Cuenta la mercancía, la compara con la nota de compra, registra la entrada en el kardex y vigila las existencias mínimas. Culmina cuando el contador concilia el inventario con las ventas del libro."],
  ["Casos de uso asociados", "Vender producto al cliente (las ventas generan salidas de existencias)"],
  ["Curso normal de los eventos", ""],
  ["Acción del actor / respuesta del negocio", "1. El almacenista recibe la mercancía del proveedor. 2. Cuenta la mercancía y la compara con la nota de compra. 3. Registra la entrada en el kardex. 4. Revisa las existencias de cada producto. 5. El contador valora y concilia el inventario con las ventas."],
  ["Flujos alternativos", "A1. La cantidad no coincide con la nota de compra: el almacenista informa la discrepancia a la administración y el caso termina. A2. Un producto queda en o por debajo del mínimo: el almacenista comunica la necesidad de reposición antes de continuar."],
  ["Mejoras propuestas", "El registro de entradas, salidas y ajustes pasa a ejecutarse en el sistema con tipo de movimiento, motivo y referencia; las ventas y anulaciones generan los movimientos automáticamente dentro de la misma transacción, y las alertas de stock bajo se notifican en tiempo real."],
], [26, 74]));

children.push(h4("1.6.2.2 Diagrama de actividades del CUN Abastecer y controlar el inventario"));
children.push(body(
  "La Figura 4 muestra el flujo del proceso de abastecimiento y control. Las decisiones del proceso son la comparación de la cantidad recibida con la nota de compra y la verificación del nivel mínimo de existencias; el almacenista (verde) ejecuta la operación y el contador (violeta) cierra el ciclo con la conciliación."
));
children.push(...figure(`${DIR}/d03_act_inventario.png`, "Diagrama de actividades del CUN Abastecer y controlar el inventario (proceso manual).", { maxW: 300, maxH: 700 }));

children.push(h4("1.6.2.3 Diagrama de objetos del CUN Abastecer y controlar el inventario"));
children.push(body(
  "En la realización del caso de uso intervienen el almacenista Pedro, el producto recibido (por ejemplo, la cafetera eléctrica 1L, SKU DH-004), el registro de existencias (kardex) del producto, la nota de compra del proveedor que sirve de referencia y el movimiento de entrada registrado con cantidad positiva. El sistema propuesto materializa estos objetos en las entidades Producto, Movimiento de stock y Configuración, y conserva el motivo y la referencia de cada movimiento para la trazabilidad."
));

module.exports = children;
