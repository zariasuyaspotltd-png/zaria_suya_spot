"""Cut the supplied logo (assets/logo/zaria-suya-logo-original.jpg) out of its white background.
The white outline and lettering inside the logo are kept: only white that is connected to the picture's edge
through gaps wider than the outline is made transparent. Output: transparent PNG and WebP files in assets/logo.
Run: python3 scripts/make-logo.py   (needs numpy, scipy, Pillow)"""
import os
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
out = os.path.join(root, 'assets', 'logo')
src = Image.open(os.path.join(out, 'zaria-suya-logo-original.jpg')).convert('RGB')
a = np.asarray(src).astype(np.int16)

white = a.min(axis=2) >= 238                         # paper white
# Break thin white strokes (the outline inside the logo) so the outside cannot leak through them.
r = 9
core = ndi.binary_erosion(white, structure=np.ones((3, 3)), iterations=r, border_value=1)
lab, n = ndi.label(core)
edge_labels = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
outside_core = np.isin(lab, list(edge_labels))
outside = ndi.binary_dilation(outside_core, structure=np.ones((3, 3)), iterations=r + 2) & (a.min(axis=2) >= 205)
# anything still bright and adjacent to the outside (anti-aliased fringe) goes too
alpha = np.where(outside, 0, 255).astype(np.float32)
alpha = ndi.gaussian_filter(alpha, 0.7)
# shrink the opaque shape by about one pixel so no white fringe remains on a dark page
alpha = np.clip((alpha - 96) * (255 / 159), 0, 255)
rgba = np.dstack([a.astype(np.uint8), alpha.astype(np.uint8)])
img = Image.fromarray(rgba, 'RGBA')
box = img.getchannel('A').getbbox()
img = img.crop(box)
print('trimmed to', img.size, 'from', src.size)
img.save(os.path.join(out, 'logo-full.png'), optimize=True)

# On dark pages the navy ribbon would merge into the background, so a thin white keyline (the logo's own outline
# colour) is added around the whole shape. The plain cut-out is kept as logo-full.png.
k = 14
pad = k + 4
canvas = Image.new('RGBA', (img.width + 2 * pad, img.height + 2 * pad), (0, 0, 0, 0))
canvas.paste(img, (pad, pad))
al = np.asarray(canvas.getchannel('A')).astype(np.float32) / 255
grown = ndi.binary_dilation(al > 0.5, structure=ndi.generate_binary_structure(2, 2), iterations=k)
grown_a = ndi.gaussian_filter(grown.astype(np.float32), 1.0)
base = Image.fromarray(np.dstack([np.full(al.shape, 255, np.uint8)] * 3 + [(grown_a * 255).astype(np.uint8)]), 'RGBA')
base.alpha_composite(canvas)
keyline = base.crop(base.getchannel('A').getbbox())
keyline.save(os.path.join(out, 'logo-keyline-full.png'), optimize=True)
print('keyline version', keyline.size)

def sized(im, w):
    h = round(w * im.height / im.width)
    return im.resize((w, h), Image.LANCZOS)
for w in (192, 384):
    s2 = sized(keyline, w)
    s2.save(os.path.join(out, f'logo-{w}.png'), optimize=True)
    s2.save(os.path.join(out, f'logo-{w}.webp'), quality=92, alpha_quality=100, method=6)
    print(w, s2.size, os.path.getsize(os.path.join(out, f'logo-{w}.png')) // 1024, 'KB png,', os.path.getsize(os.path.join(out, f'logo-{w}.webp')) // 1024, 'KB webp')
