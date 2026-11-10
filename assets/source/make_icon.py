"""Builds Margin's app icons from the notebook drawing.

Removes the heart, draws the M + smile mark in its place (round strokes,
same weight as the drawing), and exports iOS + Android icon files.
Usage: python make_icon.py <source.png> <out_dir> [preview]
"""
import math
import sys
from collections import deque

import numpy as np
from PIL import Image, ImageDraw

SRC, OUT = sys.argv[1], sys.argv[2]
SS = 4  # supersampling for smooth edges

# ---------- 1. Load the drawing as "ink" (0 = paper, 255 = black) ----------
gray = np.asarray(Image.open(SRC).convert('L')).astype(np.float32)
gray[gray >= 235] = 255  # drop the faint background circle
ink = 255 - gray

# Remove the heart: the dark shape containing its centre, plus a 3px halo
# for its soft edge.
dark = gray < 200
H, W = dark.shape
heart = np.zeros_like(dark)
q = deque([(553, 462)])
heart[553, 462] = True
while q:
    y, x = q.popleft()
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            ny, nx = y + dy, x + dx
            if 0 <= ny < H and 0 <= nx < W and dark[ny, nx] and not heart[ny, nx]:
                heart[ny, nx] = True
                q.append((ny, nx))
ys, xs = np.where(heart)
grown = heart.copy()
for _ in range(3):
    g = grown.copy()
    g[1:, :] |= grown[:-1, :]
    g[:-1, :] |= grown[1:, :]
    g[:, 1:] |= grown[:, :-1]
    g[:, :-1] |= grown[:, 1:]
    grown = g
ink[grown] = 0

# ---------- 2. The M + smile mark, from the Figma drawing ----------
# Centre-line points measured from the Figma screenshot (its own units).
# Outer box of the mark there: x 783-947, y 547-792; stroke about 23.
M_PATH = [(794.5, 700.5), (794.5, 558.5), (865, 690), (935.5, 558.5), (935.5, 700.5)]
SMILE = ((812, 752), (868.5, 780), (925, 752))  # start, lowest point, end
MARK_BOX = (783, 547, 947, 792)


def circle_through(p1, p2, p3):
    ax, ay = p1
    bx, by = p2
    cx, cy = p3
    d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by))
    ux = ((ax**2 + ay**2) * (by - cy) + (bx**2 + by**2) * (cy - ay) + (cx**2 + cy**2) * (ay - by)) / d
    uy = ((ax**2 + ay**2) * (cx - bx) + (bx**2 + by**2) * (ax - cx) + (cx**2 + cy**2) * (bx - ax)) / d
    return ux, uy, math.hypot(ax - ux, ay - uy)


def mark_points():
    """Densely sampled centre-line points of the whole mark (Figma units)."""
    pts = []
    for (x1, y1), (x2, y2) in zip(M_PATH, M_PATH[1:]):
        n = int(math.hypot(x2 - x1, y2 - y1) * 2)
        pts += [(x1 + (x2 - x1) * t / n, y1 + (y2 - y1) * t / n) for t in range(n + 1)]
    ux, uy, r = circle_through(*SMILE)
    a1 = math.atan2(SMILE[0][1] - uy, SMILE[0][0] - ux)
    a2 = math.atan2(SMILE[2][1] - uy, SMILE[2][0] - ux)
    amid = math.atan2(SMILE[1][1] - uy, SMILE[1][0] - ux)
    # Sweep from start to end in whichever direction passes the lowest point.
    sweep = (a2 - a1) % (2 * math.pi)
    if (amid - a1) % (2 * math.pi) > sweep:
        sweep -= 2 * math.pi
    a2 = a1 + sweep
    n = int(r * abs(a2 - a1) * 2)
    pts += [(ux + r * math.cos(a1 + (a2 - a1) * t / n), uy + r * math.sin(a1 + (a2 - a1) * t / n)) for t in range(n + 1)]
    return pts


# Placement inside the drawing (drawing pixels): centre and total height.
MARK_CENTER = (449.5, 550)
MARK_HEIGHT = 88
MARK_STROKE = 8.5  # notebook lines are about 10px; a bit lighter so the M breathes


