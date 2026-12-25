"""Milestone 5 checks. Run from the project folder: python3 tests/ds_checks.py"""
import re, os, glob, xml.etree.ElementTree as ET
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
tok = open(os.path.join(root, 'tokens', 'tokens.css'), encoding='utf-8').read()
docs = {os.path.basename(f): open(f, encoding='utf-8').read() for f in (glob.glob(os.path.join(root, 'docs', '*.md')) + glob.glob(os.path.join(root, '*.md')))}
issues, passed = [], []

def lum(h):
    h = h.lstrip('#'); r, g, b = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    f = lambda c: c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
def cr(a, b):
    la, lb = lum(a), lum(b); hi, lo = max(la, lb), min(la, lb); return (hi + 0.05) / (lo + 0.05)

def var(name):
    m = re.search(r'--' + re.escape(name) + r':\s*([^;]+);', tok); return m.group(1).strip() if m else None

# 1 palette
palette = {n: var('color-' + n) for n in ['navy', 'navy-deep', 'yellow', 'ash', 'white', 'muted', 'success', 'warning', 'danger']}
for n, v in palette.items():
    if not v or not re.fullmatch(r'#[0-9A-F]{6}', v): issues.append(('bad colour token', n, v))
passed.append('palette tokens: ' + str(len(palette)))
# no stray hex in tokens
for h in re.findall(r'#[0-9A-Fa-f]{6}\b', tok):
    if h.upper() not in {v.upper() for v in palette.values()}: issues.append(('stray hex in tokens', h))

# 2 contrast
need = [('navy', 'white', 4.5, 'body text on white'), ('white', 'navy', 4.5, 'text on navy'), ('navy', 'ash', 4.5, 'text on ash'),
        ('navy', 'yellow', 4.5, 'navy text on yellow'), ('yellow', 'navy', 4.5, 'prices and button on navy'),
        ('white', 'navy-deep', 4.5, 'text on deep navy'), ('yellow', 'navy-deep', 4.5, 'yellow on deep navy'),
        ('muted', 'white', 4.5, 'muted on white'), ('muted', 'ash', 4.5, 'muted on ash'),
        ('danger', 'white', 4.5, 'error text on white'), ('danger', 'ash', 4.5, 'error text on ash'),
        ('success', 'white', 4.5, 'success text on white'), ('warning', 'white', 4.5, 'warning text on white'),
        ('navy', 'white', 3.0, 'field border on white'), ('danger', 'white', 3.0, 'error border on white')]
ratios = {}
for fg, bg, mn, what in need:
    r = cr(palette[fg], palette[bg]); ratios[(fg, bg)] = r
    if r < mn: issues.append(('contrast fails', what, round(r, 2), mn))
passed.append('contrast pairs checked: ' + str(len(need)))
if cr(palette['yellow'], palette['white']) >= 4.5: issues.append(('yellow on white unexpectedly passes; rule text is wrong',))

# 3 type scale equals the master prompt
master = {'h1': 56, 'h2': 40, 'h3': 28, 'h4': 22, 'h5': 18, 'body-large': 20, 'body': 18, 'small': 16, 'caption': 14, 'button': 18}
for k, v in master.items():
    got = var('text-' + k)
    if got != f'{v}px': issues.append(('type size differs from the master prompt', k, got, v))
if var('text-hero') != 'clamp(3.5rem, 13vw, 9.5rem)': issues.append(('hero size', var('text-hero')))
passed.append('type scale matches the master prompt (hero is the documented exception)')

# 4 spacing
approved = {8, 16, 24, 32, 40, 48, 64, 80, 96, 128}
for m in re.finditer(r'--space-\d+:\s*(\d+)px', tok):
    if int(m.group(1)) not in approved: issues.append(('spacing not approved', m.group(0)))
for m in re.finditer(r'--(?:gutter|section-pad):\s*(\d+)px', tok):
    if int(m.group(1)) not in approved: issues.append(('gutter or padding not approved', m.group(0)))
passed.append('spacing uses approved values only')

# 5 radius, targets, motion
if var('radius-control') != '6px' or var('radius-image') != '10px': issues.append(('radius',))
if int(var('size-target')[:-2]) < 44 or int(var('size-control')[:-2]) < 44: issues.append(('touch target below 44',))
for k, v in {'duration-fast': '150ms', 'duration-base': '300ms', 'duration-slow': '600ms', 'hero-hold': '7s', 'hero-fade': '1.2s', 'hero-zoom': '1.2'}.items():
    if var(k) != v: issues.append(('motion token differs from docs/10', k, var(k), v))
