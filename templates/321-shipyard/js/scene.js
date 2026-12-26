/* Background: "terrain", a WebGL fragment shader that takes its colours from css/style.css */
(function () {
  var cvs = [].slice.call(document.querySelectorAll('canvas[data-bg="terrain"]'));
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
    'float hz=.12;if(p.y>hz){float s=1.-smoothstep(.3,.306,length((p-vec2(0,.32))*vec2(1,1.)));float cut=step(.0,sin((p.y-T*.03)*70.)+.75+p.y*1.6);return vec4(mix(C,A,smoothstep(.05,.6,p.y)),max(s*cut*.95,.5*exp(-(p.y-hz)*7.)));}float z=.24/(hz-p.y+.012);vec2 q=vec2(p.x*z,z+T*.7);q.y+=.0;vec2 g=abs(fract(q*2.)-.5);vec2 w=fwidth(q*2.)*1.2;float l=max(1.-smoothstep(0.,w.x,g.x),1.-smoothstep(0.,w.y,g.y));return vec4(mix(A,C,exp(-z*.14)),clamp(l*exp(-z*.1),0.,.9));\n' +
    '}\n' +
    'void main(){vec2 uv=gl_FragCoord.xy/R;asp=R.x/R.y;vec2 p=(uv*2.-1.)*vec2(asp,1.);p+=Mo*.05;vec4 c=f(p);float a=c.a;if(K>.5&&K<1.5)a*=mix(.2,1.,smoothstep(.25,1.05,length((uv-vec2(.5,.52))*vec2(1.5,2.))));if(K>2.5)a*=.42;else if(K>1.5)a*=mix(.16,1.,smoothstep(.3,.8,uv.x+.14*(uv.y-.5)));vec3 col=mix(B,c.rgb,clamp(a,0.,1.));col+=(h1(gl_FragCoord.xy+fract(T))-.5)*.022;o=vec4(col,1.);}';
  cvs.forEach(function (cv) {
    var gl = cv.getContext('webgl2', { antialias: false, preserveDrawingBuffer: STILL, powerPreference: 'high-performance' });
    if (!gl) return;
    function sh(t, s) {
      var x = gl.createShader(t);
      gl.shaderSource(x, s);
      gl.compileShader(x);
      if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error('terrain: ' + gl.getShaderInfoLog(x));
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
