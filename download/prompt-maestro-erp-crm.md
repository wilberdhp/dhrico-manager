# Prompt Maestro: Sistema ERP/CRM Multiusuario

> Prompt reutilizable para generar sistemas web completos tipo DHRICO SalesPro. Copia y pega en tu asistente de IA, reemplazando los valores entre `[corchetes]`.

---

## Prompt Completo

```
Crea una aplicación web de [TIPO DE SISTEMA: ej. gestión de ventas / inventarios / CRM / ERP] llamada "[NOMBRE DEL PROYECTO]" para la empresa [NOMBRE DE LA EMPRESA] de [PAÍS/SECTOR]. La aplicación debe desarrollarse con Next.js (App Router), TypeScript, TailwindCSS, Prisma ORM y [BASE DE DATOS: SQLite para dev / PostgreSQL para prod]. La paleta de colores debe estar inspirada en [REFERENCIA VISUAL: ej. bandera de Brasil / identidad corporativa de la empresa] y aplicarse de forma coherente en toda la interfaz.

## 1. Roles y niveles de acceso
Define [N] roles jerárquicos con sus permisos. Ejemplo:
- [Rol 1] (Nivel 1): Control total.
- [Rol 2] (Nivel 2): Gestión operativa completa.
- [Rol 3] (Nivel 4): Acceso limitado a su área.
- [Rol 4] (Nivel 4): Solo operaciones específicas.

Para cada rol, especifica:
- Qué módulos puede ver.
- Qué acciones puede realizar (crear/editar/eliminar/anular).
- Qué datos sensibles no puede ver (ej. costos, márgenes).
- Restricciones operativas (ej. límites de descuento, horario laboral).

## 2. Módulos principales
Enumera y describe los módulos del sistema. Para cada uno, especifica:
- Campos del modelo de datos.
- Relaciones con otros modelos.
- Reglas de validación (ej. campos únicos, formatos).
- Visibilidad por rol.
- Acciones especiales (ej. anulación con motivo, soft/hard delete).

## 3. Restricciones base por rol
Implementa en middleware y lógica de backend:
- Un [rol] no puede [acción prohibida].
- Un [rol] solo puede ver [datos filtrados].
- Un [rol] tiene límite configurable de [parámetro].
- Solo [rol superior] puede [acción crítica].
- Registro inmutable de [operaciones críticas].

## 4. Ideas adicionales de restricciones (para robustecer el sistema)
- Restricción de [entidad] por [rol]: un [rol] solo puede ver/gestionar los [entidades] que él mismo creó o que le fueron asignados.
- Límites por [sucursal/turno/zona]: si hay múltiples [unidades], el usuario solo ve datos de su [unidad] asignada.
- Restricción horaria: los [rol] solo pueden realizar [operación] dentro de un horario configurado.
- Control de [valores mínimos/máximos]: el sistema impide [operación] que viole un umbral, excepto con autorización especial.
- [Operación] prohibida por defecto: bloqueada salvo autorización del administrador.
- Modificación de [campo sensible]: los [rol] no pueden cambiar manualmente [campo]; solo [rol superior] puede.
- Acceso a reportes avanzados: [rol] no puede exportar la base completa de [entidad], solo datos agregados.
- Eliminación de [entidad con dependencias]: ningún rol puede eliminar físicamente si tiene [relaciones] asociadas. Solo se permite desactivar (soft delete). El [rol superior] puede eliminar definitivamente previa confirmación.
- Registro de IP y dispositivo: para auditoría, registrar dirección IP y agente de usuario en cada inicio de sesión y operación crítica.
- Aprobación de nuevas cuentas: un administrador debe aprobar manualmente las cuentas de nuevos usuarios antes de que puedan iniciar sesión.
- Límite de intentos de inicio de sesión: bloquear la cuenta temporalmente tras N intentos fallidos, notificando al administrador.

## 5. Paleta de colores
Usa los siguientes colores de referencia, aplicándolos con Tailwind:
- [Color primario]: [HEX] → [uso: ej. botones primarios, encabezados].
- [Color secundario]: [HEX] → [uso: ej. alertas, acentos].
- [Color terciario]: [HEX] → [uso: ej. texto principal, sidebar].
- [Color neutro]: [HEX] → [uso: ej. fondos, formularios].
- Complementarios: tonos neutros (grises) para bordes y superficies no interactivas. Asegura suficiente contraste en modos claro/oscuro.

## 6. Stack tecnológico
- Framework: Next.js 14+ con App Router.
- Estilos: TailwindCSS con diseño responsivo (mobile first). Componentes de Headless UI o Radix UI para accesibilidad.
- Lenguaje: TypeScript estricto.
- ORM: Prisma con [DB]. Definir esquemas con relaciones, índices y migraciones.
- Autenticación: NextAuth.js con proveedor de credenciales y JWT.
- Estado: React Query (TanStack Query) para fetching y caché.
- Validación: Zod para esquemas de formularios y API.
- Gráficos: Recharts o Chart.js para dashboards.
- PDF: @react-pdf/renderer para [documentos: ej. facturas, reportes].
- WebSocket: socket.io para notificaciones en tiempo real.
- Despliegue: Preparado para Vercel o Docker.

## 7. Consideraciones generales
- Middleware de Next.js para proteger rutas según el rol.
- API Routes seguras con verificación de rol en cada endpoint.
- Carga de imágenes optimizada con next/image.
- Internacionalización (i18n) preparada para [idiomas].
- Layout profesional: la aplicación debe ocupar siempre el 100% del viewport (100vh) sin scroll del body. Sidebar fijo, header fijo, área de contenido con scroll interno.
- Notificaciones en tiempo real para [eventos críticos: ej. stock bajo, nueva venta, alertas].
- Auditoría completa: registro de acciones críticas con IP, user-agent y metadata.
- Soporte multi-[sucursal/zona] con selector dinámico para administradores.

Entrega un proyecto inicial con:
1. Estructura de carpetas completa.
2. Configuración de Prisma con todos los modelos y relaciones.
3. Páginas base con layouts por rol.
4. Sistema de autenticación completo.
5. Seed con usuarios de prueba para cada rol.
6. Todos los módulos funcionales con CRUD.
7. Dashboard con KPIs y gráficos.
8. Generación de PDF para [documentos].
9. Notificaciones en tiempo real.
10. Documentación (README.md).
```

