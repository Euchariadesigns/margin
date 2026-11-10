"""Margin's icon: the blue notebook from the Figma design.

Every layer below is copied from the Figma file (node 406:4223), measured in
the design's own units: the tile is 87.209 x 87.209.
  - blue base #007AFF with a soft dark fade towards the bottom
  - a light blue page (#6BB1FE) tilted -7.56 degrees
  - a white page at 40% tilted -8 degrees
  - six blue ruled lines, tilted -8 degrees, on the white page
  - both pages cast a soft blue shadow

Builds: the in-app tile (rounded), the splash image, the iPhone icon, the
Android adaptive icon layers, and the separate layers the launch screen
animates (base, the two pages, each ruled line), all on the same canvas so
they stack back into the full icon.
Usage: python notebook_icon.py <brand_dir> <app_images_dir> <lines_svg>
"""
import io
import os
import re
import sys

import resvg_py
from PIL import Image

T = 87.209  # tile size in design units
TILE_RADIUS = 18.36
PAGE = 87.209
PAGE_RADIUS = 9.18
PAGE_A = dict(cx=6.12 + 97.922 / 2, cy=-24.86 + 97.922 / 2, angle=-7.56, fill='#6BB1FE', opacity=1)
PAGE_B = dict(cx=15.01 + 98.498 / 2, cy=-40.07 + 98.498 / 2, angle=-8, fill='#FAFCFF', opacity=0.4)
LINES_BOX = dict(cx=17.42 + 93.67 / 2, cy=-30.82 + 79.997 / 2, w=84.914, h=68.849, angle=-8)

SHADOW = (
    '<filter id="pageShadow" x="-50%" y="-50%" width="200%" height="200%">'
    '<feDropShadow dx="0" dy="1.744" stdDeviation="6.98" flood-color="rgb(2,62,128)" flood-opacity="0.46"/>'
    '</filter>'
)
BASE_FADE = (
    '<linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">'
    '<stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.1"/>'
    '</linearGradient>'
)


def lines_group(lines_svg, color=None, only=None):
    """The Figma ruled-lines SVG, placed and tilted like the design.
    only: keep just that line (0 = top line)."""
    inner = re.search(r"<svg[^>]*>(.*)</svg>", lines_svg, re.S).group(1)
    if only is not None:
        groups = re.findall(r'<g id="Line[^"]*"[^>]*>.*?</g>', inner, re.S)
        inner = groups[only]
    # Figma adds a faint white inner glow to each line; invisible at icon size and our
    # renderer can't draw it, so it's left out.
    inner = re.sub(r"<defs>.*</defs>", "", inner, flags=re.S)
    inner = re.sub(r' filter="url\(#[^)]*\)"', "", inner)
    if color:
        inner = inner.replace('#007AFF', color)
    b = LINES_BOX
    # The SVG sits 1.67% above its frame (Figma's inset), so it starts a touch higher.
    x, y = b['cx'] - b['w'] / 2, b['cy'] - b['h'] / 2 - b['h'] * 0.0167
    return f'<g transform="rotate({b["angle"]} {b["cx"]} {b["cy"]}) translate({x} {y})">{inner}</g>'


def page(p, fill=None, shadow=True):
    x, y = p['cx'] - PAGE / 2, p['cy'] - PAGE / 2
    filt = ' filter="url(#pageShadow)"' if shadow else ''
    return (
        f'<g transform="rotate({p["angle"]} {p["cx"]} {p["cy"]})" opacity="{p["opacity"]}"{filt}>'
        f'<rect x="{x}" y="{y}" width="{PAGE}" height="{PAGE}" rx="{PAGE_RADIUS}" fill="{fill or p["fill"]}"/></g>'
    )


