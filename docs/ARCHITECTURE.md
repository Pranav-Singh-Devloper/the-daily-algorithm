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

### The Arcade (/games)
`pages/Games.jsx` is the hub (cards from `GAMES` in content.js, progress read from
localStorage). Each game page wraps itself in `components/games/GameShell.jsx` (back link,
title, mute, edition toggle, hint line). The engines in `game/` are plain canvas with no
React inside; the pages own the UI through hooks. One rAF loop each, dt clamped to 1/30 s,
colours read from the CSS vars and re-read when the html class changes (Day/Evening).
`/play` redirects to `/games/paper-plane-post`. The masthead's Rejuvenate button
(`data-testid="rejuvenate-button"`), the Off the Record strip and the footer link to /games. Three games: the plane, the calves,
the matki.

Sound (`game/sfx.js`): everything is synthesized. One small mixing desk (master
compressor, a generated-impulse reverb, a feedback echo; per-sound stereo pan) feeds
instruments (bell partials, kick/snare/clap, dhol dhin/dha, brass stabs, a two-formant
"voice" for hups, moos, caws, barks and crowds, slide whistle, sad trombone) and the game
sounds built from them. `sfx.ambient.start("sky" | "meadow" | "festival")` runs a bed per
game (birds and bells, birdsong turning to crickets as `ambient.set(dusk)` rises, a festival
crowd with a distant dhol); engines stop it on destroy, and mute stops it too.

#### Paper Plane Post (/games/paper-plane-post)
`game/planePost.js`, UI in `pages/games/PaperPlanePost.jsx`. Units scale with height
(`u = H/600`). Plane: gravity 1550u/s², circle hitbox r=12u, a face that blinks, smiles
when it catches ✦ and goes dizzy on a crash. Five `EDITIONS` start at 0/8/18/30/44
columns passed: Morning (clear), Afternoon (googly-eyed ink blots), Evening (sunset +
wind gusts), Night (moon + swaying columns), Special (stars, everything). Each level-up
leaves a breather gap and shows an edition banner. Token bob/scale/rotation depend only
on time and each token's own phase, never on x (that was the old jitter). A feather
gives a 4.5 s shield. Best score in `planeBest`, furthest edition in `planeBestEdition`.

#### Lost & Found (/games/lost-and-found)
`game/calves.js`, UI in `pages/games/LostAndFound.jsx`. Hold and drag to play the bansuri
(`sfx.flute`: held sine with vibrato, pitch quantised to Raag Bhupali by height). Calves
within `hearR = 150u` follow it and sit within 40u of it; otherwise they wander, chase
butterflies, or sleep until the flute plays nearby for 0.9 s. Fences and puddles push them
back; they keep apart from each other. A calf entering the barn pen goes "home" to a slot
and faces its neighbour. Eight `MEADOWS` (3–8 calves, 32–58 s before sunset); stars
by daylight left (>50% = 3, >25% = 2). Troublemakers, all optional per meadow:
`hay` tufts (+2 s when a calf eats one; wanderers drift to them), `river` (water strips are
obstacles like fences, crossed only by `bridges`), `crows` (a swoop every N s along a curve
through a calf; calves within 85u bolt), `pup` (Moti chases the nearest calf, spooks those
within 86u, rests after 4.5 s; play to him for 1.3 s and he naps 5.5 s), `storm` (a cloud
whose rain slows calves to 68%; thunder every 6–8.5 s, warned by a rumble, scatters calves
near it). Calves within `calmR` (0.75·hearR) of the playing flute ignore crows and thunder.
Homecomings within 2.2 s of each other chain (+1 s each). Under 10 s the clock ticks.
The layout transposes on portrait screens; `u`
gets a phone boost (`max(min(W,H)/560, max(W,H)/900)`). Progress in `calvesProgress`.
Calf names come from `CALF_NAMES` (sweets).

#### Matki Phod (/games/matki-phod)
`game/handi.js`, UI in `pages/games/MatkiPhod.jsx`. A Dahi Handi pyramid built one govinda
at a time. World units: x from the centre line, y up from the ground; `u = min(W/360, H/540)`;
one layer `T = 40`. The next govinda swings on a long rope (pivot at −0.7H, flat arc); on
release he keeps `MOMENTUM` (16%) of the rope's tangential speed, so he drifts as he falls
(no guide line: timing is the skill). Landing within `PERFECT` (3) of the shoulders below
snaps him level (Perfect, Bhupali note; 3 in a row returns a life); within `HOLD` (22) he
holds on; further he tips off (−1 of 3 lives).
Physics: the pyramid is a springy chain. `pose()` gives each tier's feet and angle, with
`a_i = θ·(i/(N−1))^p`, so it bends more towards the top. θ is a damped spring
(`springK(N)` softens with height) pushed by wind, by each landing (off-centre distance and
drift), and sagging towards the heavy side. Toppling uses the stacked-blocks rule: at every
level the average of everything above must stay within `TOPPLE` (26) of the govinda below
(`com()`, bend included). Then the chain keeps curving (θ accelerates, `p` grows so the top
folds first) and govindas let go from the top down with the speed they had; fallen ones
bounce, roll, shuffle apart and lie dizzy, and the camera pans down to the pile.
`HANDIS` sit at 4, 8, 13, 19, 26 layers, then every 8 (`handiAt`); reaching one bursts the
matki (shards, makhan, butter on a few heads, dhol). Endless: best height in `handiBest`,
most handis in `handiBestPots`. Draw order: bodies bottom→top, then heads bottom→top.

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
