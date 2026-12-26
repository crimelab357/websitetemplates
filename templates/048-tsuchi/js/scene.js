/* Background: "threads", a canvas particle system that takes its colours from css/style.css */
(function () {
  [].forEach.call(document.querySelectorAll('canvas[data-bg="threads"]'), (cv) => {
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
      c.lineWidth = 1.15;
      for (let k = 0; k < 46; k++) {
        c.globalAlpha = 0.2 + 0.6 * (k / 46);
        c.strokeStyle = k % 7 ? col.A : col.C;
        c.beginPath();
        for (let x = -10; x <= W + 10; x += 16) {
          const u = x / W,
            y =
              H * (0.5 + 0.012 * (k - 23)) +
              Math.sin(u * 5.4 + t * 0.42 + k * 0.055) * H * 0.17 * Math.sin(u * 3.14) +
              Math.cos(u * 9.2 - t * 0.3 + k * 0.12) * H * 0.06 +
              Math.exp(-Math.pow((x - M.x) / 150, 2)) * (M.y - H / 2) * 0.16;
          x < 0 ? c.moveTo(x, y) : c.lineTo(x, y);
        }
        c.stroke();
      }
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
