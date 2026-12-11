/* DJ Tanvii — interactions */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const body = document.body;

  /* ---------- Data ---------- */
  const CLIPS = [
    { id: 'v1', title: 'Bombay Cocktail Bar', sub: 'Club set', dur: '0:23' },
    { id: 'v4', title: 'On the CDJs', sub: 'Club set', dur: '0:37' },
    { id: 'v5', title: 'Levernasia', sub: 'Club night', dur: '0:32' },
    { id: 'v9', title: 'Peak hour', sub: 'Club set', dur: '0:55' },
    { id: 'v6', title: 'Day party', sub: 'Private event', dur: '0:20' },
    { id: 'v8', title: 'Open-air stage', sub: 'Live event', dur: '0:38' },
    { id: 'v2', title: 'Night shift', sub: 'Club set', dur: '1:11' },
    { id: 'v3', title: 'Lasers on', sub: 'Levernasia', dur: '1:00' },
    { id: 'v7', title: 'After dark', sub: 'Levernasia', dur: '0:30' },
  ];
  const DIMS = {"bcb-crowd":[1600,1059],"bcb-glow":[1600,1104],"bcb-hands":[1600,1066],"bcb-headphones":[1600,848],"bcb-white":[1600,1066],"club-blue":[1068,1600],"club-red":[1068,1600],"decks-purple":[1068,1600],"host-blush":[899,1600],"host-emerald":[900,1600],"host-floral":[900,1600],"host-pink-mic":[900,1600],"host-stage-mic":[1066,1600],"host-stage-trees":[1600,1067],"host-teal-lehenga":[1202,1600],"host-white-gown":[1199,1600],"jacket-controller":[1067,1600],"levernasia-booth":[1097,1586],"levernasia-crowd":[1600,1065],"levernasia-sign":[1078,1600],"levernasia-wall":[1066,1600],"logo":[986,493],"pink-amber":[1012,1518],"pink-controller":[1067,1600],"pink-headphones":[1067,1600],"pink-shades":[1067,1600],"pink-smile":[1066,1600],"pioneer-black":[1200,1600],"portrait-candid":[1066,1600],"ring":[1199,1600],"street-controller":[1224,1600],"studio-headphones":[1066,1600],"wedding-decks-red":[1200,1600],"wedding-decks-red2":[1201,1600]};
  const PHOTOS = [
    ['ring', 'portrait'], ['bcb-crowd', 'club'], ['host-white-gown', 'stage'], ['pink-controller', 'portrait'],
    ['levernasia-booth', 'club'], ['host-stage-trees', 'stage'], ['decks-purple', 'club'], ['studio-headphones', 'portrait'],
    ['bcb-headphones', 'club'], ['host-floral', 'stage'], ['pink-headphones', 'portrait'], ['wedding-decks-red', 'club'],
    ['levernasia-wall', 'club'], ['host-emerald', 'stage'], ['street-controller', 'portrait'], ['bcb-hands', 'club'],
    ['pink-shades', 'portrait'], ['host-blush', 'stage'], ['club-red', 'club'], ['portrait-candid', 'portrait'],
    ['levernasia-crowd', 'club'], ['host-stage-mic', 'stage'], ['pink-smile', 'portrait'], ['pioneer-black', 'club'],
    ['jacket-controller', 'portrait'], ['host-teal-lehenga', 'stage'], ['bcb-glow', 'club'], ['pink-amber', 'portrait'],
    ['levernasia-sign', 'club'], ['host-pink-mic', 'stage'], ['club-blue', 'club'], ['wedding-decks-red2', 'club'], ['bcb-white', 'club'],
  ];

  /* ---------- Smooth scroll ---------- */
  let lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 1, smoothWheel: true });
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
    lenis.stop();
  }
  const scrollTo = (target) => {
    if (lenis) lenis.scrollTo(target, { offset: 0, duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4) });
    else (typeof target === 'number' ? window.scrollTo({ top: target, behavior: 'smooth' }) : target.scrollIntoView({ behavior: 'smooth' }));
  };
  const lockScroll = (on) => { if (lenis) on ? lenis.stop() : lenis.start(); document.documentElement.style.overflow = on ? 'hidden' : ''; };

  $$('[data-scroll]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    if (!id || !id.startsWith('#')) return;
    e.preventDefault();
    closeMenu();
    scrollTo(id === '#top' ? 0 : $(id));
  }));

  /* ---------- Loader ---------- */
  (() => {
    const bar = $('.loader__bar span'), count = $('.loader__count');
    const critical = ['media/img/ring.jpg', 'media/img/logo.png'];
    let loaded = 0, shown = 0, done = false;
    const total = critical.length + 1;
    critical.forEach((src) => { const i = new Image(); i.onload = i.onerror = () => loaded++; i.src = src; });
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => loaded++);
    const start = performance.now();
    const tick = (now) => {
      const target = Math.min(loaded / total, (now - start) / 1400) * 100;
      shown = lerp(shown, target, 0.12);
      bar.style.width = shown + '%';
      count.textContent = String(Math.round(shown)).padStart(2, '0');
      if (shown > 99.4 && !done) { done = true; finish(); return; }
      if (now - start > 3500 && !done) { done = true; finish(); return; }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    setTimeout(() => { if (!done) { done = true; finish(); } }, 4000); // fallback if rAF is throttled
    function finish() {
      count.textContent = '100';
      setTimeout(() => {
        body.classList.add('is-loaded');
        setTimeout(() => { body.classList.remove('is-loading'); lenis && lenis.start(); }, 700);
      }, 200);
    }
  })();

  /* ---------- Cursor ---------- */
  if (fine) {
    const ring = $('.cursor'), dot = $('.cursor-dot'), label = $('.cursor__label');
    let mx = -100, my = -100, rx = -100, ry = -100;
    addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; body.classList.add('has-cursor'); }, { passive: true });
    document.addEventListener('pointerleave', () => body.classList.remove('has-cursor'));
    const loop = () => {
      rx = lerp(rx, mx, 0.18); ry = lerp(ry, my, 0.18);
      ring.style.transform = `translate3d(${rx}px,${ry}px,0)`;
      dot.style.transform = `translate3d(${mx}px,${my}px,0)`;
      requestAnimationFrame(loop);
    };
    loop();
    document.addEventListener('pointerover', (e) => {
      const t = e.target.closest('[data-cursor],a,button,.reel,.shot,.genre,.venue,.card,input,select,textarea');
      ring.classList.remove('is-hover', 'is-label');
      if (!t) return;
      const txt = t.dataset.cursor || (t.classList.contains('reel') ? 'Play' : t.classList.contains('shot') ? 'View' : '');
      if (txt) { label.textContent = txt; ring.classList.add('is-label'); }
      else ring.classList.add('is-hover');
    });
  }

  /* ---------- Nav ---------- */
  const nav = $('.nav');
  let lastY = 0;
  const onScrollNav = (y) => {
    nav.classList.toggle('is-scrolled', y > 40);
    nav.classList.toggle('is-hidden', y > lastY && y > 600 && !body.classList.contains('menu-open'));
    lastY = y;
  };
  const burger = $('.nav__burger');
  function closeMenu() { body.classList.remove('menu-open'); burger.setAttribute('aria-expanded', 'false'); $('.menu').setAttribute('aria-hidden', 'true'); }
  burger.addEventListener('click', () => {
    const open = !body.classList.contains('menu-open');
    body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    $('.menu').setAttribute('aria-hidden', String(!open));
  });
  const sections = $$('main section[id]');
  const links = $$('.nav__links a');
  const navIO = new IntersectionObserver((ents) => ents.forEach((en) => {
    if (en.isIntersecting) links.forEach((l) => l.classList.toggle('is-active', l.getAttribute('href') === '#' + en.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach((s) => navIO.observe(s));

  /* ---------- Reveal ---------- */
  const revealIO = new IntersectionObserver((ents) => ents.forEach((en) => {
    if (!en.isIntersecting) return;
    en.target.classList.add('in');
    revealIO.unobserve(en.target);
  }), { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
  const setupReveal = (root = document) => {
    $$('.reveal-up', root).forEach((el) => {
      const sibs = [...el.parentElement.children].filter((c) => c.classList.contains('reveal-up'));
      el.style.setProperty('--d', (sibs.indexOf(el) * 0.08).toFixed(2) + 's');
      revealIO.observe(el);
    });
  };
  setupReveal();

  /* ---------- Hero spotlight + tilt ---------- */
  const hero = $('.hero'), photo = $('.hero__photo'), heroBg = $('.hero__bg');
  if (hero) {
    let tx = 0.72, ty = 0.4, cx = tx, cy = ty, active = false, idleT = 0;
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width; ty = (e.clientY - r.top) / r.height; active = true; idleT = performance.now();
    });
    hero.addEventListener('pointerleave', () => { active = false; });
    const loop = (now) => {
      if (!active || now - idleT > 2500) { // gentle sweeping stage light when idle
        const t = now / 1000;
        tx = 0.66 + Math.sin(t * 0.45) * 0.2; ty = 0.42 + Math.sin(t * 0.7) * 0.18;
      }
      cx = lerp(cx, tx, 0.06); cy = lerp(cy, ty, 0.06);
      hero.style.setProperty('--mx', (cx * 100).toFixed(2) + '%');
      hero.style.setProperty('--my', (cy * 100).toFixed(2) + '%');
      if (fine && photo && innerWidth > 900) {
        const rx = (cy - 0.5) * -6, ry = (cx - 0.5) * 8;
        photo.style.transform = `perspective(1200px) rotateX(${rx}deg) rotateY(${ry}deg)`;
      }
      requestAnimationFrame(loop);
    };
    if (!reduce) requestAnimationFrame(loop);
  }

  /* ---------- Scroll-driven: parallax, nav, reels progress ---------- */
  const para = $$('[data-speed]');
  const onScroll = () => {
    const y = lenis ? lenis.scroll : scrollY;
    onScrollNav(y);
    if (innerWidth > 900) para.forEach((el) => {
      const r = el.parentElement.getBoundingClientRect();
      const off = (r.top + r.height / 2 - innerHeight / 2) * parseFloat(el.dataset.speed);
      el.style.transform = `translate3d(0,${off.toFixed(1)}px,0)`;
    });
    if (hero && photo && innerWidth > 900) {
      const p = clamp(y / innerHeight, 0, 1);
      $('.hero__content').style.transform = `translate3d(0,${p * 80}px,0)`;
      $('.hero__content').style.opacity = 1 - p * 1.2;
    }
  };
  if (lenis) lenis.on('scroll', onScroll); else addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // pause hero / contact bg videos offscreen
  const bgIO = new IntersectionObserver((ents) => ents.forEach((en) => {
    const v = en.target;
    if (en.isIntersecting) { if (v.preload === 'none') v.preload = 'auto'; v.play().catch(() => {}); } else v.pause();
  }), { threshold: 0.05 });
  [heroBg, $('.contact__bg')].forEach((v) => v && bgIO.observe(v));

  /* ---------- Counters ---------- */
  const countIO = new IntersectionObserver((ents) => ents.forEach((en) => {
    if (!en.isIntersecting) return;
    const el = en.target, end = +el.dataset.count, t0 = performance.now(), d = 1600;
    const step = (now) => {
      const p = clamp((now - t0) / d, 0, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(end * e);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    countIO.unobserve(el);
  }), { threshold: 0.6 });
  $$('[data-count]').forEach((el) => countIO.observe(el));

  /* ---------- Genres: floating image ---------- */
  const float = $('.genre-float'), fImg = float && $('img', float);
  if (float && fine) {
    let fx = 0, fy = 0, px = 0, py = 0, rot = 0, on = false;
    $$('.genre').forEach((g) => {
      const pre = new Image(); pre.src = g.dataset.img;
      g.addEventListener('pointerenter', () => { fImg.src = g.dataset.img; on = true; float.classList.add('is-on'); });
      g.addEventListener('pointerleave', () => { on = false; float.classList.remove('is-on'); });
    });
    addEventListener('pointermove', (e) => { fx = e.clientX; fy = e.clientY; }, { passive: true });
    const loop = () => {
      const nx = lerp(px, fx, 0.12), ny = lerp(py, fy, 0.12);
      rot = lerp(rot, clamp((fx - px) * 0.15, -14, 14), 0.1);
      px = nx; py = ny;
      float.style.transform = `translate3d(${px - 150}px,${py - 190}px,0) rotate(${rot}deg) scale(${on ? 1 : 0.85})`;
      requestAnimationFrame(loop);
    };
    loop();
  }

  /* ---------- Channel LED meters ---------- */
  const channels = $$('.channel');
  const visible = new Set();
  const chIO = new IntersectionObserver((ents) => ents.forEach((en) => en.isIntersecting ? visible.add(en.target) : visible.delete(en.target)), { threshold: 0.2 });
  channels.forEach((c, i) => { chIO.observe(c); c._lvl = 0; c._seed = i * 1.7; c.addEventListener('pointerenter', () => c._hot = true); c.addEventListener('pointerleave', () => c._hot = false); });
  const bpm = 124, beat = 60000 / bpm;
  setInterval(() => {
    const now = performance.now();
    visible.forEach((c) => {
      const phase = (now % beat) / beat; // kick decay
      const kick = Math.pow(1 - phase, 2.2);
      const wobble = (Math.sin(now / 340 + c._seed) + 1) / 2;
      let target = (c._hot ? 6.5 : 3) + kick * (c._hot ? 5.5 : 4) + wobble * 2 + Math.random() * 1.2;
      c._lvl = target > c._lvl ? target : lerp(c._lvl, target, 0.35);
      const n = Math.round(clamp(c._lvl, 0, 12));
      $$('.meter i', c).forEach((led, k) => led.classList.toggle('on', k < n));
    });
  }, reduce ? 1000 : 70);

  /* ---------- Drag-to-scroll (mouse) with momentum ---------- */
  $$('[data-drag]').forEach((el) => {
    let down = false, sx = 0, sl = 0, v = 0, lx = 0, moved = 0, raf;
    el.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse') return;
      down = true; moved = 0; sx = lx = e.clientX; sl = el.scrollLeft; v = 0; cancelAnimationFrame(raf);
    });
    addEventListener('pointermove', (e) => {
      if (!down) return;
      const dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx));
      if (moved > 5) el.classList.add('is-dragging');
      el.scrollLeft = sl - dx; v = e.clientX - lx; lx = e.clientX;
    });
    addEventListener('pointerup', () => {
      if (!down) return; down = false;
      setTimeout(() => el.classList.remove('is-dragging'), 0);
      const glide = () => { if (Math.abs(v) < 0.4) return; el.scrollLeft -= v; v *= 0.94; raf = requestAnimationFrame(glide); };
      glide();
    });
    el.addEventListener('click', (e) => { if (moved > 5) { e.preventDefault(); e.stopPropagation(); } }, true);
    // translate vertical wheel into horizontal only when shift held; trackpads scroll natively
  });

  /* ---------- Reels ---------- */
  const track = $('.reels__track'), reelsEl = $('.reels'), prog = $('.reels__progress span');
  CLIPS.forEach((c, i) => {
    const el = document.createElement('article');
    el.className = 'reel' + (c.wide ? ' reel--wide' : '');
    el.dataset.index = i;
    el.innerHTML = `
      <img src="media/video/${c.id}.jpg" alt="${c.title} — video still" loading="lazy">
      <video muted loop playsinline preload="none" data-src="media/video/${c.id}.mp4"></video>
      <span class="reel__badge">Live</span><span class="reel__dur">${c.dur}</span>
      <div class="reel__meta"><div><span class="reel__title">${c.title}</span><span class="reel__sub">${c.sub}</span></div><span class="reel__play" aria-hidden="true"></span></div>`;
    el.tabIndex = 0;
    el.setAttribute('role', 'button');
    el.setAttribute('aria-label', `Play ${c.title}`);
    track.appendChild(el);
  });
  const reels = $$('.reel');
  const preview = (el, on) => {
    const v = $('video', el);
    if (on) {
      if (!v.src) v.src = v.dataset.src;
      v.play().then(() => el.classList.add('is-playing')).catch(() => {});
    } else { v.pause(); el.classList.remove('is-playing'); }
  };
  if (fine) reels.forEach((el) => {
    el.addEventListener('pointerenter', () => preview(el, true));
    el.addEventListener('pointerleave', () => preview(el, false));
  });
  else {
    const rIO = new IntersectionObserver((ents) => ents.forEach((en) => preview(en.target, en.intersectionRatio > 0.7)), { threshold: [0, 0.7, 1] });
    reels.forEach((el) => rIO.observe(el));
  }
  reels.forEach((el) => {
    el.addEventListener('click', () => openPlayer(+el.dataset.index));
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openPlayer(+el.dataset.index); } });
  });
  const updateProg = () => {
    const max = reelsEl.scrollWidth - reelsEl.clientWidth;
    const w = (reelsEl.clientWidth / reelsEl.scrollWidth) * 100;
    prog.style.width = w + '%';
    prog.style.transform = `translateX(${max ? (reelsEl.scrollLeft / max) * (100 / w * 100 - 100) : 0}%)`;
  };
  reelsEl.addEventListener('scroll', updateProg, { passive: true });
  addEventListener('resize', updateProg);
  updateProg();

  /* ---------- Video player w/ audio visualiser ---------- */
  const player = $('.player'), pv = $('.player__video'), canvas = $('.player__viz'), ctx2d = canvas.getContext('2d');
  const seek = $('.player__seek'), seekFill = $('.player__seek span'), timeEl = $('.player__time');
  let cur = 0, actx, analyser, srcNode, freq, vizRaf;
  const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  function ensureAudio() {
    if (actx) return;
    try {
      actx = new (window.AudioContext || window.webkitAudioContext)();
      srcNode = actx.createMediaElementSource(pv);
      analyser = actx.createAnalyser(); analyser.fftSize = 256; analyser.smoothingTimeConstant = 0.8;
      srcNode.connect(analyser); analyser.connect(actx.destination);
      freq = new Uint8Array(analyser.frequencyBinCount);
    } catch (e) { actx = null; }
  }
  function drawViz() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (canvas.width !== w * dpr) { canvas.width = w * dpr; canvas.height = h * dpr; }
    ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx2d.clearRect(0, 0, w, h);
    if (analyser) analyser.getByteFrequencyData(freq);
    const bars = 64, gap = 3, bw = (w - gap * bars) / bars, mid = bars / 2;
    for (let i = 0; i < bars; i++) {
      const k = Math.abs(i - mid + 0.5); // mirror from centre
      const bin = Math.floor((k / mid) * 70) + 1;
      const val = freq ? freq[bin] / 255 : 0;
      const bh = Math.max(2, Math.pow(val, 1.4) * h);
      const g = ctx2d.createLinearGradient(0, h, 0, h - bh);
      g.addColorStop(0, 'rgba(255,45,135,0.9)'); g.addColorStop(1, 'rgba(255,178,74,0.75)');
      ctx2d.fillStyle = g;
      ctx2d.fillRect(i * (bw + gap), h - bh, bw, bh);
    }
    vizRaf = requestAnimationFrame(drawViz);
  }
  function load(i) {
    cur = (i + CLIPS.length) % CLIPS.length;
    pv.src = `media/video/${CLIPS[cur].id}.mp4`;
    pv.poster = `media/video/${CLIPS[cur].id}.jpg`;
    pv.play().catch(() => {});
  }
  function openPlayer(i) {
    reels.forEach((el) => preview(el, false));
    ensureAudio(); actx && actx.resume();
    load(i);
    player.classList.add('is-open'); player.setAttribute('aria-hidden', 'false');
    lockScroll(true);
    cancelAnimationFrame(vizRaf); drawViz();
    $('.player__close').focus({ preventScroll: true });
  }
  function closePlayer() {
    pv.pause(); player.classList.remove('is-open'); player.setAttribute('aria-hidden', 'true');
    lockScroll(false); cancelAnimationFrame(vizRaf);
  }
  pv.addEventListener('play', () => player.classList.add('is-playing'));
  pv.addEventListener('pause', () => player.classList.remove('is-playing'));
  pv.addEventListener('timeupdate', () => { seekFill.style.width = (pv.currentTime / pv.duration * 100 || 0) + '%'; timeEl.textContent = fmt(pv.currentTime); });
  pv.addEventListener('ended', () => load(cur + 1));
  pv.addEventListener('click', () => pv.paused ? pv.play() : pv.pause());
  $('.player__toggle').addEventListener('click', () => pv.paused ? pv.play() : pv.pause());
  $('.player__prev').addEventListener('click', () => load(cur - 1));
  $('.player__next').addEventListener('click', () => load(cur + 1));
  $('.player__close').addEventListener('click', closePlayer);
  player.addEventListener('click', (e) => { if (e.target === player) closePlayer(); });
  seek.addEventListener('click', (e) => { const r = seek.getBoundingClientRect(); pv.currentTime = ((e.clientX - r.left) / r.width) * pv.duration; });

  /* ---------- DJ vs Host compare ---------- */
  const cmp = $('.compare'), handle = $('.compare__handle');
  if (cmp) {
    let dragging = false, pos = 50, target = 50, autoplay = true;
    const set = (p) => { pos = p; cmp.style.setProperty('--pos', p + '%'); handle.setAttribute('aria-valuenow', Math.round(p)); };
    const fromEvent = (e) => { const r = cmp.getBoundingClientRect(); return clamp(((e.clientX - r.left) / r.width) * 100, 0, 100); };
    cmp.addEventListener('pointerdown', (e) => { dragging = true; autoplay = false; target = fromEvent(e); cmp.setPointerCapture(e.pointerId); });
    cmp.addEventListener('pointermove', (e) => { if (dragging || (fine && !autoplay)) target = fromEvent(e); });
    cmp.addEventListener('pointerenter', () => { if (fine) autoplay = false; });
    cmp.addEventListener('pointerup', () => { dragging = false; });
    handle.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { autoplay = false; target = clamp(target - 5, 0, 100); }
      if (e.key === 'ArrowRight') { autoplay = false; target = clamp(target + 5, 0, 100); }
    });
    // teaser: sweep once when it scrolls into view
    let t0 = 0;
    new IntersectionObserver((ents) => { if (ents[0].isIntersecting && !t0) t0 = performance.now(); }, { threshold: 0.5 }).observe(cmp);
    const loop = (now) => {
      if (autoplay && t0) {
        const t = (now - t0) / 1000;
        target = t < 3.2 ? 50 + Math.sin(t * 1.9) * 28 * (1 - t / 3.2) : 50;
      }
      set(lerp(pos, target, 0.14));
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  /* ---------- Venues ---------- */
  $$('.genre').forEach((v) => v.style.setProperty('--img', `url("${new URL(v.dataset.img, location.href).href}")`));
  if (!fine) { const a = $('.sound .section-head__aside'); if (a) a.textContent = 'Seven sounds, one dance floor.'; }
  $$('.venue').forEach((v) => v.style.setProperty('--img', `url("${new URL(v.dataset.img, location.href).href}")`));

  /* ---------- Gallery + lightbox ---------- */
  const masonry = $('.masonry');
  PHOTOS.forEach(([name, cat], i) => {
    const f = document.createElement('figure');
    f.className = 'shot reveal-up'; f.dataset.cat = cat; f.dataset.i = i;
    const [w, h] = DIMS[name] || [800, 1000];
    f.innerHTML = `<img src="media/img/${name}.jpg" width="${w}" height="${h}" alt="Tanvi Miglani — ${name.replace(/-/g, ' ')}" loading="lazy">`;
    masonry.appendChild(f);
  });
  $$('.shot').forEach((el, i) => { el.style.setProperty('--d', ((i % 4) * 0.07).toFixed(2) + 's'); revealIO.observe(el); });
  $$('.filters button').forEach((b) => b.addEventListener('click', () => {
    $$('.filters button').forEach((x) => x.classList.toggle('is-active', x === b));
    const f = b.dataset.filter;
    $$('.shot').forEach((s) => s.classList.toggle('is-hidden', f !== 'all' && s.dataset.cat !== f));
    lenis && lenis.resize();
  }));
  const lb = $('.lightbox'), lbImg = $('.lightbox__img'), lbCount = $('.lightbox__count');
  let lbList = [], lbI = 0;
  const lbShow = (i) => {
    lbI = (i + lbList.length) % lbList.length;
    lbImg.classList.add('is-swap');
    const src = $('img', lbList[lbI]).src, alt = $('img', lbList[lbI]).alt;
    const pre = new Image(); pre.onload = () => { lbImg.src = src; lbImg.alt = alt; lbImg.classList.remove('is-swap'); }; pre.src = src;
    lbCount.textContent = `${String(lbI + 1).padStart(2, '0')} / ${String(lbList.length).padStart(2, '0')}`;
  };
  masonry.addEventListener('click', (e) => {
    const s = e.target.closest('.shot'); if (!s) return;
    lbList = $$('.shot:not(.is-hidden)');
    lbShow(lbList.indexOf(s));
    lb.classList.add('is-open'); lb.setAttribute('aria-hidden', 'false'); lockScroll(true);
  });
  const lbClose = () => { lb.classList.remove('is-open'); lb.setAttribute('aria-hidden', 'true'); lockScroll(false); };
  $('.lightbox__close').addEventListener('click', lbClose);
  $('.lightbox__nav--prev').addEventListener('click', () => lbShow(lbI - 1));
  $('.lightbox__nav--next').addEventListener('click', () => lbShow(lbI + 1));
  lb.addEventListener('click', (e) => { if (e.target === lb) lbClose(); });
  let tsx = 0;
  lb.addEventListener('touchstart', (e) => { tsx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', (e) => { const dx = e.changedTouches[0].clientX - tsx; if (Math.abs(dx) > 50) lbShow(lbI + (dx < 0 ? 1 : -1)); });

  addEventListener('keydown', (e) => {
    if (lb.classList.contains('is-open')) {
      if (e.key === 'Escape') lbClose();
      if (e.key === 'ArrowRight') lbShow(lbI + 1);
      if (e.key === 'ArrowLeft') lbShow(lbI - 1);
    } else if (player.classList.contains('is-open')) {
      if (e.key === 'Escape') closePlayer();
      if (e.key === 'ArrowRight') load(cur + 1);
      if (e.key === 'ArrowLeft') load(cur - 1);
      if (e.key === ' ') { e.preventDefault(); pv.paused ? pv.play() : pv.pause(); }
    } else if (e.key === 'Escape') closeMenu();
  });

  /* ---------- Booking form → email ---------- */
  const form = $('.form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let ok = true;
    ['name', 'type'].forEach((n) => {
      const el = form.elements[n], bad = !el.value.trim();
      el.closest('.field').classList.toggle('is-error', bad); if (bad) ok = false;
    });
    if (!ok) return;
    const d = Object.fromEntries(new FormData(form));
    const subject = `Booking enquiry: ${d.type}${d.date ? ' on ' + d.date : ''}`;
    const lines = [`Hi Tanvi,`, ``, `Name: ${d.name}`, `Event: ${d.type}`, `Need: ${d.role}`, `Date: ${d.date || 'TBC'}`, `City: ${d.city || 'TBC'}`, ``, d.msg || ''];
    location.href = `mailto:miglanitanvi@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
  });
  $$('.field input, .field select').forEach((el) => el.addEventListener('input', () => el.closest('.field').classList.remove('is-error')));

  $('#year').textContent = new Date().getFullYear();
})();
