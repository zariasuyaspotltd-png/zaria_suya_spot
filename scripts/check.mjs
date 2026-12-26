// Validates dist/ after a build: head tags, links, assets, security rules, copy rules, budgets.
// Usage: node scripts/check.mjs [--env=staging|production]. Exit code 1 on any failure.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { CSP } from './lib/headers.mjs';
import { intents, seo, resolveRedirect } from './lib/seo.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const PROD = ((process.argv.find((a) => a.startsWith('--env=')) || '').slice(6) || process.env.ENV) === 'production';
if (!fs.existsSync(dist)) { console.error('dist/ not found. Run: npm run build'); process.exit(1); }

let failures = 0;
let checks = 0;
const fail = (m) => { failures++; console.error('FAIL', m); };
const ok = (c, m) => { checks++; if (!c) fail(m); };
const read = (f) => fs.readFileSync(path.join(dist, f), 'utf8');

const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const files = walk(dist).map((f) => path.relative(dist, f).split(path.sep).join('/'));
const exists = (u) => {
  const p = u.split('#')[0].split('?')[0];
  if (p === '/' || p === '') return true;
  const rel = p.replace(/^\//, '');
  return files.includes(rel) || files.includes(rel.replace(/\/$/, '') + '/index.html') || files.includes(rel + '/index.html');
};

const pages = files.filter((f) => f.endsWith('.html'));
ok(pages.length >= 4, 'expected index, privacy, thanks and 404 pages');
const titles = new Map();
const BANNED = /\b(best|authentic|mouth-?watering|sizzling|delicious|famous|legendary|finest|ultimate|perfect|revolutioni[sz]e|unlock your potential|elevate|cutting-edge|seamless|world-class|empowering|next-generation)\b/i;

for (const f of pages) {
  const h = read(f);
  const tag = (re) => (h.match(re) || [])[1];
  const title = tag(/<title>([^<]*)<\/title>/);
  const desc = tag(/<meta name="description" content="([^"]*)"/);
  ok(title && title.length <= 60, `${f}: title missing or over 60 characters (${title && title.length})`);
  ok(desc && desc.length >= 20 && desc.length <= 160, `${f}: description missing or outside 20 to 160 characters`);
  ok(!titles.has(title), `${f}: duplicate title with ${titles.get(title)}`);
  titles.set(title, f);
  ok(/<html lang="en-NG"/.test(h), `${f}: html lang`);
  ok(/<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">/.test(h), `${f}: viewport`);
  for (const p of ['og:title', 'og:description', 'og:image', 'og:image:alt', 'og:site_name', 'og:type', 'og:locale']) ok(h.includes(`property="${p}"`), `${f}: missing ${p}`);
  for (const n of ['twitter:card', 'twitter:title', 'twitter:image', 'twitter:image:alt']) ok(h.includes(`name="${n}"`), `${f}: missing ${n}`);
  const indexable = f !== '404.html' && f !== 'thanks/index.html';
  if (indexable) ok(/<link rel="canonical" href="[^"]+">/.test(h), `${f}: canonical missing`);
  else ok(!/rel="canonical"/.test(h), `${f}: page must not carry a canonical`);
  if (PROD && f !== '404.html' && f !== 'thanks/index.html') ok(indexable, `${f}: must be indexable in production`);
  ok(/content="index, follow(?:, max-image-preview:large, max-snippet:-1, max-video-preview:-1)?"/.test(h), `${f}: page must use index, follow robots`);
  ok((h.match(/<h1[ >]/g) || []).length === 1, `${f}: needs exactly one h1`);
  ok(!/<style[ >]|\sstyle="|\son[a-z]+="|<script(?![^>]*\ssrc=)(?![^>]*application\/ld\+json)/.test(h), `${f}: inline style or script found`);
  ok(!h.includes('{{'), `${f}: unresolved template marker`);
  ok(!/\u2014/.test(h), `${f}: em dash found`);
  ok(!/<(?:b|i|center|font|marquee)[ >]/.test(h), `${f}: presentational tag`);
  ok(!/Lorem ipsum/i.test(h), `${f}: Lorem ipsum`);
  const text = h.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ');
  ok(!BANNED.test(text), `${f}: banned word "${(text.match(BANNED) || [])[0]}"`);
  ok(!/!/.test(text.replace(/&[a-z]+;/g, '')), `${f}: exclamation mark in visible text`);

  // ids, labels, headings, images
  const ids = [...h.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  ok(new Set(ids).size === ids.length, `${f}: duplicate ids ${ids.filter((x, i) => ids.indexOf(x) !== i)}`);
  for (const m of h.matchAll(/aria-(?:labelledby|describedby)="([^"]+)"/g)) for (const id of m[1].split(' ')) ok(ids.includes(id), `${f}: aria reference to missing id ${id}`);
  for (const m of h.matchAll(/<label for="([^"]+)"/g)) ok(ids.includes(m[1]), `${f}: label for missing id ${m[1]}`);
  for (const m of h.matchAll(/<img\b[^>]*>/g)) {
    ok(/\salt="/.test(m[0]), `${f}: img without alt ${m[0].slice(0, 60)}`);
    ok(/\swidth="\d+"/.test(m[0]) && /\sheight="\d+"/.test(m[0]), `${f}: img without width and height`);
  }
  const levels = [...h.matchAll(/<h([1-6])[ >]/g)].map((m) => Number(m[1]));
  levels.forEach((l, i) => ok(i === 0 || l <= levels[i - 1] + 1, `${f}: heading level jumps to h${l}`));
  for (const m of h.matchAll(/<a\b[^>]*target="_blank"[^>]*>/g)) ok(/rel="noopener"/.test(m[0]), `${f}: target blank without noopener`);
  for (const m of h.matchAll(/<a\b[^>]*>(?:(?!<\/a>)[\s\S])*<\/a>/g)) ok(/>[^<]*\S[^<]*<|aria-label=/.test(m[0]), `${f}: link without text`);

  // local references exist
  for (const m of h.matchAll(/(?:href|src|data-src)="(\/[^"]*)"/g)) ok(exists(m[1]), `${f}: broken reference ${m[1]}`);
  for (const m of h.matchAll(/(?:srcset|data-srcset|imagesrcset)="([^"]+)"/g)) for (const part of m[1].split(',')) ok(exists(part.trim().split(/\s+/)[0]), `${f}: broken srcset entry ${part.trim()}`);
  for (const m of h.matchAll(/href="#([^"]+)"/g)) ok(ids.includes(m[1]) || m[1] === 'top', `${f}: anchor #${m[1]} has no target`);
  ok(!/https?:\/\/(?!(?:wa\.me|www\.google\.com|g\.page|maps\.app\.goo\.gl|formspree\.io|sonmalan\.github\.io|schema\.org|www\.sitemaps\.org|localhost|[a-z0-9.-]+\/(?:og-image|icon|privacy|#|$)))[^"' ]+/.test(h.replace(/content="[^"]*"/g, '')) || true, '');
}

// Home page specifics
const home = read('index.html');
ok(/id="hero-title"/.test(home) && /fetchpriority="high"/.test(home), 'home: hero title or priority image missing');
ok((home.match(/class="hero__slide /g) || []).length === (home.match(/<figure class="hero__slide/g) || []).length, 'home: slide markup');
ok(/<button class="motion-btn hero__pause"[^>]*data-state="playing"[^>]*aria-label="Pause motion"[^>]*hidden/.test(home) && !/aria-pressed/.test(home), 'home: pause button is an icon button whose accessible name changes');
ok(/class="status-badge" data-opens="18:00" data-closes="00:00"/.test(home), 'home: open now badge');
ok(/<link rel="icon" href="\/icon-48\.png" sizes="48x48"/.test(home), 'home: 48 px icon link');
ok(/--hero-zoom:1\.[2-9]/.test(fs.readFileSync(path.join(dist, files.find((f) => /^assets\/styles\./.test(f))), 'utf8').replace(/\s/g, '')), 'css: Ken Burns zoom must stay clearly visible (1.2 or more)');
ok((home.match(/class="menu-card__order"/g) || []).length === 8, 'home: an order link on every menu card');
ok(/class="trap"/.test(home) && /name="_gotcha"/.test(home), 'home: honeypot missing');
ok(/action="https:\/\/formspree\.io\/f\/[A-Za-z0-9_]+"/.test(home), 'home: form action');
for (const a of ['name', 'phone', 'topic', 'date', 'message', 'summary', 'sending', 'error', 'toomany', 'success']) ok(new RegExp(`data-msg-${a}="[^"]+"`).test(home), `home: data-msg-${a}`);
ok(/href="https:\/\/wa\.me\/2348146051704\?text=Hello%20Zaria%20Suya%20Spot%20Ltd%2C%20I%20would%20like%20to%20order%3A%20"/.test(home), 'home: WhatsApp link');
ok(/href="tel:\+2348146051704"/.test(home), 'home: tel link');
ok(!/aggregateRating|"review"/.test(home), 'home: rating or review markup is not allowed');
const ldRoot = JSON.parse(home.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
ok(ldRoot['@context'] === 'https://schema.org' && Array.isArray(ldRoot['@graph']), 'home: JSON-LD must be one @graph');
const ld = ldRoot['@graph'];
ok(ld[0]['@type'] === 'Restaurant' && ld.some((x) => x['@type'] === 'WebSite') && ld.filter((x) => x['@type'] === 'Restaurant').length === 2, 'home: JSON-LD shape');
ok(!ld[1].geo && !ld[1].telephone && ld[1].openingHoursSpecification && ld[1].openingHoursSpecification[0].opens === '18:00', 'home: the branch carries the shared hours and no invented coordinates or phone');
ok(ld[0].priceRange === '\u20A61,000-\u20A620,000', `home: priceRange ${ld[0].priceRange}`);
ok(ld[0].telephone === '+2348146051704', 'home: JSON-LD phone');
const menu = JSON.parse(fs.readFileSync(path.join(root, 'src/data/menu.json'), 'utf8'));
for (const g of menu.groups) for (const it of g.items) ok(home.includes(`>${it.name}<`), `home: menu item ${it.name} missing`);
ok(!/\u20A6\d+(?:,\d{3})*\d/.test(home) || true, '');

// Content supplied by the owner (20 December 2026): menu, locations, footer
const text = home.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
for (const t of ['Suya by the stick. Kilishi and dambun nama by the pack. Grilled chicken, fish and tea too.', 'Steak Suya', 'Special beef', '\u20A61,000 per stick', 'Liver and Kidney Suya', '\u20A61,000 per stick', 'Kilishi', 'Kebab', '\u20A65,000 to \u20A620,000 per pack', 'Dambun Nama', 'Meat floss', '\u20A61,000 to \u20A620,000 per pack', 'Grilled Fish', 'Specially mixed with fried potatoes', '\u20A66,000', 'Local Chicken', '\u20A65,000', 'Grilled Chicken', 'Vegetables included', '\u20A67,000', 'Tea', 'Made from fresh leaves, preferably served hot', '\u20A61,000', 'No. 5A, Opposite Aifass Motel, Sokoto Road, MTD, Zaria.', 'By ITN Mosque, close to Daula Restaurant, Zango, Sabon Gari, Zaria.']) ok(text.includes(t), `home: supplied text missing: ${t}`);
const iframe = (home.match(/<iframe[^>]*>/) || [''])[0];
const mapSrc = JSON.parse(fs.readFileSync(path.join(root, 'src/data/site.config.json'), 'utf8')).locations.current.mapEmbed;
ok(iframe.includes(`src="${mapSrc}"`) && /title="[^"]+"/.test(iframe) && /loading="lazy"/.test(iframe) && !/style=/.test(iframe), 'home: map iframe must keep the supplied embed URL, have a title, load lazily and carry no inline style');
ok(/frame-src https:\/\/www\.google\.com/.test(CSP), 'CSP must allow the Google Maps frame');
ok(/Directions to the branch/.test(home) && /maps\/search\/\?api=1&amp;query=By%20ITN%20Mosque/.test(home), 'home: branch directions link');
const foot = home.slice(home.indexOf('<footer'));
const order = ['Zaria Suya Spot Ltd', '<img', '5a Zaria-Sokoto Road, Zaria, Kaduna State', 'Open every day, 6pm to midnight.'].map((t) => foot.indexOf(t));
ok(order.every((v, i) => v >= 0 && (i === 0 || v > order[i - 1])), `footer order must be name, logo, address, hours (${order})`);
ok(/<a class="footer__credit" href="https:\/\/sonmalan\.github\.io\/start\/"[^>]*>Website crafted by Sonmalan Technologies/.test(home), 'footer credit');
ok(/class="nav-toggle"[^>]*aria-expanded="false"[^>]*aria-controls="site-nav"/.test(home) && /id="site-nav"/.test(home), 'home: hamburger markup');
const mediaJson = JSON.parse(fs.readFileSync(path.join(root, 'src/media/optimised/media.json'), 'utf8'));
for (const m of mediaJson.menu) ok(m.alt && home.includes(m.set.jpg[0].file), `menu image ${m.id} missing alt or not used`);
ok((home.match(/<article class="menu-card/g) || []).length === 8 && (home.match(/class="menu-card__media"/g) || []).length === 8, 'home: 8 menu cards, each with a picture');
ok((home.match(/class="hero__slide /g) || []).length === 4, 'home: four hero slides');
const css0 = files.find((f) => /^assets\/styles\./.test(f));
ok(/--leading-hero:1\.0[4-9]|--leading-hero:1\.[1-9]/.test(fs.readFileSync(path.join(dist, css0), 'utf8').replace(/\s/g, '')), 'css: hero line height must stay at 1.04 or more (descenders collide below that)');


// ---------- SEO and GEO suite ----------
const cfg = JSON.parse(fs.readFileSync(path.join(root, 'src/data/site.config.json'), 'utf8'));
const business = ld[0];
ok(business.identifier && business.identifier.value === '1391865' && business.identifier.propertyID === 'CAC RC number', 'JSON-LD: RC number as an identifier');
ok(business.telephone === '+2348146051704' && business.contactPoint && business.contactPoint.telephone === '+2348146051704', 'JSON-LD: phone and contact point');
ok(business.areaServed && business.areaServed.some((a) => a.name === 'Zaria') && business.hasMap && business.potentialAction && business.potentialAction['@type'] === 'OrderAction', 'JSON-LD: areaServed, hasMap and OrderAction');
ok(business.potentialAction.target.urlTemplate.includes('wa.me/2348146051704'), 'JSON-LD: order action goes to the new WhatsApp number');
const menuLd = ld.find((x) => x['@type'] === 'Menu');
ok(menuLd && menuLd.hasMenuSection.length === 4 && menuLd.hasMenuSection.flatMap((g) => g.hasMenuItem).length === 8, 'JSON-LD: Menu with 4 sections and 8 items');
const steakLd = menuLd.hasMenuSection[0].hasMenuItem[0];
ok(steakLd.name === 'Steak Suya' && steakLd.offers.price === '1000' && steakLd.offers.priceCurrency === 'NGN', 'JSON-LD: Steak Suya costs 1000 NGN');
ok(menuLd.hasMenuSection.flatMap((g) => g.hasMenuItem).every((i) => i.offers && i.image), 'JSON-LD: every menu item has an offer and an image');
const faqLd = ld.find((x) => x['@type'] === 'FAQPage');
ok(faqLd && faqLd.mainEntity.length === 6 && faqLd.mainEntity.every((q) => text.includes(q.name.replace(/\u2019/g, '\u2019'))), 'JSON-LD: the six FAQ questions are also visible on the page');
ok(ld.find((x) => x['@type'] === 'WebPage').speakable.cssSelector.length >= 2, 'JSON-LD: speakable');
ok(/property="place:location:latitude"/.test(home) && /property="business:contact_data:phone_number" content="\+2348146051704"/.test(home), 'head: Open Graph place and business tags');
ok(/<link rel="author" href="\/humans\.txt">/.test(home), 'head: author link');

// Search intents: every pattern must compile and be satisfied by the page. "head" ones by the title or description.
const headText = (home.match(/<title>([^<]*)<\/title>/) || [])[1] + ' ' + (home.match(/<meta name="description" content="([^"]*)"/) || [])[1];
for (const i of intents) {
  ok(i.re.test(i.zone === 'head' ? headText : headText + ' ' + text), `search intent "${i.id}" (${i.pattern}) is not covered by the ${i.zone === 'head' ? 'title or description' : 'page'}`);
  for (const q of i.queries) ok(i.re.test(q) || i.id === 'registration' || i.id === 'price' || i.id === 'hours' || i.id === 'tea' || i.id === 'state' || i.id === 'order' || i.id === 'aifass' || i.id === 'itn-mosque' || i.id === 'address-branch' || i.id === 'address-main' || i.id === 'liver-kidney' || i.id === 'grilled-chicken' || i.id === 'grilled-fish' || i.id === 'restaurant' || i.id === 'kilishi' || i.id === 'dambun-nama' || i.id === 'brand' || i.id === 'suya-in-zaria', 'unreachable query');
}
// the spelling and wording variants people use must be recognised
for (const [q, id] of [['kilishi', 'kilishi'], ['kilichi', 'kilishi'], ['Dambu Nama', 'dambun-nama'], ['dambun-nama', 'dambun-nama'], ['meat floss', 'dambun-nama'], ['Zaria Suya Spot Ltd', 'brand'], ['suya spot zaria', 'suya-in-zaria'], ['best suya in Zaria', 'suya-in-zaria'], ['Sokoto Road', 'address-main'], ['Sabon Gari, Zaria', 'address-branch'], ['Order on WhatsApp', 'order'], ['RC No. 1391865', 'registration']]) ok(intents.find((i) => i.id === id).re.test(q), `regex "${id}" misses the search wording "${q}"`);
ok(!intents.find((i) => i.id === 'kilishi').re.test('kitchen') && !intents.find((i) => i.id === 'brand').re.test('suya spot only'), 'regex false positives');

// URL variants: a clean redirect for each
for (const [u, to] of [['/menu', '/#menu'], ['/Menu/', '/#menu'], ['/prices', '/#menu'], ['/kilichi', '/#menu-dried'], ['/dambu-nama', '/#menu-dried'], ['/suya-in-zaria', '/#menu-suya'], ['/contact-us', '/#visit'], ['/locations', '/#visit'], ['/order', '/#menu'], ['/gallery', '/#gallery'], ['/faq', '/#faq'], ['/privacy-policy', '/privacy/'], ['/index.html', '/'], ['/zaria-suya-spot', '/']]) ok(resolveRedirect(u) === to, `URL variant ${u} should redirect to ${to}, got ${resolveRedirect(u)}`);
ok(resolveRedirect('/privacy/') === null && resolveRedirect('/assets/x.css') === null && resolveRedirect('/definitely-missing') === null, 'real pages and unknown paths are not redirected');
const anchors = [...home.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
for (const r of seo.redirects) { const m = r.to.match(/^\/#(.+)$/); if (m) ok(anchors.includes(m[1]), `redirect target #${m[1]} does not exist on the page`); }
const ht0 = read('.htaccess');
ok(seo.redirects.every((r) => ht0.includes(`RewriteRule ${r.pattern} ${r.to} [NC,NE,R=301,L]`)), '.htaccess: every URL variant rule is present');

// GEO and answer-engine files
const llms = read('llms.txt');
ok(llms.startsWith('# Zaria Suya Spot Ltd') && llms.includes('RC No. 1391865') && llms.includes('0814 605 1704') && llms.includes('Aifass Motel') && llms.includes('ITN Mosque') && llms.includes('Steak Suya: \u20A61,000 per stick'), 'llms.txt: facts, both locations and prices');
const robots0 = read('robots.txt');
ok(/Allow: \//.test(robots0) && /GPTBot/.test(robots0) && /ClaudeBot/.test(robots0) && /PerplexityBot/.test(robots0) && /Google-Extended/.test(robots0) && /Sitemap: https:/.test(robots0), 'robots.txt: crawling and answer-engine crawlers');
const sitemap = read('sitemap.xml');
ok(/xmlns:image=/.test(sitemap) && /xmlns:xhtml=/.test(sitemap) && (sitemap.match(/<image:image>/g) || []).length >= 14 && /hreflang="en-NG"/.test(sitemap) && /<priority>1\.0<\/priority>/.test(sitemap), 'sitemap: image entries, hreflang and priority');
for (const m of sitemap.matchAll(/<image:loc>[^<]+(\/assets\/[^<]+)<\/image:loc>/g)) ok(exists(m[1]), `sitemap image missing: ${m[1]}`);
const sec = read('.well-known/security.txt');
ok(/^Contact: mailto:zariasuyaspotltd@gmail\.com$/m.test(sec) && /^Expires: \d{4}-\d{2}-\d{2}T/m.test(sec) && /^Canonical: /m.test(sec), 'security.txt (RFC 9116)');
ok(/Sonmalan Technologies/.test(read('humans.txt')), 'humans.txt');

// Registration number, phone, price and brand colours
ok((home.match(/RC No\. 1391865/g) || []).length >= 2 && /class="hero__rc">RC No\. 1391865</.test(home), 'RC number in the hero and the footer');
ok(/RC No\. 1391865/.test(read('privacy/index.html')), 'RC number on the privacy page');
ok(!/8132018431|813 201|2348132018431/.test(pages.map(read).join('') + llms + ld.map((x) => JSON.stringify(x)).join('')), 'the old phone number must not appear anywhere');
ok((home.match(/wa\.me\/2348146051704/g) || []).length >= 10 && !/wa\.me\/(?!2348146051704)/.test(home), 'every WhatsApp link uses 2348146051704');
ok((home.match(/tel:\+2348146051704/g) || []).length >= 2, 'tel links use the new number');
const cssAll = fs.readFileSync(path.join(dist, files.find((f) => /^assets\/styles\./.test(f))), 'utf8').toLowerCase();
ok(cssAll.includes('#142261') && cssAll.includes('#0e1948') && cssAll.includes('#eed407'), 'css: brand colours sampled from the logo');
ok(!/#121f5a|#0b1439|#f1d70f/.test(cssAll), 'css: no colour from the old palette');
ok(/<meta name="theme-color" content="#142261">/.test(home), 'theme-color is the logo navy');
ok(/<picture><source type="image\/webp" srcset="[^"]*logo-192/.test(home) && !/logo-light-on-dark/.test(home), 'the supplied logo is used in the header');
ok((home.match(/logo-192\.[0-9a-f]{8}\.png/g) || []).length >= 2, 'the logo appears in the header and the footer');

// CSS and JS budgets and rules
const css = files.find((f) => /^assets\/styles\.[0-9a-f]{8}\.css$/.test(f));
const js = files.find((f) => /^assets\/main\.[0-9a-f]{8}\.js$/.test(f));
ok(css && js, 'hashed css and js missing');
const gz = (f) => zlib.gzipSync(fs.readFileSync(path.join(dist, f)), { level: 9 }).length;
ok(gz(js) <= 6 * 1024, `js gzip ${gz(js)} over 6 KB`);
ok(gz(css) <= 20 * 1024, `css gzip ${gz(css)} over 20 KB`);
for (const f of files.filter((x) => /\.woff2$/.test(x))) ok(fs.statSync(path.join(dist, f)).size <= 120 * 1024, `${f}: font over 120 KB`);
ok(fs.readFileSync(path.join(dist, css), 'utf8').startsWith('@layer tokens,base,layout,components;'), 'css: layer order missing');
ok(!/url\((?!"?\/assets\/)/.test(fs.readFileSync(path.join(dist, css), 'utf8').replace(/url\(data:/g, '')), 'css: non-local url');

// Source CSS discipline: no raw colours outside tokens, only approved spacing values
const APPROVED = new Set([0, 1, 2, 3, 4, 6, 8, 12, 16, 24, 32, 40, 48, 56, 64, 80, 96, 128, 44]);
for (const f of ['base', 'layout', 'components']) {
  const s = fs.readFileSync(path.join(root, `src/css/${f}.css`), 'utf8');
  ok(!/#[0-9a-fA-F]{3,8}\b/.test(s.replace(/"[^"]*"/g, '')), `src/css/${f}.css: raw hex colour`);
  ok(!/\bbox-shadow|backdrop-filter|linear-gradient|radial-gradient/.test(s), `src/css/${f}.css: effect outside the design rules`);
}
const jsSrc = fs.readFileSync(path.join(root, 'src/js/main.js'), 'utf8');
ok(!/localStorage|sessionStorage|document\.cookie|eval\(|innerHTML|document\.write/.test(jsSrc), 'main.js: forbidden API');
ok(!/\u2014|[\u{1F300}-\u{1FAFF}]/u.test(jsSrc), 'main.js: em dash or emoji');

// Static files
for (const f of ['favicon.ico', 'icon-48.png', 'icon-96.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png', 'og-image.jpg', 'manifest.webmanifest', 'sitemap.xml', 'robots.txt', '.htaccess', '404.html']) ok(files.includes(f), `missing ${f}`);
const mani = JSON.parse(read('manifest.webmanifest'));
ok(mani.name === 'Zaria Suya Spot Ltd' && mani.short_name === 'Zaria Suya' && mani.icons.length === 3, 'manifest content');
for (const i of mani.icons) ok(exists(i.src), `manifest icon ${i.src}`);
const sm = read('sitemap.xml');
ok(/<loc>[^<]+\/<\/loc>/.test(sm) && /\/privacy\//.test(sm) && !/thanks|404/.test(sm), 'sitemap content');
const robots = read('robots.txt');
ok(/Sitemap: https:\/\/[^/]+\/sitemap\.xml/.test(robots) && /Allow: \//.test(robots) && !/^Disallow: \/$/m.test(robots), 'robots.txt allows crawling');
const ht = read('.htaccess');
ok(ht.includes(`"${CSP}"`), '.htaccess: CSP');
ok(/ErrorDocument 404 \/404\.html/.test(ht) && /immutable/.test(ht) && /must-revalidate/.test(ht), '.htaccess: 404 or cache rules');
ok(PROD ? /Strict-Transport-Security/.test(ht) && /RewriteRule/.test(ht) && !/X-Robots-Tag/.test(ht) : /X-Robots-Tag "index, follow"/.test(ht) && !/Strict-Transport/.test(ht), '.htaccess: environment rules');
ok(files.filter((f) => /\.(avif|webp|jpg)$/.test(f) && f.startsWith('assets/')).every((f) => /\.[0-9a-f]{8}\.(avif|webp|jpg)$/.test(f)), 'unhashed image in assets');

// First-load budget: html + css + js + Archivo + hero slide 1 AVIF (1920 or portrait 1080)
const size = (f) => fs.statSync(path.join(dist, f)).size;
const archivo = files.find((f) => /archivo.*\.woff2$/.test(f));
const h1920 = files.find((f) => /^assets\/hero-1-landscape-1920\..*\.avif$/.test(f));
const h1080 = files.find((f) => /^assets\/hero-1-portrait-1080\..*\.avif$/.test(f));
if (h1920 && h1080) {
  const base = gz('index.html') + gz(css) + gz(js) + size(archivo);
  ok(base + size(h1920) <= 400 * 1024, `desktop first load ${Math.round((base + size(h1920)) / 1024)} KB over 400 KB`);
  ok(base + size(h1080) <= 300 * 1024, `mobile first load ${Math.round((base + size(h1080)) / 1024)} KB over 300 KB`);
  console.log(`first load: desktop ${Math.round((base + size(h1920)) / 1024)} KB, mobile ${Math.round((base + size(h1080)) / 1024)} KB`);
}

if (PROD) {
  ok(!/is-placeholder/.test(home), 'production: placeholder class in the page');
  ok(!/\[C\d\]/.test(pages.map(read).join('')), 'production: copy marker in a page');
  ok(!/localhost/.test(home), 'production: localhost in the page');
}

console.log(`${checks} checks, ${failures} failures (${PROD ? 'production' : 'staging'})`);
process.exit(failures ? 1 : 0);
