// Intentional Creative Asset Loader: Tracks exact site resources (fonts, images, SVGs, previews)
(() => {
  const loader = document.getElementById('loader');
  if (!loader) return;

  const pctEl = loader.querySelector('.loader-pct');
  const barEl = loader.querySelector('.loader-bar');
  const arcEl = loader.querySelector('.loader-arc');
  const statusEl = loader.querySelector('.loader-status');
  const circumference = 238.76;

  let loaded = 0;
  let targetProgress = 0;
  let currentProgress = 0;
  let finished = false;

  const CRITICAL_ASSETS = [
    { type: 'font', name: 'Instrument Serif' },
    { type: 'font', name: 'Caveat' },
    { type: 'img', src: 'art/40.jpg' },
    { type: 'img', src: 'art/20.jpg' },
    { type: 'img', src: 'art/10.jpg' },
    { type: 'img', src: 'favicon.svg' },
    { type: 'video', src: 'media/preview-pro.mp4' },
    { type: 'video', src: 'media/preview-voyage.mp4' },
    { type: 'video', src: 'media/preview-gallery.mp4' }
  ];

  const total = CRITICAL_ASSETS.length;

  function updateDisplay(p) {
    const val = Math.min(100, Math.round(p));
    if (pctEl) pctEl.textContent = val + '%';
    if (barEl) barEl.style.width = val + '%';
    if (arcEl) arcEl.style.strokeDashoffset = (circumference - (circumference * val / 100)).toFixed(2);

    if (statusEl) {
      if (val < 25) {
        statusEl.textContent = 'Calibrating typography & symbols...';
      } else if (val < 60) {
        statusEl.textContent = 'Tracing 3D polyhedron & vector routes...';
      } else if (val < 90) {
        statusEl.textContent = 'Buffering field sketches & preview reels...';
      } else {
        statusEl.textContent = 'Ready to explore.';
      }
    }
  }

  function step() {
    loaded++;
    targetProgress = Math.max(targetProgress, (loaded / total) * 100);
  }

  function finish() {
    if (finished) return;
    finished = true;
    targetProgress = 100;
    currentProgress = 100;
    updateDisplay(100);

    setTimeout(() => {
      loader.classList.add('done');
      window.dispatchEvent(new CustomEvent('site:assets-ready'));
      setTimeout(() => loader.remove(), 600);
    }, 280);
  }

  // Smooth lerp loop for the progress bar
  function tick() {
    if (currentProgress < targetProgress) {
      currentProgress += (targetProgress - currentProgress) * 0.18 + 0.6;
      if (currentProgress >= targetProgress) currentProgress = targetProgress;
      updateDisplay(currentProgress);
    }
    if (currentProgress >= 100 && !finished) {
      finish();
      return;
    }
    if (!finished) requestAnimationFrame(tick);
  }
  tick();

  // 1. Check fonts
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      step();
      step();
    }).catch(() => { step(); step(); });
  } else {
    step(); step();
  }

  // 2. Preload critical images
  CRITICAL_ASSETS.filter(a => a.type === 'img').forEach(item => {
    const img = new Image();
    img.onload = () => step();
    img.onerror = () => step();
    img.src = item.src;
  });

  // 3. Preload video preview buffers via byte-range fetch
  CRITICAL_ASSETS.filter(a => a.type === 'video').forEach(item => {
    fetch(item.src, { method: 'GET', headers: { Range: 'bytes=0-65536' } })
      .then(() => step())
      .catch(() => step());
  });

  // Hard safety timeout: max 2.2s so user is never trapped even on slow network
  setTimeout(() => {
    if (!finished) finish();
  }, 2200);
})();