---

## Guía de Uso del Prompt

### 1. Personalización Obligatoria

Antes de usar el prompt, reemplaza TODOS los valores entre `[corchetes]`:

| Placeholder | Ejemplo | Descripción |
|-------------|---------|-------------|
| `[TIPO DE SISTEMA]` | "gestión de ventas e inventarios" / "CRM inmobiliario" / "sistema de citas médicas" | Tipo de aplicación a desarrollar |
| `[NOMBRE DEL PROYECTO]` | "DHRICO SalesPro" / "MediClinic" / "InmoPro" | Nombre comercial del sistema |
| `[NOMBRE DE LA EMPRESA]` | "DHRICO I & E" / "Clínica Vida" / "Inmobiliaria Pérez" | Cliente final |
| `[PAÍS/SECTOR]` | "Brasil / importación-exportación" / "México / salud" | Contexto geográfico y sectorial |
| `[BASE DE DATOS]` | "SQLite para dev / PostgreSQL para prod" | Motor de base de datos |
| `[REFERENCIA VISUAL]` | "bandera de Brasil" / "colores corporativos de la empresa" / "paleta minimalista azul-blanco" | Inspiración para la paleta |
| `[N]` | 3 / 4 / 5 / 7 | Número de roles |

### 2. Ejemplo de Personalización

**Caso: Sistema de Citas Médicas**

```
Crea una aplicación web de gestión de citas médicas llamada "MediClinic" para la empresa Clínica Vida Salud de México (sector salud). La aplicación debe desarrollarse con Next.js (App Router), TypeScript, TailwindCSS, Prisma ORM y PostgreSQL. La paleta de colores debe estar inspirada en colores médicos (blanco, azul claro, verde menta) y aplicarse de forma coherente.

## 1. Roles y niveles de acceso
- Super Administrador (Nivel 1): Control total.
- Administrador de Clínica (Nivel 2): Gestión de médicos, pacientes, citas, configuración.
- Médico (Nivel 4): Solo sus citas, sus pacientes, su agenda.
- Recepcionista (Nivel 4): Crear/editar citas, gestionar pacientes, sin acceso a historial médico completo.
- Paciente (Nivel 4): Ver sus citas, agendar nuevas, ver su historial.
```

### 3. Módulos Típicos por Tipo de Sistema

