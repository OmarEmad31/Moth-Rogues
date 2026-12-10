"""Cut each flat mockup out of its grey card so the showroom can stage it.

Run from the repo root:  python showroom/tools/shots/cutout.py
Reads assets/img/mock/*.webp, writes showroom/assets/shots/*.webp (with alpha).
The background is flood-filled from the edges, so light garments (Paper,
Off-White) keep their colour even where it is close to the card.
"""
import glob, os, sys
from PIL import Image, ImageDraw, ImageFilter, ImageChops

SRC = "assets/img/mock"
OUT = "showroom/assets/shots"
KEY = (255, 0, 255)

os.makedirs(OUT, exist_ok=True)
for f in sorted(glob.glob(os.path.join(SRC, "*.webp"))):
    im = Image.open(f).convert("RGB")
    w, h = im.size
    work = im.copy()
    for seed in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1), (w // 2, 0), (w // 2, h - 1), (0, h // 2), (w - 1, h // 2)]:
        if work.getpixel(seed) != KEY:
            ImageDraw.floodfill(work, seed, KEY, thresh=14)
    r, g, b = work.split()
    bg = ImageChops.multiply(ImageChops.multiply(r.point(lambda v: 255 if v == 255 else 0), g.point(lambda v: 255 if v == 0 else 0)), b.point(lambda v: 255 if v == 255 else 0))
    alpha = ImageChops.invert(bg).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    out = im.convert("RGBA"); out.putalpha(alpha)
    box = alpha.point(lambda v: 255 if v > 8 else 0).getbbox()
    pad = 8
    box = (max(0, box[0] - pad), max(0, box[1] - pad), min(w, box[2] + pad), min(h, box[3] + pad))
    out = out.crop(box)
    name = os.path.join(OUT, os.path.basename(f))
    out.save(name, "WEBP", quality=92, method=6)
    print(os.path.basename(f), out.size, os.path.getsize(name) // 1024, "KB")
