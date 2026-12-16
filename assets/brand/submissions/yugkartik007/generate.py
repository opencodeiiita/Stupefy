#!/usr/bin/env python3
"""Stupefy brand asset generator — 'The Emphasis Spark'.

Parametric, hand-crafted vector geometry. No raster sources, no AI image
generation. Wordmark outlines are extracted from Space Grotesk (OFL 1.1)
and embedded as clean <path> data, keeping every SVG fully editable.
"""
import math
import os

from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.misc.transform import Transform
from fontTools.ttLib import TTFont

HERE = os.path.dirname(os.path.abspath(__file__))
FONT = os.path.join(HERE, "fonts", "SpaceGrotesk-Bold.ttf")
OUT = os.path.join(HERE, "out")
os.makedirs(OUT, exist_ok=True)

# ---------------------------------------------------------------- palette --
INK_LIGHT = "#3B348C"      # indigo rays on light bg
GLOW_TOP = "#F59E0B"       # amber gradient start (light)
GLOW_BOT = "#C2410C"       # burnt-ember gradient end (light)
CORE_LIGHT = "#EA580C"

RAY_DARK = "#B4A7F6"       # luminous lavender rays on dark bg
GLOW_TOP_D = "#FFE066"     # yellow gradient start (dark)
GLOW_BOT_D = "#FF9F1C"     # amber gradient end (dark)
CORE_DARK = "#FFC53D"

TEXT_LIGHT = "#2B2668"     # wordmark ink on light bg
TEXT_DARK = "#F4F1FF"      # wordmark ink on dark bg

# ------------------------------------------------------------ font setup --
font = TTFont(FONT)
UPM = font["head"].unitsPerEm
cmap = font.getBestCmap()
gs = font.getGlyphSet()
hmtx = font["hmtx"]


def word_paths(word):
    x = 0.0
    ds = []
    for ch in word:
        gname = cmap[ord(ch)]
        pen = SVGPathPen(gs)
        tpen = TransformPen(pen, Transform(1, 0, 0, 1, x, 0))
        gs[gname].draw(tpen)
        d = pen.getCommands()
        if d:
            ds.append(d)
        x += hmtx[gname][0]
    return " ".join(ds), x


def word_bbox(word):
    x = 0.0
    xmin = ymin = 1e9
    xmax = ymax = -1e9
    for ch in word:
        gname = cmap[ord(ch)]
        bp = BoundsPen(gs)
        gs[gname].draw(bp)
        if bp.bounds:
            gx0, gy0, gx1, gy1 = bp.bounds
            xmin = min(xmin, gx0 + x)
            ymin = min(ymin, gy0)
            xmax = max(xmax, gx1 + x)
            ymax = max(ymax, gy1)
        x += hmtx[gname][0]
    return xmin, ymin, xmax, ymax


WORD = "Stupefy"
word_d, _ = word_paths(WORD)
wx0, wy0, wx1, wy1 = word_bbox(WORD)

# ------------------------------------------------------------- mark parts --
CX = CY = 256.0
R0, R1, R_LONG = 70.0, 172.0, 218.0
STROKE = 46.0
ANGLES = [90, 150, 210, 270, 330, 30]
LONG_ANGLES = {90}


def ray_path(angle_deg):
    a = math.radians(angle_deg)
    r1 = R_LONG if angle_deg in LONG_ANGLES else R1
    x0 = CX + R0 * math.cos(a)
    y0 = CY - R0 * math.sin(a)
    x1 = CX + r1 * math.cos(a)
    y1 = CY - r1 * math.sin(a)
    return (f'<path d="M {x0:.1f} {y0:.1f} L {x1:.1f} {y1:.1f}" '
            f'stroke-linecap="round" fill="none" stroke-width="{STROKE:g}"/>')


def mark_group(ray_color, core_color, grad_id=None):
    """Rays + core. Gradient applies to the long top ray and the core."""
    els = ['<g id="mark">']
    els.append('  <g id="rays">')
    for ang in ANGLES:
        d = ray_path(ang)
        if ang in LONG_ANGLES:
            color = f"url(#{grad_id})" if grad_id else core_color
        else:
            color = ray_color
        els.append("    " + d.replace('stroke-width', f'stroke="{color}" stroke-width'))
    els.append("  </g>")
    els.append(f'  <circle id="core" cx="{CX}" cy="{CY}" r="40" fill="{core_color}"/>')
    els.append("</g>")
    return els


def defs(grad_id, top, bot):
    return (f'<defs><linearGradient id="{grad_id}" x1="0" y1="0" x2="0" y2="1">'
            f'<stop offset="0" stop-color="{top}"/>'
            f'<stop offset="1" stop-color="{bot}"/>'
            f'</linearGradient></defs>')


# --------------------------------------------------------------- mark svg --
def write_mark(fname, ray_color, core_color, grad_id, top, bot):
    els = [defs(grad_id, top, bot)]
    els += mark_group(ray_color, core_color, grad_id)
    body = "\n  ".join(els)
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" '
           f'width="512" height="512" role="img" aria-label="Stupefy logo">\n'
           f'  <title>Stupefy</title>\n  {body}\n</svg>\n')
    with open(os.path.join(OUT, fname), "w") as fh:
        fh.write(svg)
    print("wrote", fname, len(svg), "bytes")


