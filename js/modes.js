// Three ways to see the site. The mode is chosen in the inline <head> script
// (URL ?mode=pro|voyage|gallery → saved choice → first-visit chooser) and applied as html[data-mode].
(() => {
  const root = document.documentElement, MODE = root.dataset.mode || 'voyage';
  const NAMES = { pro: 'Professional', voyage: 'Voyage', gallery: 'Gallery' };

  if (MODE === 'voyage' || MODE === 'gallery') {
    try {
      if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    } catch (e) {}
  }

  const setMode = m => {
    let saved = false;
    try { localStorage.setItem('mode', m); saved = localStorage.getItem('mode') === m; } catch (e) {}
    if (saved) { try { history.replaceState(null, '', location.pathname); } catch (e) {} }
    else location.hash = m;            // no storage (private mode, embeds): carry the choice in the address instead
    try {
      if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
      window.scrollTo(0, 0);
    } catch (e) {}
    location.reload();
  };
  window.__setMode = setMode;

  // the switcher appears in the header, the phone menu and the gallery bar
  document.querySelectorAll('.modes').forEach(el => {
    el.setAttribute('role', 'group'); el.setAttribute('aria-label', 'Choose how to view this site');
    el.innerHTML = Object.entries(NAMES).map(([k, v]) => `<button type="button" data-m="${k}" class="${k === MODE ? 'on' : ''}" aria-pressed="${k === MODE}">${v}</button>`).join('');
    el.addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.m !== MODE) setMode(b.dataset.m); });
  });

  // Clicking "qusai." logo opens the role/mode picker
  let lastChooserOpener = null;
  let chooserAbort = null;
  document.querySelectorAll('.mark').forEach(el => {
    el.addEventListener('click', e => {
      e.preventDefault();
      lastChooserOpener = el;
      openChooser();
    });
  });

  function closeChooser(c) {
    if (chooserAbort) { chooserAbort.abort(); chooserAbort = null; }
    root.classList.remove('choosing');
    c.remove();
    if (lastChooserOpener && document.body.contains(lastChooserOpener)) {
      lastChooserOpener.focus({ preventScroll: true });
    } else {
      const m = document.querySelector('header .mark, main a, main button');
      if (m) m.focus({ preventScroll: true });
    }
  }

  function initChooser(c) {
    if (chooserAbort) chooserAbort.abort();
    chooserAbort = new AbortController();
    const { signal } = chooserAbort;

    c.addEventListener('click', e => {
      const play = e.target.closest('.chooser-play');
      if (play) { if (window.__playGame) window.__playGame(play); return; }
      const b = e.target.closest('.opt');
      if (b) setMode(b.dataset.m);
      if (e.target.closest('.chooser-close')) {
        closeChooser(c);
      }
    });

    /* ---------- floating hover peek logic (minimal preview frame, 5-second loop) ---------- */
    const cPeek = c.querySelector('#chooser-peek');
    const cpVideo = cPeek.querySelector('video');
    const cpCap = cPeek.querySelector('.cp-cap');
    let cpx = 0, cpy = 0, ctx = 0, cty = 0, cShowing = false, cRaf = 0;
    const LOOP_SECONDS = 5.0; // Snappy 5-second trimmed loop

    // Seamless 5-second loop constraint
    cpVideo.addEventListener('timeupdate', () => {
      if (cpVideo.currentTime >= LOOP_SECONDS) {
        cpVideo.currentTime = 0;
        cpVideo.play().catch(() => {});
      }
    });

    function cFollow(){
      if (!cShowing || !c.isConnected) { cRaf = 0; return; }
      cpx += (ctx - cpx) * 0.25;
      cpy += (cty - cpy) * 0.25;
      const w = cPeek.offsetWidth || 370, h = cPeek.offsetHeight || 232;
      let x = cpx - w / 2;
      let y = cpy - h - 18;
      if (y < 16) y = cpy + 22;
      if (x < 16) x = 16;
      if (x + w > window.innerWidth - 16) x = window.innerWidth - w - 16;
      cPeek.style.transform = `translate(${x}px,${y}px) rotate(${(ctx - cpx) * 0.02}deg)`;
      cRaf = requestAnimationFrame(cFollow);
    }

    c.querySelectorAll('.opt').forEach(opt => {
      opt.addEventListener('mouseenter', e => {
        const m = opt.dataset.m;
        if (!m) return;
        const videoSrc = opt.dataset.video;
        if (cpCap) cpCap.textContent = m === 'pro' ? 'Professional' : m === 'voyage' ? 'The Voyage' : 'Art Gallery';

        if (videoSrc) {
          if (cpVideo.dataset.src !== videoSrc) {
            cpVideo.dataset.src = videoSrc;
            cpVideo.src = videoSrc + '#t=0,5';
            cpVideo.load();
          }
          cpVideo.currentTime = 0;
          cpVideo.play().catch(() => {});
        }

        cShowing = true;
        cPeek.classList.add('on');
        cpx = ctx = e.clientX;
        cpy = cty = e.clientY;
        if (!cRaf) cRaf = requestAnimationFrame(cFollow);
      });

      opt.addEventListener('mouseleave', () => {
        cShowing = false;
        cPeek.classList.remove('on');
        if (cRaf) { cancelAnimationFrame(cRaf); cRaf = 0; }
        try {
          cpVideo.pause();
          cpVideo.currentTime = 0;
        } catch (e) {}
      });
    });

    signal.addEventListener('abort', () => {
      cShowing = false;
      if (cRaf) { cancelAnimationFrame(cRaf); cRaf = 0; }
      try { cpVideo.pause(); } catch (e) {}
    });

    window.addEventListener('mousemove', e => {
      ctx = e.clientX;
      cty = e.clientY;
    }, { signal });

    // Keyboard shortcuts
    window.addEventListener('keydown', e => {
      if (!root.classList.contains('choosing') || root.classList.contains('gaming')) return;   // the game has its own Esc
      const k = e.key.toLowerCase();
      if (k === 'escape') {
        closeChooser(c);
      } else if (k === '1' || k === 'p') setMode('pro');
      else if (k === '2' || k === 'v') setMode('voyage');
      else if (k === '3' || k === 'g') setMode('gallery');
    }, { signal });

    const first = c.querySelector('.opt'); if (first) first.focus({ preventScroll: true });
  }

  function openChooser() {
    let c = document.getElementById('chooser');
    if (c) c.remove();
    c = document.createElement('div');
    c.id = 'chooser';
    c.setAttribute('role', 'dialog');
    c.setAttribute('aria-label', 'Choose how to look around');
    c.innerHTML = `
      <button class="chooser-close" aria-label="Close" type="button" style="position:absolute;top:16px;right:20px;background:none;border:0;color:#f3eee3;font-size:26px;cursor:pointer;line-height:1;z-index:10;opacity:.7;transition:opacity .2s">&times;</button>
      <div class="c-top">
        <p class="hi">qusai.</p>
        <div class="eyes" aria-hidden="true">
          <span class="eye"><span class="iris"><span class="gl g1"></span><span class="gl g2"></span></span></span>
          <span class="eye"><span class="iris"><span class="gl g1"></span><span class="gl g2"></span></span></span>
        </div>
      </div>
      <h2>Choose your <i>perspective.</i></h2>
      <p class="c-intro">This is my site, and it has a few ways in. Pick whichever suits your time.</p>

      <div class="opts">
        <button class="opt opt-pro" data-m="pro" data-video="media/preview-pro.mp4" type="button">
          <svg class="opt-svg" viewBox="0 0 44 44" fill="none" stroke="#f3eee3" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><rect x="5" y="13" width="34" height="24" rx="3"/><path d="M16 13V9a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v4M5 23h34M20 23v4h4v-4"/></svg>
          <div class="opt-body">
            <div class="opt-head">
              <b>Professional</b><span class="opt-badge">Start here</span>
              <span class="opt-sub">The 2-minute version</span>
            </div>
            <span class="opt-desc">What I have built, what it achieved, and my résumé. Straight to the point.</span>
          </div>
          <div class="opt-foot">
            <em>Open view →</em>
            <span class="opt-hint">Preview ↑</span>
          </div>
        </button>

        <button class="opt opt-voyage" data-m="voyage" data-video="media/preview-voyage.mp4" type="button">
          <svg class="opt-svg" viewBox="0 0 44 44" fill="none" stroke="#f3eee3" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M4 28h36l-7 9H11z" fill="#f2b01e" stroke="#f3eee3"/><path d="M22 6v22H9zM22 6v22h13z"/></svg>
          <div class="opt-body">
            <div class="opt-head">
              <b>The Voyage</b>
              <span class="opt-sub">The scenic route</span>
            </div>
            <span class="opt-desc">Ride a paper boat down a river of my projects. Slower, but worth it.</span>
          </div>
          <div class="opt-foot">
            <em>Open view →</em>
            <span class="opt-hint">Preview ↑</span>
          </div>
        </button>

        <button class="opt opt-gallery" data-m="gallery" data-video="media/preview-gallery.mp4?v=2" type="button">
          <svg class="opt-svg" viewBox="0 0 44 44" fill="none" stroke="#f3eee3" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><rect x="6" y="8" width="32" height="28" rx="2"/><circle cx="16" cy="18" r="3"/><path d="M6 31l9-8 8 6 6-5 9 7"/></svg>
          <div class="opt-body">
            <div class="opt-head">
              <b>Art Gallery</b>
              <span class="opt-sub">Hand-drawn art</span>
            </div>
            <span class="opt-desc">A quiet room of my sketchbook pages.</span>
          </div>
          <div class="opt-foot">
            <em>Open view →</em>
            <span class="opt-hint">Preview ↑</span>
          </div>
        </button>
      </div>

      <div class="c-foot">
        <small>You can switch views anytime from the menu.</small>
        <div class="c-actions">
          <div class="c-links" aria-label="Quick links">
            <a href="https://github.com/qusai-Kagalwala" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg> GitHub</a>
            <a href="https://www.linkedin.com/in/qusai-kagalwala/" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/></svg> LinkedIn</a>
            <a href="resume.pdf" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg> Résumé</a>
          </div>
          <button class="chooser-play" type="button" aria-label="Play Defend the Island mini-game">
            <svg viewBox="0 0 48 48" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="7" y="12" width="34" height="24" rx="8"/>
              <path d="M16 19v10M11 24h10"/>
              <circle cx="31" cy="21" r="1.8" fill="currentColor"/>
              <circle cx="36" cy="26" r="1.8" fill="currentColor"/>
            </svg>
            <span>Quick break: Defend the Island →</span>
          </button>
        </div>
      </div>

      <!-- Floating minimal video peek popover -->
      <div id="chooser-peek" aria-hidden="true">
        <div class="cp-frame">
          <div class="cp-media">
            <video muted loop playsinline preload="none"></video>
            <span class="cp-cap">Preview</span>
          </div>
        </div>
      </div>`;

    /* eyes that follow the pointer */
    (function(){
      const eyes = [...c.querySelectorAll('.eye')];
      if (!eyes.length) return;
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      let idle = null, wander = null;
      const look = (x, y) => eyes.forEach(e => {
        const r = e.getBoundingClientRect();
        const dx = x - (r.left + r.width / 2), dy = y - (r.top + r.height / 2);
        const d = Math.hypot(dx, dy) || 1, m = Math.min(1, d / 160);
        e.style.setProperty('--px', (dx / d * m * 7).toFixed(2) + 'px');
        e.style.setProperty('--py', (dy / d * m * 8).toFixed(2) + 'px');
      });
      const center = () => eyes.forEach(e => { e.style.setProperty('--px', '0px'); e.style.setProperty('--py', '0px'); });
      const startWander = () => {
        if (reduce) return;
        clearInterval(wander);
        wander = setInterval(() => {
          if (!c.isConnected) { clearInterval(wander); return; }
          const a = Math.random() * 6.28, r = 3 + Math.random() * 4;
          eyes.forEach(e => { e.style.setProperty('--px', (Math.cos(a) * r).toFixed(2) + 'px'); e.style.setProperty('--py', (Math.sin(a) * r * .8).toFixed(2) + 'px'); });
        }, 1800);
      };
      const move = ev => {
        clearInterval(wander); clearTimeout(idle);
        look(ev.clientX, ev.clientY);
        idle = setTimeout(startWander, 2600);
      };
      c.addEventListener('pointermove', move);
      c.addEventListener('pointerdown', move);
      c.addEventListener('pointerleave', () => { center(); startWander(); });
      startWander();
    })();


    document.body.appendChild(c);
    root.classList.add('choosing');
    initChooser(c);
  }
  window.__openChooser = openChooser;

  // Professional view: a slim Résumé / Email bar after the hero, hidden near the contact section
  const probar = document.getElementById('probar');
  if (probar && MODE === 'pro') {
    const contact = document.getElementById('contact');
    const upd = () => {
      const y = window.scrollY, past = y > window.innerHeight * .7;
      let near = false;
      if (contact) { const r = contact.getBoundingClientRect(); near = r.top < window.innerHeight * .85; }
      probar.classList.toggle('on', past && !near && !root.classList.contains('choosing'));
    };
    window.addEventListener('scroll', upd, { passive: true }); window.addEventListener('resize', upd); upd();
  }

  // first visit: ask
  if (root.classList.contains('choosing')) {
    openChooser();
  }
})();
