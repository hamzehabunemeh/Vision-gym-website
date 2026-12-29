const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const cfg = JSON.parse($('#cfg').textContent);
const S = cfg.s;
const rtl = document.dir === 'rtl';
/* Android turns this on by itself with battery saver or "remove animations", so it must not strip the site.
   Scroll scenes still follow the finger; 3D turns and self-running motion are dropped. */
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wide = matchMedia('(min-width: 901px)');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/* ---------- The island: menu ---------- */
const isle = $('.top');
const burger = $('.burger');
const menu = $('#menu');
const more = $('.more > button');
const isOpen = () => isle.classList.contains('open');
const grow = () => {
  const menuOpen = document.body.classList.contains('menu-open');
  const moreOpen = more.getAttribute('aria-expanded') === 'true';
  if (menuOpen) isle.style.setProperty('--open', `${56 + menu.offsetHeight}px`);
  else if (moreOpen) isle.style.setProperty('--open', `${56 + $('#more').offsetHeight}px`);
  isle.classList.toggle('open', menuOpen || moreOpen);
  if (menuOpen || moreOpen) isle.classList.remove('mini');
};
const setMenu = (open) => {
  document.body.classList.toggle('menu-open', open);
  burger.setAttribute('aria-expanded', open);
  grow();
};
const setMore = (open) => { more.setAttribute('aria-expanded', open); grow(); };
more.addEventListener('click', () => setMore(more.getAttribute('aria-expanded') !== 'true'));
burger.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && more.getAttribute('aria-expanded') === 'true') { setMore(false); more.focus(); }
  if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { setMenu(false); burger.focus(); }
});
document.addEventListener('click', (e) => { if (!e.target.closest('.top')) { setMenu(false); setMore(false); } });
matchMedia('(min-width: 1200px)').addEventListener?.('change', () => { setMenu(false); setMore(false); });

/* It shrinks on the way down and comes back on the way up, under the mouse, or when the keyboard reaches it */
{
  const phone = matchMedia('(max-width: 640px)');
  let from = scrollY, down = false, inside = false, leave;
  const size = () => isle.classList.toggle('mini', down && !inside && !isOpen() && !isle.matches(':focus-within'));
  addEventListener('scroll', () => {
    if (scrollY < 120) { down = false; from = scrollY; } else if (Math.abs(scrollY - from) > 24) { down = scrollY > from; from = scrollY; }
    size();
  }, { passive: true });
  isle.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { clearTimeout(leave); inside = true; size(); } });
  isle.addEventListener('pointerleave', () => { leave = setTimeout(() => { inside = false; size(); }, 500); });
  isle.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) size(); });
  // Small on a phone, the whole capsule is one button: a tap anywhere opens the menu.
  isle.addEventListener('click', (e) => {
    if (!phone.matches || !isle.classList.contains('mini') || e.target.closest('.burger')) return;
    e.preventDefault();
    setMenu(true);
  }, true);
}

/* The lens behind the links */
{
  const lens = $('.lens');
  const links = $$('#menu > ul > li > a, .more > button');
  const rest = links.find((a) => a.matches('[aria-current], .here > *'));
  const put = (el, x) => {
    if (el) {
      const r = el.getBoundingClientRect();
      const pull = x === undefined ? 0 : (x - r.left - r.width / 2) * 0.12;
      lens.style.setProperty('--lx', `${r.left - menu.getBoundingClientRect().left - 11 + pull}px`);
      lens.style.setProperty('--lw', `${r.width + 22}px`);
    }
    lens.style.setProperty('--lo', el ? 1 : 0);
  };
  links.forEach((a) => {
    a.addEventListener('pointermove', (e) => put(a, e.clientX));
    a.addEventListener('focus', () => put(a));
    a.addEventListener('blur', () => put(rest));
  });
  menu.addEventListener('pointerleave', () => put(rest));
  // The links move while the island changes width, so the lens is placed again as they do.
  if (window.ResizeObserver) new ResizeObserver(() => put(links.find((a) => a.matches(':hover')) || rest)).observe(menu);
  document.fonts.ready.then(() => put(rest));
}

