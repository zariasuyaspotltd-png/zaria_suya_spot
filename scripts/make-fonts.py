"""Rebuild the web fonts: Archivo 800 at width 85 and Public Sans 400 to 700, subset to Latin and woff2.
Source fonts are in scripts/fonts-src (SIL Open Font License, see public/fonts/OFL-*.txt).
Run: python3 scripts/make-fonts.py"""
import os
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools import subset
here = os.path.dirname(os.path.abspath(__file__)); src = os.path.join(here, 'fonts-src'); out = os.path.join(here, '..', 'public', 'fonts')
UNI = list(range(0x20, 0x7F)) + list(range(0xA0, 0x100)) + [0x20A6, 0x2013, 0x2018, 0x2019, 0x201C, 0x201D, 0x2026, 0x2022, 0x00D7, 0x00A9]
def make(srcname, loc, outname, features):
    f = instancer.instantiateVariableFont(TTFont(os.path.join(src, srcname)), loc, inplace=False)
    o = subset.Options(); o.flavor = 'woff2'; o.layout_features = features; o.name_IDs = [1, 2, 3, 4, 6]; o.notdef_outline = True; o.hinting = False
    s = subset.Subsetter(o); s.populate(unicodes=UNI); s.subset(f); f.flavor = 'woff2'
    p = os.path.join(out, outname); f.save(p); print(outname, os.path.getsize(p), 'bytes')
make('Archivo[wdth,wght].ttf', {'wght': 800, 'wdth': 85}, 'archivo-800-w85.woff2', ['kern', 'liga', 'case'])
make('PublicSans[wght].ttf', {'wght': (400, 700)}, 'publicsans-400-700.woff2', ['kern', 'liga', 'tnum', 'lnum', 'pnum'])
