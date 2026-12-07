// The sketchbook, Voyage mode only. A spiral-bound pad: drag a page up over the coil, or tap, swipe, use the arrow keys.
// The turning page is cut into strips that bend as it travels, so it curls instead of rotating like a card.
(() => {
  const root = document.documentElement;
  if ((root.dataset.mode || 'voyage') !== 'voyage') return;
  const wrap = document.getElementById('bookwrap'), book = document.getElementById('book');
  if (!wrap || !book) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const N = 40, LAND = new Set([12, 26, 32, 34, 36, 37]), pad = n => String(n).padStart(2, '0');
  const src = n => `art/${pad(n)}${LAND.has(n) ? '-book' : ''}.webp`;
  const baseImg = book.querySelector('.base img'), cast = book.querySelector('.cast'), leaf = book.querySelector('.leaf');
  const pn = document.getElementById('pn'), pt = document.getElementById('pt'), reel = document.getElementById('reel');
  const STRIPS = 14, CURL = 2.2;               // strips per page; degrees of bend between neighbouring strips at the peak
  const PAPER = '#ebe4d4', BACK = '#e3dac5';
  let page = 1, busy = false;

  /* ---------- image cache (natural sizes are needed to cut the strips) ---------- */
  const cache = {};
  const load = n => {
    if (n < 1 || n > N) return Promise.resolve(null);
    if (!cache[n]) { const i = new Image(); i.src = src(n); cache[n] = i.decode().catch(() => {}).then(() => i); }
    return cache[n];
  };

  /* ---------- thumbnail reel, twice over for a seamless loop ---------- */
  const thumbs = [];
  for (let r = 0; r < 2; r++) for (let n = 1; n <= N; n++) {
    const b = document.createElement('button'); b.setAttribute('aria-label', 'Go to page ' + n);
    if (r) { b.tabIndex = -1; b.setAttribute('aria-hidden', 'true'); }
    b.innerHTML = `<img src="art/t/${pad(n)}.webp" alt="" loading="lazy">`; b.onclick = () => go(n); reel.appendChild(b); thumbs.push([n, b]);
  }

  /* ---------- resting state ---------- */
  function paint() {
    baseImg.src = src(page); const a = (window.ART || {})[page] || ['', '']; baseImg.alt = a[0] ? `${a[0]}: ${a[1]}` : `Sketchbook page ${page} of ${N}`; if (pt) pt.textContent = a[0];
    pn.textContent = pad(page); thumbs.forEach(([n, b]) => b.classList.toggle('on', n === page));
    wrap.classList.toggle('land', LAND.has(page)); wrap.classList.add('loaded');
    book.style.setProperty('--below', ((N - page) * 0.42).toFixed(1));   // pages still to come, thick edge underneath
    book.style.setProperty('--above', ((page - 1) * 0.42).toFixed(1));   // pages already turned, stacked behind the coil
    load(page + 1); load(page + 2); load(page - 1);
  }

  /* ---------- the turning page ---------- */
  let strips = [], sh = 0, dir = 1;
  function buildLeaf(n, img) {
    const W = book.offsetWidth, H = book.offsetHeight;
    const iw = img.naturalWidth || W, ih = img.naturalHeight || H, k = Math.min(W / iw, H / ih);
    const dw = iw * k, dh = ih * k, ox = (W - dw) / 2, oy = (H - dh) / 2;
    sh = H / STRIPS; strips = []; leaf.textContent = '';
    let parent = leaf;
    for (let i = 0; i < STRIPS; i++) {
      const s = document.createElement('div'); s.className = 'strip';
      s.style.cssText = `top:${i ? sh : 0}px;height:${sh + (i < STRIPS - 1 ? 0.7 : 0)}px`;
      const f = document.createElement('div'); f.className = 'f';
      f.style.cssText = `background:${PAPER} url(${src(n)}) no-repeat ${ox}px ${oy - i * sh}px/${dw}px ${dh}px`;
      const b = document.createElement('div'); b.className = 'b'; b.style.background = BACK;
      s.append(f, b); parent.appendChild(s); strips.push(s); parent = s;
    }
    leaf.classList.add('on');
  }
  function render(p) {                          // p: how far along the flip, 0 → 1, in the direction of travel
    const th = (dir > 0 ? p : 1 - p) * 180, rad = Math.PI / 180;
    const bend = Math.sin(th * rad) * CURL, a0 = th - bend * (STRIPS - 1) / 2;
    let c = a0, y = 0;
    for (let i = 0; i < STRIPS; i++) {
      if (i) c += bend;
      strips[i].style.transform = `rotateX(${i ? bend : a0}deg)`;
      strips[i].style.setProperty('--s', (0.36 * Math.abs(Math.sin(c * rad))).toFixed(3));
      y += sh * Math.cos(c * rad);
    }
    const edge = Math.max(0, y), a = Math.sin(th * rad);   // the shadow the page throws onto the one beneath
    cast.style.opacity = a.toFixed(3);
    cast.style.background = `linear-gradient(to bottom,rgba(0,0,0,.38) 0,rgba(0,0,0,.34) ${edge}px,rgba(0,0,0,0) ${edge + 54}px)`;
  }
  async function begin(d, to) {
    busy = true; dir = d;
    const leafPage = d > 0 ? page : to, basePage = d > 0 ? to : page;
    const [img] = await Promise.all([load(leafPage), load(basePage)]);
    baseImg.src = src(basePage);
    buildLeaf(leafPage, img); render(0);
    book.classList.add('turning');
  }
  function end(to) {
    leaf.classList.remove('on'); leaf.textContent = ''; strips = []; book.classList.remove('turning', 'drag');
    cast.style.opacity = 0; page = to; paint(); busy = false;
  }
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  function tween(from, to, ms, fn, curve) {
    return new Promise(res => {
      if (ms <= 0 || from === to) { fn(to); return res(); }
      const t0 = performance.now();
      (function tick(now) { const t = Math.min(1, (now - t0) / ms); fn(from + (to - from) * curve(t)); t < 1 ? requestAnimationFrame(tick) : res(); })(t0);
    });
  }

  // a programmatic turn: arrow keys, buttons, thumbnails, "surprise me"
  async function flip(d, to, ms = 900) {
    if (busy) return; to = to == null ? page + d : to; if (to < 1 || to > N || to === page) return;
    if (reduce || LAND.has(page) !== LAND.has(to)) return swap(to);
    await begin(d, to); await tween(0, 1, ms, render, ease); end(to);
  }
  async function swap(to) {                      // between a tall page and a wide one: turn the whole pad instead
    busy = true; await load(to); page = to; paint(); busy = false;
  }
  function go(n) { if (busy || n === page) return; const d = n > page ? 1 : -1; flip(d, n, Math.abs(n - page) === 1 ? 900 : 1150); }

  /* ---------- dragging ---------- */
  let down = null;
  const forwardDelta = (dx, dy, touch) => touch ? -dx : (wrap.classList.contains('land') ? -dx : -dy);   // up over the coil (left, on a wide page); swipe left on a phone
  book.addEventListener('pointerdown', e => {
    if (busy || (e.pointerType === 'mouse' && e.button !== 0)) return;
    down = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId, touch: e.pointerType !== 'mouse', on: false, p: 0, lastF: 0, lastT: performance.now(), v: 0 };
  });
  addEventListener('pointermove', async e => {
    if (!down || e.pointerId !== down.id) return;
    const f = forwardDelta(e.clientX - down.x, e.clientY - down.y, down.touch);
    if (!down.on) {
      if (down.noDrag || Math.abs(f) < 9) return;
      const d = f > 0 ? 1 : -1, to = page + d;
      if (to < 1 || to > N || reduce || LAND.has(page) !== LAND.has(to)) { down.noDrag = true; return; }   // those turns are handled on release (tap or swipe)
      down.on = true; down.d = d; down.to = to; down.span = (down.touch ? book.offsetWidth : book.offsetHeight) * .78;
      try { book.setPointerCapture(e.pointerId); } catch (_) {}
      book.classList.add('drag'); down.ready = begin(d, to);
    }
    if (!down.ready) return;
    const now = performance.now(), prog = Math.max(0, Math.min(1, Math.abs(f) / down.span)) * (Math.sign(f) === down.d ? 1 : 0);
    down.v = (prog - down.p) * down.span / Math.max(1, now - down.lastT); down.p = prog; down.lastT = now;
    await down.ready; if (down && down.on && leaf.classList.contains('on')) render(prog);
  });
  const release = async e => {
    if (!down || (e && e.pointerId !== down.id)) return;
    const s = down; down = null;
    if (!s.on) {                                 // never became a drag: a tap turns the page; a quick swipe handled below
      if (e && e.type === 'pointerup') {
        const dx = e.clientX - s.x, dy = e.clientY - s.y, f = forwardDelta(dx, dy, s.touch);
        if (Math.abs(dx) < 9 && Math.abs(dy) < 9 && performance.now() - s.t < 450) flip(1);
        else if (Math.abs(f) > 40) flip(f > 0 ? 1 : -1);
      }
      return;
    }
    await s.ready;
    const commit = s.p > .38 || s.v > .55, target = commit ? 1 : 0;
    await tween(s.p, target, Math.abs(target - s.p) * (commit ? 650 : 450) + 120, render, easeOut);
    end(commit ? s.to : page);
  };
  addEventListener('pointerup', release); addEventListener('pointercancel', release);
  book.addEventListener('dragstart', e => e.preventDefault());

  /* ---------- keys and buttons ---------- */
  document.getElementById('next').onclick = () => flip(1);
  document.getElementById('prev').onclick = () => flip(-1);
  book.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); flip(1); }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); flip(-1); }
  });
  const rnd = document.getElementById('rnd');
  if (rnd) rnd.addEventListener('click', () => { let n; do n = 1 + Math.floor(Math.random() * N); while (n === page); go(n); });

  paint();
})();
