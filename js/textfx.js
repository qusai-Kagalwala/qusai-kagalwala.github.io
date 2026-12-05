/* Voyage: section headings turn into a dot-matrix under the pointer, get pushed aside, then re-form */
(function(){
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const root = document.documentElement, PAD = 60;
  const coarse = matchMedia('(pointer: coarse)').matches;
  const STEP = coarse ? 4 : 3.2, RADIUS = coarse ? 70 : 92;

  function setup(h){
    let cv = null, ctx = null, P = null, raf = 0, active = false, ptr = null, dpr = 1, CW = 0, CH = 0, colors = [];

    function build(){
      const hr = h.getBoundingClientRect(); if (!hr.width || !hr.height) return false;
      dpr = Math.min(2, devicePixelRatio || 1);
      CW = Math.ceil(hr.width + PAD * 2); CH = Math.ceil(hr.height + PAD * 2);
      const off = document.createElement('canvas'); off.width = Math.round(CW * dpr); off.height = Math.round(CH * dpr);
      const o = off.getContext('2d', { willReadFrequently: true }); o.scale(dpr, dpr);
      const walker = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
      let n;
      while ((n = walker.nextNode())) {
        const el = n.parentElement, cs = getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden') continue;
        o.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; o.fillStyle = cs.color; o.strokeStyle = cs.color; o.lineWidth = 1.3; o.lineJoin = 'round'; o.textBaseline = 'alphabetic';
        const asc = o.measureText('x').fontBoundingBoxAscent || parseFloat(cs.fontSize) * .9;
        const t = n.nodeValue, rg = document.createRange();
        for (let i = 0; i < t.length; i++) {
          if (/\s/.test(t[i])) continue;
          rg.setStart(n, i); rg.setEnd(n, i + 1);
          const r = rg.getClientRects()[0]; if (!r || !r.width) continue;
          const x = r.left - hr.left + PAD, y = r.top - hr.top + PAD + asc;
          o.fillText(t[i], x, y); o.strokeText(t[i], x, y);   // stroke keeps thin serif strokes alive as dots
        }
      }
      let src; try { src = o.getImageData(0, 0, off.width, off.height).data; } catch (e) { return false; }
      const W = off.width, cols = Math.floor(CW / STEP), rows = Math.floor(CH / STEP), cell = STEP * dpr;
      const hx = [], hy = [], rad = [], ci = [], cmap = new Map(); colors = [];
      for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
        // average coverage + colour over the cell (3x3 samples)
        let a = 0, R = 0, G = 0, B = 0;
        for (let sy = 0; sy < 3; sy++) for (let sx = 0; sx < 3; sx++) {
          const px = Math.min(W - 1, Math.floor((q + (sx + .5) / 3) * cell)), py = Math.min(off.height - 1, Math.floor((r + (sy + .5) / 3) * cell)), k = (py * W + px) * 4, al = src[k + 3];
          if (al) { a += al; R += src[k]; G += src[k + 1]; B += src[k + 2]; }
        }
        if (a < 255 * 9 * .16) continue;
        const cov = a / (255 * 9), cnt = a / 255, ro = Math.round(R / cnt / 8) * 8, go = Math.round(G / cnt / 8) * 8, bo = Math.round(B / cnt / 8) * 8;
        const key = ro + ',' + go + ',' + bo; let idx = cmap.get(key);
        if (idx === undefined) { idx = colors.length; colors.push(`rgb(${ro},${go},${bo})`); cmap.set(key, idx); }
        hx.push((q + .5) * STEP); hy.push((r + .5) * STEP); rad.push(STEP * (.2 + .2 * Math.sqrt(cov))); ci.push(idx);
      }
      const N = hx.length; if (!N) return false;
      P = { n: N, hx: Float32Array.from(hx), hy: Float32Array.from(hy), x: Float32Array.from(hx), y: Float32Array.from(hy), vx: new Float32Array(N), vy: new Float32Array(N), r: Float32Array.from(rad), c: Uint8Array.from(ci) };
      if (!cv) {
        cv = document.createElement('canvas');
        cv.addEventListener('pointermove', e => { ptr = { x: e.offsetX, y: e.offsetY }; kick(); });
        cv.addEventListener('pointerdown', e => { ptr = { x: e.offsetX, y: e.offsetY }; kick(); });
        cv.addEventListener('pointerleave', () => { ptr = null; });
        cv.addEventListener('pointercancel', () => { ptr = null; });
        h.appendChild(cv);
      }
      cv.width = Math.round(CW * dpr); cv.height = Math.round(CH * dpr);
      cv.style.cssText = `position:absolute;left:${-PAD}px;top:${-PAD}px;width:${CW}px;height:${CH}px;z-index:3;cursor:crosshair;touch-action:pan-y`;
      ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return true;
    }

    function draw(){
      ctx.clearRect(0, 0, CW, CH);
      for (let k = 0; k < colors.length; k++) {
        ctx.fillStyle = colors[k]; ctx.beginPath();
        for (let i = 0; i < P.n; i++) if (P.c[i] === k) { const r = P.r[i] * (1 + Math.min(.5, (Math.abs(P.vx[i]) + Math.abs(P.vy[i])) * .08)); ctx.moveTo(P.x[i] + r, P.y[i]); ctx.arc(P.x[i], P.y[i], r, 0, 6.2832); }
        ctx.fill();
      }
    }

    function step(){
      let moving = false;
      for (let i = 0; i < P.n; i++) {
        let vx = P.vx[i], vy = P.vy[i];
        if (ptr) {
          const dx = P.x[i] - ptr.x, dy = P.y[i] - ptr.y, d2 = dx * dx + dy * dy;
          if (d2 < RADIUS * RADIUS && d2 > .01) {
            const d = Math.sqrt(d2), f = Math.pow(1 - d / RADIUS, 1.6) * 3.4, ux = dx / d, uy = dy / d;
            vx += ux * f - uy * f * .35; vy += uy * f + ux * f * .35;   // push out with a slight swirl
          }
        }
        vx += (P.hx[i] - P.x[i]) * .028; vy += (P.hy[i] - P.y[i]) * .028; vx *= .88; vy *= .88;
        P.vx[i] = vx; P.vy[i] = vy; P.x[i] += vx; P.y[i] += vy;
        if (Math.abs(vx) > .02 || Math.abs(vy) > .02 || Math.abs(P.hx[i] - P.x[i]) > .08 || Math.abs(P.hy[i] - P.y[i]) > .08) moving = true;
      }
      draw();
      if (moving || ptr) raf = requestAnimationFrame(step); else { raf = 0; deactivate(); }
    }
    function kick(){ if (!raf) raf = requestAnimationFrame(step); }

    function activate(){
      if (active || root.dataset.mode !== 'voyage') return;
      if (getComputedStyle(h).position === 'static') h.style.position = 'relative';
      if (!build()) return;
      active = true; h.classList.add('pfx-on'); draw();
    }
    function deactivate(){ active = false; h.classList.remove('pfx-on'); if (cv) cv.style.display = 'none'; }
    const go = () => { if (cv) cv.style.display = ''; activate(); };
    h.addEventListener('pointerenter', go);
    h.addEventListener('pointerdown', go);
  }

  const init = () => (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() =>
    document.querySelectorAll('section h2').forEach(setup));
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
