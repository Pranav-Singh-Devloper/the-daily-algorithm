# CHANGELOG

All notable changes, newest first.



## v32 — Own domain: pranav-singh.dev

- Bought at Hostinger; nameservers point to Vercel (ns1/ns2.vercel-dns.com), so DNS is managed in Vercel (`vercel dns ls pranav-singh.dev`).
- `www.pranav-singh.dev` redirects permanently to the apex (`vercel.json` host redirect).
- Canonical, og:url, og:image and twitter:image now use https://pranav-singh.dev/ (they pointed at an old pranavsingh-dev.vercel.app address).
## v31 — Phone plane back on its line, under the text

- Phones: the plane's x and heading are the exact path point again (the v30 springs let it slide off its line).
- The plane no longer sits in front of the copy on phones; like desktop it flies under the sections. Removed the dead depth z-index toggle (it never applied on a plain div).
## v30 — Phone paper plane stays centred

- Phones: the background plane is now `position: fixed` and its height on screen is set from the raw scroll, so it holds the screen's vertical centre even through fast flings and down to the footer. (The old 0.72 scale sat on a 0×0 wrapper and shrank the whole path, so the plane crept up the screen.)
- Sideways drift and heading are sprung; phone swings are longer and gentler (520px per swing, narrower).
- On phones the plane stays in front of the cards as a light watermark and is no longer tappable, so it can't steal taps from links. Desktop unchanged.

## v29 — 2026-12-30
- A real contact form: letters POST to a Vercel function (`api/letter.js`) that emails
  them through Resend with Reply-To set to the sender. Field checks, a hidden honeypot,
  a too-fast-to-be-human check and a per-address rate limit; HTML is escaped. A
  "Delivered" stamp confirms; if the letterbox isn't connected or the network fails, the
  visitor's mail app opens with the letter instead.

## v28 — 2026-12-30
- Mobile, compact: the phone page is about half as long (≈14,900 → ≈7,400 px). Experiences,
  projects, skills, honours, Off the Record and the contact form fold behind one tap;
  the lede shows three lines; the Wire shows three PRs then "Show all"; featured stories
  move to Projects on phones. Text is ragged-right on phones, the flight line no longer
  crosses the copy, and the footer hint says "tap the feather" on touch screens.
- Games on phones: the flute sits above your finger, no long-press menus or page bounce,
  sideways phones are asked to turn upright for the tall games, the How-to-play sheet drops
  keyboard hints on touch, and each Arcade card shows where it plays (all three: phone and
  computer).

## v27 — 2026-12-25
- Every game has a "How to play" sheet (ⓘ in the header, or the i key): the story, the
  controls as key caps, every element with a little ink drawing, and tips. Opening it
  pauses the game and holds back the game's keys; Esc closes it.

## v26 — 2026-12-25
- The Lost & Found card in the Arcade wears a round azure rubber stamp, "Pranav's
  Favourite" (`fav: true` in GAMES; `FavStamp` in Games.jsx).

