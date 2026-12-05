#!/usr/bin/env python3
"""Parte B: diagramas de clases del análisis (4 CU) y de comunicación (4 secciones)."""
import subprocess
import os

OUT = '/home/z/my-project/scripts/diagramas'
FONT = 'DejaVu Sans'
COMMON = f'graph [fontname="{FONT}", bgcolor="white", pad=0.35, nodesep=0.5, ranksep=0.9]\n' \
         f'node [fontname="{FONT}"]\n' \
         f'edge [fontname="{FONT}", color="#64748B", penwidth=1.25]\n'

STYLES = {
    'boundary': ('#FFF7ED', '#B45309'),
    'control': ('#FEF3C7', '#D97706'),
    'entity': ('#F0FDF4', '#059669'),
}


def esc(s):
    return s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;').replace('"', '&quot;')


def cls(name, kind, clsname, attrs=(), ops=()):
    fill, border = STYLES[kind]
    html = f'<TABLE BORDER="1" CELLBORDER="0" CELLSPACING="1" CELLPADDING="4" COLOR="{border}" BGCOLOR="{border}">'
    html += f'<TR><TD BGCOLOR="{fill}" ALIGN="CENTER"><FONT POINT-SIZE="10">«{kind}»</FONT><BR/>'
    html += f'<FONT POINT-SIZE="12"><B>{esc(clsname)}</B></FONT></TD></TR>'
    if attrs:
        rows = ''.join(f'<TR><TD BGCOLOR="white" ALIGN="LEFT"><FONT POINT-SIZE="9.5">{esc(a)}</FONT></TD></TR>' for a in attrs)
        html += rows
    else:
        html += '<TR><TD BGCOLOR="white" ALIGN="LEFT"><FONT POINT-SIZE="9.5"> </FONT></TD></TR>'
    if ops:
        rows = ''.join(f'<TR><TD BGCOLOR="white" ALIGN="LEFT"><FONT POINT-SIZE="9.5">{esc(o)}</FONT></TD></TR>' for o in ops)
        html += rows
    html += '</TABLE>'
    return f'  {name} [shape=plaintext, label=<{html}>]\n'


def render(name, dot):
    path = os.path.join(OUT, name)
    dpath = path + '.dot'
    with open(dpath, 'w') as f:
        f.write(dot)
    subprocess.run(['dot', '-Tpng', dpath, '-o', path], check=True)
    print('OK', path)


# ============================================ d07: análisis CU Autenticar usuario
dot = 'digraph A1 {\n' + COMMON + '  rankdir=LR;\n'
dot += cls('b', 'boundary', 'PantallaLogin', ops=[
    '+ preencherCredenciais()',
    '+ validarEntrada()',
    '+ autenticar(email, senha)',
])
dot += cls('c', 'control', 'ControladorAutenticación', ops=[
    '+ autenticar(credenciales)',
    '+ verificarEstado(usuario)',
    '+ compararSenha(hash)',
    '+ registrarIntentoFallido(email)',
    '+ bloquearCuenta(usuario)',
    '+ registrarAuditoría(evento)',
])
dot += cls('e1', 'entity', 'Usuario', attrs=[
    '- email',
    '- senhaHash (contraseña cifrada)',
    '- papel (rol)',
    '- ativo, aprovado',
    '- tentativasFalhidas',
    '- bloqueadoAte',
])
dot += cls('e2', 'entity', 'LogAuditoría', attrs=[
    '- ação',
    '- entidade, entityId',
    '- descrição',
    '- ip, agenteUsuário',
])
dot += '  b -> c [label="  solicita autenticación  ", fontsize=9.5, fontcolor="#243447"];\n'
dot += '  c -> e1 [label="  lee / actualiza  ", fontsize=9.5, fontcolor="#243447"];\n'
dot += '  c -> e2 [label="  crea  ", fontsize=9.5, fontcolor="#243447"];\n'
dot += '}\n'
render('d07_cls_analisis_autenticar.png', dot)

