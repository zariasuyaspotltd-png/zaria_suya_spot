"""Estimate whether the hero's first screen fits at each viewport size.
Word widths come from the real fonts (Archivo 800 at width 85, Public Sans 400 and 600), measured into
font_metrics.json. Layout is still a model: real browsers decide in milestone 9."""
import json, os
M = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'font_metrics.json')))

def wrap(words, fs, width, face):
    """Greedy word wrap. face is a key in font_metrics.json."""
    sp = M['space'][face]
    lines, cur = 1, 0.0
    for w in words:
        ww = M[face][w] * fs
        add = ww if cur == 0 else sp * fs + ww
        if cur + add > width and cur > 0:
            lines += 1; cur = ww
        else:
            cur += add
    return lines

LOGO_ASPECT = 774 / 966  # height / width of the flat logo viewBox

def logo_h(w):
    return (96 if w < 768 else 120) * LOGO_ASPECT

def gutter(w):
    return 16 if w < 360 else 24 if w < 640 else 40 if w < 1200 else 64

HEAD = "Suya, off the grill in Zaria.".split()
SUPPORT = {"kilishi": "Kilishi, dambun nama and grilled chicken too.".split(),
           "hours": "Open every day, 6pm to midnight.".split()}
NAV = ["Menu", "Gallery", "Enquiry", "Visit"]

def nav_lines(nfs, cw):
    nl, cur = 1, 0.0
    for n in NAV:
        ww = M['publicsans600'][n] * nfs
        add = ww if cur == 0 else 24 + ww
        if cur + add > cw and cur > 0:
            nl += 1; cur = ww
        else:
            cur += add
    return nl

def estimate(w, h, support="hours", landscape_rule=False):
    g = gutter(w); cw = min(w, 1440) - 2 * g
    if landscape_rule:
        # short-viewport rule: headline = min(13vw, 12vh) with a 40 px floor, logo and links share a row when they fit
        fs = max(40, min(0.13 * w, 0.12 * h))
        hl = wrap(HEAD, fs, cw, 'archivo800w85')
        sl = wrap(SUPPORT[support], 24, cw, 'publicsans400')
        nfs = 16 if w < 360 else 18
        logo_w = (96 if w < 768 else 120)
        beside = nav_lines(nfs, max(cw - logo_w - 24, 1))
        nav_h = beside * nfs * 1.5
        header = logo_h(w) if nav_h <= logo_h(w) else logo_h(w) + nav_lines(nfs, cw) * nfs * 1.5
        total = 24 + header + 24 + hl * fs * 0.92 + 16 + sl * 24 * 1.3 + 24 + 56 + 8 + 24 + 24
        return fs, hl, total
    fs = min(max(56, 0.13 * w), 152)
    hl = wrap(HEAD, fs, cw, 'archivo800w85')
    nfs = 16 if w < 360 else 18
    nl = nav_lines(nfs, cw)
    sfs = 24 if w < 768 else 28
    sl = wrap(SUPPORT[support], sfs, min(cw, 36 * 16 * 1.5), 'publicsans400')
    total = 24 + logo_h(w) + 16 + nl * nfs * 1.5 + 24 + hl * fs * 0.92 + 24 + sl * sfs * 1.3 + 32 + 56 + 16 + 24 + 40
    return fs, hl, total

VIEWPORTS = [(280,653),(320,568),(360,640),(375,667),(390,844),(412,915),(430,932),(667,375),(844,390),(932,430),
             (744,1133),(768,1024),(820,1180),(1024,768),(1280,720),(1366,768),(1440,900),(1920,1080),(2560,1440)]

if __name__ == "__main__":
    for w, h in VIEWPORTS:
        fs, hl, t = estimate(w, h)
        line = f"{w}x{h}: headline {fs:.0f}px, {hl} lines, {t:.0f}px, {'fits' if t <= h else 'does not fit'}"
        if t > h:
            fs2, hl2, t2 = estimate(w, h, landscape_rule=True)
            line += f" | with landscape rule: {fs2:.0f}px, {hl2} lines, {t2:.0f}px, {'fits' if t2 <= h else 'does not fit'}"
        print(line)
