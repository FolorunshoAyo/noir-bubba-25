(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const pad = (n) => String(n).padStart(2, '0');
  const root = document.documentElement;

  // 20:25 in Lagos (UTC+1) on 19 December 2026
  const LANDING = Date.UTC(2026, 11, 19, 19, 25, 0);
  const TOGETHER = new Date(2025, 7, 1);
  const SONG = 'assets/song.m4a?v=2';

  const REASONS = [
    ['v07', 'You are caring', 'You care. Loudly, quietly, all the time.'],
    ['v03', 'Supportive', 'You are in my corner before I even ask.'],
    ['v17', 'Strong', 'Life has tested you. You are still standing, still smiling.'],
    ['v05', 'Strong-willed', 'When you decide, it is decided.'],
    ['v16', 'Hard-working', 'Nobody handed you anything. You earned all of it.'],
    ['v04', 'Smart and intelligent', 'The sharpest mind in every room you walk into.'],
    ['v12', 'Understanding', 'You listen first. You get me, even when I am not making sense.'],
    ['v22', 'Funny', 'You make me laugh from a whole other country.'],
    ['v09', 'A good influence', 'I am a better man since you.'],
    ['v10', 'You look out for others', 'And you always want the best for them.'],
    ['v06', 'That smile', 'Your smile. That is it. That is the reason.'],
    ['v01', 'You smell amazing', 'I would know you with my eyes closed.'],
    ['v15', 'Clean', 'Spotless. Always. And everything around you too.'],
    ['v25', 'Fun', 'Any plan is a good plan if you are in it.'],
    ['v18', 'Cute', 'Unreasonably. Unfairly. Cute.'],
    ['v20', 'Talkative', 'Please never stop talking to me.'],
    ['v21', 'Tough', 'Soft heart. Tough everything else.'],
    ['v13', 'Orderly', 'Everything in its place. Including me.'],
    ['v14', 'Careful', 'You think twice, so we never have to regret once.'],
    ['v24', 'You love to gist', 'Your gist is my favourite show.'],
    ['v23', 'Baby-girl treatment', 'You love it. You deserve it. I am on it.'],
    ['v26', 'Masculine and feminine', 'Boss and baby girl, both at once. Only you.'],
    ['v27', 'You love to sleep', 'My favourite sleepyhead.'],
    ['v28', 'You cannot dance', 'You really cannot. I love it anyway. I love it especially.'],
    ['v11', 'Soft-spoken, disciplined', 'So gentle, and so disciplined when you want to be.'],
  ];

  const POLS = [
    ['rooftop-us', 'us ♡', -3],
    ['selfie1', 'this face', 2.5],
    ['park1', 'peace ✌️', 3],
    ['red-dress', 'that red dress', -2],
    ['mirror-us', 'mirror, mirror', -2.5],
    ['garden-us', 'my favourite place', 2],
    ['blue-top', 'your colour 💙', 3.5],
    ['pottery', 'the artist', -3],
    ['red-us', 'you & me', 2],
    ['stool-us', 'always', -1.5],
    ['floral', 'pretty', 2.5],
    ['nysc-cap', 'corper wee', -2.5],
    ['selfie2', 'hi, beautiful', 1.5],
    ['showroom', '', -2],
  ];

  const CLIPS = ['m1', 'm5', 'm3', 'm6', 'm7', 'm4', 'm8', 'm2'];

  /* ---------- Starfield (WebGL) ---------- */
  const sky = (() => {
    const cv = $('#sky');
    const api = { morph: 0, shape: 0, scroll: 0, heart: [0, 0, 2.6], wpp: 0, visH: 0 };
    let gl;
    try { gl = cv.getContext('webgl', { alpha: true, antialias: false }); } catch (e) { /* no webgl */ }
    if (!gl) return api;

    const N = innerWidth < 760 ? 5200 : 8200;
    const SHAPED = Math.floor(N * 0.64);
    const FOV = 55 * Math.PI / 180;
    const CAM_Z = 6;
    const H = 7;

    const vs = `
      attribute vec3 aRand; attribute vec3 aA; attribute vec3 aB; attribute vec3 aSeed;
      uniform float uTime, uMorph, uShape, uScroll, uCamZ, uSize, uH;
      uniform vec3 uHeart;
      uniform mat4 uProj;
      varying vec3 vCol; varying float vA;
      vec3 pal(float i) {
        if (i < 1.) return vec3(.71, .82, .95);
        if (i < 2.) return vec3(.30, .46, .98);
        if (i < 3.) return vec3(.25, .88, .82);
        if (i < 4.) return vec3(.85, .70, .42);
        return vec3(1.);
      }
      void main() {
        float s = aSeed.x;
        vec3 p = aRand;
        p.y = mod(p.y + uScroll * (.35 + s * .9) + uTime * .03 * (.4 + s) + uH, 2. * uH) - uH;
        p.x += sin(uTime * .25 + s * 40.) * .12;
        float beat = 1. + .04 * pow(.5 + .5 * sin(uTime * 2.4), 8.);
        vec3 tb = vec3(aB.xy * uHeart.z * beat + uHeart.xy, aB.z);
        vec3 t = mix(aA, tb, uShape);
        t.xy += vec2(sin(uTime * 1.3 + s * 50.), cos(uTime * 1.1 + s * 70.)) * .014;
        float m = smoothstep(0., 1., clamp(uMorph * 1.7 - s * .7, 0., 1.)) * aSeed.z;
        p = mix(p, t, m);
        vec4 mv = vec4(p.x, p.y, p.z - uCamZ, 1.);
        gl_Position = uProj * mv;
        float tw = .6 + .4 * sin(uTime * (1. + s * 2.) + s * 100.);
        gl_PointSize = uSize * (.55 + s * 1.25) * mix(1., .82, m) / -mv.z;
        vCol = pal(aSeed.y);
        vA = mix(tw * (.3 + s * .5), .9, m);
      }`;
    const fs = `
      precision mediump float;
      varying vec3 vCol; varying float vA;
      void main() {
        float d = length(gl_PointCoord - .5);
        float a = smoothstep(.5, .05, d) * vA;
        gl_FragColor = vec4(vCol * a, a);
      }`;

    const sh = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return api;
    gl.useProgram(prog);

    const U = {};
    ['uTime', 'uMorph', 'uShape', 'uScroll', 'uCamZ', 'uSize', 'uH', 'uHeart', 'uProj'].forEach((n) => { U[n] = gl.getUniformLocation(prog, n); });

    const rand = new Float32Array(N * 3);
    const seed = new Float32Array(N * 3);
    const tA = new Float32Array(N * 3);
    const tB = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      rand[i * 3] = (Math.random() - .5) * 13;
      rand[i * 3 + 1] = (Math.random() - .5) * 2 * H;
      rand[i * 3 + 2] = -9 + Math.random() * 12;
      seed[i * 3] = Math.random();
      const c = Math.random();
      seed[i * 3 + 1] = c < .46 ? 0 : c < .68 ? 1 : c < .8 ? 2 : c < .9 ? 3 : 4;
      seed[i * 3 + 2] = i < SHAPED ? 1 : 0;
    }

    const buf = (name, data, usage) => {
      const b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, data, usage);
      const loc = gl.getAttribLocation(prog, name);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 0, 0);
      return b;
    };
    buf('aRand', rand, gl.STATIC_DRAW);
    buf('aSeed', seed, gl.STATIC_DRAW);
    const bA = buf('aA', tA, gl.DYNAMIC_DRAW);
    const bB = buf('aB', tB, gl.DYNAMIC_DRAW);

    // Sample the pixels of "25" so the stars can gather into it
    const textPoints = () => {
      const c = document.createElement('canvas');
      c.width = 520; c.height = 320;
      const x = c.getContext('2d');
      x.fillStyle = '#fff';
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.font = 'italic 600 300px Georgia, "Times New Roman", serif';
      x.fillText('25', 260, 170);
      const d = x.getImageData(0, 0, c.width, c.height).data;
      const pts = [];
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let py = 0; py < c.height; py += 2) {
        for (let px = 0; px < c.width; px += 2) {
          if (d[(py * c.width + px) * 4 + 3] > 128) {
            pts.push(px, py);
            if (px < x0) x0 = px; if (px > x1) x1 = px;
            if (py < y0) y0 = py; if (py > y1) y1 = py;
          }
        }
      }
      return { pts, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: Math.max(1, x1 - x0) };
    };
    const TP = textPoints();

    let lastW = 0;
    const layout = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = innerWidth, h = innerHeight;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      gl.viewport(0, 0, cv.width, cv.height);
      const aspect = w / h;
      const f = 1 / Math.tan(FOV / 2), near = .1, far = 60;
      gl.uniformMatrix4fv(U.uProj, false, new Float32Array([
        f / aspect, 0, 0, 0,
        0, f, 0, 0,
        0, 0, (far + near) / (near - far), -1,
        0, 0, (2 * far * near) / (near - far), 0,
      ]));
      gl.uniform1f(U.uSize, 15 * dpr * (h / 800));
      gl.uniform1f(U.uCamZ, CAM_Z);
      gl.uniform1f(U.uH, H);
      const visH = 2 * CAM_Z * Math.tan(FOV / 2);
      const visW = visH * aspect;
      api.visH = visH;
      api.wpp = visH / h;
      if (w === lastW) return;
      lastW = w;

      const numW = Math.min(visW * .74, visH * .5);
      const numY = visH * .17;
      const np = TP.pts.length / 2;
      for (let i = 0; i < N; i++) {
        const k = i * 3;
        if (i >= SHAPED || !np) {
          tA[k] = tB[k] = rand[k]; tA[k + 1] = tB[k + 1] = rand[k + 1]; tA[k + 2] = tB[k + 2] = rand[k + 2];
          continue;
        }
        const j = Math.floor(Math.random() * np) * 2;
        tA[k] = (TP.pts[j] - TP.cx) / TP.w * numW;
        tA[k + 1] = -(TP.pts[j + 1] - TP.cy) / TP.w * numW + numY;
        tA[k + 2] = (Math.random() - .5) * .25;

        const t = Math.random() * Math.PI * 2;
        const r = Math.random() < .82 ? 1 - Math.random() * .07 : Math.sqrt(Math.random());
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
        tB[k] = hx * r / 32;
        tB[k + 1] = (hy * r + 2.5) / 32;
        tB[k + 2] = (Math.random() - .5) * .3;
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, bA); gl.bufferData(gl.ARRAY_BUFFER, tA, gl.DYNAMIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, bB); gl.bufferData(gl.ARRAY_BUFFER, tB, gl.DYNAMIC_DRAW);
    };
    layout();
    addEventListener('resize', layout);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.clearColor(0, 0, 0, 0);

    let m = 0, s = 0, last = performance.now(), t = 0;
    const frame = (now) => {
      requestAnimationFrame(frame);
      if (document.hidden) { last = now; return; }
      const dt = Math.min(.05, (now - last) / 1000);
      last = now;
      t += dt;
      m += (api.morph - m) * Math.min(1, dt * 1.6);
      s += (api.shape - s) * Math.min(1, dt * 3);
      gl.uniform1f(U.uTime, t);
      gl.uniform1f(U.uMorph, m);
      gl.uniform1f(U.uShape, s);
      gl.uniform1f(U.uScroll, api.scroll);
      gl.uniform3f(U.uHeart, api.heart[0], api.heart[1], api.heart[2]);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.POINTS, 0, N);
    };
    requestAnimationFrame(frame);
    return api;
  })();

  /* ---------- Audio: a music-box Happy Birthday ---------- */
  const audio = (() => {
    let ac;
    const init = () => {
      try {
        ac = ac || new (window.AudioContext || window.webkitAudioContext)();
        if (ac.state !== 'running') ac.resume();
      } catch (e) { /* no audio */ }
      return ac;
    };
    const note = (f, at, len) => {
      [[f, 'sine', .22], [f * 2, 'triangle', .07], [f * 3, 'sine', .025]].forEach(([freq, type, vol]) => {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = type;
        o.frequency.value = freq;
        g.gain.setValueAtTime(0.0001, at);
        g.gain.exponentialRampToValueAtTime(vol, at + .012);
        g.gain.exponentialRampToValueAtTime(0.0001, at + Math.max(1.4, len * 1.6));
        o.connect(g).connect(ac.destination);
        o.start(at);
        o.stop(at + Math.max(1.5, len * 1.7));
      });
    };
    const play = () => {
      if (!init()) return;
      const C5 = 523.25, D5 = 587.33, E5 = 659.25, F5 = 698.46, G5 = 783.99, A5 = 880, Bb5 = 932.33, C6 = 1046.5;
      const tune = [
        [C5, .75], [C5, .25], [D5, 1], [C5, 1], [F5, 1], [E5, 2],
        [C5, .75], [C5, .25], [D5, 1], [C5, 1], [G5, 1], [F5, 2],
        [C5, .75], [C5, .25], [C6, 1], [A5, 1], [F5, 1], [E5, 1], [D5, 2],
        [Bb5, .75], [Bb5, .25], [A5, 1], [F5, 1], [G5, 1], [F5, 3],
      ];
      const beat = .52;
      let at = ac.currentTime + .15;
      tune.forEach(([f, b]) => { note(f, at, b * beat); at += b * beat; });
    };
    return { init, play, ctx: () => ac };
  })();

  /* ---------- Background song (optional) ---------- */
  const song = (() => {
    const btn = $('#song-btn');
    const el = new Audio();
    el.loop = true;
    el.preload = 'none';
    el.volume = .55;
    let ok = false, wanted = true, ducked = false;
    el.addEventListener('playing', () => { ok = true; btn.hidden = false; btn.classList.remove('off'); });
    el.addEventListener('pause', () => btn.classList.add('off'));
    el.addEventListener('error', () => { ok = false; btn.hidden = true; });
    const go = () => { const p = el.play(); if (p && p.catch) p.catch(() => btn.classList.add('off')); };
    btn.addEventListener('click', (e) => { e.stopPropagation(); wanted = el.paused; if (el.paused) go(); else el.pause(); });
    // If the browser blocks the first play, start on her next touch instead
    const retry = () => { if (wanted && !ducked && el.paused && el.getAttribute('src')) go(); };
    ['pointerdown', 'touchend', 'keydown'].forEach((ev) => addEventListener(ev, retry, { passive: true }));
    return {
      start() { if (!SONG) return; el.src = SONG; btn.hidden = false; go(); },
      duck(on) { if (on) { ducked = true; el.pause(); } else { ducked = false; if (wanted && el.getAttribute('src')) go(); } },
      get on() { return ok && !el.paused; },
    };
  })();

  /* ---------- Fireworks and confetti ---------- */
  const fx = (() => {
    const cv = $('#fx'), ctx = cv.getContext('2d');
    const COLORS = ['#4169e1', '#b6d0f2', '#40e0d0', '#d9b26a', '#ffffff', '#c2338a', '#7aa2ff'];
    let W = 0, H = 0, dpr = 1, parts = [], on = false, until = 0, nextBurst = 0;
    const pick = () => COLORS[Math.floor(Math.random() * COLORS.length)];
    const size = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = cv.width = Math.round(innerWidth * dpr);
      H = cv.height = Math.round(innerHeight * dpr);
    };
    const burst = (x, y) => {
      const c = pick(), n = 60 + Math.floor(Math.random() * 40);
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2, sp = (1.5 + Math.random() * 5.5) * dpr;
        parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, decay: .009 + Math.random() * .012, c: Math.random() < .75 ? c : pick(), r: (1 + Math.random() * 1.8) * dpr, spark: true });
      }
    };
    const drizzle = (n) => {
      for (let i = 0; i < n; i++) {
        parts.push({ x: Math.random() * W, y: -20 * dpr, vx: (Math.random() - .5) * 1.6 * dpr, vy: (1.2 + Math.random() * 2.6) * dpr, life: 1, decay: .0035, c: pick(), r: (3 + Math.random() * 4) * dpr, rot: Math.random() * 6, vr: (Math.random() - .5) * .25, spark: false });
      }
    };
    const frame = (now) => {
      ctx.clearRect(0, 0, W, H);
      if (now < until) {
        if (now > nextBurst) {
          burst(W * (.15 + Math.random() * .7), H * (.12 + Math.random() * .4));
          nextBurst = now + 350 + Math.random() * 500;
        }
        if (Math.random() < .5) drizzle(1);
      }
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.x += p.vx; p.y += p.vy; p.life -= p.decay;
        if (p.spark) { p.vx *= .985; p.vy = p.vy * .985 + .045 * dpr; } else { p.vx += Math.sin(now / 300 + p.rot) * .02 * dpr; p.rot += p.vr; }
        if (p.life <= 0 || p.y > H + 30) { parts.splice(i, 1); continue; }
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.4));
        ctx.fillStyle = p.c;
        if (p.spark) {
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
        } else {
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
          ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2 * (1 + Math.abs(Math.sin(p.rot * 2))));
          ctx.restore();
        }
      }
      ctx.globalAlpha = 1;
      if (now < until || parts.length) requestAnimationFrame(frame);
      else { on = false; ctx.clearRect(0, 0, W, H); }
    };
    const celebrate = (ms = 14000) => {
      size();
      until = performance.now() + ms;
      nextBurst = 0;
      drizzle(40);
      if (!on) { on = true; requestAnimationFrame(frame); }
    };
    addEventListener('resize', size);
    return { celebrate };
  })();

  /* ---------- Lightbox ---------- */
  const lb = $('#lb'), lbBody = $('#lb-body');
  const closeLb = () => { lb.hidden = true; lbBody.innerHTML = ''; song.duck(false); };
  const openLb = (html) => { lbBody.innerHTML = html; lb.hidden = false; };
  $('#lb-x').addEventListener('click', closeLb);
  lb.addEventListener('click', (e) => { if (e.target === lb || e.target === lbBody) closeLb(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLb(); });

  /* ---------- Build: reasons ---------- */
  const deck = $('#deck');
  deck.innerHTML = REASONS.map(([v, title, line], i) => `
    <article class="rcard">
      <video class="auto" muted loop playsinline webkit-playsinline preload="none" poster="assets/poster/${v}.jpg" data-src="assets/vid/${v}.mp4"></video>
      <div class="rshade"></div>
      <span class="rnum">${pad(i + 1)}</span>
      <div class="rtxt"><h3>${title}</h3><p>${line}</p></div>
    </article>`).join('');
  const cards = $$('.rcard', deck);
  const deckCount = $('#deck-count'), deckFill = $('#deck-fill');
  let deckTick = false;
  const deckFx = () => {
    deckTick = false;
    const mid = deck.scrollLeft + deck.clientWidth / 2;
    let best = 0, bestD = 1e9;
    cards.forEach((c, i) => {
      const d = (c.offsetLeft + c.offsetWidth / 2 - mid) / c.offsetWidth;
      const a = Math.abs(d);
      if (a < bestD) { bestD = a; best = i; }
      if (a > 2.5) return;
      c.style.setProperty('--ry', `${clamp(d, -1.5, 1.5) * -22}deg`);
      c.style.setProperty('--sc', 1 - Math.min(a, 1) * .1);
      c.style.opacity = 1 - Math.min(a, 1.5) * .3;
    });
    deckCount.textContent = `${pad(best + 1)} / ${REASONS.length}`;
    deckFill.style.transform = `scaleX(${(best + 1) / REASONS.length})`;
  };
  deck.addEventListener('scroll', () => { if (!deckTick) { deckTick = true; requestAnimationFrame(deckFx); } }, { passive: true });
  deckFx();

  /* ---------- Build: polaroids and clips ---------- */
  const pols = $('#tspace');
  pols.innerHTML = POLS.map(([img, cap], i) => `
    <figure class="pol fly" style="z-index:${POLS.length + 1 - i}">
      <img src="assets/img/${img}.jpg" alt="">
      <figcaption>${cap}</figcaption>
    </figure>`).join('') + '<p class="fly-end">I kept all of it.<small>every single one</small></p>';
  // Where each photo sits on screen when it reaches the camera (fractions of the viewport)
  const SPOTS = [[-.2, -.06], [.21, .07], [-.17, .12], [.19, -.1], [-.22, .02], [.2, -.03], [-.16, -.11], [.18, .11]];
  const flies = $$('.fly, .fly-end', pols).map((el, i) => ({ el, x: SPOTS[i % SPOTS.length][0], y: SPOTS[i % SPOTS.length][1], r: POLS[i] ? POLS[i][2] : 0, end: !POLS[i] }));
  flies[flies.length - 1].x = 0;
  flies[flies.length - 1].y = 0;

  const clips = $('#clips');
  clips.innerHTML = CLIPS.map((c) => `<button class="clip" type="button" data-v="${c}" style="background-image:url(assets/poster/${c}.jpg)" aria-label="Play video"></button>`).join('');
  clips.addEventListener('click', (e) => {
    const b = e.target.closest('.clip');
    if (!b) return;
    song.duck(true);
    openLb(`<video src="assets/vid/${b.dataset.v}.mp4" poster="assets/poster/${b.dataset.v}.jpg" controls autoplay playsinline webkit-playsinline></video>`);
  });

  document.addEventListener('click', (e) => {
    const pol = e.target.closest('.pol');
    const img = pol ? $('img', pol) : e.target.closest('img.zoom');
    if (img) openLb(`<img src="${img.getAttribute('src')}" alt="">`);
  });

  /* ---------- Chapter numerals ---------- */
  const chaps = [['#reasons', '01'], ['#story', '02'], ['#moments', '03'], ['#rise', '04'], ['#notes', '05'], ['#distance', '06'], ['#letter', '07']].map(([sel, n]) => {
    const eb = $(`${sel} .eyebrow`);
    const el = document.createElement('span');
    el.className = 'chap';
    el.textContent = n;
    el.setAttribute('aria-hidden', 'true');
    eb.parentNode.insertBefore(el, eb);
    return el;
  });

  /* ---------- Reveal + autoplay observers ---------- */
  const revealIO = new IntersectionObserver((es) => {
    es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); revealIO.unobserve(e.target); } });
  }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
  $$('.rv, .chap').forEach((el) => revealIO.observe(el));

  // iOS only decodes a handful of videos at once, so keep a small pool loaded
  const loaded = [];
  const startVideo = (v) => {
    if (!v.getAttribute('src')) {
      v.src = v.dataset.src;
      loaded.push(v);
      while (loaded.length > 5) {
        const old = loaded.shift();
        old.pause();
        old.removeAttribute('src');
        old.load();
      }
    }
    v.muted = true;
    const p = v.play();
    if (p && p.catch) p.catch(() => {});
  };
  const playIO = new IntersectionObserver((es) => {
    es.forEach((e) => {
      if (e.isIntersecting) startVideo(e.target);
      else if (!e.target.paused) e.target.pause();
    });
  }, { threshold: .6 });
  $$('video.auto').forEach((v) => {
    playIO.observe(v);
    v.addEventListener('click', () => { if (v.paused) startVideo(v); });
  });

  /* ---------- Letter: one reading line lights the words in order ---------- */
  const letterEl = $('#letter'), dimEl = $('#dim'), paper = $('.paper');
  const words = [];
  $$('p', paper).forEach((p) => {
    p.innerHTML = p.textContent.trim().split(/\s+/).map((w) => `<span class="w">${w}</span>`).join(' ');
    $$('.w', p).forEach((el) => words.push({ el, p, at: 0 }));
  });
  const glowLine = $('.ich', paper);
  const lastGlow = words.map((w) => w.p).lastIndexOf(glowLine);
  let litCount = 0;
  // Each word gets the scroll position at which it lights: row by row, left to right within a row
  const measureLetter = () => {
    const base = paper.getBoundingClientRect().top;
    let row = [], rowTop = null;
    const flush = () => {
      if (!row.length) return;
      const h = row[0].el.offsetHeight;
      row.forEach((w, i) => { w.at = rowTop + h * (i / row.length); });
      row = [];
    };
    words.forEach((w) => {
      const top = w.el.getBoundingClientRect().top - base;
      if (rowTop === null || Math.abs(top - rowTop) > 4) { flush(); rowTop = top; }
      row.push(w);
    });
    flush();
  };
  measureLetter();
  addEventListener('load', measureLetter);
  addEventListener('resize', measureLetter);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measureLetter);

  const letterFx = (vh) => {
    const r = letterEl.getBoundingClientRect();
    if (r.bottom < -80 || r.top > vh + 80) { dimEl.style.opacity = 0; return; }
    dimEl.style.opacity = (clamp(Math.min((vh - r.top) / vh, r.bottom / (vh * .7)), 0, 1) * .74).toFixed(3);
    const readY = vh * .62 - paper.getBoundingClientRect().top;
    let n = litCount;
    while (n < words.length && words[n].at <= readY) n++;
    while (n > 0 && words[n - 1].at > readY) n--;
    if (n === litCount) return;
    for (let i = Math.min(n, litCount); i < Math.max(n, litCount); i++) words[i].el.classList.toggle('on', i < n);
    litCount = n;
    glowLine.classList.toggle('lit', n > lastGlow);
  };

  /* ---------- Career path ---------- */
  const stepsEl = $('#steps'), lastStep = $('.step:last-of-type', stepsEl);
  let cheered = false;
  const stepsFx = (vh) => {
    const r = stepsEl.getBoundingClientRect();
    if (r.bottom < -80 || r.top > vh + 80) return;
    stepsEl.style.setProperty('--p', clamp((vh * .7 - r.top) / r.height, 0, 1).toFixed(3));
    if (!cheered && lastStep.getBoundingClientRect().top < vh * .55) { cheered = true; fx.celebrate(2600); }
  };

  /* ---------- Scroll choreography ---------- */
  const bar = $('.progress i');
  const cakeEl = $('#cake'), medal = $('#medal');
  const scenesEl = $('#scenes'), sceneEls = $$('.scene', scenesEl), dots = $$('.scene-dots i', scenesEl);
  const tunnel = $('#tunnel'), thint = $('#thint');
  const SPACING = 540, START = 460, TRAVEL = (flies.length - 1) * SPACING + START;
  let askO = 0;
  let opened = false, finale = false, ticking = false;
  const placeHeart = (el = cakeEl, wpx) => {
    const b = el.getBoundingClientRect();
    wpx = wpx || Math.min(innerWidth * .95, b.width * 1.8);
    sky.heart = [(b.left + b.width / 2 - innerWidth / 2) * sky.wpp, (innerHeight / 2 - (b.top + b.height * .5)) * sky.wpp, wpx * sky.wpp];
  };
  const onScroll = () => {
    ticking = false;
    if (finale) placeHeart();
    const y = window.scrollY, vh = innerHeight;
    const max = Math.max(1, document.documentElement.scrollHeight - vh);
    bar.style.transform = `scaleX(${clamp(y / max, 0, 1)})`;
    sky.scroll = y * .0026;

    scenesFx(vh);
    tunnelFx(vh);
    letterFx(vh);
    stepsFx(vh);
    chaps.forEach((c) => {
      const top = c.nextElementSibling.getBoundingClientRect().top;
      if (top < -300 || top > vh + 300) return;
      c.style.setProperty('--cy', `${((top - vh * .6) * .16).toFixed(1)}px`);
    });

    if (finale) {
      sky.morph = 1;
      sky.shape = 1;
    } else if (askO > .02) {
      placeHeart(medal, Math.min(innerWidth * .94, vh * .5, 520));
      sky.shape = 1;
      sky.morph = askO;
    } else {
      sky.shape = y < vh * 1.5 ? 0 : 1;
      sky.morph = opened ? 1 - clamp(y / (vh * .55), 0, 1) : 0;
    }
  };

  const scenesFx = (vh) => {
    const r = scenesEl.getBoundingClientRect();
    if (r.bottom < -80 || r.top > vh + 80) { askO = 0; return; }
    const n = sceneEls.length;
    const span = Math.max(1, r.height - scenesEl.firstElementChild.offsetHeight);
    const p = clamp(-r.top / span, 0, 1) * n;
    sceneEls.forEach((el, i) => {
      const d = p - i - .5;
      let o = clamp((.6 - Math.abs(d)) / .2, 0, 1);
      if ((i === 0 && d < 0) || (i === n - 1 && d > 0)) o = 1;
      el.style.opacity = o.toFixed(3);
      el.style.visibility = o > .01 ? 'visible' : 'hidden';
      el.style.setProperty('--x', clamp(d, -.7, .7).toFixed(3));
      el.style.setProperty('--to', o === 1 ? 1 : clamp((.47 - Math.abs(d)) / .12, 0, 1).toFixed(3));
      dots[i].classList.toggle('on', Math.abs(d) <= .5 || (i === 0 && d < 0) || (i === n - 1 && d > 0));
      if (i === n - 1) askO = r.top > vh * .5 || r.bottom < vh * .5 ? 0 : o;
    });
  };

  const tunnelFx = (vh) => {
    const r = tunnel.getBoundingClientRect();
    if (r.bottom < -80 || r.top > vh + 80) return;
    const span = Math.max(1, r.height - tunnel.firstElementChild.offsetHeight);
    const p = clamp(-r.top / span, 0, 1);
    const cam = Math.min(1, p / .93) * TRAVEL;
    const w = Math.min(innerWidth, 620);
    flies.forEach((f, i) => {
      let z = cam - i * SPACING - START;
      if (f.end) z = Math.min(z, 0);
      const st = f.el.style;
      if (z < -2700 || z > 440) { st.visibility = 'hidden'; return; }
      st.visibility = 'visible';
      st.opacity = (clamp((z + 2700) / 600, 0, 1) * clamp((440 - z) / 260, 0, 1)).toFixed(3);
      st.transform = `translate3d(calc(-50% + ${(f.x * w).toFixed(1)}px), calc(-50% + ${(f.y * vh).toFixed(1)}px), ${z.toFixed(1)}px) rotate(${f.r}deg)`;
      st.setProperty('--dim', clamp(-z / 2600, 0, .45).toFixed(3));
    });
    thint.style.opacity = (1 - clamp(p / .05, 0, 1)).toFixed(2);
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll);

  /* ---------- Counters ---------- */
  $('#days-us').textContent = Math.max(0, Math.floor((Date.now() - TOGETHER.getTime()) / 864e5));
  const cdTick = () => {
    let s = Math.floor((LANDING - Date.now()) / 1000);
    if (s <= 0) {
      $('#cd').style.display = 'none';
      $('#cd-cap').textContent = 'I am home.';
      return;
    }
    $('#cd-d').textContent = pad(Math.floor(s / 86400)); s %= 86400;
    $('#cd-h').textContent = pad(Math.floor(s / 3600)); s %= 3600;
    $('#cd-m').textContent = pad(Math.floor(s / 60));
    $('#cd-s').textContent = pad(s % 60);
    setTimeout(cdTick, 1000);
  };
  cdTick();

  /* ---------- Obim quiz ---------- */
  const quizOut = $('#quiz-out');
  $$('.quiz .btn').forEach((b) => b.addEventListener('click', () => {
    const love = b.dataset.a === 'love';
    $$('.quiz .btn').forEach((x) => { x.classList.toggle('right', x.dataset.a === 'love'); x.classList.toggle('wrong', x.dataset.a !== 'love'); });
    quizOut.textContent = love
      ? 'Correct. Obim: my love. That is you.'
      : '😂 That is what you thought. It means “my love”, which is exactly what you are.';
  }));

  /* ---------- Tulips ---------- */
  const tulips = $('#tulips');
  const TULIP_COLORS = ['#4169e1', '#b6d0f2', '#40e0d0', '#f4efe6', '#6f93f5', '#c2338a', '#b6d0f2', '#4169e1', '#40e0d0', '#f4efe6', '#6f93f5'];
  const count = innerWidth < 500 ? 9 : 11;
  let th = '';
  for (let i = 0; i < count; i++) {
    const c = TULIP_COLORS[i % TULIP_COLORS.length];
    const h = 80 + Math.round(Math.abs(Math.sin(i * 2.3)) * 60);
    const dl = (Math.abs(i - (count - 1) / 2) * .16).toFixed(2);
    th += `<svg class="tulip" viewBox="0 0 60 160" style="--h:${h}px;--dl:${dl}s" preserveAspectRatio="xMidYMax meet">
      <path class="stem" d="M30 160 C27 122 34 92 30 52" fill="none" stroke="#2f8f72" stroke-width="3" stroke-linecap="round"/>
      <path class="leaf" d="M30 136 C10 124 6 98 12 80 C24 96 30 114 30 136Z" fill="#2f8f72"/>
      <g class="bloom">
        <path d="M30 56 C12 52 10 28 17 12 C24 22 28 30 30 38Z" fill="${c}" opacity=".85"/>
        <path d="M30 56 C48 52 50 28 43 12 C36 22 32 30 30 38Z" fill="${c}" opacity=".85"/>
        <path d="M30 58 C19 46 21 22 30 6 C39 22 41 46 30 58Z" fill="${c}"/>
      </g>
    </svg>`;
  }
  tulips.innerHTML = th;

  /* ---------- Candles ---------- */
  const wish = $('#wish'), cake = $('#cake'), micBtn = $('#mic-btn'), wishStatus = $('#wish-status');
  const flames = $$('[data-f]', cake);
  let wished = false;
  const celebrate = () => {
    if (wished) return;
    wished = true;
    flames.forEach((f) => f.classList.add('out'));
    cake.style.setProperty('--blow', 0);
    setTimeout(() => {
      finale = true;
      sky.shape = 1;
      sky.morph = 1;
      wish.classList.add('done');
      tulips.classList.add('grow');
      fx.celebrate();
      song.duck(false);
      if (!song.on) audio.play();
      setTimeout(() => wish.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120);
      [0, 300, 700, 1200, 2000].forEach((ms) => setTimeout(placeHeart, ms));
    }, 650);
  };
  flames.forEach((f) => f.addEventListener('click', () => {
    audio.init();
    f.classList.add('out');
    if (flames.every((x) => x.classList.contains('out'))) celebrate();
  }));

  micBtn.addEventListener('click', async () => {
    audio.init();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      wishStatus.textContent = 'No microphone here. Just tap the flames.';
      return;
    }
    micBtn.disabled = true;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      const ac = audio.init();
      const src = ac.createMediaStreamSource(stream);
      const an = ac.createAnalyser();
      an.fftSize = 1024;
      src.connect(an);
      const data = new Uint8Array(an.fftSize);
      let hot = 0;
      const stop = () => { stream.getTracks().forEach((t) => t.stop()); try { src.disconnect(); } catch (e) { /* already gone */ } };
      song.duck(true);
      micBtn.textContent = '🌬️ Now blow!';
      wishStatus.textContent = 'I am listening… (or tap the flames)';
      const listen = () => {
        if (wished) { stop(); return; }
        an.getByteTimeDomainData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) { const v = (data[i] - 128) / 128; sum += v * v; }
        const rms = Math.sqrt(sum / data.length);
        cake.style.setProperty('--blow', Math.min(1, rms * 4).toFixed(2));
        hot = rms > .15 ? hot + 1 : Math.max(0, hot - 1);
        if (hot > 9) { stop(); celebrate(); return; }
        requestAnimationFrame(listen);
      };
      listen();
    } catch (e) {
      micBtn.disabled = false;
      wishStatus.textContent = 'No microphone? Just tap the flames.';
    }
  });

  $('#again').addEventListener('click', () => {
    finale = false;
    sky.shape = 0;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ---------- Gate ---------- */
  const gate = $('#gate'), form = $('#gate-form'), input = $('#gate-input'), hint = $('#gate-hint'), again = $('#gate-again');
  const KEY = 'noir-bubba-25';
  let tries = 0;
  const open = () => {
    audio.init();
    song.start();
    try { localStorage.setItem(KEY, '1'); } catch (e) { /* private mode */ }
    input.blur();
    window.scrollTo(0, 0);
    gate.classList.add('gone');
    root.classList.remove('locked');
    root.classList.add('opened');
    opened = true;
    setTimeout(onScroll, 500);
  };
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = input.value.toLowerCase().replace(/[^a-z]/g, '');
    if (v.includes('noir') || v.includes('bubba')) { open(); return; }
    tries++;
    form.classList.remove('shake');
    void form.offsetWidth;
    form.classList.add('shake');
    hint.textContent = tries > 1 ? 'Hint: My N… B…' : 'Not quite. Think about what only I call you.';
  });
  again.addEventListener('click', open);
  try {
    if (localStorage.getItem(KEY)) { form.hidden = true; again.hidden = false; }
  } catch (e) { /* private mode */ }

  onScroll();
})();
