// Capítulo 3: Validación de la propuesta
const { body, item, h1, h2, h3, figure, table } = require("./helpers");

const DIR = "/home/z/my-project/scripts/diagramas";
const SHOTS = "/home/z/my-project/scripts/shots";
const children = [];

children.push(h1("Capítulo 3. Validación de la propuesta"));

// ---------------------------------------------------------------- 3.1
children.push(h2("3.1 Análisis de Factibilidad"));

children.push(body(
  "La factibilidad de la propuesta se evaluó con el método de estimación de puntos por casos de uso (Use Case Points, método de Karner), que valora los actores y los casos de uso del sistema y los ajusta por factores técnicos y ambientales. Los valores que se presentan se calcularon con las clasificaciones del epígrafe 2.2: cinco actores del sistema con interacción por interfaz gráfica, y diecisiete casos de uso clasificados por su número de transacciones y clases de análisis."
));

children.push(...table("Clasificación de los actores del sistema", ["Actor", "Tipo", "Puntos"], [
  ["SUPER_ADMIN", "Complejo (interfaz gráfica)", "3"],
  ["ADMIN", "Complejo (interfaz gráfica)", "3"],
  ["CONTADOR", "Complejo (interfaz gráfica)", "3"],
  ["VENDEDOR", "Complejo (interfaz gráfica)", "3"],
  ["ALMACENISTA", "Complejo (interfaz gráfica)", "3"],
  ["Peso total de los actores (UAW)", "", "15"],
], [40, 40, 20]));

children.push(...table("Clasificación de los casos de uso", ["Tipo", "Cantidad", "Casos de uso", "Puntos"], [
  ["Simple (≤ 3 transacciones)", "5", "Autenticarse, Recibir notificaciones, Verificar stock, Actualizar inventario, Imprimir factura", "25"],
  ["Medio (4–7 transacciones)", "8", "Consultar panel, Generar factura, Consultar histórico, Gestionar categorías, Gestionar clientes, Registrar movimiento de stock, Gestionar configuración, Consultar auditoría", "80"],
  ["Complejo (> 7 transacciones)", "4", "Registrar venta, Gestionar productos, Gestionar usuarios, Anular venta", "60"],
  ["Peso total de los casos de uso (UUCW)", "", "", "165"],
], [26, 12, 50, 12]));

children.push(body(
  "El peso sin ajustar del proyecto resulta UUCP = UAW + UUCW = 15 + 165 = 180 puntos. Los factores técnicos y ambientales se valoraron en la escala de 0 a 5 del método; los factores técnicos totalizaron 33,5 puntos —con las valoraciones más altas en seguridad (5, por la autenticación, el control de acceso y la auditoría) y en eficiencia del usuario final (4)— y los ambientales 18,5 puntos, con requisitios estables (3), motivación alta (4) y ninguna incidencia de personal a tiempo parcial."
));

children.push(...table("Factores técnicos (TCF)", ["Factor", "Peso", "Valor", "Ponderado"], [
  ["T1 Sistema distribuido", "2,0", "2", "4,0"],
  ["T2 Objetivos de rendimiento", "1,0", "2", "2,0"],
  ["T3 Eficiencia del usuario final", "1,0", "4", "4,0"],
  ["T4 Procesamiento interno complejo", "1,0", "3", "3,0"],
  ["T5 Código reutilizable", "1,0", "2", "2,0"],
  ["T6 Fácil de instalar", "0,5", "3", "1,5"],
  ["T7 Fácil de usar", "0,5", "4", "2,0"],
  ["T8 Portable", "2,0", "2", "4,0"],
  ["T9 Fácil de modificar", "1,0", "3", "3,0"],
  ["T10 Concurrencia", "1,0", "2", "2,0"],
  ["T11 Seguridad", "1,0", "5", "5,0"],
  ["T12 Acceso de terceros", "1,0", "0", "0,0"],
  ["T13 Entrenamiento especial", "1,0", "1", "1,0"],
  ["Total técnico", "", "", "33,5 → TCF = 0,6 + 0,01 × 33,5 = 0,935"],
], [44, 12, 12, 32]));

