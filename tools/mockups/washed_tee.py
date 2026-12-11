"""Turn the blank cream tee mockup into washed garment bases.

    python tools/mockups/washed_tee.py <blank.png> <out_dir> <view>

Writes washed-<name>-<view>.png for every base in BASES: the tee recoloured,
with a soft blotchy garment-dye wash and fine grain, and for the ringer a
contrast neck band and sleeve bands.
"""
import os
import sys

import numpy as np
from PIL import Image, ImageFilter

CREAM = np.array([232, 221, 195], float)
BG = np.array([213, 214, 209], float)

BASES = {
    "charcoal": ((58, 57, 54), None),
    "black": ((36, 36, 35), None),
    "cream": ((228, 216, 190), None),
    "ringer": ((58, 57, 54), (196, 150, 52)),     # charcoal body, mustard trims
}


def body_mask(a):
    """Inside the garment: between the first and last dark outline pixel on each row."""
    dark = a.mean(2) < 110
    out = np.zeros(dark.shape, bool)
    for y in range(dark.shape[0]):
        xs = np.flatnonzero(dark[y])
        if len(xs) > 1:
            out[y, xs[0]:xs[-1] + 1] = True
    return out


def noise(shape, sigma, seed):
    rng = np.random.default_rng(seed)
    n = Image.fromarray((rng.random(shape) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(sigma))
    n = np.asarray(n, float)
    return (n - n.mean()) / (n.std() + 1e-6)


def main():
    src, out, view = sys.argv[1:4]
    a = np.asarray(Image.open(src).convert("RGB"), float)
    H, W, _ = a.shape
    m = body_mask(a)
    ratio = a / CREAM                                   # keeps outlines, folds and stitching
    wash = 1 + .045 * noise((H, W), 38, 7) + .018 * noise((H, W), 6, 11)
    grain = 1 + .025 * np.random.default_rng(3).standard_normal((H, W))
    for name, (col, trim) in BASES.items():
        col = np.array(col, float)
        dark = col.mean() < 120
        k = (wash * grain)[..., None]
        if dark:   # washed darks fade lighter, not darker
            body = col * ratio ** 1.0 * (1 + (k - 1) * 1.6)
        else:
            body = col * ratio * (1 + (k - 1) * .6)
        img = a.copy()
        img[m] = body[m]
        if trim is not None:
            t = np.array(trim, float) * (1 + (k - 1) * .6)
            band = np.zeros_like(m)
            # neck band: the light rib between the two neckline curves at the top of the body
            top = a[:130]
            nb = (np.abs(top - CREAM).sum(2) < 30) & m[:130]
            cols = np.arange(W)
            nb &= ((cols > 515) & (cols < 660))[None, :]
            rows = np.arange(130)[:, None]
            nb &= rows < (112 if view == "front" else 108)
            band[:130] = nb
            img[band] = (t * ratio)[band]
            # sleeve bands: a strip along each sleeve opening
            yy, xx = np.mgrid[0:H, 0:W]
            for (x0, y0), (x1, y1) in (((332, 314), (392, 340)), ((840, 314), (780, 342))):
                d = np.array([x1 - x0, y1 - y0], float)
                L = np.hypot(*d); u = d / L; nrm = np.array([-u[1], u[0]])
                if x1 < x0:
                    nrm = -nrm
                px, py = xx - x0, yy - y0
                along = px * u[0] + py * u[1]
                across = px * nrm[0] + py * nrm[1]
                strip = m & (along > -4) & (along < L + 4) & (np.abs(across + 9) < 9)
                img[strip] = (t * ratio)[strip]
        Image.fromarray(img.clip(0, 255).astype(np.uint8)).save(os.path.join(out, f"washed-{name}-{view}.png"))
        print(name, view)


if __name__ == "__main__":
    main()
