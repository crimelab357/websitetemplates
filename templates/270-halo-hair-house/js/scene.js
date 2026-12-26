/* Background: "petals", a canvas particle system that takes its colours from css/style.css */
(function () {
  [].forEach.call(document.querySelectorAll('canvas[data-bg="petals"]'), (cv) => {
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
      for (let k = 0; k < 54; k++) S.p.push({ x: R() * W, y: R() * H, s: R() * 13 + 7, a: R() * 6, v: R() * 0.9 + 0.4 });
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
      S.p.forEach((p, i) => {
        p.y += p.v;
        p.x += Math.sin(t * 0.6 + i) * 0.9 + 0.35;
        p.a += 0.012 * p.v;
        if (p.y > H + 30) {
          p.y = -30;
          p.x = R() * W;
        }
        if (p.x > W + 30) p.x = -30;
        c.save();
        c.translate(p.x, p.y);
        c.rotate(p.a);
        c.scale(1, 0.42 + 0.4 * Math.abs(Math.sin(t * 0.7 + i)));
        c.globalAlpha = 0.88;
        c.fillStyle = i % 3 ? col.A : col.C;
        c.beginPath();
        c.moveTo(0, -p.s);
        c.bezierCurveTo(p.s, -p.s * 0.8, p.s * 0.8, p.s * 0.6, 0, p.s);
        c.bezierCurveTo(-p.s * 0.8, p.s * 0.6, -p.s, -p.s * 0.8, 0, -p.s);
        c.fill();
        c.restore();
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
