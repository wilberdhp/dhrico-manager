#!/usr/bin/env python3
"""Parte A: diagramas del modelo de negocio y del sistema (Graphviz).
d01 CUN, d02-d03 actividades, d04 objetos, d05 CU sistema, d06 paquetes."""
import subprocess
import os

OUT = '/home/z/my-project/scripts/diagramas'
ACTOR = os.path.join(OUT, 'actor.png')

FONT = 'DejaVu Sans'
COMMON = f'graph [fontname="{FONT}", bgcolor="white", pad=0.35, nodesep=0.45, ranksep=1.0]\n' \
         f'node [fontname="{FONT}"]\n' \
         f'edge [fontname="{FONT}", color="#64748B", penwidth=1.25]\n'


def uc_node(name, label):
    return f'  {name} [shape=ellipse, style="filled", fillcolor="#EFF6FF", color="#4C6EF5", ' \
           f'penwidth=1.5, label="{label}", fontcolor="#243447", fontsize=11]\n'


def actor_node(name, label):
    return f'  {name} [shape=plaintext, image="{ACTOR}", label="{label}", labelloc="b", ' \
           f'imagepos="tc", fontsize=12, fontcolor="#243447"]\n'


def render(name, dot):
    path = os.path.join(OUT, name)
    dpath = path + '.dot'
    with open(dpath, 'w') as f:
        f.write(dot)
    subprocess.run(['dot', '-Tpng', dpath, '-o', path], check=True)
    print('OK', path)


# ---------------------------------------------------------------- d01: CUN
dot = 'digraph CUN {\n' + COMMON + '  rankdir=LR;\n'
for n, l in [('cli', 'Cliente'), ('ven', 'Vendedor'), ('alm', 'Almacenista'),
             ('con', 'Contador'), ('adm', 'Administrador'), ('sad', 'Super\nAdministrador')]:
    dot += actor_node(n, l)
cuns = [
    ('c1', 'Comprar producto'),
    ('c2', 'Vender producto\\nal cliente'),
    ('c3', 'Abastecer y controlar\\nel inventario'),
    ('c4', 'Gestionar catálogo\\nde productos'),
    ('c5', 'Gestionar clientes'),
    ('c6', 'Analizar resultados\\nfinancieros'),
    ('c7', 'Gestionar personal\\ny configuración'),
    ('c8', 'Auditar operaciones\\ndel negocio'),
]
for n, l in cuns:
    dot += uc_node(n, l)
dot += '  cli -> c1 [arrowhead=none]\n  cli -> c2 [style=dashed, arrowhead=none, label="participa"]\n'
dot += '  ven -> c2 [arrowhead=none]\n  ven -> c5 [arrowhead=none]\n  alm -> c3 [arrowhead=none]\n'
# actores a la derecha (asociaciones trazadas desde el caso de uso)
dot += '  c6 -> con [arrowhead=none]\n  c4 -> adm [arrowhead=none]\n  c6 -> adm [arrowhead=none]\n'
dot += '  c7 -> adm [arrowhead=none]\n  c8 -> adm [arrowhead=none]\n'
# aristas invisibles para organizar los CUN en dos columnas
dot += '  c2 -> c6 [style=invis]\n  c3 -> c7 [style=invis]\n  c5 -> c8 [style=invis]\n'
# generalización de actores
dot += '  sad -> adm [arrowhead="empty", penwidth=1.4, color="#243447", ' \
       'label="es un", fontcolor="#243447", fontsize=10, constraint=false]\n'
dot += '}\n'
render('d01_cun.png', dot)

# ------------------------------------------------- d02: actividades vender (AS-IS)
def act_node(n, label, role):
    fills = {'ven': '#E9EEF3', 'alm': '#F0FDF4', 'cli': '#FEF2F2', 'sis': '#FEF3C7', 'con': '#F5F3FF'}
    borders = {'ven': '#4C6EF5', 'alm': '#059669', 'cli': '#B91C1C', 'sis': '#D97706', 'con': '#7C3AED'}
    return f'  {n} [shape=box, style="rounded,filled", fillcolor="{fills[role]}", ' \
           f'color="{borders[role]}", penwidth=1.5, label="{label}", fontcolor="#243447", fontsize=10.5]\n'