#### ERP / Ventas / Inventarios (como DHRICO SalesPro)
- Dashboard con KPIs
- Punto de Venta (POS)
- Productos / Categorías
- Clientes / Proveedores
- Histórico de Ventas
- Movimientos de Inventario
- Usuarios
- Configuración
- Auditoría
- Reportes

#### CRM
- Dashboard de oportunidades
- Contactos / Empresas
- Pipeline de ventas
- Actividades / Tareas
- Campañas de marketing
- Reportes de conversión

#### Sistema de Citas / Reservas
- Calendario interactivo
- Gestión de profesionales
- Gestión de pacientes/clientes
- Reservas / Cancelaciones
- Recordatorios automáticos
- Pagos

#### Sistema de Gestión Escolar
- Dashboard académico
- Estudiantes / Matrículas
- Profesores / Asignaturas
- Calificaciones / Asistencia
- Horarios
- Comunicación con padres

#### Sistema de Recursos Humanos
- Dashboard de personal
- Empleados / Contratos
- Nómina / Beneficios
- Vacaciones / Permisos
- Evaluaciones de desempeño
- Reclutamiento

### 4. Personalización de Restricciones

Las restricciones del **punto 4** del prompt son opcionales pero recomendadas. Selecciona las que apliquen a tu caso:

| Restricción | Aplica a | Ejemplo de uso |
|-------------|----------|----------------|
| Restricción de entidad por rol | CRM, Ventas, RRHH | Un vendedor solo ve sus propios leads |
| Límites por sucursal/turno/zona | Multi-sucursal, Salud, Retail | Un médico solo ve pacientes de su consultorio |
| Restricción horaria | Retail, Restaurante, Salud | POS bloqueado fuera de horario laboral |
| Control de valores mínimos/máximos | Ventas, Inventarios | No vender por debajo del costo |
| Operación prohibida por defecto | Inventarios, Finanzas | Stock negativo bloqueado |
| Modificación de campo sensible | Ventas, Precios | Vendedor no puede cambiar precios |
| Acceso a reportes avanzados | Finanzas, RRHH | Contador no puede exportar base de clientes |
| Eliminación con dependencias | Todos | No eliminar categoría con productos asociados |
| Registro de IP y dispositivo | Todos (auditoría) | Log de login con IP y user-agent |
| Aprobación de nuevas cuentas | Empresarial | Admin aprueba nuevos usuarios |
| Límite de intentos de login | Todos | Bloqueo tras 5 intentos fallidos |

### 5. Personalización de la Paleta

**Opción A: Bandera de un país**
```
- [País]: Brasil → Verde #009739, Amarillo #FEDD00, Azul #002776, Blanco #FFFFFF
- [País]: México → Verde #006847, Blanco #FFFFFF, Rojo #CE1126
- [País]: Argentina → Celeste #75AADB, Blanco #FFFFFF, Azul #74ACDF
- [País]: Colombia → Amarillo #FCD116, Azul #003893, Rojo #CE1126
```

**Opción B: Colores corporativos**
```
- Especifica los HEX de los colores de la marca del cliente
- Indica cuál es primario, secundario, acento
- Describe el uso de cada color
```

**Opción C: Paleta por sector**
```
- Salud: Blanco, Azul claro #E0F2FE, Verde menta #A7F3D0, Azul #0EA5E9
- Finanzas: Azul marino #1E3A8A, Dorado #F59E0B, Blanco, Gris #6B7280
- Tecnología: Negro #0F172A, Verde neón #10B981, Azul #3B82F6, Blanco
- Educación: Naranja #F97316, Azul #2563EB, Blanco, Amarillo #FBBF24
- Restaurante: Rojo #DC2626, Crema #FEF3C7, Marrón #78350F, Blanco
```

### 6. Stack Tecnológico — Variaciones

**Para proyectos pequeños/prototipos:**
- DB: SQLite (sin servidor)
- Sin WebSocket (solo polling)
- Sin PDF (solo HTML imprimible)

**Para proyectos medianos:**
- DB: PostgreSQL
- WebSocket: socket.io mini-service
- PDF: @react-pdf/renderer
- Auth: NextAuth con Credentials

**Para proyectos grandes/empresariales:**
- Backend separado: NestJS + PostgreSQL
- Frontend: Next.js (solo UI)
- WebSocket: NestJS Gateway
- Auth: JWT personalizado + refresh tokens
- Colas: Bull (Redis) para tareas asíncronas
- Search: Elasticsearch para búsqueda avanzada
- Cache: Redis para caché de consultas

