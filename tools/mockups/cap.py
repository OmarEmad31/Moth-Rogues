"""Draw the Rogue Cap front mockup as a three-quarter view, so the brim reads.

    python tools/mockups/cap.py <out_dir>

Writes cap-front.html (1173 x 742, the size of the old cap mockup); screenshot
it with a headless browser. Washed ash six-panel cap, unstructured, with a
soft curved brim pointing left and a clean front.
"""
import os
import sys

BG = "#D5D6D1"
ASH, ASH_D, ASH_DD = "#B3B2AE", "#9C9B97", "#7E7D79"
INK = "#1D1D1B"
STITCH = 'stroke-dasharray="5 4"'

CROWN = "M398 452 C388 330 470 214 612 206 C752 200 836 312 822 452 Z"
BRIM_TOP = "M590 452 C500 440 330 438 190 486 C236 520 400 528 560 484 Z"
BRIM_UNDER = "M190 486 C236 520 400 528 560 484 L566 496 C400 542 232 534 186 497 Z"


def page():
    seams = (
        f'<path d="M612 208 C560 260 520 350 512 450" fill="none" stroke="{ASH_DD}" stroke-width="2.2"/>'
        f'<path d="M612 208 C660 262 702 350 716 452" fill="none" stroke="{ASH_DD}" stroke-width="2.2"/>'
        f'<path d="M604 212 C552 264 512 352 504 450" fill="none" stroke="#6E6D69" stroke-width="1.4" {STITCH}/>'
        f'<path d="M620 212 C668 266 710 352 724 452" fill="none" stroke="#6E6D69" stroke-width="1.4" {STITCH}/>'
        f'<path d="M612 208 C650 250 760 330 800 440" fill="none" stroke="{ASH_D}" stroke-width="1.6"/>'
    )
    band = (f'<path d="M402 426 C540 436 690 438 818 426" fill="none" stroke="#6E6D69" stroke-width="1.4" {STITCH}/>')
    brim_stitch = "".join(
        f'<path d="M{560 - k * 8} {454 + k * 3} C{470 - k * 4} {446 + k * 3} {330} {446 + k * 4} {214 + k * 4} {488 + k * 1}" '
        f'fill="none" stroke="#6E6D69" stroke-width="1.3" {STITCH}/>' for k in (1, 3, 5))
    eyelets = "".join(f'<circle cx="{x}" cy="{y}" r="5" fill="{ASH_DD}"/><circle cx="{x}" cy="{y}" r="2.2" fill="{ASH}"/>'
                      for x, y in ((548, 300), (690, 298), (770, 330)))
    svg = (f'<svg viewBox="0 0 1173 742" width="1173" height="742" xmlns="http://www.w3.org/2000/svg">'
           '<defs><radialGradient id="cg" cx="40%" cy="25%" r="80%"><stop offset="0" stop-color="#C4C3BF"/>'
           f'<stop offset="1" stop-color="{ASH_D}"/></radialGradient>'
           '<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3"/>'
           '<feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .08 0"/><feComposite in2="SourceGraphic" operator="in"/></filter></defs>'
           f'<path d="{BRIM_UNDER}" fill="{ASH_DD}" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>'
           f'<path d="{CROWN}" fill="url(#cg)" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>'
           f'<path d="{CROWN}" fill="#000" filter="url(#grain)"/>'
           + seams + band + eyelets +
           f'<path d="M398 452 C540 462 690 464 822 452" fill="none" stroke="{INK}" stroke-width="3"/>'
           f'<path d="{BRIM_TOP}" fill="{ASH}" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>'
           + brim_stitch +
           f'<ellipse cx="612" cy="205" rx="20" ry="8" fill="{ASH_D}" stroke="{INK}" stroke-width="2.4"/>'
           '</svg>')
    return (f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>html,body{{margin:0;background:{BG}}}'
            f'svg{{display:block}}</style></head><body>{svg}</body></html>')


if __name__ == "__main__":
    p = os.path.join(sys.argv[1], "cap-front.html")
    with open(p, "w", encoding="utf-8") as fh:
        fh.write(page())
    print(p)
