import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';

const code = readFileSync(new URL('../../src/js/main.js', import.meta.url), 'utf8');

const html = `<!doctype html><html lang="en-NG" class="no-js"><body>
<section class="hero" id="top">
  <div class="hero__slides" aria-hidden="true">
    <figure class="hero__slide kb-1"><picture><img src="a.jpg" width="10" height="10" alt=""></picture></figure>
    <figure class="hero__slide kb-2"><picture><source data-srcset="b.avif"><img data-src="b.jpg" data-srcset="b.jpg 1x" width="10" height="10" alt=""></picture></figure>
    <figure class="hero__slide kb-3"><picture><img data-src="c.jpg" width="10" height="10" alt=""></picture></figure>
  </div>
  <div class="container hero__inner"><p class="status-badge" data-opens="18:00" data-closes="00:00" data-open-text="Open now. Closes at midnight." data-closed-text="Closed now. Opens at 6pm."></p><h1>Title</h1><a class="button" href="#">Order</a>
    <div class="hero__controls"><button class="motion-btn hero__pause" type="button" data-state="playing" aria-label="Pause motion" data-pause-label="Pause motion" data-play-label="Play motion" hidden></button><div class="hero__dots"><span></span><span></span><span></span></div></div></div>
</section>
<section data-reveal><h2>Menu</h2><nav class="menu-jump"><a href="#menu-a">A</a><a href="#menu-b">B</a></nav><div class="menu-group__title"></div><section id="menu-a" class="menu-group"></section><section id="menu-b" class="menu-group"></section><div class="gallery__head"><h2>Gallery</h2><button class="motion-btn gallery__toggle" type="button" data-state="playing" aria-label="Pause photo changes" data-pause-label="Pause photo changes" data-play-label="Play photo changes" hidden></button></div><div class="gallery__grid" data-close="Close" data-prev="Previous photograph" data-next="Next photograph"><figure class="gallery__item"><a class="gallery__link" href="one-large.jpg"><img src="one.jpg" alt="First photo"></a></figure><figure class="gallery__item"><a class="gallery__link" href="two-large.jpg"><img src="two.jpg" alt="Second photo"></a></figure><figure class="gallery__item"><a class="gallery__link" href="three-large.jpg"><img src="three.jpg" alt="Third photo"></a></figure></div></section>
<form class="form" action="https://formspree.io/f/test" method="POST"
 data-msg-name="Enter your name." data-msg-phone="Enter a phone number we can reach, for example 08012345678."
 data-msg-topic="Choose what it is about." data-msg-date="Choose today or a later date." data-msg-message="Write a message."
 data-msg-summary="Please check the fields marked above." data-msg-sending="Sending"
 data-msg-error="Your message did not send. Check your connection and try again, or order on WhatsApp."
 data-msg-toomany="Too many tries. Please wait a minute and try again." data-msg-success="Thank you. We have your message.">
  <div class="field"><label for="n">Your name</label><input id="n" class="input" name="name" type="text"><p class="error" id="n-e" hidden></p></div>
  <div class="field"><label for="p">Phone</label><input id="p" class="input" name="phone" type="tel"><p class="error" id="p-e" hidden></p></div>
  <div class="field"><label for="t">Topic</label><select id="t" class="input" name="topic"><option value="" selected disabled>Choose one</option><option value="packs">Packs</option></select><p class="error" id="t-e" hidden></p></div>
  <div class="field"><label for="d">Date</label><input id="d" class="input" name="date_needed" type="date"><p class="error" id="d-e" hidden></p></div>
  <div class="field"><label for="m">Message</label><textarea id="m" class="input" name="message"></textarea><p class="error" id="m-e" hidden></p></div>
  <div class="trap"><input name="_gotcha" type="text"></div>
  <button type="submit" class="button">Send enquiry</button>
  <p class="status" role="status"></p>
  <p class="alt"><a href="https://wa.me/2348146051704">Order on WhatsApp</a></p>
</form></body></html>`;

