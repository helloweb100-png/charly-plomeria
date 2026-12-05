/* ==========================================================================
   Charly Plomería · «Sala de Control Hidráulico»
   Un solo bucle rAF para todo lo ligado al scroll; anime.js solo en el hero.
   ========================================================================== */

/* Única fuente del número de WhatsApp (52 + 10 dígitos). Vacío = se ocultan los CTA. */
const WHATSAPP = "526862656452";

(() => {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const root = document.documentElement;
  const body = document.body;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease3 = t => 1 - Math.pow(1 - t, 3);

  let vw = window.innerWidth;
  let vh = window.innerHeight;
  let sy = window.scrollY;
  const sc = !reduce;                 // escenas ancladas activas
  if (sc) root.classList.add('sc');

  /* ------------------------------------------------------------------ */
  /* WhatsApp: todo sale de la constante WHATSAPP                        */
  /* ------------------------------------------------------------------ */
  const waNum = String(WHATSAPP || '').replace(/\D/g, '');
  const waURL = t => 'https://wa.me/' + waNum + '?text=' + encodeURIComponent(t);
  const fmtNum = () => {
    const d = waNum.slice(-10);
    return d.length === 10 ? d.slice(0, 3) + ' ' + d.slice(3, 6) + ' ' + d.slice(6) : '';
  };

  function wireWA() {
    $$('[data-wa]').forEach(a => {
      if (!waNum) { a.hidden = true; return; }
      a.href = waURL('Hola, vi la página de Charly Plumbing Solutions y ' + a.dataset.wa + '.');
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    });
    $$('[data-num]').forEach(el => {
      if (!waNum) { const li = el.closest('li'); if (li) li.hidden = true; return; }
      el.textContent = fmtNum();
    });
    $$('[data-tel]').forEach(a => { if (waNum) a.href = 'tel:+' + waNum; });
    if (!waNum) {
      const fw = $('#fab-wrap'); if (fw) fw.hidden = true;
      const send = $('#f-send'); if (send) send.hidden = true;
      const note = $('.note'); if (note) note.hidden = true;
    }
  }

  /* ------------------------------------------------------------------ */
  /* Manómetro SVG (hero y prueba de presión)                            */
  /* ------------------------------------------------------------------ */
  const gauges = [];
  const angOf = v => -135 + 2.7 * v;
  const pol = (r, a) => [r * Math.sin(a * Math.PI / 180), -r * Math.cos(a * Math.PI / 180)];
  const f1 = n => n.toFixed(1);
  function arcPath(r, v0, v1) {
    const [x0, y0] = pol(r, angOf(v0));
    const [x1, y1] = pol(r, angOf(v1));
    const large = (angOf(v1) - angOf(v0)) > 180 ? 1 : 0;
    return 'M' + f1(x0) + ' ' + f1(y0) + 'A' + r + ' ' + r + ' 0 ' + large + ' 1 ' + f1(x1) + ' ' + f1(y1);
  }

  function makeGauge(host, id) {
    if (!host) return null;
    let ticks = '', labels = '';
    for (let v = 0; v <= 100; v += 2) {
      const maj = v % 10 === 0, a = angOf(v);
      const [x1, y1] = pol(230, a), [x2, y2] = pol(maj ? 204 : 218, a);
      const col = v >= 86 ? '#E8402F' : '#0A2342';
      ticks += '<line x1="' + f1(x1) + '" y1="' + f1(y1) + '" x2="' + f1(x2) + '" y2="' + f1(y2) + '" stroke="' + col + '" stroke-width="' + (maj ? 4 : 2) + '" stroke-linecap="round"/>';
      if (maj) {
        const [lx, ly] = pol(176, a);
        labels += '<text x="' + f1(lx) + '" y="' + f1(ly) + '" text-anchor="middle" dominant-baseline="central" font-family="JetBrains Mono,ui-monospace,monospace" font-size="21" font-weight="500" fill="' + col + '">' + v + '</text>';
      }
    }
    const ringTxt = 'INDUSTRIAL · COMERCIAL · RESIDENCIAL · INDUSTRIAL · COMERCIAL · RESIDENCIAL · INDUSTRIAL · COMERCIAL · RESIDENCIAL · ';
    host.innerHTML =
      '<svg viewBox="-330 -330 660 660" role="img" aria-label="Manómetro de presión de agua">' +
      '<defs>' +
      '<linearGradient id="bz' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F5F8FC"/><stop offset=".5" stop-color="#A9B6C6"/><stop offset="1" stop-color="#E8EEF5"/></linearGradient>' +
      '<linearGradient id="zn' + id + '" gradientUnits="userSpaceOnUse" x1="-146" y1="0" x2="146" y2="0"><stop offset="0" stop-color="#0B63C8"/><stop offset="1" stop-color="#3CC8F4"/></linearGradient>' +
      '<radialGradient id="fc' + id + '" cx=".5" cy=".42" r=".7"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#EAF2FB"/></radialGradient>' +
      '<path id="rp' + id + '" d="M0 -298A298 298 0 1 1 -.01 -298"/>' +
      '</defs>' +
      '<g class="ring"><animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="60s" repeatCount="indefinite"/>' +
      '<text font-family="JetBrains Mono,ui-monospace,monospace" font-size="15" font-weight="500" fill="#0B63C8" fill-opacity=".72" letter-spacing="6"><textPath href="#rp' + id + '" textLength="1860" lengthAdjust="spacing">' + ringTxt + '</textPath></text></g>' +
      '<circle r="272" fill="url(#bz' + id + ')"/>' +
      '<circle r="258" fill="#0A2342"/>' +
      '<circle r="250" fill="url(#fc' + id + ')"/>' +
      '<path d="' + arcPath(146, 0, 85) + '" fill="none" stroke="url(#zn' + id + ')" stroke-width="12" stroke-linecap="butt"/>' +
      '<path d="' + arcPath(146, 85, 100) + '" fill="none" stroke="#E8402F" stroke-width="12"/>' +
      ticks + labels +
      '<text x="0" y="-84" text-anchor="middle" font-family="JetBrains Mono,ui-monospace,monospace" font-size="17" letter-spacing="5" fill="#8794A6">PSI</text>' +
      '<rect x="-72" y="66" width="144" height="46" rx="11" fill="#0A2342"/>' +
      '<text class="read" x="0" y="96" text-anchor="middle" font-family="JetBrains Mono,ui-monospace,monospace" font-size="27" font-weight="500" fill="#3CC8F4">0 PSI</text>' +
      '<g class="needle" transform="rotate(-135)">' +
      '<path d="M-7 36L-3.5 -196L0 -214L3.5 -196L7 36Z" fill="#0A2342"/>' +
      '<path d="M-3.5 -168L0 -214L3.5 -168Z" fill="#E8402F"/>' +
      '<circle r="20" fill="#0A2342"/><circle r="8" fill="#E8402F"/></g>' +
      '<g><animateTransform attributeName="transform" type="translate" values="0 282;0 326" keyTimes="0;1" dur="3.2s" repeatCount="indefinite" calcMode="spline" keySplines=".5 0 1 .6"/>' +
      '<path d="M0 -10C5 -3 6.500 1 0 6C-6.500 1 -5 -3 0 -10Z" fill="#1E8BFF"><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.15;.85;1" dur="3.2s" repeatCount="indefinite"/></path></g>' +
      '<ellipse cx="0" cy="326" rx="0" ry="4" fill="none" stroke="#1E8BFF" stroke-width="2"><animate attributeName="rx" values="0;0;26" keyTimes="0;.85;1" dur="3.2s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0;.8;0" keyTimes="0;.85;.9;1" dur="3.2s" repeatCount="indefinite"/></ellipse>' +
      '</svg>';
    const svg = host.querySelector('svg');
    if (reduce && svg.pauseAnimations) svg.pauseAnimations();
    const g = { svg, needle: svg.querySelector('.needle'), read: svg.querySelector('.read'), v: 0, vel: 0, target: 0, shown: -1, t0: -1 };
    gauges.push(g);
    drawGauge(g);
    return g;
  }

  function drawGauge(g) {
    g.needle.setAttribute('transform', 'rotate(' + angOf(clamp(g.v, -2, 104)).toFixed(2) + ')');
    const n = Math.round(clamp(g.v, 0, 100));
    if (n !== g.shown) {
      g.shown = n;
      g.read.textContent = n + ' PSI';
    }
  }

  const gHero = makeGauge($('#g-hero'), 'h');
  const gPres = makeGauge($('#g-pres'), 'p');
  if (reduce) {
    if (gHero) { gHero.v = 52; drawGauge(gHero); }
    if (gPres) { gPres.v = 62; drawGauge(gPres); }
  } else if (gPres && !sc) {
    gPres.target = 62;
  }
  if (!sc && gPres) { gPres.v = 62; drawGauge(gPres); }

  /* ------------------------------------------------------------------ */
  /* Canvas de tuberías del hero                                         */
  /* ------------------------------------------------------------------ */
  const pipes = (() => {
    const cv = $('#red-tuberias');
    if (!cv || !cv.getContext) return null;
    const ctx = cv.getContext('2d');
    let W = 0, H = 0, dpr = 1, paths = [], parts = [], valves = [], off = null;
    const api = { visible: true };

    function rng(seed) {
      return () => {
        seed |= 0; seed = seed + 0x6D2B79F5 | 0;
        let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
        t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
      };
    }

    function build() {
      const r = cv.getBoundingClientRect();
      W = Math.max(1, r.width); H = Math.max(1, r.height);
      dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      const rand = rng(11);
      const n = W < 700 ? 5 : 7;
      paths = [];
      for (let i = 0; i < n; i++) {
        const a = i % 2 === 0 ? 0 : 1;           // 0 = avanza en x, 1 = avanza en y
        const lim = a === 0 ? W : H, cross = a === 0 ? H : W;
        const cur = [0, 0];
        cur[a] = -10; cur[1 - a] = clamp(cross * (.08 + .84 * rand()), 30, cross - 30);
        const pts = [cur.slice()];
        let guard = 0, sign = rand() < .5 ? -1 : 1;
        while (cur[a] < lim + 10 && guard++ < 14) {
          cur[a] += 90 + rand() * 190;
          if (cur[a] > lim) cur[a] = lim + 10;
          pts.push(cur.slice());
          if (cur[a] >= lim + 10) break;
          sign = -sign;
          cur[1 - a] = clamp(cur[1 - a] + sign * (60 + rand() * 170), 30, cross - 30);
          pts.push(cur.slice());
        }
        const segs = []; let total = 0;
        for (let k = 1; k < pts.length; k++) {
          const l = Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]);
          segs.push(l); total += l;
        }
        paths.push({ pts, segs, total });
      }
      parts = [];
      const count = W < 700 ? 28 : 70;
      for (let i = 0; i < count; i++) {
        const p = paths[i % paths.length];
        parts.push({ p, s: rand() * p.total, v: 60 + rand() * 80 });
      }
      valves = [paths[1], paths[3]].map((p, i) => {
        const s = p.total * (i ? .62 : .42);
        const pos = at(p, s);
        return { x: pos[0], y: pos[1], ph: i * 1.7 };
      });
      // capa estática
      off = document.createElement('canvas');
      off.width = cv.width; off.height = cv.height;
      const o = off.getContext('2d');
      o.setTransform(dpr, 0, 0, dpr, 0, 0);
      o.lineJoin = 'round'; o.lineCap = 'round';
      paths.forEach(p => {
        o.beginPath();
        o.moveTo(p.pts[0][0], p.pts[0][1]);
        for (let k = 1; k < p.pts.length - 1; k++) o.arcTo(p.pts[k][0], p.pts[k][1], p.pts[k + 1][0], p.pts[k + 1][1], 16);
        const L = p.pts[p.pts.length - 1];
        o.lineTo(L[0], L[1]);
        o.strokeStyle = 'rgba(197,211,228,.45)'; o.lineWidth = 7; o.stroke();
        o.strokeStyle = '#C5D3E4'; o.lineWidth = 2; o.stroke();
        for (let k = 1; k < p.pts.length - 1; k++) {
          o.beginPath(); o.arc(p.pts[k][0], p.pts[k][1], 3.5, 0, 6.2832);
          o.fillStyle = '#F3F8FD'; o.fill(); o.strokeStyle = '#C5D3E4'; o.lineWidth = 1.5; o.stroke();
        }
      });
      draw(0, 0);
    }

    function at(p, s) {
      let d = s;
      for (let k = 0; k < p.segs.length; k++) {
        if (d <= p.segs[k]) {
          const t = p.segs[k] ? d / p.segs[k] : 0;
          return [lerp(p.pts[k][0], p.pts[k + 1][0], t), lerp(p.pts[k][1], p.pts[k + 1][1], t)];
        }
        d -= p.segs[k];
      }
      const L = p.pts[p.pts.length - 1];
      return [L[0], L[1]];
    }

    function draw(dt, time) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      if (off) ctx.drawImage(off, 0, 0, W, H);
      valves.forEach(v => {
        const k = 1 + (reduce ? 0 : .16 * Math.sin(time * 3 + v.ph));
        ctx.save(); ctx.translate(v.x, v.y); ctx.scale(k, k);
        ctx.fillStyle = '#E8402F'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(-9, -9, 18, 18, 4); else ctx.rect(-9, -9, 18, 18);
        ctx.fill(); ctx.stroke();
        ctx.restore();
      });
      if (reduce) return;
      parts.forEach(q => {
        q.s += q.v * dt;
        if (q.s > q.p.total) q.s -= q.p.total;
        const h = at(q.p, q.s), t = at(q.p, Math.max(0, q.s - 18));
        ctx.strokeStyle = 'rgba(60,200,244,.55)'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(t[0], t[1]); ctx.lineTo(h[0], h[1]); ctx.stroke();
        ctx.fillStyle = 'rgba(60,200,244,.25)';
        ctx.beginPath(); ctx.arc(h[0], h[1], 7, 0, 6.2832); ctx.fill();
        ctx.fillStyle = '#1E8BFF';
        ctx.beginPath(); ctx.arc(h[0], h[1], 2.6, 0, 6.2832); ctx.fill();
      });
    }

    api.build = build;
    api.draw = draw;
    const hero = $('#inicio');
    if ('IntersectionObserver' in window && hero) {
      new IntersectionObserver(es => { api.visible = es[0].isIntersecting; }, { threshold: 0 }).observe(hero);
    }
    build();
    return api;
  })();

  /* ------------------------------------------------------------------ */
  /* Referencias y medidas                                               */
  /* ------------------------------------------------------------------ */
  const hdr = $('#hdr'), progEl = $('#prog');
  const railFill = $('#rail-fill'), railN = $('#rail-n');
  const pared = $('#pared'), paredStage = $('#pared-stage'), paredImg = $('#pared-img');
  const paredL = $('.pared-big .l'), paredR = $('.pared-big .r'), paredHint = $('.pared-hint');
  const presion = $('#presion'), steps = $$('#steps .step');
  const glassWater = $('#glass-water'), glassLbl = $('#glass-lbl');
  const lens = $('#lens'), lensImg = lens ? $('img', lens) : null;
  const proc = $('#proc'), pSteps = $$('.pstep');
  const obra = $('#obra'), track = $('#track'), obraView = $('#obra-view');
  const cards = $$('.gcard:not(.g-end)'), allCards = $$('.gcard');
  const conWaves = $('#con-waves'), contacto = $('#contacto');
  const footBig = $('#foot-big');
  const frentesEl = $('#frentes'), frentes = $$('.frente');
  const svcs = $$('.svc'), vz = $$('.vz'), visorN = $('#visor-n'), vdots = $$('.vdots i');
  const mqEl = $('#mq'), mqTrack = $('#mq-track');
  const tags = $$('.tagf');
  const estMedia = $('.est-media');
  const nav = $('#nav'), navDot = $('#nav-dot');
  const navLinks = $$('#nav a');
  const railLinks = $$('.rail-nodes a');
  const secIds = ['inicio', 'sectores', 'pared', 'servicios', 'presion', 'proceso', 'obra', 'contacto'];
  const secEls = secIds.map(id => document.getElementById(id));

  // Obra: cuántos px se mueve la galería por cada px de scroll (con muchas tarjetas, 1:1 alargaría demasiado la sección)
  const OBRA_VEL = 2;
  const M = { obraDist: 0, total: 1, sec: [] };
  let measureQueued = false;

  function measure() {
    measureQueued = false;
    vw = window.innerWidth; vh = window.innerHeight;
    if (obra && track) {
      if (sc && vw >= 768) {
        const dist = Math.max(0, track.scrollWidth - vw);
        M.obraDist = dist;
        const h = Math.round(dist / OBRA_VEL + vh) + 'px';
        if (obra.style.height !== h) obra.style.height = h;
      } else {
        M.obraDist = 0;
        if (obra.style.height) obra.style.height = '';
      }
    }
    const y = window.scrollY;
    const A = e => { if (!e) return { top: 0, h: 0 }; const r = e.getBoundingClientRect(); return { top: r.top + y, h: r.height }; };
    M.pared = A(pared); M.pres = A(presion); M.obra = A(obra); M.proc = A(proc);
    M.con = A(contacto); M.fb = A(footBig); M.svc = A($('.svc-grid')); M.fr = A(frentesEl);
    M.sec = secEls.map(e => A(e).top);
    M.cx = cards.map(c => c.offsetLeft + c.offsetWidth / 2);
    M.pv = pSteps.map(s => { const v = $('.valve', s); const r = v.getBoundingClientRect(); return r.top + y + r.height / 2; });
    M.total = Math.max(1, document.documentElement.scrollHeight - vh);
    if (navDot) { M.navPos = navLinks.map(a => a.offsetLeft + a.offsetWidth / 2); }
    dirty = true;
  }
  function queueMeasure() {
    if (measureQueued) return;
    measureQueued = true;
    requestAnimationFrame(measure);
  }

  /* ------------------------------------------------------------------ */
  /* Revelado al hacer scroll + respaldo por geometría                   */
  /* ------------------------------------------------------------------ */
  let pending = $$('.rv');
  const io = ('IntersectionObserver' in window)
    ? new IntersectionObserver(es => es.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      }), { threshold: .1, rootMargin: '0px 0px -5% 0px' })
    : null;
  pending.forEach(r => { if (io) io.observe(r); else r.classList.add('in'); });

  function revealGeo() {
    if (!pending.length) return;
    const h = window.innerHeight;
    pending = pending.filter(r => {
      if (r.classList.contains('in')) return false;
      const b = r.getBoundingClientRect();
      if (b.top < h * .97 && b.bottom > 0) { r.classList.add('in'); return false; }
      return true;
    });
  }

  /* ------------------------------------------------------------------ */
  /* Cargador y arranque del hero                                        */
  /* ------------------------------------------------------------------ */
  let heroStarted = false;
  let time = 0;

  function startHero() {
    if (heroStarted) return;
    heroStarted = true;
    if (gHero) gHero.t0 = time;
    if (window.anime && !reduce) {
      try {
        anime({ targets: '.hero .w', translateY: ['110%', '0%'], delay: anime.stagger(80), duration: 1000, easing: 'easeOutExpo' });
        anime({ targets: '.hero .hero-anim', opacity: [0, 1], translateY: [26, 0], delay: anime.stagger(110, { start: 350 }), duration: 900, easing: 'easeOutCubic' });
        anime({ targets: '#gauge-3d', scale: [.85, 1], duration: 1500, delay: 500, easing: 'easeOutElastic(1, .7)' });
      } catch (e) { root.classList.add('hero-in'); }
    } else {
      root.classList.add('hero-in');
    }
    setTimeout(() => root.classList.add('hero-in'), 4200);   // respaldo
    const fw = $('#fab-wrap');
    if (fw) {
      setTimeout(() => fw.classList.add('fab-on'), 500);
      setTimeout(() => fw.classList.add('pill-on'), 5000);
      setTimeout(() => fw.classList.remove('pill-on'), 11000);
    }
  }

  function runLoader() {
    const el = $('#cargador');
    if (!el) { startHero(); return; }
    body.classList.add('lock');
    const num = $('#cg-num'), bar = $('.cg-pipe i');
    const dur = reduce ? 250 : 1800;
    const t0 = performance.now();
    let ended = false;
    function end() {
      if (ended) return;
      ended = true;
      el.classList.add('out');
      setTimeout(startHero, reduce ? 0 : 250);
      setTimeout(() => { el.classList.add('done'); body.classList.remove('lock'); }, reduce ? 50 : 520);
    }
    function step(now) {
      const t = clamp((now - t0) / dur), e = ease3(t);
      if (num) num.textContent = String(Math.round(e * 100)).padStart(3, '0');
      if (bar) bar.style.transform = 'scaleX(' + e + ')';
      if (t < 1) requestAnimationFrame(step); else setTimeout(end, 60);
    }
    requestAnimationFrame(step);
    setTimeout(end, 2300);                                 // tope de seguridad
  }

  /* ------------------------------------------------------------------ */
  /* Menú móvil                                                          */
  /* ------------------------------------------------------------------ */
  const burger = $('#burger'), menu = $('#menu');
  function setMenu(open) {
    root.classList.toggle('menu-open', open);
    if (burger) { burger.setAttribute('aria-expanded', String(open)); burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú'); }
    if (menu) menu.setAttribute('aria-hidden', String(!open));
    body.classList.toggle('lock', open);
  }
  if (burger) burger.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));
  $$('#menu a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  window.addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('menu-open')) setMenu(false); });

  /* ------------------------------------------------------------------ */
  /* Frentes (acordeón horizontal en escritorio)                         */
  /* ------------------------------------------------------------------ */
  let frIdx = 0, frTimer = null, frInView = false;
  function setFrente(i) {
    frIdx = i;
    frentes.forEach((f, k) => f.classList.toggle('on', k === i));
  }
  function frStop() {
    clearInterval(frTimer); frTimer = null;
    if (frentesEl) frentesEl.classList.remove('auto');
  }
  function frStart() {
    frStop();
    if (reduce || vw < 1024 || !frInView || !frentesEl) return;
    frentesEl.classList.remove('auto');
    void frentesEl.offsetWidth;
    frentesEl.classList.add('auto');
    frTimer = setInterval(() => setFrente((frIdx + 1) % frentes.length), 4500);
  }
  if (frentesEl) {
    frentes.forEach((f, k) => {
      f.addEventListener('mouseenter', () => { if (vw >= 1024 && fine) { setFrente(k); frStop(); } });
      f.addEventListener('focus', () => { setFrente(k); frStop(); });
      f.addEventListener('click', () => { if (vw >= 1024) { setFrente(k); frStop(); } });
    });
    frentesEl.addEventListener('mouseleave', () => frStart());
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(es => { frInView = es[0].isIntersecting; frInView ? frStart() : frStop(); }, { threshold: .3 }).observe(frentesEl);
    }
  }

  /* ------------------------------------------------------------------ */
  /* Servicios: visor                                                    */
  /* ------------------------------------------------------------------ */
  let svcIdx = 0;
  function setSvc(i) {
    if (i === svcIdx) return;
    const old = svcIdx; svcIdx = i;
    svcs.forEach((s, k) => s.classList.toggle('on', k === i));
    vz.forEach(f => f.classList.remove('prev'));
    if (vz[old]) { vz[old].classList.remove('on'); vz[old].classList.add('prev'); }
    if (vz[i]) vz[i].classList.add('on');
    if (visorN) visorN.textContent = String(i + 1).padStart(2, '0');
    vdots.forEach((d, k) => d.classList.toggle('on', k === i));
  }

  /* ------------------------------------------------------------------ */
  /* Galería: visor ampliado                                             */
  /* ------------------------------------------------------------------ */
  const dlg = $('#dlg'), dlgImg = $('#dlg-img'), dlgVid = $('#dlg-vid'), dlgCap = $('#dlg-cap');
  let dlgIdx = 0;
  // Los videos se cargan solo al abrirlos y se sueltan al cerrar o cambiar de tarjeta
  function stopVid() {
    if (!dlgVid) return;
    dlgVid.pause();
    dlgVid.removeAttribute('src');
    dlgVid.load();
  }
  function showDlg(i) {
    dlgIdx = (i + cards.length) % cards.length;
    const c = cards[dlgIdx];
    if (c.dataset.video && dlgVid) {
      dlgImg.hidden = true;
      dlgVid.hidden = false;
      dlgVid.poster = c.dataset.src;
      dlgVid.src = c.dataset.video;
      dlgVid.setAttribute('aria-label', $('img', c).alt);
      const pl = dlgVid.play();
      if (pl && pl.catch) pl.catch(() => {});
    } else {
      if (dlgVid) { stopVid(); dlgVid.hidden = true; }
      dlgImg.hidden = false;
      dlgImg.src = c.dataset.src;
    }
    dlgImg.alt = $('img', c).alt;
    dlgCap.textContent = (dlgIdx + 1) + ' / ' + cards.length + ' · ' + c.dataset.cap;
  }
  if (dlg) {
    cards.forEach((c, i) => c.addEventListener('click', () => {
      showDlg(i);
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    }));
    dlg.addEventListener('close', stopVid);
    $('#dlg-x').addEventListener('click', () => dlg.close ? dlg.close() : dlg.removeAttribute('open'));
    $('#dlg-p').addEventListener('click', () => showDlg(dlgIdx - 1));
    $('#dlg-s').addEventListener('click', () => showDlg(dlgIdx + 1));
    dlg.addEventListener('click', e => { if (e.target === dlg && dlg.close) dlg.close(); });
    dlg.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') showDlg(dlgIdx - 1);
      if (e.key === 'ArrowRight') showDlg(dlgIdx + 1);
    });
  }
  // Tilt 3D en tarjetas
  if (fine && !reduce) {
    cards.forEach(c => {
      const inn = $('.gc-in', c);
      c.addEventListener('pointermove', e => {
        const r = c.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - .5, ny = (e.clientY - r.top) / r.height - .5;
        inn.style.setProperty('--try', (nx * 12).toFixed(2) + 'deg');
        inn.style.setProperty('--trx', (-ny * 12).toFixed(2) + 'deg');
      });
      c.addEventListener('pointerleave', () => { inn.style.setProperty('--try', '0deg'); inn.style.setProperty('--trx', '0deg'); });
    });
  }
  // Contador en carrusel nativo (móvil)
  function nearestCardByScroll() {
    if (!obraView || (sc && vw >= 768)) return;
    const c = obraView.scrollLeft + obraView.clientWidth / 2;
    let best = 0, bd = 1e9;
    allCards.forEach((el, k) => { const d = Math.abs(el.offsetLeft - (obraView.offsetLeft || 0) + el.offsetWidth / 2 - c); if (d < bd) { bd = d; best = k; } });
    setObraN(best);
  }
  const obraN = $('#obra-n');
  let obraShown = -1;
  function setObraN(i) {
    if (i === obraShown || !obraN) return;
    obraShown = i;
    obraN.textContent = String(i + 1).padStart(2, '0');
  }
  if (obraView) obraView.addEventListener('scroll', nearestCardByScroll, { passive: true });

  /* ------------------------------------------------------------------ */
  /* FAQ                                                                 */
  /* ------------------------------------------------------------------ */
  $$('.faq-i button').forEach(b => {
    b.addEventListener('click', () => {
      const item = b.closest('.faq-i');
      const open = !item.classList.contains('open');
      $$('.faq-i.open').forEach(o => { o.classList.remove('open'); $('button', o).setAttribute('aria-expanded', 'false'); });
      if (open) { item.classList.add('open'); b.setAttribute('aria-expanded', 'true'); }
    });
  });

  /* ------------------------------------------------------------------ */
  /* Formulario → WhatsApp                                               */
  /* ------------------------------------------------------------------ */
  const form = $('#form');
  if (form) {
    const nameIn = $('#f-nombre'), err = $('#e-nombre'), status = $('#f-status');
    nameIn.addEventListener('input', () => { err.textContent = ''; nameIn.closest('.field').classList.remove('bad'); });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const nombre = nameIn.value.trim();
      if (!nombre) {
        err.textContent = 'Cuéntanos tu nombre para saber con quién hablamos.';
        nameIn.closest('.field').classList.add('bad');
        nameIn.focus();
        return;
      }
      if (!waNum) { status.textContent = 'El WhatsApp aún no está disponible.'; return; }
      const tipoEl = form.querySelector('[name=tipo]:checked');
      const serv = $('#f-serv').value;
      const msg = $('#f-msg').value.trim();
      let t = 'Hola, soy ' + nombre + '. Busco plomería' + (tipoEl ? ' ' + tipoEl.value.toLowerCase() : '') + ' en Mexicali.';
      if (serv) t += ' Servicio: ' + serv + '.';
      if (msg) t += ' ' + msg;
      status.textContent = 'Abriendo WhatsApp con tu mensaje…';
      window.open(waURL(t), '_blank', 'noopener');
    });
  }

  /* ------------------------------------------------------------------ */
  /* Botones magnéticos y cursor                                         */
  /* ------------------------------------------------------------------ */
  if (fine && !reduce) {
    $$('.btn').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        const dx = clamp((e.clientX - (r.left + r.width / 2)) * .18, -8, 8);
        const dy = clamp((e.clientY - (r.top + r.height / 2)) * .25, -6, 6);
        b.style.setProperty('--mx', dx.toFixed(1) + 'px'); b.style.setProperty('--my', dy.toFixed(1) + 'px');
      });
      b.addEventListener('pointerleave', () => { b.style.setProperty('--mx', '0px'); b.style.setProperty('--my', '0px'); });
    });
  }

  const cur = { x: -100, y: -100, rx: -100, ry: -100, dot: null, ring: null };
  if (fine && !reduce) {
    cur.dot = document.createElement('div'); cur.dot.className = 'cur-dot'; cur.dot.setAttribute('aria-hidden', 'true');
    cur.ring = document.createElement('div'); cur.ring.className = 'cur-ring'; cur.ring.setAttribute('aria-hidden', 'true');
    body.appendChild(cur.dot); body.appendChild(cur.ring);
    root.classList.add('cur-on');
    window.addEventListener('pointermove', e => { cur.x = e.clientX; cur.y = e.clientY; }, { passive: true });
    document.addEventListener('pointerover', e => {
      const t = e.target;
      const ver = t.closest && t.closest('.gcard:not(.g-end)');
      const big = t.closest && t.closest('a,button,label,.btn');
      cur.ring.classList.toggle('ver', !!ver);
      cur.ring.classList.toggle('big', !ver && !!big);
      cur.ring.textContent = ver ? 'VER' : '';
    });
  }

  /* ------------------------------------------------------------------ */
  /* Inclinación 3D del manómetro del hero                               */
  /* ------------------------------------------------------------------ */
  const tilt = { tx: 0, ty: 0, x: 0, y: 0 };
  const gauge3d = $('#gauge-3d'), heroEl = $('#inicio');
  if (fine && !reduce && heroEl) {
    heroEl.addEventListener('pointermove', e => {
      const r = heroEl.getBoundingClientRect();
      tilt.ty = ((e.clientX - r.left) / r.width - .5) * 18;
      tilt.tx = -((e.clientY - r.top) / r.height - .5) * 18;
    });
    heroEl.addEventListener('pointerleave', () => { tilt.tx = 0; tilt.ty = 0; });
  }

  /* ------------------------------------------------------------------ */
  /* Actualización ligada al scroll                                      */
  /* ------------------------------------------------------------------ */
  let dirty = true;
  let lastSpy = -1;
  let lastPared = -1, lastPres = -1;

  function update() {
    const y = sy;
    // header y progreso
    hdr.classList.toggle('scrolled', y > 24);
    const pr = clamp(y / M.total);
    progEl.style.width = (pr * 100).toFixed(2) + '%';
    if (railFill) { railFill.style.height = (pr * 100).toFixed(2) + '%'; railN.textContent = String(Math.round(pr * 100)).padStart(3, '0'); }

    // sección activa
    let act = 0;
    for (let i = 0; i < M.sec.length; i++) if (M.sec[i] <= y + vh * .4) act = i;
    if (act !== lastSpy) {
      lastSpy = act;
      const id = secIds[act];
      navLinks.forEach(a => a.setAttribute('aria-current', String(a.getAttribute('href') === '#' + id)));
      railLinks.forEach(a => a.classList.toggle('on', a.dataset.sec === id));
      const ni = navLinks.findIndex(a => a.getAttribute('href') === '#' + id);
      if (navDot) {
        if (ni >= 0 && M.navPos) { navDot.style.opacity = ''; navDot.style.transform = 'translateX(' + M.navPos[ni] + 'px)'; }
        else navDot.style.opacity = '0';
      }
    }

    // Frentes móvil: tarjetas que se encogen al cubrirse
    if (vw < 1024 && frentes.length) {
      const inn = frentes.map(f => $('.fr-in', f));
      const prs = frentes.map((f, j) => {
        if (j === 0) return 0;
        const r = f.getBoundingClientRect();
        return clamp(1 - (r.top - (76 + j * 14)) / Math.max(1, r.height * .9));
      });
      inn.forEach((el, i) => {
        let d = 0;
        for (let j = i + 1; j < prs.length; j++) d += prs[j];
        el.style.transform = d > 0.001 ? 'scale(' + (1 - .04 * d).toFixed(4) + ')' : '';
        el.style.filter = d > 0.001 ? 'brightness(' + (1 - .1 * d).toFixed(3) + ')' : '';
      });
    }

    // Pared: la foto crece
    if (sc && paredImg) {
      const p = clamp((y - M.pared.top) / Math.max(1, M.pared.h - vh));
      if (p !== lastPared) {
        lastPared = p;
        const wide = vw >= 1024;
        const cw = wide ? vw * .46 : vw * .78, ch = wide ? vh * .34 : vh * .36;
        const k = ease3(clamp(p / .6));
        const visW = lerp(cw, vw, k), visH = lerp(ch, vh, k), s = lerp(1.25, 1, k);
        const ix = (vw - visW / s) / 2, iy = (vh - visH / s) / 2;
        paredImg.style.clipPath = 'inset(' + iy.toFixed(1) + 'px ' + ix.toFixed(1) + 'px round ' + (28 * (1 - k) / s).toFixed(1) + 'px)';
        paredImg.style.transform = 'scale(' + s.toFixed(4) + ')';
        const o = clamp(1 - k * 1.25);
        if (paredL) { paredL.style.transform = 'translate3d(' + (-k * 40).toFixed(2) + 'vw,0,0)'; paredL.style.opacity = o.toFixed(3); }
        if (paredR) { paredR.style.transform = 'translate3d(' + (k * 40).toFixed(2) + 'vw,0,0)'; paredR.style.opacity = o.toFixed(3); }
        if (paredHint) paredHint.style.opacity = clamp(1 - p * 9).toFixed(2);
        paredStage.classList.toggle('pins', p > .65);
        paredStage.classList.toggle('txt-on', p > .7);
      }
    }

    // Servicios
    if (svcs.length) {
      if (vw >= 1024 && M.svc && y > M.svc.top - vh && y < M.svc.top + M.svc.h) {
        let best = 0, bd = 1e9;
        svcs.forEach((s, k) => {
          const r = s.getBoundingClientRect();
          const d = Math.abs(r.top + r.height / 2 - vh / 2);
          if (d < bd) { bd = d; best = k; }
        });
        setSvc(best);
      }
      if (vw < 1024 && !reduce) {
        $$('[data-par]').forEach(im => {
          const par = im.parentNode, r = par.getBoundingClientRect();
          if (r.bottom < -50 || r.top > vh + 50) return;
          const c = (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2);
          im.style.setProperty('--py', (-c * (+im.dataset.par / 100) * r.height).toFixed(1) + 'px');
        });
      }
    }

    // Prueba de presión
    if (sc && presion && gPres) {
      const p = clamp((y - M.pres.top) / Math.max(1, M.pres.h - vh));
      if (p !== lastPres) {
        lastPres = p;
        gPres.base = 100 * clamp((p - .03) / .82);
        gPres.p = p;
        const si = p < .25 ? 0 : p < .5 ? 1 : p < .75 ? 2 : 3;
        steps.forEach((s, k) => s.classList.toggle('on', k === si));
        if (glassWater) glassWater.style.transform = 'translateY(' + lerp(92, 4, clamp(p / .9)).toFixed(2) + '%)';
        if (lensImg) {
          const lp = clamp((p - .7) / .2);
          lensImg.style.clipPath = 'circle(' + (50 * ease3(lp)).toFixed(2) + '% at 50% 50%)';
          lens.style.setProperty('--lc', clamp((lp - .6) / .4).toFixed(2));
        }
      }
    }

    // Proceso
    if (proc && pSteps.length && M.proc) {
      let f;
      const on = [];
      if (vw < 1024) {
        const trig = y + vh * .62;
        const a = M.pv[0], b = M.pv[M.pv.length - 1];
        f = clamp((trig - a) / Math.max(1, b - a));
        pSteps.forEach((s, i) => on.push(trig >= M.pv[i]));
      } else {
        f = clamp((y + vh * .82 - M.proc.top) / (vh * .5));
        pSteps.forEach((s, i) => on.push(i === 0 ? f > 0.02 : f >= i / 3 - .005));
      }
      proc.style.setProperty('--f', f.toFixed(4));
      pSteps.forEach((s, i) => s.classList.toggle('on', on[i]));
    }

    // Obra: galería horizontal
    if (obra && track) {
      if (sc && vw >= 768 && M.obraDist > 0) {
        const p = clamp((y - M.obra.top) / Math.max(1, M.obraDist / OBRA_VEL));
        const tx = -p * M.obraDist;
        track.style.transform = 'translate3d(' + tx.toFixed(1) + 'px,0,0)';
        let best = 0, bd = 1e9;
        cards.forEach((c, k) => {
          const cx = M.cx[k] + tx;
          const d = Math.abs(cx - vw / 2);
          if (d < bd) { bd = d; best = k; }
          if (cx > -vw * .5 && cx < vw * 1.5) {
            const im = $('img', c);
            im.style.setProperty('--px', (-(cx - vw / 2) / vw * 8).toFixed(2) + '%');
          }
        });
        setObraN(best);
      } else if (track.style.transform) {
        track.style.transform = '';
      }
    }

    // Estándar: etiquetas con paralaje
    if (tags.length && estMedia) {
      const r = estMedia.getBoundingClientRect();
      if (r.bottom > -100 && r.top < vh + 100) {
        const c = (r.top + r.height / 2 - vh / 2) / vh;
        tags.forEach(t => t.style.setProperty('--ty', (-c * (+t.dataset.depth) * 5).toFixed(1) + 'px'));
      }
    }

    // Contacto: el agua sube
    if (conWaves && M.con) {
      const pc = clamp((y + vh - M.con.top) / (M.con.h * .8 + 1));
      conWaves.style.transform = 'translate3d(0,' + ((1 - pc) * 40).toFixed(1) + '%,0)';
    }

    // Pie: CHARLY se llena de agua
    if (footBig && M.fb) {
      const n = clamp((y + vh - M.fb.top) / (M.fb.h + 50));
      footBig.style.setProperty('--nivel', (n * 100).toFixed(1) + '%');
    }
  }

  /* ------------------------------------------------------------------ */
  /* Bucle principal                                                     */
  /* ------------------------------------------------------------------ */
  const mq = { x: 0, w: 0, sv: 0 };
  function measureMq() { if (mqTrack && mqTrack.firstElementChild) mq.w = mqTrack.firstElementChild.offsetWidth; }
  if (mqEl && !reduce) mqEl.classList.add('mq-js');

  let last = performance.now();
  let lastSy = window.scrollY;

  function frame(now) {
    const dt = Math.min(.05, Math.max(.001, (now - last) / 1000));
    last = now; time += dt;
    sy = window.scrollY;

    if (dirty || sy !== lastSy) { update(); revealGeo(); dirty = false; }

    // marquesina con inercia de scroll
    if (!reduce && mq.w) {
      const vel = clamp((sy - lastSy) / dt, -3000, 3000);
      mq.sv += (vel - mq.sv) * .08;
      mq.x -= (mq.w / 40 + mq.sv * .15) * dt;
      if (mq.x <= -mq.w) mq.x += mq.w;
      if (mq.x > 0) mq.x -= mq.w;
      mqTrack.style.transform = 'translate3d(' + mq.x.toFixed(1) + 'px,0,0) skewX(' + clamp(-mq.sv * .004, -8, 8).toFixed(2) + 'deg)';
    }
    lastSy = sy;

    if (!reduce) {
      // manómetro del hero: swing de entrada y oscilación constante
      if (gHero) {
        if (gHero.t0 >= 0) {
          const t = time - gHero.t0;
          if (t < .9) gHero.target = 100;
          else if (t < 1.9) gHero.target = 52;
          else {
            const tt = t - 1.9, ph = tt % 6;
            gHero.target = 52 + 11 * Math.sin(.9 * tt) + 5 * Math.sin(2.3 * tt + 1) + (ph < .8 ? 26 * Math.sin(Math.PI * ph / .8) : 0);
          }
        } else gHero.target = 0;
      }
      if (gPres) {
        if (sc) {
          const b = gPres.base || 0;
          gPres.target = b + ((gPres.p || 0) > .9 ? Math.sin(time * 45) * 1.1 : 0);
        } else gPres.target = 62;
      }
      gauges.forEach(g => {
        g.vel += (90 * (g.target - g.v) - 11 * g.vel) * dt;
        g.v += g.vel * dt;
        drawGauge(g);
      });
      if (gPres && sc && glassLbl) glassLbl.textContent = String(Math.round(clamp(gPres.v, 0, 100))).padStart(3, '0') + ' psi';

      // tuberías
      if (pipes && pipes.visible && !document.hidden) pipes.draw(dt, time);

      // inclinación 3D
      if (gauge3d && heroEl) {
        if (!fine) {
          const r = heroEl.getBoundingClientRect();
          tilt.tx = clamp(-r.top / Math.max(1, r.height), 0, 1) * 14 - 2;
          tilt.ty = 0;
        }
        tilt.x += (tilt.tx - tilt.x) * .08;
        tilt.y += (tilt.ty - tilt.y) * .08;
        gauge3d.style.setProperty('--rx', tilt.x.toFixed(2) + 'deg');
        gauge3d.style.setProperty('--ry', tilt.y.toFixed(2) + 'deg');
        gauge3d.style.setProperty('--gp', (50 - tilt.y * 4 + tilt.x * 2).toFixed(1) + '%');
        const gl = $('.glare', gauge3d);
        if (gl) gl.style.setProperty('--gp', (50 + tilt.y * 4).toFixed(1) + '%');
      }

      // cursor
      if (cur.dot) {
        cur.rx += (cur.x - cur.rx) * .18; cur.ry += (cur.y - cur.ry) * .18;
        cur.dot.style.transform = 'translate3d(' + cur.x + 'px,' + cur.y + 'px,0)';
        cur.ring.style.transform = 'translate3d(' + cur.rx + 'px,' + cur.ry + 'px,0)';
      }
    }
    requestAnimationFrame(frame);
  }

  /* ------------------------------------------------------------------ */
  /* Eventos globales                                                    */
  /* ------------------------------------------------------------------ */
  window.addEventListener('scroll', () => { dirty = true; }, { passive: true });
  let rzT = null;
  let lastW = vw, lastH = vh;
  window.addEventListener('resize', () => {
    dirty = true;
    clearTimeout(rzT);
    rzT = setTimeout(() => {
      queueMeasure();
      measureMq();
      if (pipes && (Math.abs(window.innerWidth - lastW) > 2 || Math.abs(window.innerHeight - lastH) > 140)) {
        pipes.build();
        lastW = window.innerWidth; lastH = window.innerHeight;
      }
      if (vw < 1024) { frStop(); } else { frStart(); }
      revealGeo();
    }, 140);
  });
  if ('ResizeObserver' in window) {
    let roT = null;
    new ResizeObserver(() => { clearTimeout(roT); roT = setTimeout(queueMeasure, 120); }).observe(body);
  }

  /* ------------------------------------------------------------------ */
  /* Inicio                                                              */
  /* ------------------------------------------------------------------ */
  wireWA();
  measure();
  measureMq();
  update();
  revealGeo();
  runLoader();
  requestAnimationFrame(frame);

  window.addEventListener('load', () => { measure(); measureMq(); revealGeo(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measure(); measureMq(); if (pipes) pipes.build(); });
  setTimeout(() => { measure(); measureMq(); revealGeo(); }, 1500);
  setTimeout(() => { revealGeo(); measure(); }, 2000);   // respaldo por geometría tras la carga
  setTimeout(() => { revealGeo(); measure(); }, 4000);
})();
