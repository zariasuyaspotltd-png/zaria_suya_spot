"""Make the favicon and app icons from the supplied logo (never a redrawn mark).
Reads assets/logo/logo-full.png and logo-keyline-full.png, made by scripts/make-logo.py from the original JPEG.
Browser and search icons are transparent and fill the whole icon. The Apple and maskable icons sit on the same white as the original artwork.
Run: python3 scripts/make-icons.py   (needs Pillow)"""
import os
from PIL import Image
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
logo_dir = os.path.join(root, 'assets', 'logo'); pub = os.path.join(root, 'public')
KEY = Image.open(os.path.join(logo_dir, 'logo-keyline-full.png')).convert('RGBA')   # logo with the thin white outline
PLAIN = Image.open(os.path.join(logo_dir, 'logo-full.png')).convert('RGBA')         # logo exactly as supplied

def canvas(size, fill, fraction, logo):
    """Logo scaled so its width is `fraction` of the canvas, centred."""
    im = Image.new('RGBA', (size, size), fill)
    w = max(1, int(size * fraction)); h = max(1, round(w * logo.height / logo.width))
    im.alpha_composite(logo.resize((w, h), Image.LANCZOS), ((size - w) // 2, (size - h) // 2))
    return im

clear = (0, 0, 0, 0); white = (255, 255, 255, 255)
canvas(256, clear, 1.0, KEY).save(os.path.join(pub, 'favicon.ico'), sizes=[(16, 16), (32, 32), (48, 48), (64, 64)])
for n in (48, 96, 192, 512): canvas(n, clear, 1.0, KEY).save(os.path.join(pub, f'icon-{n}.png'), optimize=True)
canvas(512, white, 0.66, PLAIN).convert('RGB').save(os.path.join(pub, 'icon-maskable-512.png'), optimize=True)   # inside the 80 percent safe zone
canvas(180, white, 0.86, PLAIN).convert('RGB').save(os.path.join(pub, 'apple-touch-icon.png'), optimize=True)
for n in ['favicon.ico', 'icon-48.png', 'icon-96.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png']: print(n, os.path.getsize(os.path.join(pub, n)), 'bytes')
