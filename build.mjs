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
console.log(`Built ${pages.length * 2} pages`);