# ============================================ d08: análisis CU Registrar venta
dot = 'digraph A2 {\n' + COMMON + '  rankdir=TB;\n'
dot += cls('b', 'boundary', 'VistaPOS', ops=[
    '+ buscarProduto(termo)',
    '+ adicionarAoCarrinho(item)',
    '+ selecionarCliente(cliente)',
    '+ aplicarDesconto(pct)',
    '+ confirmarVenda()',
    '+ imprimirFactura(venda)',
])
dot += cls('c', 'control', 'ControladorVentas', ops=[
    '+ validarEsquema(dados)',
    '+ validarStock(itens)',
    '+ validarDesconto(limite)',
    '+ calcularTotais()',
    '+ gerarNúmeroFactura()',
    '+ registrarVenda(transação)',
])
dot += cls('v', 'entity', 'Venta', attrs=[
    '- numeroFactura',
    '- subtotal, desconto, total',
    '- formaPago, estado',
    '- vendedorId, clienteId',
    '- sucursalId',
])
dot += cls('i', 'entity', 'ItemVenta', attrs=[
    '- produtoNome, sku (instantáneo)',
    '- quantidade',
    '- preçoUnitário, preçoCusto',
    '- descontoPct, total',
])
dot += cls('p', 'entity', 'Produto', attrs=[
    '- sku, códigoBarras',
    '- nome',
    '- preçoCusto, varejo, atacado',
    '- existênciaAtual, mínimo, máximo',
    '- permiteNegativo',
])
dot += cls('m', 'entity', 'MovimientoStock', attrs=[
    '- tipo',
    '- quantidade',
    '- motivo, referência',
])
dot += cls('cf', 'entity', 'Configuração', attrs=[
    '- prefixoFactura, contador',
    '- permiteStockNegativo',
])
dot += cls('cl', 'entity', 'Cliente', attrs=[
    '- nome, tipo',
    '- documento',
])
dot += '  b -> c [label="  confirmarVenta()  ", fontsize=9.5, fontcolor="#243447"];\n'
dot += '  c -> v [label="  crea  ", fontsize=9.5, fontcolor="#243447"];\n'
dot += '  c -> p [label="  lee  ", fontsize=9.5, fontcolor="#243447"];\n'
dot += '  c -> cf [label="  lee  ", fontsize=9.5, fontcolor="#243447"];\n'
dot += '  c -> m [label="  crea  ", fontsize=9.5, fontcolor="#243447"];\n'
dot += '  v -> i [label="  1 *  ", arrowhead="diamond", penwidth=1.4, fontsize=10, fontcolor="#243447", taillabel="  contiene  ", labeldistance=2];\n'
dot += '  i -> p [label="  referencia  ", fontsize=9.5, fontcolor="#243447", taillabel="0..*  ", headlabel="  1", fontsize=9.5, labeldistance=2];\n'
dot += '  v -> cl [label="  0..1  ", fontsize=9.5, fontcolor="#243447", label="  emitida a  "];\n'
dot += '  v -> m [label="  genera  ", fontsize=9.5, fontcolor="#243447", taillabel="1", headlabel="1..*", fontsize=9.5, labeldistance=2];\n'
dot += '}\n'
render('d08_cls_analisis_venta.png', dot)

# ============================================ d09: análisis CU Gestionar productos
dot = 'digraph A3 {\n' + COMMON + '  rankdir=TB;\n'
dot += cls('b', 'boundary', 'VistaProdutos', ops=[
    '+ listar(filtros)',
    '+ buscar(termo)',
    '+ mostrarFormulário()',
    '+ confirmarEliminação()',
    '+ alternarEstado()',
])
dot += cls('c', 'control', 'ControladorProdutos', ops=[
    '+ criar(dados)',
    '+ atualizar(id, dados)',
    '+ desativar(id)',
    '+ excluirDefinitivo(id)',
    '+ validarSKU(sku)',
    '+ validarCódigoBarras(código)',
    '+ ocultarCusto(papel)',
])
dot += cls('p', 'entity', 'Produto', attrs=[
    '- sku, códigoBarras',
    '- nome, descrição',
    '- preçoCusto, varejo, atacado',
    '- existência, mínimo, máximo',
    '- ativo (eliminación lógica)',
    '- permiteNegativo',
])
dot += cls('ct', 'entity', 'Categoria', attrs=[
    '- nome, slug',
    '- descrição',
    '- ativo (activar/desactivar)',
    '- categoriaPai',
])
dot += cls('m', 'entity', 'MovimientoStock', attrs=[
    '- tipo, quantidade',
    '- motivo, referência',
])
dot += cls('l', 'entity', 'LogAuditoría', attrs=[
    '- ação, entidade',
    '- descrição, ip',
])
dot += '  b -> c [label="  gestionar  ", fontsize=9.5, fontcolor="#243447"];\n'
dot += '  c -> p [label="  CRUD  ", fontsize=9.5, fontcolor="#243447", taillabel="1", headlabel="0..*", fontsize=9.5, labeldistance=2];\n'
dot += '  p -> ct [label="  clasificado en  ", fontsize=9.5, fontcolor="#243447", taillabel="0..*", headlabel="0..1", fontsize=9.5, labeldistance=2];\n'
dot += '  ct -> ct [label="  subcategoría de  ", fontsize=9.5, fontcolor="#243447", taillabel="0..*", headlabel="0..1", fontsize=9.5, labeldistance=2, constraint=false];\n'
dot += '  p -> m [label="  registra  ", fontsize=9.5, fontcolor="#243447", taillabel="1", headlabel="0..*", fontsize=9.5, labeldistance=2];\n'
dot += '  c -> l [label="  crea  ", fontsize=9.5, fontcolor="#243447", constraint=false];\n'
dot += '}\n'
render('d09_cls_analisis_productos.png', dot)

