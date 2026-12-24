# ARCHITECTURE.md

## Runtime shape

```
Browser (CRA dev :3000 / static build on Vercel)
 └── React SPA (react-router: "/" Home, "/projects/:slug" CaseStudy)
      ├── Lenis rAF loop (window.__lenis singleton)
      ├── framer-motion (reveals, plane dynamics, intro, stamp, count-up)
      ├── WebAudio (synth SFX, bansuri phrase, ambient <Audio> singleton)
      └── Contact form → mailto: (no server)
```

## Frontend engines

### PaperPlaneLayer (the signature)
1. **Geometry** — `buildPath(w,h)`: 20 sample points top→bottom, phase advances
   `1.15 + 0.65·sin(i·2.31+0.8)` (irregular wander), amplitude `0.29w ± 0.085w`,
   eased launch from centre; Catmull-Rom converted to cubic Béziers.
2. **Positioning** — CSS `offset-path: path(d)`; `offsetDistance` = spring-smoothed
   `scrollYProgress`; `offsetRotate: auto` gives 2D tangent heading.
3. **3D dynamics** — on every progress change, sample the path element at p±0.002 via
   `getPointAtLength`: curvature → bank (rotateX, ×4200 clamped ±60°), heading dx/sp →
   yaw (rotateY ×-26°). Depth cycle `sin(p·π·3.2+0.8)` drives scale 0.7–1.25, opacity,
   blur 0–2.2px, drop-shadow, and z-index 4 (behind content) ↔ 50 (in front).
   All via motion values — **zero React re-renders while scrolling**.
4. **Trail** — base dashed path (`2 9`) + solid path with `pathLength` bound to the
   same smoothed progress. Trail sits at `z-[5]` (behind sections at `z-10`); the
   plane's z lives on its outer wrapper because `transform: scale()` creates a
   stacking context.
5. **Tap-to-fly** — click → `animate(roll, 360°, 0.95s)` on rotateX + speed-line burst.

### Model to Press (IntroPress)
Four beats, ~3.9 s, once per session (`utils/intro.js`, sessionStorage `introSeen`;
`?intro` replays). Waits for `document.fonts.ready` + the signature font (max 900 ms).
1. **Generate** (0–1.05 s): `> write today's front page` types out; each masthead cell
   shows scrambling azure mono "tokens" until it settles (42 ms stagger) into a hollow
   proof letter (`-webkit-text-stroke`). Cells are sized by the final glyph, so layout
   never shifts.
2. **Ink** (1.1–1.72 s): a solid copy of the title is revealed by `clip-path: inset()`
   behind an ink roller (`ink` motion value 0→1).
3. **Sign** (1.52–2.47 s): "Pranav Singh" (Mrs Saint Delafield, SVG `<text>`) is revealed
   by a moving CSS mask; the fountain-pen nib rides the ink — `traceSignature()` renders
   the text on a canvas and records the mean ink y per column. A small peacock feather
   springs in at the end.
4. **Press**: camera (`cam` scale 1.16→1.11 drift, →1 at 1.7 s) pulls back; at 2.6 s
   the title FLIPs onto the real `masthead-title` rect; at 2.75 s the sheet lifts
   (`sheetY`, the title cancels it via `titleY = fy − sheetY`) and `markIntroReady()`
   remounts the About hero. `html.intro-running` hides the real title until 3.65 s.
Scroll/Lenis locked meanwhile. Click, tap, key or wheel skips; reduced motion skips.

### Paper Plane Post (/play)
`game/planePost.js` is a plain canvas engine with no React inside; `pages/Play.jsx` owns
the UI through hooks (`onScore`, `onExtra`, `onOver`, …). One rAF loop, dt clamped to
1/30 s; units scale with height (`u = H/600`). Plane: gravity 1550u/s², flap −440u/s,
circle hitbox r=12u. Columns (76u wide) get harder per column passed: speed 188→335u/s,
gap 218→152u, spacing 312→236u. ✦ tokens sit in ~72% of gaps and 45% of the spaces
between; ink blots (from column 6, 26%) bob in the gap; a feather every 11–16 columns
gives a 4.5 s shield (passes through columns, pops blots). Pauses on blur or hidden tab.
Colours come from the CSS vars, so it follows Day/Evening.

### Sound design (all synthesized, zero assets)
- `playLift()` in IntroPress: soft paper slide as the sheet lifts (0.8 s noise buffer,
  lowpass 700→2400→500 Hz). Usually silent on a first visit (autoplay policy).
- `thump()` in Achievements for the stamp.
- Ambient jazz: `utils/ambient.js` singleton `<Audio src="/audio/jazz-loop.mp3" loop>`,
  volume fades (0→0.14 over 1.5s), starts on first pointer/key/wheel/touch (autoplay
  policy), preference persisted (`localStorage.ambient`).

### Theming
CSS vars in `:root` / `.night` (html class toggled by ThemeToggle, persisted
`localStorage.edition`). Tailwind maps: `ink, paper, card, paper2, ink-soft,
rule-light, azure` → vars. `--card` must remain an HSL triplet (shadcn maps
`card: hsl(var(--card))`). Print CSS forces day values and shows only
`.print-snapshot` (hidden on screen via `.print-only`).

### View switch
`Home` reads `localStorage.view`; `"nobs"` renders the plain `NoBS` portfolio
(same content data), anything else renders the newspaper. The ambient audio singleton
lives in `utils/ambient.js` so the soundtrack survives the switch.

### Krishna touches (`components/krishna/`)
- `PeacockFeather` renders CC0 feather paths (`featherArt.js`) rotated upright; ink
  layers at different opacities, eye in `var(--azure)`.
- `FeatherShower` listens for the typed word "krishna" (or `callKrishna()` from the
  invocation/footer): feathers drift down while `utils/bansuri.js` plays a short
  Raag Bhupali phrase (ducks the jazz, restores it after).

## Data flow for content edits

`content.js` → every section component → case-study slugs derived from titles.
No CMS, no DB writes for content.

## Verification checklist (pre-deploy)

1. `yarn build` compiles; `/audio/jazz-loop.mp3`, `/Pranav_Singh_Resume.pdf`,
   `/projects/engram` (SPA fallback) and `/favicon.svg` return 200.
2. Screenshots 1440×900 + 390×844, scroll-through (reveals), check: intro plays &
   dismisses, plane + trail z-order, stamp, night mode, No BS switch, no
   overflow-x, no console errors.
