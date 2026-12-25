"""Clean up and enlarge the small supplied photographs so they hold up on large screens.
Steps: light denoise (removes JPEG blocking), staged Lanczos enlargement, gentle sharpening, very fine grain.
This cannot add detail that was never captured. Larger originals will always look better.
Usage: python3 scripts/enhance.py   (needs opencv-python, numpy). Output: src/media/enhanced/*.jpg"""
import json, os, math
import cv2, numpy as np
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
src_dir = os.path.join(root, 'src', 'media'); out_dir = os.path.join(src_dir, 'enhanced'); os.makedirs(out_dir, exist_ok=True)
man = json.load(open(os.path.join(src_dir, 'manifest.json')))
TARGET = 1920

def unsharp(img, sigma, amount):
    blur = cv2.GaussianBlur(img, (0, 0), sigma)
    return cv2.addWeighted(img, 1 + amount, blur, -amount, 0)

def enhance(path, scale):
    img = cv2.imread(path)
    img = cv2.fastNlMeansDenoisingColored(img, None, 3, 3, 7, 21)
    first = min(scale, 2.0)
    img = cv2.resize(img, None, fx=first, fy=first, interpolation=cv2.INTER_LANCZOS4)
    img = unsharp(img, 1.0, 0.7)
    if scale > first:
        k = scale / first
        img = cv2.resize(img, None, fx=k, fy=k, interpolation=cv2.INTER_LANCZOS4)
        img = unsharp(img, 1.3, 0.45)
    rng = np.random.default_rng(7)
    grain = rng.normal(0, 2.2, img.shape[:2]).astype(np.float32)[..., None]
    img = np.clip(img.astype(np.float32) + grain, 0, 255).astype(np.uint8)
    return img

entries = [(e, True) for e in man['hero']] + [(e, False) for e in man['menu'] + man['gallery'] + man['side'] if e.get('enhance')]
for e, is_hero in entries:
    path = os.path.join(src_dir, e['src'])
    h, w = cv2.imread(path).shape[:2]
    crop_w = min(w, h * 16 / 9) if is_hero else w
    target = e.get('enhanceTarget', TARGET)
    scale = max(1.0, min(3.4, target / crop_w))
    out = enhance(path, scale)
    dest = os.path.join(out_dir, e['id'] + '.jpg')
    cv2.imwrite(dest, out, [cv2.IMWRITE_JPEG_QUALITY, 93])
    print(e['id'], f'{w}x{h} -> {out.shape[1]}x{out.shape[0]} (x{scale:.2f})', os.path.getsize(dest) // 1024, 'KB')
