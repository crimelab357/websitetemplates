/* Background: "glyphs", a canvas particle system that takes its colours from css/style.css */
(function () {
  [].forEach.call(document.querySelectorAll('canvas[data-bg="glyphs"]'), (cv) => {
    const c = cv.getContext('2d'),
      R = Math.random,
      S = {},
      M = { x: -9999, y: 0 },
      STILL = /[?&]still/.test(location.search),
      RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let W = 0,
      H = 0,
      t = 6,
      run = false,
      col;
    const cs = (v) => getComputedStyle(cv).getPropertyValue(v).trim();
    col = { B: cs('--bg'), A: cs('--acc'), C: cs('--acc2'), I: cs('--ink') };
    const size = () => {
      const d = Math.min(devicePixelRatio || 1, 1.6);
      W = cv.clientWidth;
      H = cv.clientHeight;
      cv.width = W * d;
      cv.height = H * d;
      c.setTransform(d, 0, 0, d, 0, 0);
      S.n = Math.ceil(W / 22);
      S.p = Array.from({ length: S.n }, () => ({ y: R() * H * 1.4, v: R() * 2.4 + 1.1 }));
    };
    size();
    let w0 = innerWidth;
    addEventListener('resize', () => {
      if (innerWidth !== w0) {
        w0 = innerWidth;
        size();
        draw();
      }
    });
    addEventListener(
      'pointermove',
      (e) => {
        const r = cv.getBoundingClientRect();
        M.x = e.clientX - r.left;
        M.y = e.clientY - r.top;
      },
      { passive: true },
    );
    function draw() {
      t += 1 / 60;
      c.globalAlpha = 1;
      c.clearRect(0, 0, W, H);
      c.font = '600 15px ui-monospace,Consolas,monospace';
      S.p.forEach((p, i) => {
        p.y += p.v;
        if (p.y - 400 > H) {
          p.y = -20;
          p.v = R() * 2.4 + 1.1;
        }
        for (let k = 0; k < 19; k++) {
          c.globalAlpha = (1 - k / 19) * (k ? 0.62 : 1);
          c.fillStyle = k ? col.A : col.C;
          const y = Math.floor(p.y / 20) * 20 - k * 20;
          c.fillText(String.fromCharCode(48 + ((i * 7 + k * 13 + Math.floor(y / 20) * 5 + Math.floor(t * 2 + k)) % 74)), i * 22, y);
        }
      });
    }
    if (STILL || RM) {
      for (let i = 0; i < 40; i++) draw();
      return;
    }
    const loop = () => {
      if (!run) return;
      draw();
      requestAnimationFrame(loop);
    };
    draw();
    new IntersectionObserver((e) => {
      const v = e[e.length - 1].isIntersecting;
      if (v && !run) {
        run = true;
        loop();
      } else if (!v) run = false;
    }).observe(cv);
  });
})();
