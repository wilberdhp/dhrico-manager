#!/usr/bin/env python3
"""Parte D: clases persistentes, ER, despliegue, componentes y Gantt."""
import subprocess
import os

import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt

OUT = '/home/z/my-project/scripts/diagramas'
FONT = 'DejaVu Sans'
COMMON = f'graph [fontname="{FONT}", bgcolor="white", pad=0.35, nodesep=0.55, ranksep=1.1]\n' \
         f'node [fontname="{FONT}"]\n' \
         f'edge [fontname="{FONT}", color="#64748B", penwidth=1.25]\n'


def esc(s):
    return s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;').replace('"', '&quot;')


def render(name, dot):
    path = os.path.join(OUT, name)
    dpath = path + '.dot'
    with open(dpath, 'w') as f:
        f.write(dot)
    subprocess.run(['dot', '-Tpng', dpath, '-o', path], check=True)
    print('OK', path)


def table_node(name, title, attrs, fill='#F0FDF4', border='#059669', key_marks=None):
    """Caja tipo clase persistente. key_marks: dict attr->'PK'/'FK'."""
    html = f'<TABLE BORDER="1" CELLBORDER="0" CELLSPACING="1" CELLPADDING="3" COLOR="{border}" BGCOLOR="{border}">'
    html += f'<TR><TD BGCOLOR="{fill}" ALIGN="CENTER"><FONT POINT-SIZE="12"><B>{esc(title)}</B></FONT></TD></TR>'
    for a in attrs:
        mark = ''
        if key_marks and a in key_marks:
            mark = f' <FONT POINT-SIZE="8">{key_marks[a]}</FONT>'
        html += f'<TR><TD BGCOLOR="white" ALIGN="LEFT"><FONT POINT-SIZE="9.5">{esc(a)}{mark}</FONT></TD></TR>'
    html += '</TABLE>'
    return f'  {name} [shape=plaintext, label=<{html}>]\n'


