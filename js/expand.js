// Voyage: the sketchbook opens as a small framed drawing that grows to fill the screen as you scroll
(function(){
  if (document.documentElement.dataset.mode !== 'voyage') return;
  var ex = document.getElementById('expand'); if (!ex) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, tick = 0;
  function upd(){
    tick = 0;
    var r = ex.getBoundingClientRect(), span = r.height - innerHeight;
    var p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 1;
    if (reduce) p = 1;
    ex.style.setProperty('--p', p.toFixed(4));
  }
  function req(){ if (!tick) tick = requestAnimationFrame(upd); }
  addEventListener('scroll', req, { passive: true }); addEventListener('resize', req); upd();
})();
