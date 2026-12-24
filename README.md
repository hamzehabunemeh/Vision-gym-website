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
| Photos and video | `assets/img/`, `assets/promo.mp4` |

Each photo has two sizes: `name.webp` (941 px wide) and `name-s.webp` (640 px wide).

## Before launch, in `src/data.mjs`

1. Replace the sample prices, trainers and class times.
2. Set `url` to the real domain.
3. Set `formEndpoint` once email delivery works. Until then the booking and careers forms open WhatsApp with the details filled in. The endpoint receives a `multipart/form-data` POST with the form's fields, `form` (`booking` or `careers`) and, for careers, the file `cv`. It should answer with a 2xx status only when the email was accepted.
4. Set `preview` to `false`. This removes the "sample" notes and lets search engines list the site.