# ------------------------------------------------------------ wordmark svg --
def write_wordmark(fname, ray_color, core_color, grad_id, top, bot, text_color):
    cap_target = 200.0                 # text cap height in px
    scale = cap_target / wy1
    gap = 64.0
    margin = 32.0
    box_h = 512.0 + 2 * margin
    mark_ty = box_h / 2.0 - CY         # center mark on box midline
    tx0 = margin + 512.0 + gap
    ink_mid = (wy0 + wy1) / 2.0
    baseline = box_h / 2.0 + ink_mid * scale  # font y-up vs svg y-down
    tw = (wx1 - wx0) * scale
    box_w = tx0 + tw + margin

    els = [defs(grad_id, top, bot)]
    els.append(f'<g id="logo-mark" transform="translate({margin:g} {mark_ty:.1f})">')
    els += ["  " + e for e in mark_group(ray_color, core_color, grad_id)]
    els.append("</g>")
    els.append(f'<g id="wordmark" transform="translate({tx0 - wx0 * scale:.1f} {baseline:.1f}) '
               f'scale({scale:.6f} {-scale:.6f})">')
    els.append(f'  <path fill="{text_color}" d="{word_d}"/>')
    els.append("</g>")
    body = "\n  ".join(els)
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {box_w:.0f} {box_h:.0f}" '
           f'width="{box_w:.0f}" height="{box_h:.0f}" role="img" aria-label="Stupefy">\n'
           f'  <title>Stupefy wordmark</title>\n  {body}\n</svg>\n')
    with open(os.path.join(OUT, fname), "w") as fh:
        fh.write(svg)
    print("wrote", fname, f"{box_w:.0f}x{box_h:.0f}", len(svg), "bytes")


# ------------------------------------------------------------- favicon svg --
def write_favicon():
    """Tightened derivative of the mark: bigger core, shorter rays so the
    glyph stays legible at 16px."""
    els = [defs("fg", GLOW_TOP, GLOW_BOT), '<g id="mark">']
    for ang in ANGLES:
        a = math.radians(ang)
        long_ray = ang in LONG_ANGLES
        r1 = 216.0 if long_ray else 160.0
        x0 = CX + 52 * math.cos(a)
        y0 = CY - 52 * math.sin(a)
        x1 = CX + r1 * math.cos(a)
        y1 = CY - r1 * math.sin(a)
        color = "url(#fg)" if long_ray else INK_LIGHT
        els.append(f'  <path d="M {x0:.1f} {y0:.1f} L {x1:.1f} {y1:.1f}" stroke="{color}" '
                   f'stroke-linecap="round" fill="none" stroke-width="62"/>')
    els.append(f'  <circle id="core" cx="{CX}" cy="{CY}" r="58" fill="{CORE_LIGHT}"/>')
    els.append("</g>")
    svg = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" '
           'width="512" height="512">\n  ' + "\n  ".join(els) + "\n</svg>\n")
    with open(os.path.join(OUT, "favicon.svg"), "w") as fh:
        fh.write(svg)
    print("wrote favicon.svg", len(svg), "bytes")


# ----------------------------------------------------- layered source svg --
def write_source():
    """Editable master: wordmark-light with named, well-grouped layers."""
    els = ['<!-- Stupefy brand master source - "The Emphasis Spark"',
           '     Layers: logo-mark (rays + spark core) and wordmark (Space Grotesk',
           '     Bold, OFL 1.1, converted to outlines). Regenerated by generate.py. -->',
           defs("gl", GLOW_TOP, GLOW_BOT)]
    scale = 200.0 / wy1
    box_h = 576.0
    tx0 = 32.0 + 512.0 + 64.0
    baseline = box_h / 2.0 - (wy0 + wy1) / 2.0 * scale
    els.append('<g id="logo-mark" transform="translate(32 32)">')
    els += ["  " + e for e in mark_group(INK_LIGHT, CORE_LIGHT, "gl")]
    els.append("</g>")
    els.append(f'<g id="wordmark" transform="translate({tx0 - wx0 * scale:.1f} {baseline:.1f}) '
               f'scale({scale:.6f} {-scale:.6f})">')
    els.append(f'  <path fill="{TEXT_LIGHT}" d="{word_d}"/>')
    els.append("</g>")
    body = "\n".join(els)
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1716 576" '
           f'width="1716" height="576">\n  {body}\n</svg>\n')
    with open(os.path.join(OUT, "source.svg"), "w") as fh:
        fh.write(svg)
    print("wrote source.svg", len(svg), "bytes")


# ----------------------------------------------------------------- output --
write_mark("logo-light.svg", INK_LIGHT, CORE_LIGHT, "gl", GLOW_TOP, GLOW_BOT)
write_mark("logo-dark.svg", RAY_DARK, CORE_DARK, "gd", GLOW_TOP_D, GLOW_BOT_D)
write_wordmark("wordmark-light.svg", INK_LIGHT, CORE_LIGHT, "gl", GLOW_TOP, GLOW_BOT, TEXT_LIGHT)
write_wordmark("wordmark-dark.svg", RAY_DARK, CORE_DARK, "gd", GLOW_TOP_D, GLOW_BOT_D, TEXT_DARK)
write_favicon()
write_source()
print("done")
