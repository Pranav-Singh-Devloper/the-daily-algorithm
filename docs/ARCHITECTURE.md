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

### Going to Press (IntroPress)
All typography, ~2.8 s, once per session (`utils/intro.js`, sessionStorage `introSeen`;
`?intro` in the URL replays it). Waits for `document.fonts.ready` (max 700 ms), then:
masthead letters rise out of a 12px blur (38 ms stagger) → double rule draws outward →
azure press bar + 000→100% counter fill (1.3 s). At 1.5 s the title copy FLIPs onto the
real `[data-testid=masthead-title]` rect (measured, translate + scale); at 1.65 s the
paper sheet lifts (`y → -104%`, 0.95 s, ease [.76,0,.24,1]) and `markIntroReady()`
remounts the About hero so it enters as it's uncovered. `html.intro-running` hides the
real title until the hand-off (2.55 s) so the two never double. Scroll and Lenis are
locked meanwhile. Click, tap, key or wheel skips; reduced motion skips entirely.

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
