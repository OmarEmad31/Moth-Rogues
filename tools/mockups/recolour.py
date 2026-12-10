"""Recolour a flat mockup's garment colour, keeping its shading, prints and stitching.

    python tools/mockups/recolour.py <src.webp> <out.webp> <old hex> <new hex> [second colour hex] [--keep x0,y0,x1,y1]

Each garment pixel is fitted as  a * old + b * second  (second = the stripe or
collar colour, e.g. ecru). The old part is swapped for the new colour and the
second part is kept, so antialiased stripe edges stay clean. Without a second
colour only pixels close to the ground colour change, so prints keep their ink.
The grey card around the garment is never touched.
"""
import sys
import numpy as np
from PIL import Image, ImageDraw

args = sys.argv[1:]
newsecond = None                            # --second-to hex : also change the second colour (e.g. stripes)
if "--second-to" in args:
    i = args.index("--second-to"); newsecond = args[i + 1]; del args[i:i + 2]
keep = []                                   # --keep x0,y0,x1,y1 : boxes left untouched (patches, labels)
while "--keep" in args:
    i = args.index("--keep"); keep.append([int(v) for v in args[i + 1].split(",")]); del args[i:i + 2]
src, out, old, new = args[:4]
second = args[4] if len(args) > 4 else None


def rgb(h):
    h = h.lstrip("#")
    return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], dtype=np.float32)


im = Image.open(src).convert("RGB")
w, h = im.size
# garment mask: flood-fill the card from the edges (as showroom/tools/shots/cutout.py)
work = im.copy()
KEY = (255, 0, 255)
for seed in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1), (w // 2, 0), (w // 2, h - 1), (0, h // 2), (w - 1, h // 2)]:
    if work.getpixel(seed) != KEY:
        ImageDraw.floodfill(work, seed, KEY, thresh=14)
garment = np.any(np.array(work) != np.array(KEY), axis=2)

p = np.array(im, dtype=np.float32)
G, N = rgb(old), rgb(new)
if second:
    K = rgb(second)
    B = np.stack([G, K], axis=1)                      # 3x2
    coef, *_ = np.linalg.lstsq(B, p.reshape(-1, 3).T, rcond=None)
    coef = np.clip(coef, 0, 1.3)
    a, b = coef[0].reshape(h, w), coef[1].reshape(h, w)
    fit = a[..., None] * G + b[..., None] * K
    res = np.linalg.norm(p - fit, axis=2)
    newp = a[..., None] * N + b[..., None] * (rgb(newsecond) if newsecond else K)
    wgt = np.clip((40 - res) / 20, 0, 1) * (a > 0.02)
else:
    a = (p @ G) / (G @ G)
    res = np.linalg.norm(p - a[..., None] * G, axis=2)
    newp = p + a[..., None] * (N - G)
    wgt = np.clip((a - 0.55) / 0.3, 0, 1) * np.clip((30 - res) / 15, 0, 1)
wgt = wgt * garment
for x0, y0, x1, y1 in keep:
    wgt[y0:y1, x0:x1] = 0
outp = p * (1 - wgt[..., None]) + newp * wgt[..., None]
Image.fromarray(np.clip(outp, 0, 255).round().astype(np.uint8)).save(out, "WEBP", quality=92, method=6)
print(out, "changed px:", int((wgt > 0.5).sum()))
