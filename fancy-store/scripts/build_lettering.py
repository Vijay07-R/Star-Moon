"""Turns Anek glyphs into outlines that the 3D headings extrude.

pip install fonttools brotli skia-pathops
"""
import glob, json, os
from fontTools.ttLib import TTFont
from fontTools.ttLib.removeOverlaps import removeOverlaps
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.basePen import decomposeQuadraticSegment

HERE = os.path.dirname(os.path.abspath(__file__))
FILES = f"{HERE}/../node_modules/@fontsource-variable/anek-tamil/files/anek-tamil-{{}}-standard-normal.woff2"
CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789.,?!'&-₹"
out = {"glyphs": {}}
for subset in ("latin", "latin-ext", "extra", "tamil"):
    font = instantiateVariableFont(TTFont(FILES.format(subset)), {"wght": 800, "wdth": 118})
    cmap, glyphs = font.getBestCmap(), font.getGlyphSet()
    todo = [c for c in CHARS if ord(c) in cmap and c not in out["glyphs"]]
    if not todo:
        continue
    removeOverlaps(font, [cmap[ord(c)] for c in todo])
    glyphs, upm = font.getGlyphSet(), font["head"].unitsPerEm
    out.setdefault("ascent", font["hhea"].ascent / upm)
    out.setdefault("descent", -font["hhea"].descent / upm)
    n = lambda p: [round(p[0] / upm, 4), round(p[1] / upm, 4)]
    for c in todo:
        pen = DecomposingRecordingPen(glyphs)
        glyphs[cmap[ord(c)]].draw(pen)
        contours = []
        for op, pts in pen.value:
            if op == "moveTo":
                contours.append([n(pts[0])])
            elif op == "lineTo":
                contours[-1].append(n(pts[0]))
            elif op == "qCurveTo":
                if pts[-1] is None:  # closed curve with no on-curve point
                    pts = list(pts[:-1]); s = ((pts[-1][0]+pts[0][0])/2, (pts[-1][1]+pts[0][1])/2)
                    contours.append([n(s)]); pts.append(s)
                for a, b in decomposeQuadraticSegment(pts):
                    contours[-1].append(n(a) + n(b))
        out["glyphs"][c] = contours
missing = [c for c in CHARS if c not in out["glyphs"]]
assert not missing, missing
json.dump(out, open(f"{HERE}/../src/data/lettering.json", "w"), ensure_ascii=False, separators=(",", ":"))
print(len(out["glyphs"]), "glyphs", out["ascent"], out["descent"])
