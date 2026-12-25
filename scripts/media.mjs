// Turn the supplied photographs into responsive AVIF, WebP and JPEG files.
// Output goes to src/media/optimised/ with a content hash in each name, plus media.json that the build reads.
// Crops are centred on a focal point. Widths larger than the source can support are skipped (no pointless upscaling),
// except for the hero, where the screen is much larger than the supplied photographs (a light sharpen is applied).
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = path.join(root, 'src', 'media');
const outDir = path.join(srcDir, 'optimised');
fs.mkdirSync(outDir, { recursive: true });
const manifest = JSON.parse(fs.readFileSync(path.join(srcDir, 'manifest.json'), 'utf8'));
const FORMATS = { avif: { quality: 50, effort: 3 }, webp: { quality: 74 }, jpg: { quality: 80, mozjpeg: true } };
const BUDGET = { heroSlide: 180 * 1024, card: 90 * 1024, gallery: 180 * 1024, side: 120 * 1024 };
const warnings = [];

// Largest rectangle of the given ratio inside (w x h), centred on the focal point and kept inside the image.
function rect(w, h, ratio, focal = { x: 0.5, y: 0.5 }) {
  let cw = w, ch = Math.round(w / ratio);
  if (ch > h) { ch = h; cw = Math.round(h * ratio); }
  const left = Math.min(Math.max(Math.round(focal.x * w - cw / 2), 0), w - cw);
  const top = Math.min(Math.max(Math.round(focal.y * h - ch / 2), 0), h - ch);
  return { left, top, width: cw, height: ch };
}

async function prepare(entry) {
  const file = path.join(srcDir, entry.enhanced && fs.existsSync(path.join(srcDir, entry.enhanced)) ? entry.enhanced : entry.src);
  if (!fs.existsSync(file)) throw new Error(`Missing photograph ${entry.src}`);
  let buf = fs.readFileSync(file);
  const meta = await sharp(buf, { density: 144 }).rotate().metadata();
  let { width: w, height: h } = meta;
  buf = await sharp(buf, { density: 144 }).rotate().png().toBuffer();
  if (entry.crop) {
    const c = entry.crop;
    const r = { left: Math.round(c.x * w), top: Math.round(c.y * h), width: Math.round(c.w * w), height: Math.round(c.h * h) };
    buf = await sharp(buf).extract(r).toBuffer();
    w = r.width; h = r.height;
  }
  return { buf, w, h, hash: crypto.createHash('sha1').update(buf).digest('hex').slice(0, 8) };
}

async function make(src, base, width, ratio, focal, format, sharpen) {
  const r = rect(src.w, src.h, ratio, focal);
  const key = crypto.createHash('sha1').update(src.hash).update(JSON.stringify([width, ratio, r, format, FORMATS[format], sharpen])).digest('hex').slice(0, 8);
  const name = `${base}-${width}.${key}.${format}`;
  const file = path.join(outDir, name);
  const height = Math.round(width / ratio);
  if (!fs.existsSync(file)) {
    let img = sharp(src.buf).extract(r).resize({ width, height, fit: 'fill', kernel: 'lanczos3' });
    if (sharpen) img = img.sharpen({ sigma: 0.7 });
    if (format === 'avif') img = img.avif(FORMATS.avif);
    if (format === 'webp') img = img.webp(FORMATS.webp);
    if (format === 'jpg') img = img.jpeg(FORMATS.jpg);
    await img.toFile(file);
  }
  return { file: name, width, height, size: fs.statSync(file).size };
}

async function set(src, base, widths, ratio, focal, { keepAll = false, maxUpscale = 1.15 } = {}) {
  const r = rect(src.w, src.h, ratio, focal);
  let use = keepAll ? widths : widths.filter((w) => w <= r.width * maxUpscale);
  if (!use.length) use = [widths[0]];
  const out = {};
  for (const f of Object.keys(FORMATS)) {
    out[f] = [];
    for (const w of use) out[f].push(await make(src, base, w, ratio, focal, f, w > r.width * 1.5));
  }
  return out;
}

const result = { hero: [], menu: [], gallery: [], side: [], warnings };
for (const h of manifest.hero) {
  const src = await prepare(h);
  result.hero.push({
    ...h,
    sourceWidth: src.w,
    landscapeSet: await set(src, `${h.id}-landscape`, [960, 1440, 1920], 16 / 9, h.landscapeFocal || h.focal, { keepAll: true }),
    portraitSet: await set(src, `${h.id}-portrait`, [540, 810, 1080], 3 / 4, h.focal, { keepAll: true })
  });
}
for (const m of manifest.menu) { const src = await prepare(m); result.menu.push({ ...m, set: await set(src, m.id, [360, 540, 720], 4 / 5, m.focal) }); }
for (const g of manifest.gallery) {
  const src = await prepare(g);
  // Square crops: the gallery rotates photographs between tall and wide tiles, so each must suit both.
  result.gallery.push({ ...g, set: await set(src, g.id, [480, 800, 1200], 1, g.focal, { maxUpscale: 1.15 }) });
}
for (const s of manifest.side) { const src = await prepare(s); result.side.push({ ...s, set: await set(src, s.id, [480, 800, 1000], 4 / 5, s.focal, { maxUpscale: 1.6 }) }); }

const kb = (n) => (n / 1024).toFixed(0) + ' KB';
const biggest = (arr) => arr[arr.length - 1];
for (const [i, h] of result.hero.entries()) {
  const sz = h.landscapeSet.avif.find((x) => x.width === 1920).size;
  console.log(`hero ${i + 1}: source ${h.sourceWidth}px wide, 1920 AVIF ${kb(sz)}`);
  if (sz > BUDGET.heroSlide) warnings.push(`hero ${i + 1} AVIF at 1920 is ${kb(sz)}, budget 180 KB`);
  const orig = (await sharp(path.join(srcDir, h.src)).metadata()).width;
  if (orig < 1280) warnings.push(`hero ${i + 1}: the supplied photograph is only ${orig}px wide. It is cleaned and enlarged (scripts/enhance.py) but cannot gain real detail. A 2560px wide original would fix it.`);
}
for (const [name, list, b] of [['menu', result.menu, BUDGET.card], ['gallery', result.gallery, BUDGET.gallery], ['side', result.side, BUDGET.side]]) {
  list.forEach((g, i) => { const sz = biggest(g.set.avif).size; console.log(`${name} ${i + 1}: ${biggest(g.set.avif).width}px AVIF ${kb(sz)}`); if (sz > b) warnings.push(`${name} ${i + 1} AVIF is ${kb(sz)}, budget ${kb(b)}`); });
}
// Remove files that are no longer referenced.
const keep = new Set(['media.json']);
for (const g of [result.hero.flatMap((h) => [h.landscapeSet, h.portraitSet]), result.menu.map((x) => x.set), result.gallery.map((x) => x.set), result.side.map((x) => x.set)].flat()) for (const f of Object.values(g)) for (const x of f) keep.add(x.file);
for (const f of fs.readdirSync(outDir)) if (!keep.has(f)) fs.rmSync(path.join(outDir, f));
fs.writeFileSync(path.join(outDir, 'media.json'), JSON.stringify(result, null, 1));
console.log(warnings.length ? 'NOTES:\n' + warnings.join('\n') : 'all images within budget');
