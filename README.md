# Chrisjsa.github.io

Portfolio of Chris Suárez, senior backend developer. Case studies of private systems, in English and Spanish.
Built with [Astro](https://astro.build) and published by GitHub Pages.

## Run it

Needs Node 24 (`.nvmrc`; Astro 7 needs Node 22.23 or newer).

```bash
npm ci
npm run dev       # http://localhost:4321
npm run build     # static site in dist/
npm run preview   # serve dist/
```

## Where things are

| You want to... | Edit |
|---|---|
| change a case study (text, decisions, results) | `src/content/cases/<en|es>/<slug>.md` (keep both languages in step) |
| change a diagram | `src/components/diagrams/*.astro` (labels for both languages at the top) |
| change home text, navigation, stack, links | `src/i18n.ts` |
| change the look | `src/styles/global.css` |
| change the LinkedIn preview image | `scripts/og-image.svg`, then `node scripts/build-og.mjs` |
| change the work history (Experience page and CV) | `src/data/experience.ts` (public: no phone, address or references) |
| regenerate the CV PDF after a change | `node scripts/build-cv.mjs` (needs Google Chrome; writes `public/Christian-Suarez-CV.pdf` and `-ES.pdf`) |
| turn on the live demo section | `SHOW_LIVE_DEMO` in `src/i18n.ts` (plan: `docs/LIVE_DEMO_PLAN.md`) |

Every push to `main` builds and deploys through `.github/workflows/deploy.yml`.

## Content rules

The case studies describe private code without publishing it: no code, secrets, client data, strategy parameters or
backtest results, and nothing from any employer.
