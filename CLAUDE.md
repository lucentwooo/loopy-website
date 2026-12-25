# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

> The line above is load-bearing: this repo runs **Next.js 16 / React 19**, which has
> breaking changes from older versions. Read the relevant guide in
> `node_modules/next/dist/docs/` before writing Next.js code.

## What this is

Marketing site for **Loopy** (tryloopy.io), a creative agency that makes AI ads for 7 to
9 figure brands. No backend, no database: a static App Router site.

- `/` is the agency homepage, ported from the mockup approved on 25 Dec 2026 (app repo,
  `docs/handoff/2026-12-25-agency-homepage/`). Its copy, sizes, colours and motion are the
  mockup's: change the mockup first, or keep the two in step.
- `/pricing` and `/ad-creative-brief-template` still describe the older self-serve product.
  They build, but `next.config.ts` redirects them, and every other path except `/for/*`,
  `/resources/*` and `/ingest/*`, to `app.tryloopy.io/start`.

## Commands

```bash
npm run dev          # dev server → http://localhost:3000
npm run build        # production build (also the strictest type+lint gate)
npm run lint         # eslint (fails on unused vars/imports)
npx tsc --noEmit     # standalone type check
npm test             # vitest run (one-shot)
npm run test:watch   # vitest watch
npx vitest run lib/assets.test.ts               # single test file
npx vitest run -t "name of the test"            # single test by name
```

Vitest runs in **jsdom** with globals enabled (no per-file `import { describe }`).
The `@/` alias maps to the repo root in both `tsconfig.json` and `vitest.config.ts`.

## Architecture

**The homepage is one folder.** `components/Home/Home.tsx` holds every section in order, with
the copy as data at the top, one `Home.module.css`, `Logo.tsx` (the wordmark, whose o's are
eyes) and `BookCall.tsx` (the button). `app/page.tsx` loads its fonts, Funnel Display and
Funnel Sans. Its colours are local to `.page`, not the `--loopy-*` tokens.

**The homepage motion always ends on the approved picture.** Each line picture is a plain
`<picture>` (`Picture.tsx`) with a WebGL canvas over it (`LineArt.tsx`, `line-gl.ts`) that shows
only while part of the line is drawn. The hero line draws on load and the knot pulls out as you
scroll. The step line runs through the three steps. `Motion.tsx` has the two smaller tools:
`Scrub` sets `--p` from the scroll, `Play` flips `data-play` once. With reduced motion, no
WebGL, or a failed file, the page is the still mockup. `docs/line-art/` has the scripts that
made the picture sizes and the canvas's helper files.

**The older pages** use Nav/Footer with a `page` prop for their links. `app/pricing/page.tsx`
is Nav → Pricing (`standalone`) → Compare → Faq → Footer. The SEO page uses Nav/Faq/Footer
with `page="content"` and its own FAQ items. Each section lives in `components/<Section>/`
with a co-located `.module.css`.

**The older pages' styling is CSS Modules over tokens plus a few shared primitives.** `styles/tokens.css`
holds `--loopy-*` brand primitives feeding semantic aliases whose names and values
follow the mockup's `v2.css` (`--bg`, `--bg-sunken`, `--fg` to `--fg-muted`,
`--border*`, `--accent`, `--pop-coral/mint/violet`, the radius scale), the page layout
tokens (`--wrap`, `--gutter`, `--sec`, `--btn-border`, `--float-shadow`, ...) and the
base reset (`* { margin: 0; padding: 0 }`, block images, bare lists and links, Inter
body at -0.011em). `app/globals.css` holds the primitives more than one section uses:
`.wrap`, `.section`, the type roles `.sh` / `.sub` / `.sec-head`, the pills
(`.pill`, `-primary`, `-outline`, `-sm`, `.ctas`), `.pin`, the angle chips (`.ang` +
`.a-obj/.a-pain/.a-offer/.a-proof/.a-desire`) and the source icons (`.app`, `.tile`,
`.docic`). Section modules reach them with `:global()` (`.pricing :global(.sec-head)`),
mirroring the mockup's selectors so specificity and cascade match. Inter is loaded as
the variable font via `next/font` (the design uses weights like 450, 550, 650). Blue
only on the one primary pill per screen; pop colors only inside illustration cards.
Inline custom properties (`style={{ '--o': '-90px' }}`) are typed by
`types/react-css-vars.d.ts`.

**Images are imported, not linked from `public/`.** The catch-all
redirect catches every path outside `/_next`, so a `/public` file, `app/icon.png` or
`app/opengraph-image` never loads on the live site. The favicon and share card are in
`app/_assets/` and set in `app/layout.tsx`. Give a resized image an explicit `aspect-ratio`
in CSS, or rounding shifts the layout by a sub-pixel. `lib/assets.test.ts` asserts that every
literal image path in `app/`, `components/` and `lib/` exists on disk. `public/landing/`,
`public/creatives/`, `public/app/` and `public/demo/` are left over from earlier landings and
are no longer referenced.

**CTAs are plain links.** `lib/site.ts` exports `CAL_URL` (the 20-minute call: every
homepage button) and `APP_URL` (the self-serve app: Try
it free, Sign in, Start free, Start with 1 / 3 brands; Privacy and Terms live at
`APP_URL/privacy` and `/terms`), plus `SITE_URL`. No embeds, no forms. Plan numbers come
from `lib/billing-catalog.ts` (yearly is 15% off, matching the app's `TERM_DISCOUNT`);
the plan card words in `components/Pricing/Pricing.tsx` match the app's plan cards
word for word. Analytics: PostHog
(`components/PostHog.tsx`, autocapture, proxied through the `/ingest` rewrites in
`next.config.ts`) and GA in the root layout. `lib/analytics.ts` `track()` sends named events to
PostHog; homepage buttons send `book_call_click` with a `placement`.

## Conventions

- **Client vs server:** everything is a server component except
  `components/Home/BookCall.tsx` (click tracking), `components/Home/LineArt.tsx` and
  `Motion.tsx` (motion), `components/Pricing/Pricing.tsx` (monthly / yearly toggle) and
  `components/PostHog.tsx`.
  The phone nav menu and the FAQ are native `<details>`. No animation libraries.
- **Breakpoints:** the homepage has one, 700 (steps stack). The older pages use 1180, 960, 720
  (phone: 16px gutter, 112px section gap, hamburger nav) and 380.
- **Reduced motion:** the base CSS drops transitions under `prefers-reduced-motion`, and the
  homepage shows its finished state with nothing moving.
- **Visual parity:** shoot the production build (`npm run start -- -p 3100`) and the
  mockup full page at 1440 and 390 with reduced motion, and diff them. Page heights
  match exactly. The only differences are picture compression and sub-pixel edges on the two
  headlines that are split into words.
- `legacy/` is the original static HTML/CSS, kept for reference only. Nothing in `app/`
  or `components/` imports from it. Don't wire it into the build.
- Design specs and implementation plans live in `docs/superpowers/`.

## Env

Copy `.env.local.example`. `NEXT_PUBLIC_SITE_URL` overrides the canonical origin
(defaults to https://tryloopy.io). `NEXT_PUBLIC_CAL_LINK` and the `RESEND_*` vars are
legacy scaffolding — booking is now a hard-coded link (`lib/site.ts`) and no email
route handler exists (there is no `app/api/`).
