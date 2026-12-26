/* Background: "globe", a canvas particle system that takes its colours from css/style.css */
(function () {
  [].forEach.call(document.querySelectorAll('canvas[data-bg="globe"]'), (cv) => {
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
      const N = 1500;
      for (let k = 0; k < N; k++) {
        const y = 1 - (k / (N - 1)) * 2,
          r = Math.sqrt(1 - y * y),
          a = k * 2.39996;
        const lat = Math.asin(y),
          lon = a % 6.2832;
        const l =
          Math.sin(lon * 2.1 + 1.3) * Math.cos(lat * 3.2) + Math.sin(lon * 3.7 - lat * 2.4) * 0.7 + Math.cos(lon * 1.2 + lat * 4.6) * 0.6;
        S.p.push([Math.cos(a) * r, y, Math.sin(a) * r, l > 0.24]);
      }
      S.a = Array.from({ length: 9 }, () => [S.p[(R() * N) | 0], S.p[(R() * N) | 0], R()]);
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
      const m = W < 800,
        r = m ? W * 0.62 : Math.min(W * 0.36, H * 0.56),
        x = m ? W * 0.62 : W * 0.72,
        y = m ? H * 0.66 : H * 0.54,
        a = t * 0.13 + M.x * 0.0004,
        ca = Math.cos(a),
        sa = Math.sin(a),
        ct = Math.cos(0.36),
        st = Math.sin(0.36);
      const pr = (q, k) => {
        const X = q[0] * ca + q[2] * sa,
          Z = -q[0] * sa + q[2] * ca,
          Y = q[1] * ct - Z * st,
          z = q[1] * st + Z * ct;
        return [x + X * r * k, y - Y * r * k, z];
      };
      const g = c.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r * 1.28);
      g.addColorStop(0, col.A);
      g.addColorStop(0.78, col.A + '00');
      c.globalAlpha = 0.3;
      c.fillStyle = g;
      c.beginPath();
      c.arc(x, y, r * 1.28, 0, 7);
      c.fill();
      S.p.forEach((q) => {
        const v = pr(q, 1);
        if (v[2] < -0.15) return;
        c.globalAlpha = (q[3] ? 1 : 0.34) * (0.4 + 0.6 * Math.max(0, v[2]));
        c.fillStyle = q[3] ? col.A : col.I;
        c.beginPath();
        c.arc(v[0], v[1], q[3] ? 2.5 : 1.3, 0, 7);
        c.fill();
      });
      c.lineWidth = 1.6;
      S.a.forEach(([p, q, o]) => {
        const h = (t * 0.24 + o * 3) % 1.6;
        c.strokeStyle = col.C;
        c.globalAlpha = 1;
        c.beginPath();
        let on = false;
        for (let k = Math.max(0, h - 0.5); k <= Math.min(1, h); k += 0.025) {
          let v = [0, 1, 2].map((i) => p[i] * (1 - k) + q[i] * k),
            l = Math.hypot(...v) || 1;
          v = v.map((e) => e / l);
          const w = pr(v, 1 + 0.24 * Math.sin(k * 3.14));
          if (w[2] < 0) {
            on = false;
            continue;
          }
          on ? c.lineTo(w[0], w[1]) : c.moveTo(w[0], w[1]);
          on = true;
        }
        c.stroke();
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
