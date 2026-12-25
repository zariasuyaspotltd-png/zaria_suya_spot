// Build: copy deck + data + media + CSS + JS -> dist/ (static site for Hostinger).
// Usage: node scripts/build.mjs [--env=staging|production|local]
// local = staging with relative paths in preview/ plus a root index.html, so it opens by double-click (no server).   (ENV=production also works)
// Environment: SITE_URL (staging default http://localhost:4173), FORMSPREE_ID (overrides the config).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import esbuild from 'esbuild';
import { loadCopy, typo } from './lib/copy.mjs';
import { SECURITY, HSTS, IMMUTABLE, REVALIDATE } from './lib/headers.mjs';
import { apacheRules } from './lib/seo.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argEnv0 = (process.argv.find((a) => a.startsWith('--env=')) || '').slice(6);
const LOCAL = (argEnv0 || process.env.ENV) === 'local';
const dist = path.join(root, LOCAL ? 'preview' : 'dist');
const argEnv = (process.argv.find((a) => a.startsWith('--env=')) || '').slice(6);
const ENV = argEnv || process.env.ENV || 'staging';
if (!['staging', 'production', 'local'].includes(ENV)) throw new Error(`ENV must be staging, production or local, got "${ENV}"`);
const PROD = ENV === 'production';

const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const config = JSON.parse(read('src/data/site.config.json'));
const menu = JSON.parse(read('src/data/menu.json'));
const mediaFile = path.join(root, 'src/media/optimised/media.json');
if (!fs.existsSync(mediaFile)) throw new Error('src/media/optimised/media.json is missing. Run: npm run media');
const media = JSON.parse(fs.readFileSync(mediaFile, 'utf8'));
const deck = loadCopy(path.join(root, 'docs/17-copy-deck.md'));
const C = Object.fromEntries(Object.entries(deck.copy).map(([k, v]) => [k, typo(v)]));

const problems = [];
const warnings = [];
const placeholderLike = (v) => typeof v !== 'string' || v.includes('{{') || v === '';
const flag = (blocksProduction, msg) => (blocksProduction && PROD ? problems : warnings).push(msg);

