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
      <button class="chooser-close" aria-label="Close" type="button" style="position:absolute;top:20px;right:24px;background:none;border:0;color:#f3eee3;font-size:28px;cursor:pointer;line-height:1;z-index:10;opacity:.7;transition:opacity .2s">&times;</button>
      <p class="hi">qusai.</p>
      <h2>Pick how you'd like to <i>look around.</i></h2>
      <p class="c-intro">Same person, same work, shown two ways: a quick, direct version for people short on time, and creative ones for people who like to see how I think.</p>

      <button class="opt opt-pro" data-m="pro" data-video="media/preview-pro.mp4" type="button">
        <span class="opt-ribbon">Best for most visitors</span>
        <svg class="opt-svg" viewBox="0 0 44 44" fill="none" stroke="#f3eee3" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><rect x="5" y="13" width="34" height="24" rx="3"/><path d="M16 13V9a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v4M5 23h34M20 23v4h4v-4"/></svg>
        <div class="opt-body">
          <div class="opt-head"><b>Professional</b><span class="opt-sub">I respect your time</span></div>
          <span class="opt-desc">What I build, the problems it solves, and how I can help your team, in plain language. Includes my résumé and certificates.</span>
          <ul class="opt-pts"><li>Real products, AI-powered</li><li>Secure and reliable</li><li>Résumé and contact</li></ul>
        </div>
        <span class="opt-go">Open <b>→</b></span>
      </button>

      <p class="c-split"><span>Or see the creative side</span><i>In a world of AI-made sameness, how something is made still matters. These three show mine.</i></p>

      <div class="opts">
        <button class="opt opt-minor opt-voyage" data-m="voyage" data-video="media/preview-voyage.mp4" type="button">
          <svg class="opt-svg" viewBox="0 0 44 44" fill="none" stroke="#f3eee3" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M4 28h36l-7 9H11z" fill="#f2b01e" stroke="#f3eee3"/><path d="M22 6v22H9zM22 6v22h13z"/></svg>
          <div class="opt-head"><b>Voyage</b><span class="opt-sub">A story, start to finish</span></div>
          <span class="opt-desc">Sail down a hand-drawn river on a paper boat. The same work, told as a journey.</span>
        </button>

        <button class="opt opt-minor opt-gallery" data-m="gallery" data-video="media/preview-gallery.mp4" type="button">
          <svg class="opt-svg" viewBox="0 0 44 44" fill="none" stroke="#f3eee3" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><rect x="6" y="8" width="32" height="28" rx="2"/><circle cx="16" cy="18" r="3"/><path d="M6 31l9-8 8 6 6-5 9 7"/></svg>
          <div class="opt-head"><b>Gallery</b><span class="opt-sub">My drawings</span></div>
          <span class="opt-desc">Forty sketchbook pages on a museum wall, shown one at a time. No work history, just the art.</span>
        </button>

        <button class="opt opt-minor chooser-play" type="button">
          <svg class="opt-svg" viewBox="0 0 44 44" fill="none" stroke="#f2b01e" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M13 14h18a8 8 0 0 1 8 8v4a6 6 0 0 1-10.5 4L26 27.5h-8L15.5 30A6 6 0 0 1 5 26v-4a8 8 0 0 1 8-8z"/><path d="M14 20v6M11 23h6"/><circle cx="28" cy="21" r="1.4" fill="#f2b01e"/><circle cx="32" cy="25" r="1.4" fill="#f2b01e"/></svg>
          <div class="opt-head"><b>Game</b><span class="opt-sub">A quick break</span></div>
          <span class="opt-desc">Defend the island in a 45-second arcade game I built. Play first, then pick a view.</span>
        </button>
      </div>

      <small>You can switch views at any time from the top of the page.</small>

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