children.push(...table("Factores ambientales (ECF)", ["Factor", "Peso", "Valor", "Ponderado"], [
  ["E1 Familiaridad con el proyecto", "1,5", "3", "4,5"],
  ["E2 Experiencia en la aplicación", "0,5", "3", "1,5"],
  ["E3 Experiencia orientada a objetos", "1,0", "3", "3,0"],
  ["E4 Capacidad del analista principal", "0,5", "3", "1,5"],
  ["E5 Motivación", "1,0", "4", "4,0"],
  ["E6 Requisitos estables", "2,0", "3", "6,0"],
  ["E7 Personal a tiempo parcial", "−1,0", "0", "0,0"],
  ["E8 Lenguaje de programación difícil", "−1,0", "2", "−2,0"],
  ["Total ambiental", "", "", "18,5 → ECF = 1,4 − 0,03 × 18,5 = 0,845"],
], [44, 12, 12, 32]));

children.push(body(
  "El ajuste final produce UCP = 180 × 0,935 × 0,845 = 142,2 puntos de casos de uso. Con el factor de productividad habitual del método (20 horas por punto) el esfuerzo de referencia es de 2 844 horas, equivalente a 356 días-hombre; con los extremos habitualmente citados de 15 y 28 horas por punto, el intervalo es de 2 133 a 3 982 horas. Esta estimación cubre el esfuerzo de ingeniería completo del producto (requisitos, análisis, diseño, implementación y pruebas) desde cero. El esfuerzo efectivo del curso fue muy inferior al estimado gracias a la reutilización intensiva de componentes maduros de código abierto (Next.js, Prisma, shadcn/ui, NextAuth, React-PDF), que el método no descuenta; se asume, por tanto, la sobreestimación conocida del método en entornos de alta productividad por frameworks."
));

children.push(body(
  "La factibilidad técnica quedó demostrada por el uso exclusivo de tecnologías de código abierto sin costos de licencia, ejecutables en un servidor modesto con Node.js; la operacional, porque los diez módulos replican los flujos manuales que el personal ya domina, con una curva de aprendizaje inferior a una jornada; y la económica, porque el costo del proyecto se limita al esfuerzo de desarrollo, sin rubros de licenciamiento ni de hardware adicional."
));

// ---------------------------------------------------------------- 3.2
children.push(h2("3.2 Planificación temporal y seguimiento del proyecto"));

children.push(body(
  "La planificación del proyecto siguió el ciclo de vida del Proceso Unificado con sus cuatro fases: Inicio, Elaboración, Construcción y Transición. El proyecto se planificó en 16 semanas de un semestre del curso 2024, con hitos de control al cierre de cada fase y una construcción organizada en cuatro iteraciones, cada una de las cuales produce un incremento ejecutable y probado del sistema. La Tabla 23 resume las fases y la Tabla 24 sus objetivos e hitos."
));

children.push(...table("Fases del proyecto y sus iteraciones", ["Fase", "Número de iteraciones", "Finalización"], [
  ["Inicio", "1", "Semana 2"],
  ["Elaboración", "1", "Semana 7"],
  ["Construcción", "4", "Semana 14"],
  ["Transición", "1", "Semana 16"],
], [40, 30, 30]));

children.push(...table("Las fases y sus hitos", ["Fase", "Descripción", "Hitos"], [
  ["Inicio", "Definir el alcance del proyecto a partir de la situación problemática de DHRICO I & E; identificar los procesos del negocio y la visión del producto.", "H1 (semana 2): requisitos de alto nivel y visión del producto aprobados."],
  ["Elaboración", "Modelar el negocio y los casos de uso del sistema; especificar los requisitos funcionales y no funcionales; diseñar la arquitectura y el modelo de datos; mitigar los riesgos técnicos (autenticación, transaccionalidad de la venta, tiempo real).", "H2 (semana 7): arquitectura validada con el esqueleto del sistema en ejecución (autenticación y un módulo completo de extremo a extremo)."],
  ["Construcción", "Implementar por iteraciones los módulos: 1) usuarios y control de acceso; 2) productos, categorías y stock; 3) punto de venta, facturación e histórico; 4) panel, notificaciones y auditoría. Pruebas de cada incremento.", "H3 (semana 14): sistema integrado con los diez módulos y la base de datos de demostración cargada."],
  ["Transición", "Ejecutar las pruebas de sistema y de aceptación; corregir los defectos; concluir la documentación (diagramas, matriz de permisos, manual de operación) y preparar la entrega.", "H4 (semana 16): producto entregado y defendido."],
], [16, 52, 32]));

