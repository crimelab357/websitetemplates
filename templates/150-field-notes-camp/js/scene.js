/* Background: "fireflies", a canvas particle system that takes its colours from css/style.css */
(function () {
  [].forEach.call(document.querySelectorAll('canvas[data-bg="fireflies"]'), (cv) => {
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
      for (let k = 0; k < 70; k++) S.p.push({ x: R() * W, y: R() * H, s: R() * 3 + 1.4, f: R() * 9, v: R() * 0.5 + 0.2 });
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
        p.x += Math.cos(t * 0.4 * p.v + p.f * 7) * 0.6;
        p.y += Math.sin(t * 0.5 * p.v + p.f * 5) * 0.5 - 0.12;
        if (p.y < -20) p.y = H + 20;
        const g = 0.5 + 0.5 * Math.sin(t * p.v * 3 + p.f);
        const r = p.s * 8,
          d = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
        const k = i % 4 ? col.A : col.C;
        d.addColorStop(0, k);
        d.addColorStop(1, k + '00');
        c.globalAlpha = g * 0.95;
        c.fillStyle = d;
        c.beginPath();
        c.arc(p.x, p.y, r, 0, 7);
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