passed.append('radius, targets and motion tokens match the specification')

# 6 docs use only token colours
allowed = {v.upper() for v in palette.values()} | {'#061D32', '#E9AD2F', '#FAEE9A', '#C0A802', '#FCE109'}   # the last three are shades sampled from the logo and recorded in docs/15   # the last two are the Sonmalan brand, used in docs 09 only
old = {'#131C57', '#F5D400', '#0B1240', '#E8E9EE', '#5B6475'}
for f, t in docs.items():
    for h in set(re.findall(r'#[0-9A-Fa-f]{6}\b', t)):
        if f in ('memory.md', '16-milestone-5-report.md'): continue   # history: records the colours that were in use at the time
        if h.upper() in old: issues.append(('old colour value still in docs', f, h))
        elif h.upper() not in allowed: issues.append(('unknown hex in docs', f, h))
passed.append('documents use the sampled token values')

# 7 logo files: the supplied logo and the cut-outs made from it
from PIL import Image
adir = os.path.join(root, 'assets', 'logo')
for name in ['zaria-suya-logo-original.jpg', 'logo-full.png', 'logo-keyline-full.png', 'logo-192.png', 'logo-384.png', 'logo-192.webp', 'logo-384.webp']:
    p = os.path.join(adir, name)
    if not os.path.exists(p): issues.append(('missing logo file', name)); continue
    im = Image.open(p)
    if name.endswith('.png') and im.mode != 'RGBA': issues.append(('logo cut-out has no transparency', name))
    if name == 'zaria-suya-logo-original.jpg' and im.size != (1024, 1024): issues.append(('original logo changed size', im.size))
# the brand colours must be the ones sampled from the supplied logo
import numpy as np
lg = np.asarray(Image.open(os.path.join(adir, 'zaria-suya-logo-original.jpg')).convert('RGB')).astype(int)
def near(hexv, box, tol=14):
    x0, y0, x1, y1 = box; med = np.median(lg[y0:y1, x0:x1].reshape(-1, 3), axis=0)
    t = [int(hexv[i:i + 2], 16) for i in (1, 3, 5)]
    return max(abs(med[i] - t[i]) for i in range(3)) <= tol
if not near(palette['navy'], (700, 330, 800, 350)): issues.append(('navy is not the logo ribbon colour',))
if not near(palette['navy-deep'], (100, 190, 140, 240)): issues.append(('navy-deep is not the logo ribbon shadow colour',))
passed.append('logo files present, cut-outs transparent, navy and navy-deep match the supplied logo')

# 8 contrast sentence in the design brief matches the computed values
brief = docs['04-design-brief.md']
m = re.search(r'Contrast ratios computed on [^:]+: ([^\n]+)', brief)
if not m: issues.append(('contrast sentence missing in the design brief',))
else:
    nums = [float(x) for x in re.findall(r'(\d+\.\d+)', m.group(1))]
    comp = sorted(round(v, 2) for v in ratios.values())
    for n in nums:
        if not any(abs(n - c) < 0.011 for c in comp): issues.append(('design brief ratio not found in computed values', n))
    passed.append('design brief contrast numbers match: ' + str(len(nums)))


# 9 contrast table in the design system document
ds = docs.get('15-design-system.md', '')
rows = re.findall(r'\| (\w[\w-]*) on (\w[\w-]*) \| (\d+\.\d+) \|', ds)
for fg, bg, val in rows:
    if (fg, bg) in ratios and abs(ratios[(fg, bg)] - float(val)) > 0.011: issues.append(('design system ratio differs', fg, bg, val, round(ratios[(fg, bg)], 2)))
    if (fg, bg) not in ratios: issues.append(('design system pair not computed', fg, bg))
passed.append('design system contrast table rows checked: ' + str(len(rows)))

print('Computed contrast:')
for (fg, bg), r in sorted(ratios.items(), key=lambda x: -x[1]): print(f'  {fg} on {bg}: {r:.2f}')
for p in passed: print('pass:', p)
for i in issues: print('ISSUE:', i)
print('issues:', len(issues))
