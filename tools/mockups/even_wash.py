"""Even out the denim wash: remove the blotchy thigh and knee fades.

    python tools/mockups/even_wash.py <in.webp> <out.webp>

The large-scale brightness of the denim is measured with a blur that ignores
outlines and stitching, divided out, and replaced by one gentle top-to-bottom
fade. Small detail (stitches, seams, pockets, outlines) is untouched, so the
garment keeps its drawing and loses only the wash marks.
"""
import sys

import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter

BG = np.array([213, 214, 209], float)


def main():
    src, dst = sys.argv[1:3]
    im = Image.open(src).convert("RGB")
    a = np.asarray(im, float)
    garment = np.abs(a - BG).sum(2) > 18
    med = np.median(a[garment], axis=0)
    cloth = garment & (np.abs(a - med).sum(2) < 90)          # plain cloth, not outline or stitches
    w = gaussian_filter(cloth.astype(float), 9)
    low = np.stack([gaussian_filter(a[..., c] * cloth, 9) for c in range(3)], 2) / np.maximum(w, 1e-3)[..., None]
    H = a.shape[0]
    ys = np.flatnonzero(garment.any(1))
    t = np.clip((np.arange(H) - ys[0]) / max(1, ys[-1] - ys[0]), 0, 1)
    target = med[None, None, :] * (1.03 - .06 * t)[:, None, None]   # slightly lighter at the hip, even below
    out = a.copy()
    k = garment & (w > .05)
    out[k] = (a / np.maximum(low, 1) * target)[k]
    Image.fromarray(out.clip(0, 255).astype(np.uint8)).save(dst, "WEBP", quality=92, method=6)
    print(dst)


if __name__ == "__main__":
    main()
