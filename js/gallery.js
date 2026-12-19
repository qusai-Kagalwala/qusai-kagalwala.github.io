// Gallery mode: a museum wall. One drawing under the spotlight at a time; you walk from frame to frame.
(() => {
  const root = document.documentElement;
  if (root.dataset.mode !== 'gallery') return;
  const el = document.getElementById('gallery'); if (!el) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pad = n => String(n).padStart(2, '0');

  const LAND = new Set([12, 26, 32, 33, 34, 36, 37, 39]);   // wide pages hang in a wider frame
  const DECO = [['land', 'rgba(40,28,12,.4)'], ['sky', 'rgba(255,255,255,.34)'], ['wild', 'rgba(255,255,255,.34)'], ['still', 'rgba(50,28,8,.4)'], ['pop', 'rgba(127,214,255,.42)'], ['hands', 'rgba(242,176,30,.38)'], ['sacred', 'rgba(25,45,30,.4)']];
  // seven rooms; each has its own wall colour and light
  const ROOMS = [
    { n: 'Landmarks &amp; <i>Streets.</i>', k: 'Landmarks & Streets', line: 'Towers, lighthouses and a street that never sleeps.', p: [25, 23, 20, 1],
      v: '--wall:#b9a688;--gl:255,236,200;--tx:#2d2416;--h:#241b0e;--hl:#8a5a12;--tp:#4a3f2d;--tk:#6b5f48' },
    { n: 'Skies &amp; <i>Water.</i>', k: 'Skies & Water', line: 'Moons, hills, whales and one very calm sea.', p: [40, 33, 10, 39],
      v: '--wall:#3f6089;--gl:190,220,255;--tx:#f1f5fb;--h:#ffffff;--hl:#f2c75a;--tp:#dbe6f3;--tk:#b7c9de' },
    { n: 'Wildlife &amp; <i>small worlds.</i>', k: 'Wildlife & Small Worlds', line: 'Birds, bees and big cats. Small lives, drawn large.', p: [35, 29, 17, 34, 15, 11, 7, 5, 36, 30],
      v: '--wall:#5b7a54;--gl:230,250,215;--tx:#f3f6ea;--h:#ffffff;--hl:#f6d56a;--tp:#e3ecd6;--tk:#c5d6b4' },
    { n: 'Still <i>life.</i>', k: 'Still Life', line: 'Everyday objects, looked at slowly.', p: [27, 26, 14, 13, 9, 3],
      v: '--wall:#a47b50;--gl:255,224,170;--tx:#2a1b0d;--h:#22160a;--hl:#6b3f10;--tp:#47321b;--tk:#6a4d2d' },
    { n: 'Pop culture, <i>reimagined.</i>', k: 'Pop Culture, Reimagined', line: 'Characters I grew up with, in my own mix of Posca, pencil colour and pen.', p: [37, 32, 31, 22, 18, 16, 4],
      v: '--wall:#23212f;--gl:130,150,255;--tx:#eceaf6;--h:#ffffff;--hl:#7fd6ff;--tp:#c9c6dc;--tk:#9a97b8' },
    { n: 'Hands &amp; <i>heroes.</i>', k: 'Hands & Heroes', line: 'People, craft and the tools behind all of it.', p: [28, 21, 19, 8, 2, 12],
      v: '--wall:#3f3c39;--gl:255,214,150;--tx:#f0ebe2;--h:#ffffff;--hl:#f2b01e;--tp:#d8d1c4;--tk:#aaa190' },
    { n: 'Sacred &amp; <i>still.</i>', k: 'Sacred & Still', line: 'A quieter room. Domes, steps and a direction to pray.', p: [38, 24, 6],
      v: '--wall:#8f9f8a;--gl:240,250,235;--tx:#1f2a20;--h:#17211a;--hl:#3f6b45;--tp:#34423a;--tk:#4d5f52' },
  ];
  { const all = ROOMS.flatMap(r => r.p).sort((a, b) => a - b); if (all.length !== 40 || all.some((v, i) => v !== i + 1)) console.warn('gallery rooms do not cover all 40 pieces'); }
  const ART = window.ART || {};
  const meta = [];                                   // per bay: { room, card, v, t }
  const bays = [
    `<div class="g-text"><p class="k">Qusai Kagalwala · Visual Craft</p><h2>The <i>Sketchbook</i></h2>
       <p>Forty drawings in seven rooms, mixing Posca, pencil colour, water marker and sketch pen. Some from my own head, some my take on things I love. Drawing away from the screen clears creative block and develops my eye for visuals, composition, and craft.</p>
       <p class="hint">walk this way →</p></div>`,
  ]; meta.push({ room: -1, tx: 1, d: ['land', 'rgba(40,28,12,.4)'] });
  let count = 0;
  ROOMS.forEach((r, ri) => {
    bays.push(`<div class="g-text room-card"><p class="k">Room ${pad(ri + 1)} · ${r.p.length} ${r.p.length === 1 ? 'piece' : 'pieces'}</p><h2>${r.n}</h2><p>${r.line}</p></div>`);
    meta.push({ room: ri, card: true, tx: 1, v: r.v, d: DECO[ri] });
    r.p.forEach(pg => {
      count++; const a = ART[pg] || ['Sketchbook study ' + pad(count), ''];
      bays.push(`<figure class="g-frame${LAND.has(pg) ? ' land' : ''}"><img data-src="art/${pad(pg)}.webp" alt="${a[0]}: ${a[1]}" decoding="async" draggable="false"><button class="g-zbtn" aria-label="Look closer" title="Look closer"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21M10.5 8v5M8 10.5h5"/></svg></button></figure>
       <div class="g-plaque"><b>${a[0]}</b>${a[1]}<br><em>Qusai Kagalwala · ${r.k} · No. ${pad(count)} / 40</em></div>`);
      meta.push({ room: ri, num: count, v: r.v, d: DECO[ri] });
    });
  });
  bays.push(`<div class="g-text"><p class="k">End of the wall</p><h2>Software &amp; <i>Code.</i></h2>
       <p>When back at the keyboard, I build web applications, desktop utilities, and practical AI integrations. Select how you'd like to explore:</p>
       <div class="acts"><button class="btn fill" data-go="pro">Professional</button><button class="btn" data-go="voyage">The Voyage</button><a class="btn" href="mailto:qusai.kagalwala53@gmail.com">Write to me</a></div></div>`);
  meta.push({ room: -1, tx: 1, d: ['land', 'rgba(40,28,12,.4)'] });
  const N = bays.length;

  el.innerHTML = `
    <div class="g-view">
      <div class="g-wall"><div class="g-track">${bays.map((b, i) => `<section class="g-bay${meta[i].card ? ' rc' : ''}${meta[i].tx ? ' tx' : ''}" data-i="${i}" ${meta[i].v ? 'style="' + meta[i].v + '"' : ''} aria-hidden="${i ? 'true' : 'false'}"><div class="g-glow"></div><div class="g-deco"></div><div class="g-lamp"></div>${b}</section>`).join('')}</div></div>
      <div class="g-skirt"></div><div class="g-floor"></div><div class="g-shine"></div>
    </div>
    <div class="g-top"><a class="mark" href="#top" aria-label="Qusai Kagalwala | Home">qusai<span>.</span></a></div>
    <button class="g-side l" aria-label="Previous drawing">←</button><button class="g-side r" aria-label="Next drawing">→</button>
    <div class="g-hud">
      <div class="g-ticks" role="group" aria-label="Jump to a drawing">${meta.slice(1, -1).map((m, i) => `<button data-i="${i + 1}" class="${m.card ? 'rc' : ''}" aria-label="${m.card ? 'Room ' + (m.room + 1) + ': ' + ROOMS[m.room].k : 'No. ' + m.num}"></button>`).join('')}</div>
      <div class="g-ctrl"><button class="prev" aria-label="Previous">←</button><span class="n" aria-live="polite"></span><button class="next" aria-label="Next">→</button><button class="rooms-btn" aria-expanded="false">Rooms</button><button class="pat-btn" aria-pressed="false" title="Show or hide the wall patterns">Patterns</button><button class="tour">Guided tour</button></div>
      <div class="g-rooms" hidden>${ROOMS.map((r, i) => `<button data-room="${i}"><i style="background:${r.v.match(/--wall:([^;]+)/)[1]}"></i>${r.k}<small>${r.p.length}</small></button>`).join("")}</div>
      <div class="modes"></div>
    </div>`;

  bays.forEach((_, i) => { const d = meta[i].d; if (!d) return; const b = el.querySelectorAll('.g-bay')[i]; b.style.setProperty('--m', `url("${new URL('art/deco/' + d[0] + '.svg?v=2', document.baseURI).href}")`); b.style.setProperty('--dc', d[1]); });
  const track = el.querySelector('.g-track'), floor = el.querySelector('.g-floor'), bayEls = [...el.querySelectorAll('.g-bay')];
  const ticks = [...el.querySelectorAll('.g-ticks button')], label = el.querySelector('.g-ctrl .n');
  const sideL = el.querySelector('.g-side.l'), sideR = el.querySelector('.g-side.r'), tourBtn = el.querySelector('.tour');
  let idx = 0, lock = 0, tour = null;

  const need = i => { const im = bayEls[i] && bayEls[i].querySelector('img[data-src]'); if (im) { im.src = im.dataset.src; im.removeAttribute('data-src'); } };
  function go(to, fromTour){
    to = Math.max(0, Math.min(N - 1, to)); if (to === idx) return;
    if (!fromTour) stopTour();
    const steps = Math.abs(to - idx), dur = reduce ? 0 : Math.min(2.4, 1.05 + (steps - 1) * .22);
    for (let i = to - 1; i <= to + 2; i++) need(i);
    el.style.setProperty('--dur', dur + 's');
    el.classList.remove('g-walking'); void el.offsetWidth; el.classList.add('g-walking');
    clearTimeout(lock); lock = setTimeout(() => el.classList.remove('g-walking'), dur * 1000);
    idx = to; paint();
  }
  function paint(){
    track.style.transform = `translateX(${-idx * 100}vw)`;
    floor.style.backgroundPosition = `0 0, ${-idx * 420}px 0`;
    bayEls.forEach((b, i) => { b.classList.toggle('on', i === idx); b.setAttribute('aria-hidden', i === idx ? 'false' : 'true'); });
    ticks.forEach((t, i) => t.classList.toggle('on', i + 1 === idx));
    const m = meta[idx]; label.innerHTML = idx === 0 ? 'Entrance' : idx === N - 1 ? 'Exit' : m.card ? `Room ${pad(m.room + 1)}` : `${pad(m.num)} <small>/ 40</small>`;
    sideL.disabled = idx === 0; sideR.disabled = idx === N - 1;
  }
  const next = () => go(idx + 1), prev = () => go(idx - 1);
  function stopTour(){ if (tour) { clearInterval(tour); tour = null; tourBtn.classList.remove('on'); tourBtn.textContent = 'Guided tour'; } }
  tourBtn.onclick = () => { if (tour) return stopTour();
    tourBtn.classList.add('on'); tourBtn.textContent = 'Pause tour';
    if (idx >= N - 1) go(0, true); else go(idx + 1, true);
    tour = setInterval(() => { if (idx >= N - 1) stopTour(); else go(idx + 1, true); }, 5200); };

  el.querySelector('.prev').onclick = prev; el.querySelector('.next').onclick = next; sideL.onclick = prev; sideR.onclick = next;
  el.querySelector('.g-ticks').addEventListener('click', e => { const b = e.target.closest('button'); if (b) go(+b.dataset.i); });
  el.querySelector('.g-wall').addEventListener('click', e => { const fr = e.target.closest('.g-frame'); if (fr) { openZoom(fr); return; } if (e.target.closest('a,button')) return; const x = e.clientX / innerWidth; if (x > .62) next(); else if (x < .38) prev(); });
  el.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b && window.__setMode) window.__setMode(b.dataset.go); });
  addEventListener('keydown', e => {
    if (root.classList.contains('choosing') || root.classList.contains('gaming')) return;
    if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') { e.preventDefault(); next(); }
    if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); prev(); }
    if (e.key === 'Home') go(0); if (e.key === 'End') go(N - 1);
  });
  let wheelAt = 0;
  el.addEventListener('wheel', e => { if (root.classList.contains('choosing') || root.classList.contains('gaming')) return; e.preventDefault(); const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(d) < 18 || Date.now() - wheelAt < 900) return; wheelAt = Date.now(); d > 0 ? next() : prev(); }, { passive: false });
  let sx = 0, sy = 0;
  el.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  el.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy)) dx < 0 ? next() : prev(); });


  // ---- look closer: full-size view with pinch / wheel zoom and drag
  const zoomEl = document.createElement('div'); zoomEl.className = 'g-zoom'; zoomEl.hidden = true;
  zoomEl.innerHTML = '<div class="gz-stage"><img alt="" draggable="false"></div><button class="gz-x" aria-label="Close">×</button><button class="gz-p" aria-label="Previous piece">←</button><button class="gz-n" aria-label="Next piece">→</button><div class="gz-cap"><b></b><span></span></div><div class="gz-hint">pinch or scroll to zoom · drag to move</div>';
  document.body.appendChild(zoomEl);
  const zStage = zoomEl.querySelector('.gz-stage'), zImg = zStage.querySelector('img'), zCap = zoomEl.querySelector('.gz-cap');
  const frames = () => [...el.querySelectorAll('.g-frame')];
  let zi = 0, zs = 1, zx = 0, zy = 0; const pts = new Map(); let pinch = 0, moved = 0;
  const zApply = () => {
    const r = zStage.getBoundingClientRect(), w = zImg.offsetWidth * zs, h = zImg.offsetHeight * zs;
    const mx = Math.max(0, (w - r.width) / 2), my = Math.max(0, (h - r.height) / 2);
    zx = Math.min(mx, Math.max(-mx, zx)); zy = Math.min(my, Math.max(-my, zy));
    zImg.style.transform = `translate(${zx}px,${zy}px) scale(${zs})`; zoomEl.classList.toggle('zoomed', zs > 1.02);
  };
  const zAt = (ns, px, py) => { ns = Math.min(6, Math.max(1, ns)); const r = zStage.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, k = ns / zs;
    zx = (px - cx) - ((px - cx) - zx) * k; zy = (py - cy) - ((py - cy) - zy) * k; zs = ns; if (zs === 1) { zx = 0; zy = 0; } zApply(); };
  const zShow = i => { const fl = frames(); zi = (i + fl.length) % fl.length; const im = fl[zi].querySelector('img'); const pg = +/(\d+)\.webp/.exec(im.dataset.src || im.src)[1]; const a = ART[pg] || ['', ''];
    zs = 1; zx = 0; zy = 0; zImg.style.transform = ''; zImg.src = 'art/' + pad(pg) + '.webp'; zImg.alt = a[0] + ': ' + a[1]; zCap.querySelector('b').textContent = a[0]; zCap.querySelector('span').textContent = a[1]; zoomEl.classList.remove('zoomed'); };
  const zKey = e => { if (e.key === 'Escape') closeZoom(); else if (e.key === 'ArrowRight') zShow(zi + 1); else if (e.key === 'ArrowLeft') zShow(zi - 1); else if (e.key === '+' || e.key === '=') { const r = zStage.getBoundingClientRect(); zAt(zs * 1.4, r.left + r.width / 2, r.top + r.height / 2); } else if (e.key === '-') { const r = zStage.getBoundingClientRect(); zAt(zs / 1.4, r.left + r.width / 2, r.top + r.height / 2); } else return; e.preventDefault(); e.stopImmediatePropagation(); };
  function openZoom(fr) { if (tour) stopTour(); zShow(frames().indexOf(fr)); zoomEl.hidden = false; requestAnimationFrame(() => zoomEl.classList.add('open')); addEventListener('keydown', zKey, true); }
  function closeZoom() { zoomEl.classList.remove('open'); removeEventListener('keydown', zKey, true); setTimeout(() => { zoomEl.hidden = true; }, 200); }
  el.addEventListener('click', e => { const b = e.target.closest('.g-zbtn'); if (b) { e.stopPropagation(); openZoom(b.closest('.g-frame')); } }, true);
  zoomEl.querySelector('.gz-x').onclick = closeZoom; zoomEl.querySelector('.gz-p').onclick = () => zShow(zi - 1); zoomEl.querySelector('.gz-n').onclick = () => zShow(zi + 1);
  zStage.addEventListener('wheel', e => { e.preventDefault(); zAt(zs * Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0022)), e.clientX, e.clientY); }, { passive: false });
  zStage.addEventListener('dblclick', e => zAt(zs > 1.02 ? 1 : 2.6, e.clientX, e.clientY));
  zStage.addEventListener('pointerdown', e => { zStage.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
  zStage.addEventListener('pointermove', e => { if (!pts.has(e.pointerId)) return; const o = pts.get(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) zAt(zs * d / pinch, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); pinch = d; moved = 9; }
    else if (zs > 1.02) { zx += e.clientX - o[0]; zy += e.clientY - o[1]; moved += Math.abs(e.clientX - o[0]) + Math.abs(e.clientY - o[1]); zApply(); } });
  const zUp = e => { pts.delete(e.pointerId); pinch = 0; };
  zStage.addEventListener('pointerup', e => { const was = pts.size === 1 && moved < 6; zUp(e); if (was && e.target === zStage) closeZoom(); }); zStage.addEventListener('pointercancel', zUp);
  zStage.addEventListener('touchstart', e => e.stopPropagation(), { passive: true }); zStage.addEventListener('touchend', e => e.stopPropagation(), { passive: true });
  const patBtn = el.querySelector('.pat-btn');
  const setPat = on => { el.classList.toggle('pat', on); patBtn.classList.toggle('on', on); patBtn.setAttribute('aria-pressed', String(on)); try { localStorage.setItem('gallery-patterns', on ? '1' : '0'); } catch (e) {} };
  let patOn = false; try { patOn = localStorage.getItem('gallery-patterns') === '1'; } catch (e) {}
  setPat(patOn); patBtn.onclick = () => setPat(!el.classList.contains('pat'));
  const roomsBtn = el.querySelector('.rooms-btn'), roomsPanel = el.querySelector('.g-rooms');
  const closeRooms = () => { roomsPanel.hidden = true; roomsBtn.setAttribute('aria-expanded', 'false'); };
  roomsBtn.onclick = e => { e.stopPropagation(); const open = roomsPanel.hidden; roomsPanel.hidden = !open; roomsBtn.setAttribute('aria-expanded', String(open)); };
  roomsPanel.addEventListener('click', e => { const b = e.target.closest('[data-room]'); if (!b) return; const ri = +b.dataset.room; go(meta.findIndex(m => m.room === ri && m.card)); closeRooms(); });
  document.addEventListener('click', e => { if (!roomsPanel.hidden && !e.target.closest('.g-rooms,.rooms-btn')) closeRooms(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') closeRooms(); });

  // ---- opening: a small framed drawing that grows to fill the wall on the first scroll / tap / key
  if (!reduce && !/[?&]skipopen/.test(location.search)) {
    const o = document.createElement('div'); o.className = 'g-open';
    o.innerHTML = '<div class="stack"><figure class="sc" style="--ar:1.487;--sx:-34;--sy:-24;--r0:-4;--r1:-12;--px:-0.6;--py:0.4"><img src="art/collage/great-wave.webp" alt="The Great Wave off Kanagawa, Hokusai" width="1000" height="672" decoding="async" draggable="false"></figure><figure class="sc" style="--ar:0.781;--sx:33;--sy:-22;--r0:3;--r1:9;--px:0.5;--py:-0.5"><img src="art/collage/wanderer.webp" alt="Wanderer above the Sea of Fog, Caspar David Friedrich" width="781" height="1000" decoding="async" draggable="false"></figure><figure class="sc" style="--ar:1.263;--sx:-38;--sy:20;--r0:5;--r1:-8;--px:0.8;--py:0.6"><img src="art/collage/starry-night.webp" alt="The Starry Night, Vincent van Gogh" width="1000" height="792" decoding="async" draggable="false"></figure><figure class="sc" style="--ar:1.448;--sx:36;--sy:24;--r0:-3;--r1:8;--px:-0.7;--py:-0.3"><img src="art/collage/red-fuji.webp" alt="Red Fuji (South Wind, Clear Sky), Hokusai" width="900" height="621" decoding="async" draggable="false"></figure><figure class="sc" style="--ar:0.656;--sx:-14;--sy:-31;--r0:4;--r1:-6;--px:0.3;--py:0.8"><img src="art/collage/shower-bridge.webp" alt="Sudden Shower over Shin-Ohashi Bridge and Atake, Hiroshige" width="656" height="1000" decoding="async" draggable="false"></figure><figure class="sc" style="--ar:1.041;--sx:15;--sy:31;--r0:-5;--r1:6;--px:-0.4;--py:0.7"><img src="art/collage/water-lilies.webp" alt="Water Lilies, Claude Monet" width="900" height="864" decoding="async" draggable="false"></figure><figure class="sc" style="--ar:1.289;--sx:-22;--sy:33;--r0:6;--r1:-5;--px:0.9;--py:-0.6"><img src="art/collage/impression-sunrise.webp" alt="Impression, Sunrise, Claude Monet" width="1000" height="775" decoding="async" draggable="false"></figure><figure class="sc" style="--ar:1.267;--sx:20;--sy:-33;--r0:-6;--r1:5;--px:-0.2;--py:0.4"><img src="art/collage/wheatfield-cypresses.webp" alt="Wheat Field with Cypresses, Vincent van Gogh" width="1000" height="789" decoding="async" draggable="false"></figure><figure class="sc" style="--ar:1.346;--sx:-45;--sy:-1;--r0:-8;--r1:-10;--px:0.5;--py:0.2"><img src="art/collage/temeraire.webp" alt="The Fighting Temeraire, J. M. W. Turner" width="1000" height="743" decoding="async" draggable="false"></figure><figure class="sc" style="--ar:1.667;--sx:45;--sy:1;--r0:7;--r1:11;--px:-0.5;--py:-0.7"><img src="art/collage/sierra-nevada.webp" alt="Among the Sierra Nevada, California, Albert Bierstadt" width="900" height="540" decoding="async" draggable="false"></figure><figure class="sc" style="--ar:1.311;--sx:28;--sy:6;--r0:2;--r1:-4;--px:0.6;--py:0.3"><img src="art/collage/poppy-field.webp" alt="Poppy Field, Claude Monet" width="1000" height="762" decoding="async" draggable="false"></figure><figure class="sc hero" style="--ar:1.572"><img src="art/collage/monk-by-the-sea.webp" alt="Monk by the Sea, Caspar David Friedrich" width="1800" height="1145" decoding="async" draggable="false"></figure></div>' +
      '<h1 class="go-name"><span><i>Qusai</i></span><span><i>Kagalwala</i></span></h1>' +
      '<blockquote class="ex-copy">' + (window.__quoteHTML ? window.__quoteHTML() : '<p>The <em>Sketchbook</em></p>') + '</blockquote><p class="go-hint"><b></b>scroll, tap or just wait</p>';
    el.appendChild(o); el.classList.add('opening');
    let fired = false;
    const open = () => {
      if (fired) return; fired = true; o.classList.add('go'); setTimeout(() => o.classList.add('go2'), 500);
      { const h = innerHeight * (innerWidth <= 700 ? .24 : .34); o.style.setProperty('--hs', Math.max(innerWidth / (h * 1.572), innerHeight / h).toFixed(3)); }
      setTimeout(() => { o.classList.add('done'); el.classList.remove('opening'); }, 3000);
      setTimeout(() => o.remove(), 3600);
    };
    const live = () => !root.classList.contains('choosing') && !root.classList.contains('gaming');
    o.addEventListener('wheel', e => { e.preventDefault(); e.stopPropagation(); if (live() && Math.abs(e.deltaY) + Math.abs(e.deltaX) > 6) open(); }, { passive: false });
    o.addEventListener('click', () => { if (live()) open(); });
    let ty = null; o.addEventListener('touchstart', e => { ty = e.touches[0].clientY; }, { passive: true });
    o.addEventListener('touchmove', e => { if (ty !== null && live() && Math.abs(e.touches[0].clientY - ty) > 14) open(); }, { passive: true });
    setTimeout(() => { if (live()) open(); }, 3200);
    let mx = null; o.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; if (mx === null) { mx = [e.clientX, e.clientY]; return; } if (live() && Math.hypot(e.clientX - mx[0], e.clientY - mx[1]) > 160) open(); });
    addEventListener('keydown', e => {
      if (fired || !live() || !o.isConnected) return;
      if (['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', ' ', 'Enter', 'PageDown'].includes(e.key)) { e.preventDefault(); e.stopImmediatePropagation(); open(); }
    }, true);
  }

  need(1); need(2); paint();
  document.title = 'The Sketchbook | Qusai Kagalwala';
})();
