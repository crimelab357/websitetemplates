/* Background: "net", a canvas particle system that takes its colours from css/style.css */
(function () {
  [].forEach.call(document.querySelectorAll('canvas[data-bg="net"]'), (cv) => {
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
      S.p = [];
      for (let k = 0; k < Math.min(120, (W * H) / 11000); k++)
        S.p.push({ x: R() * W, y: R() * H, a: (R() - 0.5) * 0.36, b: (R() - 0.5) * 0.36 });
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
      S.p.forEach((p) => {
        p.x = (p.x + p.a + W) % W;
        p.y = (p.y + p.b + H) % H;
      });
      const L = Math.min(170, W * 0.16);
      for (let i = 0; i < S.p.length; i++)
        for (let j = i + 1; j < S.p.length; j++) {
          const a = S.p[i],
            b = S.p[j],
            d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < L) {
            c.globalAlpha = (1 - d / L) * 0.6;
            c.strokeStyle = col.A;
            c.beginPath();
            c.moveTo(a.x, a.y);
            c.lineTo(b.x, b.y);
            c.stroke();
          }
        }
      c.globalAlpha = 1;
      S.p.forEach((p, i) => {
        const m = Math.hypot(p.x - M.x, p.y - M.y) < 190;
        c.fillStyle = i % 5 ? col.A : col.C;
        c.beginPath();
        c.arc(p.x, p.y, m ? 4.4 : 2.3, 0, 7);
        c.fill();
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
