/* Villa Malika - lapisan animasi. Tidak mengubah logika booking; hanya "membungkus" tampilan.
   Kalau file ini gagal dimuat, halaman tetap tampil normal (class .mo dicabut oleh script di <head>). */
(function () {
  'use strict';
  var root = document.documentElement;
  if (!root.classList.contains('mo')) return;       // pengunjung minta "kurangi gerakan"
  window.__moBooted = true;

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var hero = $('.hero');

  /* ---------- 1. Hero: judul dipecah per huruf + stagger ---------- */
  var title = $('.hero-title');
  if (title && !title.querySelector('.hc')) {
    var txt = title.textContent; title.setAttribute('aria-label', txt); title.textContent = '';
    var n = 0;
    txt.split(' ').forEach(function (word, wi, arr) {
      var w = document.createElement('span'); w.style.whiteSpace = 'nowrap'; w.setAttribute('aria-hidden', 'true');
      word.split('').forEach(function (ch) { var s = document.createElement('span'); s.className = 'hc'; s.style.setProperty('--c', n++); s.textContent = ch; w.appendChild(s); });
      title.appendChild(w); if (wi < arr.length - 1) { title.appendChild(document.createTextNode(' ')); n++; }
    });
  }
  $$('.hero-content > *').forEach(function (el, i) { el.style.setProperty('--i', i); });

  function start() {
    root.classList.add('mo-ready');
    if (hero) hero.classList.add('mo-go');
  }
  (document.fonts && document.fonts.ready ? Promise.race([document.fonts.ready, new Promise(function (r) { setTimeout(r, 900); })]) : Promise.resolve())
    .then(function () { requestAnimationFrame(function () { requestAnimationFrame(start); }); });

  /* ---------- 2. Scroll: progress bar + parallax hero ---------- */
  var bar = document.createElement('div'); bar.className = 'mo-progress'; bar.setAttribute('aria-hidden', 'true'); document.body.appendChild(bar);
  var slidesBox = $('.hero-slides'), ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var y = window.pageYOffset || 0, max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0) + ')';
      if (slidesBox && hero) { var lim = hero.offsetHeight * 0.1; slidesBox.style.transform = 'translate3d(0,' + Math.min(y * 0.25, lim).toFixed(1) + 'px,0)'; }
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- 3. Scroll reveal dengan stagger ---------- */
  var groups = [
    ['.main-container > .section-header', 'block'],
    ['.villa-tabs', 'block'],
    ['.gal', 'block'],
    ['.villa-header-info', 'block'],
    ['.villa-intro', 'block'],
    ['.facilities-title', 'block'],
    ['.rates-card', 'block'],
    ['.book-card', 'block'],
    ['.maps-card', 'block']
  ];
  var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }) : null;

  function reg(el, kind, delay) {
    if (!el || el.hasAttribute('data-reveal')) return;
    el.setAttribute('data-reveal', kind); el.style.setProperty('--d', delay + 'ms');
    if (io) io.observe(el); else el.classList.add('in');
  }
  groups.forEach(function (g) { $$(g[0]).forEach(function (el) { reg(el, g[1], 0); }); });
  $$('.facility-list').forEach(function (list) { $$('.facility-item', list).forEach(function (it, i) { reg(it, 'item', i * 70); }); });
  $$('.rates-card').forEach(function (card) { $$('.rate-row', card).forEach(function (r, i) { reg(r, 'item', 120 + i * 80); }); });

  /* ulang stagger untuk isi villa yang baru dibuka */
  function replay(panel) {
    if (!panel || !io) return;
    var items = $$('[data-reveal]', panel);
    items.forEach(function (el) { el.classList.remove('in'); });
    void panel.offsetWidth;
    items.forEach(function (el) { io.unobserve(el); io.observe(el); });
  }

  /* ---------- 4. Tab villa: pill yang "meleleh" ke tab baru ---------- */
  var tabs = $('.villa-tabs'), pill = null;
  function chipBox(c) { return { l: c.offsetLeft, w: c.offsetWidth, h: c.offsetHeight, t: c.offsetTop }; }
  function placePill(animate, from) {
    var act = $('.tab-chip.active', tabs); if (!act || !pill) return;
    var b = chipBox(act);
    pill.style.top = b.t + 'px'; pill.style.height = b.h + 'px';
    if (animate && from && pill.animate) {
      var oL = from.l, oR = from.l + from.w, nL = b.l, nR = b.l + b.w;
      var mL = Math.min(oL, nL), mW = Math.max(oR, nR) - mL;
      var a = pill.animate([
        { left: oL + 'px', width: from.w + 'px', transform: 'scaleY(1)', easing: 'cubic-bezier(.4,0,.2,1)' },
        { left: mL + 'px', width: mW + 'px', transform: 'scaleY(.88)', offset: .42, easing: 'cubic-bezier(.34,1.56,.64,1)' },
        { left: nL + 'px', width: b.w + 'px', transform: 'scaleY(1)' }
      ], { duration: 640, fill: 'none' });
      pill.style.left = nL + 'px'; pill.style.width = b.w + 'px';
      return a;
    }
    pill.style.left = b.l + 'px'; pill.style.width = b.w + 'px';
  }
  if (tabs) {
    pill = document.createElement('span'); pill.className = 'tab-pill'; pill.setAttribute('aria-hidden', 'true'); tabs.insertBefore(pill, tabs.firstChild);
    root.classList.add('mo-pill');
    var initPill = function () { placePill(false); };
    initPill();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(initPill);
    window.addEventListener('resize', initPill);
    window.addEventListener('load', initPill);
  }

  /* ---------- 5. Harga: angka berputar naik/turun dengan spring ---------- */
  var priceEl = document.getElementById('displayPrice'), priceTimer = 0;
  function parsePrice(s) { var m = /Rp\s*([\d.]+)/.exec(s || ''); return m ? parseInt(m[1].replace(/\./g, ''), 10) : null; }
  function fmt(n) { return 'Rp' + Math.round(n).toLocaleString('id-ID'); }
  function tweenPrice(from, to, suffix) {
    cancelAnimationFrame(priceTimer);
    var t0 = performance.now(), dur = 750;
    (function step(now) {
      var p = Math.min(1, (now - t0) / dur);
      var e = 1 - Math.pow(1 - p, 3);
      var over = p < 1 ? Math.sin(p * Math.PI) * 0.06 * (to > from ? 1 : -1) : 0;
      priceEl.textContent = fmt(from + (to - from) * (e + over)) + suffix;
      if (p < 1) priceTimer = requestAnimationFrame(step); else priceEl.textContent = fmt(to) + suffix;
    })(t0);
    priceEl.classList.remove('bump'); void priceEl.offsetWidth; priceEl.classList.add('bump');
  }

  /* bungkus switchVilla (fungsi asli tetap dipanggil apa adanya) */
  var origSwitch = window.switchVilla;
  if (typeof origSwitch === 'function') {
    window.switchVilla = function (villaId, startingPrice, btn) {
      var prev = $('.tab-chip.active', tabs), from = prev ? chipBox(prev) : null;
      var oldP = parsePrice(priceEl && priceEl.textContent);
      var r = origSwitch.apply(this, arguments);
      if (pill && prev !== btn) placePill(true, from);
      replay(document.getElementById(villaId));
      var newP = parsePrice(startingPrice);
      if (priceEl && oldP != null && newP != null && oldP !== newP) {
        var suffix = (startingPrice.split(/[\d.]+/).pop() || ''); priceEl.textContent = fmt(oldP) + suffix;
        tweenPrice(oldP, newP, suffix);
      }
      return r;
    };
  }

  /* ---------- 6. Kalender: pop-in per sel, geser antar bulan ---------- */
  var grid = document.getElementById('bkGrid'), monthEl = document.getElementById('bkMonth'), lastMonth = '', dir = 'next';
  $$('.bk-nav button').forEach(function (b) { b.addEventListener('click', function () { dir = b.id === 'bkPrev' ? 'prev' : 'next'; }, true); });
  function popGrid(first) {
    var days = $$('.bk-day:not(.empty):not(.past)', grid);
    days.forEach(function (d, i) { d.style.setProperty('--i', Math.min(i, 28)); d.classList.add('mo-pop'); });
    if (!first) {
      grid.classList.remove('m-next', 'm-prev'); void grid.offsetWidth; grid.classList.add('m-' + dir);
      if (monthEl) { monthEl.classList.remove('swap'); void monthEl.offsetWidth; monthEl.classList.add('swap'); }
    }
  }
  if (grid && window.MutationObserver) {
    lastMonth = monthEl ? monthEl.textContent : '';
    if (grid.children.length) popGrid(true);            // render pertama sudah terjadi sebelum file ini dimuat
    new MutationObserver(function () {
      var label = monthEl ? monthEl.textContent : '';
      var first = lastMonth === '';
      if (label === lastMonth) return;                  // klik tanggal = render ulang; jangan animasi ulang semuanya
      lastMonth = label; popGrid(first);
    }).observe(grid, { childList: true });
  }

  /* pilihan villa di form: muncul berurutan */
  var villasBox = document.getElementById('bkVillas');
  if (villasBox && window.MutationObserver) {
    new MutationObserver(function () { $$('.bk-villa', villasBox).forEach(function (el, i) { if (!el.style.getPropertyValue('--i')) el.style.setProperty('--i', i); }); }).observe(villasBox, { childList: true });
  }
})();
