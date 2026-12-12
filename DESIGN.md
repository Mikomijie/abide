# Abide Design System

Abide is a faith learning companion for The Waterbrook Church discipleship classes, built for Nigeria and West Africa, and made to run well on a cheap Android phone on weak data. Read this whole file before any UI work. Use only the tokens defined here. No raw hex, rgb or hsl values in components.

## Brand decisions (keep these)

**Light first, with midnight bands.** Most of the page is a cool, calm light. Three bands are midnight blue: the hero, the problem with the class photo, and the final call to action. Gold is the one warm light in them. The soft serif heading is deliberate, not a default.

**The logo test.** If the Abide sprout were swapped for a competitor's logo and the page still looked right, the page is too generic. Every section should feel specific to discipleship classes, the Nigerian context, read-aloud listening and low data use.

## Color tokens

Every token has a day value and a night value, each written once in `src/styles/theme.css`. That file and this one are the only places hex values may appear (plus the logo, the favicon, the social image script and the theme color meta tags, which cannot read CSS).

- The page is light by default.
- `.midnight` on an element switches everything inside it to the night values. Used by the three landing bands, the header while it stands on them, and the join code card.
- `.daylight` switches back. Used by phone screens on a midnight band, so the product pops.
- The app (`<html class="app">`) is always white. There is no dark scheme. See "App screens".

| Token | Day | Night | Use |
|---|---|---|---|
| `canvas` | #F6F7FA | #0B1426 | Page background |
| `surface` | #FFFFFF | #12203A | Cards, phone screens, alternate sections |
| `surface-sunk` | #ECEFF5 | #1A2B4D | The ground under a demo, inset areas |
| `border` | #DCE1EC | #26395E | Hairlines and dividers |
| `border-strong` | #B8C2D6 | #48608F | Outline of a quiet button, whose label carries the meaning |
| `ink` | #12203A | #F4EFE3 | Body text |
| `ink-muted` | #55617A | #A9B4CC | Secondary text, field borders |
| `primary` | #14305A | #F4EFE3 | Headings. Fill of a navy secondary button |
| `primary-hover` | #1D4079 | #E6DFCF | Its hover |
| `primary-tint` | #E3E9F4 | #22365F | Soft selected backgrounds |
| `on-primary` | #F4EFE3 | #0B1426 | Text on `primary` |
| `link` | #2F5FA8 | #8FB0E8 | Links and the focus ring |
| `gold` | #E3AE3E | #E3AE3E | The primary button, the gold leaf, the Quiet chip |
| `gold-hover` | #EBBE5E | #EBBE5E | Primary button hover |
| `on-gold` | #0B1426 | #0B1426 | Text on gold |
| `gold-text` | #7A5A10 | #E3AE3E | Gold words |
| `sage` | #2F8F72 | #6CC1A5 | Done, growth, icons, the sage leaf |
| `sage-text` | #216B55 | #6CC1A5 | Small sage text |
| `warm` | #B5532F | #D9774F | The Drifting chip and warm highlights |
| `on-warm` | #FBF6EC | #0B1426 | Text on `warm` |
| `error` | #B3263E | #F08C98 | Error text, icons, field borders |
| `error-tint` | #FBEBEE | #3B2038 | Background of an error |

### Verified contrast (WCAG 2)

`npm run check:app` and `npm run check:demos` measure every visible text and icon against what is really behind it, in both schemes, and fail under 4.5:1 (3:1 for large text, icons and field borders).

| Pair | Day | Night |
|---|---|---|
| ink on canvas | 15.2 | 16.0 |
| ink-muted on canvas | 5.8 | 8.8 |
| ink-muted on surface-sunk | 5.4 | 6.7 |
| primary on canvas | 12.3 | 16.0 |
| on-primary on primary | 11.4 | 16.0 |
| link on canvas | 5.9 | 8.4 |
| link on surface | 6.3 | 7.4 |
| on-gold on gold | 9.1 | 9.1 |
| gold-text on canvas | 5.9 | 9.1 |
| sage-text on surface | 6.4 | 7.6 |
| on-warm on warm | 4.6 | 5.9 |
| error on surface | 6.4 | 6.9 |
| error on error-tint | 5.6 | 6.1 |