/* Light in the glass: it follows the mouse, and on a touch screen the finger; the edge turns with the mouse or the scroll */
if (!calm) {
  const now = { x: 0, y: 0, glow: 0, dx: 0, dy: 0, ang: 300 };
  const to = { ...now };
  let running = false;
  const frame = () => {
    let left = 0;
    for (const k in to) { const d = to[k] - now[k]; left = Math.max(left, Math.abs(d) * (k === 'glow' ? 100 : 1)); now[k] += d * 0.16; }
    const css = isle.style;
    css.setProperty('--mx', `${now.x.toFixed(1)}px`);
    css.setProperty('--my', `${now.y.toFixed(1)}px`);
    css.setProperty('--glow', now.glow.toFixed(3));
    css.setProperty('--dx', `${now.dx.toFixed(2)}px`);
    css.setProperty('--dy', `${now.dy.toFixed(2)}px`);
    css.setProperty('--ang', `${now.ang.toFixed(1)}deg`);
    running = left > 0.3;
    if (running) requestAnimationFrame(frame);
  };
  const go = () => { if (!running) { running = true; requestAnimationFrame(frame); } };
  const light = (x, y, mouse) => {
    const r = isle.getBoundingClientRect();
    const [left, top] = [r.left - now.dx, r.top - now.dy];
    const away = Math.hypot(Math.max(left - x, 0, x - left - r.width), Math.max(top - y, 0, y - top - r.height));
    const near = mouse ? clamp(1 - away / 220) : 1;
    if (!near && !to.glow) return;
    Object.assign(to, { x: x - left, y: clamp(y - top, -20, r.height + 20), glow: near });
    if (mouse) {
      to.dx = near * clamp((x - left - r.width / 2) / r.width, -0.5, 0.5) * 14;
      to.dy = near * clamp((y - top - r.height / 2) / 200, -0.3, 1) * 7;
      to.ang = 300 + clamp((x - left) / r.width) * 120;
    }
    go();
  };
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') light(e.clientX, e.clientY, true); }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { Object.assign(to, { glow: 0, dx: 0, dy: 0 }); go(); });
  const touch = (e) => light(e.touches[0].clientX, e.touches[0].clientY, false);
  addEventListener('touchstart', touch, { passive: true });
  addEventListener('touchmove', touch, { passive: true });
  ['touchend', 'touchcancel'].forEach((n) => addEventListener(n, () => { to.glow = 0; go(); }, { passive: true }));
  if (matchMedia('(hover: none)').matches) addEventListener('scroll', () => { to.ang = 300 + scrollY * 0.12; go(); }, { passive: true });
}

/* Language switch: let the ring slide across, then open the other language */
const lang = document.querySelector('.lang');
lang.addEventListener('click', (e) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  e.preventDefault();
  lang.classList.add('going');
  setTimeout(() => { location.href = lang.href; }, 240);
});
addEventListener('pageshow', () => lang.classList.remove('going'));

/* Glass on the bars and main buttons. Solid instead when the browser can't blur, the visitor prefers it, or scrolling is slow on this device. */
const canBlur = CSS.supports('backdrop-filter', 'blur(1px)') || CSS.supports('-webkit-backdrop-filter', 'blur(1px)');
if (canBlur && CSS.supports('selector(:where(a))') && !matchMedia('(prefers-reduced-transparency: reduce)').matches) {
  let slow = false;
  try { slow = sessionStorage.getItem('solid') === '1'; } catch { /* storage blocked */ }
  if (!slow) {
    document.body.classList.add('glassy');
    /* The bars darken what is behind them more while they cross a light section, so their text stays readable */
    const bars = [document.querySelector('.top'), document.querySelector('.dock')].filter(Boolean);
    const lights = [...document.querySelectorAll('.light, .closing')];
    const shade = () => {
      const areas = lights.map((l) => l.getBoundingClientRect());
      const over = bars.map((b) => { const r = b.getBoundingClientRect(); return areas.some((a) => a.top < r.bottom && a.bottom > r.top); });
      bars.forEach((b, i) => b.classList.toggle('on-light', over[i]));
    };
    addEventListener('scroll', shade, { passive: true });
    addEventListener('resize', shade);
    shade();
    const gaps = [];
    let last = 0, moved = 0;
    const tick = (t) => {
      if (last && t - last < 400) gaps.push(t - last);
      last = t;
      if (gaps.length >= 90) {
        if (gaps.sort((a, b) => a - b)[45] > 40) {
          document.body.classList.remove('glassy');
          try { sessionStorage.setItem('solid', '1'); } catch { /* storage blocked */ }
        }
        removeEventListener('scroll', start);
        return;
      }
      if (t - moved < 200) requestAnimationFrame(tick); else last = 0;
    };
    const start = () => { const idle = performance.now() - moved > 200; moved = performance.now(); if (idle) requestAnimationFrame(tick); };
    addEventListener('scroll', start, { passive: true });
  }
}

