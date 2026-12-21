# DEPLOY.md

The site is a static React build hosted on Vercel. There is no backend and no
environment variable is required.

## Vercel settings (`frontend/vercel.json`)

- Root directory: `frontend`
- Install: `yarn install` · Build: `yarn build` · Output: `build`
- SPA rewrite: every path → `/index.html` (so `/projects/engram` loads directly)

## Contact form

The "Letters" form opens the visitor's mail app (`mailto:`) with the recipient,
subject and body filled in. To receive form posts without a mail app, wire the form
to a form service (e.g. Formspree or Web3Forms) in `components/Contact.jsx`.

## Pre-deploy checklist

- [ ] `cd frontend && yarn build` compiles
- [ ] `/`, `/projects/engram`, `/projects/the-tokenizer` load (SPA fallback)
- [ ] `/Pranav_Singh_Resume.pdf`, `/audio/jazz-loop.mp3`, `/favicon.svg`, `/og-image.jpg` → 200
- [ ] Screenshots 1440×900 + 390×844, day + night, no overflow-x, no console errors
- [ ] Intro plays & dismisses; stamp, count-up, plane all fire
- [ ] Canonical / OG URLs in `public/index.html` match the production domain