`sage` on light is 3.7:1, so it is for icons and fills only. Small words use `sage-text`.

### Color rules

- Never a raw color in a component, and never `dark:` variants. Use a token, and `.midnight` or `.daylight` for the ground.
- One gold button in a section, `gold` with `on-gold` text. On light sections a navy button or an outlined one takes the second place.
- Bright gold words only on midnight. On light, gold words use `gold-text`. Gold fills and the leaf are fine anywhere.
- No pure black text and no pure white text.
- No gradients, except the hero's one soft glow.
- Status chips (`src/components/status.ts`): On track sage, Quiet gold, Drifting terracotta, Needs care soft red. Always with the word, never color alone.
- Errors always come with the alert icon and plain words.
- Focus ring: 2px `link` outline with 2px offset, on `:focus-visible`.
- Shadows are tinted navy, never black.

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
- **One shadow:** `--shadow-lift`, navy tinted, only on lifted objects (the phone preview, an open FAQ item at most, and app cards).
- Asymmetric layouts. No grids of identical cards.

## Iconography

A small custom set drawn in the sprout's stroke style: 24px viewBox, 1.75 to 2px stroke, round caps and joins, no fills, `currentColor`. No Lucide or any default icon set. No emoji.

Set: listen, question, low-data, progress, phone, seed, sprout, plant, chevron, book with sprout, mail, alert, check, arrow.

## Logo

The sprout (`src/components/SproutMark.tsx`, `public/favicon.svg`): a ground swoosh rises into the stem, with a sage leaf on the left and a gold leaf on the right. The stem is `primary`, so it is navy on light and warm white on midnight. Each path uses `pathLength="1"` so it can draw itself. `node scripts/build-social.mjs` redraws the social image.

## Photo

One photo on the page: the class sitting together, in the problem band. WebP and AVIF at 800 and 1600 wide, each under 120KB, lazy loaded. 16:9, and 4:3 on phones, cropped to keep the people. It fades in and does not move. A small caption card in the corner carries the promise. The original lives in `design/photos/`, outside what ships.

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
| `--shadow-hover` | navy tinted | The soft shadow under a hovered button |

- **Sprout logo:** the header mark draws itself once on load in under 1s, then stays still.
- **Hero entrance:** headline, subline, actions and phone fade up 17px, 130ms apart.
- **Scroll reveals:** each section’s text and demo, and the growth path. Each group starts hidden only if it is below the fold, fires once at about 12% visibility with a 40px negative bottom margin, and its items fade up 16px in turn, 90ms apart. The growth path’s sage line grows down alongside. Hiding is instant; only the reveal transitions.
- **Demo panels:** new content fades in and rises 8px over 260ms. The ask demo shows its answer word by word, because the visitor asked for it; with reduced motion it appears at once.
- **Hero story demo:** one 20s CSS timeline shared by every moving part, looping after the entrance. In order: a lesson in plain words, a question with its cited answer, a quiz, the sprout grows a leaf in gold which settles to sage, then the leader’s phone rises in front with “Tolu has been quiet for 8 days” and Send a warm nudge. Scenes are opaque and fade in over each other, so the phone is never blank. The static markup is the final frame. It pauses on mouse hover, with the Pause preview button (touch and keyboard), and whenever the phone is off screen.
- **Phone tilt:** the hero phone rests at 1.5° on mouse devices and straightens on hover. Straight on touch. It stands in the hero’s soft gold glow, and grows to 22rem wide from 1280px.
- **Buttons (`press`):** lift 2px with `--shadow-hover` on mouse hover (lift only on midnight), press to `scale(0.97)`. The shadow sits on `::after` so only its opacity animates. There are no cards on the landing page, so nothing else lifts.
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

Inter. Gradients, apart from the hero glow. An italic or coloured single accent word in a headline. A pill badge above the headline. All caps letterspaced eyebrow labels. Numbered 01 02 03 step markers. Three identical icon cards. Glassmorphism or glowing blobs. Emoji. Lucide or default icon sets. Count-up numbers. Typing headlines. Cards that fade in one by one (the staggered reveal items are rows of text, not cards). Testimonials until real ones exist.