/* Phones: the booking bar on the home page appears once the first screen's own button has gone */
const past = () => { document.body.classList.toggle('past', scrollY > innerHeight * 0.4); };
addEventListener('scroll', past, { passive: true });
past();

/* ---------- Opening status, in Amman time ---------- */
const clock = (h, m = 0) => `${h % 12 || 12}${m ? `:${String(m).padStart(2, '0')}` : ''} ${h < 12 ? S.am : S.pm}`;
const amman = () => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Amman', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(new Date()).map((x) => [x.type, x.value]));
  return { day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), h: +p.hour + p.minute / 60, y: +p.year, m: +p.month, d: +p.day };
};
const showStatus = () => {
  const now = amman();
  document.documentElement.dataset.today = now.day;
  $$('.dial i').forEach((el) => { el.style.rotate = `${now.h * 15}deg`; });
  const [o, c] = cfg.hours[now.day];
  const open = now.h >= o && now.h < c;
  const next = (now.day + 1) % 7;
  const text = open ? S.open.replace('{t}', clock(c))
    : now.h < o ? S.opensToday.replace('{t}', clock(o))
      : S.opensLater.replace('{d}', S.days[next]).replace('{t}', clock(cfg.hours[next][0]));
  $$('[data-status]').forEach((el) => { el.textContent = text; el.classList.toggle('is-open', open); });
  $$('[data-day]').forEach((el) => el.classList.toggle('today', +el.dataset.day === now.day));
  $$('[data-week] .now').forEach((el) => el.remove());
  if (now.h >= 5 && now.h <= 23) {
    $$('[data-week] .today .track').forEach((el) => {
      const mark = document.createElement('b');
      mark.className = 'now';
      mark.style.setProperty('--now', now.h);
      el.append(mark);
    });
  }
};
showStatus();
setInterval(showStatus, 60000);

/* ---------- Scroll ---------- */
$$('[data-words]').forEach((el) => {
  const words = el.textContent.trim().split(/\s+/);
  el.style.setProperty('--count', words.length);
  el.replaceChildren(...words.flatMap((w, i) => {
    const s = document.createElement('span');
    s.style.setProperty('--i', i);
    s.textContent = w;
    return [s, ' '];
  }));
});

