# 🇧🇷 DHRICO SalesPro

**Sistema de Gestión de Ventas e Inventarios Multiusuario para DHRICO I & E**

![Next.js](https://img.shields.io/badge/Next.js-16.1-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-4-06B6D4?logo=tailwindcss)
![Prisma](https://img.shields.io/badge/Prisma-6.11-2D3748?logo=prisma)
![NextAuth](https://img.shields.io/badge/NextAuth-4.24-black?logo=next.js)
![License](https://img.shields.io/badge/License-Proprietary-red)

> Aplicación web completa para la gestión de ventas, inventarios, clientes y usuarios de DHRICO Importação e Exportação, con control de acceso basado en 5 roles, notificaciones en tiempo real, facturas PDF profesionales y soporte multi-sucursal. Paleta de colores inspirada en la bandera de Brasil.

---

## 📋 Tabla de Contenidos

- [Descripción](#-descripción)
- [Características Principales](#-características-principales)
- [Stack Tecnológico](#-stack-tecnológico)
- [Roles y Permisos](#-roles-y-permisos)
- [Módulos del Sistema](#-módulos-del-sistema)
- [Instalación y Configuración](#-instalación-y-configuración)
- [Cuentas de Demostración](#-cuentas-de-demostración)
- [Arquitectura](#-arquitectura)
- [API Endpoints](#-api-endpoints)
- [Mini-servicio de Notificaciones](#-mini-servicio-de-notificaciones)
- [Paleta de Colores](#-paleta-de-colores)
- [Estructura del Proyecto](#-estructura-del-proyecto)
- [Scripts Disponibles](#-scripts-disponibles)
- [Licencia](#-licencia)

---

## 📝 Descripción

**DHRICO SalesPro** es un sistema ERP/CRM web diseñado específicamente para DHRICO I & E, empresa brasileña de importación y exportación. El sistema permite gestionar de manera centralizada y segura las operaciones comerciales de venta, inventario y clientes, con control granular de acceso según el rol del empleado, trazabilidad completa de operaciones y visibilidad gerencial en tiempo real.

El proyecto fue desarrollado con Next.js 16 (App Router), TypeScript estricto, TailwindCSS 4, Prisma ORM, NextAuth.js y un mini-servicio de notificaciones con WebSocket (socket.io). La interfaz utiliza la paleta de colores de la bandera brasileña (verde #009739, amarillo #FEDD00, azul #002776) y un layout profesional tipo dashboard que ocupa el 100% del viewport.

---

## ✨ Características Principales

### 🔐 Control de Acceso Basado en Roles (RBAC)
- 5 roles jerárquicos con permisos diferenciados
- Validación server-side en cada endpoint de la API
- Ocultamiento condicional de elementos en la UI
- Restricciones operativas (límite de descuento, control de precios, horario laboral)

### 📊 Dashboard Avanzado
- KPIs en tiempo real (ventas día/mes/año, ticket promedio, margen)
- 6 tipos de gráficos interactivos con Recharts
- Visibilidad diferenciada por rol
- Panel financiero avanzado para Contador (DRE, márgenes por categoría, comparativos)

### 🛒 Punto de Venta (POS) Ágil
- Búsqueda de productos por SKU, código de barras o nombre
- Carrito con descuentos por ítem y global
- Múltiples métodos de pago
- Generación automática de factura con número secuencial
- Validación de stock, límites de descuento y precios mínimos

### 📄 Facturas PDF Profesionales
- Generación server-side con @react-pdf/renderer
- Logotipo corporativo embebido como base64
- Layout A4 con branding completo de DHRICO
- Impresión directa vía HTML optimizado

### 🔔 Notificaciones en Tiempo Real
- WebSocket con socket.io (mini-servicio independiente)
- Alertas de stock bajo, nuevas ventas y anulaciones
- Bell con contador de no leídas e indicador de conexión
- Suscripción por sucursal

### 🏢 Soporte Multi-sucursal
- Selector dinámico en el topbar para Admin/Super Admin
- Filtrado automático en todos los módulos
- Persistencia en localStorage
- Vista consolidada "Todas as sucursais"

### 🛡️ Auditoría Completa
- Registro de IP, user-agent y metadata
- 12 tipos de acciones auditadas
- Exportable a CSV
- Eliminación restringida a Super Admin

### 🎨 Diseño Profesional
- Paleta inspirada en la bandera de Brasil
- Layout 100vh sin scroll del body
- Sidebar fijo + header fijo + scroll interno
- Modo claro y oscuro
- Responsive (mobile-first)

---

## 🛠️ Stack Tecnológico

| Categoría | Tecnología | Versión |
|-----------|------------|---------|
| **Framework** | Next.js (App Router) | 16.1.1 |
| **Lenguaje** | TypeScript | 5.x |
| **Estilos** | TailwindCSS | 4.x |
| **Componentes UI** | shadcn/ui (New York) | - |
| **Iconos** | Lucide React | 0.525 |
| **ORM** | Prisma | 6.11 |
| **Base de datos** | SQLite (esquema compatible con PostgreSQL) | - |
| **Autenticación** | NextAuth.js | 4.24 |
| **Hash de contraseñas** | bcryptjs | 3.0 |
| **Estado del servidor** | TanStack Query | 5.82 |
| **Gráficos** | Recharts | 2.15 |
| **PDF** | @react-pdf/renderer | 4.5 |
| **Validación** | Zod | 4.0 |
| **Formularios** | React Hook Form | 7.60 |
| **Notificaciones UI** | Sonner | 2.0 |
| **WebSocket** | socket.io + socket.io-client | 4.8 |
| **Runtime** | Bun | - |
| **Proxy** | Caddy | - |

---

## 👥 Roles y Permisos

El sistema implementa 5 roles jerárquicos con permisos diferenciados:

| Rol | Nivel | Descripción | Acceso |
|-----|-------|-------------|--------|
| **SUPER_ADMIN** | 1 | Control total | Todas las funcionalidades, hard delete, eliminar auditoría, elevar a Super Admin |
| **ADMIN** | 2 | Gestión completa | Usuarios, productos, clientes, ventas, configuración, reportes, auditoría |
| **CONTADOR** | 4 | Solo financiero | Dashboard financiero + histórico de ventas (sin POS, productos, clientes) |
| **VENDEDOR** | 4 | Punto de venta | POS, sus propias ventas/clientes, productos (sin costos), límite de descuento |
| **ALMACENISTA** | 4 | Inventario | Productos, categorías, movimientos (sin ventas ni clientes) |

### Restricciones Operativas Implementadas

- ✅ Vendedor no puede ver costos ni márgenes
- ✅ Vendedor no puede alterar precios de lista
- ✅ Vendedor respeta límite de descuento configurado
- ✅ Almacenista no tiene acceso a ventas ni clientes
- ✅ Contador no puede crear/editar productos ni ventas
- ✅ Solo Super Admin puede elevar a Super Admin
- ✅ Solo Super Admin/Admin pueden anular ventas
- ✅ Stock negativo bloqueado por defecto (configurable)
- ✅ Horario laboral opcional para vendedores
- ✅ Bloqueo de cuenta tras N intentos fallidos de login

---

## 📦 Módulos del Sistema

### 1. 📊 Dashboard
- KPIs: ventas día/mes/año, ticket promedio, margen, alertas de stock
- Gráficos: tendencia (área), top productos (barras), categorías (pie), vendedores (barras), pagos (donut)
- Panel financiero avanzado para Contador (DRE, márgenes por categoría, comparativo semanal)
- Dashboard específico para Almacenista (rotación de inventario, alertas)

### 2. 🛒 Punto de Venta (POS)
- Búsqueda en tiempo real por SKU/código de barras/nombre
- Carrito con ajuste de cantidades y descuentos
- Selección de cliente (existente o creación rápida)
- 4 métodos de pago (efectivo, tarjeta, transferencia, mixto)
- Ticket imprimible + descarga de factura PDF

### 3. 📦 Productos
- CRUD con SKU y código de barras únicos
- Precios: costo, venta, mayoreo
- Stock mínimo/máximo/actual
- Categorías anidadas
- Soft delete (hard delete solo Super Admin)
- Visibilidad de costos oculta para vendedores

### 4. 🗂️ Categorías
- CRUD con subcategorías anidadas
- Activar/desactivar (toggle)
- Hard delete restringido (solo Super Admin, sin productos asociados)
- Slug autogenerado

### 5. 🔄 Movimentação (Inventario)
- 6 tipos de movimiento: ENTRADA, SALIDA, AJUSTE, COMPRA, VENTA, ANULACIÓN
- Filtros por tipo
- Validación de stock negativo
- Alertas automáticas de stock bajo

### 6. 👤 Clientes
- CRUD con 4 tipos (Pessoa Natural, MIPYME, Empresa, TCP)
- Documento (NIT/CI/CNPJ/CPF)
- Visibilidad limitada para vendedores (solo sus clientes)
- Sin acceso para almacenistas

### 7. 📋 Histórico de Ventas
- Filtros: fecha, cliente, vendedor, método de pago, estado
- Detalle completo con items y totales
- Anulación con motivo (solo Admin/Super Admin)
- Imprimir factura (HTML) + Descargar PDF

### 8. 👥 Usuarios
- CRUD con asignación de rol y sucursal
- Límite de descuento por vendedor
- Aprobación manual de cuentas opcional
- Bloqueo/desbloqueo
- Visualización de último login y IP

### 9. ⚙️ Configuración
- Datos fiscales de la empresa (CNPJ, razón social)
- Moneda e impuestos
- Prefijo y contador de facturas
- Regras operacionais (stock negativo, horario laboral, aprobación de cuentas)
- Seguridad de login (intentos máximos, duración de bloqueo)

### 10. 🛡️ Auditoría
- 12 tipos de acciones registradas
- Filtros por acción, usuario, entidad, fecha
- Exportación a CSV
- Eliminación restringida (solo Super Admin)

---

## 🚀 Instalación y Configuración

### Prerrequisitos

- [Bun](https://bun.sh/) (runtime JavaScript)
- [Node.js](https://nodejs.org/) 18+ (para compatibilidad con algunas herramientas)

### Pasos de Instalación

1. **Clonar el repositorio:**
   ```bash
   git clone <repository-url>
   cd dhrico-salespro
   ```

2. **Instalar dependencias:**
   ```bash
   bun install
   ```

3. **Configurar variables de entorno:**
   ```bash
   # .env ya creado con:
   DATABASE_URL=file:/home/z/my-project/db/custom.db
   ```

4. **Inicializar la base de datos:**
   ```bash
   bun run db:push
   ```

5. **Cargar datos iniciales (seed):**
   ```bash
   # Desde la UI: botón "Criar dados iniciais (demo)" en la pantalla de login
   # O vía API:
   curl -X POST http://localhost:3000/api/seed
   ```

6. **Iniciar el servidor de desarrollo:**
   ```bash
   bun run dev
   ```

7. **Iniciar el mini-servicio de notificaciones (en otra terminal):**
   ```bash
   cd mini-services/notifications
   bun install
   bun run dev
   ```

8. **Abrir la aplicación:**
   ```
   http://localhost:3000
   ```

> **Nota:** El script `.zscripts/dev.sh` arranca automáticamente tanto el servidor Next.js como el mini-servicio de notificaciones al reiniciar el entorno.

---

## 🔑 Cuentas de Demostración

Tras ejecutar el seed, están disponibles las siguientes cuentas con contraseña única:

**Contraseña para todas:** `Dhrico2026!`

| Rol | Email | Nivel |
|-----|-------|-------|
| SUPER_ADMIN | `superadmin@dhrico.com.br` | 1 |
| ADMIN | `admin@dhrico.com.br` | 2 |
| CONTADOR | `contador@dhrico.com.br` | 4 |
| VENDEDOR | `vendedor@dhrico.com.br` | 4 |
| ALMACENISTA | `almacenista@dhrico.com.br` | 4 |

También hay un segundo vendedor: `ana@dhrico.com.br` (misma contraseña).

---

## 🏗️ Arquitectura

```
┌─────────────────────────────────────────────────────────┐
│                    Navegador (Cliente)                   │
│  ┌─────────────────────────────────────────────────────┐ │
│  │  Next.js Frontend (React 19 + TailwindCSS 4)        │ │
│  │  • AppShell (sidebar + topbar + main)               │ │
│  │  • 10 módulos funcionales                           │ │
│  │  • TanStack Query (caché de servidor)               │ │
│  │  • NextAuth (sesión JWT)                            │ │
│  └─────────────────────────────────────────────────────┘ │
└──────────────────────────┬──────────────────────────────┘
                           │ HTTP / WebSocket
                           ▼
┌─────────────────────────────────────────────────────────┐
│              Caddy (Proxy Inverso, puerto 81)            │
│  • Ruta /?XTransformPort=NNNN → localhost:NNNN           │
└──────────┬──────────────────────────────┬───────────────┘
           │                              │
           ▼                              ▼
┌─────────────────────┐        ┌─────────────────────────┐
│ Next.js (puerto 3000)│        │ Mini-servicio Notif.     │
│  • SSR Pages         │        │  • WS socket.io (3003)   │
│  • API Routes        │◀──────▶│  • REST emit (3004)      │
│  • Prisma Client     │  HTTP  │  • Bun runtime           │
│  • NextAuth          │        └─────────────────────────┘
│  • @react-pdf        │
└──────────┬───────────┘
           │
           ▼
┌─────────────────────┐
│ SQLite (file-based) │
│  • 15 modelos Prisma│
│  • Compatible con   │
│    PostgreSQL       │
└─────────────────────┘
```

---

## 📡 API Endpoints

### Autenticación
| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | `/api/auth/callback/credentials` | Login con email/password |
| GET | `/api/auth/session` | Sesión actual |
| GET | `/api/auth/csrf` | Token CSRF |

### Productos
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/products` | Listar (filtrable por search, categoryId, branchId) |
| POST | `/api/products` | Crear producto |
| PUT | `/api/products` | Actualizar producto |
| DELETE | `/api/products?id=...&hard=true` | Soft/hard delete |

### Categorías
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/categories` | Listar |
| POST | `/api/categories` | Crear |
| PUT | `/api/categories` | Actualizar |
| DELETE | `/api/categories?id=...&action=activate\|deactivate` | Toggle/eliminar |

### Clientes
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/customers` | Listar (filtrable) |
| POST | `/api/customers` | Crear |
| PUT | `/api/customers` | Actualizar |
| DELETE | `/api/customers?id=...` | Desactivar |

### Ventas
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/sales` | Listar (filtrable) |
| POST | `/api/sales` | Crear venta (POS) |
| PATCH | `/api/sales` | Anular venta |
| GET | `/api/sales/[id]/invoice` | Descargar factura PDF |

### Otros
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/dashboard` | KPIs y gráficos |
| GET/POST/PUT/DELETE | `/api/users` | CRUD de usuarios |
| GET/PUT | `/api/settings` | Configuración |
| GET/DELETE | `/api/audit` | Log de auditoría |
| GET/POST | `/api/stock-movements` | Movimientos de inventario |
| GET | `/api/branches` | Sucursales |
| POST | `/api/seed` | Datos iniciales |
| GET | `/api/session` | Sesión actual |

---

## 🔔 Mini-servicio de Notificaciones

El sistema incluye un mini-servicio independiente para notificaciones en tiempo real:

- **Ubicación:** `mini-services/notifications/`
- **Runtime:** Bun
- **Dependencia:** socket.io 4.8
- **Puerto WebSocket:** 3003 (path `/`)
- **Puerto REST:** 3004 (`POST /emit`, `GET /recent`, `GET /health`)

### Eventos Emitidos

| Tipo | Disparador | Nivel |
|------|------------|-------|
| `new_sale` | Venta registrada | success |
| `low_stock` | Stock ≤ mínimo tras venta/movimiento | warning |
| `sale_cancelled` | Venta anulada | error |

### Autoarranque

El script `.zscripts/dev.sh` detecta automáticamente los mini-servicios con `package.json` y script `dev` en `mini-services/` y los arranca al iniciar el entorno. Los logs se guardan en `.zscripts/mini-service-notifications.log`.

---

## 🎨 Paleta de Colores

La paleta está inspirada en la bandera de Brasil:

| Color | Hex | Uso |
|-------|-----|-----|
| 🟢 Verde bandera | `#009739` | Botones primarios, encabezados, íconos activos, sidebar-primary |
| 🟡 Amarillo dorado | `#FEDD00` | Alertas, resaltes, insignias, acentos, notificaciones |
| 🔵 Azul profundo | `#002776` | Texto principal, sidebar, botones secundarios, headers |
| ⚪ Blanco | `#FFFFFF` | Fondos de contenido, formularios |

### Clases Utilitarias Personalizadas

```css
.bg-br-flag      /* Bandera brasileña completa */
.bg-br-gradient  /* Gradiente verde → azul */
.bg-br-gradient-warm  /* Gradiente verde → amarillo */
.text-br-gradient     /* Texto con gradiente */
```

---

## 📁 Estructura del Proyecto

```
dhrico-salespro/
├── prisma/
│   └── schema.prisma              # Esquema de base de datos (15 modelos)
├── public/
│   ├── logo-dhrico.png            # Logotipo completo (1043×372)
│   └── logo-dhrico-mark.png       # Símbolo cuadrado (442×372)
├── src/
│   ├── app/
│   │   ├── api/                   # 15+ rutas de API REST
│   │   │   ├── auth/[...nextauth]/
│   │   │   ├── products/
│   │   │   ├── categories/
│   │   │   ├── customers/
│   │   │   ├── sales/
│   │   │   │   └── [id]/invoice/  # Generación de PDF
│   │   │   ├── users/
│   │   │   ├── settings/
│   │   │   ├── audit/
│   │   │   ├── dashboard/
│   │   │   ├── stock-movements/
│   │   │   ├── branches/
│   │   │   ├── session/
│   │   │   └── seed/
│   │   ├── globals.css            # Paleta brasileña + layout 100vh
│   │   ├── layout.tsx             # Root layout con providers
│   │   └── page.tsx               # AppShell (entry point)
│   ├── components/
│   │   ├── auth/
│   │   │   └── login-screen.tsx
│   │   ├── shell/
│   │   │   ├── app-shell.tsx      # Layout principal 100vh
│   │   │   ├── sidebar.tsx        # Sidebar fijo
│   │   │   ├── topbar.tsx         # Header fijo + selector sucursal
│   │   │   ├── module-router.tsx
│   │   │   ├── branch-context.tsx # Contexto multi-sucursal
│   │   │   └── notifications-bell.tsx
│   │   ├── modules/               # 10 módulos funcionales
│   │   │   ├── dashboard.tsx
│   │   │   ├── pos.tsx
│   │   │   ├── products.tsx
│   │   │   ├── categories.tsx
│   │   │   ├── customers.tsx
│   │   │   ├── sales-history.tsx
│   │   │   ├── stock.tsx
│   │   │   ├── users.tsx
│   │   │   ├── settings.tsx
│   │   │   └── audit.tsx
│   │   ├── providers.tsx          # SessionProvider + ThemeProvider + QueryClient
│   │   └── ui/                    # shadcn/ui components
│   └── lib/
│       ├── auth.ts                # NextAuth config
│       ├── db.ts                  # Prisma client
│       ├── permissions.ts         # Matriz de permisos RBAC
│       ├── invoice-print.ts       # Factura HTML imprimible
│       ├── invoice-pdf.ts         # Factura PDF (@react-pdf/renderer)
│       ├── realtime.ts            # Hook useNotifications (cliente)
│       ├── realtime-server.ts     # emitNotification (server-only)
│       └── i18n/
│           └── modules.ts         # Definición de módulos y roles
├── mini-services/
│   └── notifications/             # WebSocket + REST (Bun)
│       ├── index.ts
│       └── package.json
├── .zscripts/
│   └── dev.sh                     # Autoarranque de mini-servicios
├── Caddyfile                      # Configuración del proxy
├── package.json
├── tailwind.config.ts
├── tsconfig.json
└── README.md
```

---

## 📜 Scripts Disponibles

| Script | Comando | Descripción |
|--------|---------|-------------|
| `dev` | `bun run dev` | Inicia Next.js en puerto 3000 |
| `build` | `bun run build` | Build de producción |
| `start` | `bun run start` | Servidor de producción |
| `lint` | `bun run lint` | ESLint |
| `db:push` | `bun run db:push` | Sincroniza schema Prisma con DB |
| `db:generate` | `bun run db:generate` | Genera Prisma Client |
| `db:migrate` | `bun run db:migrate` | Crea migración |
| `db:reset` | `bun run db:reset` | Reset de DB |

### Mini-servicio de Notificaciones

```bash
cd mini-services/notifications
bun install
bun run dev    # Inicia en puertos 3003 (WS) y 3004 (REST)
```

---

## 🧪 Verificación del Sistema

El sistema fue verificado con:

- ✅ **ESLint:** 0 errores, 0 warnings
- ✅ **Agent Browser:** Pruebas end-to-end en desktop (1280×800) y mobile (390×844)
- ✅ **VLM (z-ai-web-dev-sdk):** Verificación visual de logotipos y layout
- ✅ **Pruebas de API:** Login, CRUD de productos, ventas, PDF, notificaciones en tiempo real

### Métricas Verificadas

- Layout 100vh: `document.body.scrollHeight === window.innerHeight` en todos los módulos
- PDF de factura: 26.8 KB con logotipo embebido, válido según `pdftotext`
- Notificaciones: entrega < 1 segundo desde el evento
- Lint: 0 errores en toda la base de código

---

## 🔒 Seguridad

### Medidas Implementadas

- ✅ Contraseñas hasheadas con bcrypt (salt rounds = 10)
- ✅ Sesiones JWT con expiración de 8 horas
- ✅ Validación de inputs con Zod en todas las APIs
- ✅ Verificación de sesión y rol en cada endpoint
- ✅ Cookies HttpOnly y SameSite=Lax
- ✅ Bloqueo de cuenta tras N intentos fallidos (configurable)
- ✅ Registro de IP y user-agent en login y operaciones críticas
- ✅ Soft delete por defecto (hard delete solo Super Admin)
- ✅ Anulación de ventas con motivo inmutable
- ✅ Restricción de precios para vendedores (no alteración de lista)

### Cumplimiento LGPD

El sistema maneja datos personales de clientes y usuarios. Para cumplimiento de la **Lei Geral de Proteção de Dados Pessoais (LGPD)** brasileña, se recomienda:

- Política de privacidad visible
- Consentimiento explícito para tratamiento de datos
- Derecho de acceso, rectificación y eliminación
- Anonimización de datos de clientes inactivos tras período legal

---

## 🚀 Despliegue

### Vercel (Frontend)

```bash
vercel --prod
```

### Docker (Backend + DB)

```dockerfile
# Dockerfile (ejemplo)
FROM oven/bun:1 as base
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .
RUN bun run build
EXPOSE 3000
CMD ["bun", "run", "start"]
```

### Variables de Entorno de Producción

```env
DATABASE_URL=postgresql://user:pass@host:5432/dhrico
NEXTAUTH_SECRET=tu-secreto-super-seguro
NEXTAUTH_URL=https://dhrico.com.br
```

---

## 📈 Roadmap Futuro

- [ ] Migración del backend a NestJS (ver informe técnico)
- [ ] Migración de SQLite a PostgreSQL
- [ ] Integración con PIX (pagos instantáneos brasileños)
- [ ] Aplicación móvil para vendedores (React Native / PWA)
- [ ] Internacionalización (pt-BR, es, en) con next-intl
- [ ] Tests automatizados (Jest + Playwright)
- [ ] Monitoreo con Sentry + Prometheus
- [ ] Reportes contables avanzados (SPED, EFD)
- [ ] App de escritorio para impresoras térmicas

---

## 👥 Créditos

**Cliente:** DHRICO Importação e Exportação Ltda. (Brasil)

**Desarrollado con:** Next.js, TypeScript, TailwindCSS, Prisma, NextAuth, Recharts, @react-pdf/renderer, socket.io, Bun

**Logotipo:** Propiedad de DHRICO I & E

---

## 📄 Licencia

**Propietaria — © 2026 DHRICO I & E**

Este software es propiedad exclusiva de DHRICO Importação e Exportação Ltda. Su uso, distribución o modificación está prohibido sin autorización expresa por escrito de la empresa.

---

## 📞 Soporte

Para soporte técnico o consultas sobre el sistema, contactar al equipo de desarrollo.

---

**🇧🇷 Orgulhosamente brasileiro — DHRICO SalesPro**
