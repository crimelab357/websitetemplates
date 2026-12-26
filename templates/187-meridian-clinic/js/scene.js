/* Background: "bubbles", a canvas particle system that takes its colours from css/style.css */
(function () {
  [].forEach.call(document.querySelectorAll('canvas[data-bg="bubbles"]'), (cv) => {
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
      for (let k = 0; k < 46; k++) S.p.push({ x: R() * W, y: R() * H, s: Math.pow(R(), 2.4) * 88 + 8, v: R() * 0.6 + 0.25 });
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
        p.y -= p.v;
        const x = p.x + Math.sin(t * 0.4 + i) * 22;
        if (p.y < -p.s) {
          p.y = H + p.s;
          p.x = R() * W;
        }
        const g = c.createRadialGradient(x - p.s * 0.35, p.y - p.s * 0.4, p.s * 0.05, x, p.y, p.s);
        const k = i % 3 ? col.A : col.C;
        g.addColorStop(0, 'rgba(255,255,255,.75)');
        g.addColorStop(0.22, k);
        g.addColorStop(1, k);
        c.globalAlpha = 0.2 + 0.5 * (1 - p.s / 100);
        c.fillStyle = g;
        c.beginPath();
        c.arc(x, p.y, p.s, 0, 7);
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
