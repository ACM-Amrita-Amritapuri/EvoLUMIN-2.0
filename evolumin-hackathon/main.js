(function () {
  document.documentElement.classList.add('js');
  var header = document.querySelector('.header');
  function stick() { if (header) header.classList.toggle('is-stuck', window.scrollY > 40); }
  window.addEventListener('scroll', stick, { passive: true });
  stick();
  var burger = document.querySelector('.burger');
  var overlay = document.querySelector('.overlay');
  var menu = document.querySelector('.mobile-menu');

  function setMenu(open) {
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    overlay.hidden = !open;
    menu.hidden = !open;
    document.body.classList.toggle('menu-open', open);
  }
  function isOpen() { return burger.getAttribute('aria-expanded') === 'true'; }

  if (burger && overlay && menu) {
    burger.addEventListener('click', function () { setMenu(!isOpen()); });
    overlay.addEventListener('click', function () { setMenu(false); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isOpen()) { setMenu(false); burger.focus(); }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 720 && isOpen()) setMenu(false);
    });
  }

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;

  // Scroll reveal
  var reveals = document.querySelectorAll('.reveal');
  function showAll() { reveals.forEach(function (el) { el.classList.add('in'); }); }
  if (!hasIO || reduce) {
    showAll();
  } else {
    var seen = new Map();
    reveals.forEach(function (el) {
      var n = seen.get(el.parentNode) || 0;
      seen.set(el.parentNode, n + 1);
      el.style.transitionDelay = Math.min(n, 6) * 70 + 'ms';
    });
    var rio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('in');
        rio.unobserve(en.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(function (el) { rio.observe(el); });
  }

  // Count-up
  function fmt(el, v) {
    var d = parseInt(el.dataset.decimals, 10) || 0;
    var s = el.hasAttribute('data-comma')
      ? v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })
      : v.toFixed(d);
    el.textContent = s + (el.dataset.suffix || '');
  }

  function run(el, delay, dur) {
    var target = parseFloat(el.dataset.target) || 0;
    if (reduce) { fmt(el, target); return; }
    setTimeout(function () {
      var t0 = performance.now();
      (function tick(now) {
        var t = Math.min((now - t0) / dur, 1);
        fmt(el, t < 1 ? target * (1 - Math.pow(1 - t, 3)) : target);
        if (t < 1) requestAnimationFrame(tick);
      })(t0);
    }, delay);
  }

  var stats = document.querySelectorAll('.stat-value[data-target]');
  var figs = document.querySelectorAll('.fig-num[data-target]');
  function runStat(el) {
    var i = Array.prototype.indexOf.call(stats, el);
    run(el, 480 + i * 90, 1500 + i * 80);
  }
  function runFig(el) { run(el, 0, 1400); }

  if (!hasIO) {
    stats.forEach(runStat);
    figs.forEach(runFig);
  } else {
    function watch(list, fn) {
      var o = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          o.unobserve(en.target);
          fn(en.target);
        });
      }, { threshold: 0.25 });
      list.forEach(function (el) { o.observe(el); });
    }
    watch(stats, runStat);
    watch(figs, runFig);
  }

  // Active nav highlighting
  var links = document.querySelectorAll('.nav-link, .m-link');
  if (hasIO && links.length) {
    var nio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var href = '#' + en.target.id;
        var hit = false;
        links.forEach(function (a) { if (a.getAttribute('href') === href) hit = true; });
        if (!hit) return; // no nav link for this section: keep previous
        links.forEach(function (a) {
          var on = a.getAttribute('href') === href;
          a.classList.toggle('is-active', on);
          if (a.classList.contains('nav-link')) {
            if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
          }
        });
      });
    }, { rootMargin: '-35% 0px -55% 0px', threshold: 0 });
    ['top', 'about', 'domains', 'timeline', 'contact'].forEach(function (id) {
      var s = document.getElementById(id);
      if (s) nio.observe(s);
    });
  }

  var video = document.querySelector('.bg-video');
  if (video) {
    try { var p = video.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
  }
})();