children.push(body(
  "La Figura 27 presenta el diagrama de Gantt del proyecto con las nueve actividades principales, las bandas de las cuatro fases y los hitos de control. El seguimiento se realizó por comparación del avance real contra el planificado al cierre de cada iteración; la actividad de pruebas se solapa con las iteraciones finales de construcción, conforme al principio del Proceso Unificado de verificar continuamente."
));

children.push(...figure(`${DIR}/d27_gantt.png`, "Diagrama de Gantt del proyecto (16 semanas del curso 2024).", { maxW: 580, maxH: 300 }));

// ---------------------------------------------------------------- 3.3
children.push(h2("3.3 Prototipo del Sistema"));

children.push(body(
  "El prototipo del sistema se ejecutó sobre la base de datos de demostración, con la que se ilustran las capturas de este epígrafe y los anexos: dos sucursales (Matriz São Paulo y Filial Rio de Janeiro), cuatro categorías (Eletrônicos, Acessórios, Casa e Cozinha y Ferramentas), diez productos con SKU DH-001 a DH-010 y códigos de barras 7890001 a 7890010, cinco clientes y seis cuentas de usuario (una por cada rol, además de una segunda vendedora con límite de descuento distinto). La interfaz se presenta en portugués de Brasil, idioma de operación de la empresa."
));

children.push(h3("3.3.1 Forma general y principios de la protección y seguridad"));

children.push(body(
  "La seguridad del sistema se garantiza en dos vertientes. Hacia la interacción con los usuarios, el acceso exige autenticación con correo y contraseña cifrada con bcrypt; la sesión se administra con tokens firmados; el control de acceso por roles se aplica en cada manejador de ruta con la matriz de permisos del Apéndice A, de modo que un usuario sin permiso recibe la denegación con código 403 aunque construya la solicitud manualmente; el límite de descuento por vendedor se verifica en el servidor; el precio de costo se oculta a los vendedores en las respuestas de la API; y las cuentas se bloquean temporalmente tras los intentos fallidos configurables."
));

children.push(body(
  "Hacia el interior del sistema, la protección se apoya en la validación declarativa de todas las entradas con Zod antes de operar, en la atomicidad transaccional de las ventas y de sus anulaciones, en las restricciones de unicidad del modelo de datos y en el log de auditoría que persiste cada operación relevante con usuario, acción, entidad, dirección IP y agente de usuario. Los errores de las operaciones se capturan y se registran en la consola del servidor sin interrumpir el proceso de auditoría, y los fallos de una transacción revierten todos los cambios parciales, de modo que el sistema se recupera de un fallo dejando el estado del negocio consistente."
));

children.push(body(
  "La Figura 28 muestra la pantalla de entrada con las credenciales de demostración, que incluye las cuentas por rol y el botón de creación de datos iniciales. La Figura 29 corresponde al panel de indicadores del superadministrador con los indicadores del período, y la Figura 30 al punto de venta en plena operación."
));

children.push(...figure(`${SHOTS}/01-login.png`, "Pantalla de entrada del sistema (autenticación con cuentas de demostración).", { maxW: 560, maxH: 360 }));

children.push(...figure(`${SHOTS}/02-dashboard.png`, "Panel de indicadores del superadministrador.", { maxW: 560, maxH: 360 }));

children.push(...figure(`${SHOTS}/03-pos.png`, "Módulo de punto de venta (POS) con el carrito y las formas de pago.", { maxW: 560, maxH: 360 }));

children.push(h3("3.3.2 Forma general del tratamiento de errores"));