# ============================================ d10: análisis CU Anular venta
dot = 'digraph A4 {\n' + COMMON + '  rankdir=TB;\n'
dot += cls('b', 'boundary', 'VistaDetalleVenda', ops=[
    '+ mostrarDetalle(venda)',
    '+ solicitarMotivo()',
    '+ anularVenda()',
    '+ imprimirFactura()',
    '+ baixarPDF()',
])
dot += cls('c', 'control', 'ControladorAnulación', ops=[
    '+ verificarPermissão(papel)',
    '+ validarEstado(venda)',
    '+ anular(motivo)',
    '+ restaurarStock(itens)',
    '+ emitirNotificação(evento)',
])
dot += cls('v', 'entity', 'Venta', attrs=[
    '- numeroFactura',
    '- estado (COMPLETADA/ANULADA)',
    '- motivoCancelamento',
    '- canceladaPor, canceladaEm',
])
dot += cls('p', 'entity', 'Produto', attrs=[
    '- existênciaAtual',
])
dot += cls('m', 'entity', 'MovimientoStock', attrs=[
    '- tipo: ANULACIÓN',
    '- quantidade, motivo',
])
dot += cls('l', 'entity', 'LogAuditoría', attrs=[
    '- ação: CANCEL_SALE',
    '- descrição, ip',
])
dot += '  b -> c [label="  solicitar anulación  ", fontsize=9.5, fontcolor="#243447"];\n'
dot += '  c -> v [label="  actualiza  ", fontsize=9.5, fontcolor="#243447"];\n'
dot += '  c -> p [label="  restaura stock  ", fontsize=9.5, fontcolor="#243447"];\n'
dot += '  c -> m [label="  crea  ", fontsize=9.5, fontcolor="#243447"];\n'
dot += '  c -> l [label="  crea  ", fontsize=9.5, fontcolor="#243447", constraint=false];\n'
dot += '  v -> m [label="  genera  ", fontsize=9.5, fontcolor="#243447", constraint=false];\n'
dot += '}\n'
render('d10_cls_analisis_anular.png', dot)

# ==================================================== Comunicación (4 secciones)
def obj(name, label, sub=''):
    inner = f'<U><B>{esc(label)}</B></U>'
    if sub:
        inner += f'<BR/><FONT POINT-SIZE="9">{esc(sub)}</FONT>'
    return f'  {name} [shape=plaintext, label=<' \
           f'<TABLE BORDER="1" CELLBORDER="0" CELLSPACING="0" CELLPADDING="5" COLOR="#4C6EF5"><TR>' \
           f'<TD BGCOLOR="#EFF6FF">{inner}</TD></TR></TABLE>>]\n'


def msg(dot_lines, a, b, label, num):
    dot_lines.append(f'  {a} -> {b} [label="{num}: {esc(label)}", fontsize=9.5, '
                     f'fontcolor="#243447", color="#4C6EF5"];\n')
    return dot_lines


