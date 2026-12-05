#!/usr/bin/env python3
"""Helpers UML en matplotlib: actores (figuras de palo), elipses de caso de uso,
diagramas de secuencia y de casos de uso."""
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Ellipse, Circle, FancyArrowPatch, Rectangle, FancyBboxPatch

C_TEXT = '#243447'
C_EDGE = '#4C6EF5'
C_FILL = '#EFF6FF'
C_GRAY = '#64748B'
C_MUTED = '#94A3B8'

plt.rcParams['font.family'] = 'DejaVu Sans'


def new_fig(w, h):
    fig, ax = plt.subplots(figsize=(w, h), constrained_layout=True)
    ax.set_xlim(0, 100)
    ax.set_ylim(0, 100)
    ax.axis('off')
    return fig, ax


def draw_actor(ax, x, y, label, scale=4.2, color=C_TEXT):
    """Dibuja figura de palo. (x, y) es el centro del pecho."""
    r = 0.13 * scale
    ax.add_patch(Circle((x, y + 0.62 * scale), r, fill=False, color=color, lw=2.0, zorder=5))
    ax.plot([x, x], [y + 0.49 * scale, y + 0.10 * scale], color=color, lw=2.0, zorder=5)
    ax.plot([x - 0.28 * scale, x + 0.28 * scale], [y + 0.38 * scale, y + 0.38 * scale],
            color=color, lw=2.0, zorder=5)
    ax.plot([x, x - 0.24 * scale], [y + 0.10 * scale, y - 0.32 * scale], color=color, lw=2.0, zorder=5)
    ax.plot([x, x + 0.24 * scale], [y + 0.10 * scale, y - 0.32 * scale], color=color, lw=2.0, zorder=5)
    ax.text(x, y - 0.55 * scale, label, ha='center', va='top', fontsize=11.5,
            fontweight='bold', color=color, zorder=5)


def draw_usecase(ax, x, y, w, h, label, fill=C_FILL, edge=C_EDGE, fs=10.5):
    ax.add_patch(Ellipse((x, y), w, h, facecolor=fill, edgecolor=edge, lw=1.6, zorder=4))
    words = label.split()
    if len(label) > 22 and len(words) > 2:
        mid = len(words) // 2
        label = ' '.join(words[:mid]) + '\n' + ' '.join(words[mid:])
    ax.text(x, y, label, ha='center', va='center', fontsize=fs, color=C_TEXT, zorder=5)


def line(ax, x1, y1, x2, y2, color=C_GRAY, lw=1.3, ls='-', zorder=1):
    ax.plot([x1, x2], [y1, y2], color=color, lw=lw, linestyle=ls, zorder=zorder)


def dashed_arrow(ax, x1, y1, x2, y2, label='', color=C_GRAY, fs=9, lw=1.2):
    ax.add_patch(FancyArrowPatch((x1, y1), (x2, y2), arrowstyle='-|>', mutation_scale=13,
                                  color=color, lw=lw, linestyle=(0, (4, 3)), zorder=2,
                                  shrinkA=2, shrinkB=2))
    if label:
        mx, my = (x1 + x2) / 2, (y1 + y2) / 2
        ax.text(mx, my + 1.2, label, ha='center', va='bottom', fontsize=fs, color=color,
                style='italic', zorder=3)


def save(fig, path, dpi=200):
    fig.savefig(path, dpi=dpi, facecolor='white')
    plt.close(fig)
    print('OK', path)


# ------------------------------------------------------------------
# Diagrama de secuencia
# ------------------------------------------------------------------
def _wrap(text, maxlen=26):
    if len(text) <= maxlen:
        return text
    words = text.split(' ')
    lines, cur = [], ''
    for w in words:
        if len(cur) + len(w) + 1 > maxlen and cur:
            lines.append(cur)
            cur = w
        else:
            cur = f'{cur} {w}'.strip()
    if cur:
        lines.append(cur)
    return '\n'.join(lines)


