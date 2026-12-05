/* Sketchbook pieces break into particles under the pointer, then settle back (Voyage only) */
(function(){
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const STEP = 3, RADIUS = 64;
  const mode = () => document.documentElement.dataset.mode;

  function setup(paper){
    const img = paper.querySelector('img');
    if (!img || paper.dataset.pfx) return;
    paper.dataset.pfx = '1';
    let cv = null, ctx = null, P = null, raf = 0, active = false, ptr = null, dpr = 1, W = 0, H = 0, buf = null, u32 = null;

    function build(){
      if (!img.complete || !img.naturalWidth) return false;
      W = img.clientWidth; H = img.clientHeight; if (!W || !H) return false;
      dpr = Math.min(2, devicePixelRatio || 1);
      const off = document.createElement('canvas'); off.width = Math.round(W * dpr); off.height = Math.round(H * dpr);
      const o = off.getContext('2d', { willReadFrequently: true });
      try { o.drawImage(img, 0, 0, off.width, off.height); var src = o.getImageData(0, 0, off.width, off.height).data; } catch (e) { return false; }
      const cols = Math.floor(W / STEP), rows = Math.floor(H / STEP), n = cols * rows;
      P = { n, hx: new Float32Array(n), hy: new Float32Array(n), x: new Float32Array(n), y: new Float32Array(n), vx: new Float32Array(n), vy: new Float32Array(n), c: new Uint32Array(n) };
      let i = 0;
      for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++, i++) {
        const hx = q * STEP + STEP / 2, hy = r * STEP + STEP / 2;
        const sx = Math.min(off.width - 1, Math.round(hx * dpr)), sy = Math.min(off.height - 1, Math.round(hy * dpr)), k = (sy * off.width + sx) * 4;
        P.hx[i] = P.x[i] = hx; P.hy[i] = P.y[i] = hy;
        P.c[i] = (255 << 24) | (src[k + 2] << 16) | (src[k + 1] << 8) | src[k];
      }
      cv = document.createElement('canvas');
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      cv.style.cssText = 'position:absolute;left:0;top:0;width:' + W + 'px;height:' + H + 'px;z-index:1;cursor:crosshair;touch-action:pan-y';
      ctx = cv.getContext('2d');
      buf = ctx.createImageData(cv.width, cv.height); u32 = new Uint32Array(buf.data.buffer);
      cv.addEventListener('pointermove', e => { ptr = { x: e.offsetX, y: e.offsetY }; kick(); });
      cv.addEventListener('pointerdown', e => { ptr = { x: e.offsetX, y: e.offsetY }; kick(); });
      cv.addEventListener('pointerleave', () => { ptr = null; });
      cv.addEventListener('pointercancel', () => { ptr = null; });
      paper.appendChild(cv);
      return true;
    }

    function draw(){
      u32.fill(0);
      const s = Math.max(1, Math.round(STEP * dpr)), w = cv.width, h = cv.height;
      for (let i = 0; i < P.n; i++) {
        const px = Math.round(P.x[i] * dpr - s / 2), py = Math.round(P.y[i] * dpr - s / 2), c = P.c[i];
        for (let yy = 0; yy < s; yy++) { const y = py + yy; if (y < 0 || y >= h) continue; const base = y * w;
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
          if (d2 < RADIUS * RADIUS && d2 > .01) { const d = Math.sqrt(d2), f = Math.pow(1 - d / RADIUS, 2) * 5.2; vx += dx / d * f + (Math.random() - .5) * .9; vy += dy / d * f + (Math.random() - .5) * .9; }
        }
        vx += (P.hx[i] - P.x[i]) * .055; vy += (P.hy[i] - P.y[i]) * .055;
        vx *= .84; vy *= .84;
        P.vx[i] = vx; P.vy[i] = vy; P.x[i] += vx; P.y[i] += vy;
        if (Math.abs(vx) > .03 || Math.abs(vy) > .03 || Math.abs(P.hx[i] - P.x[i]) > .1 || Math.abs(P.hy[i] - P.y[i]) > .1) moving = true;
      }
      draw();
      if (moving || ptr) raf = requestAnimationFrame(step); else { raf = 0; deactivate(); }
    }

    function kick(){ if (!raf) raf = requestAnimationFrame(step); }

    function activate(){
      if (active || mode() !== 'voyage') return;
      if (!cv && !build()) return;
      active = true; cv.style.display = 'block'; img.style.visibility = 'hidden'; draw();
    }
    function deactivate(){
      active = false; if (cv) cv.style.display = 'none'; img.style.visibility = '';
    }
    paper.addEventListener('pointerenter', activate);
    paper.addEventListener('pointerdown', activate);
  }

  const init = () => document.querySelectorAll('.piece .paper').forEach(setup);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
