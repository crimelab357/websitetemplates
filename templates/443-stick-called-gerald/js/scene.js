/* Background: "confetti", a canvas particle system that takes its colours from css/style.css */
(function () {
  [].forEach.call(document.querySelectorAll('canvas[data-bg="confetti"]'), (cv) => {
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
      for (let k = 0; k < 120; k++)
        S.p.push({ x: R() * W, y: R() * H, w: R() * 11 + 6, h: R() * 7 + 4, a: R() * 6, v: R() * 1.3 + 0.6, k: k % 4 });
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
        p.x += Math.sin(t + i) * 0.7;
        p.a += 0.03;
        if (p.y > H + 16) {
          p.y = -16;
          p.x = R() * W;
        }
        c.save();
        c.translate(p.x, p.y);
        c.rotate(p.a);
        c.scale(1, Math.cos(t * 2.2 + i));
        c.globalAlpha = 0.94;
        c.fillStyle = [col.A, col.C, col.I, col.A][p.k];
        if (i % 5) c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        else {
          c.beginPath();
          c.arc(0, 0, p.h, 0, 7);
          c.fill();
        }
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
