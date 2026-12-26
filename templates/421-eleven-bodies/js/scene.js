/* Background: "flow", a canvas particle system that takes its colours from css/style.css */
(function () {
  [].forEach.call(document.querySelectorAll('canvas[data-bg="flow"]'), (cv) => {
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
      for (let k = 0; k < 620; k++) S.p.push({ x: R() * W, y: R() * H, l: R() * 200 });
      c.fillStyle = col.B;
      c.fillRect(0, 0, W, H);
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
      c.globalAlpha = 0.028;
      c.fillStyle = col.B;
      c.fillRect(0, 0, W, H);
      c.lineWidth = 1.25;
      S.p.forEach((p, i) => {
        const a = (Math.sin(p.x * 0.0036 + t * 0.07) + Math.cos(p.y * 0.0044 - t * 0.05) + Math.sin((p.x + p.y) * 0.0019)) * 2.1;
        const x = p.x + Math.cos(a) * 1.9,
          y = p.y + Math.sin(a) * 1.9;
        c.globalAlpha = 0.5;
        c.strokeStyle = i % 4 ? col.A : col.C;
        c.beginPath();
        c.moveTo(p.x, p.y);
        c.lineTo(x, y);
        c.stroke();
        p.x = x;
        p.y = y;
        if (--p.l < 0 || x < 0 || y < 0 || x > W || y > H) {
          p.x = R() * W;
          p.y = R() * H;
          p.l = 120 + R() * 200;
        }
      });
    }
    if (STILL || RM) {
      for (let i = 0; i < 420; i++) draw();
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
