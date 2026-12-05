#!/usr/bin/env python3
"""Parte C: diagramas de clases del diseño (4 CU, clases reales del código)
y diagramas de secuencia (4 secciones, matplotlib)."""
import subprocess
import os
import sys

sys.path.insert(0, '/home/z/my-project/scripts')
from uml_mpl import draw_sequence, C_TEXT, C_GRAY

OUT = '/home/z/my-project/scripts/diagramas'
FONT = 'DejaVu Sans'
COMMON = f'graph [fontname="{FONT}", bgcolor="white", pad=0.35, nodesep=0.5, ranksep=1.0]\n' \
         f'node [fontname="{FONT}"]\n' \
         f'edge [fontname="{FONT}", color="#64748B", penwidth=1.25, arrowsize=0.75]\n'

STYLES = {
    'view': ('#E9EEF3', '#4C6EF5'),      # componentes React
    'api': ('#FEF3C7', '#D97706'),       # route handlers
    'lib': ('#FFF7ED', '#B45309'),       # librerías internas
    'ext': ('#F5F3FF', '#7C3AED'),       # externas / next-auth, zod
    'db': ('#F0FDF4', '#059669'),        # prisma / modelos
}


def esc(s):
    return s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;').replace('"', '&quot;')


def cls(name, kind, clsname, note, attrs=(), ops=()):
    fill, border = STYLES[kind]
    html = f'<TABLE BORDER="1" CELLBORDER="0" CELLSPACING="1" CELLPADDING="4" COLOR="{border}" BGCOLOR="{border}">'
    html += f'<TR><TD BGCOLOR="{fill}" ALIGN="CENTER"><FONT POINT-SIZE="9">{esc(note)}</FONT><BR/>'
    html += f'<FONT POINT-SIZE="12"><B>{esc(clsname)}</B></FONT></TD></TR>'
    if attrs:
        html += ''.join(f'<TR><TD BGCOLOR="white" ALIGN="LEFT"><FONT POINT-SIZE="9.5">{esc(a)}</FONT></TD></TR>' for a in attrs)
    if ops:
        html += ''.join(f'<TR><TD BGCOLOR="white" ALIGN="LEFT"><FONT POINT-SIZE="9.5">{esc(o)}</FONT></TD></TR>' for o in ops)
    html += '</TABLE>'
    return f'  {name} [shape=plaintext, label=<{html}>]\n'


def render(name, dot):
    path = os.path.join(OUT, name)
    dpath = path + '.dot'
    with open(dpath, 'w') as f:
        f.write(dot)
    subprocess.run(['dot', '-Tpng', dpath, '-o', path], check=True)
    print('OK', path)


# ============================================ d15: diseño CU Autenticar usuario
dot = 'digraph D1 {\n' + COMMON + '  rankdir=TB;\n'
dot += cls('ls', 'view', 'LoginScreen', 'componente React', ops=[
    '+ onSubmit(e: FormEvent)',
    '+ loginDemo(conta)',
    '- useState(email, senha)',
])
dot += cls('ao', 'ext', 'authOptions', 'lib/auth.ts (NextAuth)', ops=[
    '+ authorize(credentials)',
    '+ jwt({ token, user })',
    '+ session({ session, token })',
    '- verificarEstado(user)',
    '- registrarFalha(email)',
])
dot += cls('bc', 'ext', 'bcrypt', 'bcryptjs', ops=[
    '+ compare(senha, hash)',
])
dot += cls('db', 'db', 'db (PrismaClient)', 'lib/db.ts', ops=[
    '+ user.findUnique()',
    '+ user.update()',
    '+ auditLog.create()',
])
dot += cls('um', 'db', 'User', 'model Prisma', attrs=[
    '- email, passwordHash',
    '- role, branchId',
    '- active, approved',
    '- failedLoginCount, lockedUntil',
])
dot += cls('al', 'db', 'AuditLog', 'model Prisma', attrs=[
    '- action, entity, description',
    '- ip, userAgent',
])
dot += '  ls -> ao [label="  POST /api/auth/callback/credentials  ", fontsize=9, fontcolor="#243447", style=dashed];\n'
dot += '  ao -> bc [label="  compara hash  ", fontsize=9, fontcolor="#243447"];\n'
dot += '  ao -> db [label="  consulta  ", fontsize=9, fontcolor="#243447"];\n'
dot += '  db -> um [label="  ", style=dashed, arrowhead=vee];\n'
dot += '  db -> al [label="  ", style=dashed, arrowhead=vee];\n'
dot += '}\n'
render('d15_cls_diseno_autenticar.png', dot)

