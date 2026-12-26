/* Background: "helix", a canvas particle system that takes its colours from css/style.css */
(function () {
  [].forEach.call(document.querySelectorAll('canvas[data-bg="helix"]'), (cv) => {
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
      const n = 44,
        L = Math.hypot(W, H) * 1.05;
      c.save();
      c.translate(W / 2, H / 2);
      c.rotate(-0.5);
      for (let k = 0; k < n; k++) {
        const u = k / n - 0.5,
          x = u * L,
          a = k * 0.31 + t * 0.7,
          A = H * 0.17,
          y1 = Math.sin(a) * A,
          y2 = -y1,
          z = Math.cos(a);
        c.globalAlpha = 0.3;
        c.strokeStyle = col.I;
        c.lineWidth = 1.4;
        c.beginPath();
        c.moveTo(x, y1);
        c.lineTo(x, y2);
        c.stroke();
        [
          [y1, z, col.A],
          [y2, -z, col.C],
        ].forEach(([y, d, k2]) => {
          c.globalAlpha = 0.5 + 0.5 * (d * 0.5 + 0.5);
          c.fillStyle = k2;
          c.beginPath();
          c.arc(x, y, 6 + 4.5 * d, 0, 7);
          c.fill();
        });
      }
      c.restore();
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
