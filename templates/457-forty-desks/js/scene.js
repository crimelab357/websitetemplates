/* Background: "flock", a canvas particle system that takes its colours from css/style.css */
(function () {
  [].forEach.call(document.querySelectorAll('canvas[data-bg="flock"]'), (cv) => {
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
      for (let k = 0; k < 150; k++) S.p.push({ x: R() * W, y: R() * H, a: R() * 2 - 1, b: R() * 2 - 1 });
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
      const tx = W * (0.5 + 0.36 * Math.cos(t * 0.23)),
        ty = H * (0.45 + 0.28 * Math.sin(t * 0.37));
      S.p.forEach((p, i) => {
        let ax = (tx - p.x) * 0.00011,
          ay = (ty - p.y) * 0.00011;
        for (let j = i % 5; j < S.p.length; j += 5) {
          const q = S.p[j];
          if (q === p) continue;
          const dx = q.x - p.x,
            dy = q.y - p.y,
            d = dx * dx + dy * dy;
          if (d < 900) {
            ax -= dx * 0.0024;
            ay -= dy * 0.0024;
          } else if (d < 9000) {
            ax += q.a * 0.0022;
            ay += q.b * 0.0022;
          }
        }
        p.a += ax;
        p.b += ay;
        const s = Math.hypot(p.a, p.b) || 1,
          m = Math.min(3, Math.max(1.5, s));
        p.a = (p.a / s) * m;
        p.b = (p.b / s) * m;
        p.x += p.a;
        p.y += p.b;
        const an = Math.atan2(p.b, p.a),
          f = 5 + 3 * Math.sin(t * 9 + i);
        c.save();
        c.translate(p.x, p.y);
        c.rotate(an);
        c.globalAlpha = 0.9;
        c.fillStyle = i % 6 ? col.I : col.A;
        c.beginPath();
        c.moveTo(7, 0);
        c.lineTo(-5, f);
        c.lineTo(-2, 0);
        c.lineTo(-5, -f);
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
