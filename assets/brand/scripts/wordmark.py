"""Margin wordmark exploration: chunky, soft, lowercase "margin".

Letters are thick round-ended strokes, so everything is soft and the
counters (the holes) are small. The i's dot floats as a thought; the g's
tail curls into a smile.
Usage: python wordmark.py <out_dir>
"""
import io
import os
import sys

import resvg_py
from PIL import Image

OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)

W = 80  # stroke weight
R = 74  # bowl radius (centre line)
A = 64  # arch radius for m, n, r
BASE = 514  # centre line of the baseline
CY = BASE - R  # centre of bowls
TOP = CY - R  # centre line of the x-height top
ARCH_CY = TOP + A  # centre of arches, so arches reach the same top


def letter_m(x):
    s0, s1, s2 = x, x + 2 * A, x + 4 * A
    d = (
        f'M{s0} {BASE} V{ARCH_CY} A{A} {A} 0 0 1 {s1} {ARCH_CY} V{BASE} '
        f'M{s1} {ARCH_CY} A{A} {A} 0 0 1 {s2} {ARCH_CY} V{BASE}'
    )
    return d, s0, s2


def letter_n(x):
    s0, s1 = x, x + 2 * A
    return f'M{s0} {BASE} V{ARCH_CY} A{A} {A} 0 0 1 {s1} {ARCH_CY} V{BASE}', s0, s1


def letter_a(x):
    cx = x + R
    d = (
        f'M{cx - R} {CY} A{R} {R} 0 1 1 {cx + R} {CY} A{R} {R} 0 1 1 {cx - R} {CY} '
        f'M{cx + R} {TOP} V{BASE}'
    )
    return d, cx - R, cx + R


def letter_r(x):
    d = f'M{x} {BASE} V{ARCH_CY} A{A} {A} 0 0 1 {x + A} {TOP} L{x + A + 14} {TOP}'
    return d, x, x + A + 14


DESC = BASE + 150  # lowest point of the g's smile (centre line)


def letter_g(x, smile=True):
    cx = x + R
    if smile:
        # The tail drops from the stem and curls round into a smile.
        tail = (
            f'M{cx + R} {TOP} V{BASE + 40} '
            f'C{cx + R} {DESC + 24} {cx - R - 6} {DESC + 24} {cx - R - 6} {BASE + 112}'
        )
    else:
        tail = f'M{cx + R} {TOP} V{BASE + 110}'
    d = f'M{cx - R} {CY} A{R} {R} 0 1 1 {cx + R} {CY} A{R} {R} 0 1 1 {cx - R} {CY} ' + tail
    return d, cx - R, cx + R


def letter_i(x):
    return f'M{x} {TOP} V{BASE}', x, x


LETTERS = [('m', letter_m), ('a', letter_a), ('r', letter_r), ('g', letter_g), ('i', letter_i), ('n', letter_n)]
# Space between neighbours (outer edge to outer edge). Round letters lean
# on each other; straight stems side by side get a little air.
GAP = {('m', 'a'): -4, ('a', 'r'): 12, ('r', 'g'): -2, ('g', 'i'): 16, ('i', 'n'): 16}


def build(ink='#262626', dot='#E07A5F', bg='#F5F3EF', dot_lift=56, width=1400, height=760):
    paths, pos = [], {}
    x, prev = 0, None
    for name, fn in LETTERS:
        _, left, _ = fn(0)
        if prev:
            x = pos[prev][1] + W + GAP[(prev, name)] - left  # place by outer edges
        d, left, right = fn(x)
        paths.append(d)
        pos[name] = (left, right)
        prev = name
    word_left, word_right = pos['m'][0] - W / 2, pos['n'][1] + W / 2
    ix = pos['i'][0]
    dot_y = TOP - W / 2 - dot_lift  # floats above the i, higher than usual
    top_y, bottom_y = dot_y - W / 2, DESC + W / 2
    tx = (width - (word_right - word_left)) / 2 - word_left
    ty = (height - (bottom_y - top_y)) / 2 - top_y
    body = ''.join(
        f'<path d="{d}" fill="none" stroke="{ink}" stroke-width="{W}" stroke-linecap="round" stroke-linejoin="round"/>'
        for d in paths
    )
    body += f'<circle cx="{ix}" cy="{dot_y}" r="{W / 2}" fill="{dot}"/>'
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 0 {width} {height}">'
        f'<rect width="{width}" height="{height}" fill="{bg}"/>'
        f'<g transform="translate({tx:.1f} {ty:.1f})">{body}</g></svg>'
    )


