"""Margin's app icon: a closed journal with an elastic band. Flat colours.

Builds the vector file plus every icon image the app needs.
Usage: python journal_icon.py <brand_dir> <app_images_dir>
"""
import io
import os
import sys

import numpy as np
import resvg_py
from PIL import Image

SIZE = 1024
C = SIZE / 2

BG_TOP, BG_BOTTOM = '#2E2E2E', '#262626'  # black, linear top to bottom (from the Figma Day 1 button)
BG = 'url(#bg)'
BG_FLAT = '#2A2A2A'  # single-colour fallback (Android background colour)
COVER = '#E07A5F'  # coral cover
COVER_DARK = '#C9654B'  # the spine strip
PAGES = '#F6ECD9'  # cream pages
PAGE_LINE = '#DCCBA9'  # fine lines on the page edge
BAND = '#F6ECD9'  # cream elastic band

CW, CH = 420, 590  # cover size
PEEK_X, PEEK_Y = 22, 16  # how far the pages peek out (right, bottom)
R = 40  # corner radius


def journal(cover=COVER, spine=COVER_DARK, pages=PAGES, line=PAGE_LINE, band=BAND):
    """The journal, centred on the canvas, as SVG shapes."""
    x0 = C - (CW + PEEK_X) / 2
    y0 = C - (CH + PEEK_Y) / 2
    parts = [
        # Pages behind the cover.
        f'<rect x="{x0 + 14}" y="{y0 + PEEK_Y}" width="{CW + PEEK_X - 14}" height="{CH}" rx="{R}" fill="{pages}"/>'
    ]
    if line:
        for inset in (8, 15):  # fine lines on the page edge
            parts.append(
                f'<path d="M{x0 + CW + inset} {y0 + R + 10} L{x0 + CW + inset} {y0 + CH + PEEK_Y - R - 10}" '
                f'stroke="{line}" stroke-width="3" stroke-linecap="round"/>'
            )
    parts.append(f'<rect x="{x0}" y="{y0}" width="{CW}" height="{CH}" rx="{R}" fill="{cover}"/>')
    if spine:
        parts.append(
            f'<path d="M{x0 + R} {y0} L{x0 + 58} {y0} L{x0 + 58} {y0 + CH} L{x0 + R} {y0 + CH} '
            f'A{R} {R} 0 0 1 {x0} {y0 + CH - R} L{x0} {y0 + R} A{R} {R} 0 0 1 {x0 + R} {y0} Z" fill="{spine}"/>'
        )
    bx = x0 + CW - 74
    parts.append(f'<rect x="{bx}" y="{y0 - 2}" width="28" height="{CH + PEEK_Y + 4}" fill="{band}"/>')
    return ''.join(parts)


def svg(content, bg=BG, scale=1.0):
    defs = (
        f'<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">'
        f'<stop offset="0" stop-color="{BG_TOP}"/><stop offset="1" stop-color="{BG_BOTTOM}"/>'
        f'</linearGradient></defs>'
    )
    back = defs + f'<rect width="{SIZE}" height="{SIZE}" fill="{bg}"/>' if bg else ''
    group = f'<g transform="translate({C} {C}) scale({scale}) translate({-C} {-C})">{content}</g>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{SIZE}" height="{SIZE}" viewBox="0 0 {SIZE} {SIZE}">{back}{group}</svg>'


def render(svg_text):
    data = resvg_py.svg_to_bytes(svg_string=svg_text, width=SIZE, height=SIZE)
    return Image.open(io.BytesIO(bytes(data)))


if __name__ == '__main__':
    BRAND, IMAGES = sys.argv[1], sys.argv[2]
    os.makedirs(BRAND, exist_ok=True)

    # Vector + image for Figma and anywhere else.
    full = svg(journal())
    open(f'{BRAND}/margin-icon.svg', 'w').write(full)
    icon = render(full).convert('RGB')
    icon.save(f'{BRAND}/margin-icon.png')

    # iPhone (and the general icon).
    icon.save(f'{IMAGES}/icon.png')

    # Android adaptive icon: black gradient background, journal on a transparent
    # foreground, shrunk to sit inside the centre safe circle.
    SCALE = 0.78
    render(svg(journal(), bg=None, scale=SCALE)).convert('RGBA').save(f'{IMAGES}/android-icon-foreground.png')
    render(svg('')).convert('RGB').save(f'{IMAGES}/android-icon-background.png')

    # Android monochrome (themed icons): one colour, so the band is cut out
    # of the journal's silhouette to keep it recognisable.
    mono_src = render(svg(journal('#FFF', None, '#FFF', None, '#000'), bg='#000', scale=SCALE)).convert('L')
    mono = Image.new('RGBA', (SIZE, SIZE), (255, 255, 255, 0))
    mono.putalpha(mono_src)
    mono.save(f'{IMAGES}/android-icon-monochrome.png')

    # Checks: centred, and the Android art fits the safe circle.
    a = np.asarray(icon.convert('L')) > 80  # the journal is much lighter than the background
    ys, xs = np.where(a)
    print('icon margins L R T B:', xs.min(), SIZE - 1 - xs.max(), ys.min(), SIZE - 1 - ys.max())
    fa = np.asarray(Image.open(f'{IMAGES}/android-icon-foreground.png'))[:, :, 3] > 32
    ys, xs = np.where(fa)
    r = np.sqrt((xs - 511.5) ** 2 + (ys - 511.5) ** 2).max()
    print(f'android art reaches {r:.0f}px from centre (safe circle: {0.66 / 1.08 * 512:.0f}px)')