# ================================================= d23: clases persistentes
dot = 'digraph PERS {\n' + COMMON
dot += table_node('u', 'User', [
    'id : String (cuid)', 'name : String', 'email : String (único)',
    'passwordHash : String', 'role : UserRole', 'branchId : String?',
    'active : Boolean', 'approved : Boolean', 'failedLoginCount : Int',
    'lockedUntil : DateTime?', 'maxDiscountPct : Float',
    'lastLoginAt : DateTime?', 'lastLoginIp : String?',
])
dot += table_node('b', 'Branch', [
    'id : String (cuid)', 'name : String', 'code : String (único)',
    'address : String?', 'phone : String?', 'city : String?',
    'active : Boolean', 'openTime : String?', 'closeTime : String?',
])
dot += table_node('ct', 'Category', [
    'id : String (cuid)', 'name : String', 'slug : String (único)',
    'description : String?', 'parentId : String?', 'active : Boolean',
])
dot += table_node('p', 'Product', [
    'id : String (cuid)', 'sku : String (único)', 'barcode : String? (único)',
    'name : String', 'description : String?', 'costPrice : Float',
    'salePrice : Float', 'wholesalePrice : Float', 'minStock : Int',
    'maxStock : Int', 'currentStock : Int', 'active : Boolean',
    'allowNegative : Boolean', 'categoryId : String?', 'branchId : String?',
])
dot += table_node('cl', 'Customer', [
    'id : String (cuid)', 'name : String', 'email : String?',
    'phone : String?', 'type : CustomerType', 'docNumber : String?',
    'address : String?', 'notes : String?', 'ownerId : String?',
    'branchId : String?', 'active : Boolean',
])
dot += table_node('s', 'Sale', [
    'id : String (cuid)', 'invoiceNumber : String (único)',
    'customerId : String?', 'sellerId : String', 'branchId : String?',
    'subtotal : Float', 'discountPct : Float', 'discountAmount : Float',
    'taxPct : Float', 'taxAmount : Float', 'total : Float',
    'paymentMethod : PaymentMethod', 'status : SaleStatus',
    'notes : String?', 'cancelReason : String?', 'cancelledBy : String?',
])
dot += table_node('si', 'SaleItem', [
    'id : String (cuid)', 'saleId : String', 'productId : String',
    'productName : String', 'sku : String', 'quantity : Int',
    'unitPrice : Float', 'costPrice : Float', 'discountPct : Float',
    'totalPrice : Float',
])
dot += table_node('sm', 'StockMovement', [
    'id : String (cuid)', 'productId : String', 'type : MovementType',
    'quantity : Int', 'reason : String?', 'reference : String?',
    'userId : String?', 'branchId : String?',
])
dot += table_node('al', 'AuditLog', [
    'id : String (cuid)', 'userId : String?', 'action : AuditAction',
    'entity : String', 'entityId : String?', 'description : String',
    'ip : String?', 'userAgent : String?', 'metadata : String? (JSON)',
])
dot += table_node('st', 'Settings', [
    'id : String („singleton“)', 'companyName : String', 'legalName : String?',
    'taxId : String?', 'currency : String', 'currencySymbol : String',
    'defaultTaxPct : Float', 'invoicePrefix : String',
    'invoiceCounter : Int', 'allowNegativeStock : Boolean',
    'enforceWorkHours : Boolean', 'workStart : String?',
    'workEnd : String?', 'maxLoginAttempts : Int', 'lockMinutes : Int',
    'requireApproval : Boolean', 'lowStockAlerts : Boolean',
])
edges = [
    ('u', 'b', 'asignada a', 'N', '1'),
    ('u', 's', 'realiza', '1', 'N'),
    ('u', 'cl', 'posee', '1', 'N'),
    ('u', 'sm', 'registra', '1', 'N'),
    ('u', 'al', 'genera', '1', 'N'),
    ('b', 'p', 'almacena', '1', 'N'),
    ('b', 's', 'realiza', '1', 'N'),
    ('b', 'cl', 'atiende', '1', 'N'),
    ('ct', 'p', 'clasifica', '1', 'N'),
    ('ct', 'ct', 'subcategoría', '1', 'N'),
    ('p', 'si', 'se vende en', '1', 'N'),
    ('p', 'sm', 'registra', '1', 'N'),
    ('cl', 's', 'compra en', '1', 'N'),
    ('s', 'si', 'contiene', '1', 'N'),
]
for a, b_, lbl, m1, m2 in edges:
    dot += f'  {a} -> {b_} [label="  {lbl}  ", fontsize=9, fontcolor="#243447", ' \
           f'taillabel="{m1}", headlabel="{m2}", labeldistance=1.8, fontsize=10];\n'
dot += '}\n'
render('d23_persistentes.png', dot)

# ================================================= d24: ER
dot = 'digraph ER {\n' + COMMON + '  rankdir=LR;\n'
er_entities = {
    'u': ('USUARIO', ['id PK', 'nombre', 'correo (único)', 'contrasenaHash', 'rol',
                      'sucursalId FK', 'activo', 'aprobado', 'intentosFallidos',
                      'bloqueadoHasta', 'limiteDescuentoPct']),
    'b': ('SUCURSAL', ['id PK', 'nombre', 'código (único)', 'dirección', 'teléfono',
                       'ciudad', 'activa', 'horaApertura', 'horaCierre']),
    'ct': ('CATEGORIA', ['id PK', 'nombre', 'slug (único)', 'descripción',
                         'categoriaPadreId FK', 'activa']),
    'p': ('PRODUCTO', ['id PK', 'sku (único)', 'codigoBarras (único)', 'nombre',
                       'precioCosto', 'precioVarejo', 'precioAtacado', 'stockMinimo',
                       'stockMaximo', 'stockActual', 'activo', 'categoriaId FK', 'sucursalId FK']),
    'cl': ('CLIENTE', ['id PK', 'nombre', 'correo', 'teléfono', 'tipo',
                       'documento', 'dirección', 'propietarioId FK', 'sucursalId FK', 'activo']),
    's': ('VENTA', ['id PK', 'numeroFactura (único)', 'clienteId FK', 'vendedorId FK',
                    'sucursalId FK', 'subtotal', 'descuentoPct', 'descuentoValor',
                    'impuestoPct', 'impuestoValor', 'total', 'formaPago', 'estado',
                    'motivoAnulación']),
    'si': ('ITEM_VENTA', ['id PK', 'ventaId FK', 'productoId FK', 'nombreProducto',
                          'sku', 'cantidad', 'precioUnitario', 'precioCosto', 'total']),
    'sm': ('MOVIMIENTO_STOCK', ['id PK', 'productoId FK', 'tipo', 'cantidad',
                                'motivo', 'referencia', 'usuarioId FK', 'sucursalId FK']),
    'al': ('LOG_AUDITORIA', ['id PK', 'usuarioId FK', 'acción', 'entidad',
                             'entidadId', 'descripción', 'ip', 'agenteUsuario']),
    'st': ('CONFIGURACION', ['id PK', 'nombreEmpresa', 'razónSocial', 'CNPJ',
                             'moneda', 'prefijoFactura', 'contadorFactura',
                             'permiteStockNegativo', 'maxIntentosLogin', 'minutosBloqueo']),
}
for k, (title, attrs) in er_entities.items():
    dot += table_node(k, title, attrs, fill='#EFF6FF', border='#4C6EF5')