def save(name, svg_text, w, h):
    open(f'{OUT}/{name}.svg', 'w').write(svg_text)
    data = resvg_py.svg_to_bytes(svg_string=svg_text, width=w, height=h)
    Image.open(io.BytesIO(bytes(data))).convert('RGB').save(f'{OUT}/{name}.png')


if __name__ == '__main__':
    save('wordmark-light', build(), 1400, 760)
    save('wordmark-dark', build(ink='#F5F3EF', bg='#262626'), 1400, 760)


def build_symbol(ink='#262626', dot='#E07A5F', bg='#F5F3EF', size=1024, rounded=False, dark_grad=False):
    """Short mark: the chunky m with the coral thought-dot floating up-right."""
    d, left, right = letter_m(0)
    dot_x, dot_y = right + W * 0.95, TOP - W * 0.95
    x0, x1 = left - W / 2, dot_x + W / 2
    y0, y1 = dot_y - W / 2, BASE + W / 2
    scale = size * 0.56 / (x1 - x0)
    tx = size / 2 - (x0 + x1) / 2 * scale
    ty = size / 2 - (y0 + y1) / 2 * scale
    defs = ''
    fill = bg
    if dark_grad:
        defs = (
            '<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">'
            '<stop offset="0" stop-color="#2E2E2E"/><stop offset="1" stop-color="#262626"/></linearGradient></defs>'
        )
        fill = 'url(#bg)'
    rx = size * 0.2237 if rounded else 0
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{size}" height="{size}" viewBox="0 0 {size} {size}">{defs}'
        f'<rect width="{size}" height="{size}" rx="{rx}" fill="{fill}"/>'
        f'<g transform="translate({tx:.1f} {ty:.1f}) scale({scale:.4f})">'
        f'<path d="{d}" fill="none" stroke="{ink}" stroke-width="{W}" stroke-linecap="round" stroke-linejoin="round"/>'
        f'<circle cx="{dot_x}" cy="{dot_y}" r="{W / 2}" fill="{dot}"/></g></svg>'
    )


if __name__ == '__main__':
    save('symbol-light', build_symbol(), 1024, 1024)
    save('symbol-dark', build_symbol(ink='#F5F3EF', dark_grad=True), 1024, 1024)
    save('symbol-icon', build_symbol(ink='#F5F3EF', dark_grad=True, rounded=True), 1024, 1024)
    # Presentation sheet.
    sheet = Image.new('RGB', (2000, 1560), (232, 230, 226))
    sheet.paste(Image.open(f'{OUT}/wordmark-light.png').resize((1300, 706), Image.LANCZOS), (40, 40))
    sheet.paste(Image.open(f'{OUT}/wordmark-dark.png').resize((1300, 706), Image.LANCZOS), (40, 800))
    from PIL import ImageDraw
    for i, name in enumerate(['symbol-light', 'symbol-icon']):
        im = Image.open(f'{OUT}/{name}.png').resize((560, 560), Image.LANCZOS)
        mask = Image.new('L', (560, 560), 0)
        ImageDraw.Draw(mask).rounded_rectangle([0, 0, 559, 559], radius=125, fill=255)
        sheet.paste(im, (1400, 40 + i * 600), mask)
    sheet.save(f'{OUT}/margin-logo-exploration.png')