# ============================================ d16: diseño CU Registrar venta
dot = 'digraph D2 {\n' + COMMON + '  rankdir=TB;\n'
dot += cls('pm', 'view', 'PosModule', 'modules/pos.tsx (React)', ops=[
    '- cart: CartItem[]',
    '- customerId, discountPct',
    '- paymentMethod',
    '+ addToCart(product)',
    '+ confirmSale()',
    '+ printInvoice(sale)',
])
dot += cls('sc', 'ext', 'saleSchema', 'zod (sales/route.ts)', ops=[
    '+ parse(body)',
])
dot += cls('rh', 'api', 'POST(req)', 'api/sales/route.ts', ops=[
    '+ getServerSession()',
    '+ validarStock(products)',
    '+ validarDesconto(maxPct)',
    '+ gerarInvoiceNumber()',
    '+ db.$transaction(tx)',
])
dot += cls('db', 'db', 'db (PrismaClient)', 'lib/db.ts', ops=[
    '+ sale.create()',
    '+ saleItem.create()',
    '+ stockMovement.create()',
    '+ settings.update()',
    '+ product.findMany()',
])
dot += cls('ip', 'lib', 'invoice-print', 'lib/invoice-print.ts', ops=[
    '+ printInvoice(data)',
])
dot += cls('ipdf', 'lib', 'invoice-pdf', 'lib/invoice-pdf.ts', ops=[
    '+ downloadInvoicePdf(id)',
])
dot += cls('rt', 'lib', 'emitNotification', 'lib/realtime-server.ts', ops=[
    '+ emitNotification(evento)',
])
dot += '  pm -> rh [label="  fetch POST /api/sales  ", fontsize=9, fontcolor="#243447", style=dashed];\n'
dot += '  rh -> sc [label="  valida  ", fontsize=9, fontcolor="#243447"];\n'
dot += '  rh -> db [label="  transação  ", fontsize=9, fontcolor="#243447"];\n'
dot += '  rh -> rt [label="  new_sale  ", fontsize=9, fontcolor="#243447", style=dashed, constraint=false];\n'
dot += '  pm -> ip [label="  imprime A4  ", fontsize=9, fontcolor="#243447", style=dashed, constraint=false];\n'
dot += '  pm -> ipdf [label="  baixa PDF  ", fontsize=9, fontcolor="#243447", style=dashed, constraint=false];\n'
dot += '}\n'
render('d16_cls_diseno_venta.png', dot)

# ============================================ d17: diseño CU Gestionar productos
dot = 'digraph D3 {\n' + COMMON + '  rankdir=TB;\n'
dot += cls('pm', 'view', 'ProductsModule', 'modules/products.tsx (React)', ops=[
    "+ useQuery(['products', filtros])",
    '+ deleteMutation(id)',
    '+ ProductForm(dialog)',
    '- canEdit, canSeeCost',
])
dot += cls('ps', 'ext', 'productSchema', 'zod (products/route.ts)', ops=[
    '+ parse(body)',
])
dot += cls('g', 'api', 'GET(req)', 'api/products/route.ts', ops=[
    '+ findMany(filtros)',
    '+ ocultarCusto(se papel)',
])
dot += cls('p', 'api', 'POST / PUT / DELETE', 'api/products/route.ts', ops=[
    '+ validarSKU(sku)',
    '+ validarBarcode(código)',
    '+ desativar(id) [lógico]',
    '+ excluirDefinitivo(id)',
])
dot += cls('db', 'db', 'db (PrismaClient)', 'lib/db.ts', ops=[
    '+ product.findUnique()',
    '+ product.findMany()',
    '+ product.create()',
    '+ product.update()',
    '+ stockMovement.create()',
])
dot += cls('per', 'lib', 'permissions', 'lib/permissions.ts', ops=[
    '+ can(session, permissão)',
    '+ logAudit(evento)',
])
dot += '  pm -> g [label="  fetch GET /api/products  ", fontsize=9, fontcolor="#243447", style=dashed];\n'
dot += '  pm -> p [label="  POST/PUT/DELETE  ", fontsize=9, fontcolor="#243447", style=dashed];\n'
dot += '  p -> ps [label="  valida  ", fontsize=9, fontcolor="#243447"];\n'
dot += '  p -> db [label="  ", style=dashed, arrowhead=vee];\n'
dot += '  g -> db [label="  ", style=dashed, arrowhead=vee];\n'
dot += '  p -> per [label="  autoriza y audita  ", fontsize=9, fontcolor="#243447", constraint=false];\n'
dot += '}\n'
render('d17_cls_diseno_productos.png', dot)

# ============================================ d18: diseño CU Anular venta
dot = 'digraph D4 {\n' + COMMON + '  rankdir=TB;\n'
dot += cls('sh', 'view', 'SalesHistoryModule', 'modules/sales-history.tsx (React)', ops=[
    "+ useQuery(['sales', filtros])",
    '+ setViewing(sale)',
    '+ cancelMutation({id, motivo})',
    '+ printInvoice(sale)',
])
dot += cls('ph', 'api', 'PATCH(req)', 'api/sales/route.ts', ops=[
    '+ can(session, „saleCancel“)',
    '+ validarEstado(venda)',
    '+ db.$transaction(tx)',
    '+ restaurarStock(itens)',
])
dot += cls('db', 'db', 'db (PrismaClient)', 'lib/db.ts', ops=[
    '+ sale.findUnique()',
    '+ sale.update()',
    '+ product.update()',
    '+ stockMovement.create()',
    '+ auditLog.create()',
])
dot += cls('rt', 'lib', 'emitNotification', 'lib/realtime-server.ts', ops=[
    '+ emitNotification(evento)',
])
dot += cls('ip', 'lib', 'invoice-print', 'lib/invoice-print.ts', ops=[
    '+ printInvoice(data)',
])
dot += '  sh -> ph [label="  fetch PATCH /api/sales  ", fontsize=9, fontcolor="#243447", style=dashed];\n'
dot += '  ph -> db [label="  transação  ", fontsize=9, fontcolor="#243447"];\n'
dot += '  ph -> rt [label="  sale_cancelled  ", fontsize=9, fontcolor="#243447", style=dashed, constraint=false];\n'
dot += '  sh -> ip [label="  imprime A4  ", fontsize=9, fontcolor="#243447", style=dashed, constraint=false];\n'
dot += '}\n'
render('d18_cls_diseno_anular.png', dot)

