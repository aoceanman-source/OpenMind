/* OpenMind Studio 首頁：光之路、捲動轉場、四個示範 */
(function () {
  'use strict';
  var doc = document.documentElement, body = document.body;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  doc.classList.add('js');

  /* ── 1. 開場：一條通往光的路（WebGL） ── */
  (function road() {
    var cv = document.querySelector('[data-road]');
    if (!cv) return;
    var gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
    if (!gl) return;
    var frag = [
      'precision highp float;',
      'uniform vec2 u_r; uniform float u_t; uniform vec2 u_m;',
      'float hash(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }',
      'float noise(float x){ float i=floor(x), f=fract(x); f=f*f*(3.-2.*f); return mix(hash(vec2(i,1.)),hash(vec2(i+1.,1.)),f); }',
      'void main(){',
      '  vec2 uv=gl_FragCoord.xy/u_r; float asp=u_r.x/u_r.y;',
      '  float x=uv.x*2.-1.; float y=uv.y-.5;',
      '  vec3 night=vec3(.0196,.0314,.0784);',
      '  vec3 col=mix(night, vec3(.060,.042,.140), smoothstep(-.5,.5,y));',
      '  vec2 sun=vec2(mix(.56,.70,smoothstep(.6,1.6,asp)), mix(-.04,-.17,smoothstep(.6,1.6,asp)));',
      '  float k=smoothstep(-1.15,sun.x,x);',
      '  vec2 dv=vec2((x-sun.x)*asp*.5, y-sun.y); float ds=length(dv);',
      '  col+=vec3(1.,.60,.28)*.050/(ds+.055);',
      '  col+=vec3(1.,.34,.46)*.0045/(ds*ds+.012);',
      '  col+=vec3(.45,.36,1.)*.020/(abs(y-sun.y)*6.+.25)*smoothstep(-1.,sun.x,x);',
      '  float mx=u_m.x*2.-1.;',
      '  for(int i=0;i<7;i++){',
      '    float fi=float(i); float open=(1.-k)*(1.-k);',
      '    float spread=(fi-3.)*.062*open;',
      '    float wave=(.11*sin(x*2.2+u_t*.30+fi*.9)+.05*sin(x*5.1-u_t*.22+fi*1.7)+.07*(noise(x*1.5+u_t*.15+fi*7.)-.5))*(1.-k);',
      '    float bump=(u_m.y-.5)*.14*exp(-pow((x-mx)*2.4,2.))*(1.-k);',
      '    float ry=sun.y+spread+wave-open*.13+bump;',
      '    float d=abs(y-ry);',
      '    float g=.0015/(d+.0011)+.0016/(d*6.+.04);',
      '    vec3 c=mix(vec3(1.,.74,.38), vec3(1.,.36,.47), fi/6.);',
      '    c=mix(c, vec3(.56,.48,1.), smoothstep(.15,1.,1.-k)*.6);',
      '    float fade=smoothstep(-1.08,-.5,x)*(1.-smoothstep(sun.x-.02,sun.x+.03,x));',
      '    col+=c*g*fade*.60;',
      '  }',
      '  vec2 gq=floor(gl_FragCoord.xy/3.); float s=hash(gq);',
      '  col+=vec3(.8,.86,1.)*step(.9978,s)*(.55+.45*sin(u_t*1.4+s*90.))*smoothstep(-.05,.4,y)*.9;',
      '  col*=1.-.30*pow(length(vec2(x*.7,y*1.3)),2.);',
      '  col+=(hash(gl_FragCoord.xy+fract(u_t))-.5)*.02;',
      '  col=mix(night,col,smoothstep(0.,.20,uv.y));',
      '  gl_FragColor=vec4(col,1.);',
      '}'
    ].join('\n');
    function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; }
    var vs = sh(gl.VERTEX_SHADER, 'attribute vec2 p; void main(){ gl_Position=vec4(p,0.,1.); }');
    var fs = sh(gl.FRAGMENT_SHADER, frag);
    if (!vs || !fs) return;
    var pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var uR = gl.getUniformLocation(pr, 'u_r'), uT = gl.getUniformLocation(pr, 'u_t'), uM = gl.getUniformLocation(pr, 'u_m');
    var mouse = [0.3, 0.5], aim = [0.3, 0.5], visible = true, start = performance.now();
    function size() {
      var dpr = Math.min(window.devicePixelRatio || 1, 1.5), r = cv.getBoundingClientRect();
      cv.width = Math.max(2, Math.round(r.width * dpr)); cv.height = Math.max(2, Math.round(r.height * dpr));
      gl.viewport(0, 0, cv.width, cv.height);
    }
    function draw(now) {
      mouse[0] += (aim[0] - mouse[0]) * 0.05; mouse[1] += (aim[1] - mouse[1]) * 0.05;
      gl.uniform2f(uR, cv.width, cv.height); gl.uniform1f(uT, (now - start) / 1000 + 20); gl.uniform2f(uM, mouse[0], mouse[1]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    function loop(now) { if (visible) draw(now); requestAnimationFrame(loop); }
    size(); draw(start);
    window.addEventListener('resize', function () { size(); draw(performance.now()); });
    if (reduce) return;
    window.addEventListener('pointermove', function (e) {
      var r = cv.getBoundingClientRect();
      aim[0] = clamp((e.clientX - r.left) / r.width, 0, 1); aim[1] = clamp(1 - (e.clientY - r.top) / r.height, 0, 1);
    }, { passive: true });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(cv);
    requestAnimationFrame(loop);
  })();

  /* ── 2. 一句話逐字亮起：先把字拆開 ── */
  var lightup = document.querySelector('[data-lightup]'), chars = [];
  if (lightup) {
    var text = lightup.textContent; lightup.setAttribute('aria-label', text); lightup.textContent = '';
    Array.prototype.forEach.call(text, function (c) {
      var s = document.createElement('span'); s.className = 'ch'; s.setAttribute('aria-hidden', 'true'); s.textContent = c; lightup.appendChild(s); chars.push(s);
    });
  }

  /* ── 3. 光之路：畫出蜿蜒的路 ── */
  var track = document.querySelector('[data-track]');
  var lit = document.querySelector('[data-road-lit]'), head = document.querySelector('[data-road-head]');
  var chapters = Array.prototype.slice.call(document.querySelectorAll('[data-chapter]'));
  var narrow = false;
  function roadX(t) { return narrow ? 0 : 6.5 * Math.sin(t * Math.PI * 4); } /* 以百分比表示的左右擺動 */
  function buildRoad() {
    if (!track) return;
    narrow = window.innerWidth <= 900;
    var base = narrow ? (22 / track.clientWidth) * 100 : 50, d = '';
    for (var i = 0; i <= 240; i++) { var t = i / 240; d += (i ? 'L' : 'M') + (base + roadX(t)).toFixed(2) + ' ' + (t * 1000).toFixed(1); }
    Array.prototype.forEach.call(document.querySelectorAll('[data-road-path]'), function (p) { p.setAttribute('d', d); });
    track.dataset.base = base;
  }

  /* ── 4. 捲動時要更新的所有東西，集中在一個畫面更新裡 ── */
  var tones = Array.prototype.slice.call(document.querySelectorAll('[data-tone]')).filter(function (el) { return el !== body; });
  var sunrise = document.querySelector('[data-sunrise]'), fab = document.querySelector('[data-fab]'), assemble = document.querySelector('[data-assemble]'), ticking = false;
  function update() {
    ticking = false;
    var vh = window.innerHeight, mid = vh * 0.55, tone = null;
    for (var i = 0; i < tones.length; i++) { var r = tones[i].getBoundingClientRect(); if (r.top <= mid && r.bottom > mid) { tone = tones[i].dataset.tone; break; } }
    if (tone && body.dataset.tone !== tone) {
      body.dataset.tone = tone;
      var meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.content = { night: '#050814', violet: '#160d33', dawn: '#f6e4cf', day: '#fdf3e1' }[tone];
    }
    if (lightup && !reduce) {
      var lr = lightup.getBoundingClientRect();
      var lp = clamp((vh * 0.88 - lr.top) / (lr.height + vh * 0.42), 0, 1), n = Math.round(lp * chars.length);
      for (var c = 0; c < chars.length; c++) chars[c].classList.toggle('on', c < n);
    }
    if (assemble) {
      var ar = assemble.getBoundingClientRect(), ap = reduce ? 1 : clamp(-ar.top / (ar.height - vh), 0, 1);
      var ea = clamp(ap / 0.62, 0, 1); ea = 1 - Math.pow(1 - ea, 3);
      assemble.style.setProperty('--a', ea.toFixed(4));
      assemble.style.setProperty('--b', clamp((ap - 0.6) / 0.25, 0, 1).toFixed(4));
    }
    if (track) {
      var tr = track.getBoundingClientRect(), p = clamp((vh * 0.62 - tr.top) / tr.height, 0, 1);
      lit.style.setProperty('--p', p.toFixed(4));
      head.style.setProperty('--p', p.toFixed(4));
      head.style.setProperty('--hx', (parseFloat(track.dataset.base) + roadX(p)).toFixed(2) + '%');
      head.style.opacity = p > 0.001 && p < 0.999 ? 1 : 0;
      chapters.forEach(function (ch) { var cr = ch.getBoundingClientRect(); ch.classList.toggle('is-on', cr.top < vh * 0.72 && cr.bottom > vh * 0.2); });
    }
    if (fab) { var cr2 = sunrise ? sunrise.getBoundingClientRect().top : 1e9; fab.classList.toggle('is-up', window.scrollY > vh * 0.9 && cr2 > vh * 0.6); }
    if (sunrise) {
      var sr = sunrise.getBoundingClientRect();
      sunrise.style.setProperty('--rise', reduce ? 1 : clamp((vh - sr.top) / sr.height, 0, 1).toFixed(3));
    }
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  buildRoad(); update();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { buildRoad(); onScroll(); });

  /* ── 5. 捲到才出現 ── */
  var reveals = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window) {
    var ro = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); ro.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    Array.prototype.forEach.call(reveals, function (el) { ro.observe(el); });
  } else Array.prototype.forEach.call(reveals, function (el) { el.classList.add('is-in'); });

  /* ── 6. 四個示範：看得到時才播放 ── */
  Array.prototype.forEach.call(document.querySelectorAll('[data-demo]'), function (demo) {
    var steps = Array.prototype.slice.call(demo.querySelectorAll('[data-step]'));
    var gap = parseInt(demo.dataset.steps, 10), timer = 0, i = 0;
    var stage = demo.querySelector('.flow') || demo;
    function tick() {
      if (i < steps.length) { steps[i++].classList.add('on'); timer = setTimeout(tick, gap); }
      else timer = setTimeout(function () { steps.forEach(function (s) { s.classList.remove('on'); }); i = 0; timer = setTimeout(tick, 700); }, 2600);
    }
    if (steps.length && gap && !reduce) { demo.classList.add('steps-on'); stage.classList.add('steps-on'); }
    if (!('IntersectionObserver' in window)) { steps.forEach(function (s) { s.classList.add('on'); }); demo.classList.add('is-live'); return; }
    new IntersectionObserver(function (es) {
      var on = es[0].isIntersecting;
      demo.classList.toggle('is-live', on);
      if (!steps.length || !gap || reduce) return;
      clearTimeout(timer);
      if (on) { steps.forEach(function (s) { s.classList.remove('on'); }); i = 0; timer = setTimeout(tick, 400); }
    }, { threshold: 0.35 }).observe(demo);
  });

  /* ── 7. 滑鼠互動：微光、卡片聚光、有磁力的按鈕 ── */
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reduce) {
    var glow = document.querySelector('[data-glow]');
    window.addEventListener('pointermove', function (e) {
      body.classList.add('has-pointer');
      if (glow) { glow.style.setProperty('--gx', e.clientX + 'px'); glow.style.setProperty('--gy', e.clientY + 'px'); }
    }, { passive: true });
    Array.prototype.forEach.call(document.querySelectorAll('[data-spot]'), function (card) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - r.left) + 'px'); card.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
    Array.prototype.forEach.call(document.querySelectorAll('.chapter-demo'), function (box) {
      var demo = box.querySelector('.demo');
      box.addEventListener('pointermove', function (e) {
        var r = box.getBoundingClientRect();
        demo.style.setProperty('--ty', (((e.clientX - r.left) / r.width - 0.5) * 14).toFixed(2) + 'deg');
        demo.style.setProperty('--tx', ((0.5 - (e.clientY - r.top) / r.height) * 10).toFixed(2) + 'deg');
      });
      box.addEventListener('pointerleave', function () { demo.style.setProperty('--ty', '0deg'); demo.style.setProperty('--tx', '0deg'); });
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-magnet]'), function (btn) {
      btn.addEventListener('pointermove', function (e) {
        var r = btn.getBoundingClientRect();
        btn.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * 0.22).toFixed(1) + 'px,' + ((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1) + 'px)';
      });
      btn.addEventListener('pointerleave', function () { btn.style.transform = ''; });
    });
  }
})();