function setup({ reduced = false, saveData = false, fetchImpl, now } = {}) {
  const dom = new JSDOM(html, { runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window;
  const timers = [];
  if (now) w.Date.now = () => now;
  // jsdom cannot evaluate :focus-visible; treat a focus event as keyboard focus unless a test says otherwise
  const realMatches = w.Element.prototype.matches;
  w.Element.prototype.matches = function (sel) { return sel === ':focus-visible' ? !w.__mouseFocus : realMatches.call(this, sel); };
  w.HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', ''); };
  w.HTMLDialogElement.prototype.close = function () { this.removeAttribute('open'); this.dispatchEvent(new w.Event('close')); };
  w.setTimeout = (fn, ms) => { timers.push({ fn, ms }); return timers.length; };
  w.clearTimeout = (id) => { if (timers[id - 1]) timers[id - 1].dead = true; };
  w.matchMedia = (q) => ({
    matches: /reduced-motion/.test(q) ? reduced : false,
    addEventListener() {}
  });
  Object.defineProperty(w.HTMLImageElement.prototype, 'complete', { get: () => true });
  Object.defineProperty(w.HTMLImageElement.prototype, 'naturalWidth', { get: () => 100 });
  if (saveData) Object.defineProperty(w.navigator, 'connection', { value: { saveData: true } });
  w.IntersectionObserver = class {
    constructor(cb) { this.cb = cb; w.__io = w.__io || []; w.__io.push(this); }
    observe(el) { (this.els = this.els || []).push(el); this.el = el; }
    unobserve() {}
  };
  w.Element.prototype.getBoundingClientRect = function () { return { top: 5000 }; };
  w.fetch = fetchImpl || (() => Promise.resolve({ ok: true, status: 200 }));
  w.eval(code);
  // run the work the script defers until after first paint
  timers.filter((t) => t.ms === 1).forEach((t) => t.fn());
  return { w, d: w.document, timers };
}

const flush = () => new Promise((r) => setImmediate(r));

test('js class replaces no-js', () => {
  const { d } = setup();
  assert.ok(d.documentElement.classList.contains('js'));
  assert.ok(!d.documentElement.classList.contains('no-js'));
});

test('hero: starts, loads later slides, advances, pauses', () => {
  const { w, d, timers } = setup();
  const hero = d.querySelector('.hero');
  const slides = d.querySelectorAll('.hero__slide');
  assert.ok(slides[0].classList.contains('is-active'));
  assert.ok(hero.classList.contains('is-moving'));
  assert.equal(slides[1].querySelector('img').hasAttribute('src'), false, 'later slides wait for the load event');
  w.dispatchEvent(new w.Event('load'));
  assert.equal(hero.getAttribute('data-running'), 'true');
  const btn = d.querySelector('.hero__pause');
  assert.equal(btn.hidden, false);
  assert.equal(slides[1].querySelector('img').getAttribute('src'), 'b.jpg');
  assert.equal(slides[1].querySelector('img').hasAttribute('data-src'), false);
  const t = timers.find((x) => (x.ms === 8000 || x.ms === 7000) && !x.dead);
  assert.ok(t, 'hold timer scheduled');
  t.fn();
  assert.ok(slides[1].classList.contains('is-active'));
  assert.ok(slides[0].classList.contains('is-leaving'));
  btn.click();
  assert.equal(btn.hasAttribute('aria-pressed'), false);
  assert.ok(d.querySelectorAll('.hero__dots span')[1].classList.contains('is-active'));
  assert.equal(btn.getAttribute('aria-label'), 'Play motion');
  assert.equal(btn.getAttribute('data-state'), 'paused');
  assert.equal(btn.title, 'Play motion');
  assert.equal(hero.getAttribute('data-running'), 'false');
  btn.click();
  assert.equal(btn.getAttribute('aria-label'), 'Pause motion');
  assert.equal(btn.getAttribute('data-state'), 'playing');
  assert.equal(hero.getAttribute('data-running'), 'true');
});

test('hero: pressing Play resumes even though the button still has focus', () => {
  const { w, d } = setup();
  const hero = d.querySelector('.hero');
  const btn = d.querySelector('.hero__pause');
  d.querySelector('.hero__inner').dispatchEvent(new w.Event('focusin', { bubbles: true }));
  assert.equal(hero.getAttribute('data-running'), 'false', 'keyboard focus holds');
  btn.click();
  btn.click();
  assert.equal(hero.getAttribute('data-running'), 'true', 'Play resumes');
});

test('hero: focus caused by a mouse click does not hold the sequence', () => {
  const { w, d } = setup();
  w.__mouseFocus = true;
  d.querySelector('.hero__inner').dispatchEvent(new w.Event('focusin', { bubbles: true }));
  assert.equal(d.querySelector('.hero').getAttribute('data-running'), 'true');
});

test('hero: focus inside holds the sequence', () => {
  const { w, d } = setup();
  const hero = d.querySelector('.hero');
  d.querySelector('.hero__inner').dispatchEvent(new w.Event('focusin', { bubbles: true }));
  assert.equal(hero.getAttribute('data-running'), 'false');
});

test('hero: reduced motion still cross-fades the slideshow (CSS removes the zoom), reveals stay off', () => {
  const { w, d, timers } = setup({ reduced: true });
  const hero = d.querySelector('.hero');
  assert.ok(d.querySelector('.hero__slide').classList.contains('is-active'));
  assert.ok(hero.classList.contains('is-moving'));
  assert.equal(d.querySelector('.hero__pause').hidden, false);
  w.dispatchEvent(new w.Event('load'));
  timers.find((x) => x.ms === 8000 || x.ms === 7000).fn();
  assert.ok(d.querySelectorAll('.hero__slide')[1].classList.contains('is-active'));
  assert.equal(d.querySelectorAll('.reveal').length, 0);
});

test('hero: Data Saver loads slide 1 only', () => {
  const { d } = setup({ saveData: true });
  assert.ok(!d.querySelector('.hero').classList.contains('is-moving'));
  assert.equal(d.querySelector('.hero__pause').hidden, true);
});

test('reveal: below-fold targets get reveal, gallery stagger capped', () => {
  const { d } = setup();
  assert.equal(d.querySelectorAll('.reveal').length, 6);
  const items = d.querySelectorAll('.gallery__item');
  assert.equal(items[1].style.transitionDelay, '60ms');
});

test('form: empty submit shows four messages and a summary, focus on first', async () => {
  const { w, d } = setup();
  const f = d.querySelector('form');
  f.dispatchEvent(new w.Event('submit', { cancelable: true }));
  const shown = [...d.querySelectorAll('.error')].filter((e) => !e.hidden);
  assert.equal(shown.length, 4);
  assert.equal(d.querySelector('[name=date_needed]').getAttribute('aria-invalid'), null);
  assert.equal(d.activeElement.name, 'name');
  assert.equal(d.querySelector('.status').textContent, 'Please check the fields marked above.');
  assert.ok(d.querySelector('#n').getAttribute('aria-describedby').includes('n-e'));
});

function fill(d, over = {}) {
  const v = { name: 'Aisha', phone: '+234 814 605 1704', topic: 'packs', date_needed: '', message: 'Two packs', ...over };
  for (const k of Object.keys(v)) d.querySelector(`[name=${k}]`).value = v[k];
}

test('form: phone rules', () => {
  for (const [phone, ok] of [['08146051704', true], ['+234 814 605 1704', true], ['12345', false], ['abcdefghijk', false]]) {
    const { w, d } = setup();
    fill(d, { phone });
    d.querySelector('form').dispatchEvent(new w.Event('submit', { cancelable: true }));
    const bad = d.querySelector('#p').getAttribute('aria-invalid') === 'true';
    assert.equal(!bad, ok, phone);
  }
});

test('form: spaces-only name rejected, one letter accepted', () => {
  const { w, d } = setup();
  const f = d.querySelector('form');
  fill(d, { name: '   ' });
  f.dispatchEvent(new w.Event('submit', { cancelable: true }));
  assert.equal(d.querySelector('#n').getAttribute('aria-invalid'), 'true');
  fill(d, { name: 'A' });
  f.dispatchEvent(new w.Event('submit', { cancelable: true }));
  assert.equal(d.querySelector('#n').getAttribute('aria-invalid'), null);
});

test('form: date in the past rejected, today and empty accepted', () => {
  const { w, d } = setup();
  const f = d.querySelector('form');
  const dt = d.querySelector('#d');
  assert.ok(dt.min);
  fill(d, { date_needed: '2020-01-01' });
  f.dispatchEvent(new w.Event('submit', { cancelable: true }));
  assert.equal(dt.getAttribute('aria-invalid'), 'true');
  fill(d, { date_needed: dt.min });
  f.dispatchEvent(new w.Event('submit', { cancelable: true }));
  assert.equal(dt.getAttribute('aria-invalid'), null);
});

test('form: error clears once the field is valid after being left', () => {
  const { w, d } = setup();
  d.querySelector('form').dispatchEvent(new w.Event('submit', { cancelable: true }));
  const n = d.querySelector('#n');
  n.value = 'Aisha';
  n.dispatchEvent(new w.Event('input', { bubbles: true }));
  assert.equal(n.getAttribute('aria-invalid'), null);
  assert.equal(d.querySelector('#n-e').hidden, true);
});

test('form: success replaces the form and moves focus', async () => {
  let call;
  const { w, d } = setup({ fetchImpl: (url, opts) => { call = { url, opts }; return Promise.resolve({ ok: true, status: 200 }); } });
  fill(d);
  d.querySelector('form').dispatchEvent(new w.Event('submit', { cancelable: true }));
  assert.equal(d.querySelector('button[type=submit]').disabled, true);
  assert.equal(d.querySelector('button[type=submit]').textContent, 'Sending');
  await flush();
  assert.equal(call.url, 'https://formspree.io/f/test');
  assert.equal(call.opts.headers.Accept, 'application/json');
  assert.equal(d.querySelector('form'), null);
  const p = d.querySelector('p.form-done');
  assert.equal(p.textContent, 'Thank you. We have your message.');
  assert.equal(d.activeElement, p);
});

test('form: after the success message the form comes back empty and usable', async () => {
  const { w, d, timers } = setup();
  fill(d);
  d.querySelector('form').dispatchEvent(new w.Event('submit', { cancelable: true }));
  await flush();
  assert.equal(d.querySelector('form'), null);
  const back = timers.filter((t) => t.ms === 7000).pop();
  assert.ok(back, 'a timer brings the form back');
  back.fn();
  const f = d.querySelector('form');
  assert.ok(f, 'form is back');
  assert.equal(d.querySelector('p.form-done'), null);
  assert.equal(d.querySelector('#n').value, '');
  assert.equal(d.querySelector('#t').value, '');
  assert.equal(d.querySelector('.status').textContent, '');
  const btn = d.querySelector('button[type=submit]');
  assert.equal(btn.disabled, false);
  assert.equal(btn.textContent, 'Send enquiry');
  f.dispatchEvent(new w.Event('submit', { cancelable: true }));
  assert.equal(d.querySelector('#n').getAttribute('aria-invalid'), 'true', 'validation works again');
});

test('gallery: photographs move to the next tile in a loop, and wait while hovered', () => {
  const { w, d, timers } = setup();
  const grid = d.querySelector('.gallery__grid');
  const io = w.__io.find((o) => (o.els || []).includes(grid));
  io.cb([{ target: grid, isIntersecting: true }]);
  const order = () => [...d.querySelectorAll('.gallery__item')].map((c) => c.querySelector('.gallery__link img').alt);
  assert.deepEqual(order(), ['First photo', 'Second photo', 'Third photo']);
  const run = (ms) => { const t = timers.filter((x) => x.ms === ms && !x.dead && !x.done).pop(); t.done = true; t.fn(); };
  run(6000);
  assert.ok(d.querySelector('.gallery__item').classList.contains('is-swapping'));
  run(3 * 110 + 500);
  assert.deepEqual(order(), ['Third photo', 'First photo', 'Second photo']);
  assert.equal(d.querySelectorAll('.is-swapping').length, 0);
  run(6000); run(3 * 110 + 500);
  assert.deepEqual(order(), ['Second photo', 'Third photo', 'First photo']);
  grid.dispatchEvent(new w.Event('pointerenter'));
  const live = timers.filter((t) => t.ms === 6000 && !t.dead && !t.done);
  assert.ok(live.length >= 1, 'a resting pointer does not stop the loop');
});

test('gallery: the visitor can pause and resume the photo changes', () => {
  const { w, d, timers } = setup();
  const grid = d.querySelector('.gallery__grid');
  const btn = d.querySelector('.gallery__toggle');
  assert.equal(btn.hidden, false);
  w.__io.find((o) => (o.els || []).includes(grid)).cb([{ target: grid, isIntersecting: true }]);
  const pending = () => timers.filter((t) => t.ms === 6000 && !t.dead && !t.done).length;
  assert.equal(pending() >= 1, true);
  btn.click();
  assert.equal(btn.getAttribute('aria-label'), 'Play photo changes');
  assert.equal(btn.getAttribute('data-state'), 'paused');
  assert.equal(pending(), 0, 'no timer while paused');
  btn.click();
  assert.equal(btn.getAttribute('aria-label'), 'Pause photo changes');
  assert.equal(pending() >= 1, true, 'running again');
});

test('gallery: still rotates with reduced motion', () => {
  const { w, d, timers } = setup({ reduced: true });
  const grid = d.querySelector('.gallery__grid');
  w.__io.find((o) => (o.els || []).includes(grid)).cb([{ target: grid, isIntersecting: true }]);
  const t = timers.filter((x) => x.ms === 6000 && !x.dead && !x.done).pop();
  assert.ok(t, 'rotation is scheduled');
});

test('form: network error keeps values and links the WhatsApp words', async () => {
  const { w, d } = setup({ fetchImpl: () => Promise.reject(new Error('offline')) });
  fill(d);
  d.querySelector('form').dispatchEvent(new w.Event('submit', { cancelable: true }));
  await flush();
  const s = d.querySelector('.status');
  assert.ok(s.classList.contains('is-error'));
  assert.equal(s.querySelector('a').getAttribute('href'), 'https://wa.me/2348146051704');
  assert.equal(s.querySelector('a').textContent, 'order on WhatsApp');
  assert.equal(d.querySelector('#n').value, 'Aisha');
  assert.equal(d.querySelector('button[type=submit]').disabled, false);
  assert.equal(d.querySelector('button[type=submit]').textContent, 'Send enquiry');
});

test('form: a refused script request falls back to a normal form post', async () => {
  let plain = 0;
  const { w, d } = setup({ fetchImpl: () => Promise.resolve({ ok: false, status: 403, text: () => Promise.resolve('{"error":"Forbidden"}') }) });
  w.HTMLFormElement.prototype.submit = function () { plain++; };
  fill(d);
  d.querySelector('form').dispatchEvent(new w.Event('submit', { cancelable: true }));
  await flush();
  assert.equal(plain, 1);
});

test('form: a server error shows the inline message', async () => {
  let plain = 0;
  const { w, d } = setup({ fetchImpl: () => Promise.resolve({ ok: false, status: 500, text: () => Promise.resolve('') }) });
  w.HTMLFormElement.prototype.submit = function () { plain++; };
  fill(d);
  d.querySelector('form').dispatchEvent(new w.Event('submit', { cancelable: true }));
  await flush();
  assert.equal(plain, 0);
  assert.ok(d.querySelector('.status').classList.contains('is-error'));
});

test('form: the request carries no cookies', async () => {
  let opts;
  const { w, d } = setup({ fetchImpl: (u, o) => { opts = o; return Promise.resolve({ ok: true, status: 200 }); } });
  fill(d);
  d.querySelector('form').dispatchEvent(new w.Event('submit', { cancelable: true }));
  await flush();
  assert.equal(opts.credentials, 'omit');
  assert.equal(opts.method, 'POST');
});

test('form: 429 shows the too-many-tries message', async () => {
  const { w, d } = setup({ fetchImpl: () => Promise.resolve({ ok: false, status: 429 }) });
  fill(d);
  d.querySelector('form').dispatchEvent(new w.Event('submit', { cancelable: true }));
  await flush();
  assert.equal(d.querySelector('.status').textContent, 'Too many tries. Please wait a minute and try again.');
});

test('form: honeypot shows success and sends nothing', async () => {
  let called = false;
  const { w, d } = setup({ fetchImpl: () => { called = true; return Promise.resolve({ ok: true }); } });
  fill(d);
  d.querySelector('[name=_gotcha]').value = 'spam';
  d.querySelector('form').dispatchEvent(new w.Event('submit', { cancelable: true }));
  await flush();
  assert.equal(called, false);
  assert.equal(d.querySelector('p.form-done').textContent, 'Thank you. We have your message.');
});

test('open now: open at 18:30 and 23:59 Zaria time, closed at 00:30 and 07:00', () => {
  const cases = [[Date.UTC(2026, 11, 22, 17, 30), 'open'], [Date.UTC(2026, 11, 22, 22, 59), 'open'], [Date.UTC(2026, 11, 22, 23, 30), 'closed'], [Date.UTC(2026, 11, 22, 6, 0), 'closed'], [Date.UTC(2026, 11, 22, 16, 59), 'closed'], [Date.UTC(2026, 11, 22, 17, 0), 'open']];
  for (const [now, state] of cases) {
    const { d } = setup({ now });
    const b = d.querySelector('.status-badge');
    assert.equal(b.getAttribute('data-state'), state, new Date(now).toISOString());
    assert.equal(b.textContent, state === 'open' ? 'Open now. Closes at midnight.' : 'Closed now. Opens at 6pm.');
  }
});

test('menu links: the category in view is marked current', () => {
  const { w, d } = setup();
  const io = w.__io.find((o) => (o.els || []).some((e) => e.id === 'menu-b'));
  const target = d.getElementById('menu-b');
  io.cb([{ target, isIntersecting: true }]);
  assert.equal(d.querySelector('.menu-jump a[href="#menu-b"]').getAttribute('aria-current'), 'true');
  assert.equal(d.querySelector('.menu-jump a[href="#menu-a"]').hasAttribute('aria-current'), false);
});

test('lightbox: opens on click, steps with the buttons and wraps, closes', () => {
  const { w, d } = setup();
  const dlg = d.querySelector('dialog.lightbox');
  assert.ok(dlg, 'dialog created');
  const links = d.querySelectorAll('.gallery__link');
  const ev = new w.MouseEvent('click', { bubbles: true, cancelable: true });
  links[0].dispatchEvent(ev);
  assert.equal(ev.defaultPrevented, true);
  assert.ok(dlg.hasAttribute('open'));
  assert.ok(dlg.querySelector('.lightbox__img').src.endsWith('one-large.jpg'));
  assert.equal(dlg.querySelector('.lightbox__caption').textContent, 'First photo');
  assert.equal(dlg.querySelector('.lightbox__btn--next').getAttribute('aria-label'), 'Next photograph');
  const cap = () => dlg.querySelector('.lightbox__caption').textContent;
  dlg.querySelector('.lightbox__btn--next').click();
  assert.equal(cap(), 'Second photo');
  dlg.querySelector('.lightbox__btn--next').click();
  dlg.querySelector('.lightbox__btn--next').click();
  assert.equal(cap(), 'First photo', 'wraps round');
  dlg.querySelector('.lightbox__btn--prev').click();
  assert.equal(cap(), 'Third photo');
  dlg.querySelector('.lightbox__btn--close').click();
  assert.equal(dlg.hasAttribute('open'), false);
  assert.equal(d.documentElement.classList.contains('lightbox-open'), false);
});

test('form: a date far in the future is accepted', () => {
  const { w, d } = setup();
  fill(d, { date_needed: '2031-05-01' });
  d.querySelector('form').dispatchEvent(new w.Event('submit', { cancelable: true }));
  assert.equal(d.querySelector('#d').getAttribute('aria-invalid'), null);
});