{
  /* Positions are measured once, then every frame works from numbers only. The scenes follow
     an eased copy of the scroll position, so movement stays fluid without taking over scrolling. */
  const root = document.documentElement;
  const mix = (a, b, t) => a + (b - a) * t;
  const part = (p, from, to) => clamp((p - from) / (to - from));
  const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
  const flip = rtl ? -1 : 1;
  // Layout position, ignoring transforms.
  const topOf = (el) => { let y = 0; for (let n = el; n; n = n.offsetParent) y += n.offsetTop; return y; };
  const scenes = [];
  let vw = 0;
  let vh = 0;
  let end = 0;
  let y = scrollY;

  const probe = document.createElement('div');
  probe.style.cssText = 'position:absolute;top:0;height:100vh;height:100svh;width:0;visibility:hidden';
  document.body.append(probe);

  /* Hero */
  const hero = $('[data-hero]');
  if (hero) {
    const [text, film, promise, words, controls] = ['.hero-text', '.frame-move', '.promise', '[data-words]', '.controls'].map((s) => $(s, hero));
    const m = {};
    scenes.push({
      measure() {
        film.style.transform = '';
        const pin = $('.hero-pin', hero).getBoundingClientRect();
        const r = film.getBoundingClientRect();
        Object.assign(m, { top: topOf(hero), run: hero.offsetHeight - vh, dx: vw / 2 - (r.left + r.width / 2), dy: vh / 2 - (r.top - pin.top + r.height / 2) });
        // Phones: the film fills the width, so its own titles stay whole. Wider screens: almost full height.
        m.k = wide.matches ? (vh * 0.94) / r.height : (vw * 0.94) / r.width;
      },
      draw() {
        const p = clamp((y - m.top) / m.run);
        if (p === m.p) return;
        m.p = p;
        const g = ease(part(p, 0.02, 0.45));
        film.style.transform = `translate3d(${m.dx * g}px,${m.dy * g}px,0) scale(${mix(1, m.k, g)})`;
        const away = part(p, 0, 0.26);
        text.style.opacity = 1 - away;
        text.style.transform = `translate3d(${wide.matches ? -160 * flip * away : 0}px,${-90 * away}px,0)`;
        text.style.visibility = away === 1 ? 'hidden' : '';
        // On phones the controls start below the fold, so they stay until the text panel rises over the film.
        const [from, to] = wide.matches ? [0.03, 0.14] : [0.38, 0.46];
        controls.style.opacity = 1 - part(p, from, to);
        controls.style.visibility = p > to ? 'hidden' : '';
        promise.style.transform = `translate3d(0,${mix(vh * 1.1, 0, ease(part(p, 0.4, 0.68)))}px,0)`;
        words.style.setProperty('--p', part(p, 0.58, 0.93).toFixed(3));
      },
    });
  }

  /* Walk through the gym: the photos hang on both sides of a corridor and you move down it */
  const walk = $('[data-walk]');
  if (walk) {
    const figs = $$('figure', walk);
    const gap = 1.5;
    const m = {};
    scenes.push({
      measure() { m.top = topOf(walk); m.h = walk.offsetHeight; },
      draw() {
        if (y < m.top - vh || y > m.top + m.h) return;
        const p = (y - m.top) / (m.h - vh);
        const eye = p * (figs.length - 1 + 0.4) * gap - 0.4 * gap;
        figs.forEach((el, i) => {
          const far = i * gap - eye;
          const last = i === figs.length - 1;
          const near = last ? Math.max(far, 0) : far;
          if (near < -0.86 || near > 5.5) { el.style.visibility = 'hidden'; return; }
          const s = 1 / (1 + near);
          const side = (i % 2 ? 1 : -1) * flip;
          // The last photo ends in the middle, facing you.
          const turn = last ? clamp(near / gap) : 1;
          el.style.visibility = 'visible';
          el.style.zIndex = 20 - i;
          el.style.opacity = clamp((5.5 - near) / 2.2) * clamp((near + 0.86) * 3.2);
          el.style.transform = `translate3d(${side * turn * vw * (wide.matches ? 0.25 : 0.24) * s}px,0,0) scale(${s}) perspective(1200px) rotateY(${calm ? 0 : -side * turn * 24}deg)`;
        });
      },
    });
  }

  /* EMS steps: each photo wipes over the last */
  $$('[data-steps]').forEach((box) => {
    const items = $$('li', box);
    const shots = $$('.stage img', box);
    const m = {};
    scenes.push({
      measure() { m.top = topOf(box); m.h = box.offsetHeight; m.at = items.map(topOf); },
      draw() {
        if (y < m.top - vh || y > m.top + m.h) return;
        shots.forEach((s, i) => {
          const r = i ? ease(part(y, m.at[i] - vh * 0.8, m.at[i] - vh * 0.15)) : 1;
          const zoom = part(y, m.at[i] - vh, m.at[i] + vh);
          s.style.clipPath = i ? `inset(${(1 - r) * 100}% 0 0 0)` : '';
          s.style.transform = `scale(${1.22 - zoom * 0.2})`;
        });
      },
    });
  });

  /* Stacked cards: a covered card sinks back */
  $$('[data-stack]').forEach((box) => {
    const cards = $$('li', box).map((li) => ({ li, art: $('article', li), shade: $('.shade', li), img: $('img', li) }));
    scenes.push({
      measure() {
        const gap = parseFloat(getComputedStyle(box).rowGap) || 0;
        let at = topOf(box);
        cards.forEach((c) => { c.h = c.li.offsetHeight; c.at = at; c.stick = parseFloat(getComputedStyle(c.li).top) || 0; at += c.h + gap; });
      },
      draw() {
        cards.forEach((c, i) => {
          const next = cards[i + 1];
          const v = next ? 1 - clamp((next.at - y - next.stick) / c.h) : 0;
          const enter = clamp((c.at - y - c.stick) / vh);
          const key = `${v.toFixed(3)}|${enter.toFixed(3)}`;
          if (key === c.key) return;
          c.key = key;
          c.art.style.transform = `scale(${1 - v * 0.08 - enter * 0.05})`;
          c.shade.style.opacity = v * 0.7;
          c.img.style.transform = `scale(${1 + enter * 0.22})`;
        });
      },
    });
  });

  /* Panels tip up into place as they come in. Whatever is on screen at the start stays put. */
  const rising = $$('.gets, .team li, .timetable section, .packs li, .results, .facts > div, .slices, .week > li').map((el) => ({ el }));
  scenes.push({
    measure() { rising.forEach((m) => { m.top = topOf(m.el); }); },
    draw() {
      const last = scrollY >= end - 4;
      rising.forEach((m) => {
        const p = m.top < vh || last ? 1 : 1 - (1 - part(y + vh - m.top, 0, vh * 0.42)) ** 2;
        if (p === m.p) return;
        m.p = p;
        m.el.style.transform = p === 1 ? '' : `perspective(1000px) translate3d(0,${(1 - p) * 70}px,0) rotateX(${calm ? 0 : (p - 1) * 24}deg) scale(${0.88 + p * 0.12})`;
      });
    },
  });

  /* Inner pages: the opening falls back as you leave it */
  const opening = $('.opening');
  if (opening) {
    let was = 0;
    scenes.push({
      measure() {},
      draw() {
        const p = clamp(y / (vh * 0.6));
        if (p === was) return;
        was = p;
        opening.style.transform = p ? `translate3d(0,${p * vh * 0.16}px,0) scale(${1 - p * 0.1})` : '';
        opening.style.opacity = 1 - p;
      },
    });
  }

  /* Everything marked data-p fills as it rises from the bottom of the screen to its middle */
  const marked = $$('[data-p]').map((el) => ({ el }));
  scenes.push({
    measure() { marked.forEach((m) => { m.top = topOf(m.el); m.h = m.el.offsetHeight; }); },
    draw() {
      const last = scrollY >= end - 4;
      marked.forEach((m) => {
        const p = (last ? 1 : clamp((y + vh * 0.96 - m.top) / (vh * 0.5))).toFixed(3);
        if (p !== m.p) { m.p = p; m.el.style.setProperty('--p', p); }
      });
    },
  });

  let raf = 0;
  let before = 0;
  const frame = (now) => {
    const dt = before ? now - before : 16;
    before = now;
    y += (scrollY - y) * (calm ? 1 : 1 - Math.exp(-dt / 85));
    const moving = Math.abs(scrollY - y) > 0.4;
    if (!moving) y = scrollY;
    scenes.forEach((s) => s.draw());
    raf = moving ? requestAnimationFrame(frame) : 0;
    if (!raf) before = 0;
  };
  const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };
  const measure = () => {
    vw = root.clientWidth;
    vh = probe.offsetHeight;
    end = root.scrollHeight - innerHeight;
    scenes.forEach((s) => s.measure());
    scenes.forEach((s) => s.draw());
    wake();
  };
  measure();
  addEventListener('scroll', wake, { passive: true });
  // Fires when fonts or images change the page height, or the window changes width.
  let size = '';
  new ResizeObserver(() => {
    const now = `${root.clientWidth}|${probe.offsetHeight}|${document.body.offsetHeight}`;
    if (now !== size) { size = now; y = scrollY; measure(); }
  }).observe(document.body);
  addEventListener('resize', () => { if (root.clientWidth !== vw || probe.offsetHeight !== vh) measure(); });
}