er_edges = [
    ('u', 'b', 'N : 1', 'trabaja en'),
    ('u', 's', '1 : N', 'vende'),
    ('u', 'cl', '1 : N', 'gestiona'),
    ('u', 'sm', '1 : N', 'registra'),
    ('u', 'al', '1 : N', 'produce'),
    ('b', 'p', '1 : N', 'almacena'),
    ('b', 's', '1 : N', 'sede de'),
    ('ct', 'p', '1 : N', 'agrupa'),
    ('ct', 'ct', '1 : N', 'subcategoría'),
    ('p', 'si', '1 : N', 'aparece en'),
    ('p', 'sm', '1 : N', 'afecta a'),
    ('cl', 's', '1 : N', 'compra'),
    ('s', 'si', '1 : N', 'compone'),
]
for a, b_, card, lbl in er_edges:
    dot += f'  {a} -> {b_} [label="{card}", fontsize=9.5, fontcolor="#243447", ' \
           f'taillabel="  {lbl}  ", labeldistance=2.2, fontsize=9];\n'
dot += '}\n'
render('d24_er.png', dot)

# ================================================= d25: despliegue
dot = 'digraph DEP {\n' + COMMON + '  rankdir=LR;\n  nodesep=0.7; ranksep=1.4;\n'
dot += '  cli [shape=box3d, style="filled", fillcolor="#E9EEF3", color="#4C6EF5", penwidth=1.6, '
dot += 'label=<<B>«device» Estación del cliente</B><BR/><FONT POINT-SIZE="10">Navegador web<BR/>(Chrome / Edge / Firefox)</FONT>>, fontsize=11, fontcolor="#243447"];\n'
dot += '  srv [shape=box3d, style="filled", fillcolor="#F0FDF4", color="#059669", penwidth=1.6, '
dot += 'label=<<B>«device» Servidor de aplicaciones</B><BR/><FONT POINT-SIZE="10">Node.js / Bun — Linux</FONT><BR/><BR/><B>DHRICO SalesPro (Next.js 16)</B><BR/><FONT POINT-SIZE="10">SSR + API Routes — puerto 3000<BR/>Prisma ORM — SQLite (db/custom.db)</FONT><BR/><BR/><B>Servidor de notificaciones</B><BR/><FONT POINT-SIZE="10">Socket.IO — WS :3003 / HTTP :3004</FONT><BR/><BR/><B>Caddy (proxy inverso)</B><BR/><FONT POINT-SIZE="10">puerto 81</FONT>>, fontsize=11, fontcolor="#243447"];\n'
dot += '  cli -> srv [label="  HTTPS / HTTP (HTML, JSON)  ", fontsize=10, fontcolor="#243447"];\n'
dot += '  srv -> cli [label="  WebSocket (notificações)  ", fontsize=10, fontcolor="#243447", dir=both, style=dashed];\n'
dot += '  adm [shape=box3d, style="filled", fillcolor="#FEF3C7", color="#D97706", penwidth=1.6, '
dot += 'label=<<B>«device» Terminal de administración</B><BR/><FONT POINT-SIZE="10">Navegador web (roles ADMIN /<BR/>SUPER_ADMIN)</FONT>>, fontsize=11, fontcolor="#243447"];\n'
dot += '  adm -> srv [label="  HTTPS  ", fontsize=10, fontcolor="#243447"];\n'
dot += '}\n'
render('d25_despliegue.png', dot)

