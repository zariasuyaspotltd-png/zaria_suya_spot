// Local server: builds a staging site, serves dist/ with the production security headers, rebuilds on change.
// Usage: node scripts/dev.mjs [--port=4173] [--no-build] [--production]   (--production serves like the live site: no noindex header)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { SECURITY, HASHED, IMMUTABLE, REVALIDATE } from './lib/headers.mjs';
import { resolveRedirect } from './lib/seo.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const port = Number((process.argv.find((a) => a.startsWith('--port=')) || '').slice(7)) || Number(process.env.PORT) || 4173;
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.avif': 'image/avif', '.webp': 'image/webp',
  '.woff2': 'font/woff2', '.ico': 'image/x-icon'
};

function build() {
  const r = spawnSync(process.execPath, [path.join(root, 'scripts/build.mjs'), '--env=staging'], { stdio: 'inherit', env: { ...process.env, SITE_URL: process.env.SITE_URL || `http://localhost:${port}` } });
  return r.status === 0;
}

function resolve(urlPath) {
  const clean = decodeURIComponent(urlPath.split('?')[0]);
  const target = path.normalize(path.join(dist, clean));
  if (!target.startsWith(dist)) return null;
  for (const c of [target, path.join(target, 'index.html')]) {
    if (fs.existsSync(c) && fs.statSync(c).isFile()) return c;
  }
  return null;
}

if (!process.argv.includes('--no-build')) build();

http.createServer((req, res) => {
  const file = resolve(req.url);
  const moved = !file && resolveRedirect(req.url);
  if (moved) { res.writeHead(301, { Location: moved }); res.end(); return; }
  const status = file ? 200 : 404;
  const send = file || path.join(dist, '404.html');
  if (!fs.existsSync(send)) { res.writeHead(503); res.end('Run the build first.'); return; }
  const type = TYPES[path.extname(send)] || 'application/octet-stream';
  res.writeHead(status, {
    ...SECURITY,
    ...(process.argv.includes('--production') ? {} : { 'X-Robots-Tag': 'noindex, nofollow' }),
    'Content-Type': type,
    'Cache-Control': HASHED.test(send) ? IMMUTABLE : REVALIDATE
  });
  fs.createReadStream(send).pipe(res);
}).listen(port, () => console.log(`Serving dist/ at http://localhost:${port}`));

if (!process.argv.includes('--no-build')) {
  let timer;
  const rebuild = () => { clearTimeout(timer); timer = setTimeout(() => { console.log('Change detected, rebuilding'); build(); }, 300); };
  for (const dir of ['src', 'tokens', 'docs/17-copy-deck.md', 'public']) {
    const p = path.join(root, dir);
    if (!fs.existsSync(p)) continue;
    try { fs.watch(p, { recursive: true }, (_e, f) => { if (f && !/optimised/.test(f)) rebuild(); }); } catch { /* watch not available */ }
  }
}
