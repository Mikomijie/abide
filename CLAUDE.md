# Abide

Front end for Abide, a faith learning companion for The Waterbrook Church discipleship classes. It is built for Nigeria and West Africa, so it has to run well on cheap Android phones on weak data.

Stack: React, Vite, TypeScript, Tailwind CSS v4, deployed on Vercel. React renders the landing page to static HTML at build time (`src/entry-server.tsx`, `scripts/prerender.mjs`, which also inlines the CSS). The browser gets no React: `src/client.ts` (about 1KB) adds the scroll reveals and the hero demo's pause button, and lazy loads `src/demos.ts` (about 2KB), which runs the interactive demos in `src/components/Demos.tsx`. In dev, `src/dev-render.tsx` renders the page client side instead. Keep it that way for the landing route: interactivity there goes in `client.ts`, not in component state or hooks.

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
npm run check:emoji   # fails on an emoji in the source or seed (lint runs it too)
npm run check        # lint + typecheck + check:tokens
npm run check:responsive  # landing, 320 to 1920: no sideways scroll, nothing past the edge, no clipped text
npm run check:app         # every /app screen with mocked Supabase, 360 to 1280 (builds itself)
npm run check:demos       # every landing demo by touch, mouse and keyboard, plus contrast
npm run seed              # rewrite supabase/seed_demo.sql, demo-files/ and the language list in DEMO.md
npm run test:questions    # the ten tricky questions, answered without AI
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

- Supabase: the app reads `VITE_SUPABASE_URL` and `VITE_SUPABASE_KEY` (the **publishable** key) from `.env.local`, which is git-ignored. The publishable key is meant for browsers; Row Level Security in `supabase/schema.sql` protects the data. Never put the secret / service_role key, or any OpenRouter key, in this front end. OpenRouter calls stay server side.
- Database changes go in `supabase/schema.sql` (run by hand in the Supabase SQL editor).

## The /app area

- Separate Vite entry (`app/index.html`, `src/app/`), a client-side React app. Vercel rewrites `/app/*` to it; `vite.config.ts` does the same in dev and preview.
- Server functions live in `api/` (Vercel format) with shared code in `server/`. `npm run dev` runs them too, through a small Vite plugin. They read `OPENROUTER_API_KEY`, `OPENROUTER_MODEL` and `OPENROUTER_VISION_MODEL` from `.env.local`, act as the signed-in person, and every AI reply is checked against a schema.
- Routes: `/app/login`, `/app/signup` (role picker), `/app/signup/leader`, `/app/signup/student`, `/app` (facilitator dashboard or student home by role), `/app/class/:id` and `/app/lesson/:id`. Leaders get the check in list with `/teaching`, `/lessons` and `/questions`, and the lesson review. Students (`src/app/student/`) get the class page with `/review`, and the lesson with `/quiz`.
- Students can read and write without network: `useLoad(..., { keep: true })` keeps the last copy, `send()` in `src/app/saved.ts` queues writes, and `public/app-sw.js` keeps the app's files. Everything saved is cleared at sign out.
- Private things stay private: leaders never see try it answers or unsent questions. The database enforces it.
- Keep it light on data: select only needed columns, no realtime subscriptions or polling, refresh on demand.
- `npm run check:app` builds the app against a fake Supabase, mocks its responses in the browser, and checks every screen at 360 to 1280.

## Working style

- Mobile first: build at 360px, then scale up.
- Stop after each build step for review.