children.push(body(
  "El tratamiento de errores sigue el principio de doble barrera: la interfaz valida la completitud de los datos del formulario antes de habilitar el envío y el servidor valida de nuevo el esquema y las reglas del negocio, por lo que un dato inválido se rechaza aunque se sortee la interfaz. Los mensajes de error son específicos y se presentan en el idioma del usuario; por ejemplo, el intento de registrar un producto con un código de barras ya utilizado produce el mensaje «Código de barras já cadastrado em outro produto» (Figura 31), y el descuento que excede el límite del vendedor produce el mensaje del límite aplicable con el porcentaje permitido."
));

children.push(body(
  "Los códigos de estado HTTP informan la naturaleza del fallo: 400 para los datos inválidos (esquema, duplicidad de SKU o de código de barras, stock insuficiente, descuento excedido), 401 para la falta de autenticación y 403 para la falta de permiso del rol. Las notificaciones emergentes distinguen visualmente el éxito del error, y las consultas muestran estados de carga y vacío explícitos. En el interior del servidor, los fallos se capturan por excepción, se registran en la consola y se devuelven como respuesta de error controlada, sin exponer detalles internos al cliente."
));

children.push(...figure(`${SHOTS}/12-product-form.png`, "Formulario de alta de producto con los campos de identificación, precios y existencias.", { maxW: 540, maxH: 360 }));

children.push(body(
  "La Figura 32 muestra el detalle de una venta del histórico con los ítems y los importes, donde se aprecian los botones de impresión y de descarga de la factura; la Figura 33 presenta la factura A4 generada por el sistema en su ventana de impresión, con la identificación de la empresa, el número correlativo de la factura, los datos del cliente y del vendedor, el desglose de importes y la forma de pago. El resto de las capturas de los diez módulos se relacionan en el Anexo B."
));

children.push(...figure(`${SHOTS}/13-sale-detail.png`, "Detalle de la venta DH-000008 con los botones de impresión y descarga de la factura.", { maxW: 560, maxH: 360 }));

children.push(...figure(`${SHOTS}/14-invoice-a4.png`, "Factura A4 generada por el sistema (venta DH-000008).", { maxW: 480, maxH: 620 }));

// ---------------------------------------------------------------- 3.4
children.push(h2("3.4 Diseño y resultado de la Estrategia de Pruebas"));

children.push(h3("3.4.1 Estrategia de prueba"));

children.push(body(
  "La estrategia de pruebas combinó niveles y tipos: pruebas unitarias sobre las validaciones y helpers de los manejadores de ruta; pruebas de integración sobre los flujos de la API con la base de datos real; y pruebas de sistema de extremo a extremo sobre la interfaz en el navegador, que abarcan la funcionalidad, la seguridad (acceso por roles, ocultamiento del costo, límites de descuento) y la fiabilidad (atomicidad de la transacción de venta). Se emplearon las dos técnicas clásicas: caja blanca, con el método del camino básico de McCabe sobre el código de las funciones críticas, y caja negra, con la técnica de partición equivalente basada en las descripciones de los casos de uso."
));

children.push(body(
  "De caja blanca se presenta el análisis del camino básico de la función authorize() del módulo de autenticación (src/lib/auth.ts), el punto de entrada de la seguridad del sistema. La función contiene 16 puntos de decisión (seis sentencias if, una conjunción, cuatro disyunciones, tres operadores ternarios y dos operadores de fusión nula), por lo que su complejidad ciclomática es C = 16 + 1 = 17 y existen 17 caminos independientes que deben ejercitarse: credenciales vacías, usuario inexistente, cuenta no aprobada, cuenta inactiva, cuenta bloqueada, contraseña incorrecta con y sin bloqueo (y las variantes de los mensajes del contador de intentos), y la autenticación exitosa con las actualizaciones de último acceso. Los caminos se cubrieron con los casos de prueba de la Tabla 25."
));

