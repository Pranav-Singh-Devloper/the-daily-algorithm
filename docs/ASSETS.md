# ASSETS.md — asset inventory

## Typography (Google Fonts, CDN)

| Family             | Weights/Styles                      | Used for                    |
| ------------------ | ----------------------------------- | --------------------------- |
| Fraunces           | opsz 9..144; 500/600/700/900 + ital | masthead, display headings, stamp numerals |
| Playfair Display   | 400–900 + italics                   | fallback serif              |
| Newsreader         | opsz 6..72; 400/500/600 + italics   | body copy                   |
| Barlow Condensed   | 500–800                             | kickers, labels, buttons    |
| JetBrains Mono     | 400/500/700                         | folio/meta                  |
| Archivo            | 400–800                             | No BS edition               |
| Tiro Devanagari Sanskrit | 400 + italic                  | invocation, Gita 2.47       |
| Cinzel Decorative  | 700/900                             | legacy fallback only        |

Link lives in `frontend/public/index.html` (preconnect + one stylesheet URL).

## Images (all self-hosted under `frontend/public/`)

| Asset | File | Source |
| ----- | ---- | ------ |
| Portrait | `images/portrait.webp` | owner's background-removed group photo (Dec 2026); centre figure split from the friends with a seeded watershed, 3:4 crop head→wrists, 1200×1600 |
| Share card | `og-image.jpg` | 1200×630; right panel = same cutout in greyscale |
| Project images | `images/projects/*` | screenshots, posters and GIFs from the owner's GitHub READMEs and demo sites |
| Life photos | `images/life/guitar-stage.jpg`, `green-marathon.jpg` | owner's Instagram |
| Résumé | `Pranav_Singh_Resume.pdf` | owner-supplied |
| Social card | `og-image.jpg` | owner-supplied |

Photos are shown in natural colour, no filters. Paths are referenced from
`frontend/src/data/content.js`.

## Peacock feather & bansuri

- `components/krishna/featherArt.js` — "Peacock feather" by javedfrnd (Openclipart),
  **CC0 / public domain**, via https://commons.wikimedia.org/wiki/File:Peacock_feather.svg.
  Rendered in ink (`currentColor`) with only the eye in azure.
- `components/krishna/Bansuri.jsx` — original line drawing for this project.

## Favicon / logo

- `frontend/public/favicon.svg` — original paper-plane mark (ink line-art on paper),
  drawn for this project. Referenced via `%PUBLIC_URL%/favicon.svg`.

## Audio

- `frontend/public/audio/jazz-loop.mp3` — **user-supplied track** ("Relaxing Jazz in
  Corner Coffee Shop…") trimmed to **110 s** starting at 0:25, 112 kbps, with 3 s
  fade-in and 4 s fade-out so the `loop=true` playback breathes. Generated via ffmpeg
  from the uploaded MP3 (originally 190 MB).
- UI: JAZZ toggle w/ animated EQ bars (`components/AmbientAudio.jsx` +
  `.eq-bars` CSS), singleton player in `src/utils/ambient.js`.
- SFX (no files): paper slide / stamp thump synthesized with WebAudio in
  `IntroPress.jsx` + `Achievements.jsx`.

## Icons

- `lucide-react` only (ThemeToggle, AmbientAudio, BottomTabBar, About).
- Ornament glyphs (✦, ★, →, ↑, ☎/✉ in snapshot) are typographic, not emoji.

## Textures (inline SVG data-URIs in `index.css`)

- Paper noise: feTurbulence fractalNoise 140×140 tile.
- Creases & stains: 900×900 SVG — 4 fold lines + 2 diagonals (alpha 0.02–0.05),
  3 stain ellipses; day = ink strokes, night = cream strokes w/ `screen` blend.

## Fonts of the trade — palette quick copy

```
Day:   paper #f9f7f1 · card #ffffff · ink #121212 · soft #5a5a5a · rules #d2cec4 · azure #1a5d8f
Night: paper #101419 · card #161c24 · ink #e8e4d8 · soft #a3adb8 · rules #3a434e · azure #4d84c0
```
