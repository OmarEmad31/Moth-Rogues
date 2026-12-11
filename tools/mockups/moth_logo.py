"""The Moth Rogues moth mark, drawn properly, plus a comparison sheet.

    python tools/mockups/moth_logo.py <out_dir>

Writes moth-marks.html into <out_dir>: every variant large, at small sizes
(32 and 16 px, as on a label or favicon) and on a chest. Each mark is drawn
in a 200 x 200 box, centred on x = 100, as the right half mirrored, so the
two sides always match.
"""
import os
import sys

INK = "#1D1D1B"


def mirror(d):
    return f'<path d="{d}"/><path d="{d}" transform="translate(200 0) scale(-1 1)"/>'


# right half of each part. A moth, not a butterfly: long swept-back forewings,
# small hindwings tucked under them, a thick body and comb-like antennae.
FORE = "M107 84 C132 70 170 66 190 72 C190 86 168 108 136 116 C122 119 111 114 107 106 Z"
HIND = "M107 110 C122 115 138 124 140 138 C132 150 116 146 107 132 Z"
ANT_LEAF = "M102 76 C106 64 114 55 126 50 C123 58 114 68 104 78 Z"     # feathered antenna as a slim leaf
ANT = "M101 76 C105 64 113 55 124 50"


def body(fill=INK):
    return (f'<ellipse cx="100" cy="90" rx="7.5" ry="13" fill="{fill}"/>'
            f'<path d="M93.5 104 C93 122 97 140 100 150 C103 140 107 122 106.5 104 Z" fill="{fill}"/>')


def spread():
    """A: spread moth, solid; thin gaps keep wings and body apart."""
    return (f'<g fill="{INK}">{mirror(FORE)}{mirror(HIND)}{mirror(ANT_LEAF)}</g>' + body())


def spread_cut():
    """B: spread moth with a wing line cut in, like the dark band on real moth wings."""
    band = "M114 100 C136 96 162 86 182 76"
    return (spread()
            + f'<g fill="none" stroke="#F3F1EA" stroke-width="3" stroke-linecap="round">{mirror(band)}</g>')


REST = "M104 74 C116 96 146 130 162 156 C140 160 118 154 104 146 Z"


def resting():
    """C: moth at rest, wings folded into a triangle; the most moth-like silhouette."""
    return (f'<g fill="{INK}">{mirror(REST)}{mirror("M102 70 C108 58 118 50 130 46 C126 55 116 63 104 72 Z")}</g>'
            f'<ellipse cx="100" cy="72" rx="7" ry="9" fill="{INK}"/>'
            f'<path d="M100 82 V150" stroke="#F3F1EA" stroke-width="2.4"/>')


def resting_line():
    """D: the resting moth as a monoline; embroiders cleanly."""
    return (f'<g fill="none" stroke="{INK}" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round">'
            f'{mirror(REST)}{mirror(ANT)}<ellipse cx="100" cy="72" rx="7" ry="9"/><path d="M100 82 V146"/></g>')


def line():
    """E: spread moth as a monoline."""
    return (f'<g fill="none" stroke="{INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">'
            f'{mirror(FORE)}{mirror(HIND)}{mirror(ANT)}'
            '<ellipse cx="100" cy="90" rx="7.5" ry="13"/>'
            '<path d="M93.5 104 C93 122 97 140 100 150 C103 140 107 122 106.5 104 Z"/></g>')


def badge():
    """F: the spread moth knocked out of a circle, for patches, stickers and the profile picture."""
    return (f'<circle cx="100" cy="100" r="96" fill="{INK}"/>'
            f'<g transform="translate(100 104) scale(.7) translate(-100 -100)">'
            + spread().replace(INK, "#F3F1EA") + '</g>')


MARKS = [("A", "Spread moth", spread), ("B", "Spread moth, wing band", spread_cut),
         ("C", "Resting moth", resting), ("D", "Resting moth, line", resting_line),
         ("E", "Spread moth, line", line), ("F", "Badge", badge)]
OLD = ('<g transform="translate(100 100) scale(2.4) translate(-120 -100)" fill="none" stroke="#1D1D1B" stroke-width="1.2">'
       '<ellipse cx="99" cy="94" rx="24" ry="10" transform="rotate(-6 99 94)"/>'
       '<ellipse cx="141" cy="94" rx="24" ry="10" transform="rotate(6 141 94)"/>'
       '<ellipse cx="106" cy="109" rx="14" ry="7.5" transform="rotate(-38 106 109)"/>'
       '<ellipse cx="134" cy="109" rx="14" ry="7.5" transform="rotate(38 134 109)"/>'
       '<rect x="117" y="86" width="6" height="30" rx="3" fill="#1D1D1B"/></g>')


def svg(inner, size):
    return f'<svg viewBox="0 0 200 200" width="{size}" height="{size}">{inner}</svg>'


def sheet():
    cells = []
    for key, name, fn in MARKS:
        m = fn()
        cells.append(
            f'<div class="c"><p><b>{key}</b> {name}</p>{svg(m, 200)}'
            f'<div class="small">{svg(m, 48)}{svg(m, 32)}{svg(m, 16)}</div>'
            f'<div class="tee"><div class="chest">{svg(m, 30)}</div></div></div>')
    cells.append(f'<div class="c old" style="display:none"><p><b>Now</b> current moth</p>{svg(OLD, 200)}'
                 f'<div class="small">{svg(OLD, 48)}{svg(OLD, 32)}{svg(OLD, 16)}</div><div class="tee"><div class="chest">{svg(OLD, 30)}</div></div></div>')
    return ('<!DOCTYPE html><html><head><meta charset="utf-8"><style>'
            'body{margin:0;background:#fff;font:14px Arial,sans-serif;color:#222}'
            '.g{display:grid;grid-template-columns:repeat(3,1fr);gap:0;width:1200px}'
            '.c{border:1px solid #e4e4e0;padding:16px 20px;display:flex;flex-direction:column;align-items:center;gap:10px;background:#F3F1EA}'
            '.c p{align-self:flex-start;margin:0}.old{background:#ECEAE3}'
            '.small{display:flex;gap:18px;align-items:flex-end}'
            '.tee{width:220px;height:120px;background:#E8DDC3;border-radius:10px;position:relative}'
            '.chest{position:absolute;right:46px;top:30px}'
            '</style></head><body><div class="g">' + "".join(cells) + '</div></body></html>')


if __name__ == "__main__":
    out = sys.argv[1]
    p = os.path.join(out, "moth-marks.html")
    with open(p, "w", encoding="utf-8") as fh:
        fh.write(sheet())
    print(p)