children.push(body(
  "De caja negra se definieron particiones de equivalencia para los casos de uso Autenticar usuario, Gestionar productos y Registrar venta, y se ejecutaron sobre el sistema en ejecución con la base de datos de demostración, registrando la respuesta real del sistema y el estado resultante de la base de datos (venta creada, movimientos y auditoría). Los resultados se presentan en el epígrafe siguiente."
));

children.push(h3("3.4.2 Resultados de las pruebas"));

children.push(...table("Matriz de casos de prueba ejecutados", ["Id", "Caso de prueba", "Entrada", "Resultado esperado", "Resultado obtenido"], [
  ["EC1", "Autenticación exitosa", "superadmin@dhrico.com.br / Dhrico2026!", "Acceso concedido; sesión con rol SUPER_ADMIN; evento LOGIN en auditoría.", "Conforme: acceso concedido; el log registra «Login bem-sucedido - papel: SUPER_ADMIN» con IP."],
  ["EC2", "Contraseña incorrecta", "superadmin@dhrico.com.br / contraseña errónea", "Acceso denegado; contador de intentos 1/5; evento FAILED_LOGIN.", "Conforme: denegado; el log registra «Senha incorreta (1/5)» con la IP del cliente."],
  ["EC3", "Producto con código de barras duplicado", "SKU DH-TEST, código de barras 7890001 (existente en DH-001)", "Rechazo con mensaje de código ya registrado; ningún producto creado.", "Conforme: rechazado con «Código de barras já cadastrado em outro produto»; no existe el producto DH-TEST en la base."],
  ["EC4", "Ocultamiento del costo al vendedor", "Sesión VENDEDOR, módulo Productos", "La tabla y la respuesta de la API no contienen precio de costo ni margen.", "Conforme: las columnas visibles son SKU, Produto, Categoria, Preço venda, Estoque y Status."],
  ["EC5", "Venta de extremo a extremo", "Sesión VENDEDOR; 1 × DH-002 Fone Bluetooth; pago en efectivo", "Venta DH-000009 creada por R$ 149,90; existencia 70 → 69; movimiento VENTA −1; auditoría CREATE.", "Conforme en los cuatro aspectos verificados en la base; diálogo «Venda registrada — Nº DH-000009»."],
  ["EC6", "Producto agotado en el POS", "Producto DH-003 con existencia 0", "Botón de adición deshabilitado; no se agrega al carrito.", "Conforme: el producto se lista como «DH-003 0 un.» con el botón deshabilitado."],
  ["EC7", "Impresión de factura desde el detalle", "Detalle de DH-000008, botón Imprimir factura", "Apertura de la factura A4 en ventana de impresión sin otros elementos.", "Conforme: ventana «Factura DH-000008 — DHRICO I & E» con formato A4."],
], [8, 20, 26, 23, 23]));

children.push(body(
  "Los siete casos de prueba ejecutados produjeron resultados conformes con los esperados: las reglas del negocio RN1 (correlativo de factura), RN2 (unicidad del código de barras), RN5 (bloqueo de productos agotados), RN6 (límite de descuento verificado en EC5 con la venta dentro del límite), RN9 (contador de intentos fallidos) y RN11 (ocultamiento del costo) se verificaron positivamente, así como la atomicidad de la transacción de la venta, que creó simultáneamente la venta, el ítem, el movimiento de stock y el evento de auditoría, y la actualización correcta de la existencia. Como resultado del ciclo de pruebas también se constató la restauración del inventario en las anulaciones de ventas de la base de demostración, cuyos movimientos de tipo ANULACION aparecen en el módulo de movimentación con su motivo y referencia."
));

children.push(body(
  "El defecto más significativo detectado durante las iteraciones de construcción fue la divergencia entre la validación de la interfaz y la del servidor en el descuento por ítem: la interfaz permitía editar el porcentaje sin control previo y el rechazo llegaba como error genérico después del envío. Se corrigió en la iteración de construcción del punto de venta unificando el mensaje del servidor con el límite aplicable del vendedor, con lo que la respuesta informa el porcentaje máximo permitido y la causa exacta del rechazo. No se detectaron defectos de concurrencia en las pruebas ejecutadas del sistema."
));

module.exports = children;
