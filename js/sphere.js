// "Built so far", as a sphere of cards you can spin. Voyage mode only; the Professional list is plain rows.
// The cards are read from the <ol class="built"> in the page, so there is one list to edit.
(() => {
  const root = document.documentElement;
  if ((root.dataset.mode || 'voyage') !== 'voyage') return;
  const el = document.getElementById('orbit'), list = document.querySelectorAll('ol.built li');
  if (!el || !list.length) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stage = el.querySelector('.orbit-stage'), sphere = el.querySelector('.orbit-sphere'), info = el.querySelector('.orbit-info');
  const cnt = el.querySelector('.orbit-count b'), tot = el.querySelector('.orbit-count small'), title = el.querySelector('.orbit-title');
  const desc = el.querySelector('.orbit-desc'), stack = el.querySelector('.orbit-stack'), bar = el.querySelector('.orbit-bar i');

  const IC = {
    ai: '<path d="M11 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
    api: '<path d="M8 4C6 4 5 5 5 7v2c0 1.5-1 3-2 3 1 0 2 1.500 2 3v2c0 2 1 3 3 3M16 4c2 0 3 1 3 3v2c0 1.500 1 3 2 3-1 0-2 1.500-2 3v2c0 2-1 3-3 3"/>',
    pwa: '<rect x="7" y="2.500" width="10" height="19" rx="2.500"/><path d="M12 8v6M9.500 11.500L12 14l2.500-2.500"/>',
    web: '<rect x="3" y="4" width="18" height="16" rx="2.500"/><path d="M3 9h18M6.500 6.500h.01M9 6.500h.01"/>',
    desktop: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
    phone: '<rect x="7" y="2.500" width="10" height="19" rx="2.500"/><path d="M11 18.500h2"/>',
    code: '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M14 5l-4 14"/>',
    chain: '<path d="M12 2.500l8.500 4.800v9.400L12 21.500l-8.500-4.800V7.300z"/><path d="M12 12l8.500-4.700M12 12v9.500M12 12L3.500 7.300"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3"/>',
    gear: '<circle cx="12" cy="12" r="3.800"/><path d="M12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3M5.300 5.300l2.100 2.100M16.600 16.600l2.100 2.100M18.700 5.300l-2.100 2.100M7.400 16.600l-2.100 2.100"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3.500 3.300 3.500 14.700 0 18M12 3c-3.500 3.300-3.500 14.700 0 18"/>'
  };
  const items = [...list].map(li => ({ icon: li.dataset.icon, name: li.querySelector('b').textContent, text: li.querySelector('span').textContent, tech: li.querySelector('em').textContent }));
  const cap = t => t.charAt(0).toUpperCase() + t.slice(1), n = items.length;
  tot.textContent = '/ ' + String(n).padStart(2, '0');

  /* ---------- spread the cards over a sphere (Fibonacci spiral) ---------- */
  const GOLD = Math.PI * (3 - Math.sqrt(5)), tiles = [];
  items.forEach((it, i) => {
    const lat = Math.asin(1 - 2 * (i + .5) / n), lon = i * GOLD;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'otile';
    b.style.setProperty('--lat', (lat * 180 / Math.PI).toFixed(2) + 'deg'); b.style.setProperty('--lon', (lon * 180 / Math.PI).toFixed(2) + 'deg');
    b.setAttribute('aria-label', `${it.name}: ${it.text}`);
    b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${IC[it.icon] || IC.globe}</svg><span><b>${cap(it.name.replace(/^An? /, ''))}</b><em>${it.tech}</em></span>`;
    b.addEventListener('click', () => { if (moved) return; focus(i); });
    sphere.appendChild(b);
    const x = Math.sin(lon) * Math.cos(lat), y = -Math.sin(lat), z = Math.cos(lon) * Math.cos(lat);
    tiles.push({ b, lat, lon, x, y, z });
  });

  /* ---------- rotation state ---------- */
  const D2R = Math.PI / 180, TAU = Math.PI * 2;
  let ry = 0, rx = -14 * D2R, vy = 0, vx = 0, idle = 0, dragging = false, moved = false, tw = null, front = -1, sel = -1, visible = false, last = 0;
  const wrapPi = a => { a = (a + Math.PI) % TAU; if (a < 0) a += TAU; return a - Math.PI; };

  function depthAndFront() {
    const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx);
    let best = -2, bi = 0;
    tiles.forEach((t, i) => {
      const z1 = -t.x * sy + t.z * cy, z2 = t.y * sx + z1 * cx;     // how far this card faces the viewer, -1 … 1
      t.b.style.opacity = (.28 + .72 * Math.max(0, Math.min(1, (z2 + .25) / 1.1))).toFixed(2);
      t.b.style.zIndex = Math.round((z2 + 1) * 50);
      if (z2 > best) { best = z2; bi = i; }
    });
    return bi;
  }
  function draw() {
    sphere.style.transform = `rotateX(${rx}rad) rotateY(${ry}rad)`;
    const f = depthAndFront();
    if (f !== front) show(f);
  }
  function show(i) {
    front = i; const it = items[i];
    info.classList.add('swap');
    clearTimeout(show.t);
    show.t = setTimeout(() => {
      cnt.textContent = String(i + 1).padStart(2, '0'); title.textContent = it.name; desc.textContent = it.text; stack.textContent = it.tech;
      bar.style.width = ((i + 1) / n * 100).toFixed(1) + '%'; info.classList.remove('swap');
    }, reduce ? 0 : 160);
  }

  // bring card i to the front (shortest way round), and lift it
  function focus(i) {
    const t = tiles[i];
    const toY = -t.lon, toX = Math.max(-1, Math.min(1, -t.lat));
    const from = { y: ry, x: rx }, dy = wrapPi(toY - ry), dx = toX - rx, ms = reduce ? 0 : 900, t0 = performance.now();
    vy = vx = 0; idle = 0;
    tiles.forEach(o => o.b.classList.remove('sel')); sel = i; t.b.classList.add('sel');
    tw = { t0, ms, from, dy, dx };
    if (!visible || !ms) { ry = from.y + dy; rx = from.x + dx; tw = null; draw(); }
  }
  const step = d => focus(((front < 0 ? 0 : front) + d + n) % n);
  el.querySelector('#orbNext').onclick = () => step(1);
  el.querySelector('#orbPrev').onclick = () => step(-1);
  stage.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); step(1); }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); step(-1); }
  });

  /* ---------- drag to spin, with a little inertia ---------- */
  let px = 0, py = 0, sx0 = 0, sy0 = 0, pid = null;
  stage.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    pid = e.pointerId; px = sx0 = e.clientX; py = sy0 = e.clientY; moved = false; dragging = true; vy = vx = 0; tw = null; idle = 0;
  });
  addEventListener('pointermove', e => {
    if (!dragging || e.pointerId !== pid) return;
    if (!moved && Math.hypot(e.clientX - sx0, e.clientY - sy0) > 6) {
      moved = true; stage.classList.add('drag'); tiles.forEach(o => o.b.classList.remove('sel')); sel = -1;
      try { stage.setPointerCapture(pid); } catch (_) {}
    }
    if (!moved) return;
    const dx = e.clientX - px, dy = e.clientY - py; px = e.clientX; py = e.clientY;
    const k = .0085;
    ry += dx * k; vy = dx * k;
    if (e.pointerType === 'mouse') { rx = Math.max(-1.1, Math.min(1.1, rx - dy * k)); vx = -dy * k; }
    draw();
  });
  const up = e => {
    if (!dragging || (e && e.pointerId !== pid)) return;
    dragging = false; stage.classList.remove('drag'); idle = 0;
    setTimeout(() => { moved = false; }, 0);
  };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);

  /* ---------- the loop runs only while the sphere is on screen ---------- */
  function tick(now) {
    if (!visible) return;
    const dt = Math.min(48, now - (last || now)); last = now;
    if (tw) {
      const t = Math.min(1, (now - tw.t0) / tw.ms), e = 1 - Math.pow(1 - t, 3);
      ry = tw.from.y + tw.dy * e; rx = tw.from.x + tw.dx * e; if (t >= 1) tw = null;
      draw();
    } else if (!dragging) {
      if (Math.abs(vy) > 1e-4 || Math.abs(vx) > 1e-4) { ry += vy; rx = Math.max(-1.1, Math.min(1.1, rx + vx)); vy *= .94; vx *= .94; draw(); idle = 0; }
      else {
        idle += dt;
        if (!reduce && idle > 2600) {           // after a pause, drift again, and ease back to a gentle tilt
          if (sel >= 0) { tiles[sel].b.classList.remove('sel'); sel = -1; }
          ry += dt * .00032; rx += (-14 * D2R - rx) * .02; draw();
        }
      }
    }
    requestAnimationFrame(tick);
  }
  new IntersectionObserver(es => {
    const v = es[0].isIntersecting;
    if (v && !visible) { visible = true; last = 0; requestAnimationFrame(tick); } else if (!v) visible = false;
  }, { rootMargin: '120px' }).observe(stage);

  el.hidden = false;
  draw(); clearTimeout(show.t); info.classList.remove('swap');
  { const it = items[front], i = front; cnt.textContent = String(i + 1).padStart(2, '0'); title.textContent = it.name; desc.textContent = it.text; stack.textContent = it.tech; bar.style.width = ((i + 1) / n * 100).toFixed(1) + '%'; }
})();