# d11: Crear venta
dot = 'digraph CM1 {\n' + COMMON + '  rankdir=TB;\n  nodesep=0.6; ranksep=0.9;\n'
dot += obj('a', 'vendedor : Vendedor')
dot += obj('v', 'vista : VistaPOS')
dot += obj('c', 'control : ControladorVentas')
dot += obj('p', 'produto : Produto')
dot += obj('cf', 'conf : Configuração')
dot += obj('vd', 'novaVenda : Venda')
dot += obj('it', 'itens : ItemVenta', ' DH-007 x1, R$ 249,00')
dot += obj('m', 'mov : MovimentoStock')
lines = []
msg(lines, 'a', 'v', 'confirmarVenta(carrinho, pago)', '1')
msg(lines, 'v', 'c', 'POST /api/sales', '2')
msg(lines, 'c', 'p', 'findMany(itens) / validarStock()', '3')
msg(lines, 'c', 'cf', 'findUnique(configuração)', '4')
msg(lines, 'c', 'vd', 'create(venda) [transação]', '5')
msg(lines, 'vd', 'it', 'create(itens)', '6')
msg(lines, 'c', 'm', 'create(VENTA, -quantidades)', '7')
msg(lines, 'c', 'v', '201 {DH-000009, total}', '8')
msg(lines, 'v', 'a', 'factura A4 + confirmação', '9')
dot += ''.join(lines) + '}\n'
render('d11_com_venta_crear.png', dot)

# d12: Recuperar/Listar produtos
dot = 'digraph CM2 {\n' + COMMON + '  rankdir=TB;\n  nodesep=0.6; ranksep=0.9;\n'
dot += obj('a', 'usuário : Usuario')
dot += obj('v', 'vista : VistaProdutos')
dot += obj('c', 'control : ControladorProdutos')
dot += obj('p', 'produto : Produto')
dot += obj('ct', 'categoria : Categoria')
lines = []
msg(lines, 'a', 'v', 'buscar(„fone“)', '1')
msg(lines, 'v', 'c', 'GET /api/products?search=fone', '2')
msg(lines, 'c', 'p', 'findMany(nome, sku, códigoBarras)', '3')
msg(lines, 'c', 'ct', 'include (categoria)', '3.1')
msg(lines, 'p', 'c', 'produtos[]', '4')
msg(lines, 'c', 'v', '200 (sem preço de custo)', '5')
msg(lines, 'v', 'a', 'tabela de produtos', '6')
dot += ''.join(lines) + '}\n'
render('d12_com_productos_detalle.png', dot)

# d13: Atualizar usuário
dot = 'digraph CM3 {\n' + COMMON + '  rankdir=TB;\n  nodesep=0.6; ranksep=0.9;\n'
dot += obj('a', 'admin : Administrador')
dot += obj('v', 'vista : VistaUsuários')
dot += obj('c', 'control : ControladorUsuários')
dot += obj('u', 'usuário : Usuario')
dot += obj('l', 'log : LogAuditoría')
lines = []
msg(lines, 'a', 'v', 'editarUsuário(papel, limiteDesconto)', '1')
msg(lines, 'v', 'c', 'PUT /api/users', '2')
msg(lines, 'c', 'u', 'findUnique(atual)', '3')
msg(lines, 'c', 'u', 'update(dados)', '4')
msg(lines, 'c', 'l', 'create(ROLE_CHANGE)', '5')
msg(lines, 'c', 'v', '200 usuário atualizado', '6')
msg(lines, 'v', 'a', 'confirmação', '7')
dot += ''.join(lines) + '}\n'
render('d13_com_usuarios_actualizar.png', dot)

# d14: Anular venda
dot = 'digraph CM4 {\n' + COMMON + '  rankdir=TB;\n  nodesep=0.6; ranksep=0.9;\n'
dot += obj('a', 'admin : Administrador')
dot += obj('v', 'vista : VistaDetalleVenda')
dot += obj('c', 'control : ControladorAnulação')
dot += obj('vd', 'venda : Venta', ' DH-000008')
dot += obj('p', 'produto : Produto')
dot += obj('m', 'mov : MovimentoStock')
dot += obj('l', 'log : LogAuditoría')
lines = []
msg(lines, 'a', 'v', 'anular(motivo)', '1')
msg(lines, 'v', 'c', 'PATCH /api/sales', '2')
msg(lines, 'c', 'vd', 'findUnique(venda)', '3')
msg(lines, 'c', 'vd', 'update(ANULADA, motivo)', '4')
msg(lines, 'c', 'p', 'update(restaurar existência)', '5')
msg(lines, 'c', 'm', 'create(ANULACIÓN, +quantidades)', '6')
msg(lines, 'c', 'l', 'create(CANCEL_SALE)', '7')
msg(lines, 'c', 'v', '200 venda anulada', '8')
msg(lines, 'v', 'a', 'confirmação', '9')
dot += ''.join(lines) + '}\n'
render('d14_com_anular.png', dot)

print('Parte B completa')
