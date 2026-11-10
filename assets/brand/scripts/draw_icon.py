"""Margin's own icon: a notebook with the M + smile and a pen.

Drawn from scratch as vector shapes (SVG), monoline with round ends, the
same style as the M + smile mark. Writes one SVG per variant.
Usage: python draw_icon.py <out_dir>
"""
import math
import os
import sys

OUT = sys.argv[1]
SIZE = 1024
S = 36  # line weight for everything
INK = '#000000'
PAPER = '#FFFFFF'

# ---------- The M + smile mark (centre lines from the Figma mark) ----------
M_PATH = [(794.5, 700.5), (794.5, 558.5), (865, 690), (935.5, 558.5), (935.5, 700.5)]
SMILE = ((812, 752), (868.5, 780), (925, 752))
BOX = (783, 547, 947, 792)  # outer box of the mark in Figma units


def circle_r(p1, p2, p3):
    (ax, ay), (bx, by), (cx, cy) = p1, p2, p3
    d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by))
    ux = ((ax**2 + ay**2) * (by - cy) + (bx**2 + by**2) * (cy - ay) + (cx**2 + cy**2) * (ay - by)) / d
    uy = ((ax**2 + ay**2) * (cx - bx) + (bx**2 + by**2) * (ax - cx) + (cx**2 + cy**2) * (bx - ax)) / d
    return math.hypot(ax - ux, ay - uy)


# Other M treatments, in the same units as M_PATH. Each is a list of
# paths; each path is a list of commands (SVG letters with their numbers).
MARK_STYLES = {
    # The middle of the M dips in a soft curve that echoes the smile.
    'echo': [
        [('M', 794.5, 700.5), ('L', 794.5, 558.5), ('L', 815, 597),
         ('Q', 865, 690.7, 915, 597), ('L', 935.5, 558.5), ('L', 935.5, 700.5)],
    ],
    # M and smile in one continuous stroke: the last leg sweeps down and
    # round into the smile, like a pen that never leaves the page.
    'oneline': [
        [('M', 794.5, 700.5), ('L', 794.5, 558.5), ('L', 865, 690), ('L', 935.5, 558.5),
         ('L', 935.5, 715), ('C', 935.5, 795, 815, 800, 806, 750)],
    ],
    # A soft, rounded m: two arches.
    'softm': [
        [('M', 794.5, 700.5), ('L', 794.5, 594), ('A', 35.25, 35.25, 0, 0, 1, 865, 594), ('L', 865, 700.5)],
        [('M', 865, 594), ('A', 35.25, 35.25, 0, 0, 1, 935.5, 594), ('L', 935.5, 700.5)],
    ],
}
HAS_OWN_SMILE = {'oneline'}
MARK_STYLE = os.environ.get('MARK_STYLE', 'classic')


def mark(cx, cy, height, style=None):
    """SVG for the mark centred at (cx, cy), `height` tall (outer)."""
    style = style or MARK_STYLE
    k = height / (BOX[3] - BOX[1])
    ox, oy = (BOX[0] + BOX[2]) / 2, (BOX[1] + BOX[3]) / 2

    def t(p):
        return (cx + (p[0] - ox) * k, cy + (p[1] - oy) * k)

    def path(cmds):
        out = []
        for c in cmds:
            letter, nums = c[0], c[1:]
            if letter == 'A':
                rx, ry, rot, large, sweep, x, y = nums
                (x, y) = t((x, y))
                out.append(f'A{rx * k:.1f} {ry * k:.1f} {rot} {large} {sweep} {x:.1f} {y:.1f}')
            else:
                pts = [t(nums[i:i + 2]) for i in range(0, len(nums), 2)]
                out.append(letter + ' '.join(f'{x:.1f} {y:.1f}' for x, y in pts))
        return f'<path d="{" ".join(out)}"/>'

    if style == 'classic':
        body = path([('M',) + M_PATH[0]] + [('L',) + p for p in M_PATH[1:]])
    else:
        body = ''.join(path(cmds) for cmds in MARK_STYLES[style])
    (x1, y1), (x2, y2) = t(SMILE[0]), t(SMILE[2])
    if style not in HAS_OWN_SMILE:
        r = circle_r(*SMILE) * k
        body += f'<path d="M{x1:.1f} {y1:.1f} A{r:.1f} {r:.1f} 0 0 0 {x2:.1f} {y2:.1f}"/>'
    ends = {'smile_right': (x2, y2), 'right': cx + (BOX[2] - ox) * k, 'bottom': cy + (BOX[3] - oy) * k}
    return body, ends


