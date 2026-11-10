"""Builds Margin's final icon files from the vector drawing.

Spiral notebook (A) with the Soft m + smile, everything centred.
Usage: python final_icon.py <draw_icon.py dir> <brand_out> <app_images_out>
"""
import io
import os
import subprocess
import sys

import numpy as np
import resvg_py
from PIL import Image

SCRIPTS, BRAND, IMAGES = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(BRAND, exist_ok=True)

# 1. Vector files (white and black), from the drawing script.
env = dict(os.environ, MARK_STYLE='softm')
subprocess.run([sys.executable, '-I', f'{SCRIPTS}/draw_icon.py', BRAND], env=env, check=True, capture_output=True)
for f in os.listdir(BRAND):
    if f.startswith('margin-icon-b-'):
        os.remove(f'{BRAND}/{f}')
os.replace(f'{BRAND}/margin-icon-a-spiral.svg', f'{BRAND}/margin-icon.svg')
os.replace(f'{BRAND}/margin-icon-a-spiral-black.svg', f'{BRAND}/margin-icon-black.svg')


def render(svg_path, size=1024, scale=1.0):
    """SVG -> greyscale-free RGB image. `scale` shrinks the art around the centre."""
    svg = open(svg_path).read()
    if scale != 1.0:
        c = 512
        svg = svg.replace(
            '<g transform="translate(',
            f'<g transform="translate({c} {c}) scale({scale}) translate({-c} {-c})"><g transform="translate(',
            1,
        ).replace('</g></svg>', '</g></g></svg>')
    data = resvg_py.svg_to_bytes(svg_string=svg, width=size, height=size)
    return Image.open(io.BytesIO(bytes(data))).convert('RGB')


white = render(f'{BRAND}/margin-icon.svg')
black = render(f'{BRAND}/margin-icon-black.svg')
white.save(f'{BRAND}/margin-icon.png')
black.save(f'{BRAND}/margin-icon-black.png')

# 2. App icons.
white.save(f'{IMAGES}/icon.png')  # iPhone (and the general icon)

# Android adaptive icon: art must sit inside the centre safe circle
# (66 of 108 units), so it's shrunk. Transparency comes from the ink.
small = render(f'{BRAND}/margin-icon.svg', scale=0.66)
ink = Image.fromarray(255 - np.asarray(small.convert('L')))
fg = Image.new('RGBA', small.size, (0, 0, 0, 0))
fg.putalpha(ink)
fg.save(f'{IMAGES}/android-icon-foreground.png')
mono = Image.new('RGBA', small.size, (255, 255, 255, 0))
mono.putalpha(ink)
mono.save(f'{IMAGES}/android-icon-monochrome.png')
Image.new('RGB', (1024, 1024), (255, 255, 255)).save(f'{IMAGES}/android-icon-background.png')

# 3. Check: the art is centred and the Android art fits the safe circle.
a = np.asarray(white.convert('L'))
ys, xs = np.where(a < 128)
print('icon margins  L R T B:', xs.min(), 1023 - xs.max(), ys.min(), 1023 - ys.max())
fa = np.asarray(ink)
ys, xs = np.where(fa > 32)
r = np.sqrt((xs - 511.5) ** 2 + (ys - 511.5) ** 2).max()
print(f'android art reaches {r:.0f}px from centre (safe circle: {0.66 / 1.08 * 512:.0f}px)')
