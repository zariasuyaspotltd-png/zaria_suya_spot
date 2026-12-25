"""Make the link-preview images (1200 by 630 and 1200 by 1200) from the first hero photograph, the flat logo and the copy deck.
Run: python3 scripts/make-og.py"""
import os, json, re
from io import BytesIO
from PIL import Image, ImageDraw, ImageFont, ImageFilter
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); pub = os.path.join(root, 'public')
man = json.load(open(os.path.join(root, 'src', 'media', 'manifest.json'))); hero = os.path.join(root, 'src', 'media', man['hero'][0]['src']); focal = man['hero'][0].get('focal', {'x': .5, 'y': .5})
copy = open(os.path.join(root, 'docs', '17-copy-deck.md'), encoding='utf-8').read()
def row(key): return re.search(r'\| ' + re.escape(key) + r' \| ([^|]+) \|', copy).group(1).strip()
h1, support = row('hero.h1'), row('hero.support')
fs = os.path.join(here := os.path.dirname(os.path.abspath(__file__)), 'fonts-src')
def font(path, size, axes):
    f = ImageFont.truetype(os.path.join(fs, path), size); f.set_variation_by_axes(axes); return f
def compose(w, h, headline_size):
    bg = Image.open(hero).convert('RGB'); r = max(w / bg.width, h / bg.height)
    bg = bg.resize((int(bg.width * r), int(bg.height * r)), Image.LANCZOS); cx = min(max(int(focal['x'] * bg.width - w / 2), 0), bg.width - w); cy = min(max(int(focal['y'] * bg.height - h / 2), 0), bg.height - h); bg = bg.crop((cx, cy, cx + w, cy + h))
    ov = Image.new('RGB', (w, h), (11, 20, 57)); im = Image.blend(bg, ov, 0.52); d = ImageDraw.Draw(im)
    margin = 64
    logo = Image.open(os.path.join(root, 'assets', 'logo', 'logo-keyline-full.png')).convert('RGBA'); logo = logo.resize((round(logo.width * int(h * 0.30) / logo.height), int(h * 0.30)), Image.LANCZOS)
    im.paste(logo, (margin, margin), logo)
    hf = font('Archivo[wdth,wght].ttf', headline_size, [800, 85]); sf = font('PublicSans[wght].ttf', int(headline_size * 0.40), [400])
    words = h1.split(); lines = []; cur = ''
    for wd in words:
        t = (cur + ' ' + wd).strip()
        if d.textlength(t, font=hf) > w - 2 * margin and cur: lines.append(cur); cur = wd
        else: cur = t
    lines.append(cur)
    ly = h - margin - int(headline_size * 0.40) - 28 - len(lines) * int(headline_size * 1.0)
    for ln in lines: d.text((margin, ly), ln, font=hf, fill=(255, 255, 255)); ly += int(headline_size * 1.0)
    d.text((margin, h - margin - int(headline_size * 0.40)), support, font=sf, fill=(238, 212, 7))
    return im
compose(1200, 630, 84).save(os.path.join(pub, 'og-image.jpg'), quality=86, optimize=True)
compose(1200, 1200, 108).save(os.path.join(pub, 'og-image-square.jpg'), quality=86, optimize=True)
for n in ['og-image.jpg', 'og-image-square.jpg']: print(n, os.path.getsize(os.path.join(pub, n)) // 1024, 'KB')
