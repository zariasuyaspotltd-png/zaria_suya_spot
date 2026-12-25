// Search intent patterns and URL variants (src/data/seo.json). One source for the build, the dev server and the checks.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const seo = JSON.parse(fs.readFileSync(path.join(root, 'src/data/seo.json'), 'utf8'));
export const intents = seo.intents.map((i) => ({ ...i, re: new RegExp(i.pattern, 'i') }));
const rules = seo.redirects.map((r) => ({ ...r, re: new RegExp(r.pattern, 'i') }));

/** Where a clean URL variant such as /Kilichi or /contact-us should go, or null. */
export function resolveRedirect(urlPath) {
  const p = decodeURIComponent(urlPath.split('?')[0]).replace(/^\/+/, '');
  for (const r of rules) if (r.re.test(p)) return r.to;
  return null;
}

/** Apache rules for .htaccess. Real files and folders are never redirected. */
export function apacheRules() {
  return seo.redirects.map((r) => `  RewriteCond %{REQUEST_FILENAME} !-f\n  RewriteCond %{REQUEST_FILENAME} !-d\n  RewriteRule ${r.pattern} ${r.to} [NC,NE,R=301,L]`).join('\n');
}