## v25 — 2026-12-24
- Lost & Found is harder and busier: eight meadows (new: River Crossing, Crow Corner,
  Moti's Mischief, Monsoon Round-up), shorter days and stricter stars. New things in the
  field: hay tufts (+2 s), a river with bridges, swooping crows, Moti the puppy (play to
  him and he naps), a grumpy monsoon cloud whose thunder scatters the herd, homecoming
  chains and a ticking clock. Calves near the music stay brave.
- Much bigger sound in every game: a mixing desk with reverb, echo and stereo, plus
  crowds, brass fanfares, dhol, slide whistles, a sad trombone, moos, barks, caws, thunder
  and an ambient bed per game (birds, meadow to crickets, festival crowd).

## v24 — 2026-12-24
- Matki Phod: harder, but fair. No drop guide; the govinda keeps some of the swing's
  momentum; a tighter Perfect. The pyramid is now a springy, bending chain that wobbles
  with every landing and wind, and topples by the stacked-blocks rule; it curves over, the
  govindas let go from the top, bounce and lie dizzy. Swing speed unchanged.
- Cursor fix: the native cursor was hidden on every page while the pen cursor only exists
  on the newspaper page, and the intro sat above the pen. Now the native cursor is hidden
  only while the pen is on screen (html.pen-cursor), the pen sits above everything, and it
  hands back the cursor when the pointer leaves the window.

## v23 — 2026-12-24
- New game in the Arcade, Matki Phod: a cute Dahi Handi tower. Drop the swinging govinda
  onto the shoulders below, line them up for Perfects, keep the pyramid straight, and climb
  to each matki (4, 8, 13, 19, 26 layers, then higher) to break it for the makhan.
- Plane cover art in the Arcade now matches the plane's new face.

## v22 — 2026-12-24
- The Arcade at /games, reached from a blue Rejuvenate button in the masthead (and the
  Off the Record strip and footer). /play now redirects to the plane game.
- Paper Plane Post is cuter and longer: the plane has a face, ink blots have googly eyes,
  clouds sleep, the sun smiles; five editions (Morning to Special) with banners, wind
  gusts and swaying columns. ✦ tokens no longer jitter.
- New game, Lost & Found: play the bansuri and lead the lost calves home before sunset,
  across five meadows with fences, puddles, sleepy calves and butterflies.

## v21 — 2026-12-24
- Puzzle Corner: "Paper Plane Post" at /play. Fly the paper plane between newspaper
  columns, catch ✦ tokens (each one plays the next note of Raag Bhupali), dodge ink
  blots; every 5 ✦ prints an Extra about Pranav (`PLAY_HEADLINES`); a rare peacock
  feather gives a 4.5 s shield. Best score saved; "Hire the pilot" goes to /#letters.
  Linked from Off the Record and the footer. Deep links (/#letters, /play) skip the intro.

## v20 — 2026-12-24
- Opening rebuilt as "Model to Press": a prompt types, the masthead decodes from
  scrambled tokens into hollow proofs, an ink roller prints it, the fountain-pen nib
  signs "Pranav Singh" with a feather flourish, then the camera pulls back and the title
  glides into the masthead as the sheet lifts. Adds the Mrs Saint Delafield font.

## v19 — 2026-12-23
- New opening, "Going to Press": letters sharpen out of an ink blur, double rule and press
  bar fill, then the title glides into the masthead as the sheet lifts and the hero rises.
  ~2.8 s (was 3.4 s), once per session, skippable by click/tap/key/scroll; replaces the
  six-panel fold + plane intro (IntroUnfold).
- New portrait from a sharper background-removed photo; share card (og-image) updated.

## v18 — 2026-12-21
- Recruiter-first order: Experience → Projects → Open Source → Skills → Honours → Off the Record.
  Page length cut from ~11.6 to ~8.5 screens (pull quote removed, essay trimmed, project
  cards compacted, Thought for the Day folded into Off the Record, résumé sheet print-only).
- Krishna touches toned down to ink: CC0 engraved peacock feather, ink bansuri,
  invocation ॥ जय श्री कृष्ण ॥, easter egg on "krishna"; gold/peacock colours removed.
- Band facts: The Deadlocks (college band), Saarang (college music club).
- Removed template leftovers: Emergent script/overlay/visual-edits/health-check, FastAPI
  backend (Emergent email proxy), 45 unused UI components, ~25 unused packages, agent
  test/memory files. Contact form now uses mailto.

## v17 — 2026-12-21
- Real content from GitHub, LinkedIn, Instagram and the résumé; case-study pages;
  "The Wire" open-source section; new portrait; Off the Record; Krishna theme.

- ## v16.1 — 2026-11-04
- Cursor slimmed to just the fountain-pen nib (no barrel), same press/ripple/hover manners.

## v16 — 2026-11-04
- Fountain-pen cursor (nib at pointer, ink ripple on click, lift on interactive, fine-pointer only).
- Azure press-progress bar fixed at top, spring-smoothed.
- Pull-quote break between Experiences and Projects.
- "APPROVED — FOR HIRING" rubber stamp on honours box with thump sound.
- Placeholder case-study pages at `/projects/:slug` (engram, nexus, movie), linked from project titles.
- Fixed missing React import in Home (ErrorBoundary caught it).

## v15 — 2026-11-04
- Ambient jazz: uploaded track trimmed to a 110 s loop (fades, 112 kbps), site-wide at volume 0.14,
  starts on first interaction, JAZZ toggle with EQ-bars indicator in both editions, persisted.

## v14 — 2026-11-04
- Night portrait fixed: screen blend instead of invert — photo's black background melts into the card.

## v13 — 2026-11-04
- "The Press Run" intro: title lockup, 6-panel paper accordion with lighting sweeps, plane fly-by,
  3-layer synthesized sound (whoosh/crinkles/thump), click-to-skip, reduced-motion skip.
- Fixed StrictMode timer bug that left the intro overlay stuck.

## v12 — 2026-11-04
- Real portrait wired into the front page (halftone plate, object-top framing, FIG 1.1 caption).

## v11 — 2026-11-04
- Night clarity: honours `bg-[#FFFFFF]` → `bg-card`; `--card` moved to HSL triplets so shadcn's
  `hsl(var(--card))` resolves; opaque experience cards; night texture 0.55→0.35, sheen softened;
  `--ink-soft` brightened.

## v10 — 2026-11-04
- Night parity for readability fixes: theme-aware trail opacity, theme-aware intro panels.

## v9 — 2026-11-04
- Texture + sheen moved behind content (z-0/z-1); plane trail moved behind cards (z-[5], 0.5).

## v8 — 2026-11-04
- Hero headline is "PRANAV SINGH"; No BS tooltip; "Press Run" intro v1 (unfold + whoosh);
  aged-paper cursor-reactive texture. Fixed stuck-overlay StrictMode bug.

## v7 — 2026-11-04
- No BS mode: plain recruiter-first portfolio view, persisted, day/night aware.

## v6.1 — 2026-11-04
- Fixed count-up restart loop (unstable effect deps).

## v6 — 2026-11-04
- Evening Edition: full dark theme via CSS vars, night-press photos, persisted.

## v5 — 2026-11-04
- Azure blue accent (red and teal rejected by user); Résumé Snapshot (print-only);
  live contact form via FastAPI + managed Resend.

## v4 — 2026-11-04
- Pine accent; Fraunces typography; interactive hover language; count-up stats.

## v3 — 2026-11-04
- Cinematic take-off + tap-to-fly barrel roll; recruiter "By the Numbers" band;
  azure-free monochrome era ends.

## v2 — 2026-11-04
- Real resume data merged from user PDFs (Slay Health, MA Studio, Engram, Nexus, achievements).

## v1 — 2026-11-04
- First edition: newspaper design system, paper-plane scroll engine, all sections,
  marquee, masked reveals, parallax portrait, mailto contact.