def draw_sequence(path, title, participants, messages, w=12, row_h=0.62, top_pad=2.2, dpi=200):
    """participants: [(nombre, color)] de izquierda a derecha.
    messages: [(de, a, texto, tipo)] tipo: 'call' | 'return' | 'self'
    'de'/'a' son índices de participante; 'self' dibuja mensaje a sí mismo."""
    n = len(participants)
    n_self = sum(1 for m in messages if m[3] == 'self')
    n_rows = len(messages) + n_self
    h = top_pad + n_rows * row_h + 1.2
    fig, ax = plt.subplots(figsize=(w, h), constrained_layout=True)
    ax.set_xlim(0, 100)
    ax.set_ylim(0, 100)
    ax.axis('off')
    if title:
        ax.text(50, 99, title, ha='center', va='top', fontsize=15, fontweight='bold', color=C_TEXT)

    # posiciones x de las líneas de vida
    margin = 100 / (n + 1)
    xs = [margin * (i + 1) for i in range(n)]
    y_top = 92
    y_bottom = 6

    # cajas de participante
    for i, (name, color) in enumerate(participants):
        box = FancyBboxPatch((xs[i] - 6.2, y_top - 2.6), 12.4, 5.2,
                             boxstyle='round,pad=0.3', facecolor='#E9EEF3',
                             edgecolor=color, lw=1.6, zorder=5)
        ax.add_patch(box)
        ax.text(xs[i], y_top, _wrap(name, 14), ha='center', va='center', fontsize=12.5,
                fontweight='bold', color=C_TEXT, zorder=6)
        ax.plot([xs[i], xs[i]], [y_bottom, y_top - 3], color=C_MUTED, lw=1.1,
                linestyle=(0, (5, 4)), zorder=1)

    # barras de activación: desde la primera hasta la última fila donde participa
    def y_of(row):
        return y_top - 5.5 - row * ((y_top - y_bottom - 8) / max(n_rows, 1))

    active = {i: [None, None] for i in range(n)}
    row = 0
    for m in messages:
        de, a = m[0], m[1]
        for i in {de, a}:
            if active[i][0] is None:
                active[i][0] = row
            active[i][1] = row
        row += 2 if m[3] == 'self' else 1
    for i, (a0, a1) in active.items():
        if a0 is None:
            continue
        y0, y1 = y_of(a0) + 1.4, y_of(a1) - 1.4
        ax.add_patch(Rectangle((xs[i] - 0.9, y1), 1.8, y0 - y1, facecolor='#DBEAFE',
                               edgecolor='#94A3B8', lw=0.8, zorder=2))

    # mensajes
    row = 0
    for de, a, text, kind in messages:
        y = y_of(row)
        if kind == 'self':
            x0 = xs[de] + 1.0
            ax.add_patch(FancyArrowPatch((x0, y + 0.4), (x0 + 7, y + 0.4),
                                         arrowstyle='-', color=C_TEXT, lw=1.2, zorder=3))
            ax.add_patch(FancyArrowPatch((x0 + 7, y + 0.4), (x0 + 7, y - 1.6),
                                         arrowstyle='-', color=C_TEXT, lw=1.2, zorder=3))
            ax.add_patch(FancyArrowPatch((x0 + 7, y - 1.6), (x0 + 0.5, y - 1.6),
                                         arrowstyle='-|>', mutation_scale=12, color=C_TEXT,
                                         lw=1.2, zorder=3))
            ax.text(x0 + 8, y + 0.2, _wrap(text, 24), ha='left', va='center', fontsize=11, color=C_TEXT, zorder=4)
            row += 2
        elif kind == 'return':
            ax.add_patch(FancyArrowPatch((xs[de], y), (xs[a], y), arrowstyle='-|>',
                                         mutation_scale=12, color=C_MUTED, lw=1.1,
                                         linestyle=(0, (4, 3)), zorder=3))
            ax.text((xs[de] + xs[a]) / 2, y + 1.1, _wrap(text, 22), ha='center', va='bottom',
                    fontsize=11, color=C_GRAY, zorder=4)
            row += 1
        else:
            ax.add_patch(FancyArrowPatch((xs[de], y), (xs[a], y), arrowstyle='-|>',
                                         mutation_scale=13, color=C_TEXT, lw=1.3, zorder=3))
            ax.text((xs[de] + xs[a]) / 2, y + 1.1, _wrap(text, 22), ha='center', va='bottom',
                    fontsize=11, color=C_TEXT, zorder=4)
            row += 1

    save(fig, path, dpi)