dot = 'digraph ACT1 {\n' + COMMON + '  rankdir=TB;\n  nodesep=0.5; ranksep=0.55;\n'
dot += '  i [shape=circle, style=filled, fillcolor="#243447", label="", width=0.18]\n'
dot += '  f [shape=doublecircle, style=filled, fillcolor="#243447", label="", width=0.22]\n'
dot += act_node('a1', 'Cliente selecciona\\nlos productos', 'cli')
dot += act_node('a2', 'Vendedor consulta la\\ndisponibilidad en el\\nregistro manual', 'ven')
dot += '  d1 [shape=diamond, style=filled, fillcolor="#FEF3C7", color="#D97706", ' \
       'penwidth=1.4, label="¿Disponible\\ny con stock?", fontsize=10]\n'
dot += act_node('a3', 'Ofrecer producto\\nalternativo al cliente', 'ven')
dot += act_node('a4', 'Vendedor calcula el total,\\naplica el descuento permitido\\ny cobra el pago', 'ven')
dot += act_node('a5', 'Vendedor emite la factura\\nmanual (papel)', 'ven')
dot += act_node('a6', 'Vendedor anota la venta\\nen el libro de ventas', 'ven')
dot += act_node('a7', 'Vendedor entrega los\\nproductos al cliente', 'ven')
dot += act_node('a8', 'Almacenista descuenta las\\nexistencias en el kardex', 'alm')
dot += act_node('a9', 'Almacenista verifica el\\nmínimo de stock', 'alm')
dot += '  d2 [shape=diamond, style=filled, fillcolor="#FEF3C7", color="#D97706", ' \
       'penwidth=1.4, label="¿Stock ≤\\nmínimo?", fontsize=10]\n'
dot += act_node('a10', 'Almacenista avisa a la\\nadministración para reponer', 'alm')
dot += '  i -> a1 -> a2 -> d1\n'
dot += '  d1 -> a3 [label="No"]\n  a3 -> f\n'
dot += '  d1 -> a4 [label="Sí"]\n'
dot += '  a4 -> a5 -> a6 -> a7 -> a8 -> a9 -> d2\n'
dot += '  d2 -> a10 [label="Sí"]\n  a10 -> f\n  d2 -> f [label="No"]\n'
dot += '}\n'
render('d02_act_vender.png', dot)

# ------------------------------------- d03: actividades inventario (AS-IS)
dot = 'digraph ACT2 {\n' + COMMON + '  rankdir=TB;\n  nodesep=0.5; ranksep=0.55;\n'
dot += '  i [shape=circle, style=filled, fillcolor="#243447", label="", width=0.18]\n'
dot += '  f [shape=doublecircle, style=filled, fillcolor="#243447", label="", width=0.22]\n'
dot += act_node('b1', 'Almacenista recibe la\\nmercancía del proveedor', 'alm')
dot += act_node('b2', 'Almacenista cuenta la\\nmercancía y la compara\\ncon la nota de compra', 'alm')
dot += '  e1 [shape=diamond, style=filled, fillcolor="#FEF3C7", color="#D97706", ' \
       'penwidth=1.4, label="¿Coincide\\nla cantidad?", fontsize=10]\n'
dot += act_node('b3', 'Informar la discrepancia\\nal administrador', 'alm')
dot += act_node('b4', 'Almacenista registra la\\nentrada en el kardex', 'alm')
dot += act_node('b5', 'Almacenista revisa las\\nexistencias de cada producto', 'alm')
dot += '  e2 [shape=diamond, style=filled, fillcolor="#FEF3C7", color="#D97706", ' \
       'penwidth=1.4, label="¿Stock ≤\\nmínimo?", fontsize=10]\n'
dot += act_node('b6', 'Almacenista informa a la\\nadministración la necesidad\\nde reposición', 'alm')
dot += act_node('b7', 'Contador valora y concilia\\nel inventario con las\\nventas del libro', 'con')
dot += '  i -> b1 -> b2 -> e1\n'
dot += '  e1 -> b3 [label="No"]\n  b3 -> f\n'
dot += '  e1 -> b4 [label="Sí"]\n'
dot += '  b4 -> b5 -> e2\n'
dot += '  e2 -> b6 [label="Sí"]\n  e2 -> b7 [label="No"]\n  b6 -> b7\n  b7 -> f\n'
dot += '}\n'
render('d03_act_inventario.png', dot)

# ---------------------------------------------------------------- d04: objetos
dot = 'digraph OBJ {\n' + COMMON
def obj_node(n, label):
    return f'  {n} [shape=plaintext, label=<{label}>]\n'