/* ---------- Settings ---------- */
let SITE = process.env.SITE_URL || (placeholderLike(config.siteUrl) ? '' : config.siteUrl);
if (!SITE) { if (PROD) problems.push('siteUrl is not set. Put the real https domain in site.config.json or SITE_URL.'); SITE = 'http://localhost:4173'; }
SITE = SITE.replace(/\/+$/, '');
if (PROD && (!/^https:\/\//.test(SITE) || /localhost|127\.0\.0\.1/.test(SITE))) problems.push(`siteUrl "${SITE}" is not a real https domain.`);

const formId = process.env.FORMSPREE_ID || (placeholderLike(config.form.endpoint) ? '' : config.form.endpoint);
if (config.form.enabled && !formId) flag(true, 'Formspree form id is not set. Put it in site.config.json (form.endpoint) or FORMSPREE_ID.');
const formAction = `https://formspree.io/f/${formId || 'FORM_ID_NOT_SET'}`;

if (config.flags.preferredSources) problems.push('flags.preferredSources is on, but this build does not implement it yet. Turn it off.');
if (config.flags.analytics) problems.push('flags.analytics is on, but this build does not implement analytics. Turn it off.');

const loc = config.locations.current;
if (!loc.verified) flag(true, 'Address wording and map pin are not confirmed by the owner (location.verified is false, copy marker C1).');
for (const m of deck.markers) flag(['C1', 'C6'].includes(m) || PROD, `Copy marker [${m}] is still in the copy deck text.`);
const allMedia = [...media.hero, ...media.gallery, ...media.side];
const placeholders = allMedia.filter((m) => m.placeholder);
if (placeholders.length) flag(true, `${placeholders.length} placeholder photographs are still in use.`);

/* ---------- Output folder and assets ---------- */
fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(path.join(dist, 'assets'), { recursive: true });

const hash = (buf) => crypto.createHash('sha1').update(buf).digest('hex').slice(0, 8);
function emit(base, ext, buf) {
  const name = `${base}.${hash(buf)}.${ext}`;
  fs.writeFileSync(path.join(dist, 'assets', name), buf);
  return `/assets/${name}`;
}
const usedMedia = new Set();
const asset = (file) => {
  const from = path.join(root, 'src/media/optimised', file);
  if (!fs.existsSync(from)) throw new Error(`Missing optimised image ${file}. Run: npm run media`);
  if (!usedMedia.has(file)) { fs.copyFileSync(from, path.join(dist, 'assets', file)); usedMedia.add(file); }
  return `/assets/${file}`;
};

const fontArchivo = emit('archivo-800-w85', 'woff2', fs.readFileSync(path.join(root, 'public/fonts/archivo-800-w85.woff2')));
const fontPublic = emit('publicsans-400-700', 'woff2', fs.readFileSync(path.join(root, 'public/fonts/publicsans-400-700.woff2')));
const logoFile = (n) => fs.readFileSync(path.join(root, `assets/logo/${n}`));
const logo192 = emit('logo-192', 'png', logoFile('logo-192.png'));
const logo384 = emit('logo-384', 'png', logoFile('logo-384.png'));
const logo192w = emit('logo-192', 'webp', logoFile('logo-192.webp'));
const logo384w = emit('logo-384', 'webp', logoFile('logo-384.webp'));

const cssSource = ['tokens/tokens.css', 'src/css/base.css', 'src/css/layout.css', 'src/css/components.css'].map(read).join('\n');
const cssIn = '@layer tokens, base, layout, components;\n' + cssSource.replace('__FONT_ARCHIVO__', JSON.stringify(LOCAL ? path.basename(fontArchivo) : fontArchivo)).replace('__FONT_PUBLICSANS__', JSON.stringify(LOCAL ? path.basename(fontPublic) : fontPublic));
if (/__FONT_/.test(cssIn)) throw new Error('A font placeholder was not replaced in the CSS.');
const css = esbuild.transformSync(cssIn, { loader: 'css', minify: true }).code;
const cssHref = emit('styles', 'css', Buffer.from(css));
const jsOut = esbuild.transformSync(read('src/js/main.js'), { loader: 'js', minify: true, target: 'es2017' }).code;
const jsSrc = emit('main', 'js', Buffer.from(jsOut));

/* ---------- Helpers ---------- */
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/\u00A0/g, '&nbsp;');
const money = (n) => '\u20A6' + n.toLocaleString('en-US');
const tel = '+234' + config.phoneCall.replace(/^0/, '');
const wa = `https://wa.me/${config.phoneWhatsApp}?text=${encodeURIComponent(config.whatsappMessage)}`;
const directions = `https://www.google.com/maps/dir/?api=1&amp;destination=${loc.lat},${loc.lng}`;
const hasGallery = media.gallery.length > 0;
const hasForm = !!config.form.enabled;
const hasReviews = Array.isArray(config.reviews) && config.reviews.length > 0;
if (hasReviews && !C['reviews.h2']) problems.push('config.reviews has entries but the copy deck has no reviews.h2 heading. Add it to docs/17 first.');
const newTab = 'target="_blank" rel="noopener"';

const srcset = (arr) => arr.map((x) => `${asset(x.file)} ${x.width}w`).join(', ');
const TYPES = { avif: 'image/avif', webp: 'image/webp', jpg: 'image/jpeg' };

function pictureSources(set, sizes, media_, lazy) {
  const attr = lazy ? 'data-srcset' : 'srcset';
  return ['avif', 'webp'].map((f) => `<source ${media_ ? `media="${media_}" ` : ''}type="${TYPES[f]}" ${attr}="${srcset(set[f])}" sizes="${sizes}">`).join('');
}

function heroSlide(h, i) {
  const lazy = i > 0;
  const kb = (i % 4) + 1;
  const fallback = h.landscapeSet.jpg.find((x) => x.width === 1920);
  const fb = asset(fallback.file);
  const portraitJpg = `<source media="(max-width: 47.99em)" type="image/jpeg" ${lazy ? 'data-srcset' : 'srcset'}="${srcset(h.portraitSet.jpg)}" sizes="100vw">`;
  const landscapeJpg = `<source type="image/jpeg" ${lazy ? 'data-srcset' : 'srcset'}="${srcset(h.landscapeSet.jpg)}" sizes="100vw">`;
  const img = lazy
    ? `<img src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" data-src="${fb}" data-srcset="${srcset(h.landscapeSet.jpg)}" sizes="100vw" width="${fallback.width}" height="${fallback.height}" alt="">`
    : `<img src="${fb}" srcset="${srcset(h.landscapeSet.jpg)}" sizes="100vw" width="${fallback.width}" height="${fallback.height}" alt="" fetchpriority="high" decoding="async">`;
  return `<figure class="hero__slide kb-${kb}${h.soft ? ' kb-soft' : ''}${h.placeholder ? ' is-placeholder' : ''}"><picture>${pictureSources(h.portraitSet, '100vw', '(max-width: 47.99em)', lazy)}${portraitJpg}${pictureSources(h.landscapeSet, '100vw', '', lazy)}${landscapeJpg}${img}</picture></figure>`;
}

function photo(m, sizes, cls, loadingLazy = true) {
  const mid = m.set.jpg[Math.min(1, m.set.jpg.length - 1)];
  const widest = m.set.jpg[m.set.jpg.length - 1];
  return `<picture>${['avif', 'webp'].map((f) => `<source type="${TYPES[f]}" srcset="${srcset(m.set[f])}" sizes="${sizes}">`).join('')}<img src="${asset(mid.file)}" srcset="${srcset(m.set.jpg)}" sizes="${sizes}" width="${widest.width}" height="${widest.height}" alt="${esc(m.alt)}"${loadingLazy ? ' loading="lazy" decoding="async"' : ''}></picture>`;
}

const priceText = (it) => (it.prices ? it.prices.map(money).join(', ') : `${money(it.priceRange.from)} to ${money(it.priceRange.to)}`);
const allPrices = menu.groups.flatMap((g) => g.items.flatMap((it) => (it.prices ? it.prices : [it.priceRange.from, it.priceRange.to])));
const priceRange = `${money(Math.min(...allPrices))}-${money(Math.max(...allPrices))}`;

/* ---------- Shared parts ---------- */
const NAV_HREF = { Menu: '#menu', Gallery: '#gallery', Enquiry: '#enquiry', Visit: '#visit' };
const navItems = deck.nav.filter((l) => (l !== 'Gallery' || hasGallery) && (l !== 'Enquiry' || hasForm));

function logoPicture(extra = '') {
  return `<picture><source type="image/webp" srcset="${logo192w} 192w, ${logo384w} 384w" sizes="96px"><img src="${logo192}" srcset="${logo192} 192w, ${logo384} 384w" sizes="96px" width="192" height="155" alt=""${extra}></picture>`;
}

function header(home) {
  const logoImg = logoPicture();
  const logoLink = `<a class="site-header__logo" href="${home ? '#top' : '/'}" aria-label="${esc(C['footer.name'])}, back to the top">${logoImg}</a>`;
  if (!home) return `<!-- Shared solid header for secondary pages; keeps brand navigation consistent. -->
<header class="site-header site-header--solid"><div class="container">${logoLink}</div></header>`;
  const nav = navItems.map((l) => `<li><a href="${NAV_HREF[l]}">${esc(l)}</a></li>`).join('');
  const bars = '<span class="nav-toggle__bar"></span><span class="nav-toggle__bar"></span><span class="nav-toggle__bar"></span>';
  return `<!-- Primary site header: brand, responsive navigation and the WhatsApp call to action. -->
<header class="site-header"><div class="container">${logoLink}
<button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav" aria-label="${esc(C['nav.open'])}" data-open="${esc(C['nav.open'])}" data-close="${esc(C['nav.close'])}">${bars}</button>
<nav class="site-nav" id="site-nav" aria-label="Main navigation"><ul>${nav}<li class="site-nav__cta"><a class="button" href="${wa}">${esc(C['hero.button'])}</a></li></ul></nav>
</div></header>`;
}

function footer(home) {
  const base = home ? '' : '/';
  const links = navItems.map((l) => `<li><a href="${base}${NAV_HREF[l]}">${esc(l)}</a></li>`).join('');
  return `<!-- Footer: business details, page links and contact actions. -->
<footer class="site-footer surface-deep"><div class="container"><div class="footer__grid">
<div class="footer__brand"><p class="footer__title">${esc(C['footer.name'])}</p><div class="footer__logo">${logoPicture(' loading="lazy" decoding="async"')}</div><p class="footer__text">${esc(C['visit.address'])}</p><p class="footer__text">${esc(C['visit.hours'])}</p><p class="footer__text footer__rc">${esc(C['footer.rc'])}</p></div>
<nav aria-label="Footer"><ul class="footer__list">${links}<li><a href="/privacy/" ${newTab}>${esc(C['footer.privacy'])}</a></li></ul></nav>
<div><ul class="footer__list"><li><a href="${wa}">${esc(C['visit.whatsapp'])}</a></li><li><a href="tel:${tel}">${esc(C['visit.call'])}</a></li><li><a href="${directions}" ${newTab}>${esc(C['visit.directions.main'])}</a></li><li><a href="${esc(config.links.googleReview)}">${esc(C['visit.review'])}</a></li></ul></div>
</div><div class="footer__bottom"><p class="footer__legal">${esc(C['footer.copyright'].replace(/\d{4}/, String(config.build.year)))}</p><a class="footer__credit" href="${esc(config.links.credit)}" ${newTab}>${esc(C['footer.credit'])}</a></div></div></footer>`;
}

const ogAlt = (deck.other['og:image:alt'].match(/Pattern: "([^"]+)"/) || [])[1];
if (!ogAlt) throw new Error('og:image:alt pattern not found in the copy deck.');
const robotsIndex = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
const heroFirst = media.hero[0];
const sharingImage = `${SITE}/og-image.jpg`;

function head({ title, description, path: p, index, preload }) {
  const canonical = p === null ? null : SITE + p;
  const robots = PROD && index ? robotsIndex : 'noindex, nofollow';
  const lines = [
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">',
    `<title>${esc(typo(title))}</title>`,
    `<meta name="description" content="${esc(typo(description))}">`,
    canonical && index ? `<link rel="canonical" href="${canonical}">` : '',
    `<meta name="robots" content="${robots}">`,
    '<meta name="theme-color" content="#142261">',
    '<meta name="color-scheme" content="light">',
    '<meta name="author" content="Sonmalan Technologies">',
    `<meta name="application-name" content="${esc(C['footer.name'])}">`,
    `<meta name="apple-mobile-web-app-title" content="${esc(config.shortName)}">`,
    '<meta name="format-detection" content="telephone=no">',
    '<meta name="referrer" content="strict-origin-when-cross-origin">',
    '<meta property="og:type" content="website">',
    `<meta property="og:site_name" content="${esc(config.name)}">`,
    `<meta property="og:title" content="${esc(typo(title))}">`,
    `<meta property="og:description" content="${esc(typo(description))}">`,
    canonical ? `<meta property="og:url" content="${canonical}">` : '',
    '<meta property="og:locale" content="en_GB">',
    `<meta property="og:image" content="${sharingImage}">`,
    `<meta property="og:image:secure_url" content="${sharingImage.replace(/^http:/, 'https:')}">`,
    '<meta property="og:image:type" content="image/jpeg">',
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    `<meta property="og:image:alt" content="${esc(typo(ogAlt))}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:title" content="${esc(typo(title))}">`,
    `<meta name="twitter:description" content="${esc(typo(description))}">`,
    `<meta name="twitter:image" content="${sharingImage}">`,
    `<meta name="twitter:image:alt" content="${esc(typo(ogAlt))}">`,
    '<meta name="rating" content="general">',
    '<meta name="mobile-web-app-capable" content="yes">',
    '<meta name="msapplication-TileColor" content="#142261">',
    config.seo && config.seo.googleVerification ? `<meta name="google-site-verification" content="${esc(config.seo.googleVerification)}">` : '',
    config.seo && config.seo.bingVerification ? `<meta name="msvalidate.01" content="${esc(config.seo.bingVerification)}">` : '',
    `<meta property="place:location:latitude" content="${loc.lat}">`,
    `<meta property="place:location:longitude" content="${loc.lng}">`,
    `<meta property="business:contact_data:street_address" content="${esc(loc.street)}">`,
    `<meta property="business:contact_data:locality" content="${esc(loc.locality)}">`,
    `<meta property="business:contact_data:region" content="${esc(loc.region)}">`,
    '<meta property="business:contact_data:country_name" content="Nigeria">',
    `<meta property="business:contact_data:phone_number" content="${tel}">`,
    `<meta property="business:contact_data:website" content="${SITE}/">`,
    '<meta name="geo.region" content="NG-KD">',
    `<meta name="geo.placename" content="${esc(loc.locality)}">`,
    `<meta name="geo.position" content="${loc.lat};${loc.lng}">`,
    `<meta name="ICBM" content="${loc.lat}, ${loc.lng}">`,
    '<link rel="icon" href="/favicon.ico" sizes="32x32">',
    '<link rel="icon" href="/icon-48.png" sizes="48x48" type="image/png">',
    '<link rel="icon" href="/icon-96.png" sizes="96x96" type="image/png">',
    '<link rel="icon" href="/icon-192.png" sizes="192x192" type="image/png">',
    '<link rel="apple-touch-icon" href="/apple-touch-icon.png">',
    '<link rel="manifest" href="/manifest.webmanifest">',
    '<link rel="author" href="/humans.txt">',
    '<link rel="sitemap" type="application/xml" href="/sitemap.xml">',
    canonical && index ? `<link rel="alternate" hreflang="en-NG" href="${canonical}">` : '',
    canonical && index ? `<link rel="alternate" hreflang="x-default" href="${canonical}">` : ''
  ];
  if (preload) {
    const pf = heroFirst.portraitSet.avif;
    const lf = heroFirst.landscapeSet.avif;
    lines.push(`<link rel="preload" as="image" media="(max-width: 47.99em)" type="image/avif" imagesrcset="${srcset(pf)}" imagesizes="100vw" fetchpriority="high">`);
    lines.push(`<link rel="preload" as="image" media="(min-width: 48em)" type="image/avif" imagesrcset="${srcset(lf)}" imagesizes="100vw" fetchpriority="high">`);
  }
  if (!LOCAL) lines.push(`<link rel="preload" as="font" type="font/woff2" href="${fontArchivo}" crossorigin>`);
  lines.push(`<link rel="stylesheet" href="${cssHref}">`);
  return lines.filter(Boolean).join('\n');
}

function page({ title, description, path: p, index = true, home = false, preload = false, body, jsonld = '' }) {
  return `<!doctype html>
<html lang="en-NG" class="no-js">
<head>
${head({ title, description, path: p, index, preload })}
${jsonld}
</head>
<body>
<!-- Skip link improves keyboard navigation by moving focus directly to main content. -->
<a class="skip" href="#main">${esc('Skip to main content')}</a>
${header(home)}
<!-- Main page content contains the independently identifiable content sections. -->
<main id="main">
${body}
</main>
${footer(home)}
<script src="${jsSrc}" defer></script>
</body>
</html>
`;
}

/* ---------- Home sections ---------- */
/* Icon-only pause and play button. Its accessible name states what pressing it does. */
function motionButton(cls, pauseLabel, playLabel) {
  return `<button class="motion-btn ${cls}" type="button" data-state="playing" aria-label="${esc(pauseLabel)}" title="${esc(pauseLabel)}" data-pause-label="${esc(pauseLabel)}" data-play-label="${esc(playLabel)}" hidden><svg class="motion-btn__icon motion-btn__icon--pause" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><rect x="6" y="5" width="4" height="14"/><rect x="14" y="5" width="4" height="14"/></svg><svg class="motion-btn__icon motion-btn__icon--play" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M8 5v14l11-7z"/></svg></button>`;
}

function heroSection() {
  const slides = media.hero.map(heroSlide).join('\n');
  const hours = loc.hours[0];
  const dots = media.hero.map(() => '<span></span>').join('');
  return `<!-- Hero section: rotating photography, business status, headline and primary order action. -->
<section class="hero" id="top" aria-labelledby="hero-title">
<div class="hero__slides" aria-hidden="true">
${slides}
</div>
<div class="container hero__inner">
<p class="status-badge" data-opens="${hours.opens}" data-closes="${hours.closes}" data-open-text="${esc(C['status.open'])}" data-closed-text="${esc(C['status.closed'])}"></p>
<h1 class="hero__title" id="hero-title">${esc(C['hero.h1'])}</h1>
<p class="hero__support">${esc(C['hero.support'])}</p>
<p class="hero__rc">${esc(C['hero.rc'])}</p>
<a class="button" href="${wa}">${esc(C['hero.button'])}</a>
<div class="hero__controls">${motionButton('hero__pause', C['hero.pause'], C['hero.play'])}<div class="hero__dots" aria-hidden="true">${dots}</div></div>
</div>
</section>`;
}

const menuMedia = Object.fromEntries(media.menu.map((m) => [m.id, m]));
function menuCard(it) {
  const m = it.image ? menuMedia[it.image] : null;
  if (it.image && !m) throw new Error(`Menu item "${it.name}" points at an unknown image "${it.image}".`);
  const range = !!it.priceRange;
  const price = `<p class="menu-card__price${range ? ' menu-card__price--range' : ''}">${esc(priceText(it))}${it.unit ? ` <span class="menu-card__unit">${esc(it.unit)}</span>` : ''}</p>`;
  const orderHref = `https://wa.me/${config.phoneWhatsApp}?text=${encodeURIComponent(config.whatsappMessage + it.name)}`;
  const order = `<a class="menu-card__order" href="${orderHref}" aria-label="${esc(C['menu.order.label'].replace('{item}', it.name))}">${esc(C['menu.order'])}</a>`;
  const body = `<div class="menu-card__body"><h4 class="menu-card__name">${esc(it.name)}</h4>${it.description ? `<p class="menu-card__desc">${esc(it.description)}</p>` : ''}<div class="menu-card__foot">${price}${order}</div></div>`;
  const photoHtml = m ? `<div class="menu-card__media">${photo(m, '(min-width: 75em) 30vw, (min-width: 40em) 45vw, 38vw')}</div>` : '';
  return `<article class="menu-card${m ? '' : ' menu-card--text'}">${photoHtml}${body}</article>`;
}

function menuSection() {
  const jump = menu.groups.map((g) => `<a href="#menu-${g.id}">${esc(g.title)}</a>`).join('');
  const groups = menu.groups.map((g) => `<!-- Menu group: ${g.title} items and prices. -->
<section class="menu-group" id="menu-${g.id}" aria-labelledby="menu-${g.id}-title">
<h3 class="menu-group__title" id="menu-${g.id}-title">${esc(g.title)}</h3>
<div class="menu-grid${g.items.length % 3 ? ' menu-grid--wide' : ''}">
${g.items.map(menuCard).join('\n')}
</div>
</section>`).join('\n');
  return `<!-- Menu section: category navigation and the complete food and drink offering. -->
<section class="band surface-navy" id="menu" aria-labelledby="menu-title" data-reveal>
<div class="container">
<div class="menu__head">
<h2 id="menu-title">${esc(C['menu.h2'])}</h2>
<p class="menu__intro">${esc(C['menu.intro'])}</p>
</div>
<nav class="menu-jump" aria-label="${esc(C['menu.jump'])}">${jump}</nav>
<div class="menu-groups">
${groups}
</div>
<a class="button menu__cta" href="${wa}">${esc(C['menu.button'])}</a>
</div>
</section>`;
}

function gallerySection() {
  const items = media.gallery.map((g) => {
    const widest = g.set.jpg[g.set.jpg.length - 1];
    return `<figure class="gallery__item${g.placeholder ? ' is-placeholder' : ''}"><a class="gallery__link" href="${asset(widest.file)}" aria-label="${esc(C['gallery.open'] + ': ' + g.alt)}">${photo(g, '(min-width: 75em) 45vw, (min-width: 48em) 50vw, 75vw')}</a></figure>`;
  }).join('\n');
  return `<!-- Gallery section: selectable photographs and lightbox controls. -->
<section class="band surface-white" id="gallery" aria-labelledby="gallery-title" data-reveal>
<div class="container">
<div class="gallery__head"><h2 id="gallery-title">${esc(C['gallery.h2'])}</h2>${motionButton('gallery__toggle', C['gallery.pause'], C['gallery.play'])}</div>
<div class="gallery__grid" data-close="${esc(C['lightbox.close'])}" data-prev="${esc(C['lightbox.prev'])}" data-next="${esc(C['lightbox.next'])}">
${items}
</div>
</div>
</section>`;
}

function reviewsSection() {
  const quotes = config.reviews.map((r) => `<blockquote class="quote"><p>${esc(typo(r.text))}</p><footer>${esc(typo(r.name))}</footer></blockquote>`).join('\n');
  return `<!-- Reviews section: configured customer quotes and Google review link. -->
<section class="band surface-ash" id="reviews" aria-labelledby="reviews-title" data-reveal>
<div class="container">
<h2 id="reviews-title">${esc(C['reviews.h2'] || '')}</h2>
<div class="reviews__grid">
${quotes}
</div>
<a class="link reviews__link" href="${esc(config.links.googleReview)}">${esc(C['visit.review'])}</a>
</div>
</section>`;
}

function enquirySection() {
  const altLabel = C['visit.whatsapp'];
  const altPrefix = C['form.alt'].replace(altLabel, '').trim();
  const msg = (k) => esc(C[`form.err.${k}`]);
  const field = (id, label, control, help) => `<div class="field">
<label for="enq-${id}">${esc(label)}</label>
${control}
${help ? `<p class="help" id="enq-${id}-help">${esc(help)}</p>` : ''}
<p class="error" id="enq-${id}-error" hidden></p>
</div>`;
  const desc = (id, help) => `aria-describedby="${help ? `enq-${id}-help ` : ''}enq-${id}-error"`;
  const side = media.side[1] || media.side[0];
  return `<!-- Enquiry section: accessible form fields, validation feedback and an alternative WhatsApp action. -->
<section class="band ${hasReviews ? 'surface-white' : 'surface-ash'}" id="enquiry" aria-labelledby="enquiry-title" data-reveal>
<div class="container"><div class="enquiry__layout">
<div class="enquiry__body">
<h2 id="enquiry-title">${esc(C['enquiry.h2'])}</h2>
<p class="intro">${esc(C['enquiry.intro'])}</p>
<form class="form" action="${formAction}" method="POST" data-msg-name="${msg('name')}" data-msg-phone="${msg('phone')}" data-msg-topic="${msg('topic')}" data-msg-date="${msg('date')}" data-msg-message="${msg('message')}" data-msg-summary="${esc(C['form.err.summary'])}" data-msg-sending="${esc(C['form.sending'])}" data-msg-error="${esc(C['form.error'])}" data-msg-toomany="${esc(C['form.toomany'])}" data-msg-success="${esc(C['form.success'])}">
${field('name', C['form.name.label'], `<input class="input" id="enq-name" name="name" type="text" autocomplete="name" maxlength="80" required enterkeyhint="next" ${desc('name', false)}>`)}
${field('phone', C['form.phone.label'], `<input class="input" id="enq-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" pattern="[0-9+\\s\\(\\)\\-]{10,20}" required enterkeyhint="next" ${desc('phone', true)}>`, C['form.phone.help'])}
${field('topic', C['form.topic.label'], `<select class="input" id="enq-topic" name="topic" required ${desc('topic', false)}>
<option value="" selected disabled>${esc(C['form.topic.empty'])}</option>
<option value="large-order">${esc(C['form.topic.large'])}</option>
<option value="packs">${esc(C['form.topic.packs'])}</option>
<option value="menu-question">${esc(C['form.topic.question'])}</option>
<option value="other">${esc(C['form.topic.other'])}</option>
</select>`)}
${field('date', C['form.date.label'], `<input class="input" id="enq-date" name="date_needed" type="date" ${desc('date', true)}>`, C['form.date.help'])}
${field('message', C['form.message.label'], `<textarea class="input" id="enq-message" name="message" rows="5" maxlength="1000" required ${desc('message', true)}></textarea>`, C['form.message.help'])}
<div class="trap" aria-hidden="true"><label>Leave this empty <input name="_gotcha" type="text" tabindex="-1" autocomplete="off"></label></div>
<input type="hidden" name="_subject" value="${esc(config.form.subject)}">
<div class="form__actions">
<button class="button button--light button--block" type="submit">${esc(C['form.button'])}</button>
<p class="status" role="status" aria-live="polite"></p>
<p class="note">${esc(C['form.note'])} <a class="link" href="/privacy/" ${newTab}>${esc(C['footer.privacy'])}</a></p>
<p class="alt">${esc(altPrefix)} <a class="link" href="${wa}">${esc(altLabel)}</a></p>
</div>
</form>
</div>
<figure class="photo enquiry__photo${side.placeholder ? ' is-placeholder' : ''}">${photo(side, '(min-width: 56.25em) 40vw, 100vw')}</figure>
</div></div>
</section>`;
}

const branch = config.locations.branch;
const branchDirections = `https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(branch.addressLine.replace(/\.$/, ''))}`;
const faqItems = [1, 2, 3, 4, 5, 6].map((i) => ({ q: C[`faq.q${i}`], a: C[`faq.a${i}`] }));
function faqSection() {
  return `<!-- FAQ section: expandable answers to common customer questions. -->
<section class="band surface-white" id="faq" aria-labelledby="faq-title" data-reveal>
<div class="container">
<h2 id="faq-title">${esc(C['faq.h2'])}</h2>
<div class="faq">
${faqItems.map((f) => `<details class="faq__item"><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('\n')}
</div>
</div>
</section>`;
}

function visitSection() {
  return `<!-- Visit section: locations, opening information, map and directions. -->
<section class="band surface-yellow" id="visit" aria-labelledby="visit-title" data-reveal>
<div class="container">
<h2 id="visit-title">${esc(C['visit.h2'])}</h2>
<div class="visit__layout">
<div class="visit__locations">
<div class="location">
<h3 class="location__title">${esc(C['visit.main.title'])}</h3>
<address class="location__address">${esc(C['visit.main.address'])}</address>
<p class="location__hours">${esc(C['visit.hours'])}</p>
<div class="location__actions"><a class="button button--on-yellow" href="${directions}" ${newTab}>${esc(C['visit.directions.main'])}</a></div>
</div>
<div class="location">
<h3 class="location__title">${esc(C['visit.branch.title'])}</h3>
<address class="location__address">${esc(C['visit.branch.address'])}</address>
<p class="location__hours">${esc(C['visit.hours'])}</p>
<div class="location__actions"><a class="button button--outline" href="${branchDirections}" ${newTab}>${esc(C['visit.directions.branch'])}</a></div>
</div>
</div>
<figure class="map">
<iframe class="map__frame" src="${esc(loc.mapEmbed)}" title="${esc(C['visit.map.title'])}" allowfullscreen loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe>
<figcaption class="map__caption">${esc(C['visit.map.caption'])}</figcaption>
</figure>
</div>
<div class="visit__links"><a class="link" href="tel:${tel}">${esc(C['visit.call'])}</a><a class="link" href="${wa}">${esc(C['visit.whatsapp'])}</a>${hasReviews ? '' : `<a class="link" href="${esc(config.links.googleReview)}">${esc(C['visit.review'])}</a>`}</div>
</div>
</section>`;
}

/* ---------- Structured data ---------- */
const DAYS = { Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday' };
const hoursSpec = loc.hours.map((h) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: h.days.map((d) => DAYS[d]), opens: h.opens, closes: h.closes }));
const offerFor = (it) => {
  const prices = it.prices || [it.priceRange.from, it.priceRange.to];
  return prices.length === 1
    ? { '@type': 'Offer', price: String(prices[0]), priceCurrency: 'NGN', ...(it.unit ? { description: it.unit } : {}) }
    : { '@type': 'AggregateOffer', lowPrice: String(Math.min(...prices)), highPrice: String(Math.max(...prices)), priceCurrency: 'NGN', ...(it.unit ? { description: it.unit } : {}) };
};
const menuNode = {
  '@type': 'Menu', '@id': `${SITE}/#menu-schema`, name: C['menu.h2'], url: `${SITE}/#menu`, inLanguage: 'en-NG', description: C['menu.intro'],
  hasMenuSection: menu.groups.map((g) => ({
    '@type': 'MenuSection', name: g.title, url: `${SITE}/#menu-${g.id}`,
    hasMenuItem: g.items.map((it) => {
      const m = it.image ? menuMedia[it.image] : null;
      return { '@type': 'MenuItem', name: it.name, ...(it.description ? { description: it.description } : {}), ...(m ? { image: SITE + asset(m.set.jpg[m.set.jpg.length - 1].file) } : {}), offers: offerFor(it) };
    })
  }))
};
const mapsSearch = (q) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
const areaServed = [{ '@type': 'City', name: 'Zaria' }, { '@type': 'City', name: 'Sabon Gari' }, { '@type': 'AdministrativeArea', name: 'Kaduna State' }, { '@type': 'Country', name: 'Nigeria' }];
const cuisine = ['Nigerian', 'Suya', 'Kilishi', 'Dambun nama', 'Grilled chicken'];
const graph = [
  {
    '@type': 'Restaurant', '@id': `${SITE}/#business`, name: config.legalName, legalName: config.legalName, alternateName: [config.name, 'Zaria Suya'],
    identifier: { '@type': 'PropertyValue', propertyID: 'CAC RC number', value: config.rcNumber },
    url: `${SITE}/`, image: [sharingImage], logo: `${SITE}/icon-512.png`, slogan: C['hero.h1'], description: deck.meta.Home.description,
    telephone: tel, email: config.email, servesCuisine: cuisine, priceRange, currenciesAccepted: 'NGN',
    knowsAbout: ['Suya', 'Kilishi', 'Dambun nama', 'Grilled chicken', 'Grilled fish', 'Nigerian street food'],
    hasMenu: { '@id': `${SITE}/#menu-schema` }, areaServed,
    address: { '@type': 'PostalAddress', streetAddress: loc.street, addressLocality: loc.locality, addressRegion: loc.region, addressCountry: loc.country },
    geo: { '@type': 'GeoCoordinates', latitude: loc.lat, longitude: loc.lng },
    hasMap: mapsSearch(`${config.legalName}, ${loc.street}, ${loc.locality}`),
    openingHoursSpecification: hoursSpec,
    contactPoint: { '@type': 'ContactPoint', telephone: tel, contactType: 'customer service', areaServed: 'NG', availableLanguage: 'English' },
    potentialAction: { '@type': 'OrderAction', target: { '@type': 'EntryPoint', urlTemplate: wa, actionPlatform: ['https://schema.org/DesktopWebPlatform', 'https://schema.org/MobileWebPlatform'] } },
    subOrganization: { '@id': `${SITE}/#branch-zango` },
    ...(Object.values(config.social).filter(Boolean).length ? { sameAs: Object.values(config.social).filter(Boolean) } : {})
  },
  {
    '@type': 'Restaurant', '@id': `${SITE}/#branch-zango`, name: `${config.legalName} (${branch.label})`, url: `${SITE}/`, branchOf: { '@id': `${SITE}/#business` },
    servesCuisine: cuisine, hasMenu: { '@id': `${SITE}/#menu-schema` }, areaServed: areaServed.slice(0, 3), openingHoursSpecification: hoursSpec,
    hasMap: mapsSearch(branch.addressLine.replace(/\.$/, '')),
    address: { '@type': 'PostalAddress', streetAddress: branch.street, addressLocality: branch.locality, addressRegion: branch.region, addressCountry: branch.country }
  },
  menuNode,
  { '@type': 'WebSite', '@id': `${SITE}/#website`, url: `${SITE}/`, name: config.name, inLanguage: 'en-NG', publisher: { '@id': `${SITE}/#business` } },
  {
    '@type': 'WebPage', '@id': `${SITE}/#webpage`, url: `${SITE}/`, name: deck.meta.Home.title, description: deck.meta.Home.description, inLanguage: 'en-NG',
    isPartOf: { '@id': `${SITE}/#website` }, about: { '@id': `${SITE}/#business` }, primaryImageOfPage: { '@type': 'ImageObject', url: sharingImage, width: 1200, height: 630 },
    speakable: { '@type': 'SpeakableSpecification', cssSelector: ['#hero-title', '.hero__support', '#faq'] }
  },
  { '@type': 'FAQPage', '@id': `${SITE}/#faq`, mainEntity: faqItems.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }
];
const jsonld = `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>`;

