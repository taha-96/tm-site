(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var docEl = document.documentElement;
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var lerp = function (a, b, t) { return a + (b - a) * t; };

  /* ---------------- reveal on scroll ---------------- */
  var items = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  function countUp(el, n) {
    var t0 = performance.now(), dur = 760;
    (function step(now) {
      var p = clamp((now - t0) / dur, 0, 1);
      var e = 1 - Math.pow(1 - p, 3);
      el.textContent = ('0' + Math.round(n * e)).slice(-2);
      if (p < 1) requestAnimationFrame(step); else el.textContent = ('0' + n).slice(-2);
    })(t0);
  }
  function onIn(el) {
    el.classList.add('is-in');
    var num = el.querySelector && el.querySelector('.svc__n');
    if (num && !reduce && num.dataset.count) countUp(num, parseInt(num.dataset.count, 10));
  }
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { onIn(e.target); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ---------------- hero headline ---------------- */
  var h1 = document.querySelector('.hero__h1');
  if (h1) requestAnimationFrame(function () {
    setTimeout(function () { h1.classList.add('is-in'); }, 120);
  });

  /* ---------------- nav: active link + hide on scroll down ---------------- */
  var links = Array.prototype.slice.call(document.querySelectorAll('.links a'));
  var sections = links.map(function (a) { return document.querySelector(a.getAttribute('href')); });
  if ('IntersectionObserver' in window) {
    var nav = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var i = sections.indexOf(e.target);
        links.forEach(function (a, j) { a.classList.toggle('is-active', i === j); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { if (s) nav.observe(s); });
  }

  var navEl = document.querySelector('.nav');
  var lastY = window.scrollY || 0;

  /* ---------------- scroll-driven motion ---------------- */
  var hero = document.querySelector('.hero');
  var heroWall = document.querySelector('.hero__wall');
  var heroGhost = document.querySelector('.hero__ghost');
  var heroGlow = document.querySelector('.hero__glow');
  var statue = document.querySelector('.hero__statue');
  var heroInner = document.querySelector('.hero__inner');
  var chapter = document.querySelector('.chapter');
  var chapterWall = document.querySelector('.chapter__wall');
  var chapterCopy = document.querySelector('.chapter__copy');
  var chapterRule = document.querySelector('.chapter__rule');
  var progressBar = document.querySelector('.progress i');
  var heroH = hero ? hero.offsetHeight : 900;

  /* pointer state (desktop only) */
  var px = 0, py = 0, pxT = 0, pyT = 0;
  var fine = window.matchMedia('(pointer:fine)').matches;

  var target = window.scrollY || 0;
  var current = target;
  var loopOn = false;

  function apply(y) {
    var vh = window.innerHeight;
    var maxScroll = Math.max(1, docEl.scrollHeight - vh);

    if (progressBar) progressBar.style.transform = 'scaleX(' + (y / maxScroll).toFixed(4) + ')';

    /* hero layers */
    if (heroWall && y < heroH) {
      heroWall.style.transform = 'translate3d(0,' + (y * 0.14).toFixed(2) + 'px,0) scale(1.06)';
    }
    if (heroGhost && y < heroH) {
      heroGhost.style.transform = 'translate3d(-50%,calc(-50% + ' + (y * 0.22).toFixed(2) + 'px),0)';
    }
    if (statue && y < heroH * 1.4) {
      var sc = 1 - clamp(y * 0.00007, 0, 0.07);
      var ty = y * 0.055;
      var rot = fine ? ' rotateY(' + (px * 5).toFixed(2) + 'deg) rotateX(' + (-py * 4).toFixed(2) + 'deg)' : '';
      statue.style.transform = 'translate3d(0,' + ty.toFixed(2) + 'px,0) scale(' + sc.toFixed(4) + ')' + rot;
    }
    if (heroGlow && fine) {
      heroGlow.style.marginLeft = (px * 26).toFixed(2) + 'px';
      heroGlow.style.marginTop = (py * 18).toFixed(2) + 'px';
    }
    if (heroInner && y < heroH) {
      var f = clamp(1 - y / (heroH * 0.72), 0, 1);
      heroInner.style.opacity = f.toFixed(3);
      heroInner.style.transform = 'translate3d(0,' + (y * 0.1).toFixed(2) + 'px,0)';
    }

    /* wall chapter: parallax + drawn rule */
    if (chapter && chapterWall) {
      var r = chapter.getBoundingClientRect();
      if (r.bottom > -vh * 0.3 && r.top < vh * 1.3) {
        var prog = clamp((vh - r.top) / (vh + r.height), 0, 1);
        chapterWall.style.transform = 'translate3d(0,' + ((prog - 0.5) * 90).toFixed(2) + 'px,0) scale(' + (1.1 + prog * 0.08).toFixed(3) + ')';
        if (chapterRule) chapterRule.style.transform = 'scaleX(' + clamp((prog - 0.28) / 0.34, 0, 1).toFixed(3) + ')';
      }
    }
  }

  function frame() {
    current = lerp(current, target, 0.16);
    if (Math.abs(current - target) < 0.25) current = target;
    px = lerp(px, pxT, 0.09);
    py = lerp(py, pyT, 0.09);
    apply(current);
    if (current !== target || Math.abs(px - pxT) > 0.001 || Math.abs(py - pyT) > 0.001) {
      requestAnimationFrame(frame);
    } else {
      loopOn = false;
    }
  }
  function kick() { if (!loopOn) { loopOn = true; requestAnimationFrame(frame); } }

  if (!reduce) {
    window.addEventListener('scroll', function () {
      target = window.scrollY || window.pageYOffset;
      var dy = target - lastY;
      if (navEl) {
        navEl.classList.toggle('is-solid', target > 40);
        if (target > 320 && dy > 4) navEl.classList.add('is-hidden');
        else if (dy < -4 || target < 200) navEl.classList.remove('is-hidden');
      }
      lastY = target;
      kick();
    }, { passive: true });

    window.addEventListener('resize', function () {
      heroH = hero ? hero.offsetHeight : 900;
      target = window.scrollY || 0;
      kick();
    });

    if (fine) {
      window.addEventListener('pointermove', function (e) {
        pxT = (e.clientX / window.innerWidth - 0.5) * 2;
        pyT = (e.clientY / window.innerHeight - 0.5) * 2;
        kick();
      }, { passive: true });
    }

    kick();
  } else {
    apply(window.scrollY || 0);
  }

  /* ---------------- services cursor glow ---------------- */
  var grid = document.querySelector('.grid');
  var spot = document.querySelector('.grid__spot');
  if (grid && spot && !reduce && fine) {
    grid.addEventListener('pointermove', function (e) {
      var r = grid.getBoundingClientRect();
      spot.style.transform = 'translate3d(' + (e.clientX - r.left).toFixed(1) + 'px,' + (e.clientY - r.top).toFixed(1) + 'px,0)';
    }, { passive: true });
  }

  /* ---------------- magnetic buttons ---------------- */
  if (!reduce && fine) {
    Array.prototype.forEach.call(document.querySelectorAll('.magnet'), function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var dx = (e.clientX - (r.left + r.width / 2)) / r.width;
        var dy = (e.clientY - (r.top + r.height / 2)) / r.height;
        el.style.transform = 'translate3d(' + (dx * 8).toFixed(2) + 'px,' + (dy * 5).toFixed(2) + 'px,0)';
      });
      el.addEventListener('pointerleave', function () { el.style.transform = ''; });
    });
  }


  /* ---------------- click-to-load work videos ---------------- */
  Array.prototype.forEach.call(document.querySelectorAll('.work-card__media'), function (btn) {
    btn.addEventListener('click', function () {
      var src = btn.getAttribute('data-src');
      if (!src) return;
      if (btn.classList.contains('is-playing')) return;
      /* stop any other card that is already playing */
      Array.prototype.forEach.call(document.querySelectorAll('.work-card__media.is-playing video'), function (other) {
        other.pause();
      });
      var v = document.createElement('video');
      v.src = src;
      v.controls = true;
      v.autoplay = true;
      v.playsInline = true;
      v.setAttribute('playsinline', '');
      v.setAttribute('webkit-playsinline', '');
      v.preload = 'none';
      var poster = btn.getAttribute('data-poster');
      if (poster) v.setAttribute('poster', poster);
      v.title = btn.getAttribute('aria-label') || 'video';
      btn.innerHTML = '';
      btn.appendChild(v);
      btn.style.cursor = 'default';
      btn.classList.add('is-playing');
      var pr = v.play();
      if (pr && pr.catch) pr.catch(function () {});
    });
  });

  /* ---------------- dust field ---------------- */
  var cv = document.querySelector('.dust');
  if (cv && !reduce && cv.getContext) {
    var ctx = cv.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var W = 0, H = 0, parts = [], t = 0, rafId = 0;

    function size() {
      W = cv.width = Math.round(window.innerWidth * dpr);
      H = cv.height = Math.round(window.innerHeight * dpr);
      cv.style.width = window.innerWidth + 'px';
      cv.style.height = window.innerHeight + 'px';
    }
    function seed() {
      var n = window.innerWidth < 700 ? 26 : 66;
      parts = [];
      for (var i = 0; i < n; i++) {
        parts.push({
          x: Math.random() * W,
          y: Math.random() * H,
          r: (Math.random() * 1.3 + 0.35) * dpr,
          vx: (Math.random() - 0.5) * 0.14 * dpr,
          vy: (Math.random() - 0.5) * 0.16 * dpr,
          a: Math.random() * 0.45 + 0.12,
          ph: Math.random() * 6.283
        });
      }
    }
    var lastY = window.pageYOffset || 0, flow = 0, flowTarget = 0, flowK = window.innerWidth < 700 ? 0.07 : 0.13;
    window.addEventListener('scroll', function () {
      var y = window.pageYOffset || 0;
      var d = y - lastY;
      lastY = y;
      flowTarget = Math.max(-2.6, Math.min(2.6, d * flowK));
    }, { passive: true });
    function tick() {
      t += 0.016;
      flow += (flowTarget - flow) * 0.055;
      flowTarget *= 0.93;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.x += p.vx + Math.sin(t * 0.6 + p.ph) * 0.07 * dpr + flow * 0.18 * dpr;
        p.y += p.vy + flow * dpr;
        if (p.y < -12) { p.y = H + 12; p.x = Math.random() * W; }
        if (p.y > H + 12) { p.y = -12; p.x = Math.random() * W; }
        if (p.x < -12) p.x = W + 12;
        if (p.x > W + 12) p.x = -12;
        var al = p.a * (0.5 + 0.5 * Math.sin(t * 1.3 + p.ph));
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, 6.2832);
        ctx.fillStyle = 'rgba(228,199,142,' + al.toFixed(3) + ')';
        ctx.fill();
      }
      rafId = requestAnimationFrame(tick);
    }
    size(); seed();
    rafId = requestAnimationFrame(tick);
    window.addEventListener('resize', function () { size(); seed(); });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { cancelAnimationFrame(rafId); }
      else { rafId = requestAnimationFrame(tick); }
    });
  }
})();
