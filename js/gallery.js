// Gallery mode: a museum wall. One drawing under the spotlight at a time; you walk from frame to frame.
(() => {
  const root = document.documentElement;
  if (root.dataset.mode !== 'gallery') return;
  const el = document.getElementById('gallery'); if (!el) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pad = n => String(n).padStart(2, '0');

  const TILE = {
    land: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 400 400\" fill=\"none\" stroke=\"#000\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 250v-80h44v80M30 188h8M30 208h8M30 228h8M46 188h8M46 208h8M46 228h8\"/><path d=\"M80 250v-120l22-26 22 26v120M92 150h20M92 176h20M92 202h20\"/><path d=\"M262 230l10-150h32l10 150zM268 120h42M270 165h46M272 80l20-30 20 30M292 50v-14\"/><path d=\"M318 62l52-22M318 70l54 10\"/><path d=\"M180 390v-90q0-22 22-22h14M216 278v12\"/><circle cx=\"150\" cy=\"320\" r=\"3\"/><circle cx=\"340\" cy=\"320\" r=\"3\"/><circle cx=\"60\" cy=\"330\" r=\"3\"/><path d=\"M20 250h340M20 390h60M300 390h80\"/></svg>",
    sky: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 400 400\" fill=\"none\" stroke=\"#000\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M60 70a30 30 0 1 0 34 38a24 24 0 0 1 -34 -38z\"/><path d=\"M200 60q20-18 40 0t40 0 40 0\"/><path d=\"M30 190q25-22 50 0t50 0 50 0 50 0\"/><path d=\"M30 215q25-22 50 0t50 0 50 0 50 0\"/><path d=\"M300 120q-20-24-48-14q-8-22-38-12q-26-4-32 22h110q22 0 22-14t-14-12z\" transform=\"translate(40 20) scale(.8)\"/><path d=\"M110 120l10 8 10-8M150 100l8 6 8-6\"/><path d=\"M260 330l40-6-6-70 22 66h20q-8 22-40 24h-36z\"/><path d=\"M280 380q20-10 40 0t40 0\"/><path d=\"M60 330c20-18 40-18 60 0M90 345v28\"/></svg>",
    wild: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 400 400\" fill=\"none\" stroke=\"#000\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M70 60c40 0 70 30 70 80-50 0-80-30-70-80zM70 60c20 20 40 40 60 70\"/><path d=\"M280 70c-10 30-20 50-20 90M280 70c14 14 22 36 22 52M280 70c-16 10-30 30-34 50\"/><ellipse cx=\"90\" cy=\"300\" rx=\"14\" ry=\"18\"/><circle cx=\"60\" cy=\"270\" r=\"7\"/><circle cx=\"84\" cy=\"258\" r=\"7\"/><circle cx=\"110\" cy=\"260\" r=\"7\"/><circle cx=\"132\" cy=\"274\" r=\"7\"/><path d=\"M250 250c0-16 36-16 36 0v12c0 16-36 16-36 0zM262 250v22M274 250v22M258 236l-8-14M278 236l8-14\"/><path d=\"M286 232q40-50 80-10t-30 70\" stroke-dasharray=\"2 9\"/><path d=\"M180 350c20-30 50-40 90-36-14 30-44 44-90 36z\"/><path d=\"M180 350l60-24\"/></svg>",
    still: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 400 400\" fill=\"none\" stroke=\"#000\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M80 110c-30-14-52 4-52 34 0 38 24 60 46 52 6-2 12-2 18 0 22 8 46-14 46-52 0-30-22-48-52-34zM96 100c0-16 4-26 14-34M104 74c14-4 24 0 30 8\"/><path d=\"M270 80h60M262 96h76v10q16 8 16 40v90q0 18-18 18h-72q-18 0-18-18v-90q0-32 16-40zM286 160h40\"/><path d=\"M110 330c-8-12 8-18 0-30M140 330c-8-12 8-18 0-30M170 330c-8-12 8-18 0-30\"/><path d=\"M76 350h120l-12 30H88z\"/><circle cx=\"300\" cy=\"330\" r=\"34\"/><circle cx=\"300\" cy=\"330\" r=\"22\"/><path d=\"M300 308v44M278 330h44M284 314l32 32M316 314l-32 32\"/></svg>",
    pop: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 400 400\" fill=\"none\" stroke=\"#000\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M90 40l-30 70h34l-22 74 62-86h-36l24-58z\"/><path d=\"M300 90l14 34 36-4-26 24 18 32-34-16-26 26-2-36-34-12 32-18z\"/><path d=\"M40 260a10 10 0 1 0 .1 0zM70 260a10 10 0 1 0 .1 0zM100 260a10 10 0 1 0 .1 0zM55 290a10 10 0 1 0 .1 0zM85 290a10 10 0 1 0 .1 0zM70 320a10 10 0 1 0 .1 0z\"/><path d=\"M200 230h130q16 0 16 16v50q0 16-16 16h-80l-30 24v-24h-20q-16 0-16-16v-50q0-16 16-16zM220 270h16M262 270h16M300 270h16\"/><path d=\"M180 60l10 10M210 50v18M236 60l-10 10\"/><path d=\"M360 350l20 20M380 350l-20 20\"/></svg>",
    hands: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 400 400\" fill=\"none\" stroke=\"#000\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M60 150L130 50l22 14L82 164l-30 8zM130 50l-12-18 22-8 12 18\"/><path d=\"M230 60l70 100M300 160c-16 24-34 24-44 40M268 70c-8-20 14-34 26-20\"/><circle cx=\"90\" cy=\"300\" r=\"26\"/><circle cx=\"90\" cy=\"300\" r=\"10\"/><path d=\"M90 262v-12M90 350v-12M52 300h-12M140 300h-12M63 273l-8-8M117 327l8 8M117 273l8-8M63 327l-8 8\"/><path d=\"M230 270l60-60M240 290l60-60M250 310l60-60M260 330l60-60\"/><path d=\"M340 40v70M326 50h28M326 70h28M326 90h28\"/><path d=\"M190 350h150v26H190zM210 350v12M230 350v16M250 350v12M270 350v16M290 350v12M310 350v16\"/></svg>",
    sacred: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 400 400\" fill=\"none\" stroke=\"#000\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M40 210v-50q0-50 60-50t60 50v50zM100 110V86M92 92l8-14 8 14M70 210v-30q0-18 30-18t30 18v30\"/><path d=\"M270 50a34 34 0 1 0 40 48a28 28 0 0 1-40-48z\"/><path d=\"M336 60l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z\"/><path d=\"M290 190l14 34 34 14-34 14-14 34-14-34-34-14 34-14z\"/><circle cx=\"290\" cy=\"238\" r=\"12\"/><path d=\"M60 330h80M72 330v-20q28-30 56 0v20M100 380v-22\"/><path d=\"M300 330v-20l16-14 16 14v20zM316 296v-14M312 288l4-8 4 8\"/><circle cx=\"190\" cy=\"330\" r=\"3\"/><circle cx=\"210\" cy=\"350\" r=\"3\"/><circle cx=\"180\" cy=\"360\" r=\"3\"/></svg>",
    spark: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 400 400\" fill=\"none\" stroke=\"#000\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M60 50v14M53 57h14M300 110v10M295 115h10M180 220v12M174 226h12M340 300v14M333 307h14M90 330v10M85 335h10M240 40v8M236 44h8\"/><circle cx=\"130\" cy=\"130\" r=\"2.5\"/><circle cx=\"350\" cy=\"180\" r=\"2.5\"/><circle cx=\"40\" cy=\"220\" r=\"2.5\"/><circle cx=\"250\" cy=\"340\" r=\"2.5\"/><circle cx=\"210\" cy=\"120\" r=\"2\"/></svg>",
  };
  const LAND = new Set([12, 26, 32, 33, 34, 36, 37, 39]);   // wide pages hang in a wider frame
  const DECO = [['land', 'rgba(40,28,12,.17)'], ['sky', 'rgba(255,255,255,.17)'], ['wild', 'rgba(255,255,255,.16)'], ['still', 'rgba(50,28,8,.17)'], ['pop', 'rgba(127,214,255,.22)'], ['hands', 'rgba(242,176,30,.18)'], ['sacred', 'rgba(25,45,30,.16)']];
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
  ]; meta.push({ room: -1, tx: 1, d: ['hands', 'rgba(40,28,12,.16)'] });
  let count = 0;
  ROOMS.forEach((r, ri) => {
    bays.push(`<div class="g-text room-card"><p class="k">Room ${pad(ri + 1)} · ${r.p.length} ${r.p.length === 1 ? 'piece' : 'pieces'}</p><h2>${r.n}</h2><p>${r.line}</p></div>`);
    meta.push({ room: ri, card: true, tx: 1, v: r.v, d: DECO[ri] });
    r.p.forEach(pg => {
      count++; const a = ART[pg] || ['Sketchbook study ' + pad(count), ''];
      bays.push(`<figure class="g-frame${LAND.has(pg) ? ' land' : ''}"><img data-src="art/${pad(pg)}.webp" alt="${a[0]}: ${a[1]}" decoding="async" draggable="false"></figure>
       <div class="g-plaque"><b>${a[0]}</b>${a[1]}<br><em>Qusai Kagalwala · ${r.k} · No. ${pad(count)} / 40</em></div>`);
      meta.push({ room: ri, num: count, v: r.v, d: DECO[ri] });
    });
  });
  bays.push(`<div class="g-text"><p class="k">End of the wall</p><h2>Software &amp; <i>Code.</i></h2>
       <p>When back at the keyboard, I build web applications, desktop utilities, and practical AI integrations. Select how you'd like to explore:</p>
       <div class="acts"><button class="btn fill" data-go="pro">Professional</button><button class="btn" data-go="voyage">The Voyage</button><a class="btn" href="mailto:qusai.kagalwala53@gmail.com">Write to me</a></div></div>`);
  meta.push({ room: -1, tx: 1, d: ['hands', 'rgba(40,28,12,.16)'] });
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
      <div class="g-ctrl"><button class="prev" aria-label="Previous">←</button><span class="n" aria-live="polite"></span><button class="next" aria-label="Next">→</button><button class="rooms-btn" aria-expanded="false">Rooms</button><button class="tour">Guided tour</button></div>
      <div class="g-rooms" hidden>${ROOMS.map((r, i) => `<button data-room="${i}"><i style="background:${r.v.match(/--wall:([^;]+)/)[1]}"></i>${r.k}<small>${r.p.length}</small></button>`).join("")}</div>
      <div class="modes"></div>
    </div>`;

  bays.forEach((_, i) => { const d = meta[i].d; if (!d) return; const b = el.querySelectorAll('.g-bay')[i]; b.style.setProperty('--m', `url("data:image/svg+xml,${encodeURIComponent(TILE[d[0]])}")`); b.style.setProperty('--sp', `url("data:image/svg+xml,${encodeURIComponent(TILE.spark)}")`); b.style.setProperty('--dc', d[1]); });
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
  el.querySelector('.g-wall').addEventListener('click', e => { if (e.target.closest('a,button')) return; const x = e.clientX / innerWidth; if (x > .62) next(); else if (x < .38) prev(); });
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

  const roomsBtn = el.querySelector('.rooms-btn'), roomsPanel = el.querySelector('.g-rooms');
  const closeRooms = () => { roomsPanel.hidden = true; roomsBtn.setAttribute('aria-expanded', 'false'); };
  roomsBtn.onclick = e => { e.stopPropagation(); const open = roomsPanel.hidden; roomsPanel.hidden = !open; roomsBtn.setAttribute('aria-expanded', String(open)); };
  roomsPanel.addEventListener('click', e => { const b = e.target.closest('[data-room]'); if (!b) return; const ri = +b.dataset.room; go(meta.findIndex(m => m.room === ri && m.card)); closeRooms(); });
  document.addEventListener('click', e => { if (!roomsPanel.hidden && !e.target.closest('.g-rooms,.rooms-btn')) closeRooms(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') closeRooms(); });

  need(1); need(2); paint();
  document.title = 'The Sketchbook | Qusai Kagalwala';
})();
