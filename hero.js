/* =====================================================================
   IKONA — KREU FOTOREALIST
   ---------------------------------------------------------------------
   Përdor vizualizimet reale të zhvilluesit. Kamera kinematografike
   (afrim, panoramim, kalim ditë/natë) ndjek scroll-in, dhe në fund
   14 katet bëhen të zgjedhshme drejtpërdrejt mbi foto.
   Kalibrimi i kateve: IKONA.projects[0].heroOverlay te js/data.js.
   ===================================================================== */
(function () {
  var U = IKONA.U;
  var H = {};
  IKONA.Hero = H;

  var proj, ov, el = {}, opts = {};
  var vw = 0, vh = 0;
  var S = {
    progress: 0, mode: 'story', selFloor: null, hover: null,
    night: { cx: 946, cy: 700, s: 1 }, nightT: { cx: 946, cy: 700, s: 1 },
    day: { cx: 760, cy: 520, s: 1 }, dayT: { cx: 760, cy: 520, s: 1 },
    dayOpacity: 0, running: false, last: 0, first: true
  };

  var DAY = { w: 1554, h: 1092 };

  // Kuadrot e prezantimit: p = progresi i scroll-it, z = zmadhimi mbi "cover"
  var STORY = [
    { p: 0.00, cx: 946, cy: 760, z: 1.00 },
    { p: 0.20, cx: 990, cy: 600, z: 1.16 },
    { p: 0.44, cx: 1120, cy: 430, z: 1.42 },
    { p: 0.66, cx: 1060, cy: 330, z: 1.62 }
  ];
  var EXPLORE_AT = 0.68;

  /* ---------------- API ---------------- */
  H.init = function (options) {
    opts = options || {};
    proj = IKONA.projects[0];
    ov = proj.heroOverlay;
    el.stage = document.getElementById('hero-photo');
    el.night = document.getElementById('shot-night');
    el.day = document.getElementById('shot-day');
    el.svg = document.getElementById('floor-svg');
    el.tip = document.getElementById('floor-tip');
    if (!el.stage || !ov) return false;
    buildOverlay();
    measure();
    window.addEventListener('resize', U.debounce(function () { measure(); kick(); }, 80));
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { S.visible = e[0].isIntersecting; if (S.visible) kick(); }).observe(el.stage);
    }
    S.visible = true;
    kick();
    return true;
  };

  H.setProgress = function (p) {
    S.progress = p;
    var explore = p >= EXPLORE_AT;
    if (explore !== (S.mode === 'explore')) {
      S.mode = explore ? 'explore' : 'story';
      if (!explore) { S.selFloor = null; paintFloors(); }
    }
    kick();
  };

  H.focusFloor = function (f) {
    S.selFloor = f;
    paintFloors();
    kick();
  };
  H.focusUnit = function (code) {
    var p = IKONA.Listings.get(code);
    if (p) H.focusFloor(p.floor);
  };
  H.clearSelection = function () { S.selFloor = null; paintFloors(); kick(); };
  H.reset = H.clearSelection;

  /* ---------------- Gjeometria e kateve ---------------- */
  function lineY(edge, level) { return edge.y1 - (level - 1) * edge.step; }   // level 1..15

  function floorPoints(f) {
    var E = ov.edges, pts = [];
    E.forEach(function (e) { pts.push([e.x, lineY(e, f)]); });
    E.slice().reverse().forEach(function (e) { pts.push([e.x, lineY(e, f + 1)]); });
    return pts;
  }
  function floorCenter(f) {
    var E = ov.edges, a = E[E.length - 2], b = E[E.length - 1];
    return {
      x: (a.x + b.x) / 2,
      y: (lineY(a, f) + lineY(a, f + 1) + lineY(b, f) + lineY(b, f + 1)) / 4
    };
  }

  function buildOverlay() {
    var svg = el.svg, ns = 'http://www.w3.org/2000/svg';
    svg.setAttribute('viewBox', '0 0 ' + ov.w + ' ' + ov.h);
    for (var f = proj.floors; f >= 1; f--) {
      var d = floorPoints(f).map(function (pt, i) { return (i ? 'L' : 'M') + pt[0] + ' ' + pt[1]; }).join(' ') + 'Z';
      var path = document.createElementNS(ns, 'path');
      path.setAttribute('d', d);
      path.setAttribute('class', 'fl');
      path.setAttribute('data-floor', f);
      path.setAttribute('tabindex', '-1');
      var st = opts.floorStats ? opts.floorStats(f) : { free: 0 };
      if (!st.free) path.classList.add('is-full');
      svg.appendChild(path);
    }
    svg.addEventListener('pointermove', function (e) {
      var t = e.target.closest && e.target.closest('.fl');
      var f = t ? +t.getAttribute('data-floor') : null;
      if (f !== S.hover) { S.hover = f; paintFloors(); }
      if (f && e.pointerType === 'mouse') showTip(f, e.clientX, e.clientY); else hideTip();
    });
    svg.addEventListener('pointerleave', function () { S.hover = null; paintFloors(); hideTip(); });
    svg.addEventListener('click', function (e) {
      var t = e.target.closest && e.target.closest('.fl');
      if (!t || S.mode !== 'explore') return;
      hideTip();
      if (opts.onSelectFloor) opts.onSelectFloor(+t.getAttribute('data-floor'));
    });
  }

  function paintFloors() {
    U.$$('.fl', el.svg).forEach(function (p) {
      var f = +p.getAttribute('data-floor');
      p.classList.toggle('is-hover', f === S.hover);
      p.classList.toggle('is-selected', f === S.selFloor);
      p.classList.toggle('is-dim', !!S.selFloor && f !== S.selFloor);
    });
  }

  function showTip(f, x, y) {
    var st = opts.floorStats ? opts.floorStats(f) : null;
    el.tip.textContent = U.floorLabel(f) + (st ? (st.free ? ', ' + st.free + ' të lira' : ', të shitura') : '');
    el.tip.style.transform = 'translate(' + (x + 16) + 'px,' + (y - 12) + 'px)';
    el.tip.hidden = false;
  }
  function hideTip() { if (el.tip) el.tip.hidden = true; }

  /* ---------------- Kamera ---------------- */
  function measure() {
    vw = el.stage.clientWidth || window.innerWidth;
    vh = el.stage.clientHeight || window.innerHeight;
  }

  function cover(w, h) { return Math.max(vw / w, vh / h); }

  /** Zona ku duhet të qëndrojë ndërtesa në modalitetin e eksplorimit */
  function exploreFrame() {
    var mobile = vw <= 900;
    var b = ov.building, navH = 76;
    if (mobile) {
      var ex = document.getElementById('explorer');
      var top = ex ? ex.getBoundingClientRect().top - el.stage.getBoundingClientRect().top : vh * 0.56;
      if (top < vh * 0.4) top = vh * 0.56;
      var avail = top - navH - 12;
      var s = Math.min(0.92 * avail / b.h, 0.9 * vw / b.w);
      return { s: s, px: vw / 2, py: navH + avail / 2 + 6 };
    }
    var panel = 300 + 16 + Math.max(20, Math.min(72, vw * 0.05));
    var s2 = Math.min(0.84 * (vh - navH) / b.h, 0.8 * (vw - panel) / b.w);
    var px = vw - panel - (b.w * s2) / 2 - Math.max(24, vw * 0.04);
    return { s: s2, px: px, py: navH + (vh - navH) / 2 };
  }

  function storyTarget(p) {
    var a = STORY[0], b = STORY[STORY.length - 1];
    for (var i = 0; i < STORY.length - 1; i++) {
      if (p >= STORY[i].p && p <= STORY[i + 1].p) { a = STORY[i]; b = STORY[i + 1]; break; }
    }
    if (p > b.p) a = b;
    var t = a === b ? 0 : U.easeInOut((p - a.p) / (b.p - a.p));
    var sc = cover(ov.w, ov.h);
    return { cx: U.lerp(a.cx, b.cx, t), cy: U.lerp(a.cy, b.cy, t), s: sc * U.lerp(a.z, b.z, t), px: vw / 2, py: vh / 2 };
  }

  var frame = null;
  function target() {
    if (S.mode === 'story') return storyTarget(S.progress);
    var fr = exploreFrame();
    var b = ov.building;
    if (S.selFloor) {
      var c = floorCenter(S.selFloor);
      var zoom = vw <= 900 ? 1.9 : 2.1;
      return { cx: c.x - 60, cy: c.y, s: fr.s * zoom, px: fr.px, py: fr.py };
    }
    return { cx: b.cx, cy: b.cy, s: fr.s, px: fr.px, py: fr.py };
  }

  function place(node, w, h, st) {
    var s = st.s;
    var tx = st.px - st.cx * s, ty = st.py - st.cy * s;
    // kur fotoja e mbulon ekranin, mos lër hapësira bosh
    if (w * s >= vw) tx = U.clamp(tx, vw - w * s, 0);
    if (h * s >= vh) ty = U.clamp(ty, vh - h * s, 0);
    node.style.transform = 'translate3d(' + tx.toFixed(2) + 'px,' + ty.toFixed(2) + 'px,0) scale(' + s.toFixed(5) + ')';
  }

  function kick() {
    if (S.running) return;
    S.running = true;
    S.last = performance.now();
    requestAnimationFrame(tick);
  }

  function tick(now) {
    var dt = Math.min((now - S.last) / 1000, 0.06);
    S.last = now;
    var t = target();
    var k = (S.first || U.prefersReducedMotion()) ? 1 : 1 - Math.exp(-dt * (S.mode === 'story' ? 5 : 3.2));
    S.first = false;
    var n = S.night;
    n.cx += (t.cx - n.cx) * k; n.cy += (t.cy - n.cy) * k; n.s += (t.s - n.s) * k;
    n.px = n.px == null ? t.px : n.px + (t.px - n.px) * k;
    n.py = n.py == null ? t.py : n.py + (t.py - n.py) * k;
    place(el.night, ov.w, ov.h, n);

    // kuadri i ditës (p 0.20 – 0.46)
    var p = S.progress;
    var dOp = S.mode === 'story' ? Math.min(U.smooth((p - 0.20) / 0.06), 1 - U.smooth((p - 0.40) / 0.06)) : 0;
    S.dayOpacity += (dOp - S.dayOpacity) * k;
    el.day.style.opacity = S.dayOpacity.toFixed(3);
    if (S.dayOpacity > 0.002) {
      var dk = U.clamp((p - 0.18) / 0.3, 0, 1);
      var sc = cover(DAY.w, DAY.h);
      place(el.day, DAY.w, DAY.h, { cx: U.lerp(700, 860, dk), cy: U.lerp(560, 470, dk), s: sc * U.lerp(1.04, 1.2, dk), px: vw / 2, py: vh / 2 });
    }
    el.stage.classList.toggle('is-floating', n.s < cover(ov.w, ov.h) * 0.995);

    var settled = Math.abs(t.cx - n.cx) < 0.3 && Math.abs(t.cy - n.cy) < 0.3 && Math.abs(t.s - n.s) < 0.0004 && Math.abs(dOp - S.dayOpacity) < 0.002;
    if (settled || !S.visible) { S.running = false; return; }
    requestAnimationFrame(tick);
  }
})();
