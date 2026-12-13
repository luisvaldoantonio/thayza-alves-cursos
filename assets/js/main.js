/* ==========================================================================
   Thayza Alves — Cursos de Micropigmentação · comportamento da página
   Sem intro de entrada: a primeira dobra carrega pronta. Animações só ao rolar.
   ========================================================================== */
(() => {
  'use strict';
  const C = window.SITE || {};
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  if (reduce) document.documentElement.classList.add('no-motion');

  /* ---------- links (WhatsApp / Instagram / ano) ---------- */
  const COURSES = C.COURSES || {};
  const waFor = k => `https://wa.me/${C.WHATSAPP_NUMBER || ''}?text=${encodeURIComponent((COURSES[k] && COURSES[k].msg) || C.WHATSAPP_MSG || '')}`;
  const setWa = a => { a.href = waFor(a.dataset.wa); };
  $$('[data-wa]').forEach(setWa);
  if (C.INSTAGRAM) $$('[data-ig]').forEach(a => { a.href = C.INSTAGRAM; });
  $$('[data-year]').forEach(e => { e.textContent = new Date().getFullYear(); });

  /* ---------- Lenis (scroll suave) ---------- */
  let lenis = null;
  const startLenis = () => {
    if (reduce || typeof Lenis === 'undefined') return;
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    window.lenis = lenis;
    if (window.gsap && window.ScrollTrigger) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(t => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  };

  /* âncoras com compensação do header */
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const el = document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    closeMenu();
    const y = el.getBoundingClientRect().top + scrollY - 40;
    if (lenis) lenis.scrollTo(y, { duration: 1.4 }); else scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  });

  /* ---------- header / progresso ---------- */
  const header = $('#header'), bar = $('.progress span');
  const onScroll = () => {
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    header?.classList.toggle('is-scrolled', y > 40);
    if (bar) bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- menu mobile ---------- */
  const burger = $('.burger'), mob = $('#mobmenu');
  function closeMenu() { if (!mob) return; mob.classList.remove('is-open'); mob.setAttribute('aria-hidden', 'true'); burger?.setAttribute('aria-expanded', 'false'); lenis?.start(); }
  burger?.addEventListener('click', () => {
    const open = !mob.classList.contains('is-open');
    mob.classList.toggle('is-open', open); mob.setAttribute('aria-hidden', String(!open)); burger.setAttribute('aria-expanded', String(open));
    open ? lenis?.stop() : lenis?.start();
  });
  addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

  /* ---------- brilho que segue o mouse (hero + cards) ---------- */
  const hero = $('.hero');
  if (fine && hero) hero.addEventListener('pointermove', e => {
    const r = hero.getBoundingClientRect();
    hero.style.setProperty('--gx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
    hero.style.setProperty('--gy', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
  }, { passive: true });
  if (fine) document.addEventListener('pointermove', e => {
    const c = e.target.closest?.('.glowcard'); if (!c) return;
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });

  /* ---------- botões magnéticos ---------- */
  if (fine && !reduce) $$('.magnetic').forEach(b => {
    b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) * 0.18, y = (e.clientY - r.top - r.height / 2) * 0.3;
      b.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
    });
    b.addEventListener('pointerleave', () => { b.style.translate = ''; });
  });

  /* ---------- VSL (YouTube só no clique) ---------- */
  const vslBtn = $('#vslPlay');
  let ytReady = null;
  const loadYT = () => ytReady || (ytReady = new Promise(res => {
    if (window.YT && YT.Player) return res();
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { prev && prev(); res(); };
    const t = document.createElement('script'); t.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(t);
  }));
  vslBtn?.addEventListener('click', async () => {
    if (!C.YOUTUBE_ID || vslBtn.classList.contains('is-loading')) return;
    vslBtn.classList.add('is-loading');
    const frame = $('.vsl__frame'), host = document.createElement('div'), slot = document.createElement('div');
    host.className = 'vsl__player'; host.appendChild(slot); frame.appendChild(host);
    let shown = false;
    const reveal = () => { if (shown) return; shown = true; host.classList.add('is-on'); vslBtn.style.opacity = '0'; setTimeout(() => vslBtn.remove(), 500); };
    try {
      await Promise.race([loadYT(), new Promise((_, rej) => setTimeout(rej, 6000))]);
      new YT.Player(slot, {
        videoId: C.YOUTUBE_ID, host: 'https://www.youtube-nocookie.com',
        playerVars: { autoplay: 1, rel: 0, modestbranding: 1, playsinline: 1 },
        events: { onReady: e => { e.target.playVideo(); setTimeout(reveal, 400); }, onStateChange: e => { if (e.data === 1) reveal(); } }
      });
      setTimeout(reveal, 2500);
    } catch (err) {
      host.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${C.YOUTUBE_ID}?autoplay=1&rel=0&playsinline=1" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen title="Vídeo de apresentação do curso"></iframe>`;
      reveal();
    }
  });

  /* ---------- revelar ao rolar ---------- */
  const revealEls = $$('[data-reveal], [data-stagger], .hl');
  $$('[data-stagger]').forEach(g => [...g.children].forEach((c, i) => { c.style.transitionDelay = `${i * 90}ms`; }));
  if (reduce || !('IntersectionObserver' in window)) revealEls.forEach(el => el.classList.add('is-in'));
  else {
    const io = new IntersectionObserver(items => items.forEach(it => {
      if (!it.isIntersecting) return;
      it.target.classList.add('is-in');
      if (it.target.hasAttribute('data-stagger')) setTimeout(() => [...it.target.children].forEach(c => { c.style.transitionDelay = ''; }), 1600);
      io.unobserve(it.target);
    }), { rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach(el => io.observe(el));
  }

  /* ---------- contadores ---------- */
  const counters = $$('[data-count]');
  const runCount = el => {
    const to = +el.dataset.count; if (to <= 1 || reduce) { el.textContent = to; return; }
    const t0 = performance.now(), dur = 1600;
    const step = now => { const p = clamp((now - t0) / dur, 0, 1); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
    el.textContent = '0'; requestAnimationFrame(step);
  };
  if ('IntersectionObserver' in window) {
    const cio = new IntersectionObserver(items => items.forEach(it => { if (it.isIntersecting) { runCount(it.target); cio.unobserve(it.target); } }), { threshold: .6 });
    counters.forEach(c => cio.observe(c));
  }

  /* ---------- mapeamento interativo ---------- */
  const mapcard = $('#mapcard');
  const hairs = { L: $('#hairsL'), R: $('#hairsR') };
  let hairData = [], mapLocked = false, mapP = 0;
  const NS = 'http://www.w3.org/2000/svg';
  const bez = (t, a, c, b) => (1 - t) * (1 - t) * a + 2 * (1 - t) * t * c + t * t * b;
  if (mapcard) {
    // Soft Shadow: pontos de pigmento que se assentam ao longo da sobrancelha (mais densos na cauda)
    const P0 = [238, 160], P1 = [135, 105], P2 = [94, 157];
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (const side of ['L', 'R']) {
      for (let i = 0; i < 230; i++) {
        const t = Math.pow(rnd(), .7);
        const x = bez(t, P0[0], P1[0], P2[0]), y = bez(t, P0[1], P1[1], P2[1]);
        const tx = 2 * (1 - t) * (P1[0] - P0[0]) + 2 * t * (P2[0] - P1[0]);
        const ty = 2 * (1 - t) * (P1[1] - P0[1]) + 2 * t * (P2[1] - P1[1]);
        const tl = Math.hypot(tx, ty), nx = -ty / tl, ny = tx / tl;
        const th = 16 * Math.pow(1 - t, .7) + 3;
        const off = (rnd() - .5) * th;
        const dot = document.createElementNS(NS, 'circle');
        dot.setAttribute('r', (0.7 + rnd() * 1.1).toFixed(2));
        dot.setAttribute('fill-opacity', (0.12 + 0.75 * Math.pow(t, .8) * rnd()).toFixed(2));
        hairs[side].appendChild(dot);
        hairData.push({ dot, px: x + nx * off, py: y + ny * off, sx: (rnd() - .5) * 70, sy: (rnd() - .5) * 70, d: rnd() * .35 });
      }
    }
    const drawHairs = p => {
      for (const h of hairData) {
        const q = clamp((p - h.d) / (1 - h.d), 0, 1), e = 1 - Math.pow(1 - q, 3);
        h.dot.setAttribute('cx', (h.px + h.sx * (1 - e)).toFixed(1));
        h.dot.setAttribute('cy', (h.py + h.sy * (1 - e)).toFixed(1));
        h.dot.style.opacity = e.toFixed(2);
      }
    };
    // lábios: contorno desenha, cor entra; neutralização vai do tom escuro ao rosado
    const lipLine = $('.lip-line'), lipFill = $('.lip-fill'), lipTag = $('#lipTag');
    const mix = (a, b, t) => '#' + [0, 2, 4].map(i => Math.round(lerp(parseInt(a.substr(i, 2), 16), parseInt(b.substr(i, 2), 16), t)).toString(16).padStart(2, '0')).join('');
    const setLip = (draw, fill, neutral) => {
      lipLine.style.strokeDashoffset = (1 - draw).toFixed(3);
      lipFill.style.transition = 'none';
      lipFill.style.opacity = fill.toFixed(2);
      if (neutral == null) { mapcard.style.setProperty('--lipc', '#C23A46'); mapcard.style.setProperty('--lipc2', '#9A2532'); }
      else { mapcard.style.setProperty('--lipc', mix('6E4B49', 'D9858C', neutral)); mapcard.style.setProperty('--lipc2', mix('4F3432', 'B65C66', neutral)); }
      lipTag.textContent = neutral == null ? (fill > .5 ? 'Cor' : 'Contorno') : (neutral < .5 ? 'Tom escurecido' : 'Tom uniforme');
    };
    const labels = { brow: 'Soft Shadow', lip: 'Labial', neutral: 'Neutralização' };
    const setMode = m => {
      mapcard.dataset.mode = m; $('#mapStep').textContent = labels[m];
      $$('.tab').forEach(t => { const on = t.dataset.mode === m; t.classList.toggle('is-on', on); t.setAttribute('aria-selected', on); });
    };
    // estado da ilustração a partir de um progresso 0..1
    const paint = p => {
      drawHairs(clamp(p / .36, 0, 1));
      if (p < .4) setLip(0, 0, null);
      else if (p < .72) { const q = (p - .4) / .32; setLip(clamp(q / .55, 0, 1), clamp((q - .45) / .45, 0, 1), null); }
      else setLip(1, 1, clamp((p - .76) / .22, 0, 1));
      return p < .4 ? 'brow' : p < .72 ? 'lip' : 'neutral';
    };
    // clique nas abas: anima a etapa escolhida
    let anim = 0;
    const playTo = (from, to, m) => {
      cancelAnimationFrame(anim); const t0 = performance.now(), dur = reduce ? 1 : 1400;
      const f = now => { const k = clamp((now - t0) / dur, 0, 1), e = 1 - Math.pow(1 - k, 3); paint(lerp(from, to, e)); setMode(m); if (k < 1) anim = requestAnimationFrame(f); };
      anim = requestAnimationFrame(f);
    };
    const ranges = { brow: [0, .38], lip: [.4, .71], neutral: [.72, 1] };
    $$('.tab').forEach(t => t.addEventListener('click', () => { mapLocked = true; const r = ranges[t.dataset.mode]; playTo(r[0], r[1], t.dataset.mode); }));
    const updateMap = p => {
      mapP = p; $('#mapBar').style.transform = `scaleX(${p})`;
      if (mapLocked) return;
      setMode(paint(p));
    };
    window.__updateMap = updateMap;
    drawHairs(reduce ? 1 : 0);
    if (reduce) { updateMap(1); }
    // paquímetro segue o cursor
    const svg = $('.mapsvg'), cal = $('#caliper');
    if (fine) {
      svg.addEventListener('pointerenter', () => mapcard.classList.add('is-hover'));
      svg.addEventListener('pointerleave', () => mapcard.classList.remove('is-hover'));
      svg.addEventListener('pointermove', e => {
        const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
        const p = pt.matrixTransform(svg.getScreenCTM().inverse());
        cal.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${((p.x - 300) / 300 * 14 + 18).toFixed(1)})`);
      });
    }
  }

  /* ---------- trilha do conteúdo ---------- */
  const blocks = $$('.block'), modLinks = $$('.mods__nav ol a');
  if (blocks.length && 'IntersectionObserver' in window) {
    const mio = new IntersectionObserver(items => items.forEach(it => {
      if (!it.isIntersecting) return;
      const i = blocks.indexOf(it.target);
      modLinks.forEach((a, k) => a.classList.toggle('is-on', k === i));
      $('#modNow').textContent = String(i + 1).padStart(2, '0');
      $('#modBar').style.transform = `scaleX(${(i + 1) / blocks.length})`;
    }), { rootMargin: '-45% 0px -50% 0px' });
    blocks.forEach(b => mio.observe(b));
  }

  /* ---------- portfólio: carrossel cilíndrico 3D ---------- */
  // ordem de res-01..13: sobrancelhas e lábios intercalados
  const caps = ['Soft Shadow', 'Micropigmentação labial', 'Sobrancelhas sombreadas', 'Olhar valorizado', 'Cor nos lábios', 'Efeito sombreado', 'Simetria', 'Lábios com vida', 'Acabamento suave', 'Leitura do rosto', 'Naturalidade', 'Proporção', 'Sombreado na medida'];
  const results = caps.map((cap, i) => ({ src: `assets/img/res-${String(i + 1).padStart(2, '0')}.webp`, sm: `assets/img/res-${String(i + 1).padStart(2, '0')}-sm.webp`, cap }));
  const cyl = $('#cyl'), ring = $('#cylRing');
  if (cyl && ring) {
    const N = results.length, step = 360 / N;
    const cards = results.map((r, i) => {
      const f = document.createElement('figure'); f.className = 'cyl__card';
      f.innerHTML = `<img src="${r.sm}" data-full="${r.src}" alt="Resultado de micropigmentação ${i + 1} — ${r.cap}" loading="lazy" draggable="false">`;
      ring.appendChild(f); return f;
    });
    const TILT = -6, DEPTH = .55, PARA = .3;
    let R = 0, rot = 0, target = 0, drag = false, lastX = 0, vel = 0, moved = 0, visible = false, hover = false;
    const layout = () => {
      const w = ring.offsetWidth, gap = Math.max(12, w * .11); R = Math.round((w + gap) / (2 * Math.tan(Math.PI / N)));
      cards.forEach((c, i) => { c.style.transform = `rotateY(${i * step}deg) translateZ(${R}px)`; });
    };
    layout(); addEventListener("resize", layout);
    const front = () => ((Math.round(-rot / step) % N) + N) % N;
    let lastFront = -1, tPrev = performance.now(), idle = 0;
    const tick = t => {
      const dt = Math.min(.05, (t - tPrev) / 1000); tPrev = t;
      if (visible) {
        if (!drag && !hover && !reduce) { idle += dt; if (idle > 2.4) { idle = 0; target = Math.round(target / step) * step - step; } } else idle = 0;
        rot = drag ? target : lerp(rot, target, 1 - Math.pow(.0009, dt));
        const lift = R * Math.sin(Math.abs(TILT) * Math.PI / 180);
        ring.style.transform = `translateY(${(-lift).toFixed(1)}px) translateZ(${-R}px) rotateX(${TILT}deg) rotateY(${rot}deg)`;
        cards.forEach((c, i) => {
          const rel = ((i * step + rot) % 360 + 360) % 360, rad = rel * Math.PI / 180, f = (Math.cos(rad) + 1) / 2;
          c.style.filter = `brightness(${(1 - DEPTH * (1 - f)).toFixed(3)})`;
          c.style.opacity = (.25 + .75 * f).toFixed(3);
          c.style.zIndex = Math.round(f * 100);
          c.style.setProperty("--px", (-Math.sin(rad) * PARA * 20).toFixed(2) + "%");
        });
        const fr = front();
        if (fr !== lastFront) { lastFront = fr; cards.forEach((c, i) => c.classList.toggle("is-front", i === fr)); $("#cylCap").textContent = results[fr].cap; }
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    new IntersectionObserver(e => { visible = e[0].isIntersecting; }, { rootMargin: "100px" }).observe(cyl);
    cyl.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") hover = true; });
    cyl.addEventListener("pointerleave", () => { hover = false; });
    cyl.addEventListener("pointerdown", e => { drag = true; moved = 0; vel = 0; lastX = e.clientX; target = rot; cyl.classList.add("is-drag"); cyl.setPointerCapture(e.pointerId); });
    cyl.addEventListener("pointermove", e => {
      if (!drag) return; const dx = e.clientX - lastX; lastX = e.clientX; moved += Math.abs(dx);
      vel = dx * (step / ring.offsetWidth) * 1.1; target += vel;
    });
    const end = e => {
      if (!drag) return; drag = false; cyl.classList.remove("is-drag");
      if (moved < 6) {
        const el = document.elementsFromPoint(e.clientX, e.clientY).find(n => n.classList?.contains("cyl__card"));
        if (el) { const i = cards.indexOf(el); if (i === front()) openLB(i); else { const a = -i * step; target = a + Math.round((rot - a) / 360) * 360; } }
      } else { target += vel * 8; target = Math.round(target / step) * step; }
    };
    cyl.addEventListener("pointerup", end); cyl.addEventListener("pointercancel", end);
    const go = d => { idle = 0; target = Math.round(target / step) * step + d * step; };
    $('#cylPrev').addEventListener('click', () => go(1));
    $('#cylNext').addEventListener('click', () => go(-1));
    cyl.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') go(1); if (e.key === 'ArrowRight') go(-1); if (e.key === 'Enter') openLB(front()); });
  }

  /* ---------- lightbox ---------- */
  const lb = $('#lightbox'); let lbI = 0;
  function openLB(i) {
    if (!lb) return; lbI = (i + results.length) % results.length;
    const r = results[lbI]; $('img', lb).src = r.src; $('img', lb).alt = r.cap; $('.lightbox__cap', lb).textContent = r.cap;
    lb.hidden = false; lenis?.stop(); $('.lightbox__close', lb).focus();
  }
  const closeLB = () => { lb.hidden = true; lenis?.start(); };
  if (lb) {
    $('.lightbox__close', lb).addEventListener('click', closeLB);
    $('.lightbox__nav--prev', lb).addEventListener('click', () => openLB(lbI - 1));
    $('.lightbox__nav--next', lb).addEventListener('click', () => openLB(lbI + 1));
    lb.addEventListener('click', e => { if (e.target === lb) closeLB(); });
    addEventListener('keydown', e => { if (lb.hidden) return; if (e.key === 'Escape') closeLB(); if (e.key === 'ArrowLeft') openLB(lbI - 1); if (e.key === 'ArrowRight') openLB(lbI + 1); });
  }

  /* ---------- lupa ---------- */
  const lupa = $('#lupa'), lens = $('#lupaLens'), lImg = $('#lupaImg');
  if (lupa) {
    let z = 3;
    const place = e => {
      const r = lupa.getBoundingClientRect(); const x = e.clientX - r.left, y = e.clientY - r.top;
      const nw = lImg.naturalWidth || 900, nh = lImg.naturalHeight || 1200;
      const s = Math.max(r.width / nw, r.height / nh), rw = nw * s, rh = nh * s, ox = (r.width - rw) / 2, oy = (r.height - rh) / 2;
      const L = lens.offsetWidth;
      lens.style.left = x + 'px'; lens.style.top = y + 'px';
      lens.style.backgroundImage = `url("${lImg.currentSrc || lImg.src}")`;
      lens.style.backgroundSize = `${rw * z}px ${rh * z}px`;
      lens.style.backgroundPosition = `${-((x - ox) * z - L / 2)}px ${-((y - oy) * z - L / 2)}px`;
    };
    lupa.addEventListener('pointerdown', e => { lupa.classList.add('is-on'); place(e); });
    lupa.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') lupa.classList.add('is-on'); if (lupa.classList.contains('is-on')) place(e); });
    lupa.addEventListener('pointerleave', () => lupa.classList.remove('is-on'));
    lupa.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') lupa.classList.remove('is-on'); });
    $$('.zooms button').forEach(b => b.addEventListener('click', () => { z = +b.dataset.z; $$('.zooms button').forEach(x => x.classList.toggle('is-on', x === b)); }));
    $$('.lupa__thumbs button').forEach(b => b.addEventListener('click', () => { lImg.src = b.dataset.src; $$('.lupa__thumbs button').forEach(x => x.classList.toggle('is-on', x === b)); }));
  }

  /* ---------- TrueFocus ---------- */
  const tf = $('#truefocus');
  if (tf) {
    const words = $$('.tf-word', tf), frame = $('.tf-frame', tf); let i = 0;
    const focus = () => {
      words.forEach((w, k) => w.classList.toggle('is-on', k === i));
      const w = words[i];
      Object.assign(frame.style, { left: w.offsetLeft + 'px', top: w.offsetTop + 'px', width: w.offsetWidth + 'px', height: w.offsetHeight + 'px' });
    };
    focus(); addEventListener('resize', focus);
    document.fonts?.ready.then(focus);
    if (!reduce) setInterval(() => { i = (i + 1) % words.length; focus(); }, 2000);
    words.forEach((w, k) => w.addEventListener('pointerenter', () => { i = k; focus(); }));
  }

  /* ---------- alunas: faixa arrastável ---------- */
  const track = $('#alTrack');
  if (track) {
    const figs = $$('figure', track); $('#alTot').textContent = String(figs.length).padStart(2, '0');
    const upd = () => {
      const max = track.scrollWidth - track.clientWidth; const p = max > 0 ? track.scrollLeft / max : 0;
      $('#alBar').style.transform = `scaleX(${Math.max(.08, p)})`;
      const w = figs[0].offsetWidth + parseFloat(getComputedStyle(track).columnGap || 16);
      $('#alNow').textContent = String(clamp(Math.round(track.scrollLeft / w) + 1, 1, figs.length)).padStart(2, '0');
    };
    track.addEventListener('scroll', upd, { passive: true }); upd();
    const by = d => track.scrollBy({ left: d * (figs[0].offsetWidth + 18), behavior: 'smooth' });
    $('#alPrev').addEventListener('click', () => by(-1)); $('#alNext').addEventListener('click', () => by(1));
    let down = false, sx = 0, sl = 0;
    track.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; sx = e.clientX; sl = track.scrollLeft; track.classList.add('is-drag'); });
    addEventListener('pointermove', e => { if (down) track.scrollLeft = sl - (e.clientX - sx); });
    addEventListener('pointerup', () => { if (!down) return; down = false; track.classList.remove('is-drag'); });
  }

  /* ---------- CTA: parede de fotos ---------- */
  const wall = $('#ctaWall');
  if (wall) {
    const pool = [...results.map(r => r.sm), ...Array.from({ length: 4 }, (_, i) => `assets/img/aluna-${String(i + 1).padStart(2, '0')}-sm.webp`)];
    const cls = ['', 'cta__col--down', '', 'cta__col--down', 'cta__col--wide'];
    cls.forEach((c, ci) => {
      const imgs = Array.from({ length: 7 }, (_, k) => pool[(ci * 5 + k * 3) % pool.length]);
      const html = [...imgs, ...imgs].map(s => `<img src="${s}" alt="" loading="lazy">`).join('');
      wall.insertAdjacentHTML('beforeend', `<div class="cta__col ${c}"><div class="cta__strip">${html}</div></div>`);
    });
  }

  /* ---------- catálogo: filtro + slider + inclinação 3D ---------- */
  const coursesEl = $('#courses'), cBar = $('#coursesBar');
  if (coursesEl) {
    const cards = $$('.course', coursesEl);
    const updBar = () => {
      const max = coursesEl.scrollWidth - coursesEl.clientWidth;
      const vis = cards.filter(c => !c.classList.contains('is-off')).length || 1;
      const p = max > 0 ? coursesEl.scrollLeft / max : 1;
      if (cBar) cBar.style.transform = 'scaleX(' + clamp(1 / vis + p * (1 - 1 / vis), .1, 1) + ')';
    };
    $$('.filter').forEach(b => b.addEventListener('click', () => {
      const f = b.dataset.f;
      $$('.filter').forEach(x => { const on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-selected', on); });
      cards.forEach(c => c.classList.toggle('is-off', f !== 'all' && c.dataset.cat !== f));
      coursesEl.scrollTo({ left: 0, behavior: 'smooth' }); setTimeout(updBar, 350);
    }));
    coursesEl.addEventListener('scroll', updBar, { passive: true }); updBar();
    if (fine && !reduce) cards.forEach(c => {
      c.addEventListener('pointermove', e => {
        const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        c.style.transform = 'perspective(1100px) rotateY(' + (x * 7).toFixed(2) + 'deg) rotateX(' + (-y * 6).toFixed(2) + 'deg) translateY(-6px)';
      });
      c.addEventListener('pointerleave', () => { c.style.transform = ''; });
    });
  }

  /* ---------- qual curso é pra você ---------- */
  const pick = $('#pick');
  if (pick) {
    const data = {
      soft: { img: 'assets/img/res-01.webp', name: 'Soft Shadow <em>Power</em>', txt: 'Para quem quer sobrancelhas com efeito sombreado, natural e elegante.' },
      labial: { img: 'assets/img/res-02.webp', name: 'Micropigmentação <em>Labial</em>', txt: 'Para quem quer devolver cor, contorno e definição aos lábios das clientes.' },
      neutral: { img: 'assets/img/res-08.webp', name: 'Neutralização <em>Labial</em>', txt: 'Para quem quer aprender a trabalhar lábios escurecidos e chegar a um tom mais uniforme.' }
    };
    let busy = 0;
    $$('.opt').forEach(o => o.addEventListener('click', () => {
      const k = o.dataset.k, d = data[k];
      $$('.opt').forEach(x => { const on = x === o; x.classList.toggle('is-on', on); x.setAttribute('aria-checked', on); });
      pick.classList.add('is-swap'); clearTimeout(busy);
      busy = setTimeout(() => {
        $('#pickImg').src = d.img; $('#pickName').innerHTML = d.name; $('#pickTxt').textContent = d.txt;
        const wa = $('#pickWa'); wa.dataset.wa = k; setWa(wa); $('#pickMore').setAttribute('href', '#curso-' + k);
        pick.classList.remove('is-swap');
      }, 380);
    }));
  }

  /* ---------- GSAP: animações ligadas ao scroll ---------- */
  const initGSAP = () => {
    if (!window.gsap || !window.ScrollTrigger) { if (mapcard && window.__updateMap) window.__updateMap(1); return; }
    gsap.registerPlugin(ScrollTrigger);
    if (reduce) return;
    // mapeamento nasce com o scroll
    if (mapcard) ScrollTrigger.create({ trigger: mapcard, start: () => innerWidth < 768 ? 'top 95%' : 'top 85%', end: () => innerWidth < 768 ? 'center 62%' : 'center 50%', invalidateOnRefresh: true, scrub: true, onUpdate: s => window.__updateMap(s.progress) });
    // palavras gigantes
    $$('.folder__ghost').forEach(g => gsap.fromTo(g, { yPercent: 28, opacity: .2 }, { yPercent: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: g.parentElement, start: 'top 95%', end: 'top 35%', scrub: true } }));
    gsap.fromTo('.final__word', { xPercent: -42 }, { xPercent: -58, ease: 'none', scrollTrigger: { trigger: '.final', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.fromTo('.vsl__ghost', { xPercent: 0 }, { xPercent: -12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    // foto da Thayza
    gsap.fromTo('.about__img', { yPercent: 8 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.about__media', start: 'top bottom', end: 'center center', scrub: true } });
    // parede do CTA abre em zoom
    gsap.fromTo('#ctaWall', { scale: 1.25, opacity: .35 }, { scale: 1, opacity: 1, ease: 'none', scrollTrigger: { trigger: '.cta', start: 'top bottom', end: 'top 20%', scrub: 1 } });
    // faixas de palavras com leve parallax
    $$('.words').forEach(w => gsap.fromTo(w.firstElementChild, { y: 24 }, { y: -24, ease: 'none', scrollTrigger: { trigger: w, start: 'top bottom', end: 'bottom top', scrub: true } }));
    addEventListener('load', () => ScrollTrigger.refresh());
  };

  const boot = () => { startLenis(); initGSAP(); };
  if (document.readyState === 'complete' || document.readyState === 'interactive') boot();
  else document.addEventListener('DOMContentLoaded', boot);
})();
