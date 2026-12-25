# Design system

The look comes from the gym's own room: matte black rubber, chalk white, and the blue ring on the dumbbell faces. Values live at the top of `assets/site.css`; use them instead of new numbers.

| Part | Rule |
| --- | --- |
| Neutrals | One ramp, `--n-950` (page) to `--n-0`. Panels are `--n-900`, raised or hovered `--n-800`. |
| Accent | `--blue` only, for the main action, the selected item and focus. On light sections it becomes `--blue-ink`. The logo keeps its own `--logo`. |
| Green, amber, red | Meaning only: open or closed, BMI range, errors. |
| Type | English in Archivo, narrowed for headings. Arabic always in Almarai, with no letter spacing. Sizes `--t-s` to `--t-3xl`. |
| Space | Steps `--s1` to `--s8`, all multiples of 4px. `--gap` separates sections. |
| Corners | `--r1` controls, `--r2` panels and photos, `--r3` the hero film only. |
| Number disc | `disc()` in `src/ui.mjs`. The dumbbell face, used for step numbers and membership lengths. |
| Icons | `icon` in `src/ui.mjs`. 24px grid, 1.75 line, square ends, one solid part (`k`) in the accent. Arrows carry `turn` so they flip in Arabic. |
| Motion | The scroll scenes, plus quick feedback on hover, press and selection. Nothing loops or floats. |
| Not used | Glass or blur, color gradients, glow (except the soft light around the hero film), pill buttons, stock icons. |

## Copy

Say the plain fact a visitor needs: a time, a price, what happens next. Page titles are the name of the page. Avoid slogans, "not X but Y" sentences, and claims the gym has not confirmed.

## Booking

Every page leads to one action, the free trial: in the header on computers, in the bottom bar on phones. Name and phone are the only required fields.
