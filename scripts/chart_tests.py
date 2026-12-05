"""Gráfico: casos de prueba por módulo de la API (suite Vitest DHRICO SalesPro)."""
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import os

# Datos reales de la última ejecución (vitest green)
modulos = [
    ('Permisos RBAC', 26),
    ('Ventas (POS)', 29),
    ('Anulación de ventas', 8),
    ('Productos', 24),
    ('Autenticación', 10),
    ('Usuarios', 13),
    ('Clientes', 12),
    ('Categorías', 11),
    ('Movimientos de stock', 11),
    ('Auditoría y ajustes', 11),
]
modulos.sort(key=lambda x: x[1])
nombres = [m for m, _ in modulos]
valores = [v for _, v in modulos]

plt.rcParams['font.family'] = 'DejaVu Sans'
fig, ax = plt.subplots(figsize=(8.2, 4.6), constrained_layout=True)

# DM-1 darkened accent (#1B6B7A) para barras; total destacado
bars = ax.barh(nombres, valores, color='#1B6B7A', height=0.62)
for b, v in zip(bars, valores):
    ax.text(v + 0.4, b.get_y() + b.get_height() / 2, str(v),
            va='center', fontsize=10, color='#162235', fontweight='bold')

ax.set_xlabel('Casos de prueba', fontsize=10, color='#162235')
ax.set_title('Distribución de los 155 casos de prueba por módulo (10/10 archivos en verde)',
             fontsize=11, color='#162235', pad=10)
ax.set_xlim(0, max(valores) + 4)
ax.tick_params(axis='y', labelsize=9.5)
ax.tick_params(axis='x', labelsize=9)
for spine in ['top', 'right']:
    ax.spines[spine].set_visible(False)
ax.spines['left'].set_color('#C8DDE2')
ax.spines['bottom'].set_color('#C8DDE2')
ax.grid(axis='x', color='#EDF3F5', linewidth=0.8)
ax.set_axisbelow(True)

out = '/home/z/my-project/scripts/assets_tests'
os.makedirs(out, exist_ok=True)
path = os.path.join(out, 'chart_modulos.png')
fig.savefig(path, dpi=160)
print('OK', path, os.path.getsize(path))