### 7. Consideraciones Adicionales Recomendadas

Añade estas líneas al prompt si tu proyecto las requiere:

```
## Consideraciones adicionales
- Generación de [documentos: facturas / reportes / certificados] en PDF con logotipo corporativo embebido.
- Notificaciones por email para [eventos: nueva cuenta / recuperación de contraseña / alertas].
- Exportación de reportes a Excel/CSV.
- Búsqueda global con atajo de teclado (Cmd+K).
- Modo offline para [módulo: ej. POS en campo].
- Integración con [servicio externo: pasarela de pago / API de envío / sistema contable].
- Cumplimiento de [normativa: LGPD / GDPR / HIPAA / PCI-DSS].
- Soporte para [dispositivos: tablets / impresoras térmicas / escáneres de código de barras].
- Multi-idioma: [idiomas: pt-BR, es, en].
- Multi-moneda: [monedas: BRL, USD, EUR].
- Backup automático de la base de datos.
- Logs estructurados para monitoreo.
```

---

## Ejemplo Completo: Sistema de Gestión Escolar

```
Crea una aplicación web de gestión escolar llamada "EduManage" para la empresa Colegio San Patricio de Colombia (sector educación). La aplicación debe desarrollarse con Next.js (App Router), TypeScript, TailwindCSS, Prisma ORM y PostgreSQL. La paleta de colores debe estar inspirada en la bandera de Colombia (amarillo #FCD116, azul #003893, rojo #CE1126) pero suavizada para uso educativo (amarillo dorado, azul profundo, rojo coral) y aplicarse de forma coherente.

## 1. Roles y niveles de acceso
- Rector (Nivel 1): Control total, configuración crítica, eliminación definitiva.
- Coordinador Académico (Nivel 2): Gestión de profesores, asignaturas, horarios, reportes.
- Profesor (Nivel 4): Solo sus asignaturas, sus estudiantes, calificaciones, asistencia.
- Estudiante (Nivel 4): Ver sus notas, asistencia, horario, tareas.
- Padre de Familia (Nivel 4): Ver el rendimiento de sus hijos, asistencias, comunicados.

## 2. Módulos principales
- Dashboard académico con KPIs por rol
- Estudiantes (matrículas, datos, acudientes)
- Profesores (contratos, asignaturas, disponibilidad)
- Asignaturas (planes de estudio, syllabus)
- Horarios (generación automática de conflictos)
- Calificaciones (parciales, definitivas, recuperación)
- Asistencia (registro diario, justificaciones)
- Tareas / Actividades (entregas, retroalimentación)
- Comunicados (envío masivo a padres)
- Reportes (boletines, certificados, estadísticas)

## 3. Restricciones base por rol
- Un profesor solo puede ver y calificar a los estudiantes de sus asignaturas.
- Un estudiante solo puede ver sus propias notas y asistencia.
- Un padre solo puede ver la información de sus hijos matriculados.
- Solo el Coordinador puede modificar horarios; los profesores solo pueden solicitar cambios.
- Las calificaciones, una vez publicadas, no pueden modificarse sin autorización del Coordinador (con motivo registrado).
- Solo el Rector puede eliminar registros de estudiantes (hard delete); el Coordinador solo puede inactivar matrículas.

## 4. Restricciones adicionales
- Registro de IP y dispositivo para auditoría de cambios de calificaciones.
- Aprobación de matrículas: el Coordinador debe aprobar antes de que el estudiante pueda ingresar al sistema.
- Límite de intentos de login (5 intentos / 15 min de bloqueo).
- Restricción horaria: los profesores solo pueden registrar asistencia durante la hora de clase.

## 5. Paleta de colores
- Amarillo dorado: #FCD116 → acentos, badges, notificaciones.
- Azul profundo: #003893 → sidebar, headers, botones primarios.
- Rojo coral: #E63946 → alertas, errores, acciones destructivas.
- Blanco: #FFFFFF → fondos, formularios.
- Grises: #6B7280 → texto secundario, bordes.

## 6. Stack tecnológico
[stack estándar del prompt]

## 7. Consideraciones generales
- Generación de boletines y certificados en PDF con logotipo del colegio.
- Notificaciones por email para: nueva matrícula, calificaciones publicadas, ausencias.
- Exportación de listados a Excel.
- Cumplimiento de la Ley 1581 de 2012 (protección de datos personales en Colombia).
- Multi-idioma: español (por defecto), inglés.
- Layout 100vh con sidebar fijo y header fijo.

Entrega un proyecto inicial con:
[lista de entregables del prompt base]
```

