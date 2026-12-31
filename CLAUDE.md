# CLAUDE.md — working guide for Claude Code

This is a newspaper-editorial portfolio for Pranav Singh (AI/ML intern candidate).
Its job: let a recruiter see, fast, why to hire him for AI/ML roles.
Read this file before changing anything; it encodes the non-obvious rules.

## Commands

```bash
cd frontend && yarn start            # dev server :3000 (hot reload, CRA + craco)
cd frontend && yarn build            # static build → frontend/build (Vercel runs this)
cd frontend && yarn add <pkg>        # ONLY yarn, never npm
```

Live at **https://pranav-singh.dev** (Hostinger registration, Vercel nameservers + DNS;
www redirects to the apex in `frontend/vercel.json`).

Static site plus one Vercel function: `frontend/api/letter.js` (POST /api/letter) emails
contact-form letters through Resend. It needs `RESEND_API_KEY` and `CONTACT_TO` (optional
`CONTACT_FROM`) in the Vercel project's environment; without them it answers 503 and the
form opens the visitor's mail app instead. The SPA rewrite in `frontend/vercel.json` skips
`/api/`. `yarn start` doesn't serve /api, so locally the form always takes the mailto path.

## The one file to edit for content

`frontend/src/data/content.js` holds **all** copy: `PERSON`, `HIGHLIGHTS`, `TICKER_ITEMS`,
`NAV_LINKS`, `AT_A_GLANCE`, `EDUCATION`, `EXPERIENCES`, `PROJECTS`, `OPEN_SOURCE`,
`ACHIEVEMENTS`, `SKILLS`, `ABOUT_BODY`, `OFF_THE_RECORD`, `LIFE_PHOTOS`, `SHLOKA`,
`PLAY_HEADLINES` (the plane game's Extras), `GAMES`, `PLANE_EDITIONS`, `MEADOW_NAMES`,
`CALF_NAMES`, `HANDI_NAMES` / `handiName()`, `GAME_HELP` (the Arcade).

- Blue keyword highlights in body copy use `##phrase##` markup (rendered by
  `components/Rich.jsx`).
- Case-study URLs derive from titles via `slugOf()` in content.js: the name before the
  colon, kebab-cased → `/projects/engram`, `/projects/the-tokenizer`. Always import `slugOf`.
- Project case files live in `PROJECTS[i].caseStudy` / `gallery` / `links`; images in
  `public/images/projects/`, life photos in `public/images/life/`.

## Page order (recruiter-first; keep it)

Masthead → About (hero, numbers, featured stories) → Experiences → Projects →
OpenSource ("The Wire") → Skills → Achievements → OffTheRecord (life + Gita 2.47) →
ResumeSnapshot (download/print strip) → Contact. `NAV_LINKS` follows the same order.

## Architecture map

```
frontend/src/
├── App.js                    routes (/ → Home, /projects/:slug → CaseStudy, /games → Games,
│                             /games/paper-plane-post, /games/lost-and-found,
│                             /games/matki-phod; /play redirects),
│                             Lenis singleton (window.__lenis), ErrorBoundary, PenCursor
├── pages/Home.jsx            view switch (No BS vs newspaper), intro, texture, cursor-parallax
├── pages/CaseStudy.jsx       case files from PROJECTS (slugOf), figures, next-project link
├── pages/Games.jsx           The Arcade hub (cards from GAMES, progress from localStorage)
├── pages/games/              PaperPlanePost.jsx (5 editions, HUD, Extras, game-over card),
│                             LostAndFound.jsx (bansuri herding, 8 meadows, stars),
│                             MatkiPhod.jsx (Dahi Handi tower, endless, handis as milestones)
├── components/games/GameShell.jsx   shared frame: back link, title, How to play (ⓘ / i key,
│                             pauses via onHelp), mute, edition toggle
├── components/games/HelpSheet.jsx   "How to play" sheet from GAME_HELP; HelpIcons.jsx draws
│                             one ink icon per game element (ids used in GAME_HELP)
├── game/planePost.js         canvas engine (plane, columns, ✦ tokens, ink blots, editions)
├── game/calves.js            canvas engine (calves, flute, barn, fences, puddles, butterflies,
│                             hay, river + bridges, crows, Moti the pup, monsoon cloud)
├── game/handi.js             canvas engine (govinda pyramid, swing, sway, matki, makhan)
├── game/sfx.js               synth mixing desk (reverb/echo/pan), SFX, ambient beds, bansuri;
│                             Raag Bhupali; mute in localStorage
├── components/
│   ├── PaperPlaneLayer.jsx   ⭐ scroll-driven 3D paper plane + trail (see notes)
│   ├── IntroPress.jsx        "Model to Press" opening: tokens decode → roller inks →
│   │                         nib signs → title FLIPs into the masthead as the sheet
│   │                         lifts (once/session, utils/intro.js)
│   ├── Masthead.jsx          invocation, dateline, title, nav, JAZZ / NIGHT / Rejuvenate
│   │                         (→ /games) / NO BS, ticker
│   ├── About.jsx             hero (name-first) + By-the-Numbers band + portrait + featured
│   ├── Experiences.jsx       classified-ad 2×2 grid (4 cards, opaque bg-card)
│   ├── Projects.jsx          lead + secondary stories, links to case files
│   ├── ProjectLinks.jsx      Source / Live demo / Watch the film buttons
│   ├── OpenSource.jsx        "The Wire": merged | in-review PR columns (OPEN_SOURCE)
│   ├── Skills.jsx            3-column almanac w/ tickboxes
│   ├── Achievements.jsx      gazette box + APPROVED stamp (useInView + thump)
│   ├── OffTheRecord.jsx      2 photos, 4 life items, Gita 2.47 strip + bansuri button
│   ├── ResumeSnapshot.jsx    on screen: download/print strip; full sheet is print-only
│   ├── Contact.jsx           form → POST /api/letter (Resend email); "Delivered" stamp;
│   │                         falls back to mailto when the letterbox isn't connected
│   ├── Footer.jsx            colophon, elsewhere links, back-to-top (lenis)
│   ├── BottomTabBar.jsx      phone nav (useScrollSpy)
│   ├── krishna/              PeacockFeather (+ featherArt.js paths), Bansuri, Invocation
│   │                         (॥ जय श्री कृष्ण ॥), FeatherShower easter egg (type "krishna")
│   ├── Reveal.jsx            Reveal / MaskedLines / SectionHeading primitives
│   ├── Rich.jsx              ##highlight## parser (azure)
│   ├── CountUp.jsx           stat count-up (memoised — deps were a bug once, keep memo!)
│   ├── ThemeToggle.jsx       Evening Edition (html.night + localStorage "edition")
│   ├── AmbientAudio.jsx      jazz toggle UI (singleton in utils/ambient.js)
│   ├── PenCursor.jsx         fountain-pen nib cursor (fine pointers, newspaper only); it
│   │                         sets html.pen-cursor while visible: only then is the native
│   │                         cursor hidden (never hide it globally in CSS)
│   └── ui/sonner.jsx         toaster (only shadcn component kept)
├── data/content.js           ⭐ single source of copy
└── utils/{date.js, ambient.js, bansuri.js, intro.js}   bansuri = synthesized Raag Bhupali, ducks jazz
```

## Redesign preview (private route)

`/<code>` renders `pages/Preview.jsx` (noindex, `html.preview` set). The redesign has its own
sections and case-study page in `src/preview/`, sharing `data/content.js`; edit those, never the
public components, so `/` stays unchanged until the owner approves. Then `src/preview/` replaces the
old sections. The code is `REACT_APP_PREVIEW_CODE` (`frontend/.env.local` and the Vercel project env);
the repo is public, so never write the number in code, docs or commit messages.

Redesign rules (owner + designer feedback): newspaper character, kept light. In: the main page's paper texture,
dateline and big masthead, double rules, ruled boxes, section names, count-ups and reveals, one stamp, the paper plane.
Out: pen cursor, feathers, ticker, opening, extra fonts. Three fonts only: Fraunces headings
(`font-heading`), Newsreader text (`font-body`), Archivo for labels and buttons (`font-sans-np`). Blue
sticky nav bar. Games is its own page (`<preview>/games`), opened by the button beside music and dark mode.
The home page points to it with a blue band (`GamesBanner`). Experience is a card deck: short copy in
`preview/copy.js` (`ROLES`), full text kept for print.

## Non-obvious engineering rules

1. **Masked reveals**: `MaskedLines` animates a child span inside an `overflow-hidden`
   span — the observer MUST sit on the outer (static) span, variants propagate inward.
   Observing the translated child never fires (clipped → ratio 0).
2. **CountUp**: the regex match is memoised via `useMemo([value])`. Putting the match
   object in deps restarts the animation every render (this bug shipped once).
3. **Plane z-ordering**: trail SVG lives at `z-[5]` and the plane has no z-index, so
   both always fly *under* the sections (`z-10`) and never cover text. Keep it that way
   (the owner asked: the plane must not come in front of written text).
4. **Theme**: colors flow through CSS vars (--paper/--ink/--card/--azure/…) mapped in
   `tailwind.config.js` (`ink`, `paper`, `card`, `paper2`, `ink-soft`, `rule-light`,
   `azure`). `--card` must stay an **HSL triplet** (`0 0% 100%`) because the
   `card` color = `hsl(var(--card))`. Night overrides live in `.night { … }`.
5. **Colour discipline**: newspaper + professional. One accent (azure). No extra
   palette for the Krishna touches: the feather and bansuri are `currentColor` ink, only
   the feather's eye uses `var(--azure)`. Photos in natural colour, no filters.
   The portrait is a background-removed cutout on `.portrait-backdrop`.
6. **Devotion, kept light**: Krishna appears in the masthead invocation (no feather on the
   portrait), the Gita 2.47 strip in Off the Record, the footer hint, and the hidden
   "krishna" easter egg. Don't add more sections for it.
7. **Print**: `.print-only` is `display:none` on screen; `@media print` shows it and
   hides everything but `.print-snapshot`, forcing day vars.
8. **craco devServer shim**: `makeDevServerV5Compatible` in craco.config.js is required —
   package.json pins webpack-dev-server 5 (resolutions) and CRA 5 passes v4 options.
9. **Intro hand-off**: IntroPress measures the real `masthead-title` and glides its copy
   onto it; the intro title must keep the masthead's exact classes (`TITLE_CLASS`), and
   the About hero waits on `useIntroReady()`. Replay with `?intro`.
10. **The Arcade** (/games) is reached from the masthead's small Rejuvenate button, the
   Off the Record strip and the footer; the games never sit in the recruiter page flow.
   Engines read theme colours from the CSS vars (re-read on html class change). Plane
   units scale with height (`u = H/600`); calf units with the short side plus a phone
   boost. `window.__ppp`, `window.__calves` and `window.__handi` exist in dev builds only, for play-tests.
   The games' one extra colour is the pink blush `#e7b9b0`; keep it to cheeks.
11. **Sound**: all SFX are synthesized WebAudio (no assets) except the jazz loop.
   Autoplay may be blocked — every sound silently no-ops; jazz waits for interaction.

12. **Phones first, compact** (<640px): long copy folds. `components/PhoneFold.jsx` (head
   always shown, body hidden on phones until tapped; from sm up it is a plain heading +
   body) is used for experiences, skill categories, honours, Off the Record items and the
   contact form; `MoreText` clamps the About lede; Projects renders a separate phone list
   (`projects-phone`) and hides the newspaper layout below sm; the Wire shows 3 merged PRs
   then "Show all"; justified text and the plane's flight line are desktop-only. On phones the plane itself is `position: fixed` at the screen centre (raw scroll, not the spring), placed on the exact path point (no springs, or it leaves its line), under the text, not tappable. When you
   add a section, keep the phone version to headings + one tap. Desktop must not change.
13. **Games on phones**: all three are touch games (tap, or hold & drag). Lost & Found lifts
   the flute 44px above a touch so the thumb doesn't hide it; game fields block long-press
   menus; GameShell stops page bounce and, with `upright`, asks a sideways phone to turn
   (plane, Matki). Arcade cards show `plays` (phone / computer); a game without "phone" is
   marked "Please open on a computer" on touch screens.

## Verification habits

- `cd frontend && yarn build` must compile.
- Screenshot passes: 1440×900 and 390×844, scroll-through first (reveal animations),
  check overflow-x + night mode + the intro + the stamp + a case-study page.