/* ---------- Pages ---------- */
const sections = [heroSection(), menuSection(), hasGallery ? gallerySection() : '', hasReviews ? reviewsSection() : '', hasForm ? enquirySection() : '', faqSection(), visitSection()].filter(Boolean).join('\n');
const pages = {};
pages['index.html'] = page({ ...deck.meta.Home, path: '/', home: true, preload: true, body: sections, jsonld });

const privacyBody = `<div class="page"><div class="container">
<h1>${esc(typo(deck.meta['Privacy Policy'].title.split(' | ')[0]))}</h1>
${deck.privacy.map((r) => (r.heading === 'Intro' ? `<p>${esc(typo(r.text))}</p>` : `<h2>${esc(typo(r.heading))}</h2>\n<p>${esc(typo(r.text))}</p>`)).join('\n')}
<p><a class="link page__back" href="/">${esc(C['notfound.link'])}</a></p>
</div></div>`;
pages['privacy/index.html'] = page({ ...deck.meta['Privacy Policy'], path: '/privacy/', body: privacyBody });

const plain = (h1, body, link) => `<div class="page"><div class="container">
<h1>${esc(h1)}</h1>
<p>${esc(body)}</p>
<p><a class="link page__back" href="/">${esc(link)}</a></p>
</div></div>`;
pages['404.html'] = page({ ...deck.meta['Page not found'], path: null, index: false, body: plain(C['notfound.h1'], C['notfound.body'], C['notfound.link']) });
pages['thanks/index.html'] = page({ ...deck.meta['Thank you'], path: '/thanks/', index: false, body: plain(C['thanks.h1'], C['thanks.body'], C['thanks.link']) });
// Local mode: turn root-absolute paths into relative ones so pages open straight from the file system.
function localise(html, up) {
  return html
    .replace(/(["' ])\/assets\//g, `$1${up}assets/`)
    .replace(/href="\/privacy\/"/g, `href="${up}privacy/index.html"`)
    .replace(/href="\/thanks\/"/g, `href="${up}thanks/index.html"`)
    .replace(/href="\/#([a-z]+)"/g, `href="${up}index.html#$1"`)
    .replace(/href="\/"/g, `href="${up}index.html"`)
    .replace(/(href|src)="\/([a-z0-9.-]+\.(?:ico|svg|png|webmanifest|xml))"/g, `$1="${up}$2"`);
}
for (const [file, html] of Object.entries(pages)) {
  const out = path.join(dist, file);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const up = '../'.repeat(file.split('/').length - 1);
  fs.writeFileSync(out, LOCAL ? localise(html, up) : html);
}
if (LOCAL) fs.writeFileSync(path.join(root, 'index.html'), localise(pages['index.html'], 'preview/'));

/* ---------- Static files ---------- */
for (const f of ['favicon.ico', 'icon-48.png', 'icon-96.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png', 'og-image.jpg', 'og-image-square.jpg']) {
  fs.copyFileSync(path.join(root, 'public', f), path.join(dist, f));
}
fs.writeFileSync(path.join(dist, 'manifest.webmanifest'), JSON.stringify({
  name: config.name, short_name: config.shortName, description: deck.meta.Home.description, lang: 'en-NG',
  start_url: '/', display: 'browser', theme_color: '#142261', background_color: '#FFFFFF',
  icons: [
    { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
  ]
}, null, 2) + '\n');
const today = new Date().toISOString().slice(0, 10);
const xml = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const imageEntries = [
  ...media.menu.map((m) => ({ file: m.set.jpg[m.set.jpg.length - 1].file, title: m.alt })),
  ...media.gallery.map((m) => ({ file: m.set.jpg[m.set.jpg.length - 1].file, title: m.alt })),
  ...media.side.map((m) => ({ file: m.set.jpg[m.set.jpg.length - 1].file, title: m.alt }))
].map((i) => `    <image:image><image:loc>${SITE}${asset(i.file)}</image:loc><image:title>${xml(i.title)}</image:title></image:image>`).join('\n');
fs.writeFileSync(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns:xhtml="http://www.w3.org/1999/xhtml">
  <url>
    <loc>${SITE}/</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
    <xhtml:link rel="alternate" hreflang="en-NG" href="${SITE}/"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}/"/>
${imageEntries}
  </url>
  <url>
    <loc>${SITE}/privacy/</loc>
    <lastmod>${today}</lastmod>
    <changefreq>yearly</changefreq>
    <priority>0.3</priority>
  </url>
</urlset>
`);
const aiCrawlers = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-User', 'Claude-SearchBot', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended'];
fs.writeFileSync(path.join(dist, 'robots.txt'), PROD
  ? `User-agent: *\nAllow: /\nDisallow: /thanks/\n\n# Search and answer engines are welcome to read the public pages. llms.txt summarises them.\n${aiCrawlers.map((u) => `User-agent: ${u}`).join('\n')}\nAllow: /\nDisallow: /thanks/\n\nSitemap: ${SITE}/sitemap.xml\n`
  : 'User-agent: *\nDisallow: /\n');

// llms.txt: a plain summary for AI answer engines, written from the same data as the page
const plainText = (t) => String(t).replace(/\u00A0/g, ' ');
fs.writeFileSync(path.join(dist, 'llms.txt'), plainText(`# ${config.legalName}

> Suya restaurant in Zaria, Kaduna State, Nigeria. Suya, kilishi, dambun nama, grilled chicken, grilled fish and tea. ${C['hero.support']} ${C['hero.rc']}.

## Facts
- Name: ${config.legalName} (${C['hero.rc']})
- Cuisine: Nigerian, suya
- Opening hours: ${C['visit.hours']} Same hours at both locations. Nigerian time (UTC+1).
- Orders by WhatsApp or phone: ${C['visit.call'].replace('Call ', '')} (${tel})
- Email: ${config.email}
- Website: ${SITE}/

## Locations
- ${C['visit.main.title']}: ${C['visit.main.address']} Map: ${mapsSearch(`${config.legalName}, ${loc.street}, ${loc.locality}`)}
- ${C['visit.branch.title']}: ${C['visit.branch.address']} Map: ${mapsSearch(branch.addressLine.replace(/\.$/, ''))}

## Menu and prices (Nigerian naira)
${menu.groups.map((g) => `### ${g.title}\n${g.items.map((it) => `- ${it.name}: ${priceText(it)}${it.unit ? ' ' + it.unit : ''}.${it.description ? ' ' + it.description + '.' : ''}`).join('\n')}`).join('\n\n')}

## Pages
- [Home](${SITE}/): menu, gallery, enquiry form, questions and locations
- [Privacy Policy](${SITE}/privacy/): how enquiry details are used

## Questions people ask
${faqItems.map((f) => `- ${f.q} ${f.a}`).join('\n')}
`));

// security.txt (RFC 9116) and humans.txt
const expires = new Date(Date.now() + 365 * 24 * 3600 * 1000).toISOString().replace(/\.\d+Z$/, '.000Z');
fs.mkdirSync(path.join(dist, '.well-known'), { recursive: true });
fs.writeFileSync(path.join(dist, '.well-known', 'security.txt'), `Contact: mailto:${config.email}\nExpires: ${expires}\nPreferred-Languages: en\nCanonical: ${SITE}/.well-known/security.txt\n`);
fs.writeFileSync(path.join(dist, 'humans.txt'), `/* TEAM */\nWebsite built by: Sonmalan Technologies\nSite: ${config.links.credit}\n\n/* SITE */\nBusiness: ${config.legalName} (${C['hero.rc']})\nStandards: HTML5, CSS3, JavaScript, WCAG 2.2 AA, schema.org\nLast update: ${today}\n`);

const host = new URL(SITE).host.replace(/\./g, '\\.');
const hdr = Object.entries(SECURITY).map(([k, v]) => `  Header always set ${k} "${v}"`);
if (PROD) hdr.push(`  Header always set Strict-Transport-Security "${HSTS}"`);
else hdr.push('  Header always set X-Robots-Tag "noindex, nofollow"');
fs.writeFileSync(path.join(dist, '.htaccess'), `# Generated by scripts/build.mjs (${ENV}). Do not edit by hand.
Options -Indexes
AddDefaultCharset UTF-8
DirectoryIndex index.html
ErrorDocument 404 /404.html

<IfModule mod_mime.c>
  AddType image/avif .avif
  AddType application/manifest+json .webmanifest
</IfModule>

<IfModule mod_headers.c>
${hdr.join('\n')}
  <FilesMatch "\\.[0-9a-f]{8}\\.(css|js|woff2|avif|webp|jpg|png|svg)$">
    Header set Cache-Control "${IMMUTABLE}"
  </FilesMatch>
  <FilesMatch "\\.html$">
    Header set Cache-Control "${REVALIDATE}"
  </FilesMatch>
</IfModule>

<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/css application/javascript text/javascript application/json application/manifest+json application/ld+json image/svg+xml text/xml application/xml
</IfModule>

<IfModule mod_rewrite.c>
  RewriteEngine On
${PROD ? `  RewriteCond %{HTTPS} off [OR]\n  RewriteCond %{HTTP_HOST} !^${host}$ [NC]\n  RewriteRule ^ ${SITE}%{REQUEST_URI} [L,R=301]\n` : ''}
  # Search and typing variants (src/data/seo.json): /kilichi, /contact-us, /Menu and so on go to the right part of the page
${apacheRules()}
</IfModule>
`);

/* ---------- Report ---------- */
const gz = (b) => zlib.gzipSync(b, { level: 9 }).length;
const kb = (n) => (n / 1024).toFixed(1) + ' KB';
console.log(`Build (${ENV}) -> ${LOCAL ? "preview/ and index.html" : "dist/"}   site: ${SITE}`);
console.log(`  css ${kb(Buffer.byteLength(css))} (gzip ${kb(gz(css))}), js ${kb(Buffer.byteLength(jsOut))} (gzip ${kb(gz(jsOut))}), ${usedMedia.size} images, ${Object.keys(pages).length} pages`);
for (const w of warnings) console.log('  warning:', w);
if (problems.length) {
  console.error(`\nProduction build blocked:`);
  for (const p of problems) console.error('  - ' + p);
  fs.rmSync(dist, { recursive: true, force: true });
  process.exit(1);
}
