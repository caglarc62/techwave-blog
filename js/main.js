/* =================================================================
   TechWave — main.js
   ================================================================= */

(function () {
  'use strict';

  /* ---------- Tema ----------
     STORAGE_KEY v2: eski anahtar ('teknoblog-theme') eski temanin otomatik
     'light' kaydini tasiyordu ve herkesi acik modda kilitliyordu. Yeni
     anahtarla birlikte varsayilan koyu; kullanici sonrasinda serbestce
     degistirebilir. */
  const STORAGE_KEY = 'teknoblog-theme-v2';
  const toggle = document.querySelector('.theme-toggle');
  const html = document.documentElement;

  function setTheme(theme) {
    html.setAttribute('data-theme', theme);
    localStorage.setItem(STORAGE_KEY, theme);
    if (toggle) toggle.textContent = theme === 'dark' ? '☀️' : '🌙';
  }

  setTheme(localStorage.getItem(STORAGE_KEY) || 'dark');

  if (toggle) {
    toggle.addEventListener('click', function () {
      setTheme(html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    });
  }

  /* ---------- Mobil Menü ---------- */
  const menuBtn = document.querySelector('.mobile-menu-btn');
  const nav = document.querySelector('nav');

  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      nav.classList.toggle('active');
      menuBtn.textContent = nav.classList.contains('active') ? '✕' : '☰';
    });
  }

  /* ---------- Aktif Sayfa ---------- */
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('nav a').forEach(function (link) {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });

  /* ---------- Reklam Slotlari (AdSense Yerlesimi) ----------
     AdSense onayi oncesi KAPALI: bos "Reklam Alani" kutulari politika
     incelemesinde "reklam icin yapilmis site" izlenimi verir. Onay sonrasi
     gercek AdSense kodlari buraya eklenecek. */
  function insertAdSlots() {
    return;
  }

  /* ---------- Okuma Süresi ---------- */
  function calcReadTime() {
    var el = document.querySelector('.read-time');
    if (!el) return;
    var content = document.querySelector('.article-content');
    if (!content) return;
    var words = content.textContent.split(/\s+/).length;
    var mins = Math.ceil(words / 200);
    el.textContent = mins + ' dk okuma';
  }

  /* ---------- scroll ---------- */
  function onScroll() {
    var header = document.querySelector('.site-header');
    if (!header) return;
    if (window.scrollY > 50) {
      header.style.boxShadow = '0 2px 12px rgba(0,0,0,.06)';
    } else {
      header.style.boxShadow = 'none';
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- İletişim Formu ---------- */

  /* ---------- Arama ---------- */
  var inArticles = location.pathname.indexOf('/articles/') !== -1;
  var PATH = inArticles ? '../' : '';
  var indexData = null;
  var indexLoading = false;

  function normalize(s) {
    return (s || '').toLowerCase()
      .replace(/ı/g, 'i').replace(/İ/g, 'i').replace(/ş/g, 's')
      .replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ö/g, 'o')
      .replace(/ç/g, 'c').replace(/â/g, 'a').replace(/î/g, 'i')
      .replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function loadIndex() {
    if (indexData || indexLoading) return Promise.resolve(indexData);
    indexLoading = true;
    return fetch(PATH + 'search-index.json')
      .then(function (r) { return r.json(); })
      .then(function (d) { indexData = d; indexLoading = false; return d; })
      .catch(function () { indexLoading = false; return null; });
  }

  function runSearch(q) {
    var nq = normalize(q);
    if (!nq || !indexData) return [];
    var words = nq.split(' ');
    var results = [];
    indexData.forEach(function (it) {
      var t = normalize(it.t), h = normalize(it.h), e = normalize(it.e),
          x = normalize(it.x), c = normalize(it.c);
      var score = 0, all = true;
      words.forEach(function (w) {
        var hit = false;
        if (t.indexOf(w) !== -1) { score += t.indexOf(w) === 0 ? 12 : 8; hit = true; }
        if (c.indexOf(w) !== -1) { score += 5; hit = true; }
        if (h.indexOf(w) !== -1) { score += 4; hit = true; }
        if (e.indexOf(w) !== -1) { score += 3; hit = true; }
        if (x.indexOf(w) !== -1) { score += 1; hit = true; }
        if (!hit) all = false;
      });
      if (all && score > 0) results.push({ it: it, score: score });
    });
    results.sort(function (a, b) { return b.score - a.score; });
    return results.slice(0, 10).map(function (r) { return r.it; });
  }

  function initSearch() {
    var header = document.querySelector('.header-inner');
    if (!header) return;

    var btn = document.createElement('button');
    btn.className = 'search-open-btn';
    btn.setAttribute('aria-label', 'Ara');
    btn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.5" y2="16.5"/></svg><span class="search-btn-text">Ara</span>';
    var menuBtn = header.querySelector('.mobile-menu-btn');
    header.insertBefore(btn, menuBtn || null);

    var box = document.createElement('div');
    box.className = 'search-overlay';
    box.innerHTML =
      '<div class="search-panel">' +
      '  <div class="search-input-wrap">' +
      '    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.5" y2="16.5"/></svg>' +
      '    <input type="search" class="search-input" placeholder="Makalelerde ara... (Ctrl + K)" autocomplete="off">' +
      '    <button class="search-close" aria-label="Kapat">✕</button>' +
      '  </div>' +
      '  <div class="search-results"></div>' +
      '</div>';
    document.body.appendChild(box);

    var input = box.querySelector('.search-input');
    var resultsEl = box.querySelector('.search-results');

    function open() {
      box.classList.add('active');
      input.focus();
      loadIndex();
    }
    function close() {
      box.classList.remove('active');
      input.value = '';
      resultsEl.innerHTML = '';
    }

    btn.addEventListener('click', open);
    box.querySelector('.search-close').addEventListener('click', close);
    box.addEventListener('click', function (e) { if (e.target === box) close(); });

    input.addEventListener('input', function () {
      var q = input.value.trim();
      if (!q) { resultsEl.innerHTML = ''; return; }
      loadIndex().then(function () {
        var res = runSearch(q);
        if (!res.length) {
          resultsEl.innerHTML = '<div class="search-empty">Sonuç bulunamadı</div>';
          return;
        }
        resultsEl.innerHTML = res.map(function (it) {
          return '<a class="search-item" href="' + PATH + 'articles/' + it.s + '.html">' +
            '<span class="search-item-cat">' + it.c + '</span>' +
            '<span class="search-item-title">' + it.t + '</span>' +
            (it.e ? '<span class="search-item-ex">' + it.e + '</span>' : '') +
            '</a>';
        }).join('');
      });
    });

    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        open();
      } else if (e.key === 'Escape') {
        close();
      }
    });
  }

  /* ---------- Ana sayfa öne çıkan yazı vitrini ---------- */
  function initFeaturedHero() {
    var root=document.querySelector('.hero-showcase'); if(!root)return;
    var slides=Array.prototype.slice.call(root.querySelectorAll('[data-feature-slide]'));
    var picks=Array.prototype.slice.call(root.querySelectorAll('[data-feature-pick]'));
    var previous=root.querySelector('[data-feature-prev]'),next=root.querySelector('[data-feature-next]'),pauseButton=root.querySelector('.hero-pause');
    // Keep the newest article's cover visible on first load; visitors can start rotation manually.
    var reduced=window.matchMedia('(prefers-reduced-motion: reduce)'),active=0,paused=true,timer=null;
    function show(i){active=(i+slides.length)%slides.length;slides.forEach(function(s,n){var on=n===active;s.classList.toggle('is-active',on);s.setAttribute('aria-hidden',on?'false':'true')});picks.forEach(function(b,n){var on=n===active;b.classList.toggle('is-active',on);b.setAttribute('aria-current',on?'true':'false')})}
    function stop(){if(timer)window.clearInterval(timer);timer=null}
    function start(){stop();if(paused||reduced.matches||document.hidden||slides.length<2)return;timer=window.setInterval(function(){show(active+1)},7000)}
    picks.forEach(function(b){b.addEventListener('click',function(){show(Number(b.getAttribute('data-feature-pick')));start()})});
    if(previous)previous.addEventListener('click',function(){show(active-1);start()});if(next)next.addEventListener('click',function(){show(active+1);start()});
    if(pauseButton){pauseButton.setAttribute('aria-label','Otomatik geçişi başlat');pauseButton.title='Otomatik geçişi başlat';pauseButton.querySelector('span').textContent='▶';pauseButton.addEventListener('click',function(){paused=!paused;pauseButton.setAttribute('aria-label',paused?'Otomatik geçişi başlat':'Otomatik geçişi durdur');pauseButton.title=paused?'Otomatik geçişi başlat':'Otomatik geçişi durdur';pauseButton.querySelector('span').textContent=paused?'▶':'Ⅱ';start()})}
    root.addEventListener('mouseenter',stop);root.addEventListener('mouseleave',start);root.addEventListener('focusin',stop);root.addEventListener('focusout',function(e){if(!root.contains(e.relatedTarget))start()});document.addEventListener('visibilitychange',start);
    if(reduced.addEventListener)reduced.addEventListener('change',function(){paused=reduced.matches;start()});show(0);start();
  }
  initFeaturedHero();
  initSearch();

  /* ---------- Paylaş Butonları ---------- */
  function initShare() {
    var content = document.querySelector('.article-content');
    if (!content) return;

    var url = encodeURIComponent(location.href);
    var title = encodeURIComponent(document.title);
    var bar = document.createElement('div');
    bar.className = 'share-bar';
    bar.innerHTML =
      '<span class="share-label">Bu makaleyi paylaş:</span>' +
      '<a class="share-btn share-x" href="https://twitter.com/intent/tweet?url=' + url + '&text=' + title + '" target="_blank" rel="noopener">𝕏 Twitter</a>' +
      '<a class="share-btn share-wa" href="https://wa.me/?text=' + title + '%20' + url + '" target="_blank" rel="noopener">WhatsApp</a>' +
      '<a class="share-btn share-tg" href="https://t.me/share/url?url=' + url + '&text=' + title + '" target="_blank" rel="noopener">Telegram</a>' +
      '<a class="share-btn share-fb" href="https://www.facebook.com/sharer/sharer.php?u=' + url + '" target="_blank" rel="noopener">Facebook</a>' +
      '<button class="share-btn share-copy" type="button">🔗 Bağlantıyı kopyala</button>';

    var authorBox = content.querySelector('.author-box');
    if (authorBox) {
      content.insertBefore(bar, authorBox);
    } else {
      content.appendChild(bar);
    }

    var copyBtn = bar.querySelector('.share-copy');
    copyBtn.addEventListener('click', function () {
      var done = function () {
        copyBtn.textContent = '✅ Kopyalandı!';
        setTimeout(function () {
          copyBtn.innerHTML = '🔗 Bağlantıyı kopyala';
        }, 2000);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(location.href).then(done);
      } else {
        var ta = document.createElement('textarea');
        ta.value = location.href;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        done();
      }
    });
  }

  initShare();

  /* ---------- X Takip Butonu ---------- */
  function initFollowX() {
    var content = document.querySelector('.article-content');
    if (!content) return;
    var authorBox = content.querySelector('.author-box');
    if (!authorBox) return;

    var btn = document.createElement('div');
    btn.className = 'follow-x';
    btn.innerHTML =
      '<a href="https://x.com/blogTechWave" target="_blank" rel="noopener">' +
      '<span class="follow-x-logo">&#120143;</span>' +
      '<span class="follow-x-text"><strong>TechWave\'i X\'te takip et</strong>' +
      '<small>Günlük teknoloji ve yapay zeka içerikleri için @blogTechWave</small></span>' +
      '<span class="follow-x-cta">Takip et</span></a>';
    authorBox.parentNode.insertBefore(btn, authorBox.nextSibling);
  }

  initFollowX();

  /* ---------- Yorumlar (giscus) ---------- */
  function initComments() {
    var content = document.querySelector('.article-content');
    if (!content) return;

    var wrap = document.createElement('div');
    wrap.className = 'comments-box';
    wrap.innerHTML = '<h3 class="comments-title">💬 Yorumlar</h3><div class="giscus"></div>';
    content.appendChild(wrap);

    var s = document.createElement('script');
    s.src = 'https://giscus.app/client.js';
    s.setAttribute('data-repo', 'caglarc62/techwave-blog');
    s.setAttribute('data-repo-id', 'R_kgDOURcC4g');
    s.setAttribute('data-category', 'General');
    s.setAttribute('data-category-id', 'DIC_kwDOURcC4s4DGlkL');
    s.setAttribute('data-mapping', 'pathname');
    s.setAttribute('data-strict', '0');
    s.setAttribute('data-reactions-enabled', '1');
    s.setAttribute('data-emit-metadata', '0');
    s.setAttribute('data-input-position', 'bottom');
    s.setAttribute('data-theme', 'preferred_color_scheme');
    s.setAttribute('data-lang', 'tr');
    s.setAttribute('data-loading', 'lazy');
    s.crossOrigin = 'anonymous';
    s.async = true;
    wrap.appendChild(s);
  }

  initComments();

  /* ---------- Son Yazılar (kenar widget) ----------
     popular.json yerine deploy edilen küçük latest.json kullanılır;
     her sayfada 404 hatası üretmez. Yeni yazı sonrası adsense_fix.py
     tekrar çalıştırılarak latest.json tazelenir. */
  function initPopular() {
    var list = document.querySelector('.popular-list');
    if (!list) return;

    fetch(PATH + 'latest.json')
      .then(function (r) { if (!r.ok) throw new Error('latest'); return r.json(); })
      .then(function (items) {
        if (!items || !items.length) return;
        list.innerHTML = items.map(function (it, i) {
          return '<li><a href="' + PATH + 'articles/' + it.s + '.html">' +
            '<span class="popular-num">' + (i + 1) + '</span>' +
            '<span class="popular-body"><span class="popular-t">' + it.t + '</span>' +
            '<span class="popular-v">' + (it.d || '') + '</span></span></a></li>';
        }).join('');
      })
      .catch(function () {});
  }

  initPopular();

  /* ---------- Çerez tercihleri ----------
     Analitik ve reklam etiketleri yalnızca ilgili tercih kaydedildikten sonra yüklenir.
     Tercih anahtarı sürümlüdür; eski "Tamam" bildirimi açık rıza sayılmaz. */
  function initCookieNotice() {
    var consentKey = 'tw-consent-v1';
    var saved = null;
    try { saved = JSON.parse(localStorage.getItem(consentKey) || 'null'); } catch (e) {}

    function loadAnalytics() {
      if (window.__twMetricaLoaded) return;
      window.__twMetricaLoaded = true;
      window.ym = window.ym || function () { (window.ym.a = window.ym.a || []).push(arguments); };
      window.ym.l = window.ym.l || Date.now();
      var script = document.createElement('script');
      script.async = true;
      script.src = 'https://mc.yandex.ru/metrika/tag.js?id=112858721';
      document.head.appendChild(script);
      window.ym(112858721, 'init', {
        ssr: true, webvisor: false, clickmap: true, ecommerce: 'dataLayer',
        referrer: document.referrer, url: location.href,
        accurateTrackBounce: true, trackLinks: true
      });
    }

    function loadAds() {
      if (window.__twAdsLoaded) return;
      window.__twAdsLoaded = true;
      var script = document.createElement('script');
      script.async = true;
      script.crossOrigin = 'anonymous';
      script.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-3459052960619900';
      document.head.appendChild(script);
    }

    function applyPreferences(prefs) {
      if (prefs.analytics === true) loadAnalytics();
      if (prefs.ads === true) loadAds();
    }

    function savePreferences(analytics, ads) {
      var prefs = { version: 1, necessary: true, analytics: !!analytics, ads: !!ads, savedAt: new Date().toISOString() };
      try { localStorage.setItem(consentKey, JSON.stringify(prefs)); } catch (e) {}
      var wasRevoked = !!(saved && ((saved.analytics && !prefs.analytics) || (saved.ads && !prefs.ads)));
      saved = prefs;
      if (wasRevoked) {
        location.reload();
        return;
      }
      applyPreferences(prefs);
      render(false);
    }

    function render(show) {
      var existing = document.querySelector('.cookie-notice');
      if (existing) existing.remove();
      if (!show) return;

      var bar = document.createElement('section');
      bar.className = 'cookie-notice';
      bar.setAttribute('aria-label', 'Gizlilik ve çerez tercihleri');
      bar.innerHTML =
        '<div class="cookie-copy"><strong>Gizlilik tercihlerin</strong>' +
        '<p>Gerekli site işlevleri her zaman açıktır. Analitik ve reklam etiketlerini seçimin olmadan yüklemeyiz. ' +
        '<a href="' + PATH + 'gizlilik-politikasi.html">Gizlilik Politikası</a></p></div>' +
        '<div class="cookie-options">' +
        '<label><input type="checkbox" checked disabled> Gerekli</label>' +
        '<label><input type="checkbox" class="cookie-analytics"> Analitik</label>' +
        '<label><input type="checkbox" class="cookie-ads"> Reklam</label></div>' +
        '<div class="cookie-actions">' +
        '<button type="button" class="cookie-accept">Tümünü kabul et</button>' +
        '<button type="button" class="cookie-save">Seçimi kaydet</button>' +
        '<button type="button" class="cookie-reject">Yalnızca gerekli</button></div>';
      document.body.appendChild(bar);
      if (saved) {
        bar.querySelector('.cookie-analytics').checked = saved.analytics === true;
        bar.querySelector('.cookie-ads').checked = saved.ads === true;
      }
      bar.querySelector('.cookie-accept').addEventListener('click', function () { savePreferences(true, true); });
      bar.querySelector('.cookie-reject').addEventListener('click', function () { savePreferences(false, false); });
      bar.querySelector('.cookie-save').addEventListener('click', function () {
        savePreferences(bar.querySelector('.cookie-analytics').checked, bar.querySelector('.cookie-ads').checked);
      });
    }

    var footerLinks = document.querySelector('.site-footer .footer-links');
    var footerNav = document.querySelector('.site-footer nav');
    var footerTarget = footerLinks || footerNav;
    if (footerTarget && !footerTarget.querySelector('[data-cookie-settings]')) {
      var link = document.createElement('a');
      link.href = '#cookie-preferences';
      link.textContent = 'Çerez tercihleri';
      link.setAttribute('data-cookie-settings', 'true');
      link.addEventListener('click', function (event) {
        event.preventDefault();
        render(true);
        var analytics = document.querySelector('.cookie-analytics');
        if (analytics) analytics.focus();
      });
      if (footerLinks) {
        var item = document.createElement('li');
        item.appendChild(link);
        footerLinks.appendChild(item);
      } else {
        footerNav.appendChild(link);
      }
    }

    if (saved && saved.version !== 1) saved = null;
    applyPreferences(saved || {});
    render(!saved);
  }

  initCookieNotice();

  /* ---------- Scroll Reveal (Neon Dark v3) ----------
     JS html'e tw-anim ekler; CSS yalnizca o durumda animasyon uygular,
     boylece JS olmayan ziyaretci icerigi kaybetmez.
     Guvenlik: bastan gorunen ogeler aninda acilir (observer'a bagli kalmaz),
     observer tetiklenmezse 3 sn sonunda gorunur alan acilir. */
  function initReveal() {
    if (!('IntersectionObserver' in window)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.documentElement.classList.add('tw-anim');

    var targets = document.querySelectorAll(
      '.card, .catalog-card, .related-card, .sidebar-widget, .popular-widget, ' +
      '.author-box, .related-posts, .follow-x, .comments-box, .site-page section'
    );
    var vh = window.innerHeight || document.documentElement.clientHeight;
    var pending = [];

    Array.prototype.forEach.call(targets, function (el, i) {
      el.classList.add('tw-reveal');
      el.style.setProperty('--d', (Math.min(i % 6, 5) * 70) + 'ms');
      var rect = el.getBoundingClientRect();
      if (rect.top < vh * 0.92 && rect.bottom > 0) {
        el.classList.add('tw-in');
      } else {
        pending.push(el);
      }
    });

    if (!pending.length) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('tw-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -7% 0px', threshold: 0.06 });
    pending.forEach(function (el) { io.observe(el); });

    // Observer hic tetiklenmezse gorunur alani garantiye al
    setTimeout(function () {
      pending.forEach(function (el) {
        if (el.classList.contains('tw-in')) return;
        var rect = el.getBoundingClientRect();
        if (rect.top < vh * 0.92 && rect.bottom > 0) el.classList.add('tw-in');
      });
    }, 3000);
  }

  initReveal();

  /* ---------- Başlat ---------- */
  insertAdSlots();
  calcReadTime();
})();