---

## Consejos para Mejores Resultados

### 1. Sé Específico en los Roles
Cuanto más detallado el rol, mejor el sistema de permisos:
```
❌ "Vendedor (Nivel 4): operaciones de venta"
✅ "Vendedor (Nivel 4): registro de ventas, gestión básica de clientes (crear y editar solo los propios), consulta de productos y precios, aplicación de descuentos hasta un límite configurado por el administrador. Sin acceso a reportes financieros ni a inventario (solo lectura parcial de existencias)."
```

### 2. Cuantifica los Módulos
Indica cuántos módulos y cuáles, para que la IA no omita ninguno:
```
✅ "Implementa 10 módulos: Dashboard, POS, Productos, Categorías, Movimentação, Clientes, Histórico de Ventas, Usuarios, Configuración, Auditoría."
```

### 3. Especifica el Layout
Para evitar problemas de scroll y layout:
```
✅ "Layout profesional: la aplicación debe ocupar siempre el 100% del viewport (100vh) sin scroll del body. Sidebar fijo a la izquierda, header fijo arriba, área de contenido con scroll interno."
```

### 4. Pide Verificación
Para asegurar que funcione:
```
✅ "Tras implementar, verifica con pruebas end-to-end que:
- El login funciona para cada rol.
- Cada rol solo ve sus módulos permitidos.
- El layout no tiene scroll del body.
- El PDF se genera correctamente.
- Las notificaciones en tiempo real funcionan."
```

### 5. Solicita Documentación
```
✅ "Entrega también:
- README.md con instrucciones de instalación.
- Seed con usuarios de prueba para cada rol.
- Comentarios en el código explicando la lógica de permisos."
```

### 6. Controla el Alcance
Para proyectos grandes, divide en fases:
```
✅ "Fase 1: Estructura, auth, dashboard, un módulo CRUD.
Fase 2: Resto de módulos CRUD.
Fase 3: PDF, notificaciones tiempo real.
Fase 4: Dashboard avanzado, reportes."
```

---

## Plantilla Mínima (Versión Corta)

Si necesitas un prompt más corto para proyectos simples:

```
Crea una aplicación web [TIPO] llamada "[NOMBRE]" para [EMPRESA] de [PAÍS].
Stack: Next.js + TypeScript + TailwindCSS + Prisma + NextAuth + [DB].
Paleta: [COLORES].

Roles: [lista de roles con permisos].

Módulos: [lista de módulos con campos principales].

Restricciones clave:
- [restricción 1]
- [restricción 2]
- [restricción 3]

Requisitos:
- Layout 100vh (sidebar fijo, header fijo, scroll interno).
- Responsive mobile-first.
- Auditoría con IP y user-agent.
- [características especiales: PDF / WebSocket / i18n].

Entrega: estructura completa, auth funcional, seed con datos de prueba, README.md.
```

---

## Checklist Post-Generación

Después de que la IA genere el proyecto, verifica:

- [ ] Estructura de carpetas completa
- [ ] `prisma/schema.prisma` con todos los modelos y relaciones
- [ ] Migración de DB ejecutada (`db:push`)
- [ ] Sistema de autenticación funcional (login/logout)
- [ ] Middleware de protección de rutas por rol
- [ ] Validación de permisos en cada API endpoint
- [ ] Layout 100vh sin scroll del body
- [ ] Sidebar fijo con scroll interno
- [ ] Header fijo
- [ ] Responsive en mobile y desktop
- [ ] Seed con usuarios para cada rol
- [ ] Datos de prueba (productos, clientes, etc.)
- [ ] Dashboard con KPIs y al menos 3 gráficos
- [ ] CRUD completo en al menos un módulo
- [ ] Generación de PDF (si se solicitó)
- [ ] Notificaciones en tiempo real (si se solicitó)
- [ ] Lint sin errores
- [ ] README.md con instrucciones
- [ ] Pruebas end-to-end con navegador

---

**💡 Tip:** Guarda este prompt como plantilla y reutilízalo para futuros proyectos. Cada sistema que generes será consistente en calidad, estructura y características, independientemente del dominio (ventas, salud, educación, RRHH, etc.).
