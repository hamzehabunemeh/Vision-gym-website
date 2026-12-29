# Design system

Simple and futuristic: a quiet black page, thin wide type, and one living element, the strands. The strands are the gym's own idea made visible: an electrical pulse makes a muscle contract (EMS). Values live at the top of `assets/site.css`; use them instead of new numbers.

| Part | Rule |
| --- | --- |
| Strands | One field of light strands behind every page (`assets/field.js`, plain WebGL). They form something true to the page: a muscle, plates that grow with the membership term, the week's real opening hours, a corridor, a kettlebell, the logo. They dim behind text. No second background effect next to them. |
| Neutrals | One ramp, `--n-950` (page) to `--n-0`. |
| Accent | `--blue` only, for the main action, the selected item, the pulse and focus. On light sections it becomes `--blue-ink`. The closing call is the one solid blue block. |
| Green, amber, red | Meaning only: open or closed, BMI range, errors. |
| Type | English in Anybody: headings light and wide, stretching into place as they come in; text regular. Arabic always in Almarai, light for headings, with no letter spacing. Sizes `--t-s` to `--t-3xl`. |
| Space | Steps `--s1` to `--s8`, all multiples of 4px. `--gap` separates sections and is generous on purpose. |
| Shape | `--pad`: round with one tight corner, from the electrode pads in the EMS suit. Used on buttons and slider thumbs. `--r2` for photos, `--r3` for the hero film. |
| Lines, not boxes | Lists, forms and choices sit on hairlines. Only the service cards and class times have a surface. |
| Icons | `icon` in `src/ui.mjs`. Only where they help: arrows, video controls, contact details, CV upload. |
| Motion | Scroll scenes, the strands, and quick feedback on hover, press and selection. |
| Welcome | Once per visit, on the first page opened: the strands gather into the logo, then open into that page's own shape. The page starts to appear after 0.85 seconds, or at once on a press, key or scroll. Never on later pages, with animations turned off, or for a link to a place inside a page. Do not make it longer. |
| Glass | The menu island, the phone booking bar and every button: blurred, lit from above, with a bright edge that splits into colour at two corners. Tint gives the rank: blue for the main action, smoke for the rest, green for WhatsApp. Never on cards or text panels. Turns solid by itself without blur support, with reduced transparency, or when scrolling is slow on the device. |
| Island | The menu is one floating glass capsule. It shrinks while scrolling down and returns on the way up, under the mouse or with the keyboard. It grows downwards to show the phone menu and the extra pages. A lens slides behind the links; light in the glass follows the mouse, or the finger on phones. |
| Sliding switch | Dark glossy track, bright ring on the current side. Only for a choice between two things: language, sex in the calculators, film sound. The labels always say what each side is. |
| Not used | Glass or blur anywhere else, decorative gradients, glow (except around the hero film), fake readouts, corner brackets, scan lines, stock icons. |

## Strands and scrolling

A shape that belongs to a place on the page (the logo at the end, the hours dial, the shape beside a page title) is drawn on its own canvas inside that section, so the browser scrolls it with the text. Never move such a shape from the fixed canvas: on iPhones it trails behind the page and seems to shake.

## Strands and batteries

They stop when the tab is hidden or when no shape is on screen, run at half rate on phones while nothing moves, and hold still when the visitor has turned animations off. Without WebGL the page has a plain background and nothing else changes.

## Copy

Say the plain fact a visitor needs: a time, a price, what happens next. Page titles are the name of the page. Avoid slogans, "not X but Y" sentences, and claims the gym has not confirmed.

## Booking

Every page leads to one action, the free trial: in the header on computers, in the bottom bar on phones. Name and phone are the only required fields.
