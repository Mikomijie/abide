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
| `error` | #962D46 | Error text, icons and field borders only |
| `error-tint` | #F6E8E6 | Background of a form error |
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
| error on surface / canvas / error-tint | 7.2 / 6.9 / 6.4 | Error text |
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
- **One shadow:** `--shadow-lift`, cream-tinted, only on lifted objects (the phone preview, an open FAQ item at most, and app cards).
- Asymmetric layouts. No grids of identical cards.

## Iconography

A small custom set drawn in the sprout's stroke style: 24px viewBox, 1.75 to 2px stroke, round caps and joins, no fills, `currentColor`. No Lucide or any default icon set. No emoji.

Set: listen, question, low-data, progress, phone, seed, sprout, plant, chevron, book with sprout, mail, alert, check, arrow.

## Logo

The sprout is one continuous stroke (`design/sprout.svg`): a ground swoosh rises into the stem, a small leaf, then a larger leaf. Stroke `primary` on cream, `on-primary` on purple. Amber appears in exactly two places: the single leaf on the final CTA band, and the brief reward leaf in the hero demo, which settles to teal. The path uses `pathLength="1"` so it can draw itself with `stroke-dashoffset`.

## Motion

Crafted but light. All content is readable without JavaScript: every hidden starting state is scoped to the `js` class that the inline script in `index.html` adds. Only `transform` and `opacity` animate. Never `transition: all`.

| Token | Value | Use |
|---|---|---|
| `--ease-rise` | cubic-bezier(0.2, 0.7, 0.2, 1) | Entrances and reveals |
| `--duration-rise` | 650ms | Entrances and reveals |
| `--stagger` | 130ms | Between hero entrance items |
| `--stagger-reveal` | 90ms | Between items in a scroll reveal group |
| `--ease-out` | cubic-bezier(0.22, 1, 0.36, 1) | UI interactions |
| `--duration-ui` | 200ms | UI interactions (150 to 250, never above 300) |
| `--duration-draw` | 900ms | Sprout logo draw |
| `--demo-loop` | 20s | The hero phone's story demo |
| `--shadow-hover` | cream tinted | The soft shadow under a hovered button |

- **Sprout logo:** the header mark draws itself once on load in under 1s, then stays still.
- **Hero entrance:** headline, subline, actions and phone fade up 17px, 130ms apart.
- **Scroll reveals:** each section’s text and demo, and the growth path. Each group starts hidden only if it is below the fold, fires once at about 12% visibility with a 40px negative bottom margin, and its items fade up 16px in turn, 90ms apart. The growth path’s teal line grows down alongside. Hiding is instant; only the reveal transitions.
- **Demo panels:** new content fades in and rises 8px over 260ms. The ask demo shows its answer word by word, because the visitor asked for it; with reduced motion it appears at once.
- **Hero story demo:** one 20s CSS timeline shared by every moving part, looping after the entrance. In order: a lesson in plain words, a question with its cited answer, a quiz, the sprout grows a leaf in amber which settles to teal, then the leader’s phone rises in front with “Tolu has been quiet for 8 days” and Send a warm nudge. Scenes are opaque and fade in over each other, so the phone is never blank. The static markup is the final frame. It pauses on mouse hover, with the Pause preview button (touch and keyboard), and whenever the phone is off screen.
- **Phone tilt:** the hero phone rests at 1.5° on mouse devices and straightens on hover. Straight on touch. It stands on a soft `surface-sunk` ground panel that does not tilt, and grows to 22rem wide from 1280px.
- **Buttons (`press`):** lift 2px with `--shadow-hover` on mouse hover (lift only on purple), press to `scale(0.97)`. The shadow sits on `::after` so only its opacity animates. There are no cards on the landing page, so nothing else lifts.
- **Hover** effects only inside `@media (hover: hover) and (pointer: fine)`.
- **No** parallax, counting numbers, typing headlines, or other looping motion beyond the one demo.
- **Reduced motion:** opacity fades only, no movement, no demo loop (the final frame shows), no tilt, no pause button.

## Copy voice

Plain, warm, specific, faith oriented and mature.

