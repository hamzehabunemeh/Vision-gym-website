import { readFileSync } from 'node:fs';
import { days, hours, site } from './data.mjs';

const L = JSON.parse(readFileSync(new URL('./logo.json', import.meta.url)));

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** Context shared by every template: language, text picker and path prefix. */
export const context = (lang) => {
  const i = lang === 'ar' ? 1 : 0;
  return { lang, ar: i === 1, t: (pair) => pair[i], base: i ? '../' : '' };
};

/** The logo's shapes, written once per page. Every logo below points to them. */
export const logoShapes = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${[['mv', L.mv], ['mg', L.mg], ['wv', L.wv], ['wg', L.wg]].map(([id, d]) => `<path id="${id}" pathLength="1" d="${d}"/>`).join('')}</defs></svg>`;
const V = '<use href="#mv" class="v"/>';
const G = '<use href="#mg" class="g"/>';
export const mark = (cls = '') => `<svg class="mark ${cls}" viewBox="398 400 334 232" aria-hidden="true">${V}${G}</svg>`;
export const backdrop = '<svg viewBox="398 400 334 232"><use href="#mv"/><use href="#mg"/></svg>';
const W = '<use href="#wv" class="v"/><use href="#wg" class="g"/>';
export const wordmark = `<svg class="wordmark" viewBox="186 640 874 208" aria-hidden="true">${W}</svg>`;
export const fullLogo = `<svg class="full-logo" viewBox="180 396 884 456" role="img" aria-label="Vision Gym Jordan">${V}${G}${W}<path class="s" d="${L.tag}${L.jo}"/></svg>`;

/** Heading whose lines go from outline to solid, like the titles in the gym's own video. */
export const fill = (tag, lines, cls = '', attrs = '') =>
  `<${tag} class="fill ${cls}" ${attrs}>${lines.map((l, i) => `<span class="ln" style="--n:${i}" data-t="${esc(l)}">${esc(l)}</span>`).join(' ')}</${tag}>`;

export const img = (c, name, alt, { cls = '', sizes = '(max-width: 760px) 92vw, 520px', eager = false } = {}) => {
  const set = (ext) => `${c.base}assets/img/${name}-s.${ext} 640w, ${c.base}assets/img/${name}.${ext} 941w`;
  return `<picture><source type="image/avif" srcset="${set('avif')}" sizes="${sizes}"><img class="${cls}" src="${c.base}assets/img/${name}.webp" srcset="${set('webp')}" sizes="${sizes}" width="941" height="1672" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></picture>`;
};

/** A number on the face of a dumbbell. size is the diameter in rem. */
export const disc = (n, size = 3) => `<i class="disc" style="--d:${size}rem;--size:${size}rem;font-style:normal">${n}</i>`;

export const clock = (c, h, m = 0) => {
  const h12 = h % 12 || 12;
  const mm = m ? `:${String(m).padStart(2, '0')}` : '';
  return c.ar ? `${h12}${mm} ${h < 12 ? 'صباحاً' : 'مساءً'}` : `${h12}${mm} ${h < 12 ? 'AM' : 'PM'}`;
};
export const range = (c, d) => c.ar
  ? `${clock(c, hours[d][0])} إلى ${clock(c, hours[d][1])}`
  : `${clock(c, hours[d][0])} to ${clock(c, hours[d][1])}`;
export const day = (c, d) => c.t(days[d]);

export const sample = (c, en, ar) => site.preview ? `<p class="sample">${c.t([en, ar])}</p>` : '';

/* Drawn for this site on a 24px grid: 1.75 line, square ends. The part marked k is solid, in the accent color. */
const draw = (body, cls = '') => `<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
export const icon = {
  whatsapp: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15L2 22l5.2-1.4A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.2-1.2l-.3-.2-3.1.8.8-3-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.3-.9.9-1 2.2-.3 3.5 1 1.9 2.5 3.5 4.6 4.5 1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.6-.1Z"/></svg>',
  sound: draw('<path class="k" d="M3 9v6h4l5 4V5L7 9z"/><path class="on" d="M15.5 8.5a5 5 0 0 1 0 7M18 5.5a9 9 0 0 1 0 13"/><path class="off" d="m16 9.5 5 5m0-5-5 5"/>'),
  play: draw('<path class="k pause" d="M6 5h4v14H6zM14 5h4v14h-4z"/><path class="k start" d="M7 4v16l13-8z"/>'),
  arrow: draw('<path d="M3 12h16M13 5.5l6.5 6.5-6.5 6.5"/>', 'turn'),
  down: draw('<path d="m5 9 7 7 7-7"/>'),
  // Trainer's clipboard
  pt: draw('<path d="M8 4.5H4.5v17h15v-17H16"/><path class="k" d="M8.5 2.5h7v4h-7z"/><path d="M8 11.5h8M8 16h5"/>'),
  // EMS vest with its pads
  ems: draw('<path d="M8.5 3 3.5 5.5l1.5 6 2-.5v10.5h10V11l2 .5 1.5-6-5-2.5c-.4 1.8-1.7 2.8-3.5 2.8S8.9 4.8 8.5 3z"/><path class="k" d="M8.8 9h2.4v4.5H8.8zM12.8 9h2.4v4.5h-2.4zM8.8 15h2.4v4.5H8.8zM12.8 15h2.4v4.5h-2.4z"/>'),
  // Kettlebell
  class: draw('<path d="M8.2 10.3 7 5.5C6.6 3.7 8.2 2.5 12 2.5s5.4 1.2 5 3l-1.2 4.8"/><circle cx="12" cy="15.3" r="6.2"/><circle class="k" cx="12" cy="15.3" r="2.6"/>'),
  // Loaded barbell
  floor: draw('<path d="M1 12h22M8.5 8v8M15.5 8v8"/><path class="k" d="M3.7 5.5h3v13h-3zM17.3 5.5h3v13h-3z"/>'),
  locker: draw('<path d="M4.5 3h15v18h-15zM12 3v18M7 6.5h2.5M14.5 6.5H17"/><path class="k" d="M8.8 11h1.7v4H8.8zM13.5 11h1.7v4h-1.7z"/>'),
  membership: draw('<path d="M2.5 5.5h19v13h-19zM6 15h5"/><path class="k" d="M2.5 8.5h19v3h-19z"/>'),
  // Stopwatch
  trial: draw('<circle cx="12" cy="14" r="7.5"/><path d="M12 14V9.5M18 7l1.5-1.5"/><path class="k" d="M9 2h6v3H9z"/>'),
  question: draw('<path d="M2.5 4h19v13H12l-5 4v-4H2.5z"/><path class="k" d="M6.5 9h2.7v2.7H6.5zM10.7 9h2.7v2.7h-2.7zM14.8 9h2.7v2.7h-2.7z"/>'),
  phone: draw('<path d="M4 3h5l1.5 5-2.7 2a13 13 0 0 0 6.2 6.2l2-2.7 5 1.5v5C12 21.5 2.5 12 4 3z"/>'),
  mail: draw('<path d="M2.5 5h19v14h-19z"/><path class="k" d="m2.5 5 9.5 8 9.5-8z"/>'),
  pin: draw('<path d="M12 21.8C7.5 16.8 5 13 5 9.5a7 7 0 0 1 14 0c0 3.5-2.5 7.3-7 12.3z"/><circle class="k" cx="12" cy="9.5" r="2.7"/>'),
  social: draw('<path d="M3 3h18v18H3z"/><circle cx="12" cy="12" r="4.2"/><path class="k" d="M16 5.5h2.5V8H16z"/>'),
  file: draw('<path d="M14 2.5H5v19h14v-14z"/><path d="M12 18v-7M8.8 13.8 12 10.5l3.2 3.3"/><path class="k" d="M14 2.5v5h5z"/>'),
};
