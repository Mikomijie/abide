# Abide Design System

Abide is a faith learning companion for The Waterbrook Church discipleship classes, built for Nigeria and West Africa, and made to run well on a cheap Android phone on weak data. Read this whole file before any UI work. Use only the tokens defined here. No raw hex, rgb or hsl values in components.

## Brand decisions (keep these)

The warm cream canvas and the soft serif heading come from the existing feature graphic. They are deliberate, not defaults.

**The logo test.** If the Abide sprout were swapped for a competitor's logo and the page still looked right, the page is too generic. Every section should feel specific to discipleship classes, the Nigerian context, read-aloud listening and low data use.

## Color tokens

Tokens live in `src/styles/theme.css` inside Tailwind v4 `@theme`. This file and `theme.css` are the only places hex values may appear.

### Light theme (landing page and app default)

| Token | Value | Use |
|---|---|---|
| `canvas` | #F6F3E9 | Page background (the cream) |
| `surface` | #FBF9F3 | Raised areas, phone screen, FAQ items |
| `surface-sunk` | #EEE9DA | Inset areas, quiet bands |
| `border` | #E2DBC8 | Hairlines, dividers |
| `border-strong` | #CFC6AE | Emphasised dividers (decorative only, 1.5:1) |
| `ink` | #2A2438 | Body text |
| `ink-muted` | #5E5670 | Secondary text, input borders |
| `primary` | #3A2E5C | Headings, buttons, purple sections |
| `primary-hover` | #2E2449 | Button hover and active |
| `primary-tint` | #E9E5F0 | Soft purple backgrounds |
| `teal` | #1C8C7D | Icons, progress, focus rings, large text only |
| `teal-text` | #156B60 | Links and small teal text |
| `amber` | #E9A12B | Highlight fills and badges only |
| `amber-text` | #8A5A0B | Amber text, if ever needed |
| `on-primary` | #F6F3E9 | Text on purple |
| `on-amber` | #3A2E5C | Text on amber |

Meta tag: `<meta name="theme-color" content="#F6F3E9">` (in `index.html`, which is allowed).

### Dark theme (inside the app only, later)

Applied with `[data-theme="dark"]`. The landing page is light only.

| Token | Value |
|---|---|
| `canvas` | #17131F |
| `surface` | #211B2D |
| `ink` | #F6F3E9 |
| `accent` | #B7A8E0 |
| `teal` | #3FB3A2 |
| `amber` | #E9A12B |

### Verified contrast (WCAG 2)

| Pair | Ratio | Allowed for |
|---|---|---|
| ink on canvas / surface / surface-sunk | 13.4 / 14.2 / 12.3 | All text |
| ink-muted on canvas / surface-sunk | 6.2 / 5.7 | All text |
| primary on canvas | 11.0 | All text |
| on-primary on primary / primary-hover | 11.0 / 12.9 | All text |
| teal-text on canvas / surface | 5.7 / 6.0 | All text, links |
| teal on canvas | 3.7 | Large text (24px+, or 19px bold), icons, focus rings |
| amber-text on canvas | 5.3 | All text |
| on-amber on amber | 5.6 | All text |
| amber on primary | 5.6 | The single amber sprout leaf on the CTA band |
| teal on primary | 2.95 | **Not allowed.** Use on-primary or amber on purple |
| border-strong on canvas | 1.5 | Decoration only, never the sole edge of a control |
| Dark: ink, accent, teal, amber | 16.5, 8.4, 7.1, 7.6 | All text |

### Color rules

- Body text is always `ink` on `canvas` or `surface`. Never teal or amber body text on cream.
- One primary button style: `primary` fill, `on-primary` text. Hover goes to `primary-hover`.
- Amber fill with purple text is reserved for one celebratory moment only.
- Shadows and borders are tinted toward the cream hue. Never pure black shadows.
- Hover and focus states always have more contrast than the resting state.
- Never use color alone to show status. Always add a text label.
- Focus ring: 2px `teal` outline with 2px offset, on `:focus-visible`. On purple sections use `on-primary`.
- Proportion, roughly: 70% cream and ink, 20% purple, 7% teal, 3% amber. Accents stay rare. Deep purple owns whole sections. Teal signals growth. Amber appears rarely, as celebration.

## Typography

Two families only, self hosted as WOFF2, subset to Latin, `font-display: swap`.

- **Headings: Fraunces** variable. `font-variation-settings: "SOFT" 100, "WONK" 0`. Weight 500 to 600. Never the wonk alternates. Never italics. The files are instanced at SOFT 100, WONK 0 and optical size 72, which brings the preloaded file down from 62KB to 37KB.
- **Body and UI: Hanken Grotesk** variable, weight 400 to 600.
- Preload only the Fraunces file used above the fold.

| Token | Mobile | Desktop | Use |
|---|---|---|---|
| `text-body` | 17px | 18px | Body text |
| `text-lg` | 21px | 22px | Lead text, small headings |
| `text-xl` | 27px | 30px | h3 |
| `text-2xl` | 33px | 40px | h2 |
| `text-3xl` | 41px | 48px | Large h2 |
| `text-display` | 41px | 56px (clamp) | Hero h1 only. Kept at the low end so the hero actions sit in view on a 1280 by 720 laptop |

