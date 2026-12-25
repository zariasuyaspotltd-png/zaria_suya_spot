"""Real-browser sweep of the built site (docs/10 section 4). Needs: pip install playwright; playwright install chromium.
Run the dev server first:  node scripts/dev.mjs   then:  python3 tests/browser/sweep.py [http://localhost:4173]
Writes screenshots to tests/browser/shots/ (ignored by git). Exit code 1 if any check fails."""
import sys, os, json
from playwright.sync_api import sync_playwright

URL = (sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4173').rstrip('/')
HERE = os.path.dirname(os.path.abspath(__file__))
SHOTS = os.path.join(HERE, 'shots'); os.makedirs(SHOTS, exist_ok=True)
fails = []
def check(ok, msg):
    if not ok: fails.append(msg); print('FAIL', msg)

PROBE = """() => {
  const vw = document.documentElement.clientWidth, de = document.documentElement;
  const r = e => e.getBoundingClientRect();
  const hero = document.querySelector('.hero'), h1 = document.querySelector('.hero__title'), btn = document.querySelector('.hero .button');
  const nav = document.querySelector('.site-header');
  const hr = r(hero), tr = r(h1), br = r(btn), nr = r(nav);
  const out = [];
  for (const e of document.querySelectorAll('body *')) {
    if (e.closest('.trap, .hero__slides, .skip, .visually-hidden, .menu-jump')) continue;
    const b = r(e); if (!b.width) continue;
    if (b.right > vw + 1 || b.left < -1) out.push(e.tagName + '.' + e.className + ' ' + Math.round(b.left) + '-' + Math.round(b.right));
  }
  return { over: de.scrollWidth - vw, outside: out.slice(0, 3),
    textInHero: tr.left >= hr.left - 1 && tr.right <= hr.right + 1 && tr.top >= hr.top - 1 && br.bottom <= hr.bottom + 1,
    headerClear: nr.bottom <= tr.top + 1, btnInFold: br.bottom <= innerHeight + 1 };
}"""

with sync_playwright() as p:
    b = p.chromium.launch()

    # 1. Width sweep, two heights
    ctx = b.new_context(viewport={'width': 1280, 'height': 800}); pg = ctx.new_page()
    errs = []
    pg.on('console', lambda m: errs.append(m.text) if m.type in ('error', 'warning') else None)
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(URL + '/', wait_until='load')
    widths = list(range(280, 1000, 10)) + list(range(1000, 3841, 40))
    shorts = 0
    for h in (700, 1000):
        for w in widths:
            pg.set_viewport_size({'width': w, 'height': h}); pg.wait_for_timeout(15)
            d = pg.evaluate(PROBE)
            check(d['over'] <= 0, f'overflow {d["over"]}px at {w}x{h}')
            check(not d['outside'], f'element outside viewport at {w}x{h}: {d["outside"]}')
            check(d['textInHero'], f'hero text not inside hero at {w}x{h}')
            check(d['headerClear'], f'header overlaps headline at {w}x{h}')
    check(not errs, f'console errors: {errs[:3]}')
    print('width sweep done:', len(widths) * 2, 'viewports')

    # 2. Named sizes, screenshots, button inside the first screen
    named = [(280,653),(320,568),(360,640),(375,667),(390,844),(412,915),(430,932),(667,375),(844,390),(932,430),(600,960),(768,1024),(810,1080),(820,1180),(1024,1366),(1024,768),(1180,820),(1366,1024),(1280,720),(1366,768),(1440,900),(1536,864),(1920,1080),(2560,1440),(3440,1440),(3840,2160)]
    for w, h in named:
        pg.set_viewport_size({'width': w, 'height': h}); pg.wait_for_timeout(60)
        d = pg.evaluate(PROBE)
        check(d['btnInFold'], f'WhatsApp button below the first screen at {w}x{h}')
        pg.screenshot(path=f'{SHOTS}/home-{w}x{h}.png')
    ctx.close()

    # 2b. Header: navigation on the right (desktop), hamburger (phone), hero lines do not collide, images load
    ctx2 = b.new_context(viewport={'width': 1366, 'height': 768}); pg = ctx2.new_page(); pg.goto(URL + '/', wait_until='load'); pg.wait_for_timeout(400)
    g = pg.evaluate("""() => { const r = s => document.querySelector(s).getBoundingClientRect(); const c = r('.site-header .container');
      return { navRight: Math.round(c.right - r('.site-nav').right - (r('.site-header__logo').left - c.left)), navLeft: r('.site-nav').left > r('.site-header__logo').right, toggle: getComputedStyle(document.querySelector('.nav-toggle')).display,
      lh: parseFloat(getComputedStyle(document.querySelector('.hero__title')).lineHeight) / parseFloat(getComputedStyle(document.querySelector('.hero__title')).fontSize) }}""")
    check(g['navRight'] <= 2 and g['navLeft'], f'desktop nav not right aligned: {g}')
    check(g['toggle'] == 'none', 'hamburger visible on desktop')
    check(g['lh'] >= 1.0, f'hero line height {g["lh"]} would let descenders collide')
    pg.hover('.site-nav a[href="#gallery"]'); pg.wait_for_timeout(450)
    col = pg.evaluate("getComputedStyle(document.querySelector('.site-nav a[href=\"#gallery\"]')).color")
    check(col == 'rgb(238, 212, 7)', f'nav hover colour is {col}, expected the brand yellow')
    # every menu photograph loads
    y = 0
    H = pg.evaluate('document.documentElement.scrollHeight')
    while y < H:
        pg.evaluate(f'window.scrollTo(0,{y})'); pg.wait_for_timeout(60); y += 500
    pg.wait_for_timeout(800)
    broken = pg.evaluate("[...document.images].filter(i => i.currentSrc && i.loading !== 'lazy' ? !i.naturalWidth : (i.currentSrc && !i.naturalWidth)).map(i => i.currentSrc.slice(-40))")
    check(not broken, f'broken images: {broken}')
    cards = pg.evaluate("[...document.querySelectorAll('.menu-card__media img')].map(i => i.naturalWidth)")
    check(len(cards) == 8 and all(cards), f'menu photographs not all loaded: {cards}')
    # Ken Burns is clearly visible, the badge blinks green or red, the gallery moves photographs
    pg.evaluate('window.scrollTo(0,0)'); pg.wait_for_timeout(200)
    z = pg.evaluate("(() => { const m = new DOMMatrix(getComputedStyle(document.querySelector('.hero__slide.is-active img')).transform); return m.a })()")
    pg.wait_for_timeout(3500)
    z2 = pg.evaluate("(() => { const m = new DOMMatrix(getComputedStyle(document.querySelector('.hero__slide.is-active img')).transform); return m.a })()")
    check(z2 - z > 0.05 or z2 > 1.08, f'Ken Burns zoom too small or not running ({z} -> {z2})')
    live = pg.evaluate("(() => { const b = document.querySelector('.status-badge'); const s = getComputedStyle(b, '::before'); return [b.dataset.state, s.backgroundColor, s.animationName, getComputedStyle(b, '::after').animationName] })()")
    check(live[0] in ('open', 'closed') and live[1] in ('rgb(43, 214, 108)', 'rgb(255, 92, 92)') and live[2] == 'live-blink' and live[3] == 'live-ring', f'badge indicator wrong: {live}')
    check((live[0] == 'open') == (live[1] == 'rgb(43, 214, 108)'), 'badge colour does not match its state')
    pg.evaluate("document.querySelector('#gallery').scrollIntoView()"); pg.wait_for_timeout(500)
    before = pg.evaluate("[...document.querySelectorAll('.gallery__item .gallery__link img')].map(i => i.alt)")
    gbox = pg.locator('.gallery__grid').bounding_box(); pg.mouse.move(gbox['x'] + 60, gbox['y'] + 60); pg.wait_for_timeout(8200)
    after = pg.evaluate("[...document.querySelectorAll('.gallery__item .gallery__link img')].map(i => i.alt)")
    check(before != after and sorted(before) == sorted(after) and after[1:] == before[:-1], f'gallery did not rotate: {before} -> {after}')
    # open-now badge, order links, sticky category links, lightbox, hero dots
    pg.evaluate('window.scrollTo(0,0)'); pg.wait_for_timeout(300)
    check(pg.inner_text('.status-badge') in ('Open now. Closes at midnight.', 'Closed now. Opens at 6pm.'), f'badge text: {pg.inner_text(".status-badge")!r}')
    href = pg.get_attribute('.menu-card__order >> nth=0', 'href')
    check('wa.me/2348146051704' in href and 'Steak%20Suya' in href, f'order link: {href}')
    check(pg.get_attribute('.menu-card__order >> nth=0', 'aria-label') == 'Order Steak Suya on WhatsApp', 'order link accessible name')
    pg.evaluate("document.querySelector('#menu-grills').scrollIntoView()"); pg.wait_for_timeout(900)
    jt = pg.evaluate("(() => { const r = document.querySelector('.menu-jump').getBoundingClientRect(); return [Math.round(r.top), document.querySelector('.menu-jump [aria-current]') && document.querySelector('.menu-jump [aria-current]').textContent] })()")
    check(jt[0] <= 90 and jt[0] >= 60, f'category links are not sticky under the header: {jt}')
    check(jt[1] == 'Grills', f'current category link is {jt[1]!r}, expected Grills')
    pg.evaluate("document.querySelector('#gallery').scrollIntoView()"); pg.wait_for_timeout(900)
    pg.click('.gallery__link >> nth=1'); pg.wait_for_timeout(400)
    check(pg.evaluate("document.querySelector('dialog.lightbox').open"), 'lightbox did not open')
    check(pg.evaluate("document.querySelector('.lightbox__img').naturalWidth") > 400, 'lightbox image not loaded')
    pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(300)
    pg.screenshot(path=f'{SHOTS}/lightbox.png')
    pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
    check(not pg.evaluate("document.querySelector('dialog.lightbox').open"), 'Escape did not close the lightbox')
    ctx2.close()
    ctx2 = b.new_context(viewport={'width': 320, 'height': 640}, has_touch=True, is_mobile=True); pg = ctx2.new_page(); pg.goto(URL + '/', wait_until='load'); pg.wait_for_timeout(400)
    check(pg.is_visible('.nav-toggle') and not pg.is_visible('.site-nav a[href="#menu"]'), 'phone: hamburger shown and links hidden before opening')
    pg.tap('.nav-toggle'); pg.wait_for_timeout(450)
    check(pg.get_attribute('.nav-toggle', 'aria-expanded') == 'true' and pg.is_visible('.site-nav a[href="#visit"]'), 'phone: menu did not open')
    box = pg.evaluate("(() => { const r = document.querySelector('.site-nav').getBoundingClientRect(); return [r.bottom, innerHeight, document.documentElement.scrollWidth, innerWidth] })()")
    check(box[0] <= box[1] and box[2] <= box[3], f'phone: menu panel overflows the viewport {box}')
    pg.keyboard.press('Escape'); pg.wait_for_timeout(450)
    check(pg.get_attribute('.nav-toggle', 'aria-expanded') == 'false' and pg.evaluate("document.activeElement.className") == 'nav-toggle', 'phone: Escape should close the menu and return focus to the button')
    pg.tap('.nav-toggle'); pg.wait_for_timeout(450); pg.tap('.site-nav a[href="#visit"]'); pg.wait_for_timeout(1200)
    check(pg.get_attribute('.nav-toggle', 'aria-expanded') == 'false' and pg.evaluate('scrollY') > 1000, 'phone: choosing a link should close the menu and scroll')
    ctx2.close()

    # 3. Touch targets
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True, device_scale_factor=2); pg = ctx.new_page()
    pg.goto(URL + '/', wait_until='load')
    small = pg.evaluate("""() => [...document.querySelectorAll('a, button, input:not([type=hidden]), select, textarea')].filter(e => !e.closest('.trap, .skip') && !e.closest('p:not(.hero__support)'))
      .map(e => { const b = e.getBoundingClientRect(); return [e.tagName, (e.textContent || e.name || '').trim().slice(0, 30), Math.round(b.width), Math.round(b.height)]; })
      .filter(x => x[2] && (x[3] < 44 || x[2] < 44) && !(x[0] === 'A' && x[2] >= 44 && x[3] >= 44))""")
    for s in small:
        if s[3] < 44: check(False, f'touch target under 44 px high: {s}')
    ctx.close()

    # 4. Home page interactions with network stubbed
    ctx = b.new_context(viewport={'width': 1280, 'height': 800}); pg = ctx.new_page()
    posts = []
    def route(r):
        posts.append(r.request.post_data or '')
        mode = os.environ.get('FORM_MODE', 'ok')
        if mode == 'ok': r.fulfill(status=200, content_type='application/json', body='{"ok":true}')
        elif mode == '429': r.fulfill(status=429, content_type='application/json', body='{}')
        else: r.abort()
    pg.route('https://formspree.io/**', route)
    pg.goto(URL + '/', wait_until='load'); pg.wait_for_timeout(300)
    check(pg.evaluate("document.documentElement.classList.contains('js')"), 'js class missing')
    # hero advances (8 s hold) and later slides loaded
    pg.wait_for_timeout(9800)
    active = pg.evaluate("[...document.querySelectorAll('.hero__slide')].findIndex(s => s.classList.contains('is-active'))")
    check(active == 1, f'hero did not advance to slide 2 (active={active})')
    srcs = pg.evaluate("[...document.querySelectorAll('.hero__slide img')].map(i => !!i.currentSrc)")
    check(all(srcs), f'later hero slides not loaded: {srcs}')
    # pause
    pg.click('.hero__pause')
    check(pg.get_attribute('.hero__pause', 'aria-label') == 'Play motion' and pg.get_attribute('.hero__pause', 'data-state') == 'paused' and pg.get_attribute('.hero__pause', 'aria-pressed') is None, 'pause button state')
    check(pg.get_attribute('.hero', 'data-running') == 'false', 'hero still running after pause')
    zm = lambda: pg.evaluate("new DOMMatrix(getComputedStyle(document.querySelector('.hero__slide.is-active img')).transform).a")
    za = zm(); pg.wait_for_timeout(1200); zb = zm()
    check(abs(za - zb) < 0.0005, f'the zoom keeps moving while paused ({za} -> {zb})')
    pg.wait_for_timeout(9000)
    check(pg.evaluate("[...document.querySelectorAll('.hero__slide')].findIndex(s => s.classList.contains('is-active'))") == active, 'hero advanced while paused')
    # Play must bring the zoom and the slide timer back, even though the mouse click left focus on the button
    pg.click('.hero__pause'); pg.wait_for_timeout(300)
    check(pg.get_attribute('.hero', 'data-running') == 'true' and pg.get_attribute('.hero__pause', 'aria-label') == 'Pause motion' and pg.get_attribute('.hero__pause', 'data-state') == 'playing', 'Play did not resume the hero')
    zc = zm(); pg.wait_for_timeout(1200); zd = zm()
    check(abs(zd - zc) > 0.01, f'the zoom does not continue after Play ({zc} -> {zd})')
    pg.wait_for_timeout(8500)
    check(pg.evaluate("[...document.querySelectorAll('.hero__slide')].findIndex(s => s.classList.contains('is-active'))") != active, 'slides did not continue after Play')
    # form: empty submit
    pg.click('#enquiry button[type=submit]', timeout=5000)
    visible = pg.evaluate("[...document.querySelectorAll('.error')].filter(e => !e.hidden).length")
    check(visible == 4, f'expected 4 error messages, got {visible}')
    check(pg.evaluate("document.activeElement.name") == 'name', 'focus not on first invalid field')
    # fill and send
    pg.fill('#enq-name', 'Aisha Bello'); pg.fill('#enq-phone', '0803 123 4567'); pg.select_option('#enq-topic', 'packs'); pg.fill('#enq-message', 'Two big kilishi packs.')
    pg.click('#enquiry button[type=submit]'); pg.wait_for_timeout(500)
    check(len(posts) == 1 and 'kilishi' in posts[0] and 'Aisha' in posts[0], f'form post not sent correctly: {posts}')
    check('Thank you' in pg.inner_text('#enquiry'), 'success message missing')
    pg.screenshot(path=f'{SHOTS}/form-success.png')
    pg.wait_for_timeout(7600)
    check(pg.locator('#enquiry form').count() == 1 and pg.input_value('#enq-name') == '' and pg.input_value('#enq-message') == '', 'form did not come back empty after the success message')
    check(pg.is_enabled('#enquiry button[type=submit]') and pg.inner_text('#enquiry button[type=submit]') == 'Send enquiry', 'send button not restored')
    check(not errs[3:], 'console errors during interaction')
    ctx.close()

    # 5. Preferences and no JavaScript
    for name, kw in [('reduced-motion', {'reduced_motion': 'reduce'}), ('forced-colors', {'forced_colors': 'active'}), ('no-js', {'java_script_enabled': False})]:
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, **kw); pg = ctx.new_page()
        pg.goto(URL + '/', wait_until='load'); pg.wait_for_timeout(300)
        d = pg.evaluate(PROBE); check(d['over'] <= 0, f'overflow in {name}')
        vis = pg.evaluate("getComputedStyle(document.querySelector('.hero__slide')).opacity")
        check(vis == '1', f'{name}: slide 1 not visible (opacity {vis})')
        pausehidden = pg.evaluate("document.querySelector('.hero__pause').hidden")
        check(pausehidden == (name == 'no-js'), f'{name}: pause control visibility wrong (hidden={pausehidden})')
        n = pg.evaluate("document.querySelectorAll('.reveal').length")
        check((n == 0) == (name != 'forced-colors'), f'{name}: reveal classes wrong ({n})')
        if name == 'reduced-motion':
            an = pg.evaluate("getComputedStyle(document.querySelector('.hero__slide.is-active img')).animationName")
            check(an == 'kb-gentle', f'reduced motion should use the gentle zoom only (animation {an})')
        pg.screenshot(path=f'{SHOTS}/{name}.png', full_page=True)
        ctx.close()
    ctx = b.new_context(viewport={'width': 1000, 'height': 800}); pg = ctx.new_page(); pg.goto(URL + '/'); pg.emulate_media(media='print')
    check(pg.evaluate("getComputedStyle(document.querySelector('.site-header')).display") == 'none', 'print: header should be hidden')
    pg.pdf(path=f'{SHOTS}/print.pdf'); ctx.close()

    # 5b. Search and typing variants of the address land in the right place
    ctx = b.new_context(viewport={'width': 1280, 'height': 800}); pg = ctx.new_page()
    for path, frag in [('/Kilichi', '#menu-dried'), ('/contact-us', '#visit'), ('/prices', '#menu'), ('/faq', '#faq')]:
        pg.goto(URL + path, wait_until='load'); pg.wait_for_timeout(700)
        check(pg.url.endswith('/' + frag), f'{path} did not end at {frag} ({pg.url})')
        check(pg.evaluate("scrollY") > 300, f'{path} did not scroll to its section')
    ctx.close()

    # 6. Other pages
    ctx = b.new_context(viewport={'width': 390, 'height': 844}); pg = ctx.new_page()
    for path, status in [('/privacy/', 200), ('/thanks/', 200), ('/definitely-missing/', 404)]:
        r = pg.goto(URL + path); check(r.status == status, f'{path} status {r.status}')
        check(pg.evaluate("document.documentElement.scrollWidth <= document.documentElement.clientWidth"), f'{path} overflow')
        check(pg.locator('h1').count() == 1, f'{path} h1 count')
        pg.screenshot(path=f'{SHOTS}/page-{path.strip("/").replace("/", "-")}.png', full_page=True)
    ctx.close()

    # 7. Form failure paths (stubbed network)
    for mode, needle in [('429', 'Too many tries'), ('abort', 'did not send')]:
        os.environ['FORM_MODE'] = mode
        ctx = b.new_context(viewport={'width': 390, 'height': 844}); pg = ctx.new_page(); pg.route('https://formspree.io/**', route)
        pg.goto(URL + '/', wait_until='load')
        pg.fill('#enq-name', 'A'); pg.fill('#enq-phone', '08146051704'); pg.select_option('#enq-topic', 'other'); pg.fill('#enq-message', 'Hello')
        pg.click('#enquiry button[type=submit]'); pg.wait_for_timeout(600)
        check(needle in pg.inner_text('.status'), f'{mode}: status text wrong: {pg.inner_text(".status")!r}')
        check(pg.input_value('#enq-message') == 'Hello', f'{mode}: typed values lost')
        check(pg.is_enabled('#enquiry button[type=submit]'), f'{mode}: button stays disabled')
        if mode == 'abort': check(pg.locator('.status a').count() == 1, 'WhatsApp words are not a link')
        ctx.close()
    os.environ['FORM_MODE'] = 'ok'
    b.close()

print('\nRESULT:', 'all browser checks passed' if not fails else f'{len(fails)} failures')
sys.exit(1 if fails else 0)
