/* Voyage: section headings crumble into particles under the pointer, then re-form */
(function(){
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const root = document.documentElement, PAD = 36, RADIUS = 56;
  const coarse = matchMedia('(pointer: coarse)').matches;
  const STEP = coarse ? 3 : 2;

  function setup(h){
    let cv = null, ctx = null, P = null, raf = 0, active = false, ptr = null, dpr = 1, buf = null, u32 = null, CW = 0, CH = 0;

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
        o.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; o.fillStyle = cs.color; o.textBaseline = 'alphabetic';
        const asc = o.measureText('x').fontBoundingBoxAscent || parseFloat(cs.fontSize) * .9;
        const t = n.nodeValue, rg = document.createRange();
        for (let i = 0; i < t.length; i++) {
          if (/\s/.test(t[i])) continue;
          rg.setStart(n, i); rg.setEnd(n, i + 1);
          const r = rg.getClientRects()[0]; if (!r || !r.width) continue;
          o.fillText(t[i], r.left - hr.left + PAD, r.top - hr.top + PAD + asc);
        }
      }
      let src; try { src = o.getImageData(0, 0, off.width, off.height).data; } catch (e) { return false; }
      const cols = Math.floor(CW / STEP), rows = Math.floor(CH / STEP);
      const hx = [], hy = [], c = [];
      for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
        const x = q * STEP + STEP / 2, y = r * STEP + STEP / 2;
        const sx = Math.min(off.width - 1, Math.round(x * dpr)), sy = Math.min(off.height - 1, Math.round(y * dpr)), k = (sy * off.width + sx) * 4;
        if (src[k + 3] < 60) continue;
        hx.push(x); hy.push(y); c.push(((src[k + 3] << 24) | (src[k + 2] << 16) | (src[k + 1] << 8) | src[k]) >>> 0);
      }
      const N = hx.length; if (!N) return false;
      P = { n: N, hx: Float32Array.from(hx), hy: Float32Array.from(hy), x: Float32Array.from(hx), y: Float32Array.from(hy), vx: new Float32Array(N), vy: new Float32Array(N), c: Uint32Array.from(c) };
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
      ctx = cv.getContext('2d'); buf = ctx.createImageData(cv.width, cv.height); u32 = new Uint32Array(buf.data.buffer);
      return true;
    }

    function draw(){
      u32.fill(0);
      const s = Math.max(1, Math.round(STEP * dpr)), w = cv.width, hh = cv.height;
      for (let i = 0; i < P.n; i++) {
        const px = Math.round(P.x[i] * dpr - s / 2), py = Math.round(P.y[i] * dpr - s / 2), c = P.c[i];
        for (let yy = 0; yy < s; yy++) { const y = py + yy; if (y < 0 || y >= hh) continue; const base = y * w;
          for (let xx = 0; xx < s; xx++) { const x = px + xx; if (x >= 0 && x < w) u32[base + x] = c; } }
      }
      ctx.putImageData(buf, 0, 0);
    }

    function step(){
      let moving = false;
      for (let i = 0; i < P.n; i++) {
        let vx = P.vx[i], vy = P.vy[i];
        if (ptr) {
          const dx = P.x[i] - ptr.x, dy = P.y[i] - ptr.y, d2 = dx * dx + dy * dy;
          if (d2 < RADIUS * RADIUS && d2 > .01) { const d = Math.sqrt(d2), f = Math.pow(1 - d / RADIUS, 2) * 4.6; vx += dx / d * f + (Math.random() - .5) * .8; vy += dy / d * f + (Math.random() - .5) * .8; }
        }
        vx += (P.hx[i] - P.x[i]) * .06; vy += (P.hy[i] - P.y[i]) * .06; vx *= .83; vy *= .83;
        P.vx[i] = vx; P.vy[i] = vy; P.x[i] += vx; P.y[i] += vy;
        if (Math.abs(vx) > .03 || Math.abs(vy) > .03 || Math.abs(P.hx[i] - P.x[i]) > .1 || Math.abs(P.hy[i] - P.y[i]) > .1) moving = true;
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
    h.addEventListener('pointerenter', () => { if (cv) cv.style.display = ''; activate(); });
    h.addEventListener('pointerdown', () => { if (cv) cv.style.display = ''; activate(); });
  }

  const init = () => (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() =>
    document.querySelectorAll('section h2').forEach(setup));
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
