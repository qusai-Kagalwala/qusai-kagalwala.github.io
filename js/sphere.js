// "Built so far" as a football you can spin. Voyage mode only; the Professional lists are plain rows.
// 12 pentagons = the builds (ol.built), 20 hexagons = what they took (ul.caps): a truncated icosahedron,
// so the tiles meet edge to edge and the ball is fully covered. Both lists live in the page: one place to edit.
(() => {
  const root = document.documentElement;
  if ((root.dataset.mode || 'voyage') !== 'voyage') return;
  const el = document.getElementById('orbit'), builds = document.querySelectorAll('ol.built li'), caps = document.querySelectorAll('ul.caps li');
  if (!el || builds.length !== 12 || caps.length !== 20) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stage = el.querySelector('.orbit-stage'), sphere = el.querySelector('.orbit-sphere'), info = el.querySelector('.orbit-info');
  const cnt = el.querySelector('.orbit-count b'), tot = el.querySelector('.orbit-count small'), title = el.querySelector('.orbit-title');
  const desc = el.querySelector('.orbit-desc'), stack = el.querySelector('.orbit-stack'), bar = el.querySelector('.orbit-bar i'), kind = el.querySelector('.orbit-kind');

  const IC = {
    ai: '<path d="M11 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
    api: '<path d="M8 4C6 4 5 5 5 7v2c0 1.5-1 3-2 3 1 0 2 1.5 2 3v2c0 2 1 3 3 3M16 4c2 0 3 1 3 3v2c0 1.5 1 3 2 3-1 0-2 1.5-2 3v2c0 2-1 3-3 3"/>',
    pwa: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M12 8v6M9.5 11.5L12 14l2.5-2.5"/>',
    web: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 9h18M6.5 6.5h.01M9 6.5h.01"/>',
    desktop: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
    phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
    code: '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M14 5l-4 14"/>',
    chain: '<path d="M12 2.5l8.5 4.8v9.4L12 21.5l-8.5-4.8V7.3z"/><path d="M12 12l8.5-4.7M12 12v9.5M12 12L3.5 7.3"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3"/>',
    gear: '<circle cx="12" cy="12" r="3.8"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3.5 3.3 3.5 14.7 0 18M12 3c-3.5 3.3-3.5 14.7 0 18"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    db: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>',
    off: '<path d="M5 12a10 10 0 0 1 4-2.2M19 12a10 10 0 0 0-3-2M8.5 15.5a5 5 0 0 1 4-1.4M12 19h.01M3 3l18 18"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
    chart: '<path d="M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-3"/>',
    store: '<path d="M4 8h16l-1 12H5zM8 8V6a4 4 0 0 1 8 0v2"/>',
    server: '<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01"/>',
    coin: '<circle cx="12" cy="12" r="9"/><path d="M8.5 8.5h7M8.5 12h7M10 8.5c4.5 0 4.5 5 0 5.5l4 3"/>',
    regex: '<path d="M12 4v10M7.5 6.5l9 5M16.5 6.5l-9 5"/><circle cx="12" cy="19" r="1"/>',
    check: '<path d="M4 12l5 5L20 6"/>',
    chip: '<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4"/>'
  };
  const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
  const read = (li, type) => ({ type, icon: li.dataset.icon, name: li.querySelector('b').textContent, text: li.querySelector('span').textContent, tech: li.querySelector('em').textContent });
  const items = [...[...builds].map(li => read(li, 'pent')), ...[...caps].map(li => read(li, 'hex'))], n = items.length;
  tot.textContent = '/ ' + n;

  /* ---------- a truncated icosahedron: 12 pentagon centres (icosahedron corners) + 20 hexagon centres (its faces) ---------- */
  const PHI = (1 + Math.sqrt(5)) / 2, nrm = v => { const l = Math.hypot(...v); return v.map(x => x / l); };
  const V = [[0,1,PHI],[0,-1,PHI],[0,1,-PHI],[0,-1,-PHI],[1,PHI,0],[-1,PHI,0],[1,-PHI,0],[-1,-PHI,0],[PHI,0,1],[-PHI,0,1],[PHI,0,-1],[-PHI,0,-1]].map(nrm);
  const dist = (a, b) => Math.hypot(a[0]-b[0], a[1]-b[1], a[2]-b[2]), E = dist(V[0], V[1]);
  const F = [];
  for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) for (let k = j + 1; k < 12; k++)
    if (Math.abs(dist(V[i], V[j]) - E) < .01 && Math.abs(dist(V[j], V[k]) - E) < .01 && Math.abs(dist(V[i], V[k]) - E) < .01)
      F.push(nrm([0,1,2].map(a => V[i][a] + V[j][a] + V[k][a])));
  const centres = [...V, ...F];                                 // first 12 = pentagons, next 20 = hexagons
  const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
  // flat tile outlines as SVG (a 200-unit box = 2 tile-lengths): cheaper to draw in 3D than CSS clip-paths
  const poly = (r, off) => Array.from({ length: r === 'p' ? 5 : 6 }, (_, k) => {
    const a = (off + k * (r === 'p' ? 72 : 60)) * Math.PI / 180, rad = (r === 'p' ? 85.07 : 100) * .965;
    return `${(rad * Math.cos(a)).toFixed(2)},${(rad * Math.sin(a)).toFixed(2)}`;
  }).join(' ');
  const PENT = poly('p', 36), HEX = poly('h', 30);

  const tiles = [];
  items.forEach((it, i) => {
    const c = centres[i];
    let best = -2, nb = null;                                    // an edge neighbour: its direction becomes the tile's local x axis
    centres.forEach((o, j) => { if (j === i) return; const d = c[0]*o[0] + c[1]*o[1] + c[2]*o[2]; if (d > best + 1e-9) { best = d; nb = o; } });
    const dp = nb[0]*c[0] + nb[1]*c[1] + nb[2]*c[2], u = nrm([nb[0]-dp*c[0], nb[1]-dp*c[1], nb[2]-dp*c[2]]), v = cross(c, u);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'otile ' + it.type;
    b.style.setProperty('--m', `matrix3d(${u[0].toFixed(5)},${u[1].toFixed(5)},${u[2].toFixed(5)},0,${v[0].toFixed(5)},${v[1].toFixed(5)},${v[2].toFixed(5)},0,${c[0].toFixed(5)},${c[1].toFixed(5)},${c[2].toFixed(5)},0,0,0,0,1)`);
    b.setAttribute('aria-label', `${it.name}: ${it.text}`);
    b.innerHTML = `<svg class="shape" viewBox="-100 -100 200 200" aria-hidden="true"><polygon points="${it.type === 'pent' ? PENT : HEX}"/></svg><span class="lab"><svg viewBox="0 0 24 24" aria-hidden="true">${IC[it.icon] || IC.globe}</svg><b>${cap(it.name.replace(/^An? /, ''))}</b></span>`;
    b.addEventListener('click', () => { if (moved) return; focus(i); });
    sphere.appendChild(b);
    tiles.push({ b, lab: b.querySelector('.lab'), x: c[0], y: c[1], z: c[2], u });
  });

  /* ---------- rotation state ---------- */
  const D2R = Math.PI / 180, TAU = Math.PI * 2, TILT = -14 * D2R;
  let ry = 0, rx = TILT, vy = 0, vx = 0, idle = 0, dragging = false, moved = false, tw = null, front = -1, sel = -1, visible = false, last = 0;
  const wrapPi = a => { a = (a + Math.PI) % TAU; if (a < 0) a += TAU; return a - Math.PI; };

  function depthAndFront() {
    const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx);
    let best = -2, bi = 0;
    tiles.forEach((t, i) => {
      const z1 = -t.x * sy + t.z * cy, z2 = t.y * sx + z1 * cx;     // how far this tile faces the viewer, -1 … 1
      if (z2 > best) { best = z2; bi = i; }
      if (z2 > -.05) {                                                 // keep the writing level on the tiles you can see
        const x1 = t.u[0] * cy + t.u[2] * sy, u1 = -t.u[0] * sy + t.u[2] * cy, y2 = t.u[1] * cx - u1 * sx;
        t.lab.style.transform = `translate(-50%,-50%) rotate(${(-Math.atan2(y2, x1)).toFixed(3)}rad)`;
        t.b.style.opacity = (.62 + .38 * Math.max(0, Math.min(1, (z2 + .1) / .6))).toFixed(2);
      }
    });
    return bi;
  }
  function draw() {
    sphere.style.transform = `rotateX(${rx}rad) rotateY(${ry}rad)`;
    const f = depthAndFront();
    if (f !== front) show(f);
  }
  function fill(i) {
    const it = items[i], hex = it.type === 'hex';
    cnt.textContent = String(i + 1).padStart(2, '0'); title.textContent = it.name; desc.textContent = it.text;
    stack.textContent = hex ? 'Proven in ' + it.tech : it.tech;
    kind.textContent = hex ? 'What it took' : "What I've built";
    bar.style.width = ((i + 1) / n * 100).toFixed(1) + '%';
  }
  function show(i) {
    front = i;
    info.classList.add('swap');
    clearTimeout(show.t);
    show.t = setTimeout(() => { fill(i); info.classList.remove('swap'); }, reduce ? 0 : 160);
  }

  // bring tile i to the front (shortest way round), and lift it
  function focus(i) {
    const t = tiles[i];
    const toY = Math.atan2(-t.x, t.z), z1 = Math.hypot(t.x, t.z), toX = Math.max(-1.1, Math.min(1.1, Math.atan2(t.y, z1)));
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

  /* ---------- the loop runs only while the ball is on screen ---------- */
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
          ry += dt * .00032; rx += (TILT - rx) * .02; draw();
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
  draw(); clearTimeout(show.t); info.classList.remove('swap'); fill(front);
})();
