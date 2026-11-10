"""Margin's app icon: the chunky m with the coral thought-dot, on black.

Same letter as the wordmark, with the arches opened slightly so the gaps
between the legs stay visible at the smallest icon sizes.
Usage: python m_icon.py <brand_dir> <app_images_dir>
"""
import io
import os
import sys

import numpy as np
import resvg_py
from PIL import Image

SIZE = 1024
INK = '#F5F3EF'  # warm white
DOT = '#E07A5F'  # coral thought-dot
BG_TOP, BG_BOTTOM = '#2E2E2E', '#262626'  # black, linear top to bottom (Figma Day 1 button)

W = 80  # stroke weight (same as the wordmark)
A = 72  # arch radius (wordmark uses 64; opened up for small sizes)
BASE = 514
TOP = BASE - 148  # same x-height as the wordmark
ARCH_CY = TOP + A
ART_WIDTH = 0.56  # share of the icon width the art fills


def mark(ink=INK, dot=DOT):
    s0, s1, s2 = 0, 2 * A, 4 * A
    d = (
        f'M{s0} {BASE} V{ARCH_CY} A{A} {A} 0 0 1 {s1} {ARCH_CY} V{BASE} '
        f'M{s1} {ARCH_CY} A{A} {A} 0 0 1 {s2} {ARCH_CY} V{BASE}'
    )
    dot_x, dot_y = s2 + W * 0.95, TOP - W * 0.95
    bbox = (s0 - W / 2, dot_y - W / 2, dot_x + W / 2, BASE + W / 2)
    body = (
        f'<path d="{d}" fill="none" stroke="{ink}" stroke-width="{W}" stroke-linecap="round" stroke-linejoin="round"/>'
        f'<circle cx="{dot_x}" cy="{dot_y}" r="{W / 2}" fill="{dot}"/>'
    )
    return body, bbox


def svg(scale=1.0, background=True, ink=INK, dot=DOT, flat_bg=None):
    body, (x0, y0, x1, y1) = mark(ink, dot)
    k = SIZE * ART_WIDTH * scale / (x1 - x0)
    tx = SIZE / 2 - (x0 + x1) / 2 * k  # the art's box is centred exactly
    ty = SIZE / 2 - (y0 + y1) / 2 * k
    defs = (
        '<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">'
        f'<stop offset="0" stop-color="{BG_TOP}"/><stop offset="1" stop-color="{BG_BOTTOM}"/>'
        '</linearGradient></defs>'
    )
    back = ''
    if background:
        back = f'<rect width="{SIZE}" height="{SIZE}" fill="{flat_bg or "url(#bg)"}"/>'
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{SIZE}" height="{SIZE}" viewBox="0 0 {SIZE} {SIZE}">'
        f'{defs}{back}<g transform="translate({tx:.2f} {ty:.2f}) scale({k:.5f})">{body}</g></svg>'
    )


def render(text):
    return Image.open(io.BytesIO(bytes(resvg_py.svg_to_bytes(svg_string=text, width=SIZE, height=SIZE))))


if __name__ == '__main__':
    BRAND, IMAGES = sys.argv[1], sys.argv[2]
    os.makedirs(BRAND, exist_ok=True)

    full = svg()
    open(f'{BRAND}/margin-app-icon.svg', 'w').write(full)
    icon = render(full).convert('RGB')
    icon.save(f'{BRAND}/margin-app-icon.png')
    icon.save(f'{IMAGES}/icon.png')  # iPhone (and the general icon)

    # Android adaptive: black gradient background + mark on a transparent
    # foreground, shrunk to sit inside the centre safe circle.
    SCALE = 0.86
    render(svg(SCALE, background=False)).convert('RGBA').save(f'{IMAGES}/android-icon-foreground.png')
    render(svg(background=True).replace('<g transform', '<g opacity="0" transform')).convert('RGB').save(
        f'{IMAGES}/android-icon-background.png'
    )
    # Android monochrome (themed icons): the m and the dot in one colour.
    mono_src = render(svg(SCALE, ink='#FFF', dot='#FFF', flat_bg='#000')).convert('L')
    mono = Image.new('RGBA', (SIZE, SIZE), (255, 255, 255, 0))
    mono.putalpha(mono_src)
    mono.save(f'{IMAGES}/android-icon-monochrome.png')

    # Checks.
    a = np.asarray(icon.convert('L')) > 90
    ys, xs = np.where(a)
    print('icon margins L R T B:', xs.min(), SIZE - 1 - xs.max(), ys.min(), SIZE - 1 - ys.max())
    fa = np.asarray(Image.open(f'{IMAGES}/android-icon-foreground.png'))[:, :, 3] > 32
    ys, xs = np.where(fa)
    r = np.sqrt((xs - 511.5) ** 2 + (ys - 511.5) ** 2).max()
    print(f'android art reaches {r:.0f}px from centre (safe circle: {0.66 / 1.08 * 512:.0f}px)')
