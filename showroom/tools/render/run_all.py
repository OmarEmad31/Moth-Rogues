"""Render every Issue 01 product shot.

    python showroom/tools/render/run_all.py <blender.exe> <work dir> <texture dir> [names...]

Texture dir holds the Poly Haven CC0 scans (2K JPG):
  cotton_jersey_{diff,nor_gl,rough}_2k.jpg
  denim_fabric_06_{diff,nor_gl,rough}_2k.jpg
  stretch_poplin_{diff,nor_gl,rough}_2k.jpg
Writes showroom/assets/renders/<name>.webp (transparent, floor shadow kept).
"""
import json, os, subprocess, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
SHOTS = os.path.join(ROOT, "showroom", "assets", "shots")
OUT = os.path.join(ROOT, "showroom", "assets", "renders")
blender, work, tex = sys.argv[1], sys.argv[2], sys.argv[3]
only = set(sys.argv[4:])

def fabric(name, tile):
    return {"diff": f"{tex}/{name}_diff_2k.jpg", "nor": f"{tex}/{name}_nor_gl_2k.jpg", "rough": f"{tex}/{name}_rough_2k.jpg", "tile_m": tile}
JERSEY, DENIM, TWILL = fabric("cotton_jersey", 0.264), fabric("denim_fabric_06", 0.254), fabric("stretch_poplin", 0.29)

# name: (prep flags, fabric, cloth, extra job settings)
JOBS = {
    "tee-carbon":    (["--tonal"], JERSEY, "jersey", {"seed": 3}),
    "tee-cream":     (["--tonal"], JERSEY, "jersey", {"seed": 5}),
    "tee-coffee":    (["--tonal"], JERSEY, "jersey", {"seed": 8}),
    "stripe-navy":   (["--dark-only", "300,100,430,150"], JERSEY, "jersey", {"seed": 4}),
    "stripe-coffee": (["--dark-only", "300,100,430,150"], JERSEY, "jersey", {"seed": 6}),
    "polo-carbon":    (["--dark-only", "300,105,420,150"], JERSEY, "pique", {"seed": 2}),
    "polo-toffee": (["--dark-only", "300,105,420,150"], JERSEY, "pique", {"seed": 9}),
    "henley-front":  (["--tonal"], JERSEY, "jersey", {"seed": 11}),
    "henley-back":   (["--tonal", "200,45,320,85"], JERSEY, "jersey", {"seed": 12}),
    "roundel-front": (["135,100,400,140"], JERSEY, "jersey", {"seed": 13}),
    "roundel-back":  (["115,105,420,412"], JERSEY, "jersey", {"seed": 14}),
    "denim-indigo":  ([], DENIM, "denim", {"seed": 21, "thickness": 0.016, "pressure": 0.2}),
    "denim-black":   ([], DENIM, "denim", {"seed": 22, "thickness": 0.016, "pressure": 0.2}),
    "denim-white":   ([], DENIM, "denim", {"seed": 23, "thickness": 0.016, "pressure": 0.2}),
}

os.makedirs(OUT, exist_ok=True)
for name, (flags, fab, cloth, extra) in JOBS.items():
    if only and name not in only:
        continue
    prep = os.path.join(work, name)
    subprocess.run([sys.executable, os.path.join(HERE, "prep.py"), os.path.join(SHOTS, name + ".webp"), prep, *flags], check=True)
    png = os.path.join(work, "out", name + ".png")
    job = {"prep": prep, "out": png, "fabric": fab, "m_per_px": 0.00135, "cloth": cloth,
           "thickness": 0.012, "samples": 160, "px_per_m": 1500, **extra}
    jp = os.path.join(work, name + ".json"); json.dump(job, open(jp, "w"))
    r = subprocess.run([blender, "-b", "--python", os.path.join(HERE, "flatlay.py"), "--", jp], capture_output=True, text=True)
    if "RENDERED" not in r.stdout:
        print(name, "FAILED\n", r.stdout[-2000:], r.stderr[-2000:]); continue
    im = Image.open(png)
    box = Image.fromarray((np.array(im)[..., 3] > 6).astype(np.uint8) * 255).getbbox()
    im.crop(box).save(os.path.join(OUT, name + ".webp"), "WEBP", quality=90, method=6)
    print(name, "ok", im.crop(box).size, flush=True)
