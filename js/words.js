// Intro paragraphs start dim and light up word by word as they scroll into the middle of the screen (Voyage mode).
(() => {
  const root = document.documentElement;
  if ((root.dataset.mode || 'voyage') !== 'voyage' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const paras = [...document.querySelectorAll('p.lede')].filter(p => !p.classList.contains('pro-only') && !p.querySelector('.hov,.tap'));
  if (!paras.length) return;

  const items = paras.map(p => {
    const words = [];
    (function wrap(node) {
      [...node.childNodes].forEach(c => {
        if (c.nodeType === 3) {
          const frag = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(t => {
            if (!t) return;
            if (/^\s+$/.test(t)) { frag.appendChild(document.createTextNode(t)); return; }
            const s = document.createElement('span'); s.className = 'w'; s.textContent = t; frag.appendChild(s); words.push(s);
          });
          node.replaceChild(frag, c);
        } else if (c.nodeType === 1) wrap(c);
      });
    })(p);
    p.classList.add('words');
    return { p, words, on: false };
  });

  const io = new IntersectionObserver(es => es.forEach(e => { const it = items.find(i => i.p === e.target); if (it) it.on = e.isIntersecting; queue(); }), { rootMargin: '10% 0px 10% 0px' });
  items.forEach(i => io.observe(i.p));

  let queued = false;
  const update = () => {
    queued = false;
    const vh = innerHeight;
    items.forEach(it => {
      if (!it.on) return;
      const r = it.p.getBoundingClientRect(), n = it.words.length;
      const prog = Math.max(0, Math.min(1, (vh * .95 - r.top) / (vh * .25)));   // 0 as the top edge enters at the bottom, fully lit once it reaches the upper-middle of the screen
      const lead = prog * (n + 6);
      it.words.forEach((w, i) => { w.style.opacity = (.18 + .82 * Math.max(0, Math.min(1, (lead - i) / 6))).toFixed(2); });
    });
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  addEventListener('scroll', queue, { passive: true }); addEventListener('resize', queue);
  update(); setTimeout(update, 400);
})();
