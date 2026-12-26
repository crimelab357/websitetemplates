/* Background: "orbits", a canvas particle system that takes its colours from css/style.css */
(function () {
  [].forEach.call(document.querySelectorAll('canvas[data-bg="orbits"]'), (cv) => {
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
      const x = W * 0.5,
        y = H * 0.52,
        m = Math.hypot(W, H) * 0.52;
      for (let k = 1; k < 9; k++) {
        const r = (m * k) / 9;
        c.globalAlpha = 0.32;
        c.strokeStyle = col.I;
        c.lineWidth = 1;
        c.beginPath();
        c.ellipse(x, y, r, r * 0.42, -0.32, 0, 7);
        c.stroke();
        const a = t * (0.42 / k) * (k % 2 ? 1 : -1) + k * 2.1,
          e = Math.cos(a) * r,
          f = Math.sin(a) * r * 0.42,
          q = Math.cos(-0.32),
          s = Math.sin(-0.32);
        const px = x + e * q - f * s,
          py = y + e * s + f * q,
          z = 5 + ((k * 7) % 5) * 4;
        c.globalAlpha = 1;
        const g = c.createRadialGradient(px - z * 0.3, py - z * 0.3, 0, px, py, z);
        g.addColorStop(0, '#fff');
        g.addColorStop(0.4, k % 2 ? col.A : col.C);
        g.addColorStop(1, k % 2 ? col.A : col.C);
        c.fillStyle = g;
        c.beginPath();
        c.arc(px, py, z, 0, 7);
        c.fill();
      }
      const g = c.createRadialGradient(x, y, 0, x, y, m * 0.34);
      g.addColorStop(0, col.C);
      g.addColorStop(1, col.C + '00');
      c.globalAlpha = 0.5;
      c.fillStyle = g;
      c.fillRect(0, 0, W, H);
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
