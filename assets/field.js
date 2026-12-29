/* The strand field: one set of light strands behind the page. They form a muscle, a barbell, a corridor,
   the week's opening hours or the logo, and morph from one to the next as the page scrolls.
   Plain WebGL, no library. Without WebGL the page simply has a plain background. */
(() => {
  const canvas = document.querySelector('.strands');
  const root = document.documentElement;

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
uniform float m,t,level,zoom,aspect,tall,run,hover,veil;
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
  gl_Position=vec4(q.x/aspect,q.y/tall,0.,1.);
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
  const index = new Uint16Array(N * (M - 1) * 2);
  for (let i = 0, o = 0; i < N; i++) for (let j = 0; j < M - 1; j++) { index[o++] = i * M + j; index[o++] = i * M + j + 1; }
  let aspect = 1.6;
  const points = {};
  // One canvas with its own WebGL program. Returns nothing when the browser can't give one.
  const surface = (el) => {
    const gl = el.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'low-power' });
    if (!gl) return null;
    const prog = gl.createProgram();
    [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(([type, src]) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s); });
    ['a', 'b', 'k'].forEach((n, i) => gl.bindAttribLocation(prog, i, n));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    gl.useProgram(prog);
    const U = new Proxy({}, { get: (o, n) => (n in o ? o[n] : (o[n] = gl.getUniformLocation(prog, n))) });
    const buffer = (data, type = gl.ARRAY_BUFFER) => { const b = gl.createBuffer(); gl.bindBuffer(type, b); gl.bufferData(type, data, gl.STATIC_DRAW); return b; };
    buffer(build((i, u) => [u, i / N, rnd(i + 300)]));
    gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 3, gl.FLOAT, false, 0, 0);
    buffer(index, gl.ELEMENT_ARRAY_BUFFER);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1);
    const cache = {};
    const bind = (slot, name) => {
      if (!cache[name]) cache[name] = buffer(points[name] || (points[name] = make[name]()));
      gl.bindBuffer(gl.ARRAY_BUFFER, cache[name]);
      gl.vertexAttribPointer(slot, 3, gl.FLOAT, false, 0, 0);
    };
    const drop = (name) => { if (cache[name]) { gl.deleteBuffer(cache[name]); delete cache[name]; } };
    el.addEventListener('webglcontextlost', () => { el.style.display = 'none'; });
    return { gl, U, bind, drop };
  };
  const first = surface(canvas);
  if (!first) { root.classList.add('no-strands'); return; }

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
  // Each track is a series of keys along the page, drawn on its own canvas. The home page's scenes use one canvas
  // fixed behind the page. A shape that belongs to a place (the dial, the logo, the shape next to a page's title) has
  // a canvas laid out in the page, so the browser scrolls it with the text around it and it can never lag or drift.
  const main = { el: canvas, ...first };
  const placed = {};
  let tracks = [];
  let bands = [];
  let W = 0; let H = 0;

  const measure = () => {
    W = root.clientWidth; H = innerHeight;
    const was = aspect;
    aspect = W / H;
    if (was !== aspect) { delete points.corridor; main.drop('corridor'); }
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const fit = (n, w, h) => { n.w = w; n.h = h; n.el.width = Math.round(w * dpr); n.el.height = Math.round(h * dpr); n.gl.viewport(0, 0, n.el.width, n.el.height); n.clean = true; };
    // Lays a canvas over a box of the page. `inside` is the positioned element that holds it.
    const lay = (n, inside, left, top, w, h) => {
      const at = inside ? topOf(inside) : 0;
      Object.assign(n.el.style, { position: 'absolute', inset: 'auto', left: `${left}px`, top: `${top - at}px`, width: `${w}px`, height: `${h}px` });
      Object.assign(n, { left, top }); fit(n, w, h);
    };
    bands = [...document.querySelectorAll('.light')].map((el) => ({ top: topOf(el), h: el.offsetHeight }));
    let keys = [];
    main.keys = keys; tracks = [main];
    const key = (y, o) => keys.push({ ...base, ...o, at: y });
    // A shape in the middle of `el`, on a canvas big enough for it to turn in but never outside its section.
    const place = (name, el, section, size) => {
      if (!placed[name]) {
        const c = document.createElement('canvas');
        c.className = 'strands'; c.setAttribute('aria-hidden', 'true');
        const s = surface(c);
        if (!s) return null;
        section.append(c);
        placed[name] = { el: c, ...s };
      }
      const n = placed[name];
      const r = el.getBoundingClientRect(); const sr = section.getBoundingClientRect(); const t = topOf(section);
      const cx = r.left + r.width / 2; const cy = topOf(el) + el.offsetHeight / 2;
      const z = Math.min(r.height, r.width) / H * size;
      const reach = z * H * 0.75 + 60;
      const left = Math.max(0, cx - reach); const right = Math.min(W, cx + reach);
      const top = Math.max(t, cy - reach); const bottom = Math.min(t + sr.height, cy + reach);
      lay(n, section, left, top, right - left, bottom - top);
      keys = n.keys = []; tracks.push(n);
      return { on: cy, x: (cx - (left + right) / 2) / H * 2, y: ((top + bottom) / 2 - cy) / H * 2, z };
    };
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
      const h = clamp(topOf(opening) + opening.offsetHeight, H, H * 1.6);
      lay(main, null, 0, 0, W, h);
      o.y += (h / 2 - (phone ? H * 0.2 : opening.offsetHeight * 0.55)) / H * 2;
      key(0, o);
      key(H * 0.95, { ...o, a: 0 });
    } else fit(main, W, H);
    const at = dial && dial.offsetHeight && place('dial', dial, dial.closest('section'), 1);
    if (at) {
      const o = { s: 'hours', ...at };
      key(o.on - H * 1.15, { ...o, a: 0, ry: 1.2 * flip });
      key(o.on - H * 0.7, o);
    }
    // The logo only turns and appears. Its place and size never change.
    const badge = closing && place('logo', $('.closing .spot'), closing, 0.92);
    if (badge) {
      const o = { s: 'logo', ...badge, rx: 0.1 };
      key(o.on - H * 1.05, { ...o, a: 0, ry: -1.2 * flip });
      key(o.on - H * 0.6, { ...o, ry: -0.3 * flip });
      key(o.on + H * 0.5, { ...o, ry: 0.35 * flip });
    }
    tracks = tracks.filter((n) => n.keys.length);
    tracks.forEach((n) => n.keys.sort((p, q) => p.at - q.at));
  };

  /* ---------- Drawing ---------- */
  let y = scrollY; let level = 0; let clock = calm ? 3.1 : 0; let shown = '';
  let swap = 1; let old = 'wave';
  const ptr = { x: 0, y: 0, tx: 0, ty: 0, h: 0, th: 0 };
  const tap = { x: 0, y: 0, scroll: 0, at: -9 };
  let born = performance.now();
  // The welcome runs on the clock of the page's own entrance (see .hello in site.css), so the two always agree.
  // Times in ms: the logo has formed, the page opens, the strands have reached the page's first shape.
  const FORMED = 700; const OPENS = 850; const DONE = 1650;
  const entrance = root.classList.contains('hello') && !calm && scrollY < 5 && $('main').getAnimations ? $('main').getAnimations()[0] : null;
  let hello = entrance ? { at: null } : null;
  const greet = (now) => {
    if (hello.at === null) {
      hello.at = now - (entrance.currentTime || 0);
      // On a slow connection the page is about to open: no time left for the logo.
      if (now - hello.at > 500) { hello = null; born = now; return; }
      hello.from = now - hello.at;
    }
    const t = now - hello.at;
    if (t > FORMED - 120 && !hello.pulse) { hello.pulse = true; Object.assign(tap, { x: W / 2, y: H * 0.45, scroll: 0, at: clock }); }
    if (t > DONE) { hello = null; born = -1e4; }
  };
  const mix = (a, b, t) => a + (b - a) * t;

  const draw = (dt) => tracks.map((n) => {
    // A canvas in the page rests while it is off screen.
    if (n.left !== undefined && (n.top > scrollY + innerHeight + 80 || n.top + n.h < scrollY - 80)) return false;
    if (!n.clean) { n.gl.clear(n.gl.COLOR_BUFFER_BIT); n.clean = true; }
    return shape(n, dt);
  }).some(Boolean);

  const shape = (n, dt) => {
    const { keys, gl, U, bind } = n;
    const inPage = n.left !== undefined;
    const own = n !== main; // the dial and the logo
    let i = 0;
    while (i < keys.length - 1 && keys[i + 1].at <= y) i++;
    let p = keys[i];
    let q = keys[Math.min(i + 1, keys.length - 1)];
    let f = q === p ? 0 : clamp((y - p.at) / (q.at - p.at));
    const greeting = hello && !own;
    if (greeting) {
      const t = performance.now() - hello.at;
      const logo = { ...base, s: 'logo', y: (n.h / 2 - H * 0.44) / H * 2, z: Math.min(0.36, aspect * 0.52), rx: 0.1, ry: -0.25 * flip };
      if (t < OPENS) {
        f = clamp((t - hello.from) / (FORMED - hello.from));
        [p, q] = [{ ...logo, s: 'wave', y: logo.y - 0.1, z: 0.9, ry: 1.1 * flip, a: 0.15 }, logo];
      } else {
        f = clamp((t - OPENS) / (DONE - OPENS));
        [p, q] = [logo, keys[0]];
      }
    }
    // The logo lets go quickly, so it is out of the way of the text that comes in.
    if (greeting && p.s === 'logo') f = 1 - (1 - f) ** 2.2;
    const e = f * f * (3 - 2 * f);
    const alpha = mix(p.a, q.a, e);
    if (alpha < 0.01) return false;
    n.clean = false;
    let [A, B, m] = [p.s, q.s, p.s === q.s ? 0 : f];
    // On arrival, the strands start as a flat wave and take their shape.
    const intro = calm || greeting ? 1 : clamp((performance.now() - born) / 1500);
    if (A === 'plates*' || B === 'plates*') {
      const want = `plates${[1, 3, 6, 12].findIndex((n) => n >= state.term) + 1}`;
      if (want !== shown) { old = shown || 'wave'; shown = want; swap = calm ? 1 : 0; }
      if (greeting) { swap = 1; B = shown; m = f; } else {
        swap = Math.min(1, swap + dt / 700);
        [A, B, m] = [old, shown, swap];
      }
    } else if (!own && intro < 1 && A === B) [A, m] = ['wave', 1 - (1 - intro) ** 3];
    const target = own ? level : mix(p.live ? state.level : p.l, q.live ? state.level : q.l, e);
    level = calm ? target : level + (target - level) * (1 - Math.exp(-dt / 140));

    bind(0, A); bind(1, B);
    gl.uniform3fv(U.ka, kind(A)); gl.uniform3fv(U.kb, kind(B));
    gl.uniform1f(U.m, m); gl.uniform1f(U.t, clock); gl.uniform1f(U.level, level);
    gl.uniform1f(U.zoom, mix(p.z, q.z, e)); gl.uniform1f(U.aspect, n.w / H); gl.uniform1f(U.tall, n.h / H);
    const sway = calm ? 0 : Math.sin(clock * 0.35) * 0.1;
    const flat = A === 'hours' || B === 'hours';
    const still = flat || own;
    // From the window to this canvas, in the shapes' units.
    const local = (x, top) => [(x - (inPage ? n.left : 0) - n.w / 2) / H * 2, (n.h / 2 - top + (inPage ? n.top : 0)) / H * 2];
    const [px, py] = local(ptr.x, ptr.y + (inPage ? scrollY : 0));
    const [tx, ty] = local(tap.x, tap.y + (inPage ? tap.scroll : 0));
    const lean = [ptr.x / W * 2 - 1, 1 - ptr.y / H * 2].map((v) => v * ptr.h);
    gl.uniform2f(U.rot, mix(p.rx, q.rx, e) + (still ? 0 : -lean[1] * 0.12), mix(p.ry, q.ry, e) + (still ? 0 : sway + lean[0] * aspect * 0.08));
    gl.uniform2f(U.at, mix(p.x, q.x, e), mix(p.y, q.y, e));
    gl.uniform1f(U.run, walk ? (y - topOf(walk)) / H * 2.6 : y / H * 2.4 + clock * 0.12);
    gl.uniform2f(U.ptr, px, py); gl.uniform1f(U.hover, ptr.h);
    gl.uniform1f(U.veil, mix(p.v, q.v, e) * flip);
    const age = clock - tap.at;
    gl.uniform4f(U.tap, tx, ty, age, age < 1.8 ? 1 - age / 1.8 : 0);
    const day = [6, 0, 1, 2, 3, 4, 5].indexOf(+root.dataset.today);
    gl.uniform2f(U.hi, ...(flat && B === 'hours' && A === 'hours' && day >= 0 ? [(day - 0.01) / 7, (day + 0.99) / 7] : [2, 2]));
    const from = inPage ? n.top : scrollY;
    const band = !greeting && bands.find((b) => b.top < from + n.h && b.top + b.h > from);
    const dots = n.el.height / n.h;
    gl.uniform4f(U.band, ...(band ? [(from + n.h - band.top - band.h) * dots, (from + n.h - band.top) * dots] : [-2, -1]), 0, 0);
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
    if (phone && !moving && !odd && !calm && !hello) { raf = requestAnimationFrame(frame); return; }
    last = now;
    if (hello) greet(performance.now());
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

  // Any press, key or scroll opens the page at once.
  if (hello) {
    const skip = () => {
      if (!hello || hello.at === null) return;
      const rest = OPENS - (performance.now() - hello.at);
      if (rest <= 0) return;
      hello.at -= rest;
      document.getAnimations().forEach((a) => { if (['arrive', 'hello-name', 'sweep'].includes(a.animationName)) a.currentTime = (a.currentTime || 0) + rest; });
    };
    ['pointerdown', 'keydown', 'wheel', 'touchmove'].forEach((n) => addEventListener(n, skip, { passive: true }));
  }
  if (!calm) {
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
      addEventListener('pointermove', (e) => { ptr.tx = e.clientX; ptr.ty = e.clientY; if (ptr.h < 0.02) { ptr.x = ptr.tx; ptr.y = ptr.ty; } ptr.th = 1; }, { passive: true });
      root.addEventListener('pointerleave', () => { ptr.th = 0; });
    }
    // Every press sends a pulse through the strands.
    addEventListener('pointerdown', (e) => { Object.assign(tap, { x: e.clientX, y: e.clientY, scroll: scrollY, at: clock }); }, { passive: true });
  }
  if (slider) slider.addEventListener('input', () => { state.level = slider.value / 10; wake(); });
  document.addEventListener('field', (e) => { Object.assign(state, e.detail); wake(); });
})();
