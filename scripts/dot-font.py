# Makes the two fonts headings in dots are set in, as ordinary text: the Jersey 10 pixel font with its pixels drawn as
# round dots, one to a pixel for section headings (Jersey10Dots, styles/dot-heading.css), or two by two for big titles
# (Jersey10FineDots, styles/dot-title.css). Run it only to change the dots or the letters they cover:
#
#   uv run --with fonttools --with brotli python scripts/dot-font.py path/to/Jersey10-Regular.ttf
#
# The source is Google Fonts' Jersey10-Regular.ttf. All three fonts are under the SIL Open Font License (Jersey10-OFL.txt).
import math
import sys

from fontTools.fontBuilder import FontBuilder
from fontTools.pens.pointInsidePen import PointInsidePen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont

SOURCE_PIXEL = 75  # Jersey 10's own pixel, in its units; every point and width in it is a multiple of this
PIXEL = 100  # a pixel in the new fonts
EM = 16  # pixels to the em, so at 32px a pixel is 2px, at 48px 3px, at 64px 4px
ASCENT, DESCENT = 12, 4  # in pixels; capitals are 10 tall, and y and g reach 2 below the line
# Each font: its name, how many dots across one of its pixels, and a dot's radius as a share of the dots' spacing. The
# titles' dots just touch, and the headings' just overlap, as small dots look dimmer: close enough to match on a page
# with both
FONTS = [("Jersey 10 Dots", 1, 0.52), ("Jersey 10 Fine Dots", 2, 0.5)]


def wanted(code):
    """Latin, its accents, and common punctuation and arrows."""
    return 0x20 <= code <= 0x17F or 0x2010 <= code <= 0x2044 or code in (0x20AC, 0x2122, 0x2212)


def dot(pen, cx, cy, radius):
    """A circle, as eight curves whose control points sit just outside it."""
    r = radius / math.cos(math.pi / 8)
    points = [
        (round(cx + r * math.cos(a)), round(cy + r * math.sin(a)))
        for a in (-math.pi / 8 - i * math.pi / 4 for i in range(8))
    ]
    pen.qCurveTo(*points, None)
    pen.closePath()


def pixels(glyph_set, name):
    """The pixels a letter fills, as columns and rows, each judged at its middle."""
    for row in range(-6, 18):
        for col in range(-4, 24):
            inside = PointInsidePen(glyph_set, ((col + 0.5) * SOURCE_PIXEL, (row + 0.5) * SOURCE_PIXEL))
            glyph_set[name].draw(inside)
            if inside.getResult():
                yield col, row


source = TTFont(sys.argv[1])
source_glyphs = source.getGlyphSet()
cmap = {code: name for code, name in source.getBestCmap().items() if wanted(code)}
names = [".notdef", *sorted(set(cmap.values()) - {".notdef"})]
filled = {name: list(pixels(source_glyphs, name)) for name in names}

for family, across, share in FONTS:
    gap = PIXEL / across
    glyphs, metrics = {}, {}
    for name in names:
        width = source_glyphs[name].width
        assert width % SOURCE_PIXEL == 0, name
        pen = TTGlyphPen(None)
        for col, row in filled[name]:
            for i in range(across):
                for j in range(across):
                    dot(pen, col * PIXEL + (i + 0.5) * gap, row * PIXEL + (j + 0.5) * gap, gap * share)
        glyphs[name] = pen.glyph()
        metrics[name] = width // SOURCE_PIXEL * PIXEL

    font = FontBuilder(EM * PIXEL, isTTF=True)
    font.setupGlyphOrder(names)
    font.setupCharacterMap(cmap)
    font.setupGlyf(glyphs)
    font.setupHorizontalMetrics({n: (w, getattr(font.font["glyf"][n], "xMin", 0)) for n, w in metrics.items()})
    font.setupHorizontalHeader(ascent=ASCENT * PIXEL, descent=-DESCENT * PIXEL)
    file = f"{family.replace(' ', '')}-Regular"
    font.setupNameTable(
        {
            "copyright": "Copyright 2023 The Soft Type Project Authors (https://github.com/scfried/soft-type-jersey)",
            "familyName": family,
            "styleName": "Regular",
            "uniqueFontIdentifier": f"{family} Regular",
            "fullName": f"{family} Regular",
            "psName": file,
            "version": "Version 1.000",
            "licenseDescription": "This Font Software is licensed under the SIL Open Font License, Version 1.1.",
            "licenseInfoURL": "https://openfontlicense.org",
        }
    )
    font.setupOS2(
        sTypoAscender=ASCENT * PIXEL,
        sTypoDescender=-DESCENT * PIXEL,
        sTypoLineGap=0,
        usWinAscent=ASCENT * PIXEL,
        usWinDescent=DESCENT * PIXEL,
        sCapHeight=10 * PIXEL,
        sxHeight=8 * PIXEL,
    )
    font.setupPost()
    font.font.flavor = "woff2"
    out = f"src/app/fonts/{file}.woff2"
    font.save(out)
    print(f"{out}: {len(cmap)} characters")