def pen(tip, angle_deg, length=420, half=60, gap=26):
    """A pen with its tip at `tip`, body going up-right at `angle_deg`.

    Drawn with a paper-coloured halo first, so lines behind it are cut
    cleanly (the usual icon trick for overlapping shapes)."""
    cone = 120  # tip to where the body starts
    band = length - 90  # a band near the back of the pen
    outline = (
        f'M0 0 L{cone} {-half} L{length} {-half} '
        f'A{half} {half} 0 0 1 {length} {half} L{cone} {half} Z'
    )
    nib = 38
    nib_half = half * nib / cone
    tx, ty = tip
    g = f'transform="translate({tx:.1f} {ty:.1f}) rotate({-angle_deg})"'
    return (
        f'<g {g}>'
        f'<path d="{outline}" fill="{PAPER}" stroke="{PAPER}" stroke-width="{S + 2 * gap}"/>'
        f'<path d="{outline}"/>'
        f'<path d="M{cone} {-half} L{cone} {half}"/>'
        f'<path d="M{band} {-half} L{band} {half}"/>'
        f'<path d="M0 0 L{nib} {-nib_half} L{nib} {nib_half} Z" fill="{INK}"/>'
        '</g>'
    )


def svg(body, shift=(0, 0), bg=PAPER, ink=INK):
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{SIZE}" height="{SIZE}" viewBox="0 0 {SIZE} {SIZE}">'
        f'<rect width="{SIZE}" height="{SIZE}" fill="{bg}"/>'
        f'<g transform="translate({shift[0]} {shift[1]})" fill="none" stroke="{ink}" '
        f'stroke-width="{S}" stroke-linecap="round" stroke-linejoin="round">{body}</g></svg>'
    )


def page(x, y, w, h, r=48):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}"/>'


variants = {}
C = SIZE / 2  # the centre of the icon: the M + smile sits exactly here

# A. Spiral notebook. Rings stick out on the left; the pen is tucked
# upright along the right edge and sticks out by the same amount, so
# everything balances around the M.
pw, ph = 480, 640
px, py = C - pw / 2, C - ph / 2
RING = 46  # how far rings stick out past the page edge
rings = ''.join(
    f'<path d="M{px - RING} {py + ph * (i + 0.5) / 5:.1f} L{px + RING} {py + ph * (i + 0.5) / 5:.1f}"/>'
    for i in range(5)
)
m, _ = mark(C, C, 330)
pen_len = 300
pen_a = pen((px + pw, C + (pen_len + RING) / 2), 90, length=pen_len, half=RING)
variants['a-spiral'] = (page(px, py, pw, ph) + rings + pen_a + m, (0, 0))

# B. Notepad with a margin line. Rings stick out along the top; the pen
# lies along the bottom edge and sticks out by the same amount.
pw, ph = 520, 600
px, py = C - pw / 2, C - ph / 2
rings = ''.join(
    f'<path d="M{px + pw * (i + 0.5) / 4:.1f} {py - RING} L{px + pw * (i + 0.5) / 4:.1f} {py + RING}"/>'
    for i in range(4)
)
margin_x = px + 70
margin_line = f'<path d="M{margin_x} {py + 110} L{margin_x} {py + ph - 120}"/>'
m, _ = mark(C, C, 300)
pen_len = 300
pen_b = pen((C - (pen_len + RING) / 2, py + ph), 0, length=pen_len, half=RING)
variants['b-margin'] = (page(px, py, pw, ph) + rings + margin_line + pen_b + m, (0, 0))

import json, os
SHIFTS = json.load(open(f'{OUT}/shifts.json')) if os.path.exists(f'{OUT}/shifts.json') else {}
for name, (body, shift) in variants.items():
    shift = SHIFTS.get(name, (0, 0))
    with open(f'{OUT}/margin-icon-{name}.svg', 'w') as f:
        f.write(svg(body, shift))
    with open(f'{OUT}/margin-icon-{name}-black.svg', 'w') as f:
        f.write(svg(body.replace(f'fill="{PAPER}" stroke="{PAPER}"', f'fill="{INK}" stroke="{INK}"').replace(f'fill="{INK}"/>', f'fill="{PAPER}"/>'), shift, bg=INK, ink=PAPER))
print('\n'.join(variants))