- No em dashes, en dashes or hyphens used as punctuation. Use full stops and commas.
- Never: unlock, revolutionize, seamless, supercharge, elevate, journey (as filler), game changer.
- Cite scripture with book, chapter and verse, for example John 15:4.
- The church is **The Waterbrook Church**. Use the full name, with “The” capitalised.
- No invented testimonials, statistics, member counts or ratings.

## Banned patterns (AI website tells)

White default background. Inter. Purple gradients. Terracotta accent. An italic or coloured single accent word in a headline. A pill badge above the headline. All caps letterspaced eyebrow labels. Numbered 01 02 03 step markers. Three identical icon cards. Glassmorphism or glowing blobs. Emoji. Lucide or default icon sets. Count-up numbers. Typing headlines. Cards that fade in one by one (the staggered reveal items are rows of text, not cards). Testimonials until real ones exist.

## App screens (/app)

- **Signed out and in-between screens:** centered on the cream canvas, sprout and wordmark on top, content below.
- **Card:** `surface`, `border` hairline, `rounded-ui`, `--shadow-lift`, 24px padding on mobile and 32px up from there. One definition, `card` in `src/app/cards.tsx`.
- **Icon tile:** a rounded square holding one icon from our set. Purple on `primary-tint` for leading, `teal-text` on a 12% teal wash for joining and growth, `error` on `error-tint` for a failure.
- **Role cards:** the only cards that respond to hover. On a mouse they lift 3px and the border turns purple (leader) or teal (student). Under reduced motion only the border changes.
- **Status screens:** icon tile, short Fraunces heading, one line of copy, one primary button.
- **Errors:** `error` color, always with the alert icon and plain words saying how to fix it. Never show a raw server message.
- **Join code:** `text-display` Fraunces on a deep purple panel, the one purple block on the dashboard.

## Landing page structure

Core message: “Not a smarter class, a class that comes looking for you.” Promise: “No one drifts away unseen.”

1. **Header:** thin, sprout mark plus the word Abide, a quiet outlined Log in button to `/app`.
2. **Hero:** the promise as the headline, one plain sentence on who it is for, the Join a class button to `/app/signup`, a quiet See how it works link, and the story demo.
3. **Problem:** purple band. Two sentences, then the core message. No statistics.
4. **Language demo:** English, Pidgin and Yoruba tabs, one line at a time, with Listen.
5. **Lesson demo:** the five parts as tabs. Try it takes typing, Live it grows a leaf.
6. **Ask demo:** one question with a cited answer, one that gets “Ask your facilitator”.
7. **Quiz demo:** one question, kind feedback, a leaf.
8. **Leader demo:** the check in list, the warm nudge, mark as checked in.
9. **Offline demo:** a network switch, and the saved lesson still opens.
10. **How it works:** one growth path with six labels, beside the class code demo.
11. **What is coming next:** live board and recordings, labelled Coming soon.
12. **FAQ:** native `<details>` elements, all closed.
13. **Final CTA:** deep purple band, one sentence, Join a class and Log in, a single amber sprout leaf allowed.
14. **Footer:** quiet.

**Show, do not tell.** Each demo section has one heading under 8 words, one line under 18 words, and one demo to tap on a `surface-sunk` ground. The markup is in `src/components/Demos.tsx` and the behavior in `src/demos.ts`. Demos are prefilled and need no network or account. They use real buttons with 44px targets, and panels share one space so a tap never moves the page. One small line under the hero phone says everything is a preview.

No testimonials section.

## Performance budget

- Under 150KB compressed JavaScript on the landing route.
- Landing page is prerendered to static HTML at build time with the stylesheet inlined. No React ships to the browser; `src/client.ts` (about 1KB compressed) adds the reveals and the demo pause, and loads `src/demos.ts` (about 2KB) when the first demo comes near.
- Animate `<svg>` elements, not paths inside them: transforms on SVG paths run on the main thread. The one exception is the sprout logo’s one time stroke draw, which the brief asks for.
- No layout reads (`getBoundingClientRect` and friends) at load; use IntersectionObserver entries.
- No autoplay video.
- Images in WebP or AVIF with explicit width and height.
- Everything below the fold lazy loaded.
