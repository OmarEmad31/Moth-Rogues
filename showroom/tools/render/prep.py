"""Turn a cut-out mockup into render inputs: a print map, a seam map and an outline.

    python prep.py <shot.webp> <out_dir> [--keep x0,y0,x1,y1 ...]

The mockup stays the source of truth for colour, stripes, collars, logos
and print placement. Only two drawing conventions are changed, because a
real garment does not have them:
  * the black outline around the silhouette (the cloth's own edge replaces it);
  * thin dark drawn lines (seams, hems, stitch dashes). They are taken out
    of the colour and written to seam.png, which the renderer turns into
    real stitched grooves. Regions passed with --keep (prints, lettering)
    are left exactly as drawn.
"""
import json, os, sys
import cv2
import numpy as np

src, out = sys.argv[1], sys.argv[2]
args = sys.argv[3:]
mode = "both"                                   # which drawn lines are seams: both | dark
if "--dark-only" in args: mode = "dark"; args.remove("--dark-only")
tonal = "--tonal" in args                       # thread dyed to match the cloth
if tonal: args.remove("--tonal")
keep = [tuple(int(v) for v in a.split(",")) for a in args if a != "--keep"]
os.makedirs(out, exist_ok=True)

im = cv2.imread(src, cv2.IMREAD_UNCHANGED)          # BGRA
bgr, a = im[..., :3].copy(), im[..., 3]
mask = (a > 128).astype(np.uint8)
h, w = mask.shape

# Outline: the outermost ~4 px of the silhouette is the drawn black line.
inner = cv2.erode(mask, np.ones((3, 3), np.uint8), iterations=4)
band = (mask > 0) & (inner == 0)

# Thin dark lines inside the garment (1-4 px), found with a black-hat filter.
gray = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY)
hat = cv2.morphologyEx(gray, cv2.MORPH_BLACKHAT, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))
sat = cv2.cvtColor(bgr, cv2.COLOR_BGR2HSV)[..., 1]
dark = (hat > 22) & (sat < 60) & (inner > 0)   # drawn construction lines; coloured stripes and prints are not neutral
light = np.zeros_like(dark)
if mode == "both":   # light dashes = top-stitching thread drawn on darker cloth; the thread colour stays
    top = cv2.morphologyEx(gray, cv2.MORPH_TOPHAT, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))
    light = (top > 22) & (sat < 60) & (inner > 0)
for x0, y0, x1, y1 in keep:
    dark[y0:y1, x0:x1] = False; light[y0:y1, x0:x1] = False
lines = (dark | light).astype(np.uint8)

# Colour with the outline and the dark drawn lines filled from their surroundings.
fill = ((band | dark) * 255).astype(np.uint8)
fill = cv2.dilate(fill, np.ones((3, 3), np.uint8))
fill[inner == 0] = 255
clean = cv2.inpaint(bgr, fill & (mask * 255), 5, cv2.INPAINT_TELEA)
if tonal and light.any():
    # Drawn white dashes stand for stitching; on a garment-dyed tee the thread
    # takes the cloth colour, a touch lighter. The groove still comes from seam.png.
    base = cv2.inpaint(clean, (cv2.dilate(light.astype(np.uint8), np.ones((3, 3), np.uint8)) * 255), 5, cv2.INPAINT_TELEA)
    lm = light[..., None]
    clean = np.where(lm, np.clip(base.astype(np.int16) + 14, 0, 255).astype(np.uint8), clean)
# Bleed colour past the edge so the cloth's rounded rim never samples grey card.
outside = ((inner == 0) * 255).astype(np.uint8)
clean = cv2.inpaint(clean, outside, 9, cv2.INPAINT_TELEA)
pad = 40
clean = cv2.copyMakeBorder(clean, pad, pad, pad, pad, cv2.BORDER_REPLICATE)
cv2.imwrite(os.path.join(out, "print.png"), clean)

seam = cv2.GaussianBlur((lines * 255).astype(np.uint8), (0, 0), 0.9)
seam = cv2.copyMakeBorder(seam, pad, pad, pad, pad, cv2.BORDER_CONSTANT, value=0)
cv2.imwrite(os.path.join(out, "seam.png"), seam)

# The renderer rounds the cloth edge outward by ~4 px, so trace the outline 4 px inside.
cnts, _ = cv2.findContours(cv2.erode(mask, np.ones((3, 3), np.uint8), iterations=4), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
c = max(cnts, key=cv2.contourArea)
c = cv2.approxPolyDP(c, 1.2, True)[:, 0, :]
json.dump({"w": w, "h": h, "pad": pad, "outline": c.tolist()}, open(os.path.join(out, "shape.json"), "w"))
print(os.path.basename(src), "points", len(c), "seam px", int(lines.sum()))
