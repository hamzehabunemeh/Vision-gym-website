# Vision Gym website

Static site in English (`/`) and Arabic (`/ar/`). The HTML files are generated; edit the sources and rebuild:

```
node build.mjs
```

| To change | Edit |
| --- | --- |
| Prices, trainers, class times, opening hours, phone, email | `src/data.mjs` |
| Page text and layout | `src/pages.mjs` |
| Header, footer, menu | `src/layout.mjs` |
| Styles and behaviour | `assets/site.css`, `assets/site.js` |
| The light strands behind the pages | `assets/field.js` |
| Photos and video | `assets/img/`, `assets/promo.mp4` |

Each photo has two sizes, `name` (941 px wide) and `name-s` (640 px wide), each as `.avif` and `.webp`. Add all four files for a new photo.

Colors, type, spacing, icons and copy rules are in [DESIGN.md](DESIGN.md).

## Before launch, in `src/data.mjs`

1. Replace the sample prices, trainers and class times.
2. Set `url` to the real domain.
3. Set `formEndpoint` once email delivery works. Until then the booking and careers forms open WhatsApp with the details filled in. The endpoint receives a `multipart/form-data` POST with the form's fields, `form` (`booking` or `careers`) and, for careers, the file `cv`. It should answer with a 2xx status only when the email was accepted.
4. Set `preview` to `false`. This removes the "sample" notes and lets search engines list the site.

## Moving to Cloudflare

- `node build.mjs` writes `_headers` (security policy and caching). Cloudflare applies it on its own; do not edit it by hand.
- iPhone video: Workers static assets ignore `Range` requests, which Safari needs to play video. Serve `/assets/promo.mp4` through a small Worker that answers `206 Partial Content`, then check the film on a real iPhone. See https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/
- The form endpoint must check every field and the CV's type and size again on the server, limit how often one visitor can send, and add a spam check. Keep keys in Cloudflare secrets, never in this repository.
- Add a privacy page before the forms start storing or emailing names, phone numbers and CVs.
