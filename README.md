# The Daily Algorithm — Newspaper-Editorial AI/ML Portfolio

A single-page portfolio for **Pranav Singh** (aspiring AI/ML engineer) designed as a
classic broadsheet newspaper: masthead, dateline, drop caps, photo plates,
classified-ad experience grid, open-source wire, honours gazette and a "Letters to the
Editor" contact desk — narrated by a paper aero-plane that flies the page as you scroll.
Sections run in recruiter order: who he is, where he worked, what he built, what he
fixed upstream, skills, honours, then the person behind it.

## Highlights

- **Paper-plane scroll engine** — organic wander path, banking/yaw in CSS 3D, depth
  cycle that flies the plane in front of and behind content.
- **The Press Run intro** — every load: title card, plane fly-by with whoosh, six-panel
  paper accordion unfolding with lighting sweeps and paper-crinkle sound design.
- **Evening Edition** — full dark-ink theme (persisted).
- **No BS mode** — one toggle strips the theatre into a plain, recruiter-first résumé page.
- **Résumé strip** — download the PDF, or print a three-column one-pager.
- **Contact form** — opens the visitor's mail app with the letter addressed and filled in.
- **Case files** — `/projects/:slug` pages with problem, approach, results and figures.
- **A devotee's touches** — ॥ जय श्री कृष्ण ॥ above the masthead, an ink peacock feather
  (CC0 art) on the portrait, Gita 2.47 with a synthesized bansuri, and a hidden
  easter egg (type "krishna").
- **Ambient jazz** — subtle looping soundtrack (user-supplied track, auto-trimmed 110 s),
  fade-in on first interaction, persisted mute.
- **Fountain-pen nib cursor**, azure **press-progress bar**, and a
  rubber-stamp **"APPROVED FOR HIRING"** on the honours box.

## Stack

| Layer    | Tech                                                        |
| -------- | ----------------------------------------------------------- |
| Frontend | React (CRA + craco), Tailwind, framer-motion, Lenis, sonner  |
| Hosting  | Vercel, static build (no backend)                           |

## Quickstart

```bash
cd frontend && yarn install && yarn start        # :3000 (hot reload)
cd frontend && yarn build                        # static build → frontend/build
```

No environment variables are required.

## Folder Structure

```
/
├── CLAUDE.md                  ← working guide for Claude Code
├── README.md
├── docs/
│   ├── DESIGN.md              ← design system: palette, type, motion catalog
│   ├── ARCHITECTURE.md        ← component map, scroll/plane engines
│   ├── ASSETS.md              ← every asset: fonts, images, audio, icons
│   ├── DEPLOY.md              ← Vercel deploy checklist
│   └── CHANGELOG.md           ← history
└── frontend/                  ← CRA app
    ├── public/                ← favicon, OG image, résumé PDF, images/, audio/
    └── src/
        ├── App.js             ← routes + Lenis + ErrorBoundary + pen cursor
        ├── pages/             ← Home (newspaper), CaseStudy (/projects/:slug)
        ├── components/        ← editorial components (+ krishna/)
        ├── data/content.js    ← ⭐ ALL copy lives here
        └── utils/             ← date, ambient audio, bansuri synth
```

## Documentation

- [DESIGN.md](docs/DESIGN.md) — palette, typography, motion catalog
- [ARCHITECTURE.md](docs/ARCHITECTURE.md) — how the plane flies and the intro unfolds
- [ASSETS.md](docs/ASSETS.md) — asset inventory & sources
- [DEPLOY.md](docs/DEPLOY.md) — deploy checklist
- [CHANGELOG.md](docs/CHANGELOG.md) — everything shipped, dated

## Editing your content

Open [`frontend/src/data/content.js`](frontend/src/data/content.js) — name, links,
highlights, experiences, projects, open-source PRs, achievements, skills, education and
the about copy all live in one file. Case-study URLs are derived from project titles
(`The Tokenizer: …` → `/projects/the-tokenizer`).
