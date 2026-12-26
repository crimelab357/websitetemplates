/* Background: "embers", a canvas particle system that takes its colours from css/style.css */
(function () {
  [].forEach.call(document.querySelectorAll('canvas[data-bg="embers"]'), (cv) => {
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
      for (let k = 0; k < 130; k++) S.p.push({ x: R() * W, y: R() * H, s: R() * 2.6 + 0.7, v: R() * 1.5 + 0.5 });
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
      const g = c.createLinearGradient(0, H, 0, H * 0.36);
      g.addColorStop(0, col.A);
      g.addColorStop(1, col.A + '00');
      c.globalAlpha = 0.36 + 0.05 * Math.sin(t * 2);
      c.fillStyle = g;
      c.fillRect(0, 0, W, H);
      S.p.forEach((p, i) => {
        p.y -= p.v;
        p.x += Math.sin(t + i) * 0.6;
        if (p.y < 0) {
          p.y = H + 5;
          p.x = R() * W;
        }
        c.globalAlpha = Math.max(0, p.y / H) * (0.6 + 0.4 * Math.sin(t * 6 + i));
        c.fillStyle = i % 3 ? col.C : col.A;
        c.beginPath();
        c.arc(p.x, p.y, p.s, 0, 7);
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