# ================================================= d26: componentes
dot = 'digraph COMP {\n' + COMMON + '  rankdir=TB;\n  nodesep=0.7; ranksep=1.0;\n'
def comp(name, label, fill, border):
    return f'  {name} [shape=component, style="filled", fillcolor="{fill}", color="{border}", ' \
           f'penwidth=1.6, label=<{label}>, fontsize=11, fontcolor="#243447"]\n'

dot += comp('app', '<B>DHRICO SalesPro</B><BR/><FONT POINT-SIZE="9">aplicación Next.js 16<BR/>(frontend + backend)</FONT>', '#E9EEF3', '#4C6EF5')
dot += comp('shell', 'Shell de navegación<BR/><FONT POINT-SIZE="9">sidebar · topbar · module-router</FONT>', '#EFF6FF', '#4C6EF5')
dot += comp('mods', 'Módulos de negocio<BR/><FONT POINT-SIZE="9">dashboard · pos · products · categories ·<BR/>sales-history · customers · stock ·<BR/>users · settings · audit</FONT>', '#EFF6FF', '#4C6EF5')
dot += comp('routes', 'Route Handlers (API)<BR/><FONT POINT-SIZE="9">13 endpoints REST /api/*</FONT>', '#FEF3C7', '#D97706')
dot += comp('auth', 'NextAuth<BR/><FONT POINT-SIZE="9">autenticación por credenciales</FONT>', '#F5F3FF', '#7C3AED')
dot += comp('bc', 'bcryptjs<BR/><FONT POINT-SIZE="9">cifrado de contraseñas</FONT>', '#F5F3FF', '#7C3AED')
dot += comp('zod', 'Zod<BR/><FONT POINT-SIZE="9">validación de esquemas</FONT>', '#F5F3FF', '#7C3AED')
dot += comp('prisma', 'Prisma ORM<BR/><FONT POINT-SIZE="9">cliente tipado</FONT>', '#F0FDF4', '#059669')
dot += comp('sqlite', 'SQLite<BR/><FONT POINT-SIZE="9">db/custom.db</FONT>', '#F1F5F9', '#64748B')
dot += comp('query', 'TanStack Query<BR/><FONT POINT-SIZE="9">caché de datos en cliente</FONT>', '#F5F3FF', '#7C3AED')
dot += comp('ui', 'shadcn/ui + Tailwind<BR/><FONT POINT-SIZE="9">Radix UI · lucide-react</FONT>', '#F5F3FF', '#7C3AED')
dot += comp('charts', 'Recharts<BR/><FONT POINT-SIZE="9">gráficos del panel</FONT>', '#F5F3FF', '#7C3AED')
dot += comp('pdf', 'React-PDF<BR/><FONT POINT-SIZE="9">factura en PDF</FONT>', '#F5F3FF', '#7C3AED')
dot += comp('io', 'Socket.IO<BR/><FONT POINT-SIZE="9">notificaciones en tiempo real</FONT>', '#F5F3FF', '#7C3AED')
dot += comp('caddy', 'Caddy<BR/><FONT POINT-SIZE="9">proxy inverso</FONT>', '#F1F5F9', '#64748B')
dot += '  app -> shell [label="«use»", fontsize=9, fontcolor="#64748B"];\n'
dot += '  app -> mods [label="«use»", fontsize=9, fontcolor="#64748B"];\n'
dot += '  app -> routes [label="«use»", fontsize=9, fontcolor="#64748B"];\n'
dot += '  app -> query [label="«use»", fontsize=9, fontcolor="#64748B"];\n'
dot += '  app -> ui [label="«use»", fontsize=9, fontcolor="#64748B"];\n'
dot += '  routes -> auth [label="«use»", fontsize=9, fontcolor="#64748B"];\n'
dot += '  routes -> zod [label="«use»", fontsize=9, fontcolor="#64748B"];\n'
dot += '  auth -> bc [label="«use»", fontsize=9, fontcolor="#64748B"];\n'
dot += '  routes -> prisma [label="«use»", fontsize=9, fontcolor="#64748B"];\n'
dot += '  prisma -> sqlite [label="«use»", fontsize=9, fontcolor="#64748B", arrowhead=crow];\n'
dot += '  mods -> charts [label="«use»", fontsize=9, fontcolor="#64748B", constraint=false];\n'
dot += '  mods -> pdf [label="«use»", fontsize=9, fontcolor="#64748B", constraint=false];\n'
dot += '  app -> io [label="«use»", fontsize=9, fontcolor="#64748B", constraint=false];\n'
dot += '  caddy -> app [label="  proxy inverso (puerto 81)  ", fontsize=9.5, fontcolor="#243447"];\n'
dot += '}\n'
render('d26_componentes.png', dot)