- `text-sm` (16px) for small UI. `text-xs` (13px) and `text-2xs` (11px) exist only for the miniature screen inside the phone preview, which is hidden from assistive tech and described in its caption.
- Inputs never below 16px.
- Line height: 1.6 for body, 1.1 to 1.2 for headings.
- Long prose `max-width: 65ch`.
- Slight negative tracking (about -0.01em to -0.02em) only on `text-2xl` and up.
- Headings use `text-wrap: balance`. Prose uses `text-wrap: pretty`.
- Curly quotes and apostrophes in all copy (’ “ ”).

## Spacing and shape

- Mobile first. Build for 360px, then scale up. Never design desktop first and patch mobile later.
- Generous section padding: 72px block on mobile, 120px on desktop. One idea per section.
- **One radius:** `--radius-ui: 14px` (class `rounded-ui`). `rounded-full` exists only for progress dots and circular controls. The phone frame uses a larger radius derived from it (`calc(var(--radius) * 2.5)`) because it depicts a physical object.
- **One shadow:** `--shadow-lift`, cream-tinted, only on lifted objects (the phone preview, an open FAQ item at most).
- Asymmetric layouts. No grids of identical cards.

## Iconography

A small custom set drawn in the sprout's stroke style: 24px viewBox, 1.75 to 2px stroke, round caps and joins, no fills, `currentColor`. No Lucide or any default icon set. No emoji.

Set: listen, question, low-data, progress, book, seed, sprout, plant, chevron.

## Logo

The sprout is one continuous stroke (`design/sprout.svg`): a ground swoosh rises into the stem, a small leaf, then a larger leaf. Stroke `primary` on cream, `on-primary` on purple. The only amber variant is the single leaf on the final CTA band. The path uses `pathLength="1"` so it can draw itself with `stroke-dashoffset`.

## Motion

Restrained. All content is readable without JavaScript. Animation only enhances what is already visible.

| Token | Value |
|---|---|
| `--ease-out` | cubic-bezier(0.22, 1, 0.36, 1) |
| `--duration-ui` | 200ms (range 150 to 250, never above 300) |
| `--duration-enter` | 480ms |
| `--duration-draw` | 900ms |

- The sprout logo in the header draws itself once on load in under 1s, then stays still. The header sits on top of the hero, so this is the hero’s opening moment.
- Hero headline, subline and button rise 8 to 12px with opacity, staggered 30 to 80ms, total under 600ms.
- Exactly two scroll reveals: the problem section’s week (as one block, never day by day) and the how it works growth path (the block rises, then the teal line grows down). Triggered about 100px into view, once only, and only if the block starts below the fold.
- Real buttons (`press` utility): lift 1px on mouse hover, press to `scale(0.97)`. Nothing in the phone previews responds.
- Animate only `transform` and `opacity`. Never `transition: all`.
- Hover effects only inside `@media (hover: hover) and (pointer: fine)`.
- No parallax on mobile.
- `prefers-reduced-motion: reduce`: drop all movement, keep opacity fades only.
- Use CSS transitions plus IntersectionObserver. Import `motion/react` only if truly needed.
- Initial hidden states are applied only when a `js` class is on `<html>`, so content is never hidden without JavaScript.

## Copy voice

Plain, warm, specific, faith oriented and mature.

- No em dashes, en dashes or hyphens used as punctuation. Use full stops and commas.
- Never: unlock, revolutionize, seamless, supercharge, elevate, journey (as filler), game changer.
- Cite scripture with book, chapter and verse, for example John 15:4.
- The church is **The Waterbrook Church**. Use the full name, with “The” capitalised.
- No invented testimonials, statistics, member counts or ratings.

## Banned patterns (AI website tells)

White default background. Inter. Purple gradients. Terracotta accent. An italic or coloured single accent word in a headline. A pill badge above the headline. All caps letterspaced eyebrow labels. Numbered 01 02 03 step markers. Three identical icon cards. Glassmorphism or glowing blobs. Emoji. Lucide or default icon sets. Count-up numbers. Typing headlines. Cards that fade in one by one. Testimonials until real ones exist.

## Landing page structure

1. **Header:** thin, sprout mark plus the word Abide, a Join your class button.
2. **Hero:** left aligned on desktop. Headline about disciples growing between classes. One line: the companion for The Waterbrook Church discipleship classes. Primary Join your class button, quiet See how a lesson works text link. A static lesson screen built from tokens in a phone frame on the right, clearly labelled “Preview”.
3. **Trust line:** The Waterbrook Church, works on any Android phone, light on data.
4. **Problem:** what happens between Sunday classes.
5. **How it works:** a vertical growth path using seed, sprout and plant imagery. No numbers.
6. **Features:** one large feature shown in a screenshot plus a short list covering read aloud, guided questions, light on data, and progress for class leaders.
7. **FAQ:** native `<details>` elements.
8. **Final CTA:** deep purple band, one sentence, the Join your class button, a single amber sprout leaf allowed.
9. **Footer:** quiet.

No testimonials section.

## Performance budget

- Under 150KB compressed JavaScript on the landing route.
- Landing page is prerendered to static HTML at build time, then hydrated.
- No autoplay video.
- Images in WebP or AVIF with explicit width and height.
- Everything below the fold lazy loaded.
