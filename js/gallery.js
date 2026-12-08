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
      bays.push(`<figure class="g-frame${LAND.has(pg) ? ' land' : ''}"><img data-src="art/${pad(pg)}.webp" alt="${a[0]}: ${a[1]}" decoding="async" draggable="false"></figure>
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

  need(1); need(2); paint();
  document.title = 'The Sketchbook | Qusai Kagalwala';
})();
