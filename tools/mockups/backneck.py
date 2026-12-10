"""Make the back view of a striped tee mockup from its front view.

    python tools/mockups/backneck.py <front> <out> [--sig mask.png --sig-colour hex --sig-at x,y --sig-scale k]

The front rib dips at the centre; a back neck sits higher. Inside the neck
zone the old rib is replaced by a shallower one, the stripes are carried up
into the gap (copied from one or more stripe repeats lower down, so the
pattern lines up), and the outlines are redrawn. A signature mask (white on
black, any size) can be stitched centred at --sig-at.
Geometry is for the 1175 px tee mockups in assets/img/mock.
"""
import argparse
import numpy as np
import cv2
from PIL import Image, ImageDraw

ap = argparse.ArgumentParser()
ap.add_argument("src"); ap.add_argument("out")
ap.add_argument("--sig"); ap.add_argument("--sig-colour", default="#E7E2D4")
ap.add_argument("--sig-at", default="588,118")
ap.add_argument("--sig-only", action="store_true", help="only stitch the signature (image is already a back view)"); ap.add_argument("--sig-scale", type=float, default=.7)
a = ap.parse_args()

im = np.array(Image.open(a.src).convert("RGB")).astype(np.float32)
H, W = im.shape[:2]
BG = np.array([213, 214, 209], np.float32)
INK = np.array([29, 29, 27], np.float32)
rib = np.median(im[108:114, 570:606].reshape(-1, 3), axis=0)

# stripe repeat: the shift that best maps rows below the neck onto rows further down
col = im[125:330, 560:615].mean(axis=1)
shift = min(range(24, 80), key=lambda s: np.abs(col[:-s] - col[s:]).mean())

S = 4  # supersample
def quad(p0, c, p1, n=60):
    t = np.linspace(0, 1, n)[:, None]
    return ((1 - t) ** 2 * np.array(p0) + 2 * (1 - t) * t * np.array(c) + t ** 2 * np.array(p1)).tolist()

def ctrl(p0, p1, dip):           # control point giving the curve its lowest y = dip at the middle
    return ((p0[0] + p1[0]) / 2, 2 * dip - (p0[1] + p1[1]) / 2)

TL, TR = (532, 90), (641, 90)     # neck points
BL, BR = (527, 99), (650, 99)     # outer corners of the rib
top = quad(TL, ctrl(TL, TR, 94.5), TR)
bot = quad(BL, ctrl(BL, BR, 103.5), BR)
zone_poly = [BL, TL, TR, BR, (650, 123), (527, 123)]

def mask(poly):
    m = Image.new("L", (W * S, H * S), 0)
    ImageDraw.Draw(m).polygon([(x * S, y * S) for x, y in poly], fill=255)
    return np.array(m.resize((W, H), Image.LANCZOS), np.float32) / 255

zone = mask(zone_poly)
above = mask([BL] + top + [BR, (650, 80), (527, 80)]) * zone
ribm = mask(top + bot[::-1]) * zone
below = np.clip(zone - above - ribm, 0, 1)

# stripes are horizontal: each row in the zone takes the cloth colour of the same row just outside it
body = im.copy()
lum = im @ np.array([.299, .587, .114], np.float32)
ff = np.zeros((H + 2, W + 2), np.uint8)
cv2.floodFill(im.astype(np.uint8).copy(), ff, (2, 2), (0, 0, 0), (4, 4, 4), (4, 4, 4), cv2.FLOODFILL_MASK_ONLY | (255 << 8))
cloth = cv2.erode((ff[1:-1, 1:-1] == 0).astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool)  # garment, minus its outline
side = np.concatenate([np.arange(500, 525), np.arange(653, 678)])
for y in range(123, 83, -1):
    px = im[y, side]
    ok = cloth[y, side] & (lum[y, side] > 33)
    # a row needs plenty of clean cloth beside the neck; near the shoulder line it borrows the row below
    body[y] = np.median(px[ok], axis=0) if ok.sum() >= 30 else body[y + 1]

if a.sig_only:
    out = im.copy()
else:
  out = im * (1 - zone[..., None]) + (BG * above[..., None] + rib * ribm[..., None] + body * below[..., None])

  # outlines
  line = Image.new("L", (W * S, H * S), 0)
  d = ImageDraw.Draw(line)
  for pts, w in ((top, 2.2), (bot, 2.2), ([BL, TL], 2.2), ([BR, TR], 2.2)):
      d.line([(x * S, y * S) for x, y in pts], fill=255, width=int(w * S), joint="curve")
  ln = np.array(line.resize((W, H), Image.LANCZOS), np.float32)[..., None] / 255
  out = out * (1 - ln) + INK * ln

if a.sig:
    m = Image.open(a.sig).convert("L")
    bb = m.getbbox(); m = m.crop(bb)
    m = m.resize((max(1, round(m.width * a.sig_scale)), max(1, round(m.height * a.sig_scale))), Image.LANCZOS)
    cx, cy = (int(v) for v in a.sig_at.split(","))
    x0, y0 = cx - m.width // 2, cy - m.height // 2
    sm = np.array(m, np.float32)[..., None] / 255
    h = a.sig_colour.lstrip("#"); sc = np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], np.float32)
    reg = out[y0:y0 + m.height, x0:x0 + m.width]
    out[y0:y0 + m.height, x0:x0 + m.width] = reg * (1 - sm) + sc * sm

Image.fromarray(np.clip(out, 0, 255).round().astype(np.uint8)).save(a.out, "WEBP" if a.out.endswith(".webp") else "PNG", quality=92, method=6)
print(a.out, "stripe repeat", shift)