## App screens (/app)

Bright, clean and calm, like a modern school learning app. These rules apply to signed in and signed out app screens. The landing page keeps its own rules.

**Ground.** Every screen is white (`--color-app-bg`). Borders, not fills, give structure: cards, sidebar, header and inputs are white with a 1px `border`. `surface-sunk` is only for icon tiles, progress tracks, chips and hover. The only dark element is the midnight class code card.

**Type.** Hanken Grotesk for the interface. Fraunces only for big page titles: 24px on phones, 28px on wide screens. Card titles 18 to 22px. Body 14 to 15px, line height 1.65. Section labels are 11 to 12px, bold, all capitals, wide spacing, muted ("YOUR JOURNEY"). Status lines are 12px muted. The font files stop at weight 600, so 600 is our bold.

**Shape.** Cards 16px radius (`rounded-card`), buttons and inputs 12px (`rounded-control`), chips fully round, icon tiles 40px (12px radius) or 64px (16px radius). Cards pad 20 to 28px. 24px between sections, 12px between rows. Soft shadow on hover only.

**Allowed here, not on the landing page:** small capital labels above a section, numbered lesson tiles, pale tinted icon tiles.

**Buttons** (`src/app/styles.ts`). Primary: solid navy, white text, 48px tall, a small arrow on forward actions, scales to 0.98 on press. Secondary: white, 1px border, muted text, navy border on hover. Danger uses `error` and is never solid.

**Chips** are pale tint with matching strong text: Current, Draft, Published, On track, Quiet, Drifting, Coming soon. **Progress** is small segment pills (24 by 6px) or an 8px track whose fill grows over 0.8s.

**Motion.** Blocks fade up 12px (400ms, ease out, 80ms stagger) with `.stagger`. The current dot pulses softly. Hover effects only for a mouse. Nothing moves with reduced motion.

**Shell** (`src/app/Shell.tsx`). Wide: a 240px white sidebar with the brand, the nav, then Focus mode and Log out. A 60px sticky header shows the class name and the person's initial. Phones: the sidebar becomes a drawer over a dim navy overlay. Content is at most 1100px wide. Student nav: Home, My Class, Cards, Progress, Settings. Leader nav: Home, My Classes, Teaching, Students, Check in, Questions, Settings. Lessons, quizzes and cards use the focused header (back, title, status pill) in a 720px column.

**Sheets.** Ask opens only when tapped: a bottom sheet on phones, a side panel on wide screens (`src/app/Sheet.tsx`).

**Every screen has** a calm loading state (the mark, pulsing softly), a friendly empty state with one clear action, and an error card (64px pale tile, heading, one line, Try again, Log out). Copy has no hyphens or dashes and no emoji.

## Landing page structure

Core message: “Not a smarter class, a class that comes looking for you.” Promise: “No one drifts away unseen.”

1. **Header:** stays in view, midnight over a midnight band and light over the rest, sprout mark plus the word Abide, a quiet outlined Log in button to `/app`.
2. **Hero** (midnight): the promise as the headline, one plain sentence on who it is for, the Join a class button to `/app/signup`, a quiet See how it works link, and the story demo.
3. **Problem** (midnight): two sentences, the core message and the class photo. No statistics.
4. **Language demo:** English, Pidgin and Yoruba tabs, one line at a time, with Listen.
5. **Lesson demo:** the five parts as tabs. Try it takes typing, Live it grows a leaf.
6. **Ask demo:** one question with a cited answer, one that gets “Ask your facilitator”.
7. **Quiz demo:** one question, kind feedback, a leaf.
8. **Leader demo:** the check in list, the warm nudge, mark as checked in.
9. **Offline demo:** a network switch with a small signal beside it, and the saved lesson still opens.
10. **How it works:** one growth path with six labels.
11. **What is coming next:** live board and recordings, labelled Coming soon.
12. **FAQ:** native `<details>` elements, all closed.
13. **Final CTA** (midnight): one heading, one line, the class code demo with Join a class, and Log in.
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
