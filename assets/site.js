const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const cfg = JSON.parse($('#cfg').textContent);
const S = cfg.s;
const rtl = document.dir === 'rtl';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wide = matchMedia('(min-width: 901px)');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/* ---------- Menu ---------- */
const burger = $('.burger');
const setMenu = (open) => {
  document.body.classList.toggle('menu-open', open);
  burger.setAttribute('aria-expanded', open);
};
burger.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { setMenu(false); burger.focus(); }
});
document.addEventListener('click', (e) => { if (!e.target.closest('.top')) setMenu(false); });

/* ---------- Opening status, in Amman time ---------- */
const clock = (h, m = 0) => `${h % 12 || 12}${m ? `:${String(m).padStart(2, '0')}` : ''} ${h < 12 ? S.am : S.pm}`;
const amman = () => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Amman', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(new Date()).map((x) => [x.type, x.value]));
  return { day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), h: +p.hour + p.minute / 60, y: +p.year, m: +p.month, d: +p.day };
};
const showStatus = () => {
  const now = amman();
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

/* ---------- Scroll progress ---------- */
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

const live = new Set();
let ticking = false;
const walk = $('[data-walk]');
const row = walk && $('.walk-row', walk);
const figs = walk ? $$('figure', walk) : [];

const moveWalk = () => {
  if (wide.matches && !calm) {
    const r = walk.getBoundingClientRect();
    const p = clamp(-r.top / (r.height - innerHeight));
    row.style.transform = `translateX(${(rtl ? 1 : -1) * p * (row.offsetWidth - innerWidth)}px)`;
  } else row.style.transform = '';
  if (calm) return;
  // Read every position first, then write, so the browser lays out once.
  const mid = figs.map((f) => { const b = f.getBoundingClientRect(); return b.left + b.width / 2; });
  figs.forEach((f, i) => f.style.setProperty('--s', (1.04 - 0.3 * clamp(Math.abs(mid[i] - innerWidth / 2) / (innerWidth * 0.55))).toFixed(3)));
};

const update = () => {
  ticking = false;
  const vh = innerHeight;
  const next = [...live].map((el) => {
    const r = el.getBoundingClientRect();
    if (el === walk) return [el];
    const slow = el.hasAttribute('data-words');
    // From entering near the bottom of the screen to resting around its middle.
    return [el, slow ? clamp((vh * 0.85 - r.top) / (r.height + vh * 0.3)) : clamp((vh * 0.96 - r.top) / (vh * 0.5))];
  });
  next.forEach(([el, p]) => (p === undefined ? moveWalk() : el.style.setProperty('--p', p.toFixed(3))));
};
const request = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };

const watched = [...(calm ? [] : $$('[data-p]')), ...(walk ? [walk] : [])];
const seen = new IntersectionObserver((entries) => {
  entries.forEach((e) => (e.isIntersecting ? live.add(e.target) : live.delete(e.target)));
  request();
}, { rootMargin: '10% 0px' });
watched.forEach((el) => { if (el !== walk) el.style.setProperty('--p', 0); seen.observe(el); });
// The bottom of the page may stop before a section reaches mid-screen.
const finish = () => { if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4) live.forEach((el) => { if (el !== walk) el.style.setProperty('--p', 1); }); };
addEventListener('scroll', () => { request(); finish(); }, { passive: true });
addEventListener('resize', request);
row?.addEventListener('scroll', request, { passive: true });

/* ---------- EMS steps ---------- */
$$('[data-steps]').forEach((box) => {
  const items = $$('li', box);
  const shots = $$('.stage img', box);
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    const at = items.indexOf(e.target);
    items.forEach((li, i) => li.classList.toggle('on', i === at));
    shots.forEach((s, i) => s.classList.toggle('on', i <= at));
  }), { rootMargin: '-45% 0px -45%' });
  items.forEach((li) => io.observe(li));
});

/* ---------- Pointer ---------- */
if (matchMedia('(hover: hover) and (pointer: fine)').matches && !calm) {
  document.addEventListener('pointermove', (e) => {
    const head = e.target.closest?.('.fill, .team a');
    $$('.lit').forEach((el) => { if (el !== head) el.classList.remove('lit'); });
    if (head) {
      head.classList.add('lit');
      const lines = $$('.ln', head);
      const boxes = lines.map((l) => [l.getBoundingClientRect(), parseFloat(getComputedStyle(l).fontSize) * 0.2]);
      lines.forEach((l, i) => {
        l.style.setProperty('--mx', `${e.clientX - boxes[i][0].left + boxes[i][1]}px`);
        l.style.setProperty('--my', `${e.clientY - boxes[i][0].top + boxes[i][1]}px`);
      });
    }
  }, { passive: true });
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
  $$('[data-peek] a').forEach((a) => a.addEventListener('pointermove', (e) => {
    a.style.setProperty('--x', `${clamp(e.clientX - 110, 10, innerWidth - 230)}px`);
    a.style.setProperty('--y', `${clamp(e.clientY - 330, 80, innerHeight - 310)}px`);
  }, { passive: true }));
  $$('[data-gallery] button').forEach((b) => b.addEventListener('pointerenter', () => {
    $$('[data-gallery] .wide').forEach((x) => x.classList.remove('wide'));
    b.classList.add('wide');
  }));
}
const names = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) e.target.classList.add('seen'); }), { rootMargin: '0px 0px -25%' });
if (!matchMedia('(hover: hover)').matches) $$('.team .big').forEach((el) => names.observe(el));

/* ---------- Video ---------- */
$$('.frame').forEach((frame) => {
  const v = $('video', frame);
  const play = $('[data-play]', frame);
  const sound = $('[data-sound]', frame);
  let stopped = calm;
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

/* ---------- Membership ---------- */
$$('[data-terms]').forEach((form) => {
  const total = $('[data-total]', form);
  const pick = () => {
    const r = $('input:checked', form);
    const to = +r.dataset.price;
    const from = +total.textContent;
    $('[data-term]', form).textContent = r.dataset.name;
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
  const run = () => {
    const [age, cm, kg] = [val('age'), val('height'), val('weight')];
    const bmi = kg / (cm / 100) ** 2;
    const bmr = 10 * kg + 6.25 * cm - 5 * age + ($('[name=sex]:checked', box).value === 'm' ? 5 : -161);
    const kcal = (n) => `${Math.round(n).toLocaleString('en-US')} <small>${S.kcal}</small>`;
    // The band follows the rounded number the visitor sees.
    const shown = Math.round(bmi * 10) / 10;
    out.bmi.textContent = shown.toFixed(1);
    out.band.textContent = S.bmi[shown < 18.5 ? 0 : shown < 25 ? 1 : shown < 30 ? 2 : 3];
    out.pin.style.left = `${clamp((bmi - 15) / 25) * 100}%`;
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
  const labelOf = (el) => $(`label[for="${el.id}"]`, form).firstChild.textContent.trim();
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
    if (type && $(`#type option[value="${CSS.escape(type)}"]`, form)) $('#type', form).value = type;
    const wanted = query.get('day');
    if (wanted !== null) {
      const o = [...day.options].find((x) => x.dataset.d === wanted);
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
    const fields = $$('input, select, textarea', form);
    const bad = fields.filter((el) => !check(el));
    if (bad.length) { bad[0].focus(); return; }

    if (!cfg.endpoint) {
      const lines = fields.map((el) => {
        const v = el.type === 'file' ? el.files[0]?.name : el.tagName === 'SELECT' ? el.selectedOptions[0].text : el.value.trim();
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
