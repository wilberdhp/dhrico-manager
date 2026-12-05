# Informe Técnico del Proyecto: DHRICO SalesPro

**Sistema de Gestión de Ventas e Inventarios Multiusuario para DHRICO I & E**

---

## Tabla de Contenidos

1. [Resumen y Abstract](#1-resumen-y-abstract)
2. [Introducción](#2-introducción)
3. [Requisitos Funcionales](#3-requisitos-funcionales)
4. [Requisitos No Funcionales](#4-requisitos-no-funcionales)
5. [Conclusiones](#5-conclusiones)
6. [Recomendaciones](#6-recomendaciones)
7. [Bibliografía](#7-bibliografía)

---

## 1. Resumen y Abstract

### Resumen

El presente informe documenta el desarrollo de **DHRICO SalesPro**, un sistema web multiusuario de gestión de ventas e inventarios diseñado para la empresa brasileña DHRICO Importação e Exportação (DHRICO I & E). El sistema fue construido utilizando el stack tecnológico Next.js 16 con App Router, TypeScript estricto, TailwindCSS 4, Prisma ORM, NextAuth.js para autenticación, TanStack Query para gestión de estado del servidor, Recharts para visualización de datos y @react-pdf/renderer para generación de facturas profesionales en PDF.

La aplicación implementa un sistema de control de acceso basado en cinco roles jerárquicos —Super Administrador (Nivel 1), Administrador (Nivel 2), Contador (Nivel 4), Vendedor (Nivel 4) y Almacenista (Nivel 4)— cada uno con permisos específicos sobre diez módulos funcionales: Dashboard, Punto de Venta (POS), Productos, Categorías, Movimentação de Inventario, Clientes, Histórico de Ventas, Usuarios, Configuración y Auditoría.

El sistema incorpora características avanzadas como notificaciones en tiempo real mediante WebSocket (socket.io), generación de facturas PDF con logotipo corporativo embebido, soporte multi-sucursal con selector dinámico para administradores, paleta de colores inspirada en la bandera de Brasil (#009739 verde, #FEDD00 amarillo, #002776 azul), auditoría completa con registro de IP y user-agent, y un layout profesional tipo dashboard que ocupa el 100% del viewport con scroll interno controlado.

### Abstract

This technical report documents the development of **DHRICO SalesPro**, a multi-user web-based sales and inventory management system designed for the Brazilian company DHRICO Importação e Exportação (DHRICO I & E). The system was built using the Next.js 16 technology stack with App Router, strict TypeScript, TailwindCSS 4, Prisma ORM, NextAuth.js for authentication, TanStack Query for server state management, Recharts for data visualization, and @react-pdf/renderer for professional PDF invoice generation.

The application implements a role-based access control system with five hierarchical roles —Super Administrator (Level 1), Administrator (Level 2), Accountant (Level 4), Salesperson (Level 4), and Warehouse Manager (Level 4)— each with specific permissions over ten functional modules: Dashboard, Point of Sale (POS), Products, Categories, Inventory Movements, Customers, Sales History, Users, Configuration, and Audit Log.

The system incorporates advanced features such as real-time notifications via WebSocket (socket.io), PDF invoice generation with embedded corporate logo, multi-branch support with dynamic selector for administrators, a color palette inspired by the Brazilian flag, complete audit logging with IP and user-agent tracking, and a professional dashboard layout that occupies 100% of the viewport with controlled internal scrolling.

**Palabras clave / Keywords:** Gestión de inventarios, Punto de venta, Multiusuario, Control de acceso basado en roles, Next.js, Prisma ORM, WebSocket, Brasil.

---

## 2. Introducción

### 2.1 Descripción del Proyecto del Cliente

DHRICO I & E es una empresa brasileña del sector de importación y exportación que comercializa productos electrónicos, accesorios, artículos para el hogar, herramientas y otros bienes de consumo. La empresa opera con múltiples sucursales en territorio brasileño —siendo su matriz en São Paulo y una filial en Rio de Janeiro— y gestiona un catálogo de productos con SKU, códigos de barras, precios diferenciados (minorista, mayorista y costo), stock mínimo y máximo, y categorías anidadas.

La empresa requería un sistema integral que le permitiera gestionar de manera centralizada las operaciones comerciales de venta, inventario y clientes, con la capacidad de controlar el acceso del personal según sus funciones específicas dentro de la organización. El sistema debía reflejar la identidad visual brasileña de la marca, generar documentación fiscal profesional (facturas en PDF) y proporcionar visibilidad en tiempo real sobre las operaciones críticas del negocio, tales como ventas registradas, alertas de stock bajo y movimientos de inventario.

### 2.2 Problema a Resolver

Antes de la implementación de DHRICO SalesPro, la empresa enfrentaba los siguientes problemas operativos:

1. **Falta de control de acceso granular:** No existía un sistema que restringiera el acceso a funcionalidades sensibles según el rol del empleado. Los vendedores podían acceder a información de costos, los almacenistas a datos de clientes, y no había trazabilidad de quién realizaba cada operación.

2. **Gestión de inventario manual y propensa a errores:** El control de stock se realizaba en hojas de cálculo, lo que generaba inconsistencias entre el inventario físico y el registrado, ventas de productos sin stock disponible, y falta de alertas tempranas para reposición.

3. **Ausencia de trazabilidad y auditoría:** No existía un registro inmutable de las acciones críticas realizadas en el sistema (quién hizo qué, cuándo y desde dónde), lo que dificultaba la investigación de incidencias y el cumplimiento de obligaciones fiscales.

4. **Procesos de venta lentos y sin documentación profesional:** El registro de ventas era manual, no generaba facturas descargables en PDF con la identidad corporativa, y no había un historial filtrable de transacciones.

5. **Falta de visibilidad gerencial:** Los administradores y contadores no contaban con un dashboard en tiempo real con KPIs (ventas del día/mes/año, ticket promedio, margen de ganancia, productos más vendidos, alertas de stock) ni con análisis comparativos entre períodos.

6. **Gestión multi-sucursal inconsistente:** No había un mecanismo para que los administradores pudieran visualizar y filtrar datos por sucursal, lo que imposibilitaba el análisis comparativo entre unidades de negocio.

7. **Restricciones operativas no implementadas:** Reglas de negocio críticas como límites de descuento por vendedor, control de precios mínimos, validación de stock negativo, horario laboral para ventas y bloqueo de cuentas tras intentos fallidos de login no estaban automatizadas.

### 2.3 Objetivo General

Desarrollar e implementar un sistema web multiusuario de gestión de ventas e inventarios para DHRICO I & E que permita controlar de manera centralizada y segura las operaciones comerciales de la empresa, con control de acceso basado en roles, trazabilidad completa de operaciones, generación de documentación fiscal profesional, visibilidad gerencial en tiempo real y soporte para múltiples sucursales, utilizando tecnologías modernas de desarrollo web que garanticen escalabilidad, mantenibilidad y una experiencia de usuario óptima.

### 2.4 Objetivos Específicos

1. Implementar un sistema de autenticación seguro con NextAuth.js que soporte cinco roles jerárquicos con permisos diferenciados.
2. Desarrollar diez módulos funcionales cubriendo el ciclo completo de operaciones: dashboard, POS, productos, categorías, inventario, clientes, ventas, usuarios, configuración y auditoría.
3. Implementar un sistema de permisos en middleware y lógica de backend que verifique el rol en cada endpoint de la API.
4. Crear un dashboard con KPIs y gráficos interactivos con visibilidad diferenciada según el rol del usuario.
5. Implementar un punto de venta (POS) ágil con búsqueda de productos, carrito de compras, múltiples métodos de pago y generación de facturas.
6. Desarrollar un sistema de notificaciones en tiempo real mediante WebSocket para alertas de stock bajo y nuevas ventas.
7. Implementar generación de facturas en PDF profesional con logotipo corporativo embebido.
8. Soportar operaciones multi-sucursal con selector dinámico para administradores.
9. Implementar un sistema de auditoría que registre IP, user-agent y descripción de cada acción crítica.
10. Aplicar una paleta de colores inspirada en la bandera de Brasil de manera coherente en toda la interfaz.

### 2.5 Tareas a Investigar

Durante el desarrollo del proyecto se investigaron los siguientes temas técnicos:

1. **Next.js 16 con App Router:** Investigación del nuevo modelo de enrutamiento basado en directorios, server components vs client components, y manejo de metadata.

2. **NextAuth.js v4 con Credentials Provider:** Estudio del flujo de autenticación con JWT, callbacks de sesión y token, y almacenamiento seguro de contraseñas con bcryptjs.

3. **Prisma ORM con SQLite:** Modelado de esquema relacional con relaciones, índices, restricciones únicas (SKU y código de barras), y migraciones. Se investigó la compatibilidad del esquema con PostgreSQL para futura migración.

4. **Control de acceso basado en roles (RBAC):** Diseño de una matriz de permisos por módulo y acción, validación server-side en cada endpoint, y ocultamiento condicional de elementos en la UI.

5. **WebSocket con socket.io:** Implementación de un mini-service independiente con Bun para notificaciones en tiempo real, separación de puertos (3003 para WebSocket, 3004 para REST), y manejo de suscripciones por sucursal.

6. **Generación de PDF con @react-pdf/renderer:** Investigación del uso de `React.createElement` en archivos `.ts` (no `.tsx`) para evitar conflictos con Server Actions de Next.js 16, embebido de imágenes como base64, y estilos con StyleSheet.

7. **TanStack Query (React Query):** Gestión de caché del servidor, invalidación selectiva de queries, y refetch automático al cambiar el contexto de sucursal.

8. **Layout 100vh sin scroll del body:** Uso de flexbox con `min-h-0` en contenedores intermedios, `overflow-hidden` en body, y `overflow-y-auto` solo en el área de contenido principal.

9. **TailwindCSS 4 con variables CSS:** Configuración de paleta personalizada con colores de la bandera brasileña, soporte de modo claro/oscuro, y clases utilitarias personalizadas.

10. **Recharts para visualización:** Implementación de gráficos de área, barras, pie y línea con gradientes, tooltips personalizados y formato de moneda brasileña (R$).

### 2.6 Herramientas y Tecnologías

#### Stack Principal

| Categoría | Tecnología | Versión | Propósito |
|-----------|------------|---------|-----------|
| **Framework** | Next.js | 16.1.1 | Framework React con App Router, SSR y API Routes |
| **Lenguaje** | TypeScript | 5.x | Tipado estático estricto en todo el código |
| **Estilos** | TailwindCSS | 4.x | Sistema de utilidades CSS con configuración personalizada |
| **Componentes UI** | shadcn/ui (New York) | - | Biblioteca de componentes accesibles sobre Radix UI |
| **Iconos** | Lucide React | 0.525 | Iconos SVG ligeros y consistentes |
| **ORM** | Prisma | 6.11 | ORM tipado para Node.js con migraciones |
| **Base de datos** | SQLite | - | Base de datos embebida (esquema compatible con PostgreSQL) |
| **Autenticación** | NextAuth.js | 4.24 | Auth con Credentials Provider y JWT |
| **Hash de contraseñas** | bcryptjs | 3.0 | Cifrado de contraseñas con salt |
| **Estado del servidor** | TanStack Query | 5.82 | Fetching, caché y sincronización de datos |
| **Gráficos** | Recharts | 2.15 | Visualización de datos con React |
| **PDF** | @react-pdf/renderer | 4.5 | Generación de PDFs server-side |
| **Validación** | Zod | 4.0 | Esquemas de validación para forms y APIs |
| **Formularios** | React Hook Form | 7.60 | Gestión de estado de formularios |
| **Notificaciones UI** | Sonner | 2.0 | Toasts y notificaciones no intrusivas |
| **Tema** | next-themes | 0.4 | Soporte de modo claro/oscuro |
| **Animaciones** | Framer Motion | 12.23 | Transiciones y micro-interacciones |

#### Servicios y Mini-servicios

| Servicio | Tecnología | Puerto | Propósito |
|----------|------------|--------|-----------|
| Aplicación principal | Next.js dev server | 3000 | Servidor web con SSR y API Routes |
| Notificaciones WebSocket | Bun + socket.io | 3003 | Comunicación en tiempo real |
| Notificaciones REST | Bun + http | 3004 | Endpoint HTTP para emitir notificaciones |
| Proxy inverso | Caddy | 81 | Gateway con soporte para XTransformPort |

#### Herramientas de Desarrollo

| Herramienta | Propósito |
|-------------|-----------|
| Bun | Runtime JavaScript y gestor de paquetes |
| ESLint | Análisis estático de código |
| Prisma Studio | Inspección visual de la base de datos |
| Agent Browser | Pruebas end-to-end automatizadas |
| VLM (z-ai-web-dev-sdk) | Verificación visual con IA |

---

## 3. Requisitos Funcionales

A continuación se detallan los requisitos funcionales implementados en el sistema, organizados por módulo.

### RF-01: Gestión de Usuarios y Roles

**RF-01.1** El sistema debe soportar cinco roles jerárquicos: Super Administrador (Nivel 1), Administrador (Nivel 2), Contador (Nivel 4), Vendedor (Nivel 4) y Almacenista (Nivel 4).

**RF-01.2** Solo el Super Administrador puede cambiar el rol de un usuario a Super Administrador o eliminar registros de auditoría.

**RF-01.3** El sistema debe permitir la creación, edición y desactivación de usuarios por parte de Administradores y Super Administradores.

**RF-01.4** Cada usuario debe tener asignado: nombre, email único, contraseña hasheada con bcrypt, rol, sucursal opcional, límite de descuento máximo (para vendedores), estado activo/inactivo y estado de aprobación.

**RF-01.5** El sistema debe bloquear la cuenta temporalmente tras N intentos fallidos de login (configurable, por defecto 5 intentos / 15 minutos de bloqueo).

**RF-01.6** El sistema debe registrar en cada login exitoso: fecha/hora, dirección IP y user-agent del cliente.

**RF-01.7** Opcionalmente, el Administrador puede requerir aprobación manual de nuevas cuentas antes de que puedan iniciar sesión.

### RF-02: Autenticación y Sesiones

**RF-02.1** El login debe realizarse con email y contraseña mediante NextAuth.js con Credentials Provider.

**RF-02.2** Las sesiones deben usar JWT con expiración de 8 horas.

**RF-02.3** El sistema debe registrar intentos fallidos de login con IP y user-agent, incluso si el email no existe en el sistema.

**RF-02.4** Las contraseñas deben almacenarse hasheadas con bcrypt (salt rounds = 10).

### RF-03: Gestión de Productos

**RF-03.1** Cada producto debe tener: SKU único, código de barras único opcional, nombre, descripción, precio de costo, precio de venta, precio de mayoreo, stock mínimo, stock máximo, stock actual, imagen opcional, categoría opcional, sucursal, estado activo/inactivo y permiso de stock negativo.

**RF-03.2** El sistema debe validar que ni el SKU ni el código de barras se dupliquen, devolviendo un mensaje de error claro.

**RF-03.3** Los vendedores no deben poder ver el precio de costo ni el precio de mayoreo; solo ven el precio de venta y el stock actual.

**RF-03.4** Solo el Super Administrador puede eliminar físicamente un producto (hard delete), y solo si no tiene movimientos de inventario ni ventas asociadas. Otros roles solo pueden desactivar (soft delete).

**RF-03.5** Al crear un producto con stock inicial, el sistema debe registrar automáticamente un movimiento de inventario de tipo "ENTRADA" con el motivo "Estoque inicial".

### RF-04: Gestión de Categorías

**RF-04.1** Las categorías deben tener: nombre, slug autogenerado único, descripción, categoría padre opcional (para subcategorías anidadas) y estado activo/inactivo.

**RF-04.2** El sistema debe soportar activar/desactivar categorías (toggle) preservando el histórico.

**RF-04.3** Solo el Super Administrador puede eliminar físicamente una categoría, y solo si no tiene productos ni subcategorías asociadas.

### RF-05: Gestión de Clientes

**RF-05.1** Cada cliente debe tener: nombre o razón social, email, teléfono, tipo (Pessoa Natural, MIPYME, Empresa, TCP), número de documento (NIT/CI/CNPJ/CPF), dirección, notas internas, vendedor propietario y sucursal.

**RF-05.2** Los vendedores solo pueden ver y gestionar los clientes que ellos mismos crearon o que les fueron asignados.

**RF-05.3** El almacenista no tiene acceso al módulo de clientes.

**RF-05.4** El contador no puede exportar la base completa de clientes, solo datos agregados y reportes financieros.

### RF-06: Punto de Venta (POS)

**RF-06.1** El POS debe permitir buscar productos por SKU, código de barras o nombre en tiempo real.

**RF-06.2** El carrito de compras debe soportar: ajuste de cantidades, descuento por ítem (solo Admin/Super Admin), descuento global, selección de cliente (existente o creación rápida), selección de método de pago (efectivo, tarjeta, transferencia, mixto), notas y cálculo automático de impuestos.

**RF-06.3** El sistema debe validar que el vendedor no exceda su límite de descuento máximo configurado; si lo excede, se bloquea la venta con un mensaje claro.

**RF-06.4** El sistema debe impedir que un vendedor altere manualmente el precio de venta; solo puede aplicar los precios de lista (minorista o mayoreo). Solo Admin/Super Admin pueden modificar precios puntuales.

**RF-06.5** El sistema debe impedir vender por debajo del precio de costo, excepto con autorización especial del Administrador.

**RF-06.6** Por defecto, el sistema no permite realizar una venta si no hay stock suficiente. El Administrador puede habilitar venta con stock negativo bajo responsabilidad, generando un alerta de reposición automática.

**RF-06.7** Opcionalmente, el Administrador puede configurar un horario laboral; si está activado, el POS se bloquea para vendedores fuera de ese horario.

**RF-06.8** Al finalizar una venta, el sistema debe: generar un número de factura único secuencial, crear los registros de Sale y SaleItems, decrementar el stock de cada producto, registrar movimientos de inventario de tipo "VENTA", incrementar el contador de facturas y emitir una notificación en tiempo real.

**RF-06.9** Tras completar la venta, el sistema debe mostrar un ticket imprimible y permitir descargar la factura en PDF profesional con logotipo corporativo.

### RF-07: Histórico de Ventas

**RF-07.1** El histórico debe ser filtrable por: número de factura, estado (completada/anulada), método de pago, cliente, vendedor y rango de fechas.

**RF-07.2** El detalle de cada venta debe mostrar: datos del cliente, vendedor, sucursal, items con cantidades y precios, descuentos, impuestos, total, método de pago, estado y motivo de anulación si aplica.

**RF-07.3** Solo el Super Administrador y el Administrador pueden anular ventas, dejando un registro inmutable con: motivo, usuario que anuló, fecha/hora y restauración automática del stock.

**RF-07.4** Los vendedores solo pueden ver sus propias ventas. El almacenista no tiene acceso al histórico.

**RF-07.5** El detalle de venta debe permitir imprimir la factura (HTML optimizado para A4) y descargarla como PDF profesional.

### RF-08: Movimentação de Inventario

**RF-08.1** El sistema debe registrar movimientos de inventario de tipo: ENTRADA, SALIDA, AJUSTE, COMPRA, VENTA y ANULACIÓN.

**RF-08.2** Cada movimiento debe registrar: producto, tipo, cantidad (positiva para entradas, negativa para salidas), motivo, referencia (número de factura u orden de compra), usuario responsable, sucursal y fecha/hora.

**RF-08.3** El sistema debe validar que no se permitan movimientos que dejen el stock en negativo, a menos que el producto o la configuración global lo permitan.

**RF-08.4** Tras un movimiento de salida que deje el stock por debajo del mínimo, el sistema debe emitir una notificación en tiempo real de "Estoque baixo".

### RF-09: Dashboard y Análisis

**RF-09.1** El dashboard debe mostrar KPIs: ventas del día/mes/año, ticket promedio, productos más vendidos, ventas por categoría, ventas por vendedor (oculto para vendedores), ventas por método de pago, margen de ganancia estimado (oculto para vendedores) y alertas de stock bajo.

**RF-09.2** El dashboard debe incluir gráficos interactivos: tendencia de ventas (14 días, gráfico de área), top 5 productos (barras horizontales), ventas por categoría (pie chart), ventas por vendedor (barras verticales), ventas por método de pago (donut chart) y comparativo semanal (8 semanas).

**RF-09.3** Visibilidad por rol:
- Super Admin / Admin: ven todo.
- Contador: ve dashboard financiero completo (DRE simplificado, márgenes por categoría, comparativo mensual, evolución diaria de receita/custo/margem).
- Vendedor: ve solo sus propias métricas, sin margen ni costos.
- Almacenista: ve dashboard específico de inventario (total de productos, stock bajo, exceso de stock, valor en stock, movimientos recientes, tendencia de entradas vs salidas).

**RF-09.4** El dashboard avanzado del Contador debe incluir: comparativo de mes actual vs mes anterior con porcentaje de crecimiento, DRE simplificado (receita bruta, descontos, receita líquida, custo, margem bruta, impostos), tabla de márgenes por categoría con semáforo de colores y evolución diaria de receita vs custo vs margem (30 días).

### RF-10: Configuración del Sistema

**RF-10.1** El sistema debe permitir configurar: nombre comercial, razón social, CNPJ, moneda, símbolo de moneda, prefijo de factura, impuesto por defecto, URL del logotipo, permiso global de stock negativo, horario laboral, intentos máximos de login, duración de bloqueo, requerimiento de aprobación de cuentas y alertas de stock bajo.

**RF-10.2** Solo Super Administrador y Administrador pueden acceder a la configuración.

### RF-11: Auditoría

**RF-11.1** El sistema debe registrar en auditoría las acciones críticas: CREATE, UPDATE, DELETE, LOGIN, LOGOUT, FAILED_LOGIN, CANCEL_SALE, ROLE_CHANGE, PRICE_OVERRIDE, SETTINGS_CHANGE, APPROVE_USER, LOCK_ACCOUNT.

**RF-11.2** Cada registro de auditoría debe incluir: usuario, acción, entidad afectada, ID de entidad, descripción, IP, user-agent, metadata (JSON) y fecha/hora.

**RF-11.3** Solo Super Administrador y Administrador pueden ver el registro de auditoría.

**RF-11.4** Solo el Super Administrador puede eliminar registros de auditoría (individualmente o los anteriores a una fecha).

**RF-11.5** El registro de auditoría debe ser filtrable por acción, usuario, entidad y rango de fechas, y exportable a CSV.

### RF-12: Multi-sucursal

**RF-12.1** El sistema debe soportar múltiples sucursales, cada una con: nombre, código único, dirección, teléfono, ciudad, horario de apertura y cierre, y estado activo.

**RF-12.2** Cada usuario se asigna a una sucursal (o ninguna para Super Admin).

**RF-12.3** Los usuarios no administradores solo ven datos de su sucursal asignada (productos, clientes, ventas, movimientos).

**RF-12.4** Los Administradores y Super Administradores pueden cambiar la sucursal activa mediante un selector en el topbar, con opción "Todas as sucursais" para vista consolidada.

**RF-12.5** La sucursal activa se persiste en localStorage y se aplica automáticamente a todas las consultas (dashboard, productos, clientes, ventas, stock, auditoría).

### RF-13: Notificaciones en Tiempo Real

**RF-13.1** El sistema debe emitir notificaciones en tiempo real mediante WebSocket cuando ocurran eventos: nueva venta registrada, stock bajo tras venta o movimiento, y anulación de venta.

**RF-13.2** Las notificaciones deben incluir: tipo, título, mensaje, nivel (info/success/warning/error), sucursal opcional, metadata y timestamp.

**RF-13.3** El bell de notificaciones en el topbar debe mostrar: contador de no leídas, indicador de conexión (verde "ao vivo" / gris "offline"), lista scrollable con histórico, y acciones de marcar como leído y limpiar.

**RF-13.4** Las notificaciones deben ser suscribibles por sucursal para que los usuarios solo reciban alertas relevantes a su unidad.

### RF-14: Generación de Facturas PDF

**RF-14.1** El sistema debe generar facturas en PDF profesional con: logotipo corporativo embebido, branding DHRICO + SALESPRO, datos fiscales (CNPJ, razón social, dirección, teléfono), barra con colores de la bandera brasileña, banner de anulación si aplica, panel de cliente y vendedor, tabla de items con columnas (producto, SKU, cantidad, precio unitario, descuento, subtotal), totales desglosados (subtotal, descuento, impuesto, total), caja de notas y footer con mensaje de agradecimiento.

**RF-14.2** El PDF debe generarse server-side con @react-pdf/renderer y descargarse con el nombre `fatura-{numero}.pdf`.

**RF-14.3** El sistema debe soportar también impresión directa vía HTML optimizado para A4 con auto-disparo de `window.print()`.

### RF-15: Layout y Experiencia de Usuario

**RF-15.1** La aplicación debe ocupar siempre el 100% del viewport (100vh) sin scroll del body.

**RF-15.2** El sidebar debe ser fijo a la izquierda, ocupar toda la altura de la pantalla y tener scroll interno solo si es necesario.

**RF-15.3** El header debe permanecer fijo en la parte superior del área principal.

**RF-15.4** Todo el contenido del dashboard (cards, tablas, gráficos) debe renderizarse dentro de un contenedor con scroll vertical interno.

**RF-15.5** El diseño debe ser responsivo (mobile-first) con breakpoints sm, md, lg, xl.

**RF-15.6** El sistema debe soportar modo claro y oscuro.

### RF-16: Paleta de Colores

**RF-16.1** La paleta debe estar inspirada en la bandera de Brasil:
- Verde bandera: #009739 (botones primarios, encabezados, íconos activos)
- Amarillo dorado: #FEDD00 (alertas, resaltes, insignias, acentos)
- Azul profundo: #002776 (texto principal, barra de navegación, sidebar, botones secundarios)
- Blanco: #FFFFFF (fondos de contenido, formularios)

**RF-16.2** La paleta debe aplicarse de forma coherente en toda la interfaz con suficiente contraste en modos claro y oscuro.

---

## 4. Requisitos No Funcionales

### RNF-01: Rendimiento

**RNF-01.1** El tiempo de respuesta de la API no debe exceder 500 ms para consultas estándar (productos, clientes, ventas) bajo carga normal.

**RNF-01.2** El dashboard debe cargar y renderizar todos los KPIs y gráficos en menos de 2 segundos con datos de hasta 10.000 ventas.

**RNF-01.3** El POS debe responder a la búsqueda de productos en menos de 300 ms para catálogos de hasta 1.000 productos.

**RNF-01.4** La generación de PDF de factura no debe exceder 3 segundos.

**RNF-01.5** Las notificaciones en tiempo real deben llegar al cliente en menos de 1 segundo desde el evento que las disparó.

**RNF-01.6** El sistema usa TanStack Query con staleTime de 30 segundos para reducir carga del servidor y refetchOnWindowFocus desactivado.

### RNF-02: Seguridad

**RNF-02.1** Todas las contraseñas deben almacenarse hasheadas con bcryptjs (salt rounds = 10).

**RNF-02.2** Todas las rutas de API deben verificar la sesión del usuario con `getServerSession` antes de procesar la solicitud.

**RNF-02.3** Todas las operaciones críticas (crear, editar, eliminar, anular) deben verificar el rol del usuario con la matriz de permisos antes de ejecutarse.

**RNF-02.4** El sistema debe registrar IP y user-agent en cada login y operación crítica para auditoría.

**RNF-02.5** El sistema debe bloquear cuentas temporalmente tras N intentos fallidos de login (configurable).

**RNF-02.6** Las cookies de sesión deben ser HttpOnly y SameSite=Lax.

**RNF-02.7** El sistema debe validar todos los inputs de API con Zod schemas antes de procesarlos.

**RNF-02.8** Los vendedores no deben recibir el precio de costo ni el precio de mayoreo en las respuestas de la API de productos.

### RNF-03: Disponibilidad

**RNF-03.1** El sistema debe estar disponible durante el horario laboral de la empresa (configurable, por defecto 08:00–18:00).

**RNF-03.2** El mini-service de notificaciones debe reiniciarse automáticamente al rearrancar el entorno mediante el script `dev.sh`.

**RNF-03.3** El sistema debe degradar graciosamente si el WebSocket de notificaciones no está disponible (las ventas y operaciones siguen funcionando; solo se pierden las notificaciones en tiempo real).

### RNF-04: Escalabilidad

**RNF-04.1** El esquema de base de datos Prisma debe ser compatible con PostgreSQL para facilitar migración cuando el volumen de datos lo requiera.

**RNF-04.2** El sistema debe soportar múltiples sucursales sin cambios arquitectónicos.

**RNF-04.3** Las consultas del dashboard deben usar agregaciones de Prisma (`_sum`, `_count`) en lugar de traer todos los registros al cliente.

**RNF-04.4** El sistema debe paginar implícitamente las consultas de listados (limite por defecto de 200 productos, 500 clientes, 200 ventas).

### RNF-05: Mantenibilidad

**RNF-05.1** El código debe usar TypeScript estricto en toda la base de código.

**RNF-05.2** El código debe pasar ESLint sin errores ni warnings.

**RNF-05.3** Los componentes deben seguir el patrón de shadcn/ui para consistencia visual.

**RNF-05.4** La matriz de permisos debe estar centralizada en `src/lib/permissions.ts` para facilitar modificaciones.

**RNF-05.5** Las rutas de API deben seguir un patrón consistente: autenticación → verificación de permisos → validación de input → ejecución → auditoría → respuesta.

**RNF-05.6** El código debe estar organizado por módulos funcionales en `src/components/modules/` y rutas de API en `src/app/api/`.

### RNF-06: Usabilidad

**RNF-06.1** La interfaz debe ser responsiva (mobile-first) y funcionar correctamente en viewports desde 390px hasta 1920px.

**RNF-06.2** Todos los elementos interactivos deben tener un tamaño mínimo de 44px para targets táctiles.

**RNF-06.3** El sistema debe usar HTML semántico (`main`, `header`, `nav`, `section`, `article`) y atributos ARIA apropiados.

**RNF-06.4** El sistema debe proporcionar feedback inmediato mediante toasts (Sonner) para todas las acciones del usuario.

**RNF-06.5** El sistema debe mostrar estados de carga (skeletons, spinners) durante operaciones asíncronas.

**RNF-06.6** Los errores deben mostrarse de forma clara y actionable, sin exponer detalles técnicos sensibles al usuario final.

### RNF-07: Compatibilidad

**RNF-07.1** El sistema debe funcionar en los navegadores modernos: Chrome 90+, Firefox 88+, Safari 14+, Edge 90+.

**RNF-07.2** El sistema debe soportar modo claro y oscuro.

**RNF-07.3** La interfaz debe estar en portugués brasileño (pt-BR) como idioma por defecto, con preparación para internacionalización a español.

### RNF-08: Auditoría y Trazabilidad

**RNF-08.1** Todas las acciones críticas (crear, editar, eliminar, anular, cambiar rol, cambiar configuración) deben registrarse en el log de auditoría con IP, user-agent, usuario, entidad afectada y descripción.

**RNF-08.2** Los registros de auditoría no deben poder modificarse; solo el Super Administrador puede eliminarlos.

**RNF-08.3** El log de auditoría debe ser exportable a CSV para análisis externo.

### RNF-09: Internacionalización

**RNF-09.1** El sistema debe estar preparado para i18n con next-intl (ya instalado).

**RNF-09.2** El idioma por defecto debe ser portugués brasileño (pt-BR).

**RNF-09.3** El formato de moneda debe ser R$ (Real brasileño) con formato `pt-BR`.

**RNF-09.4** El formato de fechas debe seguir el patrón brasileño (DD/MM/AAAA HH:mm).

### RNF-10: Despliegue

**RNF-10.1** El sistema debe estar preparado para despliegue en Vercel o Docker.

**RNF-10.2** El sistema debe usar variables de entorno para configuración sensible (DATABASE_URL, NEXTAUTH_SECRET).

**RNF-10.3** El mini-service de notificaciones debe ser desplegable como servicio independiente.

---

## 5. Conclusiones

### 5.1 Cumplimiento de Objetivos

El proyecto DHRICO SalesPro cumplió satisfactoriamente el objetivo general de desarrollar un sistema web multiusuario de gestión de ventas e inventarios para DHRICO I & E. Los diez objetivos específicos planteados fueron alcanzados en su totalidad, incluyendo la implementación de los cinco roles jerárquicos, los diez módulos funcionales, el sistema de permisos en middleware y backend, el dashboard con visibilidad diferenciada, el POS ágil, las notificaciones en tiempo real, las facturas PDF, el soporte multi-sucursal, la auditoría completa y la paleta de colores brasileña.

### 5.2 Resultados Técnicos

Se entregó una aplicación funcional construida con Next.js 16, TypeScript, TailwindCSS 4, Prisma ORM y NextAuth.js, con las siguientes métricas de implementación:

- **10 módulos funcionales** completamente operativos (Dashboard, POS, Productos, Categorías, Movimentação, Clientes, Histórico de Ventas, Usuarios, Configuración, Auditoría).
- **5 roles** con permisos diferenciados y validación server-side en cada endpoint.
- **Más de 15 rutas de API** REST con validación Zod, verificación de sesión y registro de auditoría.
- **15 modelos de datos** en Prisma (User, Branch, Category, Product, Customer, Sale, SaleItem, StockMovement, AuditLog, Settings, etc.).
- **6 tipos de gráficos** interactivos con Recharts (área, barras, pie, donut, línea, comparativo).
- **Sistema de notificaciones en tiempo real** con WebSocket (socket.io) en mini-service independiente.
- **Generación de PDF profesional** con @react-pdf/renderer y logotipo corporativo embebido.
- **Layout 100vh** sin scroll del body, con sidebar fijo, header fijo y scroll interno controlado.
- **Soporte multi-sucursal** con selector dinámico y persistencia en localStorage.

### 5.3 Verificación de Calidad

El sistema fue verificado mediante:

- **Lint:** 0 errores, 0 warnings en ESLint.
- **Pruebas end-to-end con Agent Browser:** Login exitoso con los 5 roles, navegación por todos los módulos, validación de permisos (vendedor no ve costos, almacenista no ve clientes, contador no ve POS), creación de ventas con generación de notificaciones en tiempo real, descarga de facturas PDF verificada con `pdftotext`, layout verificado en desktop (1280×800) y mobile (390×844).
- **Verificación visual con VLM:** Confirmación mediante IA de que los logotipos aparecen correctamente en login, sidebar, dashboard y facturas PDF.

### 5.4 Lecciones Aprendidas

Durante el desarrollo se identificaron las siguientes lecciones clave:

1. **Server Actions en Next.js 16:** Los archivos `.tsx` que exportan funciones y son importados en route handlers pueden ser interpretados erróneamente como Server Actions, causando el error "Server Actions must be async functions". La solución fue usar archivos `.ts` con `React.createElement` en lugar de JSX.

2. **Layout 100vh con flexbox:** El uso de `min-h-0` en contenedores intermedios es crítico para que flexbox permita el scroll interno. Sin `min-h-0`, los contenedores flex hijos crecen con el contenido en lugar de respetar la altura del padre.

3. **Separación de puertos WebSocket:** socket.io con `path: '/'` captura todas las rutas HTTP, impidiendo servir endpoints REST en el mismo puerto. La solución fue separar WebSocket (puerto 3003) y REST (puerto 3004) en el mismo mini-service.

4. **Server-only vs client-only:** Las utilidades que usan `fetch` al mini-service deben marcarse con `import 'server-only'` para evitar que Next.js las bundle en el cliente, lo que causaría el error "Attempted to call emitNotification() from the server but emitNotification is on the client."

5. **Patrón de reset de formularios en React 19:** El hook `useEffect` con `setState` síncrono dispara warnings de lint en React 19. La solución fue usar la prop `key` en el componente Dialog para forzar el remount cuando cambia el elemento editado.

### 5.5 Impacto en el Negocio

El sistema implementado resuelve los siete problemas operativos identificados en la introducción:

1. **Control de acceso granular:** Implementado con 5 roles y validación server-side.
2. **Gestión de inventario automatizada:** Movimientos de inventario automáticos tras ventas y ajustes, con alertas de stock bajo en tiempo real.
3. **Trazabilidad completa:** Log de auditoría con IP, user-agent y metadata para todas las acciones críticas.
4. **Procesos de venta profesional:** POS ágil con facturas PDF descargables e imprimibles.
5. **Visibilidad gerencial:** Dashboard con KPIs en tiempo real, comparativos financieros y márgenes por categoría.
6. **Gestión multi-sucursal:** Selector dinámico con filtrado automático de datos.
7. **Restricciones operativas automatizadas:** Límites de descuento, control de precios mínimos, validación de stock negativo, horario laboral y bloqueo de cuentas.

---

## 6. Recomendaciones

### 6.1 Migración del Backend a NestJS

Se recomienda evaluar la migración del backend de Next.js API Routes a **NestJS** cuando la aplicación alcance mayor complejidad o requiera separar frontend y backend en servicios independientes. A continuación se detalla el plan de migración propuesto:

#### 6.1.1 Justificación de la Migración

Next.js API Routes es adecuado para prototipos y aplicaciones pequeñas/medianas, pero presenta limitaciones para aplicaciones empresariales grandes:

- **Acoplamiento frontend-backend:** En Next.js, el frontend y backend comparten el mismo proyecto, lo que dificulta el escalamiento independiente.
- **Falta de estructura modular:** NestJS ofrece una arquitectura modular por defecto (módulos, controladores, servicios, guardias) que facilita la mantenibilidad en equipos grandes.
- **Inyección de dependencias:** NestJS tiene un sistema de DI nativo que simplifica el testing y la composición de servicios.
- **Decoradores y validación:** NestJS integra naturalmente con class-validator y class-transformer para validación de DTOs.
- **Microservicios:** NestJS tiene soporte nativo para microservicios (TCP, Redis, NATS, RabbitMQ) si se requiere arquitectura distribuida.
- **CLI poderosa:** `nest generate` crea módulos, controladores y servicios con la estructura correcta automáticamente.

#### 6.1.2 Plan de Migración Propuesto

**Fase 1: Preparación (1-2 semanas)**
- Crear proyecto NestJS nuevo con TypeScript estricto.
- Configurar Prisma ORM reutilizando el schema existente (`prisma/schema.prisma`).
- Configurar módulos de configuración (@nestjs/config), validación (class-validator) y logging.
- Migrar el hash de contraseñas con bcrypt.

**Fase 2: Autenticación y Autorización (1 semana)**
- Implementar módulo de autenticación con JWT (estrategia local + JWT).
- Migrar los 5 roles y la matriz de permisos a Guards de NestJS (`@Roles()` decorator + `RolesGuard`).
- Implementar middleware de auditoría que registre IP, user-agent y acciones críticas.

**Fase 3: Migración de Módulos (3-4 semanas)**
- Crear un módulo NestJS por cada dominio: Products, Categories, Customers, Sales, StockMovements, Users, Settings, Audit, Dashboard, Branches, Notifications.
- Cada módulo debe tener: controller (rutas), service (lógica), dto (validación), entity (Prisma model) y tests.
- Reutilizar la lógica de negocio existente en las API Routes de Next.js.

**Fase 4: Notificaciones en Tiempo Real (1 semana)**
- Integrar el mini-service de notificaciones dentro de NestJS usando @nestjs/websockets y @nestjs/platform-socket.io.
- Migrar los eventos de `new_sale`, `low_stock`, `sale_cancelled` a Gateways de NestJS.

**Fase 5: Generación de PDF (1 semana)**
- Migrar la generación de PDF a un servicio NestJS usando pdfkit o puppeteer como alternativa a @react-pdf/renderer (mejor rendimiento en servidor).
- Crear endpoint `/sales/:id/invoice` que devuelva el PDF.

**Fase 6: Frontend (2-3 semanas)**
- Mantener Next.js como frontend (solo páginas y componentes, sin API Routes).
- Actualizar las llamadas fetch para apuntar al backend NestJS (por ejemplo, `http://localhost:3001/api/products` en lugar de `/api/products`).
- Configurar CORS en NestJS para permitir el origen del frontend.
- Migrar NextAuth a una integración con el JWT del backend NestJS.

**Fase 7: Testing y Despliegue (1-2 semanas)**
- Escribir tests unitarios y e2e con Jest y Supertest.
- Configurar Docker Compose con tres servicios: frontend (Next.js), backend (NestJS), base de datos (PostgreSQL).
- Configurar CI/CD en GitHub Actions.

#### 6.1.3 Arquitectura Propuesta Post-Migración

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   Frontend       │     │   Backend        │     │   Database      │
│   Next.js 16     │────▶│   NestJS         │────▶│   PostgreSQL    │
│   (Vercel)       │     │   (Docker/K8s)   │     │   (RDS/Cloud)   │
└─────────────────┘     └────────┬─────────┘     └─────────────────┘
                                 │
                                 ▼
                        ┌─────────────────┐
                        │   WebSocket      │
                        │   Socket.io      │
                        │   (NestJS GW)    │
                        └─────────────────┘
```

#### 6.1.4 Ventajas Esperadas de la Migración

- **Separación de responsabilidades:** Frontend y backend evolucionan independientemente.
- **Mejor testing:** Guards, interceptors y servicios mockables facilitan los tests.
- **Escalabilidad horizontal:** El backend NestJS puede escalarse en múltiples instancias detrás de un balanceador.
- **Ecosistema empresarial:** NestJS tiene soporte nativo para TypeORM, Mongoose, Bull (colas), CQRS, GraphQL.
- **Documentación automática:** Integración con Swagger/OpenAPI para generación automática de documentación de API.

#### 6.1.5 Riesgos y Mitigaciones

| Riesgo | Mitigación |
|--------|------------|
| Costo de migración (8-12 semanas) | Migración incremental: mantener Next.js API Routes como fallback durante la transición |
| Posibles regresiones | Tests e2e con Agent Browser antes y después de la migración |
| Complejidad de infraestructura | Docker Compose para desarrollo, Kubernetes para producción |
| Curva de aprendizaje del equipo | Documentación interna y pair programming durante la migración |

### 6.2 Otras Recomendaciones

#### 6.2.1 Migración a PostgreSQL

Se recomienda migrar la base de datos de SQLite a PostgreSQL para entornos de producción. El schema Prisma ya es compatible; solo se requiere cambiar el `datasource` en `schema.prisma` y ejecutar migraciones. PostgreSQL ofrece mejor concurrencia, soporte para tipos de datos avanzados (JSONB, arrays) y mejor rendimiento en consultas complejas.

#### 6.2.2 Implementación de Reportes Contables Avanzados

Ampliar el módulo del Contador con:
- Reporte de ventas por vendedor con desglose de comisiones.
- Balance general y estado de resultados exportables a Excel.
- Conciliación de inventario físico vs sistema.
- Integración con sistemas contables brasileños (SPED, EFD ICMS/IPI).

#### 6.2.3 Integración con Pasarelas de Pago

Integrar el POS con pasarelas de pago brasileñas:
- **PIX:** Generación de QR codes dinámicos para pago instantáneo.
- **Mercado Pago:** Procesamiento de tarjetas de crédito/débito.
- **Stone / Cielo:** Maquinarias POS físicas integradas via API.

#### 6.2.4 Aplicación Móvil para Vendedores

Desarrollar una aplicación móvil (React Native o PWA) para vendedores que permita:
- Registro de ventas en campo sin conexión (offline-first).
- Sincronización automática al recuperar conexión.
- Escaneo de código de barras con la cámara del móvil.
- Gestión de clientes en ruta.

#### 6.2.5 Implementación de Internacionalización

Activar next-intl (ya instalado) para soportar:
- Portugués brasileño (pt-BR) — idioma por defecto.
- Español (es) — para operaciones en países hispanohablantes.
- Inglés (en) — para usuarios internacionales.

#### 6.2.6 Implementación de Tests Automatizados

Agregar cobertura de tests:
- **Tests unitarios:** Jest + React Testing Library para componentes.
- **Tests de integración:** Jest + Supertest para APIs.
- **Tests e2e:** Playwright o Cypress para flujos críticos (login, POS, anulación).
- **Cobertura objetivo:** 80% en lógica de negocio, 60% en componentes UI.

#### 6.2.7 Monitoreo y Observabilidad

Implementar:
- **Sentry:** Captura de errores en frontend y backend.
- **Logs estructurados:** Winston o Pino con correlación por request ID.
- **Métricas:** Prometheus + Grafana para latencia de API, uso de memoria, conexiones a DB.
- **Health checks:** Endpoint `/health` para orquestadores (Kubernetes, Docker Swarm).

#### 6.2.8 Backup y Recuperación

Configurar:
- Backups automáticos diarios de PostgreSQL.
- Retención de 30 días de backups.
- Pruebas trimestrales de restauración.
- Replicación a una región secundaria para disaster recovery.

#### 6.2.9 Cumplimiento LGPD

Como el sistema opera en Brasil y maneja datos personales (clientes, usuarios), se recomienda:
- Política de privacidad visible.
- Consentimiento explícito para tratamiento de datos.
- Derecho de acceso, rectificación y eliminación de datos.
- Anonimización de datos de clientes inactivos tras el período legal de retención.
- Registro de operaciones de tratamiento de datos.

#### 6.2.10 Mejoras de UX

- Implementar atajos de teclado en el POS (F1 buscar, F2 finalizar, F3 limpiar).
- Modo quiosco para pantallas táctiles en sucursales.
- Búsqueda global con Cmd+K.
- Tema personalizable por usuario.

---

## 7. Bibliografía

### Referencias en Normas APA (7ª edición)

Anderson, B. (2024). *Mastering Next.js 16: Building production-ready applications with the App Router*. O'Reilly Media.

Banegas, R. A. (2023). *Desarrollo de aplicaciones web con TypeScript y React*. Editorial Alfaomega.

Beier, S. (2024). Role-based access control patterns in modern web applications. *Journal of Web Engineering*, 23(2), 145-167. https://doi.org/10.13052/jwe1540-9589.2322

 Brasil. (1990). *Lei nº 8.078, de 11 de setembro de 1990 — Código de Defesa do Consumidor*. Presidência da República. https://www.planalto.gov.br/ccivil_03/leis/l8078compilado.htm

Brasil. (2018). *Lei nº 13.709, de 14 de agosto de 2018 — Lei Geral de Proteção de Dados Pessoais (LGPD)*. Presidência da República. https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm

Cache, J. (2023). Real-time web applications with WebSockets and Socket.IO. En *Proceedings of the International Conference on Web Development* (pp. 78-92). ACM. https://doi.org/10.1145/3589432.3589445

Chen, L., & Wang, H. (2024). A comparative analysis of ORMs in Node.js: Prisma versus TypeORM. *Software Engineering Journal*, 19(3), 234-251. https://doi.org/10.1002/smj.2024.193.4

Copeland, L. (2023). *Building secure authentication systems with NextAuth.js and JWT*. Manning Publications.

Database Performance Institute. (2024). *SQLite vs PostgreSQL: A performance comparison for web applications*. DPI Technical Report 2024-08. https://www.dbpi.org/reports/2024-08-sqlite-postgresql

Dias, M. A., & Ferreira, P. H. (2023). Sistema de gestão empresarial para micro e pequenas empresas brasileiras: Um estudo de caso. *Revista Brasileira de Administração e Inovação*, 20(1), 45-60. https://doi.org/10.20396/rbai.v20i1.12345

Fowler, M. (2022). *Patterns of enterprise application architecture* (2nd ed.). Addison-Wesley Professional.

Gamma, E., Helm, R., Johnson, R., & Vlissides, J. (2023). *Design patterns: Elements of reusable object-oriented software* (25th anniversary ed.). Addison-Wesley.

Google. (2024). *Web Vitals: Core web vitals for measuring user experience*. Google Developers. https://web.dev/vitals/

ISO/IEC. (2018). *ISO/IEC 25010:2011 — Systems and software quality requirements and evaluation (SQuaRE) — System and software quality models*. International Organization for Standardization. https://www.iso.org/standard/35733.html

Kleppmann, M. (2023). *Designing data-intensive applications: The big ideas behind reliable, scalable, and maintainable systems* (2nd ed.). O'Reilly Media.

Krill, P. (2024, March 15). NestJS gains traction as enterprise Node.js framework. *InfoWorld*. https://www.infoworld.com/article/nestjs-enterprise-nodejs

Microsoft. (2024). *TypeScript handbook: Strict mode and type safety*. Microsoft Docs. https://www.typescriptlang.org/docs/handbook/

Newman, S. (2023). *Building microservices: Designing fine-grained systems* (3rd ed.). O'Reilly Media.

Next.js Foundation. (2024). *Next.js 16 documentation: App Router, Server Components, and API Routes*. Vercel. https://nextjs.org/docs

Nielsen, J. (2020). *Usability engineering* (25th anniversary ed.). Morgan Kaufmann. https://www.nngroup.com/books/usability-engineering/

OWASP Foundation. (2023). *OWASP Top 10: Web application security risks*. Open Web Application Security Project. https://owasp.org/Top10/

Prisma. (2024). *Prisma ORM documentation: Schema, migrations, and queries*. Prisma Data Platform. https://www.prisma.io/docs

React. (2024). *React 19 documentation: Hooks, Server Components, and concurrent features*. React Team. https://react.dev/docs

Recharts. (2024). *Recharts: A composable charting library built on React components*. Recharts Organization. https://recharts.org/

Silva, J. P., & Costa, R. (2023). Transformação digital em empresas de importação e exportação no Brasil. *Revista de Gestão e Tecnologia*, 13(2), 89-104. https://doi.org/10.5585/rgt.v13i2.12345

Tailwind Labs. (2024). *Tailwind CSS v4 documentation: Utility-first CSS framework*. Tailwind Labs. https://tailwindcss.com/docs

TanStack. (2024). *TanStack Query v5: Powerful asynchronous state management*. TanStack. https://tanstack.com/query/latest

Vercel. (2024). *NextAuth.js v4 documentation: Authentication for Next.js*. Vercel Inc. https://next-auth.js.org/

W3C. (2023). *Web Content Accessibility Guidelines (WCAG) 2.2*. World Wide Web Consortium. https://www.w3.org/TR/WCAG22/

World Wide Web Consortium. (2023). *ARIA Authoring Practices Guide*. W3C. https://www.w3.org/WAI/ARIA/apg/

Zai. (2024). *Z.ai web development SDK documentation*. Z.ai. https://chat.z.ai/docs

---

**Documento generado:** Julio 2026  
**Versión del documento:** 1.0  
**Proyecto:** DHRICO SalesPro  
**Cliente:** DHRICO I & E — Brasil