/* ---------- Pointer ---------- */
if (matchMedia('(hover: hover) and (pointer: fine)').matches && !calm) {
  $$('[data-tilt]').forEach((el) => {
    const zone = el.closest('section');
    zone.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const x = clamp((e.clientX - r.left - r.width / 2) / (innerWidth / 2), -1, 1);
      const y = clamp((e.clientY - r.top - r.height / 2) / (innerHeight / 2), -1, 1);
      el.style.setProperty('--ry', `${x * 12}deg`);
      el.style.setProperty('--rx', `${-y * 8}deg`);
    }, { passive: true });
    zone.addEventListener('pointerleave', () => { el.style.setProperty('--ry', '0deg'); el.style.setProperty('--rx', '0deg'); });
  });
  $$('[data-gallery] button').forEach((b) => b.addEventListener('pointerenter', () => {
    $$('[data-gallery] .wide').forEach((x) => x.classList.remove('wide'));
    b.classList.add('wide');
  }));
}

/* ---------- Video ---------- */
$$('.frame').forEach((frame) => {
  const v = $('video', frame);
  const play = $('[data-play]', frame);
  const sound = $('[data-sound]', frame);
  let stopped = false;
  const load = () => { if (!v.src) v.src = v.dataset.src; };
  const start = () => { load(); v.play().catch(() => {}); };
  const show = () => { play.classList.toggle('playing', !v.paused); play.setAttribute('aria-label', v.paused ? S.play : S.pause); };
  v.addEventListener('play', show);
  v.addEventListener('pause', show);
  play.addEventListener('click', () => { stopped = !v.paused; if (v.paused) start(); else v.pause(); });
  sound.addEventListener('click', () => {
    v.muted = !v.muted;
    sound.setAttribute('aria-pressed', !v.muted);
    $('span', sound).textContent = v.muted ? S.soundOff : S.soundOn;
    if (!v.muted && v.paused) { stopped = false; start(); }
  });
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { if (!stopped) start(); } else v.pause(); }, { threshold: 0.15 });
  // The page's own content comes first; the film starts loading after it.
  if (document.readyState === 'complete') io.observe(v); else addEventListener('load', () => io.observe(v));
});

