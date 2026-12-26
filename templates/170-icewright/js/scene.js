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

/* Background: "nebula", a WebGL fragment shader that takes its colours from css/style.css */
(function () {
  var cvs = [].slice.call(document.querySelectorAll('canvas[data-bg="nebula"]'));
  if (!cvs.length) return;
  var STILL = /[?&]still/.test(location.search),
    RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FRAG =
    '#version 300 es\n' +
    'precision highp float;uniform vec2 R,Mo;uniform float T,K;uniform vec3 B,A,C,I;out vec4 o;float asp;\n' +
    'float h1(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}vec2 h2(vec2 p){float n=h1(p);return vec2(n,h1(p+n+7.1));}\n' +
    'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}\n' +
    'float n3(vec3 p){float z=floor(p.z);float f=fract(p.z);f=f*f*(3.-2.*f);return mix(n(p.xy+z*17.3),n(p.xy+(z+1.)*17.3),f);}\n' +
    'float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return v;}mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}\n' +
    'vec4 f(vec2 p){\n' +
    'float f=fb(p*1.25+vec2(T*.02,0));float g=fb(p*2.3-T*.015+f*1.6);float s=0.;for(float i=1.;i<4.;i++){vec2 q=p*(13.+i*13.);vec2 id=floor(q);float r=h1(id+i*31.);vec2 o=h2(id+i)-.5;s+=smoothstep(.11,.0,length(fract(q)-.5-o*.7))*step(.86,r)*(.5+.5*sin(T*1.6*r+r*80.));}vec3 c=mix(A,C,smoothstep(.35,.75,g));float m=smoothstep(.38,.86,f*.6+g*.5)*.86;return vec4(mix(c,I,clamp(s,0.,1.)),clamp(m+s,0.,1.));\n' +
    '}\n' +
    'void main(){vec2 uv=gl_FragCoord.xy/R;asp=R.x/R.y;vec2 p=(uv*2.-1.)*vec2(asp,1.);p+=Mo*.05;vec4 c=f(p);float a=c.a;if(K>.5&&K<1.5)a*=mix(.2,1.,smoothstep(.25,1.05,length((uv-vec2(.5,.52))*vec2(1.5,2.))));if(K>2.5)a*=.42;else if(K>1.5)a*=mix(.16,1.,smoothstep(.3,.8,uv.x+.14*(uv.y-.5)));vec3 col=mix(B,c.rgb,clamp(a,0.,1.));col+=(h1(gl_FragCoord.xy+fract(T))-.5)*.022;o=vec4(col,1.);}';
  cvs.forEach(function (cv) {
    var gl = cv.getContext('webgl2', { antialias: false, preserveDrawingBuffer: STILL, powerPreference: 'high-performance' });
    if (!gl) return;
    function sh(t, s) {
      var x = gl.createShader(t);
      gl.shaderSource(x, s);
      gl.compileShader(x);
      if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error('nebula: ' + gl.getShaderInfoLog(x));
      return x;
    }
    var P = gl.createProgram();
    gl.attachShader(P, sh(gl.VERTEX_SHADER, '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0,1);}'));
    gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(P);
    gl.useProgram(P);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    var U = {};
    ['R', 'Mo', 'T', 'K', 'B', 'A', 'C', 'I'].forEach(function (n) {
      U[n] = gl.getUniformLocation(P, n);
    });
    function col(v) {
      var c = document.createElement('canvas').getContext('2d');
      c.fillStyle = getComputedStyle(cv).getPropertyValue(v).trim();
      c.fillRect(0, 0, 1, 1);
      var d = c.getImageData(0, 0, 1, 1).data;
      return [d[0] / 255, d[1] / 255, d[2] / 255];
    }
    function paint() {
      gl.uniform3fv(U.B, col('--bg'));
      gl.uniform3fv(U.A, col('--acc'));
      gl.uniform3fv(U.C, col('--acc2'));
      gl.uniform3fv(U.I, col('--ink'));
    }
    paint();
    gl.uniform1f(U.K, { c: 1, l: 2, f: 3 }[cv.dataset.mask] || 0);
    function size() {
      var q = Math.min(devicePixelRatio || 1, 1.5) * (innerWidth > 1000 ? 0.72 : 0.8);
      cv.width = Math.max(2, cv.clientWidth * q);
      cv.height = Math.max(2, cv.clientHeight * q);
      gl.viewport(0, 0, cv.width, cv.height);
      gl.uniform2f(U.R, cv.width, cv.height);
    }
    size();
    new ResizeObserver(function () {
      size();
      if (!run) frame(0);
    }).observe(cv);
    var mx = 0,
      my = 0,
      sx = 0,
      sy = 0;
    addEventListener(
      'pointermove',
      function (e) {
        mx = (e.clientX / innerWidth) * 2 - 1;
        my = 1 - (e.clientY / innerHeight) * 2;
      },
      { passive: true },
    );
    var run = false,
      t0 = performance.now() - 14000;
    function frame() {
      sx += (mx - sx) * 0.05;
      sy += (my - sy) * 0.05;
      gl.uniform2f(U.Mo, sx, sy);
      gl.uniform1f(U.T, (performance.now() - t0) / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    function loop() {
      if (!run) return;
      frame();
      requestAnimationFrame(loop);
    }
    frame();
    if (STILL || RM) {
      setTimeout(frame, 300);
      return;
    }
    new IntersectionObserver(function (e) {
      var v = e[e.length - 1].isIntersecting;
      if (v && !run) {
        run = true;
        loop();
      } else if (!v) run = false;
    }).observe(cv);
  });
})();
