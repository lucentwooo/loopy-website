# Loopy — Landing Page

Marketing site for **Loopy** (tryloopy.io), a creative agency that makes AI ads for 7 to 9
figure brands. See `CLAUDE.md` for how it is put together.

## Stack

- **Next.js** (App Router) + **TypeScript**
- **CSS Modules** over a shared design-token layer (`styles/tokens.css`)
- **Funnel Display** and **Funnel Sans** on the homepage, **Inter** elsewhere, via `next/font`
- **Vitest** + React Testing Library for logic/behavior tests
- Static deploy on **Vercel** (no backend)

## Develop

```bash
npm install
npm run dev      # http://localhost:3000
```

## Verify

```bash
npm run lint     # fails on unused vars/imports
npx tsc --noEmit
npm test
npm run build
```

## Structure

```
app/                 # App Router entry (layout, page, globals)
components/          # one folder per section + ui/ primitives; co-located CSS Modules
styles/tokens.css    # design system: color, type, spacing, motion (source of truth)
public/              # logo, favicon, demo image
legacy/              # original static HTML/CSS, kept for reference
docs/superpowers/    # design spec + this plan
```

## Notes

- `legacy/` is reference only; nothing in the app imports from it.
