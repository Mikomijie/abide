# Abide

Front end for Abide, a faith learning companion for The Waterbrook Church discipleship classes. It is built for Nigeria and West Africa, so it has to run well on cheap Android phones on weak data.

Stack: React, Vite, TypeScript, Tailwind CSS v4, deployed on Vercel. React renders the landing page to static HTML at build time (`src/entry-server.tsx`, `scripts/prerender.mjs`, which also inlines the CSS). The browser gets no React: `src/client.ts` (under 1KB) adds the scroll reveals and the demo's pause behavior. In dev, `src/dev-render.tsx` renders the page client side instead. Keep it that way for the landing route: interactivity there goes in `client.ts`, not in component state or hooks.

## Before any UI work

Read `DESIGN.md` first. Use only its tokens (from `src/styles/theme.css`). Never put a raw hex, rgb or hsl color in a component. Follow its copy rules, motion rules and banned patterns list.

## Commands

```sh
npm install          # install dependencies
npm run dev          # local dev server
npm run build        # production build plus prerender
npm run preview      # serve the production build
npm run lint         # ESLint
npm run typecheck    # tsc --noEmit
npm run check:tokens # fails if a raw color appears outside theme.css
npm run check        # lint + typecheck + check:tokens
npm run check:responsive  # 320 to 1920: no sideways scroll, nothing past the edge, no clipped text
node scripts/screenshot.mjs http://localhost:4173/ <outDir> 360 414 768 1024 1280
                     # both need npm run preview running first
```

## Checks to run before calling work done

1. `npm run lint` and `npm run typecheck` pass with no errors.
2. `npm run check:tokens` passes. The same check as a shell one-liner, which exits non-zero on a hit:

   ```sh
   ! grep -rEn --include='*.ts' --include='*.tsx' --include='*.css' \
     '#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(' src --exclude=theme.css
   ```

3. `npm run build` and confirm the landing route ships under 150KB of compressed JavaScript (it ships about 0.7KB today).
4. `npm run check:responsive` passes, and a Lighthouse mobile run stays at 100 / 100 / 100 / 100.

## Performance budget

- Under 150KB compressed JavaScript on the landing route.
- No autoplay video.
- Images in WebP or AVIF with explicit width and height.
- Lazy load everything below the fold.
- Fonts: self-hosted WOFF2, Latin subset, `font-display: swap`, preload only the above-the-fold heading weight.

## Scope and security

- Supabase keys and OpenRouter calls are server side only. They are not part of this front end task. Never put secrets or `VITE_` prefixed keys for them in this code.
- Do not build the app screens yet. Only the landing page.

## Working style

- Mobile first: build at 360px, then scale up.
- Stop after each build step for review.
