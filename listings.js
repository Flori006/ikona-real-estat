/* =====================================================================
   IKONA — LISTIMET, FILTRAT, DETAJET, GALERIA, TABELA
   ===================================================================== */
(function () {
  var U = IKONA.U, el = U.el, $ = U.$, $$ = U.$$;
  var L = {};
  IKONA.Listings = L;

  var PAGE = 12;
  var shown = { sale: PAGE, rent: PAGE, business: PAGE };
  var byCode = {};
  var STATUS_ORDER = { available: 0, reserved: 1, sold: 2 };

  L.get = function (code) { return byCode[code] || byCode['BT-' + code] || null; };

  L.init = function () {
    IKONA.properties.forEach(function (p) { byCode[p.code] = p; byCode[p.id] = p; });
    ['sale', 'rent', 'business'].forEach(function (cat) {
      var form = $('.filters[data-for="' + cat + '"]');
      if (!form) return;
      form.addEventListener('input', U.debounce(function () { shown[cat] = PAGE; render(cat); }, 120));
      form.addEventListener('change', function () { shown[cat] = PAGE; render(cat); });
      render(cat);
    });
    $$('[data-more]').forEach(function (b) {
      b.addEventListener('click', function () { var c = b.getAttribute('data-more'); shown[c] += PAGE * 2; render(c); });
    });
    // lidhjet "Shiko apartamentet e lira" që vendosin filtrat
    $$('[data-filter-type], [data-filter-status]').forEach(function (a) {
      a.addEventListener('click', function () {
        var f = $('.filters[data-for="sale"]');
        if (a.getAttribute('data-filter-type')) f.elements.type.value = a.getAttribute('data-filter-type');
        if (a.getAttribute('data-filter-status')) f.elements.status.value = a.getAttribute('data-filter-status');
        shown.sale = PAGE; render('sale');
      });
    });
    renderMatrix();
    initModal();
    initLightbox();
    fillBookingSelect();
  };

  /* ---------------- Filtrimi dhe renditja ---------------- */
  function readFilters(cat) {
    var f = $('.filters[data-for="' + cat + '"]');
    var g = function (n) { return f && f.elements[n] ? f.elements[n].value : ''; };
    return { q: g('q').trim().toLowerCase(), type: g('type'), status: g('status'), floor: g('floor'), min: parseFloat(g('min')) || 0, sort: g('sort') || 'status' };
  }

  function filtered(cat) {
    var f = readFilters(cat);
    var list = IKONA.properties.filter(function (p) {
      if (p.category !== cat) return false;
      if (p.demo && !IKONA.config.showExamples) return false;
      if (f.type && p.type !== f.type) return false;
      if (f.status && p.status !== f.status) return false;
      if (f.min && (p.net || 0) < f.min) return false;
      if (f.floor) {
        var r = f.floor.split('-').map(Number);
        if (p.floor == null || p.floor < r[0] || p.floor > r[1]) return false;
      }
      if (f.q) {
        var hay = [p.code, p.title, p.building, p.address, p.city, p.type].join(' ').toLowerCase();
        if (hay.indexOf(f.q) === -1) return false;
      }
      return true;
    });
    var bySort = {
      status: function (a, b) {
        return (STATUS_ORDER[a.status] - STATUS_ORDER[b.status]) ||
          (((b.images || []).length ? 1 : 0) - ((a.images || []).length ? 1 : 0)) ||   // pronat me foto së pari
          ((a.floor || 0) - (b.floor || 0)) || ((a.unit || 0) - (b.unit || 0));
      },
      'area-desc': function (a, b) { return (b.net || 0) - (a.net || 0); },
      'area-asc': function (a, b) { return (a.net || 0) - (b.net || 0); },
      'floor-desc': function (a, b) { return (b.floor || 0) - (a.floor || 0); },
      'price-asc': function (a, b) { return (a.price == null ? 1e12 : a.price) - (b.price == null ? 1e12 : b.price); }
    };
    list.sort(bySort[f.sort] || bySort.status);
    return list;
  }

  function render(cat) {
    var grid = $('[data-grid="' + cat + '"]');
    if (!grid) return;
    var list = filtered(cat);
    var section = grid.closest('section');
    var count = $('.results-count', section);
    var avail = list.filter(function (p) { return p.status === 'available'; }).length;
    count.textContent = list.length ? (list.length + (list.length === 1 ? ' pronë' : ' prona') + ', ' + avail + ' të lira') : '';
    grid.innerHTML = '';
    var any = IKONA.properties.some(function (p) { return p.category === cat && (!p.demo || IKONA.config.showExamples); });
    if (!any) {
      var form = $('.filters[data-for="' + cat + '"]');
      if (form) form.hidden = true;
      grid.appendChild(el('div', { class: 'empty empty-cat' }, [
        el('p', { text: cat === 'rent' ? 'Ofertat me qira po përditësohen. Na shkruani dhe ju dërgojmë ofertat aktuale.' : 'Ofertat për biznes po përditësohen. Na shkruani se çfarë ambienti kërkoni.' }),
        el('a', { class: 'btn btn-gold', href: U.waLink(cat === 'rent' ? 'Përshëndetje, kërkoj një pronë me qira.' : 'Përshëndetje, kërkoj një ambient biznesi.'), target: '_blank', rel: 'noopener', text: 'Na shkruani në WhatsApp' })
      ]));
    } else if (!list.length) {
      grid.appendChild(el('p', { class: 'empty' }, [
        'Asnjë pronë nuk përputhet me filtrat. ',
        el('button', { type: 'button', text: 'Pastro filtrat', onclick: function () { $('.filters[data-for="' + cat + '"]').reset(); render(cat); } })
      ]));
    }
    list.slice(0, shown[cat]).forEach(function (p) { grid.appendChild(card(p)); });
    var more = $('[data-more="' + cat + '"]');
    if (more) {
      more.hidden = list.length <= shown[cat];
      more.textContent = 'Shfaq më shumë (' + (list.length - shown[cat]) + ')';
    }
  }

  /* ---------------- Karta e pronës ---------------- */
  function media(p, cls) {
    var img = (p.images || [])[0];
    var isPlan = img && img.indexOf('/plans/') !== -1;
    var wrap = el('div', { class: cls + (img && !isPlan ? ' is-photo' : '') });
    if (img) {
      wrap.appendChild(el('img', { src: img, alt: (p.title || '') + ' ' + p.code + (isPlan ? ', planimetria' : ''), loading: 'lazy' }));
    } else {
      wrap.appendChild(el('div', { class: 'placeholder' }, [
        el('div', {}, [el('strong', { text: p.code }), 'Vendosni fotot te assets/img/ dhe në js/data.js'])
      ]));
    }
    return wrap;
  }

  function card(p) {
    var badges = el('div', { class: 'card-badges' }, [
      el('span', { class: 'badge badge-' + p.status, text: U.statusLabel(p.status) }),
      p.status !== 'sold' && IKONA.tourAvailable(p) ? el('span', { class: 'badge badge-tour', text: 'Tur 360°' }) : null,
      p.demo ? el('span', { class: 'badge badge-demo', text: 'Shembull' }) : null
    ]);
    var m = media(p, 'card-media');
    m.appendChild(badges);
    var specs = [];
    if (p.type) specs.push(el('span', {}, [el('b', { text: p.type })]));
    if (p.net) specs.push(el('span', {}, [el('b', { text: String(p.net) }), ' m² neto']));
    if (p.floor != null) specs.push(el('span', { text: U.floorLabel(p.floor) }));
    return el('article', { class: 'card' + (p.status === 'sold' ? ' is-sold' : '') }, [
      m,
      el('div', { class: 'card-body' }, [
        el('h3', { class: 'card-code', text: p.code }),
        el('p', { class: 'card-price', text: p.status === 'sold' ? '' : U.formatPrice(p) }),
        el('p', { class: 'card-title', text: p.title + (p.building ? ', ' + p.building : '') }),
        el('div', { class: 'card-specs' }, specs)
      ]),
      el('a', { class: 'card-link', href: '#prona/' + p.code, 'aria-label': 'Shiko detajet e ' + p.code })
    ]);
  }

  /* ---------------- Tabela e disponueshmërisë ---------------- */
  function renderMatrix() {
    var t = $('#matrix');
    if (!t) return;
    var proj = IKONA.projects[0];
    var head = el('tr', {}, [el('th', { text: 'Kati' })]);
    for (var u = 1; u <= proj.unitsPerFloor; u++) head.appendChild(el('th', { text: 'Njësia ' + u }));
    t.appendChild(el('thead', {}, [head]));
    var body = el('tbody');
    for (var f = proj.floors; f >= 1; f--) {
      var tr = el('tr', {}, [el('th', { scope: 'row', text: U.floorLabel(f) })]);
      for (u = 1; u <= proj.unitsPerFloor; u++) {
        var code = 'A-' + (f * 100 + u);
        var p = byCode[code];
        if (!p) { tr.appendChild(el('td')); continue; }
        tr.appendChild(el('td', {}, [el('button', {
          type: 'button', class: 'cell cell-' + p.status, 'data-code': code,
          'aria-label': code + ', ' + p.type + ', ' + U.statusLabel(p.status),
          onclick: (function (c) { return function () { location.hash = 'prona/' + c; }; })(code)
        }, [el('b', { text: code }), el('span', { text: p.type + ' / ' + p.net + ' m²' })])]));
      }
      body.appendChild(tr);
    }
    t.appendChild(body);
  }

  /* ---------------- Detajet (modal) ---------------- */
  var modal, current = null, galleryIdx = 0, lastFocus = null;

  function initModal() {
    modal = $('#property-modal');
    $$('[data-close]', modal).forEach(function (b) { b.addEventListener('click', L.closeDetail); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !modal.hidden && $('#lightbox').hidden && !(IKONA.Tour && IKONA.Tour.isOpen())) L.closeDetail();
    });
    $('#pm-main').addEventListener('click', function () {
      if (current && current.images && current.images.length) L.openLightbox(current.images, galleryIdx, current.code);
    });
  }

  L.openDetail = function (code) {
    var p = L.get(code);
    if (!p) return false;
    current = p; galleryIdx = 0;
    lastFocus = document.activeElement;
    $('#pm-building').textContent = [p.building, p.address !== p.building ? p.address : null].filter(Boolean).join(', ');
    $('#pm-title').textContent = p.title + ' ' + p.code;
    var st = $('#pm-status'); st.className = 'status status-' + p.status; st.textContent = U.statusLabel(p.status);
    var price = $('#pm-price'); price.innerHTML = '';
    if (p.status === 'sold') price.textContent = 'E shitur';
    else {
      price.textContent = U.formatPrice(p);
      if (p.priceNote) price.appendChild(el('small', { text: p.priceNote }));
    }

    var specs = $('#pm-specs'); specs.innerHTML = '';
    function spec(k, v) { if (v == null || v === '') return; specs.appendChild(el('div', {}, [el('dt', { text: k }), el('dd', { text: String(v) })])); }
    spec('Tipologjia', p.type);
    spec('Sipërfaqe neto', p.net ? p.net + ' m²' : null);
    spec('Sipërfaqe bruto (ndërtimi)', p.gross ? p.gross + ' m²' : null);
    spec('Ambiente të përbashkëta', p.common ? p.common + ' m²' : null);
    spec('Dhoma gjumi', p.bedrooms);
    spec('Banjo', p.bathrooms);
    spec('Kati', p.floor != null ? (p.project ? U.floorLabel(p.floor) + ' nga 14' : U.floorLabel(p.floor)) : null);
    spec('Ndërtesa', p.building);
    spec('Kodi', p.code);
    spec('Disponueshmëria', U.statusLabel(p.status));

    $('#pm-desc').textContent = p.description || '';
    var feats = $('#pm-features'); feats.innerHTML = '';
    (p.features || []).forEach(function (f) { feats.appendChild(el('li', { text: f })); });

    var actions = $('#pm-actions'); actions.innerHTML = '';
    if (p.status !== 'sold') {
      actions.appendChild(el('a', { class: 'btn btn-gold', href: '#kontakt', text: 'Rezervo vizitë', onclick: function () { selectInBooking(p.code); L.closeDetail(true); } }));
    }
    actions.appendChild(el('a', { class: 'btn btn-ghost', href: U.waLink(U.propertyMessage(p)), target: '_blank', rel: 'noopener', text: 'WhatsApp' }));
    actions.appendChild(el('a', { class: 'btn btn-ghost', href: U.phoneHref(), text: 'Telefono' }));
    if (IKONA.tourAvailable(p)) actions.appendChild(el('button', { class: 'btn btn-ghost', type: 'button', text: 'Tur virtual', onclick: function () { IKONA.Tour.open(p); } }));
    if (p.project) actions.appendChild(el('button', { class: 'btn btn-ghost', type: 'button', text: 'Shiko në ndërtesë', onclick: function () { L.closeDetail(true); IKONA.App.showInBuilding(p.code); } }));

    var map = $('#pm-map'); map.innerHTML = '';
    if (p.mapQuery) {
      map.appendChild(el('iframe', { title: 'Harta: ' + (p.address || p.city), loading: 'lazy', referrerpolicy: 'no-referrer-when-downgrade', src: U.mapSrc(p.mapQuery) }));
      map.appendChild(el('a', { class: 'map-link', href: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(p.mapQuery), target: '_blank', rel: 'noopener', text: 'Hap në Google Maps' }));
    }
    map.hidden = !p.mapQuery;

    renderGallery();
    modal.hidden = false;
    document.body.classList.add('is-locked');
    $('.modal-close', modal).focus();
    return true;
  };

  L.closeDetail = function (keepHash) {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove('is-locked');
    if (keepHash !== true && location.hash.indexOf('#prona/') === 0) history.replaceState(null, '', location.pathname + location.search);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  };

  function renderGallery() {
    var p = current, main = $('#pm-main'), thumbs = $('#pm-thumbs');
    main.innerHTML = ''; thumbs.innerHTML = '';
    var imgs = p.images || [];
    if (!imgs.length) {
      main.className = 'pm-main is-photo';
      main.appendChild(el('div', { class: 'placeholder' }, [el('div', {}, [el('strong', { text: p.code }), 'Fotot e kësaj prone shtohen te js/data.js'])]));
      thumbs.hidden = true;
      return;
    }
    var src = imgs[galleryIdx];
    main.className = 'pm-main' + (src.indexOf('/plans/') === -1 && src.indexOf('siteplan') === -1 ? ' is-photo' : '');
    main.appendChild(el('img', { src: src, alt: captionFor(src, p) }));
    thumbs.hidden = imgs.length < 2;
    imgs.forEach(function (s, i) {
      thumbs.appendChild(el('button', { type: 'button', class: i === galleryIdx ? 'is-active' : '', 'aria-label': captionFor(s, p), onclick: function () { galleryIdx = i; renderGallery(); } }, [
        el('img', { src: s, alt: '', loading: 'lazy' })
      ]));
    });
  }

  function captionFor(src, p) {
    if (src.indexOf('/plans/') !== -1) return 'Planimetria e apartamentit ' + p.code;
    if (src.indexOf('night') !== -1) return 'Vizualizim i ndërtesës në mbrëmje';
    if (src.indexOf('day') !== -1) return 'Vizualizim i ndërtesës gjatë ditës';
    if (src.indexOf('siteplan') !== -1) return 'Planvendosja e objektit';
    return p.title + ' ' + p.code;
  }

  /* ---------------- Galeria e plotë (lightbox) ---------------- */
  var lb, lbList = [], lbIdx = 0, lbCode = '';
  function initLightbox() {
    lb = $('#lightbox');
    lb.addEventListener('click', function (e) {
      var a = e.target.closest('[data-lb]');
      if (a) { var k = a.getAttribute('data-lb'); if (k === 'close') L.closeLightbox(); if (k === 'prev') step(-1); if (k === 'next') step(1); }
      else if (e.target === lb) L.closeLightbox();
    });
    document.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') { L.closeLightbox(); e.stopImmediatePropagation(); return; }
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key === 'ArrowRight') step(1);
    });
    var sx = null;
    lb.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) { if (sx == null) return; var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1); sx = null; });
    $$('.js-gallery').forEach(function (fig) {
      fig.addEventListener('click', function () {
        var group = $$('.js-gallery[data-gallery="' + fig.getAttribute('data-gallery') + '"] img');
        L.openLightbox(group.map(function (i) { return i.getAttribute('src'); }), group.indexOf($('img', fig)), '', group.map(function (i) { return i.alt; }));
      });
    });
  }
  var lbCaps = null;
  L.openLightbox = function (list, idx, code, caps) {
    lbList = list; lbIdx = Math.max(0, idx || 0); lbCode = code || ''; lbCaps = caps || null;
    lb.hidden = false; show();
  };
  L.closeLightbox = function () { lb.hidden = true; };
  function step(d) { lbIdx = (lbIdx + d + lbList.length) % lbList.length; show(); }
  function show() {
    var src = lbList[lbIdx];
    $('#lb-img').src = src;
    var cap = lbCaps ? lbCaps[lbIdx] : captionFor(src, current || { code: lbCode, title: '' });
    $('#lb-img').alt = cap;
    $('#lb-cap').textContent = cap + '  (' + (lbIdx + 1) + '/' + lbList.length + ')';
    $$('.lb-nav', lb).forEach(function (b) { b.hidden = lbList.length < 2; });
  }

  /* ---------------- Formulari i rezervimit ---------------- */
  function fillBookingSelect() {
    var s = $('#booking-property');
    if (!s) return;
    var groups = { sale: 'Në shitje', rent: 'Me qira', business: 'Biznes' };
    Object.keys(groups).forEach(function (cat) {
      var og = el('optgroup', { label: groups[cat] });
      IKONA.properties.filter(function (p) { return p.category === cat && p.status !== 'sold' && (!p.demo || IKONA.config.showExamples); }).forEach(function (p) {
        og.appendChild(el('option', { value: p.code, text: p.code + ' ' + (p.type || '') + (p.net ? ', ' + p.net + ' m²' : '') + (p.building ? ', ' + p.building : '') }));
      });
      if (og.children.length) s.appendChild(og);
    });
  }
  function selectInBooking(code) { var s = $('#booking-property'); if (s) s.value = code; }
  L.selectInBooking = selectInBooking;
})();