def draw_mark(img, to_canvas, scale):
    """Stamps round dots along the mark's centre line = round caps & joins."""
    d = ImageDraw.Draw(img)
    bx0, by0, bx1, by1 = MARK_BOX
    k = MARK_HEIGHT / (by1 - by0)
    cx0, cy0 = (bx0 + bx1) / 2, (by0 + by1) / 2
    r = MARK_STROKE / 2 * scale
    for fx, fy in mark_points():
        dx = MARK_CENTER[0] + (fx - cx0) * k
        dy = MARK_CENTER[1] + (fy - cy0) * k
        x, y = to_canvas(dx, dy)
        d.ellipse([x - r, y - r, x + r, y + r], fill=255)


# ---------- 3. Render the artwork at any size ----------
ys, xs = np.where(ink > 50)
BOX = (xs.min() - 4, ys.min() - 4, xs.max() + 5, ys.max() + 5)  # drawing's bounds
crop = Image.fromarray(ink.astype(np.uint8)).crop(BOX)


def render_ink(size, art_height):
    """Ink layer (L) of `size`, with the artwork centred, `art_height` tall."""
    scale = art_height / crop.height
    big = size * SS
    w, h = round(crop.width * scale * SS), round(crop.height * scale * SS)
    art = np.asarray(crop.resize((w, h), Image.BICUBIC)).astype(np.float32)
    # Re-sharpen edges after enlarging (keeps a soft anti-aliased rim).
    art = np.clip((art - 128) * 3 + 128, 0, 255).astype(np.uint8)
    canvas = Image.new('L', (big, big), 0)
    ox, oy = (big - w) // 2, (big - h) // 2
    canvas.paste(Image.fromarray(art), (ox, oy))
    draw_mark(canvas, lambda x, y: (ox + (x - BOX[0]) * scale * SS, oy + (y - BOX[1]) * scale * SS), scale * SS)
    return canvas.resize((size, size), Image.LANCZOS)


def on_white(inkimg):
    return Image.eval(inkimg, lambda v: 255 - v).convert('RGB')


def as_alpha(inkimg, rgb):
    layer = Image.new('RGBA', inkimg.size, rgb + (0,))
    layer.putalpha(inkimg)
    return layer


# iOS (and the general icon): white square, art about 62% of the height.
ios = on_white(render_ink(1024, 640))
ios.save(f'{OUT}/icon.png')

# Android adaptive icon: art must sit inside the centre safe circle
# (66 of 108 units), so it's smaller. Foreground is transparent.
fg_ink = render_ink(1024, 450)
as_alpha(fg_ink, (0, 0, 0)).save(f'{OUT}/android-icon-foreground.png')
as_alpha(fg_ink, (255, 255, 255)).save(f'{OUT}/android-icon-monochrome.png')
Image.new('RGB', (1024, 1024), (255, 255, 255)).save(f'{OUT}/android-icon-background.png')

if len(sys.argv) > 3:
    # Previews: close-up of the mark, iOS with rounded corners, Android circle.
    zoom = on_white(render_ink(2048, 2400)).crop((520, 1000, 1520, 2000)).resize((500, 500), Image.LANCZOS)
    zoom.save(f'{OUT}/preview-closeup.png')
    sheet = Image.new('RGB', (1500, 560), (235, 235, 235))
    mask = Image.new('L', (480, 480), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, 479, 479], radius=108, fill=255)
    sheet.paste(ios.resize((480, 480), Image.LANCZOS), (30, 40), mask)
    andr = Image.new('RGB', (1024, 1024), (255, 255, 255))
    andr.paste(Image.new('RGB', (1024, 1024), (0, 0, 0)), (0, 0), fg_ink)
    cmask = Image.new('L', (480, 480), 0)
    ImageDraw.Draw(cmask).ellipse([0, 0, 479, 479], fill=255)
    # Android shows the middle 72 of 108 units.
    inner = andr.crop((171, 171, 853, 853)).resize((480, 480), Image.LANCZOS)
    sheet.paste(inner, (540, 40), cmask)
    small = ios.resize((120, 120), Image.LANCZOS)
    smask = Image.new('L', (120, 120), 0)
    ImageDraw.Draw(smask).rounded_rectangle([0, 0, 119, 119], radius=27, fill=255)
    sheet.paste(small, (1100, 220), smask)
    sheet.paste(ios.resize((60, 60), Image.LANCZOS), (1270, 250), smask.resize((60, 60)))
    sheet.save(f'{OUT}/preview-sheet.png')
