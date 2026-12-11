"""Give a garment cut-out the Moth Rogues finish: washed, faded and, for tops, The Square fit.

    python tools/mockups/finish.py <in.webp> <out.webp> [--square] [--wash F] [--vintage]

--square   The Square: about as wide as long, ending at the hip bone. Widens the
           garment 7% and shortens it 6%.
--wash F   garment wash strength, 0..1: lifts the blacks, softens contrast and
           saturation, and adds a faint blotchy dye variation and fine grain.
--vintage  for raw denim: fade indigo to a soft mid-vintage wash, lighter
           down the front of the thighs.
Only pixels inside the garment (alpha > 0) change; the cut-out stays transparent.
"""
import argparse

import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("src")
    ap.add_argument("dst")
    ap.add_argument("--square", action="store_true")
    ap.add_argument("--wash", type=float, default=0.5)
    ap.add_argument("--vintage", action="store_true")
    ap.add_argument("--seed", type=int, default=7)
    a = ap.parse_args()

    im = Image.open(a.src).convert("RGBA")
    if a.square:
        w, h = im.size
        im = im.resize((round(w * 1.07), round(h * 0.94)), Image.LANCZOS)
    arr = np.asarray(im).astype(float)
    rgb, al = arr[..., :3], arr[..., 3:]
    H, W = al.shape[:2]
    rng = np.random.default_rng(a.seed)
    lum = rgb.mean(2, keepdims=True)

    if a.vintage:
        # map indigo lightness onto a faded mid-blue ramp, lighter down the thighs
        t = np.clip((lum - 20) / 120, 0, 1)
        dark, light = np.array([46, 62, 92.]), np.array([118, 140, 172.])
        y = np.linspace(0, 1, H)[:, None, None]
        x = np.linspace(-1, 1, W)[None, :, None]
        thigh = np.exp(-((y - .42) / .2) ** 2) * (np.exp(-((x + .45) / .2) ** 2) + np.exp(-((x - .45) / .2) ** 2))
        rgb = dark + (light - dark) * np.clip(t * 1.1 + thigh * .28, 0, 1)
        lines = lum < 25
        rgb = np.where(lines, rgb * .55, rgb)

    k = a.wash
    if k:
        grey = rgb.mean(2, keepdims=True)
        rgb = grey + (rgb - grey) * (1 - .22 * k)          # a little less saturated
        rgb = rgb * (1 - .14 * k) + 255 * .11 * k          # lifted blacks, softer whites
        blot = gaussian_filter(rng.normal(0, 1, (H, W)), 18)
        blot = blot / (np.abs(blot).max() + 1e-6)
        rgb = rgb * (1 + .05 * k * blot[..., None])        # uneven garment dye
        rgb = rgb + rng.normal(0, 3.5 * k, (H, W, 1))      # fine grain
    out = np.concatenate([np.clip(rgb, 0, 255), al], 2).astype(np.uint8)
    Image.fromarray(out, "RGBA").save(a.dst, quality=92)


if __name__ == "__main__":
    main()
