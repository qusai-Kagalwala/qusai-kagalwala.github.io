// Intentional Creative Asset Loader: Tracks only the critical resources visible on initial view
(() => {
  const loader = document.getElementById('loader');
  if (!loader) return;
  if (document.documentElement.classList.contains('choosing')) {
    loader.remove();
    window.dispatchEvent(new CustomEvent('site:assets-ready'));
    return;
  }

  const pctEl = loader.querySelector('.loader-pct');
  const barEl = loader.querySelector('.loader-bar');
  const arcEl = loader.querySelector('.loader-arc');
  const statusEl = loader.querySelector('.loader-status');
  const circumference = 238.76;

  let loaded = 0;
  let targetProgress = 0;
  let currentProgress = 0;
  let finished = false;

  const mode = document.documentElement.dataset.mode || 'pro';
  const CRITICAL_ASSETS = [
    { type: 'font', name: 'Instrument Serif' },
    { type: 'font', name: 'Inter' },
    { type: 'img', src: 'favicon.svg' }
  ];
  // Only check the hero sketch when actually loading Voyage mode
  if (mode === 'voyage' && !document.documentElement.classList.contains('choosing')) {
    CRITICAL_ASSETS.push({ type: 'img', src: 'art/40.webp' });
  }

  const total = CRITICAL_ASSETS.length;

  function updateDisplay(p) {
    const val = Math.min(100, Math.round(p));
    if (pctEl) pctEl.textContent = val + '%';
    if (barEl) barEl.style.width = val + '%';
    if (arcEl) arcEl.style.strokeDashoffset = (circumference - (circumference * val / 100)).toFixed(2);

    if (statusEl) {
      if (val < 35) statusEl.textContent = 'Calibrating typography & layout...';
      else if (val < 85) statusEl.textContent = 'Preparing workspace...';
      else statusEl.textContent = 'Ready to explore.';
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
      setTimeout(() => loader.remove(), 450);
    }, 180);
  }

  function tick() {
    if (currentProgress < targetProgress) {
      currentProgress += (targetProgress - currentProgress) * 0.24 + 1.2;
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

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => { step(); step(); }).catch(() => { step(); step(); });
  } else {
    step(); step();
  }

  CRITICAL_ASSETS.filter(a => a.type === 'img').forEach(item => {
    const img = new Image();
    img.onload = () => step();
    img.onerror = () => step();
    img.src = item.src;
  });

  setTimeout(() => { if (!finished) finish(); }, 1100);
})();