objs = {
    'o1': '<TABLE BORDER="0" CELLBORDER="1" CELLSPACING="0" CELLPADDING="4"><TR><TD><FONT POINT-SIZE="11"><U>carlos : Vendedor</U></FONT></TD></TR></TABLE>',
    'o2': '<TABLE BORDER="0" CELLBORDER="1" CELLSPACING="0" CELLPADDING="4"><TR><TD><FONT POINT-SIZE="11"><U>smartphone : Producto</U></FONT><BR/><FONT POINT-SIZE="9">sku = "DH-001"<BR/>precioVenta = R$ 1299,00<BR/>existencia = 29</FONT></TD></TR></TABLE>',
    'o3': '<TABLE BORDER="0" CELLBORDER="1" CELLSPACING="0" CELLPADDING="4"><TR><TD><FONT POINT-SIZE="11"><U>maria : Cliente</U></FONT><BR/><FONT POINT-SIZE="9">tipo = PESSOA_NATURAL</FONT></TD></TR></TABLE>',
    'o4': '<TABLE BORDER="0" CELLBORDER="1" CELLSPACING="0" CELLPADDING="4"><TR><TD><FONT POINT-SIZE="11"><U>notaDH001 : NotaDeVenta</U></FONT><BR/><FONT POINT-SIZE="9">total = R$ 1299,00<BR/>formaPago = EFECTIVO</FONT></TD></TR></TABLE>',
    'o5': '<TABLE BORDER="0" CELLBORDER="1" CELLSPACING="0" CELLPADDING="4"><TR><TD><FONT POINT-SIZE="11"><U>kardexAccesorios : RegistroStock</U></FONT><BR/><FONT POINT-SIZE="9">cantidad = -1<BR/>motivo = "Venta DH-000001"</FONT></TD></TR></TABLE>',
}
for k, v in objs.items():
    dot += obj_node(k, v)
dot += '  o1 -> o4 [label="  registra  ", fontsize=10, fontcolor="#243447"]\n'
dot += '  o4 -> o2 [label="  contiene  ", fontsize=10, fontcolor="#243447"]\n'
dot += '  o4 -> o3 [label="  emitida a  ", fontsize=10, fontcolor="#243447"]\n'
dot += '  o1 -> o5 [label="  actualiza  ", fontsize=10, fontcolor="#243447"]\n'
dot += '  o2 -> o5 [label="  descontado en  ", fontsize=10, fontcolor="#243447"]\n'
dot += '  { rank=same; o1; o4 }\n  { rank=same; o2; o3 }\n'
dot += '}\n'
render('d04_obj_vender.png', dot)

# ---------------------------------------------------------------- d05: CU sistema
dot = 'digraph CUS {\n' + COMMON + '  rankdir=LR;\n  nodesep=0.28; ranksep=1.15;\n'
for n, l in [('ven', 'Vendedor'), ('alm', 'Almacenista'), ('con', 'Contador'),
             ('adm', 'Administrador'), ('sad', 'Super\nAdministrador')]:
    dot += actor_node(n, l)
ucs = [
    ('u1', 'Autenticarse en\\nel sistema'),
    ('u2', 'Consultar panel de\\nindicadores'),
    ('u3', 'Recibir notificaciones\\nen tiempo real'),
    ('u4', 'Registrar venta (POS)'),
    ('u5', 'Verificar stock\\ndisponible'),
    ('u6', 'Actualizar\\ninventario'),
    ('u7', 'Generar factura A4'),
    ('u8', 'Consultar histórico\\nde ventas'),
    ('u9', 'Imprimir factura desde\\nel detalle'),
    ('u10', 'Anular venta'),
    ('u11', 'Gestionar productos'),
    ('u12', 'Gestionar categorías'),
    ('u13', 'Registrar movimiento\\nde stock'),
    ('u14', 'Gestionar clientes'),
    ('u15', 'Gestionar usuarios'),
    ('u16', 'Gestionar configuración'),
    ('u17', 'Consultar auditoría'),
]
for n, l in ucs:
    dot += uc_node(n, l)
