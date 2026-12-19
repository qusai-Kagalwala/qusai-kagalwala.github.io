// Voyage: a pile of paintings fans out as you scroll, then one grows to fill the screen
(function(){
  if (document.documentElement.dataset.mode !== 'voyage') return;
  var ex = document.getElementById('expand'); if (!ex) return;
  var bq = ex.querySelector('.ex-copy'); if (bq && window.__quoteHTML) bq.innerHTML = window.__quoteHTML();
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, run = 0, cur = null, tgt = 0;
  function scale(){ var h = innerHeight * (innerWidth <= 700 ? .24 : .34); ex.style.setProperty('--hs', Math.max(innerWidth / (h * 1.572), innerHeight / h).toFixed(3)); }
  function target(){ var r = ex.getBoundingClientRect(), span = r.height - innerHeight; return reduce ? 1 : (span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 1); }
  function paint(p){ var f = Math.min(1, p / .45), g = Math.min(1, Math.max(0, (p - .5) / .5)); ex.style.setProperty('--f', f.toFixed(4)); ex.style.setProperty('--g', g.toFixed(4)); }
  function step(){
    tgt = target(); if (cur === null) cur = tgt;
    cur += (tgt - cur) * (reduce ? 1 : .14);
    if (Math.abs(tgt - cur) < .0005) cur = tgt;
    paint(cur);
    run = cur !== tgt ? requestAnimationFrame(step) : 0;
  }
  function req(){ if (!run) run = requestAnimationFrame(step); }
  addEventListener('scroll', req, { passive: true }); addEventListener('resize', function(){ scale(); req(); });
  scale(); step();
})();