/* ---------- EMS level ---------- */
$$('[data-level]').forEach((el) => {
  const out = $('[data-level-out]');
  const show = () => { out.textContent = el.value; el.style.setProperty('--at', `${el.value * 10}%`); };
  el.addEventListener('input', show);
  show();
});
/** Tells the strand field (field.js) what to show. */
const field = (detail) => document.dispatchEvent(new CustomEvent('field', { detail }));

/* ---------- Membership ---------- */
$$('[data-terms]').forEach((form) => {
  const total = $('[data-total]', form);
  const pick = () => {
    const r = $('input:checked', form);
    const to = +r.dataset.price;
    const from = +total.textContent;
    field({ term: +r.dataset.months });
    $('[data-term]', form).textContent = r.dataset.name;
    $('.save', form).textContent = +r.dataset.save ? S.save.replace('{n}', r.dataset.save) : '';
    $('[data-join]', form).href = `contact.html?type=membership&term=${encodeURIComponent(r.dataset.name)}`;
    if (calm || from === to) { total.textContent = to; return; }
    const t0 = performance.now();
    const step = (t) => {
      if ($('input:checked', form) !== r) return;
      const k = clamp((t - t0) / 350);
      total.textContent = Math.round(from + (to - from) * (1 - (1 - k) ** 3));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  form.addEventListener('change', pick);
  pick();
});

/* ---------- Classes ---------- */
$$('[data-classes]').forEach((box) => $('.chips', box).addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  $$('.chips button', box).forEach((x) => x.setAttribute('aria-pressed', x === b));
  $$('.timetable li', box).forEach((li) => li.classList.toggle('dim', !!b.dataset.c && li.dataset.c !== b.dataset.c));
}));