dot += '  ven -> u1; ven -> u2; ven -> u3; ven -> u4; ven -> u8; ven -> u14;\n'
dot += '  alm -> u1; alm -> u2; alm -> u3; alm -> u11; alm -> u12; alm -> u13;\n'
dot += '  con -> u1; con -> u2; con -> u3; con -> u8;\n'
dot += '  adm -> u1; adm -> u2; adm -> u3; adm -> u4; adm -> u8; adm -> u10; adm -> u11; adm -> u12; adm -> u13; adm -> u14; adm -> u15; adm -> u16; adm -> u17;\n'
dot += '  sad -> adm [arrowhead="empty", penwidth=1.4, color="#243447", constraint=false];\n'
dot += '  u4 -> u5 [style=dashed, arrowhead="vee", label="«include»", fontsize=9, fontcolor="#64748B"];\n'
dot += '  u4 -> u6 [style=dashed, arrowhead="vee", label="«include»", fontsize=9, fontcolor="#64748B"];\n'
dot += '  u4 -> u7 [style=dashed, arrowhead="vee", label="«include»", fontsize=9, fontcolor="#64748B"];\n'
dot += '  u10 -> u6 [style=dashed, arrowhead="vee", label="«include»", fontsize=9, fontcolor="#64748B", constraint=false];\n'
dot += '  u9 -> u8 [style=dashed, arrowhead="vee", label="«extend»", fontsize=9, fontcolor="#64748B", dir=back, constraint=false];\n'
dot += '  u4 -> u17 [style=dashed, arrowhead="vee", label="«include»", fontsize=9, fontcolor="#64748B", constraint=false];\n'
dot += '}\n'
render('d05_cu_sistema.png', dot)

# ---------------------------------------------------------------- d06: paquetes
dot = 'digraph PKG {\n' + COMMON + '  rankdir=TB;\n  nodesep=0.6; ranksep=0.9;\n'
def pkg(name, label, fill, border):
    return f'  {name} [shape=folder, style="filled", fillcolor="{fill}", color="{border}", ' \
           f'penwidth=1.6, label=<{label}>, fontsize=11, fontcolor="#243447"]\n'

dot += pkg('p1', '<B>«package» Presentación</B><BR/><FONT POINT-SIZE="9.5">shell: app-shell, sidebar, topbar,<BR/>module-router, branch-context<BR/>modules: dashboard, pos, products, categories,<BR/>sales-history, customers, stock, users,<BR/>settings, audit<BR/>ui: componentes shadcn/ui</FONT>',
           '#E9EEF3', '#4C6EF5')
dot += pkg('p2', '<B>«package» API (Route Handlers)</B><BR/><FONT POINT-SIZE="9.5">auth, session, products, categories, sales,<BR/>customers, users, settings, audit,<BR/>stock-movements, branches, dashboard, seed</FONT>',
           '#FEF3C7', '#D97706')
dot += pkg('p3', '<B>«package» Infraestructura</B><BR/><FONT POINT-SIZE="9.5">lib: auth (NextAuth), db (Prisma),<BR/>permissions (RBAC + auditoría), utils, i18n</FONT>',
           '#F0FDF4', '#059669')
dot += pkg('p4', '<B>«package» Facturación</B><BR/><FONT POINT-SIZE="9.5">lib: invoice-print (HTML A4),<BR/>invoice-pdf (React-PDF)</FONT>',
           '#FFF7ED', '#B45309')
dot += pkg('p5', '<B>«package» Tiempo real</B><BR/><FONT POINT-SIZE="9.5">lib: realtime (cliente socket.io), realtime-server<BR/>mini-services/notifications (servidor)</FONT>',
           '#F5F3FF', '#7C3AED')
dot += pkg('p6', '<B>«package» Datos</B><BR/><FONT POINT-SIZE="9.5">prisma/schema.prisma<BR/>SQLite (db/custom.db)</FONT>',
           '#F1F5F9', '#64748B')
dot += '  p1 -> p2 [label="«use»  HTTP /api", fontsize=10, fontcolor="#243447"];\n'
dot += '  p1 -> p3 [label="«use»", fontsize=10, fontcolor="#243447"];\n'
dot += '  p1 -> p5 [label="«use»  WebSocket", fontsize=10, fontcolor="#243447", constraint=false];\n'
dot += '  p2 -> p3 [label="«use»", fontsize=10, fontcolor="#243447"];\n'
dot += '  p2 -> p4 [label="«use»", fontsize=10, fontcolor="#243448", constraint=false];\n'
dot += '  p2 -> p5 [label="«use»  HTTP :3004", fontsize=10, fontcolor="#243447", constraint=false];\n'
dot += '  p3 -> p6 [label="«use»  Prisma ORM", fontsize=10, fontcolor="#243447"];\n'
dot += '  { rank=same; p1; p5 }\n'
dot += '}\n'
render('d06_paquetes.png', dot)

print('Parte A completa')
