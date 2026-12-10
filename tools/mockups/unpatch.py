"""Take the signature patch off a striped mockup and stitch the signature straight onto the stripes.

    python tools/mockups/unpatch.py <src> <out> <x0,y0,x1,y1> [thread hex]

The box is the patch. Stripes run horizontally, so each row under the patch is
refilled with the stripe colour just left of it. The signature is lifted from
the patch (its dark ink) and, if a thread colour is given, laid back on the
stripes in that colour. Without a thread colour only the patch is removed and
the signature mask is saved next to <out> as <out>.sig.png for a later pass.
"""
import sys
import numpy as np
from PIL import Image

src, out, box = sys.argv[1:4]
thread = sys.argv[4] if len(sys.argv) > 4 else None
x0, y0, x1, y1 = (int(v) for v in box.split(","))
a = np.array(Image.open(src).convert("RGB"), dtype=np.float32)

# signature mask from the patch: ink darker than the patch cloth
inner = a[y0 + 3:y1 - 3, x0 + 4:x1 - 4]
lum = inner @ np.array([0.299, 0.587, 0.114], dtype=np.float32)
bg = np.percentile(lum, 70)
sig = np.zeros(a.shape[:2], dtype=np.float32)
sig[y0 + 3:y1 - 3, x0 + 4:x1 - 4] = np.clip((bg - 8 - lum) / 90, 0, 1)

# refill the patch rows with the stripe colour left of the patch
ref = a[:, x0 - 12:x0 - 4].mean(axis=1)
a[y0:y1, x0:x1] = ref[y0:y1, None, :]

if thread:
    h = thread.lstrip("#")
    t = np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], dtype=np.float32)
    a = a * (1 - sig[..., None]) + t * sig[..., None]
else:
    Image.fromarray((sig * 255).astype(np.uint8)).save(out + ".sig.png")
Image.fromarray(np.clip(a, 0, 255).round().astype(np.uint8)).save(out, "WEBP" if out.endswith(".webp") else "PNG", quality=92, method=6)
print(out, "signature px:", int((sig > 0.5).sum()))
