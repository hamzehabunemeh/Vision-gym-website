import { readFileSync } from 'node:fs';
import { days, hours, site } from './data.mjs';

const L = JSON.parse(readFileSync(new URL('./logo.json', import.meta.url)));

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** Context shared by every template: language, text picker and path prefix. */
export const context = (lang) => {
  const i = lang === 'ar' ? 1 : 0;
  return { lang, ar: i === 1, t: (pair) => pair[i], base: i ? '../' : '' };
};

/** The logo's own mark, two paths: the V and the G. */
export const mark = (cls = '') => `<svg class="mark ${cls}" viewBox="398 400 334 232" aria-hidden="true"><path class="v" pathLength="1" d="${L.mv}"/><path class="g" pathLength="1" d="${L.mg}"/></svg>`;
/** The mark as neon tubes, drawn with layered strokes so it needs no blur filter. */
export const tubes = `<svg viewBox="398 400 334 232">${[['a', 9], ['b', 4], ['c', 1]].map(([k, w]) => `<path class="${k}" stroke-width="${w}" d="${L.mv}${L.mg}"/>`).join('')}</svg>`;
export const wordmark = `<svg class="wordmark" viewBox="186 640 874 208" aria-hidden="true"><path class="v" d="${L.wv}"/><path class="g" d="${L.wg}"/></svg>`;
export const fullLogo = `<svg class="full-logo" viewBox="180 396 884 456" role="img" aria-label="Vision Gym Jordan"><path class="v" d="${L.mv}${L.wv}"/><path class="g" d="${L.mg}${L.wg}"/><path class="s" d="${L.tag}${L.jo}"/></svg>`;

/** Heading whose lines go from outline to solid, like the titles in the gym's own video. */
export const fill = (tag, lines, cls = '', attrs = '') =>
  `<${tag} class="fill ${cls}" ${attrs}>${lines.map((l, i) => `<span class="ln" style="--n:${i}" data-t="${esc(l)}">${esc(l)}</span>`).join(' ')}</${tag}>`;

export const img = (c, name, alt, { cls = '', sizes = '(max-width: 760px) 92vw, 520px', eager = false } = {}) =>
  `<img class="${cls}" src="${c.base}assets/img/${name}.webp" srcset="${c.base}assets/img/${name}-s.webp 640w, ${c.base}assets/img/${name}.webp 941w" sizes="${sizes}" width="941" height="1672" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;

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

export const icon = {
  whatsapp: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15L2 22l5.2-1.4A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.2-1.2l-.3-.2-3.1.8.8-3-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.3-.9.9-1 2.2-.3 3.5 1 1.9 2.5 3.5 4.6 4.5 1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.6-.1Z"/></svg>',
  sound: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4Z"/><path class="on" d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/><path class="off" d="m16 9.5 5 5m0-5-5 5"/></svg>',
  play: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path class="pause" d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/><path class="start" d="M8 5v14l11-7z"/></svg>',
};