/* ---------- Calculators ---------- */
$$('[data-calc]').forEach((box) => {
  const out = Object.fromEntries($$('[data-o]', box).map((el) => [el.dataset.o, el]));
  const val = (id) => +$(`#${id}`).value;
  const paint = () => ['age', 'height', 'weight'].forEach((id) => { const r = $(`#${id}`); r.style.setProperty('--at', `${(r.value - r.min) / (r.max - r.min) * 100}%`); });
  const run = () => {
    paint();
    const [age, cm, kg] = [val('age'), val('height'), val('weight')];
    const bmi = kg / (cm / 100) ** 2;
    const bmr = 10 * kg + 6.25 * cm - 5 * age + ($('[name=sex]:checked', box).value === 'm' ? 5 : -161);
    const kcal = (n) => `${Math.round(n).toLocaleString('en-US')} <small>${S.kcal}</small>`;
    // The band follows the rounded number the visitor sees.
    const shown = Math.round(bmi * 10) / 10;
    out.bmi.textContent = shown.toFixed(1);
    out.band.textContent = S.bmi[shown < 18.5 ? 0 : shown < 25 ? 1 : shown < 30 ? 2 : 3];
    out.pin.style.left = `${clamp((bmi - 15) / 25) * 100}%`;
    field({ level: (val('activity') - 1.2) / 0.7 });
    out.bmr.innerHTML = kcal(bmr);
    out.tdee.innerHTML = kcal(bmr * val('activity'));
  };
  ['age', 'height', 'weight'].forEach((id) => {
    const r = $(`#${id}`);
    const n = $(`#${id}-n`);
    r.addEventListener('input', () => { n.value = r.value; run(); });
    n.addEventListener('input', () => { if (n.value !== '' && +n.value >= +n.min && +n.value <= +n.max) { r.value = n.value; run(); } });
    n.addEventListener('change', () => { n.value = clamp(+n.value || +r.value, +n.min, +n.max); r.value = n.value; run(); });
  });
  box.addEventListener('change', run);
  $('form', box).addEventListener('submit', (e) => e.preventDefault());
  run();
});

/* ---------- Gallery viewer ---------- */
$$('[data-gallery]').forEach((g) => {
  const shots = $$('button', g);
  const box = $('.viewer');
  const big = $('img', box);
  let at = 0;
  const show = (i) => {
    at = (i + shots.length) % shots.length;
    const src = $('img', shots[at]);
    big.src = src.src;
    big.alt = src.alt;
  };
  shots.forEach((b, i) => b.addEventListener('click', () => { show(i); box.showModal(); }));
  $('[data-prev]', box).addEventListener('click', () => show(at - 1));
  $('[data-next]', box).addEventListener('click', () => show(at + 1));
  $('[data-close]', box).addEventListener('click', () => box.close());
  box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
  box.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') show(at + (rtl ? -1 : 1));
    if (e.key === 'ArrowLeft') show(at + (rtl ? 1 : -1));
  });
  let x0 = null;
  big.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  big.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 45) show(at + (dx < 0 ? 1 : -1) * (rtl ? -1 : 1));
  });
});

/* ---------- Forms ---------- */
const digits = (s) => s.replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^\d+]/g, '');
const MAX = 10 * 1024 * 1024;

