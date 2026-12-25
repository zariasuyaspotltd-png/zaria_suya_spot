/* Zaria Suya Spot Ltd: hero sequence, entrance reveals and enquiry form.
   Vanilla JavaScript, no dependencies. The site works without this file.
   Hooks: docs/10 (hero, reveals), docs/11 (form), docs/13 (pause control). */
(function () {
  'use strict';

  var doc = document;
  var win = window;
  var root = doc.documentElement;

  root.classList.remove('no-js');
  root.classList.add('js');

  function mq(q) {
    return win.matchMedia ? win.matchMedia(q) : { matches: false };
  }

  function listen(m, fn) {
    if (m.addEventListener) m.addEventListener('change', fn);
    else if (m.addListener) m.addListener(fn);
  }

  function each(list, fn) {
    Array.prototype.forEach.call(list, fn);
  }

  function seconds(value, fallback) {
    var n = parseFloat(value);
    if (isNaN(n)) return fallback;
    return /ms\s*$/.test(value) ? n / 1000 : n;
  }

  var reduced = mq('(prefers-reduced-motion: reduce)');

  /* Icon-only pause/play button: its accessible name always says what pressing it does next. */
  function setMotionButton(btn, paused) {
    var label = btn.getAttribute(paused ? 'data-play-label' : 'data-pause-label') || '';
    btn.setAttribute('data-state', paused ? 'paused' : 'playing');
    btn.setAttribute('aria-label', label);
    btn.title = label;
  }

  /* Only keyboard focus (not a mouse click) should hold a slideshow still. */
  function keyboardFocus(el) {
    try {
      return el.matches(':focus-visible');
    } catch (e) {
      return true;
    }
  }

  /* Run non-critical work after the first paint so it never blocks rendering */
  function later(fn) {
    if (win.requestIdleCallback) win.requestIdleCallback(fn, { timeout: 300 });
    else setTimeout(fn, 1);
  }

  function saveData() {
    var c = navigator.connection;
    return !!(c && c.saveData) || mq('(prefers-reduced-data: reduce)').matches;
  }

  /* The slideshow runs unless Data Saver is on. With reduced motion it only cross-fades: CSS switches the zoom off. */
  function motionOk() {
    return !saveData();
  }

  /* Header: solid once scrolled, phone menu, current section */
  function header() {
    var el = doc.querySelector('.site-header');
    if (!el) return;
    var btn = el.querySelector('.nav-toggle');
    var panel = el.querySelector('.site-nav');
    var desktop = mq('(min-width: 48em)');
    var ticking = false;

    function scrolled() {
      ticking = false;
      el.classList.toggle('is-scrolled', (win.pageYOffset || root.scrollTop) > 24);
    }
    if (el.classList.contains('site-header--solid')) return;
    later(scrolled);
    win.addEventListener('scroll', function () {
      if (!ticking) {
        ticking = true;
        win.requestAnimationFrame(scrolled);
      }
    }, { passive: true });

    if (btn && panel) {
      var setOpen = function (open) {
        el.classList.toggle('is-nav-open', open);
        root.classList.toggle('nav-open', open);
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        btn.setAttribute('aria-label', btn.getAttribute(open ? 'data-close' : 'data-open') || '');
      };
      btn.addEventListener('click', function () {
        setOpen(btn.getAttribute('aria-expanded') !== 'true');
      });
      panel.addEventListener('click', function (e) {
        if (e.target.closest && e.target.closest('a')) setOpen(false);
      });
      doc.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') {
          setOpen(false);
          btn.focus();
        }
      });
      doc.addEventListener('click', function (e) {
        if (btn.getAttribute('aria-expanded') === 'true' && !el.contains(e.target)) setOpen(false);
      });
      listen(desktop, function () {
        if (desktop.matches) setOpen(false);
      });
    }

    /* Mark the link of the section in view (aria-current) */
    if ('IntersectionObserver' in win) {
      var links = {};
      each(el.querySelectorAll('.site-nav a[href^="#"]'), function (a) {
        links[a.getAttribute('href').slice(1)] = a;
      });
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          var a = links[e.target.id];
          if (!a) return;
          if (e.isIntersecting) {
            each(el.querySelectorAll('[aria-current]'), function (x) { x.removeAttribute('aria-current'); });
            a.setAttribute('aria-current', 'true');
          } else if (a.getAttribute('aria-current')) {
            a.removeAttribute('aria-current');
          }
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      Object.keys(links).forEach(function (id) {
        var t = doc.getElementById(id);
        if (t) io.observe(t);
      });
    }
  }

  /* Hero: Ken Burns image sequence */
  function hero() {
    var el = doc.querySelector('.hero');
    if (!el) return;
    var slides = [].slice.call(el.querySelectorAll('.hero__slide'));
    if (!slides.length) return;

    slides[0].classList.add('is-active');
    if (!motionOk()) return;

    var many = slides.length > 1;
    var hold = 8000;
    var fade = 1200;
    var inner = el.querySelector('.hero__inner');
    var btn = el.querySelector('.hero__pause');
    var dots = el.querySelectorAll('.hero__dots span');
    if (dots[0]) dots[0].classList.add('is-active');

    var cur = 0;
    var timer = 0;
    var stamp = 0;
    var left = 8000;
    var userPaused = false;
    var tabHidden = doc.hidden;
    var inView = true;
    var focusIn = false;
    var wasOn = false;

    function running() {
      return motionOk() && !userPaused && !tabHidden && inView && !focusIn;
    }

    function hint() {
      slides[cur].style.willChange = 'transform, opacity';
      if (many) slides[(cur + 1) % slides.length].style.willChange = 'transform, opacity';
    }

    function wait(ms) {
      left = ms;
      stamp = Date.now();
      timer = setTimeout(next, ms);
    }

    function next() {
      var n = (cur + 1) % slides.length;
      var s = slides[n];
      var img = s.querySelector('img');
      if (!(img && img.complete && img.naturalWidth > 1)) {
        wait(500);
        return;
      }
      var prev = slides[cur];
      prev.classList.remove('is-active');
      prev.classList.add('is-leaving');
      s.classList.add('is-active');
      if (dots[cur]) dots[cur].classList.remove('is-active');
      cur = n;
      if (dots[cur]) dots[cur].classList.add('is-active');
      hint();
      wait(hold);
      setTimeout(function () {
        prev.classList.remove('is-leaving');
        prev.style.willChange = '';
      }, fade + 100);
    }

    function update() {
      var on = running();
      if (on === wasOn) return;
      wasOn = on;
      el.setAttribute('data-running', on ? 'true' : 'false');
      if (!many) return;
      if (on) {
        wait(left);
      } else {
        clearTimeout(timer);
        left = Math.max(500, left - (Date.now() - stamp));
      }
    }

    function loadRest() {
      slides.slice(1).forEach(function (s) {
        each(s.querySelectorAll('[data-srcset]'), function (n) {
          n.srcset = n.getAttribute('data-srcset');
          n.removeAttribute('data-srcset');
        });
        var img = s.querySelector('img[data-src]');
        if (img) {
          if (img.getAttribute('data-srcset')) img.srcset = img.getAttribute('data-srcset');
          img.src = img.getAttribute('data-src');
          img.removeAttribute('data-src');
        }
      });
    }

    el.classList.add(many ? 'is-moving' : 'is-single');

    if (btn) {
      btn.hidden = false;
      btn.addEventListener('click', function () {
        userPaused = !userPaused;
        if (!userPaused) focusIn = false;   // pressing Play always resumes, even though the button still has focus
        setMotionButton(btn, userPaused);
        update();
      });
    }

    later(function () {
      var cs = win.getComputedStyle(el);
      hold = seconds(cs.getPropertyValue('--hero-hold'), 8) * 1000;
      fade = seconds(cs.getPropertyValue('--hero-fade'), 1.2) * 1000;
      left = hold;
      hint();

      if (many) {
        if (doc.readyState === 'complete') loadRest();
        else win.addEventListener('load', loadRest);
      }

      doc.addEventListener('visibilitychange', function () {
        tabHidden = doc.hidden;
        update();
      });

      if ('IntersectionObserver' in win) {
        new IntersectionObserver(function (entries) {
          inView = entries[entries.length - 1].isIntersecting;
          update();
        }).observe(el);
      }

      if (inner) {
        inner.addEventListener('focusin', function (e) {
          if (!keyboardFocus(e.target)) return;
          focusIn = true;
          update();
        });
        inner.addEventListener('focusout', function (e) {
          if (e.relatedTarget && inner.contains(e.relatedTarget)) return;
          focusIn = false;
          update();
        });
      }

      update();
    });
  }

  /* Open-now badge. Nigeria is UTC+1 all year, so Zaria time is the UTC clock plus one hour. */
  function openStatus() {
    var el = doc.querySelector('.status-badge');
    if (!el) return;
    function minutes(t) {
      var p = t.split(':');
      return Number(p[0]) * 60 + Number(p[1]);
    }
    var opens = minutes(el.getAttribute('data-opens'));
    var closes = minutes(el.getAttribute('data-closes'));
    var timer = 0;
    function tick() {
      clearTimeout(timer);
      var now = new Date(Date.now() + 3600000);
      var m = now.getUTCHours() * 60 + now.getUTCMinutes();
      var open = opens < closes ? m >= opens && m < closes : m >= opens || m < closes;
      el.textContent = el.getAttribute(open ? 'data-open-text' : 'data-closed-text') || '';
      el.setAttribute('data-state', open ? 'open' : 'closed');
      timer = setTimeout(tick, 60020 - (Date.now() % 60000));
    }
    tick();
    doc.addEventListener('visibilitychange', function () {
      if (!doc.hidden) tick();
    });
  }

  /* Menu category links: mark the category in view */
  function menuNav() {
    var nav = doc.querySelector('.menu-jump');
    if (!nav || !('IntersectionObserver' in win)) return;
    var links = {};
    each(nav.querySelectorAll('a[href^="#"]'), function (a) {
      links[a.getAttribute('href').slice(1)] = a;
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var a = links[e.target.id];
        if (!a || !e.isIntersecting) return;
        each(nav.querySelectorAll('[aria-current]'), function (x) { x.removeAttribute('aria-current'); });
        a.setAttribute('aria-current', 'true');
        if (nav.scrollWidth > nav.clientWidth) nav.scrollLeft = a.offsetLeft - (nav.clientWidth - a.offsetWidth) / 2;
      });
    }, { rootMargin: '-35% 0px -55% 0px' });
    Object.keys(links).forEach(function (id) {
      var t = doc.getElementById(id);
      if (t) io.observe(t);
    });
  }

  /* Gallery lightbox. Without JavaScript each photograph is a plain link to the larger file. */
  function lightbox() {
    var grid = doc.querySelector('.gallery__grid');
    if (!grid || typeof doc.createElement('dialog').showModal !== 'function') return;
    var links = [].slice.call(grid.querySelectorAll('.gallery__link'));
    if (!links.length) return;
    var d = doc.createElement('dialog');
    d.className = 'lightbox';
    var stage = doc.createElement('div');
    stage.className = 'lightbox__stage';
    var img = doc.createElement('img');
    img.className = 'lightbox__img';
    var cap = doc.createElement('p');
    cap.className = 'lightbox__caption';
    function button(kind, label, glyph) {
      var b = doc.createElement('button');
      b.type = 'button';
      b.className = 'lightbox__btn lightbox__btn--' + kind;
      b.setAttribute('aria-label', label || kind);
      b.textContent = glyph;
      return b;
    }
    var close = button('close', grid.getAttribute('data-close'), '\u00D7');
    var prev = button('prev', grid.getAttribute('data-prev'), '\u2039');
    var next = button('next', grid.getAttribute('data-next'), '\u203A');
    stage.appendChild(img);
    stage.appendChild(prev);
    stage.appendChild(next);
    stage.appendChild(close);
    d.appendChild(stage);
    d.appendChild(cap);
    doc.body.appendChild(d);
    var at = 0;
    function show(i) {
      at = (i + links.length) % links.length;
      var thumb = links[at].querySelector('img');
      img.src = links[at].href;
      img.alt = thumb ? thumb.alt : '';
      cap.textContent = img.alt;
      d.setAttribute('aria-label', img.alt);
      new Image().src = links[(at + 1) % links.length].href;
    }
    links.forEach(function (a, i) {
      a.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
        e.preventDefault();
        show(i);
        root.classList.add('lightbox-open');
        d.showModal();
      });
    });
    d.addEventListener('close', function () { root.classList.remove('lightbox-open'); });
    d.addEventListener('click', function (e) {
      if (e.target === d || e.target === stage) d.close();
    });
    close.addEventListener('click', function () { d.close(); });
    prev.addEventListener('click', function () { show(at - 1); });
    next.addEventListener('click', function () { show(at + 1); });
    d.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') show(at - 1);
      else if (e.key === 'ArrowRight') show(at + 1);
    });
    var startX = null;
    stage.addEventListener('pointerdown', function (e) { startX = e.clientX; });
    stage.addEventListener('pointerup', function (e) {
      if (startX === null) return;
      var dx = e.clientX - startX;
      startX = null;
      if (Math.abs(dx) > 50) show(dx < 0 ? at + 1 : at - 1);
    });
  }

  /* Gallery: photographs move to the next tile every few seconds, in a loop.
     Holds only for keyboard focus, an open lightbox, a hidden tab, an off-screen gallery or the visitor's own Pause button.
     A resting mouse never stops it. With reduced motion the tiles still change, with a plain fade. */
  function galleryShuffle() {
    var grid = doc.querySelector('.gallery__grid');
    if (!grid) return;
    var cells = [].slice.call(grid.querySelectorAll('.gallery__item'));
    if (cells.length < 3) return;
    var btn = doc.querySelector('.gallery__toggle');
    var gap = 6000;
    var timer = 0;
    var focused = false;
    var visible = false;
    var userPaused = false;
    var busy = false;
    function canRun() {
      return visible && !userPaused && !focused && !doc.hidden && !root.classList.contains('lightbox-open');
    }
    function step() {
      busy = true;
      cells.forEach(function (c, i) {
        c.style.transitionDelay = i * 110 + 'ms';
        c.classList.add('is-swapping');
      });
      setTimeout(function () {
        var links = cells.map(function (c) { return c.querySelector('.gallery__link'); });
        cells.forEach(function (c, i) {
          c.appendChild(links[(i + links.length - 1) % links.length]);
        });
        cells.forEach(function (c) {
          c.classList.remove('is-swapping');
          c.style.transitionDelay = '';
        });
        busy = false;
        schedule();
      }, cells.length * 110 + 500);
    }
    function schedule() {
      clearTimeout(timer);
      if (busy || !canRun()) return;
      timer = setTimeout(function () {
        if (canRun() && !busy) step();
        else schedule();
      }, gap);
    }
    grid.addEventListener('focusin', function (e) {
      if (!keyboardFocus(e.target)) return;
      focused = true;
      schedule();
    });
    grid.addEventListener('focusout', function () { focused = false; schedule(); });
    doc.addEventListener('visibilitychange', schedule);
    new MutationObserver(schedule).observe(root, { attributes: true, attributeFilter: ['class'] });
    if ('IntersectionObserver' in win) {
      new IntersectionObserver(function (entries) {
        visible = entries[entries.length - 1].isIntersecting;
        schedule();
      }).observe(grid);
    } else {
      visible = true;
      schedule();
    }
    if (btn) {
      btn.hidden = false;
      btn.addEventListener('click', function () {
        userPaused = !userPaused;
        if (!userPaused) focused = false;
        setMotionButton(btn, userPaused);
        schedule();
      });
    }
  }

  /* Map: if the frame changes size after it loaded (turning the phone, a window resize), load it again
     so Google draws it at the new size instead of leaving a corner of it blank. */
  function mapGuard() {
    var frame = doc.querySelector('.map__frame');
    if (!frame || !('ResizeObserver' in win)) return;
    var w0 = 0;
    var h0 = 0;
    var t = 0;
    frame.addEventListener('load', function () {
      w0 = frame.clientWidth;
      h0 = frame.clientHeight;
    });
    new ResizeObserver(function () {
      if (!w0) return;
      if (Math.abs(frame.clientWidth - w0) < 24 && Math.abs(frame.clientHeight - h0) < 24) return;
      clearTimeout(t);
      t = setTimeout(function () {
        w0 = frame.clientWidth;
        h0 = frame.clientHeight;
        frame.src = frame.src;
      }, 500);
    }).observe(frame);
  }

  /* Entrance reveals: once per element, only below the first screen */
  function reveal() {
    if (reduced.matches || !('IntersectionObserver' in win)) return;
    var vh = win.innerHeight;
    var list = [];
    each(doc.querySelectorAll('[data-reveal]'), function (sec) {
      each(sec.querySelectorAll('h2, .menu-group__title, .menu-card, .gallery__item, .location'), function (n) {
        if (n.getBoundingClientRect().top > vh) list.push(n);
      });
    });
    if (!list.length) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-visible');
        io.unobserve(e.target);
      });
    }, { threshold: 0.15 });
    list.forEach(function (n) {
      if (n.classList.contains('gallery__item') || n.classList.contains('menu-card')) {
        var i = Array.prototype.indexOf.call(n.parentNode.children, n);
        n.style.transitionDelay = Math.min(i, 5) * 60 + 'ms';
      }
      n.classList.add('reveal');
      io.observe(n);
    });
  }

  /* Enquiry form */
  function form() {
    var f = doc.querySelector('form.form');
    if (!f || !win.fetch || !win.FormData) return;

    var d = f.dataset;
    var btn = f.querySelector('button[type="submit"]');
    var status = f.querySelector('.status');
    var alt = f.querySelector('.alt a');
    var names = ['name', 'phone', 'topic', 'date_needed', 'message'];
    var texts = { name: 'msgName', phone: 'msgPhone', topic: 'msgTopic', date_needed: 'msgDate', message: 'msgMessage' };
    var fields = names.map(function (n) { return f.elements.namedItem(n); });
    var date = f.elements.namedItem('date_needed');
    var left = {};

    function pad(n) {
      return (n < 10 ? '0' : '') + n;
    }

    function iso(t) {
      return t.getFullYear() + '-' + pad(t.getMonth() + 1) + '-' + pad(t.getDate());
    }

    var now = new Date();
    var today = iso(now);
    if (date) date.min = today;

    var rules = {
      name: function (v) { return v.trim() !== ''; },
      phone: function (v) {
        return /^[0-9+()\s\-]{10,20}$/.test(v.trim()) && v.replace(/\D/g, '').length >= 10;
      },
      topic: function (v) { return v !== ''; },
      date_needed: function (v) {
        if (v === '') return true;
        return /^\d{4}-\d{2}-\d{2}$/.test(v) && v >= today;
      },
      message: function (v) { return v.trim() !== ''; }
    };

    function check(input) {
      var ok = rules[input.name](input.value);
      var err = input.closest('.field').querySelector('.error');
      if (!ok) {
        err.textContent = d[texts[input.name]] || '';
        err.hidden = false;
        input.setAttribute('aria-invalid', 'true');
        if (err.id) {
          var ids = (input.getAttribute('aria-describedby') || '').split(' ');
          if (ids.indexOf(err.id) < 0) {
            ids.push(err.id);
            input.setAttribute('aria-describedby', ids.join(' ').trim());
          }
        }
      } else {
        err.textContent = '';
        err.hidden = true;
        input.removeAttribute('aria-invalid');
      }
      return ok;
    }

    function clearSummary() {
      if (status.classList.contains('is-error') && status.textContent === d.msgSummary &&
          !f.querySelector('[aria-invalid="true"]')) {
        status.textContent = '';
        status.classList.remove('is-error');
      }
    }

    function say(msg) {
      status.textContent = '';
      var label = alt ? alt.textContent : '';
      var k = label ? msg.toLowerCase().indexOf(label.toLowerCase()) : -1;
      if (k < 0) {
        status.textContent = msg;
        return;
      }
      var a = doc.createElement('a');
      a.className = 'link';
      a.href = alt.href;
      a.textContent = msg.substr(k, label.length);
      status.append(msg.slice(0, k), a, msg.slice(k + label.length));
    }

    var sendLabel = btn.textContent;

    function fail(msg) {
      btn.disabled = false;
      btn.textContent = sendLabel;
      status.classList.add('is-error');
      say(msg);
    }

    function done() {
      var p = doc.createElement('p');
      p.className = 'form-done';
      p.tabIndex = -1;
      p.textContent = d.msgSuccess;
      f.replaceWith(p);
      p.focus();
      setTimeout(restore, 7000);
      function restore() {
        if (!p.isConnected) return;
        f.reset();
        fields.forEach(function (input) {
          input.removeAttribute('aria-invalid');
          var err = input.closest('.field').querySelector('.error');
          err.textContent = '';
          err.hidden = true;
        });
        left = {};
        status.textContent = '';
        status.classList.remove('is-error');
        btn.disabled = false;
        btn.textContent = sendLabel;
        p.replaceWith(f);
      }
    }

    /* Formspree refused or blocked the script request (a reCAPTCHA or origin rule, or a page opened from a file).
       A normal form post still works, and Formspree then shows its own confirmation page. */
    function sendPlain() {
      HTMLFormElement.prototype.submit.call(f);
    }

    function send() {
      btn.disabled = true;
      btn.textContent = d.msgSending;
      fetch(f.action, {
        method: 'POST',
        body: new FormData(f),
        headers: { Accept: 'application/json' },
        mode: 'cors',
        credentials: 'omit',
        referrerPolicy: 'strict-origin-when-cross-origin'
      }).then(
        function (r) {
          if (r.ok) return done();
          if (r.status === 429) return fail(d.msgToomany);
          r.text().then(function (body) {
            if (win.console) console.warn('Enquiry form: Formspree answered ' + r.status, body.slice(0, 300));
          }, function () {});
          if (r.status >= 400 && r.status < 500) sendPlain();
          else fail(d.msgError);
        },
        function (err) {
          if (win.console) console.warn('Enquiry form: the request could not be sent', err);
          if (win.navigator.onLine !== false && win.location.protocol === 'file:') sendPlain();
          else fail(d.msgError);
        }
      );
    }

    f.noValidate = true;

    fields.forEach(function (input) {
      input.addEventListener('blur', function () { left[input.name] = true; });
      ['input', 'change'].forEach(function (type) {
        input.addEventListener(type, function () {
          if (left[input.name] && input.getAttribute('aria-invalid') === 'true') {
            check(input);
            clearSummary();
          }
        });
      });
    });

    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (btn.disabled) return;
      var bad = fields.filter(function (input) {
        left[input.name] = true;
        return !check(input);
      });
      if (bad.length) {
        status.classList.add('is-error');
        status.textContent = d.msgSummary;
        bad[0].focus();
        return;
      }
      status.classList.remove('is-error');
      status.textContent = '';
      var trap = f.elements.namedItem('_gotcha');
      if (trap && trap.value) done();
      else send();
    });
  }

  header();
  hero();
  later(reveal);
  later(openStatus);
  later(menuNav);
  later(lightbox);
  later(galleryShuffle);
  later(mapGuard);
  form();
})();