def svg(size, lines_svg, *, rounded, base=True, pages=True, scale=1.0, mono=False):
    """size: output px. scale: how much of the canvas the tile fills (Android uses 72/108)."""
    k = size * scale / T
    off = (size - size * scale) / 2
    parts = []
    if base:
        parts.append(f'<rect x="-200" y="-200" width="{T + 400}" height="{T + 400}" fill="#007AFF"/>')
        parts.append(f'<rect x="-200" y="0" width="{T + 400}" height="{T}" fill="url(#fade)"/>')
        if scale == 1.0:
            pass
    if pages:
        if mono:
            parts.append(page(PAGE_A, fill='#FFF', shadow=False))
            parts.append(lines_group(lines_svg, color='#000'))
        else:
            parts.append(page(PAGE_A))
            parts.append(page(PAGE_B))
            parts.append(lines_group(lines_svg))
    clip = ''
    clip_attr = ''
    if rounded:
        clip = f'<clipPath id="tile"><rect width="{T}" height="{T}" rx="{TILE_RADIUS}"/></clipPath>'
        clip_attr = ' clip-path="url(#tile)"'
    elif scale == 1.0:
        clip = f'<clipPath id="tile"><rect width="{T}" height="{T}"/></clipPath>'
        clip_attr = ' clip-path="url(#tile)"'
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{size}" height="{size}" viewBox="0 0 {size} {size}">'
        f'<defs>{SHADOW}{BASE_FADE}{clip}</defs>'
        f'<g transform="translate({off:.3f} {off:.3f}) scale({k:.5f})"><g{clip_attr}>{"".join(parts)}</g></g></svg>'
    )


def layer_svg(size, lines_svg, part):
    """One layer of the rounded tile: 'base', 'pageA', 'pageB' or ('line', i)."""
    k = size / T
    if part == 'base':
        inner = (f'<rect x="-200" y="-200" width="{T + 400}" height="{T + 400}" fill="#007AFF"/>'
                 f'<rect x="-200" y="0" width="{T + 400}" height="{T}" fill="url(#fade)"/>')
    elif part == 'pageA':
        inner = page(PAGE_A)
    elif part == 'pageB':
        inner = page(PAGE_B)
    else:
        inner = lines_group(lines_svg, only=part[1])
    clip = f'<clipPath id="tile"><rect width="{T}" height="{T}" rx="{TILE_RADIUS}"/></clipPath>'
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{size}" height="{size}" viewBox="0 0 {size} {size}">'
        f'<defs>{SHADOW}{BASE_FADE}{clip}</defs>'
        f'<g transform="scale({k:.5f})"><g clip-path="url(#tile)">{inner}</g></g></svg>'
    )


def render(text, size):
    return Image.open(io.BytesIO(bytes(resvg_py.svg_to_bytes(svg_string=text, width=size, height=size))))


if __name__ == '__main__':
    BRAND, IMAGES, LINES = sys.argv[1], sys.argv[2], sys.argv[3]
    lines = open(LINES).read()
    os.makedirs(BRAND, exist_ok=True)

    # In-app tile (rounded corners, transparent outside): used on the splash and intro.
    tile = svg(384, lines, rounded=True)
    render(tile, 384).save(f'{IMAGES}/notebook-tile.png')
    # The phone's own launch screen shows just the blue tile: the launch
    # screen then builds the rest of the notebook on top of it.
    render(layer_svg(1024, lines, 'base'), 1024).save(f'{IMAGES}/splash-icon.png')

    # Layers for the launch animation.
    os.makedirs(f'{IMAGES}/notebook-layers', exist_ok=True)
    parts = {'base': 'base', 'page-a': 'pageA', 'page-b': 'pageB'}
    parts.update({f'line-{i + 1}': ('line', i) for i in range(6)})
    for name, part in parts.items():
        render(layer_svg(384, lines, part), 384).save(f'{IMAGES}/notebook-layers/{name}.png')

    # iPhone icon: full square, no transparency; iOS rounds the corners itself.
    full = svg(1024, lines, rounded=False)
    open(f'{BRAND}/margin-app-icon.svg', 'w').write(full)
    icon = render(full, 1024).convert('RGB')
    icon.save(f'{BRAND}/margin-app-icon.png')
    icon.save(f'{IMAGES}/icon.png')

    # Android adaptive: the tile fills the 72dp visible area of the 108dp canvas.
    S = 72 / 108
    render(svg(1024, lines, rounded=False, pages=False, scale=S), 1024).convert('RGB').save(
        f'{IMAGES}/android-icon-background.png'
    )
    render(svg(1024, lines, rounded=False, base=False, scale=S), 1024).convert('RGBA').save(
        f'{IMAGES}/android-icon-foreground.png'
    )
    m = render(svg(1024, lines, rounded=False, base=False, scale=S, mono=True), 1024).convert('RGBA')
    alpha = Image.eval(m.convert('L'), lambda v: v)  # white page -> visible, black lines -> cut out
    alpha = Image.composite(alpha, Image.new('L', m.size, 0), m.getchannel('A'))
    mono = Image.new('RGBA', m.size, (255, 255, 255, 0))
    mono.putalpha(alpha)
    mono.save(f'{IMAGES}/android-icon-monochrome.png')
    print('done')