# ================================================= d27: Gantt
plt.rcParams['font.family'] = 'DejaVu Sans'
tasks = [
    ('Análisis del negocio y requisitos', 1, 3, 0),
    ('Modelo de casos de uso del sistema', 3, 5, 0),
    ('Análisis y diseño (arquitectura, BD)', 5, 7, 1),
    ('Iteración 1: autenticación, usuarios y RBAC', 7, 9, 1),
    ('Iteración 2: productos, categorías y stock', 9, 11, 1),
    ('Iteración 3: POS, facturación e histórico', 10, 12, 1),
    ('Iteración 4: panel, notificaciones y auditoría', 12, 13, 1),
    ('Pruebas de unidad, integración y sistema', 13, 15, 2),
    ('Documentación y entrega (transición)', 15, 16, 2),
]
phase_colors = ['#4C6EF5', '#F59E0B', '#059669']
phase_names = ['Fase de Inicio', 'Fase de Elaboración', 'Fase de Construcción', 'Fase de Transición']

fig, ax = plt.subplots(figsize=(12, 5.2), constrained_layout=True)
for i, (name, start, end, ph) in enumerate(tasks):
    ax.barh(i, end - start, left=start, height=0.55, color=phase_colors[ph],
            alpha=0.85, edgecolor='white')
    ax.text(start + (end - start) / 2, i, name, ha='center', va='center',
            fontsize=8.6, color='white', fontweight='bold')
ax.set_yticks(range(len(tasks)))
ax.set_yticklabels([t[0] for t in tasks], fontsize=9.5)
ax.invert_yaxis()
ax.set_xlim(0, 17)
ax.set_xticks(range(0, 17, 1))
ax.set_xticklabels([f'S{i}' if i > 0 else '' for i in range(17)], fontsize=9)
ax.set_xlabel('Semanas del semestre (curso 2024)', fontsize=10.5)
ax.grid(axis='x', alpha=0.25, linestyle='--')
ax.spines[['top', 'right']].set_visible(False)

# fases como bandas de fondo
for x0, x1, c, name in [(0, 2.5, '#EFF6FF', 'Inicio'), (2.5, 7, '#FEF3C7', 'Elaboración'),
                        (7, 14.5, '#F0FDF4', 'Construcción'), (14.5, 16.5, '#F1F5F9', 'Transición')]:
    ax.axvspan(x0, x1, color=c, zorder=0)
    ax.text((x0 + x1) / 2, -0.85, name, ha='center', va='center', fontsize=10.5,
            fontweight='bold', color='#243447')
# hitos
milestones = [(2, 'H1: requisitos\naprobados'), (7, 'H2: arquitectura\nvalidada'),
              (14, 'H3: sistema\nintegrado'), (16, 'H4: entrega\ny defensa')]
for x, lbl in milestones:
    ax.plot(x, len(tasks) - 0.3, marker='D', markersize=9, color='#243447', clip_on=False)
    ax.text(x, len(tasks) - 0.02, lbl, ha='center', va='top', fontsize=8, color='#243447')
ax.set_ylim(len(tasks) - 0.25, -1.4)
fig.savefig(os.path.join(OUT, 'd27_gantt.png'), dpi=200, facecolor='white')
plt.close(fig)
print('OK', os.path.join(OUT, 'd27_gantt.png'))
print('Parte D completa')
