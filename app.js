/* =====================================================================
   IKONA — APLIKACIONI KRYESOR
   Ngarkimi, navigimi, prezantimi me scroll, eksploruesi i kateve,
   rezervimi dhe lidhjet e kontaktit.
   ===================================================================== */
(function () {
  var U = IKONA.U, $ = U.$, $$ = U.$$, el = U.el;
  var App = {};
  IKONA.App = App;

  var hero, progress = 0, ticking = false;

  /* ---------------- Ngarkimi ---------------- */
  var loaderBar;
  function setLoad(p) { if (loaderBar) loaderBar.style.width = Math.round(p * 100) + '%'; }
  function finishLoading() {
    setLoad(1);
    setTimeout(function () { document.body.classList.remove('is-loading'); }, 350);
  }

  /* ---------------- Fillimi ---------------- */
  document.addEventListener('DOMContentLoaded', function () {
    loaderBar = $('#loader-progress');
    setLoad(0.25);
    hero = $('#home');

    initContacts();
    IKONA.Listings.init();
    setLoad(0.45);
    initNav();
    initHero();
    initExplorer();
    initBooking();
    initTourButtons();
    initRouter();
    $('#year').textContent = new Date().getFullYear();

    var safety = setTimeout(finishLoading, 4500);
    if (document.readyState === 'complete') { clearTimeout(safety); finishLoading(); }
    else window.addEventListener('load', function () { clearTimeout(safety); finishLoading(); });
  });

  /* ---------------- Kontaktet ---------------- */
  function initContacts() {
    var c = IKONA.config;
    $$('.js-phone').forEach(function (a) { a.href = U.phoneHref(); a.textContent = c.phone; });
    $$('.js-phone-text').forEach(function (s) { s.textContent = c.phone; });
    $$('.js-whatsapp').forEach(function (a) {
      a.href = U.waLink('Përshëndetje IKONA REAL ESTATE, dua informacion për një pronë.');
    });
    $$('.js-instagram').forEach(function (a) { a.href = 'https://instagram.com/' + c.instagram; a.textContent = '@' + c.instagram; });
    $$('.js-city').forEach(function (p) { p.textContent = c.city; });
    var props = IKONA.properties.filter(function (p) { return p.project === 'blocks-tirana' && p.status === 'available'; }).length;
    ['#free-count', '#proj-free'].forEach(function (s) { var n = $(s); if (n) n.textContent = props; });
  }

  /* ---------------- Navigimi ---------------- */
  function initNav() {
    var nav = $('#nav'), burger = $('#nav-burger'), links = $('#nav-links');
    burger.addEventListener('click', function () {
      var open = burger.getAttribute('aria-expanded') !== 'true';
      burger.setAttribute('aria-expanded', open);
      links.classList.toggle('is-open', open);
      document.body.classList.toggle('is-locked', open);
    });
    $$('a', links).forEach(function (a) {
      a.addEventListener('click', function () {
        burger.setAttribute('aria-expanded', 'false');
        links.classList.remove('is-open');
        document.body.classList.remove('is-locked');
      });
    });

    function onScroll() {
      var heroEnd = hero.offsetTop + hero.offsetHeight - window.innerHeight;
      nav.classList.toggle('is-solid', window.scrollY > heroEnd - 10);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if ('IntersectionObserver' in window) {
      var map = {};
      $$('a', links).forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting && map[e.target.id]) {
            $$('a', links).forEach(function (a) { a.classList.remove('is-current'); });
            map[e.target.id].classList.add('is-current');
          }
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      $$('main > section[id]').forEach(function (s) { io.observe(s); });
      new IntersectionObserver(function (e) { document.body.classList.toggle('contact-visible', e[0].isIntersecting); }, { threshold: 0.25 })
        .observe($('#kontakt'));
    }
  }

  /* ---------------- Kreu: prezantimi me scroll ---------------- */
  function initHero() {
    proj = IKONA.projects[0];
    IKONA.Hero.init({
      floorStats: function (f) {
        var u = unitsOn(f);
        return { total: u.length, free: u.filter(function (p) { return p.status === 'available'; }).length };
      },
      onSelectFloor: function (f) { selectFloor(f); }
    });
    setLoad(0.8);
    window.addEventListener('scroll', requestTick, { passive: true });
    window.addEventListener('resize', requestTick);
    update();
  }

  function requestTick() {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }

  function update() {
    ticking = false;
    var rect = hero.getBoundingClientRect();
    var span = hero.offsetHeight - window.innerHeight;
    progress = U.clamp(-rect.top / span, 0, 1);
    hero.style.setProperty('--p', progress.toFixed(4));
    IKONA.Hero.setProgress(progress);

    var explore = progress >= 0.68;
    hero.classList.toggle('is-explore', explore);
    document.body.classList.toggle('hero-explore', explore && rect.bottom > window.innerHeight * 0.5);
    document.body.classList.toggle('hero-active', rect.bottom > window.innerHeight * 0.5);
    $('#scroll-cue').style.opacity = progress < 0.04 ? 1 : 0;
    if (!explore) { $('#unit-card').hidden = true; hero.classList.remove('has-unit'); }

    $$('.chapter').forEach(function (c, i, all) {
      var from = parseFloat(c.getAttribute('data-from')), to = parseFloat(c.getAttribute('data-to'));
      var fadeIn = i === 0 ? 1 : U.smooth((progress - from) / 0.06);
      var fadeOut = i === all.length - 1 ? 1 : 1 - U.smooth((progress - (to - 0.06)) / 0.06);
      var o = Math.max(0, Math.min(fadeIn, fadeOut));
      c.style.setProperty('--o', o.toFixed(3));
      c.classList.toggle('is-visible', o > 0.02);
    });
  }

  /* ---------------- Eksploruesi i kateve ---------------- */
  var proj, selFloor = null;
  function initExplorer() {
    var list = $('#floor-list');
    for (var f = proj.floors; f >= 1; f--) {
      var units = unitsOn(f);
      var free = units.filter(function (p) { return p.status === 'available'; }).length;
      list.appendChild(el('li', {}, [el('button', {
        type: 'button', class: 'floor-btn', 'data-floor': f,
        onclick: (function (fl) { return function () { selectFloor(fl); }; })(f)
      }, [el('b', { text: U.floorLabel(f) }), el('small', { class: free ? '' : 'none', text: free ? free + ' të lira' : 'Të shitura' })])]));
    }
    $('#unit-back').addEventListener('click', function () {
      selFloor = null;
      $('#unit-panel').hidden = true; $('#floor-list').hidden = false; $('#unit-card').hidden = true; hero.classList.remove('has-unit');
      $$('.floor-btn').forEach(function (b) { b.classList.remove('is-active'); });
      IKONA.Hero.clearSelection();
    });
    $('#unit-card-close').addEventListener('click', function () { $('#unit-card').hidden = true; hero.classList.remove('has-unit'); });
    $('#uc-details').addEventListener('click', function () { location.hash = 'prona/' + $('#unit-card').getAttribute('data-code'); });
    $('#uc-tour').addEventListener('click', function () { IKONA.Tour.open(IKONA.Listings.get($('#unit-card').getAttribute('data-code'))); });
  }

  function unitsOn(f) {
    return IKONA.properties.filter(function (p) { return p.project === proj.id && p.floor === f; })
      .sort(function (a, b) { return a.unit - b.unit; });
  }

  function selectFloor(f, keepUnit) {
    selFloor = f;
    $$('.floor-btn').forEach(function (b) { b.classList.toggle('is-active', +b.getAttribute('data-floor') === f); });
    $('#floor-list').hidden = true;
    $('#unit-panel').hidden = false;
    $('#unit-panel-floor').textContent = U.floorLabel(f) + ' nga ' + proj.floors;
    var ul = $('#unit-list'); ul.innerHTML = '';
    unitsOn(f).forEach(function (p) {
      ul.appendChild(el('li', {}, [el('button', {
        type: 'button', class: 'unit-btn' + (p.status === 'sold' ? ' is-sold' : ''), 'data-code': p.code,
        onclick: function () { selectUnit(p.code); }
      }, [
        el('span', { class: 'u-code', text: p.code }),
        el('span', { class: 'status status-' + p.status, text: U.statusLabel(p.status) }),
        el('span', { class: 'u-meta', text: p.type + ', ' + p.net + ' m² neto' })
      ])]));
    });
    if (!keepUnit) { $('#unit-card').hidden = true; hero.classList.remove('has-unit'); IKONA.Hero.focusFloor(f); }
  }

  function selectUnit(code) {
    var p = IKONA.Listings.get(code);
    if (!p) return;
    if (selFloor !== p.floor) selectFloor(p.floor, true);
    $$('.unit-btn').forEach(function (b) { b.classList.toggle('is-active', b.getAttribute('data-code') === code); });
    IKONA.Hero.focusUnit(code);
    var card = $('#unit-card');
    card.setAttribute('data-code', code);
    $('#uc-code').textContent = code;
    $('#uc-meta').textContent = p.type + ', ' + p.net + ' m² neto / ' + p.gross + ' m² bruto, ' + U.floorLabel(p.floor);
    var st = $('#uc-status'); st.className = 'status status-' + p.status; st.textContent = U.statusLabel(p.status) + (p.status !== 'sold' ? ', ' + U.formatPrice(p) : '');
    $('#uc-tour').hidden = p.status === 'sold' || !IKONA.tourAvailable(p);
    card.hidden = false;
    hero.classList.add('has-unit');
  }

  /** Shkon te ndërtesa dhe tregon katin e apartamentit */
  App.showInBuilding = function (code) {
    var top = hero.offsetTop + (hero.offsetHeight - window.innerHeight) * 0.8;
    window.scrollTo({ top: top, behavior: U.prefersReducedMotion() ? 'auto' : 'smooth' });
    setTimeout(function () { selectUnit(code); }, 900);
  };

  /* ---------------- Turi virtual ---------------- */
  function initTourButtons() {
    // fshih butonat e turit kur nuk ka foto 360° (ose modeli nuk është aktivizuar)
    $$('.js-open-tour').forEach(function (b) {
      var p = IKONA.Listings.get(b.getAttribute('data-code'));
      b.hidden = !(p && IKONA.tourAvailable(p));
    });
    document.addEventListener('click', function (e) {
      var b = e.target.closest('.js-open-tour');
      if (!b) return;
      e.preventDefault();
      IKONA.Tour.open(IKONA.Listings.get(b.getAttribute('data-code')));
    });
  }

  /* ---------------- Rezervimi i takimit ---------------- */
  function initBooking() {
    var form = $('#booking-form');
    var date = form.elements.date;
    var today = new Date();
    var iso = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    date.min = iso;
    form.addEventListener('input', function () { $('#booking-done').hidden = true; });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var err = $('#booking-error');
      var f = form.elements, problems = [];
      $$('.field', form).forEach(function (x) { x.classList.remove('is-invalid'); });
      function bad(name, msg) { problems.push(msg); f[name].closest('.field').classList.add('is-invalid'); }
      if (f.name.value.trim().length < 2) bad('name', 'Shkruani emrin.');
      if (f.phone.value.replace(/\D/g, '').length < 8) bad('phone', 'Shkruani një numër telefoni të vlefshëm.');
      if (!f.date.value) bad('date', 'Zgjidhni datën.');
      else if (f.date.value < iso) bad('date', 'Data duhet të jetë sot ose më vonë.');
      if (problems.length) { err.textContent = problems.join(' '); err.hidden = false; return; }
      err.hidden = true;

      var prop = f.property.value ? IKONA.Listings.get(f.property.value) : null;
      var lines = [
        'Kërkesë për takim – IKONA REAL ESTATE',
        'Emri: ' + f.name.value.trim(),
        'Telefoni: ' + f.phone.value.trim(),
        'Prona: ' + (prop ? prop.code + ' ' + (prop.type || '') + (prop.building ? ', ' + prop.building : '') : 'Pa përcaktuar'),
        'Data: ' + f.date.value.split('-').reverse().join('.') + ', ora ' + f.time.value,
        'Lloji: ' + f.kind.value
      ];
      if (f.message.value.trim()) lines.push('Mesazhi: ' + f.message.value.trim());
      /* Për të ruajtur kërkesat edhe në një server (p.sh. Formspree, Google Sheets),
         shtoni këtu një fetch() drejt adresës suaj. */
      $('#booking-summary').textContent = lines.slice(1).join('\n');
      $('#booking-wa').href = U.waLink(lines.join('\n'));
      $('#booking-done').hidden = false;
      $('#booking-done').scrollIntoView({ block: 'nearest', behavior: U.prefersReducedMotion() ? 'auto' : 'smooth' });
    });
  }

  /* ---------------- Lidhjet direkte: #prona/A-102, #tur/A-102 ---------------- */
  function initRouter() {
    function route() {
      var h = decodeURIComponent(location.hash || '');
      var m = h.match(/^#prona\/(.+)$/);
      if (m) {
        if (!IKONA.Listings.openDetail(m[1])) U.toast('Prona ' + m[1] + ' nuk u gjet.');
        return;
      }
      var t = h.match(/^#tur\/(.+)$/);
      if (t) { IKONA.Tour.open(IKONA.Listings.get(t[1])); return; }
      IKONA.Listings.closeDetail(true);
    }
    window.addEventListener('hashchange', route);
    route();
  }
})();