const check = (el) => {
  const v = el.value.trim();
  let msg = '';
  if (el.type === 'file') {
    const f = el.files[0];
    if (!f) msg = el.required ? S.required : '';
    else if (!/^image\//.test(f.type) && !/\.(pdf|docx?|jpe?g|png|webp|heic)$/i.test(f.name)) msg = S.fileType;
    else if (f.size > MAX) msg = S.fileSize;
  } else if (el.required && !v) msg = S.required;
  else if (el.type === 'tel' && v && !/^(\+|00)?\d{9,15}$/.test(digits(v))) msg = S.phone;
  else if (el.type === 'email' && v && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) msg = S.email;
  el.setAttribute('aria-invalid', !!msg);
  const note = document.getElementById(`${el.id}-e`);
  if (note) note.textContent = msg;
  return !msg;
};

$$('form[data-form]').forEach((form) => {
  const kind = form.dataset.form;
  const result = $('.result', form);
  const labelOf = (el) => (el.type === 'radio' ? $('legend', el.closest('fieldset')) : $(`label[for="${el.id}"]`, form)).firstChild.textContent.trim();
  const query = new URLSearchParams(location.search);

  if (kind === 'booking') {
    const any = $('[data-any]', form).innerHTML;
    const day = $('#date', form);
    const time = $('#time', form);
    const now = amman();
    const fmt = new Intl.DateTimeFormat(rtl ? 'ar-JO-u-nu-latn' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
    day.add(new Option(any, ''));
    for (let i = 0; i < 14; i++) {
      const d = new Date(Date.UTC(now.y, now.m - 1, now.d + i));
      const [, close] = cfg.hours[d.getUTCDay()];
      if (i === 0 && now.h >= close - 1) continue;
      const o = new Option(fmt.format(d), fmt.format(d));
      o.dataset.d = d.getUTCDay();
      if (i === 0) o.dataset.today = 1;
      day.add(o);
    }
    const slots = () => {
      const keep = time.value;
      const o = day.selectedOptions[0];
      time.replaceChildren(new Option(any, ''));
      const [open, close] = o.dataset.d ? cfg.hours[o.dataset.d] : [6, 22];
      for (let h = open; h < close; h++) if (!o.dataset.today || h > now.h) time.add(new Option(clock(h), clock(h)));
      time.value = keep;
      if (time.selectedIndex < 0) time.selectedIndex = 0;
    };
    day.addEventListener('change', slots);
    slots();
    const type = query.get('type');
    const pick = type && $(`[name=type][value="${CSS.escape(type)}"]`, form);
    if (pick) pick.checked = true;
    const wanted = query.get('day');
    if (wanted !== null) {
      // A class whose time has already passed today means next week's one.
      const gone = query.get('h') !== null && +query.get('h') <= now.h;
      const o = [...day.options].find((x) => x.dataset.d === wanted && !(x.dataset.today && gone));
      if (o) { day.value = o.value; slots(); }
    }
    const at = query.get('at');
    if (at) {
      if (![...time.options].some((o) => o.value === at)) time.add(new Option(at, at));
      time.value = at;
    }
    $('#message', form).value = ['class', 'with', 'term'].map((k) => query.get(k)).filter(Boolean).join(' ');
  }

  const file = $('[type=file]', form);
  if (file) {
    const drop = file.closest('.drop');
    const text = $('[data-file]', drop);
    const thumb = $('img', drop);
    const show = () => {
      const f = file.files[0];
      if (thumb.src) URL.revokeObjectURL(thumb.src);
      thumb.hidden = !(f && /^image\/(png|jpe?g|webp|gif)$/.test(f.type));
      if (!thumb.hidden) thumb.src = URL.createObjectURL(f);
      text.textContent = f ? `${f.name} (${(f.size / 1048576).toFixed(1)} MB)` : text.dataset.empty;
      if (f) check(file);
    };
    file.addEventListener('change', show);
    ['dragenter', 'dragover'].forEach((n) => drop.addEventListener(n, () => drop.classList.add('over')));
    ['dragleave', 'drop'].forEach((n) => drop.addEventListener(n, () => drop.classList.remove('over')));
    show();
  }

  form.addEventListener('focusout', (e) => { if (e.target.id && e.target.value) check(e.target); });
  form.addEventListener('input', (e) => { if (e.target.getAttribute('aria-invalid') === 'true') check(e.target); });

  const say = (text, bad, link) => {
    result.hidden = false;
    result.classList.toggle('bad', !!bad);
    result.textContent = text;
    if (link) {
      const a = document.createElement('a');
      a.href = link; a.target = '_blank'; a.rel = 'noopener'; a.textContent = S.waAgain;
      result.append(' ', a);
    }
    result.focus();
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fields = $$('input:not([type=radio]), input:checked, select, textarea', form);
    const bad = fields.filter((el) => !check(el));
    if (bad.length) { bad[0].focus(); return; }

    if (!cfg.endpoint) {
      const lines = fields.map((el) => {
        const v = el.type === 'file' ? el.files[0]?.name : el.tagName === 'SELECT' ? el.selectedOptions[0].text : el.type === 'radio' ? el.closest('label').textContent.trim() : el.value.trim();
        return v && `${labelOf(el)}: ${v}`;
      }).filter(Boolean);
      const url = `https://wa.me/${cfg.wa}?text=${encodeURIComponent([form.dataset.title, ...lines].join('\n'))}`;
      window.open(url, '_blank', 'noopener');
      say(kind === 'careers' ? S.waCv : S.waDone, false, url);
      return;
    }

    const send = $('[type=submit]', form);
    const label = send.textContent;
    send.disabled = true;
    send.textContent = S.sending;
    try {
      const data = new FormData(form);
      data.set('form', kind);
      const r = await fetch(cfg.endpoint, { method: 'POST', body: data });
      if (!r.ok) throw new Error(r.status);
      form.reset();
      file?.dispatchEvent(new Event('change'));
      say(S.sent);
    } catch { say(S.failed, true); }
    send.disabled = false;
    send.textContent = label;
  });
});
