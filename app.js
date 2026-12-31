(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var docEl = document.documentElement;
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var lerp = function (a, b, t) { return a + (b - a) * t; };

  /* ---------------- language ---------------- */
  var LANG_KEY = 'tm-lang';
  var LANG = docEl.getAttribute('data-lang') === 'en' ? 'en' : 'ar';
  var COPY = {
    ar: {
      read: 'اقرأ المقال',
      title: 'طه أسعد الهمامي — صحفي ومخرج',
      desc: 'صحفي ومخرج، عمل في الصحافة منذ ٢٠١٨، ونُشر له مقالان في دار الهلال، وفي الإعلام المصري منذ ٢٠١٩. متخصص في الإخراج والمونتاج والتحقيقات الاستقصائية.',
      year: '٢٠٢٦',
      arrow: '←',
      toggle: 'Switch to English'
    },
    en: {
      read: 'Read the article',
      title: 'Taha El-Hammamey — Journalist & Director',
      desc: 'Journalist and director. In journalism since 2018, with two articles in Dar Al-Hilal, and in Egyptian media since 2019. Specialising in directing, editing and investigative reporting.',
      year: '2026',
      arrow: '→',
      toggle: 'التبديل إلى العربية'
    }
  };
  var i18nText = Array.prototype.slice.call(document.querySelectorAll('[data-en]'));
  i18nText.forEach(function (el) { el.setAttribute('data-ar', el.textContent); });
  var i18nAria = Array.prototype.slice.call(document.querySelectorAll('[data-en-aria]'));
  i18nAria.forEach(function (el) { el.setAttribute('data-ar-aria', el.getAttribute('aria-label') || ''); });

  /* ---------------- articles ----------------
     One line per article: { title: '...', desc: '...', url: 'https://...' }
     Empty array = the section and its nav link stay hidden. */
  var ARTICLES = [
    { title: 'الجميع يعلن النصر.. من يدفع الثمن الحقيقي للصراع الأمريكي–الإيراني؟', en: 'Everyone Declares Victory: Who Really Pays for the US-Iran Conflict?', url: 'https://darelhilal.com/News/3216517.aspx' },
    { title: 'اغتيالات وانهيار مفاوضات.. كيف تحولت الحرب الأمريكية الإيرانية إلى صراع مفتوح؟', en: 'Assassinations and Collapsed Talks: How the US-Iran War Became an Open Conflict', url: 'https://darelhilal.com/News/3222417.aspx' }
  ];
  function renderArticles() {
    var sec = document.getElementById('articles');
    var grid = document.getElementById('articles-grid');
    var navLink = document.querySelector('.nav__articles');
    if (!sec || !grid) return;
    grid.innerHTML = '';
    if (!ARTICLES.length) {
      sec.hidden = true;
      if (navLink) navLink.hidden = true;
      return;
    }
    for (var i = 0; i < ARTICLES.length; i++) {
      var a = ARTICLES[i] || {};
      var el = document.createElement('a');
      el.className = 'art reveal';
      el.href = a.url || '#';
      el.target = '_blank';
      el.rel = 'noopener';
      el.style.setProperty('--d', (0.02 + i * 0.04) + 's');
      var n = document.createElement('span');
      n.className = 'art__n';
      n.textContent = ('0' + (i + 1)).slice(-2);
      var t = document.createElement('span');
      t.className = 'art__title';
      t.textContent = (LANG === 'en' && a.en) ? a.en : (a.title || '');
      el.appendChild(n);
      el.appendChild(t);
      if (a.desc) {
        var d = document.createElement('span');
        d.className = 'art__desc';
        d.textContent = a.desc;
        el.appendChild(d);
      }
      var g = document.createElement('span');
      g.className = 'art__go';
      g.textContent = COPY[LANG].read;
      el.appendChild(g);
      grid.appendChild(el);
      if (revealReady) { if (io) io.observe(el); else el.classList.add('is-in'); }
    }
    sec.hidden = false;
    if (navLink) navLink.hidden = false;
  }

  /* ---------------- simple ad videos ----------------
     One line per ad: { title: '...', src: 'ads-1.mp4', poster: 'ads-1.jpg', en: 'English title (optional)' }
     Empty array = the section and its nav link stay hidden. */
  var ADS = [
    { title: 'إعلان ELGABRY لقطع غيار السيارات', src: 'ads-6.mp4', poster: 'ads-6.jpg', en: 'ELGABRY auto parts ad' },
    { title: 'إعلان R3 بلايستيشن', src: 'ads-2.mp4', poster: 'ads-2.jpg', en: 'R3 Playstation' },
    { title: 'إعلان مركز سينان الجراحي', src: 'ads-1.mp4', poster: 'ads-1.jpg', en: 'Sinan Surgical Center ad' },
    { title: 'إعلان ALIENZ — معرض سيارات كهربائية', src: 'ads-3.mp4', poster: 'ads-3.jpg', en: 'ALIENZ — electric car showroom' },
    { title: 'إعلان بورجي جروب', src: 'ads-4.mp4', poster: 'ads-4.jpg', en: 'Borgy Group ad' },
    { title: 'إعلان أباجورات خشب مضيئة (السعودية)', src: 'ads-5.mp4', poster: 'ads-5.jpg', en: 'Lit wooden lamps ad (Saudi Arabia)' }
  ];
  function renderAds() {
    var sec = document.getElementById('ads');
    var grid = document.getElementById('ads-grid');
    var navLink = document.querySelector('.nav__ads');
    if (!sec || !grid) return;
    grid.innerHTML = '';
    if (!ADS.length) {
      sec.hidden = true;
      if (navLink) navLink.hidden = true;
      return;
    }
    for (var i = 0; i < ADS.length; i++) {
      var a = ADS[i] || {};
      var card = document.createElement('article');
      card.className = 'work-card reveal';
      card.style.setProperty('--d', (0.04 + i * 0.07) + 's');
      var btn = document.createElement('button');
      btn.className = 'work-card__media';
      btn.type = 'button';
      btn.setAttribute('data-src', a.src || '');
      if (a.poster) btn.setAttribute('data-poster', a.poster);
      btn.setAttribute('aria-label', 'تشغيل: ' + (a.title || ''));
      btn.setAttribute('data-ar-aria', 'تشغيل: ' + (a.title || ''));
      btn.setAttribute('data-en-aria', 'Play: ' + (a.en || a.title || ''));
      i18nAria.push(btn);
      var img = document.createElement('img');
      img.src = a.poster || '';
      img.alt = '';
      img.width = 1280;
      img.height = 720;
      img.loading = 'lazy';
      var play = document.createElement('span');
      play.className = 'work-card__play';
      play.setAttribute('aria-hidden', 'true');
      btn.appendChild(img);
      btn.appendChild(play);
      var h3 = document.createElement('h3');
      h3.className = 'work-card__title';
      h3.textContent = a.title || '';
      if (a.en) {
        h3.setAttribute('data-en', a.en);
        h3.setAttribute('data-ar', a.title || '');
        i18nText.push(h3);
      }
      card.appendChild(btn);
      card.appendChild(h3);
      var role = document.createElement('p');
      role.className = 'work-card__role';
      role.textContent = 'فكرة ومونتاج وإخراج';
      role.setAttribute('data-en', 'Concept, editing, directing');
      role.setAttribute('data-ar', 'فكرة ومونتاج وإخراج');
      i18nText.push(role);
      card.appendChild(role);
      grid.appendChild(card);
      if (revealReady) { if (io) io.observe(card); else card.classList.add('is-in'); }
    }
    sec.hidden = false;
    if (navLink) navLink.hidden = false;
  }
  renderAds();

  /* ---------------- press reports (video) ----------------
     One line per report: { title: '...', src: 'rep-1.mp4', poster: 'rep-1.jpg', en: 'English title (optional)' }
     Same card and single-player behaviour as the ads. Empty array = section and nav link stay hidden. */
  var REPORTS = [
    { title: 'نتنياهو وواشنطن.. من الدعم اللوجيستي إلى قصف المفاعلات النووية', src: 'rep-1.mp4', poster: 'rep-1.jpg', en: 'Netanyahu and Washington: from US support to the nuclear strikes' },
    { title: 'وداعًا الفنان الكبير عبد العزيز مخيون (1946 – 2026)', src: 'rep-2.mp4', poster: 'rep-2.jpg', en: 'Farewell to Abdel Aziz Makhion (1946 – 2026)' },
    { title: 'وداعًا صوت الدراما العربية — عبد الرحمن أبو زهرة (1934 – 2026)', src: 'rep-3.mp4', poster: 'rep-3.jpg', en: 'Farewell to the voice of Arabic drama — Abdel Rahman Abu Zahra (1934 – 2026)' }
  ];
  function renderReports() {
    var sec = document.getElementById('reports');
    var grid = document.getElementById('reports-grid');
    var navLink = document.querySelector('.nav__reports');
    if (!sec || !grid) return;
    grid.innerHTML = '';
    if (!REPORTS.length) {
      sec.hidden = true;
      if (navLink) navLink.hidden = true;
      return;
    }
    for (var i = 0; i < REPORTS.length; i++) {
      var a = REPORTS[i] || {};
      var card = document.createElement('article');
      card.className = 'work-card reveal';
      card.style.setProperty('--d', (0.04 + i * 0.07) + 's');
      var btn = document.createElement('button');
      btn.className = 'work-card__media';
      btn.type = 'button';
      btn.setAttribute('data-src', a.src || '');
      if (a.poster) btn.setAttribute('data-poster', a.poster);
      btn.setAttribute('aria-label', 'تشغيل: ' + (a.title || ''));
      btn.setAttribute('data-ar-aria', 'تشغيل: ' + (a.title || ''));
      btn.setAttribute('data-en-aria', 'Play: ' + (a.en || a.title || ''));
      i18nAria.push(btn);
      var img = document.createElement('img');
      img.src = a.poster || '';
      img.alt = '';
      img.width = 1280;
      img.height = 720;
      img.loading = 'lazy';
      var play = document.createElement('span');
      play.className = 'work-card__play';
      play.setAttribute('aria-hidden', 'true');
      btn.appendChild(img);
      btn.appendChild(play);
      var h3 = document.createElement('h3');
      h3.className = 'work-card__title';
      h3.textContent = a.title || '';
      if (a.en) {
        h3.setAttribute('data-en', a.en);
        h3.setAttribute('data-ar', a.title || '');
        i18nText.push(h3);
      }
      card.appendChild(btn);
      card.appendChild(h3);
      grid.appendChild(card);
      if (revealReady) { if (io) io.observe(card); else card.classList.add('is-in'); }
    }
    sec.hidden = false;
    if (navLink) navLink.hidden = false;
  }
  renderReports();

  /* ---------------- infographics ----------------
     One line per design: { src: 'assets/infographic/x.jpg', ar: 'Arabic label', en: 'English label' }
     Empty array = the section and its nav link stay hidden. */
  var INFOGRAPHICS = [
    { src: 'assets/infographic/1-egyptian-fruit.jpg', ar: 'إنفوجرافيك: الفاكهة المصرية', en: 'Infographic: Egyptian fruit' },
    { src: 'assets/infographic/2-hajj-map.jpg', ar: 'إنفوجرافيك: خريطة الحج', en: 'Infographic: the Hajj map' },
    { src: 'assets/infographic/3-el-tabei.jpg', ar: 'إنفوجرافيك: محمد التابعي', en: 'Infographic: Mohamed El-Tabei' },
    { src: 'assets/infographic/4-amal-donkol.jpg', ar: 'إنفوجرافيك: أمل دنقل', en: 'Infographic: Amal Donkol' },
    { src: 'assets/infographic/5-adha-prices-2.jpg', ar: 'إنفوجرافيك: أسعار الأضاحي', en: 'Infographic: prices of the Eid sacrifices' },
    { src: 'assets/infographic/6-somaliland.jpg', ar: 'إنفوجرافيك: أرض الصومال', en: 'Infographic: Somaliland' },
    { src: 'assets/infographic/7-education.jpg', ar: 'إنفوجرافيك: التربية والتعليم', en: 'Infographic: education' },
    { src: 'assets/infographic/8-us-cuba-relations.jpg', ar: 'إنفوجرافيك: العلاقات الأمريكية الكوبية', en: 'Infographic: U.S.–Cuba relations' }
  ];

  function renderInfographics() {
    var sec = document.getElementById('infographics');
    var grid = document.getElementById('ig-grid');
    var navLink = document.querySelector('.nav__infographics');
    if (!sec || !grid) return;
    grid.innerHTML = '';
    if (!INFOGRAPHICS.length) {
      sec.hidden = true;
      if (navLink) navLink.hidden = true;
      return;
    }
    for (var i = 0; i < INFOGRAPHICS.length; i++) {
      var it = INFOGRAPHICS[i] || {};
      var card = document.createElement('article');
      card.className = 'ig-card reveal';
      card.style.setProperty('--d', (0.03 + i * 0.05) + 's');
      var btn = document.createElement('button');
      btn.className = 'ig-card__btn';
      btn.type = 'button';
      btn.setAttribute('data-ig', i);
      btn.setAttribute('data-ar-aria', 'عرض بالحجم الكامل: ' + (it.ar || ''));
      btn.setAttribute('data-en-aria', 'View full size: ' + (it.en || it.ar || ''));
      btn.setAttribute('aria-label', 'عرض بالحجم الكامل: ' + (it.ar || ''));
      i18nAria.push(btn);
      var bg = document.createElement('img');
      bg.className = 'ig-card__bg';
      bg.src = it.src || '';
      bg.alt = '';
      bg.setAttribute('aria-hidden', 'true');
      bg.loading = 'lazy';
      bg.decoding = 'async';
      var img = document.createElement('img');
      img.className = 'ig-card__img';
      img.src = it.src || '';
      img.alt = '';
      img.loading = 'lazy';
      img.decoding = 'async';
      var zoom = document.createElement('span');
      zoom.className = 'ig-card__zoom';
      zoom.setAttribute('aria-hidden', 'true');
      btn.appendChild(bg);
      btn.appendChild(img);
      btn.appendChild(zoom);
      card.appendChild(btn);
      grid.appendChild(card);
      if (revealReady) { if (io) io.observe(card); else card.classList.add('is-in'); }
    }
    sec.hidden = false;
    if (navLink) navLink.hidden = false;
  }
  renderInfographics();


  /* ---------------- infographic viewer (lightbox) ---------------- */
  var lb = document.getElementById('ig-lb');
  var lbImg = document.getElementById('ig-lb-img');
  var lbCount = document.getElementById('ig-lb-count');
  var lbIndex = 0, lbLastFocus = null, lbTimer = 0, lbScrollY = 0;

  function pad2(n) { return ('0' + n).slice(-2); }
  function updateLbAlt() {
    if (!lbImg || !INFOGRAPHICS.length) return;
    var it = INFOGRAPHICS[lbIndex] || {};
    lbImg.alt = (LANG === 'en') ? (it.en || it.ar || '') : (it.ar || '');
  }
  function lbShow(i) {
    if (!INFOGRAPHICS.length || !lbImg) return;
    lbIndex = (i + INFOGRAPHICS.length) % INFOGRAPHICS.length;
    lbImg.src = INFOGRAPHICS[lbIndex].src || '';
    updateLbAlt();
    if (lbCount) lbCount.textContent = pad2(lbIndex + 1) + ' / ' + pad2(INFOGRAPHICS.length);
    /* warm the neighbours so the next swipe lands on a loaded picture */
    [-1, 1].forEach(function (d) {
      var n = INFOGRAPHICS[(lbIndex + d + INFOGRAPHICS.length) % INFOGRAPHICS.length];
      if (n) { var pre = new Image(); pre.src = n.src; }
    });
  }
  function lbOpen(i, srcBtn) {
    if (!lb) return;
    clearTimeout(lbTimer);
    lbLastFocus = srcBtn || document.activeElement;
    lbScrollY = window.scrollY || window.pageYOffset || 0;
    lbShow(i);
    var sbw = window.innerWidth - docEl.clientWidth;
    docEl.style.setProperty('--ig-sbw', (sbw > 0 ? sbw : 0) + 'px');
    docEl.style.setProperty('--ig-sy', lbScrollY + 'px');
    lb.hidden = false;
    docEl.classList.add('ig-lock');
    /* force a reflow so the fade starts from the closed state (no rAF: it must
       also work when the page is in a background tab or a frame) */
    void lb.offsetWidth;
    lb.classList.add('is-open');
    var c = document.getElementById('ig-lb-close');
    if (c && c.focus) { try { c.focus({ preventScroll: true }); } catch (e) { c.focus(); } }
  }
  function lbRestore() {
    try { window.scrollTo(0, lbScrollY); } catch (e) {}
  }
  function lbClose() {
    if (!lb || lb.hidden) return;
    lb.classList.remove('is-open');
    docEl.classList.remove('ig-lock');
    lbRestore();
    lbTimer = setTimeout(function () {
      lb.hidden = true;
      if (lbImg) lbImg.removeAttribute('src');
      /* once the overlay is gone the page can be put back where it was, and the
         thumbnail that opened the viewer takes the focus back */
      lbRestore();
      if (lbLastFocus && lbLastFocus.focus) {
        try { lbLastFocus.focus({ preventScroll: true }); } catch (e) { try { lbLastFocus.focus(); } catch (e2) {} }
      }
    }, 300);
  }
  if (lb) {
    document.addEventListener('click', function (e) {
      var t = e.target;
      var btn = t && t.closest ? t.closest('.ig-card__btn') : null;
      if (btn && btn.getAttribute('data-ig') !== null) {
        lbOpen(parseInt(btn.getAttribute('data-ig'), 10) || 0, btn);
      }
    });
    var lbCloseBtn = document.getElementById('ig-lb-close');
    var lbPrev = document.getElementById('ig-lb-prev');
    var lbNext = document.getElementById('ig-lb-next');
    if (lbCloseBtn) lbCloseBtn.addEventListener('click', lbClose);
    if (lbPrev) lbPrev.addEventListener('click', function () { lbShow(lbIndex - 1); });
    if (lbNext) lbNext.addEventListener('click', function () { lbShow(lbIndex + 1); });
    lb.addEventListener('click', function (e) {
      if (e.target === lb || (e.target.classList && e.target.classList.contains('ig-lb__stage'))) lbClose();
    });
    document.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      var k = e.key;
      if (k === 'Escape' || k === 'Esc') { lbClose(); return; }
      var rtl = docEl.dir === 'rtl';
      if (k === 'ArrowRight') { lbShow(lbIndex + (rtl ? -1 : 1)); e.preventDefault(); }
      else if (k === 'ArrowLeft') { lbShow(lbIndex + (rtl ? 1 : -1)); e.preventDefault(); }
      else if (k === 'Home') { lbShow(0); e.preventDefault(); }
      else if (k === 'End') { lbShow(INFOGRAPHICS.length - 1); e.preventDefault(); }
    });
    var tX = 0, tY = 0, tracking = false;
    lb.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1) { tracking = false; return; }
      tracking = true; tX = e.touches[0].clientX; tY = e.touches[0].clientY;
    }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (!tracking) return;
      tracking = false;
      var t = e.changedTouches && e.changedTouches[0];
      if (!t) return;
      var dx = t.clientX - tX, dy = t.clientY - tY;
      if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
      var rtl = docEl.dir === 'rtl';
      var forward = rtl ? dx > 0 : dx < 0;
      lbShow(lbIndex + (forward ? 1 : -1));
    }, { passive: true });
  }

  function applyLang(l) {
    LANG = (l === 'en') ? 'en' : 'ar';
    var c = COPY[LANG];
    docEl.lang = LANG;
    docEl.dir = (LANG === 'ar') ? 'rtl' : 'ltr';
    docEl.setAttribute('data-lang', LANG);
    i18nText.forEach(function (el) {
      el.textContent = (LANG === 'en') ? el.getAttribute('data-en') : el.getAttribute('data-ar');
    });
    i18nAria.forEach(function (el) {
      el.setAttribute('aria-label', (LANG === 'en') ? el.getAttribute('data-en-aria') : el.getAttribute('data-ar-aria'));
    });
    var t = document.getElementById('doc-title');
    if (t) t.textContent = c.title;
    var d = document.getElementById('doc-desc');
    if (d) d.setAttribute('content', c.desc);
    Array.prototype.forEach.call(document.querySelectorAll('.btn i'), function (i) { i.textContent = c.arrow; });
    var y = document.querySelector('.year');
    if (y) y.textContent = new Date().toLocaleDateString(LANG === 'en' ? 'en' : 'ar-EG', { year: 'numeric' });
    Array.prototype.forEach.call(document.querySelectorAll('.lang__opt'), function (s) {
      s.classList.toggle('is-on', s.getAttribute('data-opt') === LANG);
    });
    var lb = document.querySelector('.lang');
    if (lb) lb.setAttribute('aria-label', c.toggle);
    renderArticles();
    updateLbAlt();
    try { localStorage.setItem(LANG_KEY, LANG); } catch (e) {}
  }

  var langBtn = document.querySelector('.lang');
  if (langBtn) langBtn.addEventListener('click', function () { applyLang(LANG === 'ar' ? 'en' : 'ar'); });

  /* ---------------- reveal on scroll ---------------- */
  var io = null, revealReady = false;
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
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { onIn(e.target); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  }
  revealReady = true;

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
      pinLastLink();
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { if (s) nav.observe(s); });
  }

  var navEl = document.querySelector('.nav');

  /* the page bottom is as far as the last section can come, and it stops short
     of the middle band the observer watches: at the very bottom the last link wins */
  function pinLastLink() {
    var doc = document.documentElement;
    if ((window.innerHeight + (window.scrollY || 0)) < doc.scrollHeight - 40) return;
    var shown = links.filter(function (a) { return !a.hidden; });
    var last = shown[shown.length - 1];
    if (last) links.forEach(function (a) { a.classList.toggle('is-active', a === last); });
  }
  window.addEventListener('scroll', pinLastLink, { passive: true });
  window.addEventListener('resize', pinLastLink);

  /* the sticky bar's real height, so anchor jumps land below it */
  function setNavH() {
    if (navEl) document.documentElement.style.setProperty('--nav-h', navEl.offsetHeight + 'px');
  }
  setNavH();
  window.addEventListener('resize', setNavH);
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

  /* ---------------- dust field: perspective depth field ---------------- */
  var cv = document.querySelector('.dust');
  if (cv && !reduce && cv.getContext) {
    var ctx = cv.getContext('2d', { alpha: true });
    var mobile = window.innerWidth < 760;
    var dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.5);
    var W = 0, H = 0, cx = 0, cy = 0, ASPECT = 1;
    var FOCAL = (mobile ? 420 : 640) * dpr;   /* focal length, device px */
    var ZNEAR = 0.75, ZFAR = 4.4;             /* camera sits at z = 0 */
    var COUNT = mobile ? 78 : 225;
    var parts = [], rafId = 0, lastTs = 0, t = 0;

    /* pre-rendered soft sprites: the frame loop never blurs or builds strings */
    var GOLD = 'rgba(240,209,152,', BLUE = 'rgba(152,201,255,';
    function soft(color, size) {
      var c = document.createElement('canvas'), g, grd, r = size / 2;
      c.width = c.height = size;
      g = c.getContext('2d');
      grd = g.createRadialGradient(r, r, 0, r, r, r);
      grd.addColorStop(0, color + '1)');
      grd.addColorStop(0.32, color + '0.62)');
      grd.addColorStop(0.72, color + '0.18)');
      grd.addColorStop(1, color + '0)');
      g.fillStyle = grd;
      g.beginPath(); g.arc(r, r, r, 0, 6.2832); g.fill();
      return c;
    }
    /* bokeh disc for the nearest motes: soft body with a faint bright rim */
    function bokeh(color, size) {
      var c = document.createElement('canvas'), g, grd, r = size / 2;
      c.width = c.height = size;
      g = c.getContext('2d');
      grd = g.createRadialGradient(r, r, 0, r, r, r);
      grd.addColorStop(0, color + '0.34)');
      grd.addColorStop(0.45, color + '0.30)');
      grd.addColorStop(0.80, color + '0.32)');
      grd.addColorStop(1, color + '0)');
      g.fillStyle = grd;
      g.beginPath(); g.arc(r, r, r, 0, 6.2832); g.fill();
      return c;
    }
    /* 0 gold sharp, 1 gold soft, 2 gold bokeh, 3 blue sharp, 4 blue soft */
    var SPR = [soft(GOLD, 48), soft(GOLD, 96), bokeh(GOLD, 192), soft(BLUE, 48), soft(BLUE, 96)];

    function size() {
      W = cv.width = Math.round(window.innerWidth * dpr);
      H = cv.height = Math.round(window.innerHeight * dpr);
      cv.style.width = window.innerWidth + 'px';
      cv.style.height = window.innerHeight + 'px';
      cx = W / 2; cy = H / 2;
      ASPECT = W / H;
    }

    function spawn(p, far) {
      /* depth first, then a position inside the frame at that depth: with a
         perspective divide, a mote placed in a flat world box starts far
         outside the viewport when it is near the camera */
      p.z = far ? ZFAR * (0.72 + Math.random() * 0.28)
                : ZNEAR + Math.pow(Math.random(), 0.85) * (ZFAR - ZNEAR);
      var s0 = FOCAL / p.z;
      var mx = (W * 0.5 + 24 * dpr) / s0, my = (H * 0.5 + 24 * dpr) / s0;
      p.x = (Math.random() * 2 - 1) * mx;
      p.y = (Math.random() * 2 - 1) * my;
      p.r = 0.0045 + Math.pow(Math.random(), 1.8) * 0.012;  /* world radius: fine dust, the near ones read soft */
      /* drift is quoted on screen (px / s) and projected back through depth in
         the frame loop, so a far mote travels as far as a near one */
      var ang = Math.random() * 6.2832, sp = (9 + Math.random() * 11) * dpr;
      p.vsx = Math.cos(ang) * sp;
      p.vsy = Math.sin(ang) * sp;
      p.vk = 0.012 + Math.random() * 0.016;            /* approach rate, 1 / s (exponential in z) */
      p.a = 0.55 + Math.random() * 0.45;
      p.ph = Math.random() * 6.2832;
      p.tw = 0.5 + Math.random() * 1.6;                /* twinkle rate */
      p.blue = Math.random() < 0.16;                   /* a few cold motes */
      p._jump = true;                                  /* teleport: not motion */
      p._fade = far ? 0 : 1;                           /* recycled motes fade in */
      return p;
    }
    function seed() {
      parts = [];
      for (var i = 0; i < COUNT; i++) parts.push(spawn({}, false));
      /* a handful of very close motes: big soft bokeh that reads as foreground */
      for (var j = 0; j < (mobile ? 2 : 3); j++) {
        var b = spawn({}, false);
        b.z = ZNEAR + Math.random() * 0.55;
        var s1 = FOCAL / b.z;
        b.x = (Math.random() * 2 - 1) * (W * 0.5 + 24 * dpr) / s1;
        b.y = (Math.random() * 2 - 1) * (H * 0.5 + 24 * dpr) / s1;
        b.r = 0.013 + Math.random() * 0.009;
        b.a = 0.16 + Math.random() * 0.14;
        b.vk *= 0.4;
        parts.push(b);
      }
    }

    /* scroll: smoothed velocity -> saturating flow with a hard speed cap */
    var scrollY = window.pageYOffset || 0, lastScrollY = scrollY;
    var scrollVel = 0;        /* low-passed scroll speed, px/s */
    var flowVel = 0;          /* mote drift speed at the reference depth, px/s */
    var flowPx = 0;           /* accumulated drift at the reference depth, px */
    var REF_Z = 1.5;          /* depth the flow speed is quoted at */
    var MAX_FLOW = 50;        /* hard cap on flow speed, px/s (about the nearest motes' own drift) */
    var MAX_DISP = 28;        /* hard cap on drift offset, px */
    window.addEventListener('scroll', function () {
      scrollY = window.pageYOffset || 0;
    }, { passive: true });

    /* cursor: the camera slides a little; nearer layers move more */
    var camX = 0, camY = 0, camTX = 0, camTY = 0;
    if (!mobile) {
      window.addEventListener('pointermove', function (e) {
        camTX = (e.clientX / window.innerWidth - 0.5) * 0.30;
        camTY = (e.clientY / window.innerHeight - 0.5) * 0.30;
      }, { passive: true });
    }

    var frames = 0, fpsAcc = 0, fps = 0;
    window.__dust = {
      fps: 0, frames: 0, count: COUNT, mobile: mobile, dpr: dpr,
      peakMoteSpeed: 0, peakFlowSpeed: 0, peakDisp: 0, peakScrollSpeed: 0, maxFlow: MAX_FLOW,
      resetPeak: function () {
        window.__dust.peakMoteSpeed = 0; window.__dust.peakFlowSpeed = 0;
        window.__dust.peakDisp = 0; window.__dust.peakScrollSpeed = 0;
      }
    };

    function frame(ts) {
      rafId = requestAnimationFrame(frame);
      if (!lastTs) { lastTs = ts; return; }
      var dtRaw = (ts - lastTs) / 1000;
      lastTs = ts;
      var dt = dtRaw > 0.05 ? 0.05 : dtRaw;
      t += dt;

      /* measured frame rate, reported through window.__dust */
      frames++; fpsAcc += dtRaw;
      if (fpsAcc >= 0.5) { fps = frames / fpsAcc; window.__dust.fps = Math.round(fps * 10) / 10; frames = 0; fpsAcc = 0; }
      window.__dust.frames++;

      /* scroll flow: low-pass the input, saturate the map, cap the speed, decay fast */
      var d = scrollY - lastScrollY;
      lastScrollY = scrollY;
      var instVel = d / (dtRaw > 0.001 ? dtRaw : 0.001);
      scrollVel += (instVel - scrollVel) * (dt * 12 > 1 ? 1 : dt * 12);
      var absVel = scrollVel < 0 ? -scrollVel : scrollVel;
      if (absVel > window.__dust.peakScrollSpeed) window.__dust.peakScrollSpeed = Math.round(absVel);
      var tgt = MAX_FLOW * Math.tanh(scrollVel * 0.0035);    /* saturates well before the cap */
      flowVel += (tgt - flowVel) * (dt * 14 > 1 ? 1 : dt * 14);
      if (flowVel > MAX_FLOW) flowVel = MAX_FLOW; else if (flowVel < -MAX_FLOW) flowVel = -MAX_FLOW;
      flowPx += flowVel * dt;
      flowPx *= Math.exp(-dt / 0.18);                        /* burst dies in a few hundred ms */
      if (flowPx > MAX_DISP) flowPx = MAX_DISP; else if (flowPx < -MAX_DISP) flowPx = -MAX_DISP;
      var af = flowVel < 0 ? -flowVel : flowVel;
      if (af > window.__dust.peakFlowSpeed) window.__dust.peakFlowSpeed = Math.round(af);
      var ad = flowPx < 0 ? -flowPx : flowPx;
      if (ad > window.__dust.peakDisp) window.__dust.peakDisp = Math.round(ad);

      camX += (camTX - camX) * (dt * 4 > 1 ? 1 : dt * 4);
      camY += (camTY - camY) * (dt * 4 > 1 ? 1 : dt * 4);

      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';

      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.z -= p.vk * p.z * dt;                               /* gentle, never-ending approach */
        if (p.z < ZNEAR) { spawn(p, true); }

        var s = FOCAL / p.z;                                  /* px per world unit */
        var par = REF_Z / p.z;                                /* nearer layers drift more */
        if (par > 1.45) par = 1.45; else if (par < 0.55) par = 0.55;
        /* screen drift held constant through depth; x / y are world units */
        p.x += (p.vsx * par) * dt * p.z / FOCAL;
        p.y += (p.vsy * par) * dt * p.z / FOCAL;

        var sx = cx + (p.x - camX) * s;
        var sy = cy + (p.y - camY) * s + flowPx * par;
        /* the perspective divide always pushes outward, so a mote that leaves the
           frame would only sit outside it: recycle it as fresh dust instead */
        if (sx < -8 || sx > W + 8 || sy < -8 || sy > H + 8) {
          spawn(p, false);
          p._fade = 0;
          s = FOCAL / p.z;
          par = REF_Z / p.z;
          if (par > 1.45) par = 1.45; else if (par < 0.55) par = 0.55;
          sx = cx + (p.x - camX) * s;
          sy = cy + (p.y - camY) * s + flowPx * par;
          p._jump = true;
        }
        if (p._fade < 1) { p._fade += dt * 2; if (p._fade > 1) p._fade = 1; }
        if (p._sy !== undefined && !p._jump) {
          var mv = (sy - p._sy) / dt;
          if (mv < 0) mv = -mv;
          if (mv > window.__dust.peakMoteSpeed) window.__dust.peakMoteSpeed = Math.round(mv);
        }
        p._jump = false;
        p._sy = sy;
        var sr = p.r * s;                                     /* screen radius, px */
        if (sr < 0.35) continue;

        var idx = p.blue ? 3 : 0;
        var dia;
        if (sr > 15) { idx = p.blue ? 4 : 2; dia = sr * 2.2; }        /* nearest: soft bokeh speck */
        else if (sr > 4) { idx = p.blue ? 4 : 1; dia = sr * 2.6; }    /* mid: soft */
        else { dia = sr * 3.0; }                                     /* far: small point */

        var zt = (p.z - ZNEAR) / (ZFAR - ZNEAR);              /* 0 near .. 1 far */
        var inv = 1 - zt;
        var a = p.a * (0.10 + 0.90 * inv * Math.sqrt(inv));
        a *= 0.74 + 0.26 * Math.sin(t * p.tw + p.ph);
        if (p._fade < 1) a *= p._fade;
        if (a < 0.012) continue;
        if (a > 1) a = 1;
        ctx.globalAlpha = a;
        ctx.drawImage(SPR[idx], sx - dia * 0.5, sy - dia * 0.5, dia, dia);
      }
      ctx.globalAlpha = 1;
    }

    size(); seed();
    rafId = requestAnimationFrame(frame);
    var rt = 0;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () {
        var wasMobile = mobile;
        mobile = window.innerWidth < 760;
        dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.5);
        FOCAL = (mobile ? 420 : 640) * dpr;
        COUNT = mobile ? 78 : 225;
        size();
        if (wasMobile !== mobile) seed();
        window.__dust.count = COUNT;
      }, 180);
    });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { cancelAnimationFrame(rafId); }
      else { lastTs = 0; rafId = requestAnimationFrame(frame); }
    });
  }

  /* ---------------- start ---------------- */
  applyLang(LANG);
})();

/* mobile menu */
(function () {
  var nav = document.querySelector('.nav');
  var btn = document.querySelector('.menu-btn');
  if (!nav || !btn) return;
  var menuY = 0;
  function set(open) {
    if (open && !nav.classList.contains('is-open')) menuY = window.scrollY || window.pageYOffset || 0;
    nav.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', String(open));
    document.documentElement.style.setProperty('--nav-h', nav.offsetHeight + 'px');
    document.documentElement.classList.toggle('menu-lock', open);
    if (!open) { try { window.scrollTo(0, menuY); } catch (e) {} }
  }
  btn.addEventListener('click', function () { set(!nav.classList.contains('is-open')); });
  document.addEventListener('click', function (e) {
    if (!nav.contains(e.target) || e.target.closest('.links a')) set(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { set(false); btn.focus(); }
  });
})();
