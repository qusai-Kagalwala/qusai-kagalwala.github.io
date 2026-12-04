// Character-wise scroll fade for .lede paragraphs (skipping hero #top so initial view is crisp).
// Deeper expressive reveal in Voyage; lighter subtle reveal in Pro for effortless fast scanning.
(() => {
  const root = document.documentElement;
  const mode = root.dataset.mode || 'voyage';
  if (mode === 'gallery' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const isPro = mode === 'pro';
  const paras = [...document.querySelectorAll('p.lede')].filter(p => {
    if (p.closest('#top')) return false;
    if (isPro && p.classList.contains('voy-only')) return false;
    if (!isPro && p.classList.contains('pro-only')) return false;
    return true;
  });
  if (!paras.length) return;

  function wrapChars(str, isStrong) {
    const frag = document.createDocumentFragment();
    str.split(/(\s+)/).forEach(token => {
      if (!token) return;
      if (/^\s+$/.test(token)) {
        frag.appendChild(document.createTextNode(token));
      } else {
        const wd = document.createElement('span');
        wd.className = 'wd';
        const target = isStrong ? document.createElement('strong') : wd;
        for (const char of token) {
          const ch = document.createElement('span');
          ch.className = 'ch';
          ch.textContent = char;
          target.appendChild(ch);
        }
        if (isStrong) wd.appendChild(target);
        frag.appendChild(wd);
      }
    });
    return frag;
  }

  const items = paras.map(p => {
    const nodes = [...p.childNodes];
    const full = p.textContent.replace(/\s+/g, ' ').trim();
    p.innerHTML = '';
    p.classList.add('scrub');
    nodes.forEach(node => {
      if (node.nodeType === 3) {
        p.appendChild(wrapChars(node.textContent, false));
      } else if (node.nodeType === 1) {
        if (node.tagName === 'STRONG') {
          p.appendChild(wrapChars(node.textContent, true));
        } else if (node.tagName === 'SPAN') {
          const clone = document.createElement('span');
          clone.className = node.className;
          clone.appendChild(wrapChars(node.textContent, false));
          p.appendChild(clone);
        } else {
          p.appendChild(node.cloneNode(true));
        }
      }
    });
    // screen readers get the plain sentence once; the letter-by-letter copy is decoration only
    const vis = document.createElement('span'); vis.className = 'scrub-vis'; vis.setAttribute('aria-hidden', 'true');
    while (p.firstChild) vis.appendChild(p.firstChild);
    const sr = document.createElement('span'); sr.className = 'sr-only'; sr.textContent = full;
    p.appendChild(sr); p.appendChild(vis);
    return { p, chars: [...vis.querySelectorAll('.ch')] };
  });

  let queued = false;
  const update = () => {
    queued = false;
    const vh = innerHeight;
    const atBottom = (innerHeight + scrollY) >= (document.documentElement.scrollHeight - 28);
    items.forEach(({ p, chars }) => {
      const n = chars.length;
      if (!n) return;
      const r = p.getBoundingClientRect();
      let prog;
      if (atBottom && r.top < vh) {
        prog = 1;
      } else {
        const start = vh * 0.96;
        const end = isPro ? vh * 0.72 : vh * 0.64;
        prog = Math.max(0, Math.min(1, (start - r.top) / (start - end)));
      }
      const litCount = Math.floor(prog * n) - 1;
      for (let i = 0; i < n; i++) {
        chars[i].classList.toggle('lit', i <= litCount);
      }
    });
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue, { passive: true });
  update();
  setTimeout(update, 350);
})();
