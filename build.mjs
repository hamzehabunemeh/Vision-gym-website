// Generates the English pages in the repository root and the Arabic pages in /ar.
// No dependencies: node build.mjs
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { pages } from './src/pages.mjs';
import { layout } from './src/layout.mjs';
import { site } from './src/data.mjs';

const root = new URL('.', import.meta.url);
const version = createHash('sha1')
  .update(readFileSync(new URL('assets/site.css', root)))
  .update(readFileSync(new URL('assets/site.js', root)))
  .update(readFileSync(new URL('assets/field.js', root)))
  .digest('hex').slice(0, 8);

mkdirSync(new URL('ar/', root), { recursive: true });
for (const lang of ['en', 'ar']) {
  for (const page of pages) {
    const file = `${lang === 'ar' ? 'ar/' : ''}${page.slug}.html`;
    writeFileSync(new URL(file, root), layout(page, lang, version));
  }
}

const listed = pages.filter((p) => p.slug !== '404');
const loc = (p, dir) => `${site.url}${dir}${p.slug === 'index' ? '' : `${p.slug}.html`}`;
writeFileSync(new URL('sitemap.xml', root), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${['', 'ar/'].flatMap((dir) => listed.map((p) => `<url><loc>${loc(p, dir)}</loc></url>`)).join('\n')}
</urlset>
`);
writeFileSync(new URL('robots.txt', root), `User-agent: *\nAllow: /\nSitemap: ${site.url}sitemap.xml\n`);
writeFileSync(new URL('.nojekyll', root), '');

// Response headers. Cloudflare reads this file; GitHub Pages ignores it.
// The policy lists the inline scripts by hash, so a script injected into a page will not run.
const inline = new Set();
for (const lang of ['en', 'ar']) {
  for (const page of pages) {
    for (const [, code] of layout(page, lang, version).matchAll(/<script(?: type="speculationrules")?>([^]*?)<\/script>/g)) {
      inline.add(`'sha256-${createHash('sha256').update(code).digest('base64')}'`);
    }
  }
}
const self = `'self' ${new URL(site.url).origin}`;
const connect = /^https:/.test(site.formEndpoint) ? `'self' ${new URL(site.formEndpoint).origin}` : "'self'";
const csp = [
  "default-src 'none'", `script-src ${self} ${[...inline].join(' ')}`, `style-src ${self} 'unsafe-inline'`,
  `img-src ${self} blob:`, `media-src ${self}`, `font-src ${self}`, `connect-src ${connect}`,
  `base-uri ${self}`, "form-action 'self'", "frame-ancestors 'none'",
].join('; ');
writeFileSync(new URL('_headers', root), `/*
  Content-Security-Policy: ${csp}
  Strict-Transport-Security: max-age=31536000
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
/assets/*.css
  Cache-Control: public, max-age=31536000, immutable
/assets/*.js
  Cache-Control: public, max-age=31536000, immutable
/assets/fonts/*
  Cache-Control: public, max-age=31536000, immutable
/assets/img/*
  Cache-Control: public, max-age=86400
/assets/*.mp4
  Cache-Control: public, max-age=86400
`);
console.log(`Built ${pages.length * 2} pages`);
