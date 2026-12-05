#!/usr/bin/env python3
"""Cálculo de Puntos por Casos de Uso (UCP, método de Karner) y de la
complejidad ciclomática (McCabe) de la función authorize() del sistema."""

# ============ 1. PUNTOS POR CASOS DE USO ============
# Actores del sistema (5 roles con GUI -> complejos, 3 puntos cada uno)
actores = [('SUPER_ADMIN', 'complejo'), ('ADMIN', 'complejo'), ('CONTADOR', 'complejo'),
           ('VENDEDOR', 'complejo'), ('ALMACENISTA', 'complejo')]
PUNTOS_ACTOR = {'simple': 1, 'medio': 2, 'complejo': 3}
uaw = sum(PUNTOS_ACTOR[t] for _, t in actores)
print('UAW (peso actores) =', uaw)

# Casos de uso clasificados por nº de transacciones / clases de análisis
# simple <= 3 transacciones (5 pts), medio 4-7 (10 pts), complejo > 7 (15 pts)
cus = [
    ('Autenticarse en el sistema', 'simple'),
    ('Consultar panel de indicadores', 'medio'),
    ('Recibir notificaciones en tiempo real', 'simple'),
    ('Registrar venta (POS)', 'complejo'),
    ('Verificar stock disponible', 'simple'),
    ('Actualizar inventario', 'simple'),
    ('Generar factura A4', 'medio'),
    ('Consultar histórico de ventas', 'medio'),
    ('Imprimir factura desde el detalle', 'simple'),
    ('Anular venta', 'complejo'),
    ('Gestionar productos', 'complejo'),
    ('Gestionar categorías', 'medio'),
    ('Registrar movimiento de stock', 'medio'),
    ('Gestionar clientes', 'medio'),
    ('Gestionar usuarios', 'complejo'),
    ('Gestionar configuración', 'medio'),
    ('Consultar auditoría', 'medio'),
]
PUNTOS_CU = {'simple': 5, 'medio': 10, 'complejo': 15}
n_simple = sum(1 for _, t in cus if t == 'simple')
n_medio = sum(1 for _, t in cus if t == 'medio')
n_complejo = sum(1 for _, t in cus if t == 'complejo')
uucw = sum(PUNTOS_CU[t] for _, t in cus)
print(f'CU: {n_simple} simples, {n_medio} medios, {n_complejo} complejos')
print('UUCW (peso casos de uso) =', uucw)
uucp = uaw + uucw
print('UUCP (sin ajustar) =', uucp)

# Factores técnicos (Karner): (peso, valoración 0-5)
tf = [
    ('T1 Sistema distribuido', 2.0, 2),
    ('T2 Objetivos de rendimiento', 1.0, 2),
    ('T3 Eficiencia del usuario final', 1.0, 4),
    ('T4 Procesamiento interno complejo', 1.0, 3),
    ('T5 Código reutilizable', 1.0, 2),
    ('T6 Fácil de instalar', 0.5, 3),
    ('T7 Fácil de usar', 0.5, 4),
    ('T8 Portable', 2.0, 2),
    ('T9 Fácil de modificar', 1.0, 3),
    ('T10 Concurrencia', 1.0, 2),
    ('T11 Seguridad', 1.0, 5),
    ('T12 Acceso de terceros', 1.0, 0),
    ('T13 Entrenamiento especial', 1.0, 1),
]
total_t = sum(w * v for _, w, v in tf)
tcf = 0.6 + 0.01 * total_t
print(f'Factor técnico total = {total_t}  ->  TCF = {tcf:.3f}')

# Factores ambientales (Karner): (peso, valoración 0-5)
ef = [
    ('E1 Familiaridad con el proyecto', 1.5, 3),
    ('E2 Experiencia en la aplicación', 0.5, 3),
    ('E3 Experiencia orientada a objetos', 1.0, 3),
    ('E4 Capacidad del analista principal', 0.5, 3),
    ('E5 Motivación', 1.0, 4),
    ('E6 Requisitos estables', 2.0, 3),
    ('E7 Personal a tiempo parcial', -1.0, 0),
    ('E8 Lenguaje de programación difícil', -1.0, 2),
]
total_e = sum(w * v for _, w, v in ef)
ecf = 1.4 - 0.03 * total_e
print(f'Factor ambiental total = {total_e}  ->  ECF = {ecf:.3f}')

ucp = uucp * tcf * ecf
print(f'UCP = {uucp} x {tcf:.3f} x {ecf:.3f} = {ucp:.1f} puntos de casos de uso')

for hpp in (15, 20, 28):
    horas = ucp * hpp
    print(f'  con {hpp} h/UCP: {horas:.0f} h = {horas/8:.0f} días-hombre de 8 h = {horas/8/22:.1f} meses de 22 días')

# ============ 2. MCCABE: authorize() de src/lib/auth.ts ============
# Nodos (sentencias/decisiones) y arcos del grafo de control de authorize()
# Condiciones: 1) credenciales vacías  2) usuario no encontrado
# 3) !approved  4) !active  5) locked  6) !valid (contraseña)
# 7) shouldLock  — además 2 bifurcaciones ternarias en las descripciones del log
# Grafo modelado: N nodos, E arcos
N = 0   # se calcula desde el código real a continuación

# Extrae la función authorize del código real y cuenta los puntos de decisión
src = open('/home/z/my-project/src/lib/auth.ts').read()
ini = src.index('async authorize(')
fin = src.index('return {', ini)
fn = src[ini:fin]

import re
n_if = len(re.findall(r'\bif\s*\(', fn))
n_and = fn.count('&&')
n_or = fn.count('||')
n_tern = len(re.findall(r'\?\s(?!:)', fn.replace('?.', '').replace('??', '')))
n_nullish = fn.count('??')
D = n_if + n_and + n_or + n_tern + n_nullish
C = D + 1
print(f'\nMcCabe authorize() (extraído del código real):')
print(f'  if = {n_if}, && = {n_and}, || = {n_or}, ternarios = {n_tern}, ?? = {n_nullish}')
print(f'  Decisiones D = {D}  ->  C = D + 1 = {C}')
print('  Caminos independientes =', C)

# ============ 3. Verificación de totales del cuerpo de la tesis ============
# horas estimadas (20 h/UCP) para el capítulo 3
print(f'\nEsfuerzo de referencia (20 h/UCP): {ucp*20:.0f} h')