# ==================================================== Secuencias (matplotlib)
# d19: Crear venta
draw_sequence(os.path.join(OUT, 'd19_sec_venta_crear.png'),
    'Sección Crear — CU Registrar venta (POS)',
    [('Vendedor', C_TEXT), ('PosModule', '#B45309'), ('POST /api/sales', '#D97706'),
     ('Prisma (db)', '#059669'), ('Notificaciones', '#7C3AED')],
    [(0, 1, 'confirmar venta (carrinho, pagamento)', 'call'),
     (1, 2, 'POST /api/sales {itens, desconto, pagamento}', 'call'),
     (2, 2, 'validar esquema Zod y sessão', 'self'),
     (2, 3, 'findMany(produtos) / findUnique(config)', 'call'),
     (3, 2, 'produtos + configuração', 'return'),
     (2, 2, 'validar stock e limite de desconto', 'self'),
     (2, 3, '$transaction: Sale, SaleItem, StockMovement, Settings', 'call'),
     (3, 2, 'venda DH-000009 criada', 'return'),
     (2, 4, "emit 'new_sale' (HTTP :3004)", 'call'),
     (2, 1, '201 {venda, invoiceNumber}', 'return'),
     (1, 0, 'factura A4 + confirmação', 'return')])

# d20: Listar productos
draw_sequence(os.path.join(OUT, 'd20_sec_productos_listar.png'),
    'Sección Recuperar — CU Gestionar productos',
    [('Usuario', C_TEXT), ('ProductsModule', '#B45309'), ('GET /api/products', '#D97706'),
     ('Prisma (db)', '#059669')],
    [(0, 1, 'buscar „fone“', 'call'),
     (1, 2, 'GET /api/products?search=fone', 'call'),
     (2, 2, 'verificar sessão e papel (viewCost)', 'self'),
     (2, 3, 'findMany(nome, sku, códigoBarras)', 'call'),
     (3, 2, 'produtos[]', 'return'),
     (2, 1, '200 (sem preço de custo se Vendedor)', 'return'),
     (1, 0, 'tabela de produtos', 'return')])

# d21: Atualizar usuário
draw_sequence(os.path.join(OUT, 'd21_sec_usuarios_atualizar.png'),
    'Sección Actualizar — CU Gestionar usuarios',
    [('Administrador', C_TEXT), ('UsersModule', '#B45309'), ('PUT /api/users', '#D97706'),
     ('Prisma (db)', '#059669')],
    [(0, 1, 'editar usuário (papel, limite)', 'call'),
     (1, 2, 'PUT /api/users {id, role, maxDiscountPct}', 'call'),
     (2, 2, 'verificar userManage / roleToSuperAdmin', 'self'),
     (2, 3, 'findUnique(usuario atual)', 'call'),
     (3, 2, 'usuario', 'return'),
     (2, 3, 'update(usuario)', 'call'),
     (2, 3, 'auditLog.create(ROLE_CHANGE)', 'call'),
     (2, 1, '200 usuario atualizado', 'return'),
     (1, 0, 'confirmação', 'return')])

# d22: Anular venda
draw_sequence(os.path.join(OUT, 'd22_sec_anular.png'),
    'Sección Anular — CU Anular venta',
    [('Administrador', C_TEXT), ('DetalleVenda', '#B45309'), ('PATCH /api/sales', '#D97706'),
     ('Prisma (db)', '#059669'), ('Notificaciones', '#7C3AED')],
    [(0, 1, 'anular DH-000008 (motivo)', 'call'),
     (1, 2, 'PATCH /api/sales {id, motivo}', 'call'),
     (2, 2, 'can(saleCancel) + validar estado', 'self'),
     (2, 3, 'findUnique(venda)', 'call'),
     (3, 2, 'venda COMPLETADA', 'return'),
     (2, 3, '$transaction: ANULADA + stock + movimento', 'call'),
     (2, 3, 'auditLog.create(CANCEL_SALE)', 'call'),
     (2, 4, "emit 'sale_cancelled'", 'call'),
     (2, 1, '200 venda anulada', 'return'),
     (1, 0, 'confirmação', 'return')])

print('Parte C completa')
