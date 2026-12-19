// Voyage: a pile of paintings fans out as you scroll, then one grows to fill the screen
(function(){
  if (document.documentElement.dataset.mode !== 'voyage') return;
  var ex = document.getElementById('expand'); if (!ex) return;
  var bq = ex.querySelector('.ex-copy'); if (bq && window.__quoteHTML) bq.innerHTML = window.__quoteHTML();
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, tick = 0;
  function upd(){
    tick = 0;
    var r = ex.getBoundingClientRect(), span = r.height - innerHeight;
    var p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 1;
    if (reduce) p = 1;
    var f=Math.min(1,p/.45),g=Math.min(1,Math.max(0,(p-.5)/.5));
    ex.style.setProperty('--f', f.toFixed(4)); ex.style.setProperty('--g', g.toFixed(4));
  }
  function req(){ if (!tick) tick = requestAnimationFrame(upd); }
  addEventListener('scroll', req, { passive: true }); addEventListener('resize', req); upd();
})();
