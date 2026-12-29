/* The strand field: one set of light strands behind the page. They form a muscle, a barbell, a corridor,
   the week's opening hours or the logo, and morph from one to the next as the page scrolls.
   Plain WebGL, no library. Without WebGL the page simply has a plain background. */
(() => {
  const canvas = document.querySelector('.strands');
  const gl = canvas.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'low-power' });
  const root = document.documentElement;
  if (!gl) { root.classList.add('no-strands'); return; }

  const $ = (s) => document.querySelector(s);
  const cfg = JSON.parse($('#cfg').textContent);
  const flip = document.dir === 'rtl' ? -1 : 1;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const phone = matchMedia('(max-width: 900px)').matches;
  const N = phone ? 154 : 266; // strands, divisible by the 7 days
  const M = phone ? 72 : 96; // points on each strand
  const TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  // The same "random" numbers on every visit, so the shapes always look the same.
  const rnd = (i) => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

  /* ---------- Shapes. One unit is half the height of the screen. ---------- */
  const build = (fn) => {
    const out = new Float32Array(N * M * 3);
    for (let i = 0, o = 0; i < N; i++) for (let j = 0; j < M; j++, o += 3) out.set(fn(i, j / (M - 1)), o);
    return out;
  };
  // Circles around the x axis: [position, radius] for each strand.
  const lathe = (rings) => build((i, u) => {
    const [x, r] = rings[i];
    return [x, Math.cos(u * TAU) * r, Math.sin(u * TAU) * r];
  });
  const plates = (count) => {
    const rings = [];
    const bar = Math.round(N * 0.2);
    for (let i = 0; i < bar; i++) rings.push([-1.75 + 3.5 * i / (bar - 1), 0.03]);
    const big = [0, 0.42, 0.5, 0.6, 0.7][count];
    const each = (N - bar) / (count * 2);
    for (let i = 0; i < N - bar; i++) {
      const p = Math.min(count * 2 - 1, Math.floor(i / each));
      const f = (i - p * each) / each;
      const side = p % 2 ? 1 : -1;
      const n = Math.floor(p / 2);
      const r = big * (1 - Math.max(0, n - 1) * 0.1);
      const x = 0.62 + n * 0.17;
      // A third of the strands form the rim, the rest the two faces.
      rings.push(f < 0.34 ? [side * (x + f / 0.34 * 0.12), r] : [side * (x + (f < 0.67 ? 0 : 0.12)), r * (0.12 + 0.88 * ((f - 0.34) % 0.33) / 0.33)]);
    }
    return lathe(rings);
  };
  const make = {
    muscle: () => build((i, u) => {
      const f = i % 14; // bundles of fibres
      const at = f * 2.4;
      const off = Math.sqrt((f + 0.4) / 14) * 0.78;
      const a = rnd(i) * TAU;
      const b = Math.sqrt(rnd(i + 900)) * 0.2;
      const v = u * 2 - 1;
      const belly = 0.05 + 0.5 * Math.exp(-((v + 0.06) ** 2) * 9) + 0.1 * Math.exp(-((v - 0.34) ** 2) * 26);
      const turn = v * 1.5;
      return [v * 2.9, (Math.sin(at + turn) * off + Math.sin(a + turn * 2) * b) * belly * 1.15, (Math.cos(at + turn) * off + Math.cos(a + turn * 2) * b) * belly * 1.15];
    }),
    wave: () => build((i, u) => { const z = i / N; return [(u * 2 - 1) * (2.2 + z * 2), -0.25 + z * 0.1, z * 3.2 - 0.6]; }),
    corridor: () => build((i, u) => {
      // A rounded rectangle the shape of the screen, repeated into the distance.
      const c = Math.cos(u * TAU); const s = Math.sin(u * TAU); const e = 0.24;
      const w = Math.max(aspect, 0.62);
      return [Math.sign(c) * Math.abs(c) ** e * w * 1.02, Math.sign(s) * Math.abs(s) ** e * 1.02, Math.floor(i / 7) * (16 / Math.floor(N / 7)) + (i % 7) * 0.012];
    }),
    // Seven rings, Saturday outside. Each runs from opening to closing time around a 24-hour dial.
    hours: () => build((i, u) => {
      const per = N / 7;
      const d = Math.floor(i / per);
      const [o, c] = cfg.hours[[6, 0, 1, 2, 3, 4, 5][d]];
      const r = 0.96 - d * 0.115 - (i % per) / per * 0.075;
      const a = (o + (c - o) * u) / 24 * TAU;
      return [Math.sin(a) * r, Math.cos(a) * r, 0];
    }),
    kettlebell: () => build((i, u) => {
      const ball = Math.round(N * 0.7);
      if (i < ball) {
        const v = 0.03 + 0.94 * i / (ball - 1);
        const y = Math.cos(v * Math.PI);
        const r = Math.sin(v * Math.PI) * 0.62;
        return [Math.cos(u * TAU) * r, Math.max(-0.5, y * 0.62) - 0.26, Math.sin(u * TAU) * r];
      }
      const a = (i - ball) / (N - ball) * TAU;
      const t = Math.PI * (1.12 - u * 1.24);
      const R = 0.36 + Math.cos(a) * 0.065;
      return [Math.cos(t) * R * 1.02, Math.sin(t) * R * 1.05 + 0.36, Math.sin(a) * 0.065];
    }),
    logo: () => {
      const paths = ['#mv', '#mg'].map((s) => $(s)).map((el) => ({ el, len: el.getTotalLength() }));
      const pts = paths.map(({ el, len }) => Array.from({ length: M }, (_, j) => { const p = el.getPointAtLength(len * j / (M - 1)); return [(p.x - 565) / 150, -(p.y - 516) / 150]; }));
      return build((i, u) => { const [x, y] = pts[i % 2][Math.round(u * (M - 1))]; return [x, y, (Math.floor(i / 2) / (N / 2) - 0.5) * 0.7]; });
    },
  };
  [1, 2, 3, 4].forEach((n) => { make[`plates${n}`] = () => plates(n); });
  const kind = (s) => [+(s === 'muscle'), +(s === 'wave'), +(s === 'corridor')];

  /* ---------- Program ---------- */
  const VS = `
attribute vec3 a,b,k;
uniform vec3 ka,kb;uniform vec2 rot,at,ptr;uniform vec4 tap;uniform vec2 hi;
uniform float m,t,level,zoom,aspect,run,hover,veil;
varying float glow,shade,mark;
vec3 live(vec3 p,vec3 w){
  float bell=exp(-p.x*p.x*1.5);
  float c=w.x*level;
  p.yz*=1.+c*.95*bell;p.x*=1.-c*.2;
  float burst=exp(-pow(p.x-.9*sin(t*.5+p.z*.5),2.)*3.);
  p.y+=w.y*burst*(.1+.5*level)*sin(p.x*26.+t*5.)*(.4+.6*k.z);
  p.z=mix(p.z,mod(p.z-run,16.)-1.3,w.z);
  return p;
}
void main(){
  float s=smoothstep(k.z*.45,.55+k.z*.45,m);
  float d=k.x*1.5-fract(t*.13+k.z*.07)*2.6+.4;
  glow=exp(-d*d*90.);
  vec3 p=mix(live(a,ka),live(b,kb),s);
  p.yz*=1.+glow*.1*mix(ka.x,kb.x,s);
  float keep=1.-mix(ka.z,kb.z,s);
  vec2 r=rot*keep;
  p.yz=mat2(cos(r.x),sin(r.x),-sin(r.x),cos(r.x))*p.yz;
  p.xz=mat2(cos(r.y),sin(r.y),-sin(r.y),cos(r.y))*p.xz;
  p*=mix(1.,zoom,keep);
  float w=1./(1.+p.z*mix(.22,.62,1.-keep));
  vec2 q=p.xy*w+at*keep;
  vec2 away=q-ptr;
  float near=exp(-dot(away,away)*16.)*hover;
  q+=normalize(away+.0001)*near*.09;
  float ring=length(q-tap.xy)-tap.z*1.7;
  glow=clamp(glow*.8+near*.35+exp(-ring*ring*120.)*tap.w,0.,1.);
  shade=mix(clamp(.62-p.z*.55,.16,1.),smoothstep(14.,2.,p.z)*smoothstep(-1.3,-.6,p.z),1.-keep);
  // Dimmer on the side where the text is.
  shade*=mix(1.,smoothstep(-.75,.35,q.x/aspect*sign(veil)),abs(veil));
  glow*=mix(1.,smoothstep(-.6,.4,q.x/aspect*sign(veil)),abs(veil)*.85);
  mark=step(hi.x,k.y)*step(k.y,hi.y);
  gl_Position=vec4(q.x/aspect,q.y,0.,1.);
}`;
  const FS = `
precision mediump float;
varying float glow,shade,mark;
uniform float alpha,thin;uniform vec4 band;
void main(){
  // Inside a light section the strands turn to ink.
  float on=step(band.x,gl_FragCoord.y)*step(gl_FragCoord.y,band.y);
  vec3 dark=mix(vec3(.74,.84,.89),vec3(.3,.82,1.),glow);
  vec3 c=mix(dark,mix(vec3(.12,.15,.17),vec3(0.,.42,.55),max(mark,glow)),on);
  float a=alpha*mix(shade*thin+glow*.8*(.35+shade),max(shade*thin*1.5+glow*.25,mark*.8),on);
  a=min(a,1.);
  gl_FragColor=vec4(c*a,a*mix(.45,1.,on));
}`;
  const prog = gl.createProgram();
  [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(([type, src]) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s); });
  ['a', 'b', 'k'].forEach((n, i) => gl.bindAttribLocation(prog, i, n));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { root.classList.add('no-strands'); return; }
  gl.useProgram(prog);
  const U = new Proxy({}, { get: (o, n) => (n in o ? o[n] : (o[n] = gl.getUniformLocation(prog, n))) });
  const buffer = (data, type = gl.ARRAY_BUFFER) => { const b = gl.createBuffer(); gl.bindBuffer(type, b); gl.bufferData(type, data, gl.STATIC_DRAW); return b; };
  buffer(build((i, u) => [u, i / N, rnd(i + 300)]));
  gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 3, gl.FLOAT, false, 0, 0);
  const index = new Uint16Array(N * (M - 1) * 2);
  for (let i = 0, o = 0; i < N; i++) for (let j = 0; j < M - 1; j++) { index[o++] = i * M + j; index[o++] = i * M + j + 1; }
  buffer(index, gl.ELEMENT_ARRAY_BUFFER);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1);

  let aspect = 1.6;
  const cache = {};
  const bind = (slot, name) => {
    if (!cache[name]) cache[name] = buffer(make[name]());
    gl.bindBuffer(gl.ARRAY_BUFFER, cache[name]);
    gl.vertexAttribPointer(slot, 3, gl.FLOAT, false, 0, 0);
  };

  /* ---------- Where each shape appears ---------- */
  const base = { s: 'muscle', x: 0, y: 0, z: 1, rx: 0, ry: 0, a: 1, l: 0.15, v: 0 };
  const hero = $('[data-hero]');
  const walk = $('[data-walk]');
  const demo = $('[data-demo]');
  const steps = $('[data-steps]');
  const dial = $('.dial');
  const closing = $('.closing');
  const opening = $('[data-shape]');
  const slider = $('[data-level]');
  const activity = $('#activity');
  const term = $('[name=term]:checked');
  const state = { level: slider ? slider.value / 10 : activity ? (activity.value - 1.2) / 0.7 : 0.3, term: term ? +term.dataset.months : 6 };
  const topOf = (el) => { let y = 0; for (let n = el; n; n = n.offsetParent) y += n.offsetTop; return y; };
  // Each track is a series of keys along the page. The dial and the logo have their own, cut to their own
  // section, so both can be on screen at once and neither turns into the other.
  let tracks = [];
  let bands = [];
  let W = 0; let H = 0; let end = 0;

  const measure = () => {
    W = root.clientWidth; H = innerHeight; end = root.scrollHeight - H;
    const was = aspect;
    aspect = W / H;
    if (was !== aspect && cache.corridor) { gl.deleteBuffer(cache.corridor); delete cache.corridor; }
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = W * dpr; canvas.height = H * dpr;
    gl.viewport(0, 0, canvas.width, canvas.height);
    bands = [...document.querySelectorAll('.light')].map((el) => ({ top: topOf(el), h: el.offsetHeight }));
    // Keeps a shape fixed to an element: its centre and its size on screen.
    const pin = (el, fit) => { const t = topOf(el); const r = el.getBoundingClientRect(); return { on: t + el.offsetHeight / 2, x: ((r.left + r.width / 2) / W * 2 - 1) * aspect, z: Math.min(el.offsetHeight, r.width) / H * fit }; };
    let keys = [];
    tracks = [{ keys, main: true }];
    const key = (y, o) => keys.push({ ...base, ...o, at: y });
    const track = (el) => { keys = []; tracks.push({ keys, top: topOf(el), h: el.offsetHeight }); };
    if (hero) {
      const t = topOf(hero); const run = hero.offsetHeight - H;
      const small = phone ? { z: 0.72, y: -0.3 } : { z: 1.02, y: -0.06, x: 0.35 * flip, v: 0.85 };
      key(t, { ry: 0.18 * flip, rx: 0.2, ...small, a: phone ? 0.75 : 0.9 });
      key(t + run * 0.42, { ry: -0.35 * flip, rx: 1.5, z: phone ? 0.9 : 1.35, a: 0.8, l: 0.45 });
      key(t + run * 0.8, { ry: -0.1 * flip, rx: 2.8, z: phone ? 1 : 1.6, a: 0.7, l: 0.9 });
      key(t + run, { rx: 3.2, z: phone ? 1 : 1.6, a: 0.5, l: 0.9 });
    }
    if (walk) {
      const t = topOf(walk);
      key(t - H * 0.25, { s: 'corridor', a: 0.8 });
      key(t + walk.offsetHeight - H, { s: 'corridor', a: 0.8 });
      key(t + walk.offsetHeight - H * 0.2, { s: 'wave', y: -0.75, rx: -0.1, a: 0.3 });
    }
    if (demo) {
      const t = topOf(demo);
      const o = { rx: 0.4, ry: 0.12 * flip, z: phone ? 0.85 : 1.15, y: phone ? 0.05 : 0, live: 1 };
      key(t - H * 0.75, { s: 'wave', y: -0.75, rx: -0.1, a: 0.3 });
      key(t - H * 0.05, o);
      key(t + demo.offsetHeight - H, { ...o, rx: 1.4 });
    }
    if (steps) {
      const t = topOf(steps);
      key(t, { s: 'wave', y: phone ? -0.72 : -0.55, a: 0.45, l: 0.15 });
      key(t + steps.offsetHeight - H, { s: 'wave', y: phone ? -0.72 : -0.55, a: 0.45, l: 0.45 });
      key(t + steps.offsetHeight - H * 0.1, { s: 'wave', y: -0.6, a: 0 });
    }
    if (opening) {
      const s = opening.dataset.shape;
      const sizes = { muscle: phone ? 0.6 : 0.8, logo: phone ? 0.34 : 0.36, hours: phone ? 0.36 : 0.42, kettlebell: phone ? 0.4 : 0.5, plates: phone ? 0.46 : 0.54, wave: 1, corridor: 1 };
      const tilt = { plates: { rx: 0.25, ry: 0.75 }, kettlebell: { rx: 0.35, ry: 0.4 }, logo: { rx: 0.12, ry: -0.42 }, hours: { rx: -0.5, ry: 0.35 }, wave: { rx: -0.12 }, muscle: { rx: 0.4, ry: 0.35 } }[s] || {};
      const o = { s: s === 'plates' ? 'plates*' : s, z: sizes[s], x: (phone ? 0 : aspect * 0.58) * flip, y: 0, ...tilt, ry: (tilt.ry || 0) * flip, a: phone ? 0.8 : 0.95, v: phone ? 0 : 0.8, live: activity ? 1 : 0 };
      if (s === 'wave') Object.assign(o, { x: 0, y: phone ? 0.1 : -0.1, l: 0.5, a: 0.5 });
      if (s === 'muscle') o.x *= 0.6;
      if (s === 'plates') o.x *= 0.85;
      if (s === 'corridor') o.a = 0.6;
      const c = phone ? H * 0.2 : opening.offsetHeight * 0.55;
      key(0, { ...o, on: c });
      key(H * 0.95, { ...o, on: c, a: 0, turn: 1 });
    }
    if (dial && dial.offsetHeight) {
      track(dial.closest('section'));
      const o = { s: 'hours', ...pin(dial, 1) };
      key(o.on - H * 1.15, { ...o, a: 0, ry: 1.2 * flip });
      key(o.on - H * 0.7, o);
    }
    if (closing) {
      track(closing);
      const o = { s: 'logo', ...pin($('.closing .spot'), 0.92), rx: 0.1 };
      key(o.on - H * 1.05, { ...o, a: 0, z: o.z * 0.8, ry: -1.2 * flip });
      key(o.on - H * 0.6, { ...o, ry: -0.3 * flip });
      key(o.on + H * 0.5, { ...o, ry: 0.35 * flip });
    }
    tracks = tracks.filter((n) => n.keys.length);
    tracks.forEach((n) => n.keys.sort((p, q) => p.at - q.at));
  };

  /* ---------- Drawing ---------- */
  let y = scrollY; let level = 0; let clock = calm ? 3.1 : 0; let clean = false; let shown = '';
  let swap = 1; let old = 'wave';
  const ptr = { x: 9, y: 9, tx: 9, ty: 9, h: 0, th: 0 };
  const tap = { x: 0, y: 0, at: -9 };
  const born = performance.now();
  const mix = (a, b, t) => a + (b - a) * t;

  const draw = (dt) => {
    const todo = tracks.filter((n) => n.main || (n.top < y + H && n.top + n.h > y));
    if (!clean) { gl.clear(gl.COLOR_BUFFER_BIT); clean = true; }
    return todo.map((n) => {
      if (n.main) return shape(n, dt);
      const px = canvas.height / H;
      const low = Math.max(0, Math.round((H - (n.top + n.h - y)) * px));
      const high = Math.min(canvas.height, Math.round((H - (n.top - y)) * px));
      if (high <= low) return false;
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(0, low, canvas.width, high - low);
      const on = shape(n, dt);
      gl.disable(gl.SCISSOR_TEST);
      return on;
    }).some(Boolean);
  };

  const shape = ({ keys, main }, dt) => {
    let i = 0;
    while (i < keys.length - 1 && keys[i + 1].at <= y) i++;
    const p = keys[i];
    const q = keys[Math.min(i + 1, keys.length - 1)];
    const f = q === p ? 0 : clamp((y - p.at) / (q.at - p.at));
    const e = f * f * (3 - 2 * f);
    const alpha = mix(p.a, q.a, e);
    if (alpha < 0.01) return false;
    clean = false;
    let [A, B, m] = [p.s, q.s, p.s === q.s ? 0 : f];
    // On arrival, the strands start as a flat wave and take their shape.
    const intro = calm ? 1 : clamp((performance.now() - born) / 1500);
    if (A === 'plates*' || B === 'plates*') {
      const want = `plates${[1, 3, 6, 12].findIndex((n) => n >= state.term) + 1}`;
      if (want !== shown) { old = shown || 'wave'; shown = want; swap = calm ? 1 : 0; }
      swap = Math.min(1, swap + dt / 700);
      [A, B, m] = [old, shown, swap];
    } else if (main && intro < 1 && A === B) [A, m] = ['wave', 1 - (1 - intro) ** 3];
    const spot = (k) => (k.on === undefined ? k.y : (1 - (k.on - y) / H * 2) + k.y);
    const target = !main ? level : mix(p.live ? state.level : p.l, q.live ? state.level : q.l, e);
    level = calm ? target : level + (target - level) * (1 - Math.exp(-dt / 140));

    bind(0, A); bind(1, B);
    gl.uniform3fv(U.ka, kind(A)); gl.uniform3fv(U.kb, kind(B));
    gl.uniform1f(U.m, m); gl.uniform1f(U.t, clock); gl.uniform1f(U.level, level);
    gl.uniform1f(U.zoom, mix(p.z, q.z, e)); gl.uniform1f(U.aspect, aspect);
    const sway = calm ? 0 : Math.sin(clock * 0.35) * 0.1;
    const flat = A === 'hours' || B === 'hours';
    gl.uniform2f(U.rot, mix(p.rx, q.rx, e) + (flat ? 0 : (ptr.y > 5 ? 0 : -ptr.y * 0.12)), mix(p.ry, q.ry, e) + (flat ? 0 : sway + (ptr.x > 5 ? 0 : ptr.x * 0.08)));
    gl.uniform2f(U.at, mix(p.x, q.x, e), mix(spot(p), spot(q), e));
    gl.uniform1f(U.run, walk ? (y - topOf(walk)) / H * 2.6 : y / H * 2.4 + clock * 0.12);
    gl.uniform2f(U.ptr, ptr.x, ptr.y); gl.uniform1f(U.hover, ptr.h);
    gl.uniform1f(U.veil, mix(p.v, q.v, e) * flip);
    const age = clock - tap.at;
    gl.uniform4f(U.tap, tap.x, tap.y, age, age < 1.8 ? 1 - age / 1.8 : 0);
    const day = [6, 0, 1, 2, 3, 4, 5].indexOf(+root.dataset.today);
    gl.uniform2f(U.hi, ...(flat && B === 'hours' && A === 'hours' && day >= 0 ? [(day - 0.01) / 7, (day + 0.99) / 7] : [2, 2]));
    const band = bands.find((b) => b.top < y + H && b.top + b.h > y);
    const px = canvas.height / H;
    gl.uniform4f(U.band, ...(band ? [(H - (band.top + band.h - y)) * px, (H - (band.top - y)) * px] : [-2, -1]), 0, 0);
    // Between two shapes the strands cross each other, so they dim until the next one forms.
    gl.uniform1f(U.alpha, alpha * (0.2 + 0.8 * intro) * (A === B || intro < 1 ? 1 : 1 - 0.6 * Math.sin(m * Math.PI))); gl.uniform1f(U.thin, devicePixelRatio > 1 ? 0.5 : 0.4);
    gl.drawElements(gl.LINES, index.length, gl.UNSIGNED_SHORT, 0);
    return true;
  };

  let raf = 0; let last = 0; let odd = false;
  const frame = (now) => {
    raf = 0;
    const dt = Math.min(60, now - last || 16);
    const moving = Math.abs(scrollY - y) > 0.4;
    // Phones save battery: half the frames while nothing moves.
    odd = !odd;
    if (phone && !moving && !odd && !calm) { raf = requestAnimationFrame(frame); return; }
    last = now;
    y = calm || !moving ? scrollY : y + (scrollY - y) * (1 - Math.exp(-dt / 85));
    if (!calm) clock += dt / 1000;
    ptr.x += (ptr.tx - ptr.x) * 0.14; ptr.y += (ptr.ty - ptr.y) * 0.14; ptr.h += (ptr.th - ptr.h) * 0.08;
    const visible = draw(dt);
    if (moving || (visible && !calm)) raf = requestAnimationFrame(frame);
  };
  const wake = () => { if (!raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } };

  measure();
  wake();
  addEventListener('scroll', wake, { passive: true });
  document.addEventListener('visibilitychange', wake);
  let size = '';
  const check = () => {
    const now = `${root.clientWidth}|${innerHeight}|${document.body.offsetHeight}`;
    // A phone's address bar changes the height while scrolling; small changes are ignored.
    if (now === size || (phone && W === root.clientWidth && Math.abs(innerHeight - H) < 130 && document.body.offsetHeight === +size.split('|')[2])) return;
    size = now; measure(); wake();
  };
  new ResizeObserver(check).observe(document.body);
  addEventListener('resize', check);

  const spotOf = (e) => [(e.clientX / W * 2 - 1) * aspect, 1 - e.clientY / H * 2];
  if (!calm) {
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
      addEventListener('pointermove', (e) => { [ptr.tx, ptr.ty] = spotOf(e); if (ptr.x > 5) { ptr.x = ptr.tx; ptr.y = ptr.ty; } ptr.th = 1; }, { passive: true });
      root.addEventListener('pointerleave', () => { ptr.th = 0; });
    }
    // Every press sends a pulse through the strands.
    addEventListener('pointerdown', (e) => { [tap.x, tap.y] = spotOf(e); tap.at = clock; }, { passive: true });
  }
  if (slider) slider.addEventListener('input', () => { state.level = slider.value / 10; wake(); });
  document.addEventListener('field', (e) => { Object.assign(state, e.detail); wake(); });
  canvas.addEventListener('webglcontextlost', () => { cancelAnimationFrame(raf); raf = -1; root.classList.add('no-strands'); });
})();
