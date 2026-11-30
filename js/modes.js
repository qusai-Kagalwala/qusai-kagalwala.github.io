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
  document.querySelectorAll('.mark').forEach(el => {
    el.addEventListener('click', e => {
      e.preventDefault();
      openChooser();
    });
  });

  function initChooser(c) {
    c.addEventListener('click', e => {
      const play = e.target.closest('.chooser-play');
      if (play) { if (window.__playGame) window.__playGame(play); return; }
      const b = e.target.closest('.opt');
      if (b) setMode(b.dataset.m);
      if (e.target.closest('.chooser-close')) {
        root.classList.remove('choosing');
        c.remove();
      }
    });

    /* ---------- floating hover peek logic (direct video on hover, 5-second loop) ---------- */
    const cPeek = c.querySelector('#chooser-peek');
    const cpVideo = cPeek.querySelector('video');
    const cpTitle = cPeek.querySelector('.cp-title');
    const cpTag = cPeek.querySelector('.cp-tag');
    let cpx = 0, cpy = 0, ctx = 0, cty = 0, cShowing = false;
    const LOOP_SECONDS = 5.0; // Snappy 5-second trimmed loop

    // Seamless 5-second loop constraint
    cpVideo.addEventListener('timeupdate', () => {
      if (cpVideo.currentTime >= LOOP_SECONDS) {
        cpVideo.currentTime = 0;
        cpVideo.play().catch(() => {});
      }
    });

    c.querySelectorAll('.opt').forEach(opt => {
      opt.addEventListener('mouseenter', e => {
        const m = opt.dataset.m;
        if (!m) return;
        const videoSrc = opt.dataset.video;
        cpTitle.textContent = 'Preview · ' + (m === 'pro' ? 'Professional' : m === 'voyage' ? 'Voyage' : 'Gallery');
        cpTag.textContent = m === 'voyage' ? 'Story' : m === 'pro' ? 'Work' : 'Art';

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
      });

      opt.addEventListener('mouseleave', () => {
        cShowing = false;
        cPeek.classList.remove('on');
        try {
          cpVideo.pause();
          cpVideo.currentTime = 0;
        } catch (e) {}
      });
    });

    window.addEventListener('mousemove', e => {
      ctx = e.clientX;
      cty = e.clientY;
    });

    (function cFollow(){
      if (cShowing) {
        cpx += (ctx - cpx) * 0.25;
        cpy += (cty - cpy) * 0.25;
        const w = cPeek.offsetWidth || 400, h = cPeek.offsetHeight || 280;
        let x = cpx - w / 2;
        let y = cpy - h - 22;
        if (y < 20) y = cpy + 26;
        if (x < 16) x = 16;
        if (x + w > window.innerWidth - 16) x = window.innerWidth - w - 16;
        cPeek.style.transform = `translate(${x}px,${y}px) rotate(${(ctx - cpx) * 0.035}deg)`;
      }
      requestAnimationFrame(cFollow);
    })();

    // Keyboard shortcuts
    window.addEventListener('keydown', e => {
      if (!root.classList.contains('choosing') || root.classList.contains('gaming')) return;   // the game has its own Esc
      const k = e.key.toLowerCase();
      if (k === 'escape') {
        root.classList.remove('choosing');
        c.remove();
      } else if (k === '1' || k === 'p') setMode('pro');
      else if (k === '2' || k === 'v') setMode('voyage');
      else if (k === '3' || k === 'g') setMode('gallery');
    });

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
      <p class="hi">qusai.</p>
      <h2>Choose your <i>perspective.</i></h2>
      <p class="c-intro">Welcome to my portfolio. Inside is a versatile body of work: from enterprise software and AI tools built for industry teams, to creative visual storytelling and original art. Select the perspective you would like to explore:</p>

      <div class="opts">
        <button class="opt opt-pro" data-m="pro" data-video="media/preview-pro.mp4" type="button">
          <svg class="opt-svg" viewBox="0 0 44 44" fill="none" stroke="#f3eee3" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><rect x="5" y="13" width="34" height="24" rx="3"/><path d="M16 13V9a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v4M5 23h34M20 23v4h4v-4"/></svg>
          <div class="opt-body">
            <div class="opt-head">
              <b>Professional</b>
              <span class="opt-sub">Technical Depth · Direct Evaluation</span>
            </div>
            <span class="opt-desc">Enterprise platforms, AI automation, native desktop software, and system architecture. Evaluates technical breadth and production discipline.</span>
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
              <span class="opt-sub">Creative Engineering · Canvas &amp; 3D</span>
            </div>
            <span class="opt-desc">Software architecture told through interactive Canvas physics, Three.js, and storytelling. Demonstrates creative coding beyond CRUD dashboards.</span>
          </div>
          <div class="opt-foot">
            <em>Open view →</em>
            <span class="opt-hint">Preview ↑</span>
          </div>
        </button>

        <button class="opt opt-gallery" data-m="gallery" data-video="media/preview-gallery.mp4" type="button">
          <svg class="opt-svg" viewBox="0 0 44 44" fill="none" stroke="#f3eee3" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><rect x="6" y="8" width="32" height="28" rx="2"/><circle cx="16" cy="18" r="3"/><path d="M6 31l9-8 8 6 6-5 9 7"/></svg>
          <div class="opt-body">
            <div class="opt-head">
              <b>Art Gallery</b>
              <span class="opt-sub">Spatial Reasoning · 40 Original Artworks</span>
            </div>
            <span class="opt-desc">Virtual exhibition of hand-drawn ink and pencil studies demonstrating visual craft, composition patience, and spatial precision in UI design.</span>
          </div>
          <div class="opt-foot">
            <em>Open view →</em>
            <span class="opt-hint">Preview ↑</span>
          </div>
        </button>
      </div>

      <div class="c-foot">
        <small>You can switch perspectives anytime from the navigation.</small>
        <button class="chooser-play" type="button" aria-label="Play Defend the Island mini-game">
          <svg viewBox="0 0 48 48" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="7" y="12" width="34" height="24" rx="8"/>
            <path d="M16 19v10M11 24h10"/>
            <circle cx="31" cy="21" r="1.8" fill="currentColor"/>
            <circle cx="36" cy="26" r="1.8" fill="currentColor"/>
          </svg>
          <span>Quick break: Defend the Island →</span>
        </button>
      </div>

      <!-- Floating video peek popover (shows actual site on hover, direct video) -->
      <div id="chooser-peek" aria-hidden="true">
        <div class="cp-frame">
          <div class="cp-bar">
            <span class="cp-dots"><i></i><i></i><i></i></span>
            <span class="cp-title">Actual Site · Preview</span>
            <span class="cp-tag">Loop</span>
          </div>
          <div class="cp-media">
            <video muted loop playsinline></video>
          </div>
        </div>
      </div>`;

    document.body.appendChild(c);
    root.classList.add('choosing');
    initChooser(c);
  }
  window.__openChooser = openChooser;

  // first visit: ask
  if (root.classList.contains('choosing')) {
    openChooser();
  }
})();
