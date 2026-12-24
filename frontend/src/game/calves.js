/* Lost & Found — the engine. Little calves have wandered off across the meadow.
   Hold (mouse or finger) to play the bansuri: every calf that hears it trots after the
   music. Lead them all into the cowshed before the sun sets. The flute's pitch follows
   your height on the field, so herding plays Raag Bhupali.
   Later meadows add fences, puddles, sleepy calves (play near them to wake them) and
   butterflies (calves chase them when no music is near). Pure canvas, no React inside.
   Layouts are written for a landscape field; on a portrait screen they're transposed. */
import { sfx, SA, BHUPALI } from "@/game/sfx";

const TAU = Math.PI * 2;
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* x, y, w, h as fractions of the (landscape) field; puddles are [x, y, r].
   river: a vertical stream { x, w, bridges: [[y, h]] }; crows: seconds between swoops;
   pup: Moti the puppy; storm: a monsoon cloud; hay: tufts worth +2 s. */
export const MEADOWS = [
  { calves: 3, time: 32, barn: [0.86, 0.5], fences: [], puddles: [], sleepy: 0, butterflies: 0, hay: 1 },
  {
    calves: 4,
    time: 36,
    barn: [0.86, 0.5],
    fences: [
      [0.52, 0, 0.022, 0.36],
      [0.52, 0.64, 0.022, 0.36],
    ],
    puddles: [],
    sleepy: 0,
    butterflies: 0,
    hay: 1,
  },
  {
    calves: 5,
    time: 40,
    barn: [0.86, 0.26],
    fences: [[0.64, 0, 0.022, 0.52]],
    puddles: [
      [0.4, 0.66, 0.085],
      [0.66, 0.8, 0.065],
    ],
    sleepy: 1,
    butterflies: 0,
    hay: 1,
  },
  {
    calves: 5,
    time: 40,
    barn: [0.86, 0.72],
    fences: [],
    river: { x: 0.6, w: 0.08, bridges: [[0.26, 0.15]] },
    puddles: [[0.3, 0.72, 0.06]],
    sleepy: 1,
    butterflies: 0,
    hay: 2,
  },
  {
    calves: 6,
    time: 44,
    barn: [0.86, 0.74],
    fences: [
      [0.36, 0.32, 0.022, 0.68],
      [0.62, 0, 0.022, 0.6],
    ],
    puddles: [[0.5, 0.18, 0.06]],
    sleepy: 1,
    butterflies: 3,
    hay: 1,
  },
  {
    calves: 6,
    time: 46,
    barn: [0.86, 0.3],
    fences: [
      [0.42, 0.42, 0.022, 0.58],
      [0.66, 0, 0.022, 0.46],
    ],
    puddles: [[0.24, 0.26, 0.055]],
    sleepy: 1,
    butterflies: 0,
    crows: 5,
    hay: 2,
  },
  {
    calves: 7,
    time: 50,
    barn: [0.86, 0.5],
    fences: [
      [0.34, 0, 0.022, 0.4],
      [0.6, 0.6, 0.022, 0.4],
    ],
    puddles: [[0.47, 0.8, 0.06]],
    sleepy: 1,
    butterflies: 1,
    pup: true,
    hay: 2,
  },
  {
    calves: 8,
    time: 58,
    barn: [0.86, 0.5],
    fences: [[0.32, 0.22, 0.022, 0.5]],
    river: { x: 0.62, w: 0.07, bridges: [[0.12, 0.14], [0.74, 0.14]] },
    puddles: [[0.46, 0.86, 0.06]],
    sleepy: 2,
    butterflies: 0,
    crows: 7,
    pup: true,
    storm: true,
    hay: 3,
  },
];

function readColors() {
  const cs = getComputedStyle(document.documentElement);
  const v = (n) => cs.getPropertyValue(n).trim();
  return {
    paper: v("--paper") || "#f9f7f1",
    paper2: v("--paper-2") || "#f3efe6",
    card: `hsl(${v("--card") || "0 0% 100%"})`,
    ink: v("--ink") || "#121212",
    soft: v("--ink-soft") || "#5a5a5a",
    rule: v("--rule-light") || "#d2cec4",
    azure: v("--azure") || "#1a5d8f",
  };
}

export function createMeadow(canvas, hooks = {}) {
  const ctx = canvas.getContext("2d");
  let W = 0;
  let H = 0;
  let u = 1;
  let dpr = 1;
  let portrait = false;
  let C = readColors();

  const s = {
    phase: "intro", // intro | play | won | lost | paused
    level: 0,
    t: 0,
    time: 0,
    left: 0,
    calves: [],
    fences: [],
    puddles: [],
    barn: null,
    flies: [],
    parts: [],
    decor: [],
    flute: { on: false, x: 0, y: 0, note: -1, noteT: 0 },
    home: 0,
    names: [],
    water: [], // river segments (obstacles)
    bridges: [],
    hay: [],
    crows: [],
    crowT: 0,
    pup: null,
    storm: null,
    flash: 0,
    chain: 0,
    lastHome: -9,
    tickAt: 0,
  };

  /* ---------- layout ---------- */
  const P = (nx, ny) => (portrait ? [ny * W, nx * H] : [nx * W, ny * H]);
  const R = ([x, y, w, h]) => (portrait ? { x: y * W, y: x * H, w: h * W, h: w * H } : { x: x * W, y: y * H, w: w * W, h: h * H });
  const calfR = () => 17 * u;
  const topY = () => Math.max(calfR() * 1.6, 58 + calfR() * 0.7); // keep clear of the HUD
  const hearR = () => 150 * u;
  const calmR = () => hearR() * 0.75; // calves this close to the music don't spook
  const panOf = (x) => clamp((x / W) * 2 - 1, -1, 1) * 0.7;

  function layout() {
    const L = MEADOWS[s.level];
    const [bx, by] = P(L.barn[0], L.barn[1]);
    const bw = (portrait ? 0.34 : 0.18) * W;
    const bh = (portrait ? 0.15 : 0.34) * H;
    s.barn = { x: bx - bw / 2, y: by - bh / 2, w: bw, h: bh };
    s.fences = L.fences.map(R);
    s.water = [];
    s.bridges = [];
    if (L.river) {
      const { x, w, bridges } = L.river;
      let y0 = -0.05;
      for (const [by, bh] of [...bridges].sort((a, b) => a[0] - b[0])) {
        s.water.push(R([x, y0, w, by - y0]));
        s.bridges.push(R([x - 0.012, by, w + 0.024, bh]));
        y0 = by + bh;
      }
      s.water.push(R([x, y0, w, 1.1 - y0]));
    }
    s.puddles = L.puddles.map(([x, y, r]) => {
      const [px, py] = P(x, y);
      return { x: px, y: py, r: r * Math.min(W, H) * 1.6 };
    });
    // decoration: grass tufts and flowers, kept off the barn
    s.decor = [];
    for (let i = 0; i < 46; i++) {
      const x = rnd(0.02, 0.98) * W;
      const y = rnd(0.04, 0.98) * H;
      if (y < 62 && (x < W * 0.4 || x > W * 0.8)) continue; // the HUD corners
      if (x > s.barn.x - 20 * u && x < s.barn.x + s.barn.w + 20 * u && y > s.barn.y - 40 * u && y < s.barn.y + s.barn.h + 20 * u) continue;
      if (s.water.some((f) => x > f.x - 8 * u && x < f.x + f.w + 8 * u && y > f.y && y < f.y + f.h)) continue;
      s.decor.push({ x, y, kind: Math.random() < 0.28 ? "flower" : "grass", k: rnd(0.7, 1.2), ph: rnd(0, TAU) });
    }
  }

  function blocked(x, y, r) {
    for (const f of s.fences) if (x + r > f.x && x - r < f.x + f.w && y + r > f.y && y - r < f.y + f.h) return true;
    for (const f of s.water) if (x + r > f.x && x - r < f.x + f.w && y + r > f.y && y - r < f.y + f.h) return true;
    for (const p of s.puddles) if ((x - p.x) ** 2 + (y - p.y) ** 2 < (p.r + r) ** 2) return true;
    const b = s.barn;
    if (x + r > b.x - 30 * u && x - r < b.x + b.w + 30 * u && y + r > b.y - 30 * u && y - r < b.y + b.h + 30 * u) return true;
    return false;
  }

  function spawn() {
    const L = MEADOWS[s.level];
    const r = calfR();
    s.calves = [];
    const names = [...(hooks.names || ["Laddoo"])].sort(() => Math.random() - 0.5);
    for (let i = 0; i < L.calves; i++) {
      let x;
      let y;
      let tries = 0;
      do {
        const [nx, ny] = portrait ? [rnd(0.12, 0.46), rnd(0.1, 0.9)] : [rnd(0.05, 0.46), rnd(0.12, 0.9)];
        [x, y] = P(nx, ny);
        tries++;
      } while ((blocked(x, y, r * 1.6) || s.calves.some((c) => (c.x - x) ** 2 + (c.y - y) ** 2 < (r * 3) ** 2)) && tries < 80);
      s.calves.push({
        x,
        y,
        vx: 0,
        vy: 0,
        face: Math.random() < 0.5 ? 1 : -1,
        mode: i < L.sleepy ? "sleep" : "wander",
        wake: 0,
        wt: null,
        pause: rnd(0, 2),
        walk: rnd(0, TAU),
        spots: Array.from({ length: 3 }, () => [rnd(-0.6, 0.5), rnd(-0.35, 0.3), rnd(0.18, 0.32)]),
        name: names[i % names.length],
        blink: rnd(1, 4),
        happy: 0,
        heartT: rnd(0, 1),
        slot: -1,
        k: rnd(0.92, 1.06),
      });
    }
    // hay tufts: anywhere a calf could reach before the barn
    s.hay = [];
    for (let i = 0; i < (L.hay || 0); i++) {
      let x;
      let y;
      let tries = 0;
      do {
        [x, y] = P(rnd(0.1, 0.72), rnd(0.14, 0.88));
        tries++;
      } while ((blocked(x, y, r * 1.8) || s.hay.some((h) => (h.x - x) ** 2 + (h.y - y) ** 2 < (r * 6) ** 2)) && tries < 80);
      s.hay.push({ x, y, ph: rnd(0, TAU) });
    }
    s.crows = [];
    s.crowT = L.crows ? L.crows * 0.6 : 0;
    s.pup = null;
    if (L.pup) {
      let x;
      let y;
      let tries = 0;
      do {
        [x, y] = P(rnd(0.3, 0.55), rnd(0.2, 0.8));
        tries++;
      } while ((blocked(x, y, r * 1.6) || s.calves.some((c) => (c.x - x) ** 2 + (c.y - y) ** 2 < (r * 5) ** 2)) && tries < 80);
      s.pup = { x, y, vx: 0, vy: 0, face: 1, walk: 0, nap: 2.5, calm: 0, chase: 0, rest: 0, barkT: 1, target: null };
    }
    s.storm = L.storm ? { x: W * 0.2, y: H * rnd(0.35, 0.6), dir: 1, boom: 6, rain: [] } : null;
    s.flash = 0;
    s.chain = 0;
    s.lastHome = -9;
    s.tickAt = 10;
    s.flies = Array.from({ length: L.butterflies }, () => {
      const [x, y] = P(rnd(0.15, 0.7), rnd(0.15, 0.85));
      return { x, y, vx: 0, vy: 0, ph: rnd(0, TAU), tx: x, ty: y };
    });
    s.home = 0;
    hooks.onHome?.(0, L.calves, null);
  }

  function load(level) {
    s.level = clamp(level, 0, MEADOWS.length - 1);
    s.phase = "intro";
    s.time = MEADOWS[s.level].time;
    s.left = s.time;
    s.parts = [];
    layout();
    spawn();
    hooks.onTime?.(1);
  }

  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    const pw = W;
    const ph = H;
    W = Math.max(1, r.width);
    H = Math.max(1, r.height);
    portrait = H > W * 1.05;
    u = Math.max(Math.min(W, H) / 560, Math.max(W, H) / 900); // phones: a little bigger
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    if (pw && ph && s.calves.length) {
      // keep calves where they were, proportionally
      for (const c of [...s.calves, ...s.hay, ...(s.pup ? [s.pup] : []), ...(s.storm ? [s.storm] : [])]) {
        c.x *= W / pw;
        c.y *= H / ph;
      }
      layout();
    }
  }

  /* ---------- input ---------- */
  function noteFor(y) {
    const f = 1 - clamp(y / H, 0, 1);
    return Math.min(BHUPALI.length - 1, Math.floor(f * BHUPALI.length));
  }
  function setFlute(x, y, on) {
    const f = s.flute;
    f.x = x;
    f.y = y;
    if (on && s.phase === "paused") {
      s.phase = "play";
      hooks.onResume?.();
    }
    const can = s.phase === "play" || s.phase === "intro";
    if (on && can) {
      const n = noteFor(y);
      if (!f.on) sfx.flute.start(SA * 0.5 * BHUPALI[n]);
      else sfx.flute.set(SA * 0.5 * BHUPALI[n]);
      f.note = n;
      f.on = true;
    } else if (!on && f.on) {
      f.on = false;
      sfx.flute.stop();
    }
  }

  /* ---------- particles ---------- */
  const heart = (x, y, big = false) =>
    s.parts.push({ kind: "heart", x, y, vx: rnd(-14, 14) * u, vy: -46 * u, life: big ? 1.3 : 0.95, t: 0, r: (big ? rnd(6, 8) : rnd(4, 5.5)) * u });
  const note = (x, y) =>
    s.parts.push({ kind: "note", x, y, vx: rnd(-10, 10) * u, vy: -55 * u, life: 1.1, t: 0, r: rnd(7, 10) * u, glyph: Math.random() < 0.5 ? "♪" : "♫", ph: rnd(0, TAU) });
  const text = (x, y, str, big = false) => s.parts.push({ kind: "text", x, y, vx: 0, vy: -36 * u, life: big ? 1.8 : 1.4, t: 0, str, big });
  const straw = (x, y) =>
    s.parts.push({ kind: "straw", x, y, vx: rnd(-50, 50) * u, vy: rnd(-70, -20) * u, life: 0.7, t: 0, r: rnd(4, 7) * u, ph: rnd(0, TAU) });

  /* ---------- helpers for the troublemakers ---------- */
  function addTime(n) {
    s.left = Math.min(s.time, s.left + n);
    s.tickAt = Math.min(10, Math.floor(s.left));
    hooks.onTime?.(s.left / s.time);
  }
  let scareSnd = 0;
  function spook(c, fx, fy, dur) {
    if (c.mode === "home" || c.mode === "sleep") return;
    const dx = c.x - fx;
    const dy = c.y - fy;
    const d = Math.hypot(dx, dy) || 1;
    if (!(c.scare > 0)) {
      text(c.x, c.y - calfR() * 2, "!");
      if (scareSnd <= 0) {
        sfx.scare(panOf(c.x));
        scareSnd = 0.35;
      }
    }
    c.scare = Math.max(c.scare || 0, dur);
    c.sx = dx / d;
    c.sy = dy / d;
  }
  const calmed = (c) => s.flute.on && Math.hypot(s.flute.x - c.x, s.flute.y - c.y) < calmR();
  // fences, the river and puddles push back
  function pushOut(o, r) {
    for (const fe of [...s.fences, ...s.water]) {
      const nx = clamp(o.x, fe.x, fe.x + fe.w);
      const ny = clamp(o.y, fe.y, fe.y + fe.h);
      const ex = o.x - nx;
      const ey = o.y - ny;
      const ed = Math.hypot(ex, ey);
      if (ed < r) {
        if (ed > 0.001) {
          o.x = nx + (ex / ed) * r;
          o.y = ny + (ey / ed) * r;
        } else {
          // inside: leave by the nearest side
          const opts = [
            [fe.x - r, o.y, o.x - fe.x],
            [fe.x + fe.w + r, o.y, fe.x + fe.w - o.x],
            [o.x, fe.y - r, o.y - fe.y],
            [o.x, fe.y + fe.h + r, fe.y + fe.h - o.y],
          ].sort((a, b) => a[2] - b[2]);
          o.x = opts[0][0];
          o.y = opts[0][1];
        }
      }
    }
    for (const p of s.puddles) {
      const ex = o.x - p.x;
      const ey = o.y - p.y;
      const ed = Math.hypot(ex, ey) || 1;
      if (ed < p.r + r * 0.7) {
        o.x = p.x + (ex / ed) * (p.r + r * 0.7);
        o.y = p.y + (ey / ed) * (p.r + r * 0.7);
      }
    }
  }
  const stormR = () => 125 * u;

  function stepTrouble(dt, L, r) {
    const f = s.flute;
    scareSnd -= dt;
    s.flash = Math.max(0, s.flash - dt * 2.2);

    // crows swoop low through the herd
    if (L.crows) {
      s.crowT -= dt;
      if (s.crowT <= 0) {
        s.crowT = L.crows * rnd(0.8, 1.2);
        const out = s.calves.filter((c) => c.mode !== "home" && c.mode !== "sleep");
        const tgt = out[Math.floor(Math.random() * out.length)];
        if (tgt) {
          const side = Math.random() < 0.5 ? -1 : 1;
          const x0 = side < 0 ? -50 * u : W + 50 * u;
          s.crows.push({ x0, y0: tgt.y - rnd(90, 170) * u, x1: W - x0, y1: tgt.y + rnd(-90, 60) * u, tx: tgt.x, ty: tgt.y, t: 0, dur: rnd(1.9, 2.3), x: x0, y: 0, alt: 1, swooped: false, ph: rnd(0, TAU) });
          sfx.caw(side * 0.8);
        }
      }
    }
    for (const cr of s.crows) {
      cr.t += dt;
      const k = cr.t / cr.dur;
      const cx = 2 * cr.tx - (cr.x0 + cr.x1) / 2;
      const cy = 2 * cr.ty - (cr.y0 + cr.y1) / 2;
      const px = cr.x;
      cr.x = (1 - k) ** 2 * cr.x0 + 2 * (1 - k) * k * cx + k * k * cr.x1;
      cr.y = (1 - k) ** 2 * cr.y0 + 2 * (1 - k) * k * cy + k * k * cr.y1;
      cr.face = cr.x > px ? 1 : -1;
      cr.alt = 1 - Math.sin(Math.PI * clamp(k, 0, 1)); // lowest over the target
      if (!cr.swooped && k > 0.32) {
        cr.swooped = true;
        sfx.swoop(panOf(cr.x));
      }
      if (k > 0.3 && k < 0.72) {
        for (const c of s.calves) if (!calmed(c) && Math.hypot(c.x - cr.x, c.y - cr.y) < 85 * u) spook(c, cr.x, cr.y, 0.9);
      }
    }
    s.crows = s.crows.filter((cr) => cr.t < cr.dur);

    // Moti the puppy: wants to play with everyone, at once
    const pp = s.pup;
    if (pp) {
      let tx = pp.x;
      let ty = pp.y;
      let spd = 0;
      let bd = Infinity;
      if (pp.nap > 0) {
        pp.nap -= dt;
        if (pp.nap <= 0) {
          sfx.bark(panOf(pp.x));
          text(pp.x, pp.y - r * 1.8, "Moti's up!");
        }
      } else {
        const fd = f.on ? Math.hypot(f.x - pp.x, f.y - pp.y) : Infinity;
        if (fd < hearR() * 0.8) {
          pp.calm += dt;
          if (pp.calm > 1.3) {
            pp.calm = 0;
            pp.nap = 5.5;
            pp.rest = 0;
            sfx.pupNap(panOf(pp.x));
            text(pp.x, pp.y - r * 1.8, "Moti naps");
            for (let i = 0; i < 3; i++) heart(pp.x + rnd(-10, 10) * u, pp.y - r);
          }
        } else pp.calm = Math.max(0, pp.calm - dt * 0.6);
        let best = null;
        for (const c of s.calves) {
          if (c.mode === "home") continue;
          const d = Math.hypot(c.x - pp.x, c.y - pp.y);
          if (d < bd) {
            bd = d;
            best = c;
          }
        }
        if (pp.rest > 0) pp.rest -= dt;
        else if (best) {
          tx = best.x;
          ty = best.y;
          spd = (pp.calm > 0 ? 40 : 100) * u;
          pp.chase += dt;
          if (pp.chase > 4.5) {
            pp.chase = 0;
            pp.rest = rnd(1.6, 2.6); // sits down, tongue out, tail going
          }
        }
        pp.barkT -= dt;
        if (bd < 170 * u && pp.barkT <= 0 && pp.rest <= 0) {
          sfx.bark(panOf(pp.x));
          pp.barkT = rnd(1.4, 2.8);
        }
        if (pp.rest <= 0) for (const c of s.calves) if (Math.hypot(c.x - pp.x, c.y - pp.y) < 86 * u) spook(c, pp.x, pp.y, 0.6);
      }
      const dx = tx - pp.x;
      const dy = ty - pp.y;
      const d = Math.hypot(dx, dy) || 1;
      const stop = d < 26 * u;
      pp.vx += ((spd && !stop ? (dx / d) * spd : 0) - pp.vx) * Math.min(1, dt * 5);
      pp.vy += ((spd && !stop ? (dy / d) * spd : 0) - pp.vy) * Math.min(1, dt * 5);
      pp.x += pp.vx * dt;
      pp.y += pp.vy * dt;
      pushOut(pp, r * 0.8);
      // the barn is out of bounds for puppies
      const b = s.barn;
      const m = r;
      if (pp.x > b.x - m && pp.x < b.x + b.w + m && pp.y > b.y - m && pp.y < b.y + b.h + m) {
        const opts = [
          [b.x - m, pp.y, pp.x - b.x + m],
          [b.x + b.w + m, pp.y, b.x + b.w + m - pp.x],
          [pp.x, b.y - m, pp.y - b.y + m],
          [pp.x, b.y + b.h + m, b.y + b.h + m - pp.y],
        ].sort((a, c) => a[2] - c[2]);
        pp.x = opts[0][0];
        pp.y = opts[0][1];
      }
      pp.x = clamp(pp.x, r * 1.5, W - r * 1.5);
      pp.y = clamp(pp.y, topY(), H - r * 0.6);
      pp.walk += Math.hypot(pp.vx, pp.vy) * dt * 0.22;
      if (Math.abs(pp.vx) > 6 * u) pp.face = pp.vx > 0 ? 1 : -1;
    }

    // the monsoon cloud: rain slows calves, thunder scatters them
    const st = s.storm;
    if (st) {
      st.x += st.dir * 34 * u * dt;
      if (st.x > W * 0.7) st.dir = -1;
      if (st.x < W * 0.12) st.dir = 1;
      st.y = clamp(st.y + Math.sin(s.t * 0.37) * 14 * u * dt, topY() + stormR() * 0.5, H - stormR() * 0.5);
      st.boom -= dt;
      if (st.boom < 1.4 && !st.warned) {
        st.warned = true;
        sfx.rumble(panOf(st.x));
      }
      if (st.boom <= 0) {
        st.boom = rnd(6, 8.5);
        st.warned = false;
        s.flash = 1;
        sfx.thunder(panOf(st.x));
        for (const c of s.calves) if (!calmed(c) && Math.hypot(c.x - st.x, c.y - st.y) < stormR() * 1.7) spook(c, st.x, st.y, 1.1);
      }
    }
  }

  /* ---------- simulation ---------- */
  function slotPos(i) {
    const b = s.barn;
    const cols = portrait ? 4 : 2;
    const rows = Math.ceil(8 / cols);
    const cx = i % cols;
    const cy = Math.floor(i / cols) % rows;
    return [b.x + (b.w * (cx + 0.5)) / cols, b.y + b.h * 0.3 + ((b.h * 0.62) * (cy + 0.5)) / rows];
  }

  function step(dt) {
    s.t += dt;
    const L = MEADOWS[s.level];
    const r = calfR();
    const f = s.flute;
    const playing = s.phase === "play";

    if (playing) {
      s.left -= dt;
      hooks.onTime?.(Math.max(0, s.left / s.time));
      if (s.left < s.tickAt && s.left > 0) {
        sfx.tick(s.left < 5);
        s.tickAt = Math.floor(s.left);
      }
      sfx.ambient.set(1 - s.left / s.time);
      if (s.left <= 0) {
        s.left = 0;
        s.phase = "lost";
        setFlute(f.x, f.y, false);
        sfx.lose();
        sfx.moo(0.8);
        hooks.onLose?.({ home: s.home, total: L.calves });
        return;
      }
    }
    if (f.on) {
      f.noteT -= dt;
      if (f.noteT <= 0) {
        f.noteT = 0.16;
        note(f.x + rnd(-8, 8) * u, f.y - 14 * u);
      }
    }

    if (playing) stepTrouble(dt, L, r);

    // butterflies drift between soft targets
    for (const b of s.flies) {
      if ((b.x - b.tx) ** 2 + (b.y - b.ty) ** 2 < (20 * u) ** 2 || Math.random() < dt * 0.3) {
        const [tx, ty] = P(rnd(0.08, 0.75), rnd(0.08, 0.92));
        b.tx = tx;
        b.ty = ty;
      }
      const dx = b.tx - b.x;
      const dy = b.ty - b.y;
      const d = Math.hypot(dx, dy) || 1;
      b.vx += ((dx / d) * 46 * u - b.vx) * dt * 1.5;
      b.vy += ((dy / d) * 46 * u - b.vy) * dt * 1.5 + Math.sin(s.t * 3 + b.ph) * 30 * u * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
    }

    for (const c of s.calves) {
      c.blink -= dt;
      if (c.blink < -0.13) c.blink = rnd(2, 5);
      if (c.happy > 0) c.happy -= dt;

      if (c.mode === "home") {
        const [tx, ty] = slotPos(c.slot);
        const dx = tx - c.x;
        const dy = ty - c.y;
        const d = Math.hypot(dx, dy);
        if (d > 2 * u) {
          c.x += (dx / d) * Math.min(d, 70 * u * dt);
          c.y += (dy / d) * Math.min(d, 70 * u * dt);
          c.walk += dt * 9;
          if (Math.abs(dx) > 1) c.face = dx > 0 ? 1 : -1;
        } else {
          c.sit = true;
          // seated calves turn to face their neighbour
          const cols = portrait ? 4 : 2;
          c.face = c.slot % 2 === 0 && c.slot % cols < cols - 1 ? 1 : -1;
        }
        c.heartT -= dt;
        if (c.heartT <= 0) {
          c.heartT = rnd(1.2, 2.4);
          heart(c.x + c.face * r * 0.9, c.y - r * 1.3);
        }
        continue;
      }

      const fd = f.on ? Math.hypot(f.x - c.x, f.y - c.y) : Infinity;
      if (c.mode === "sleep") {
        if (fd < hearR() * 0.85) {
          c.wake += dt;
          if (c.wake > 0.9) {
            c.mode = "wander";
            c.happy = 1;
            sfx.wake(panOf(c.x));
            text(c.x, c.y - r * 2, "!");
          }
        } else c.wake = Math.max(0, c.wake - dt * 0.5);
        continue;
      }

      let tx = c.x;
      let ty = c.y;
      let spd = 0;
      if (c.scare > 0) {
        c.scare -= dt;
        c.mode = "scared";
        tx = c.x + c.sx * 100 * u;
        ty = c.y + c.sy * 100 * u;
        spd = 150 * u;
        c.wt = null;
      } else if (fd < hearR()) {
        c.mode = "follow";
        tx = f.x;
        ty = f.y;
        spd = fd > 40 * u ? 112 * u : 0;
        c.heartT -= dt;
        if (c.heartT <= 0) {
          c.heartT = rnd(0.5, 1);
          heart(c.x + c.face * r * 0.9, c.y - r * 1.3);
        }
      } else {
        const fly = s.flies.find((b) => (b.x - c.x) ** 2 + (b.y - c.y) ** 2 < (125 * u) ** 2);
        const hay = playing && s.hay.find((h) => (h.x - c.x) ** 2 + (h.y - c.y) ** 2 < (105 * u) ** 2);
        if (hay && !fly) {
          c.mode = "wander";
          tx = hay.x;
          ty = hay.y;
          spd = 34 * u;
        } else if (fly) {
          c.mode = "chase";
          tx = fly.x;
          ty = fly.y;
          spd = 74 * u;
        } else {
          c.mode = "wander";
          c.pause -= dt;
          const reached = c.wt && (c.wt[0] - c.x) ** 2 + (c.wt[1] - c.y) ** 2 < (6 * u) ** 2;
          if (c.pause <= 0 && (!c.wt || reached)) {
            if (c.wt && Math.random() < 0.45) {
              c.pause = rnd(0.8, 2.6); // stop and look around
              c.wt = null;
            } else {
              c.wt = [clamp(c.x + rnd(-80, 80) * u, r * 1.5, W - r * 1.5), clamp(c.y + rnd(-80, 80) * u, topY(), H - r)];
            }
          }
          if (c.wt && c.pause <= 0) {
            tx = c.wt[0];
            ty = c.wt[1];
            spd = 30 * u;
          }
        }
      }
      const dx = tx - c.x;
      const dy = ty - c.y;
      const d = Math.hypot(dx, dy) || 1;
      const wet = s.storm && Math.hypot(c.x - s.storm.x, c.y - s.storm.y) < stormR() ? 0.68 : 1; // muddy in the rain
      const dvx = spd ? (dx / d) * spd * wet : 0;
      const dvy = spd ? (dy / d) * spd * wet : 0;
      c.vx += (dvx - c.vx) * Math.min(1, dt * 4);
      c.vy += (dvy - c.vy) * Math.min(1, dt * 4);

      // keep a polite distance from friends
      for (const o of s.calves) {
        if (o === c || o.mode === "home") continue;
        const ox = c.x - o.x;
        const oy = c.y - o.y;
        const od = Math.hypot(ox, oy * 1.3); // calves are wider than tall
        const min = r * 2.4;
        if (od > 0 && od < min) {
          const push = (min - od) * 0.45;
          c.x += (ox / od) * push;
          c.y += (oy / od) * push;
        }
      }
      c.x += c.vx * dt;
      c.y += c.vy * dt;

      pushOut(c, r);
      c.x = clamp(c.x, r * 1.5, W - r * 1.5);
      c.y = clamp(c.y, topY(), H - r * 0.6);

      const sp = Math.hypot(c.vx, c.vy);
      c.walk += sp * dt * 0.16;
      if (Math.abs(c.vx) > 6 * u) c.face = c.vx > 0 ? 1 : -1;

      // a tuft of hay: snack, and the sun waits a little
      for (const h of s.hay) {
        if (playing && !h.gone && (h.x - c.x) ** 2 + (h.y - c.y) ** 2 < (r * 1.35) ** 2) {
          h.gone = true;
          c.happy = 1.2;
          addTime(2);
          sfx.munch(panOf(c.x));
          text(h.x, h.y - r * 1.6, "+2s");
          for (let i = 0; i < 8; i++) straw(h.x, h.y);
        }
      }
      if (s.hay.some((h) => h.gone)) s.hay = s.hay.filter((h) => !h.gone);

      // home!
      const b = s.barn;
      if (playing && c.x > b.x && c.x < b.x + b.w && c.y > b.y && c.y < b.y + b.h) {
        c.mode = "home";
        c.slot = s.home;
        s.home += 1;
        c.happy = 2;
        c.scare = 0;
        s.chain = s.t - s.lastHome < 2.2 ? s.chain + 1 : 1;
        s.lastHome = s.t;
        sfx.home(s.chain, panOf(c.x));
        for (let i = 0; i < 5 + s.chain * 2; i++) heart(c.x + rnd(-12, 12) * u, c.y - r, true);
        text(c.x, c.y - r * 2.1, `${c.name} is home!`);
        if (s.chain > 1) {
          addTime(1);
          text(c.x, c.y - r * 3.4, `Chain ×${s.chain} · +1s`, true);
        }
        hooks.onHome?.(s.home, L.calves, c.name);
        if (s.home >= L.calves) {
          s.phase = "won";
          setFlute(f.x, f.y, false);
          const frac = s.left / s.time;
          const stars = frac > 0.5 ? 3 : frac > 0.25 ? 2 : 1;
          setTimeout(() => sfx.win(), 500);
          hooks.onWin?.({ level: s.level, stars, left: s.left });
        }
      }
    }

    for (const p of s.parts) {
      p.t += dt;
      p.x += p.vx * dt + (p.kind === "note" ? Math.sin(s.t * 4 + p.ph) * 18 * u * dt : 0);
      p.y += p.vy * dt;
      if (p.kind === "straw") p.vy += 260 * u * dt;
    }
    s.parts = s.parts.filter((p) => p.t < p.life);
  }

  /* ---------- drawing ---------- */
  function heartPath(x, y, r) {
    ctx.beginPath();
    ctx.moveTo(x, y + r * 0.9);
    ctx.bezierCurveTo(x - r * 1.4, y - r * 0.1, x - r * 0.6, y - r * 1.2, x, y - r * 0.45);
    ctx.bezierCurveTo(x + r * 0.6, y - r * 1.2, x + r * 1.4, y - r * 0.1, x, y + r * 0.9);
    ctx.closePath();
  }

  function drawBarn() {
    const b = s.barn;
    const lw = Math.max(1.5, 2.2 * u);
    const roofH = Math.min(b.w, b.h) * 0.38;
    ctx.save();
    ctx.lineJoin = "round";
    // floor of straw
    ctx.fillStyle = C.paper2;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.rect(b.x, b.y, b.w, b.h);
    ctx.fill();
    ctx.setLineDash([6 * u, 4 * u]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = C.rule;
    ctx.lineWidth = Math.max(1, 1.3 * u);
    for (let i = 0; i < 18; i++) {
      const x = b.x + ((i * 0.618) % 1) * b.w;
      const y = b.y + b.h * 0.3 + ((i * 0.377) % 1) * b.h * 0.65;
      ctx.beginPath();
      ctx.moveTo(x - 5 * u, y);
      ctx.lineTo(x + 5 * u, y - 2 * u);
      ctx.stroke();
    }
    // the shed along the top of the pen
    const sx = b.x + b.w * 0.12;
    const sw = b.w * 0.76;
    const sy = b.y - roofH * 0.2;
    const sh = roofH * 0.9;
    ctx.fillStyle = C.card;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.rect(sx, sy, sw, sh);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(sx - 8 * u, sy);
    ctx.lineTo(sx + sw / 2, sy - roofH * 0.75);
    ctx.lineTo(sx + sw + 8 * u, sy);
    ctx.closePath();
    ctx.fillStyle = C.ink;
    ctx.fill();
    // door
    ctx.fillStyle = C.paper2;
    ctx.beginPath();
    ctx.rect(sx + sw * 0.36, sy + sh * 0.3, sw * 0.28, sh * 0.7);
    ctx.fill();
    ctx.stroke();
    // sign
    ctx.fillStyle = C.azure;
    ctx.font = `800 ${Math.round(12 * u)}px "Barlow Condensed", sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText("HOME", sx + sw / 2, sy - roofH * 0.82 - 4 * u);
    // a little heart on the roof
    ctx.fillStyle = C.paper;
    heartPath(sx + sw / 2, sy - roofH * 0.34, 5 * u);
    ctx.fill();
    ctx.restore();
  }

  function drawFence(f) {
    const lw = Math.max(1.5, 2 * u);
    ctx.save();
    ctx.strokeStyle = C.ink;
    ctx.fillStyle = C.card;
    ctx.lineWidth = lw;
    const vertical = f.h > f.w;
    const len = vertical ? f.h : f.w;
    const posts = Math.max(2, Math.round(len / (34 * u)));
    // rails
    for (const k of [0.3, 0.7]) {
      ctx.beginPath();
      if (vertical) {
        ctx.moveTo(f.x + f.w * k, f.y);
        ctx.lineTo(f.x + f.w * k, f.y + f.h);
      } else {
        ctx.moveTo(f.x, f.y + f.h * k);
        ctx.lineTo(f.x + f.w, f.y + f.h * k);
      }
      ctx.stroke();
    }
    for (let i = 0; i <= posts; i++) {
      const t = i / posts;
      const px = vertical ? f.x + f.w / 2 : f.x + t * f.w;
      const py = vertical ? f.y + t * f.h : f.y + f.h / 2;
      ctx.beginPath();
      ctx.rect(px - 4 * u, py - 4 * u, 8 * u, 8 * u);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawPuddle(p) {
    ctx.save();
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = C.azure;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, p.r, p.r * 0.7, 0, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 0.6;
    ctx.strokeStyle = C.azure;
    ctx.lineWidth = Math.max(1, 1.4 * u);
    ctx.stroke();
    const k = (s.t * 0.6) % 1;
    ctx.globalAlpha = 0.5 * (1 - k);
    ctx.beginPath();
    ctx.ellipse(p.x - p.r * 0.2, p.y, p.r * 0.3 * (0.4 + k), p.r * 0.2 * (0.4 + k), 0, 0, TAU);
    ctx.stroke();
    ctx.restore();
  }

  function drawRiver() {
    if (!s.water.length) return;
    const lw = Math.max(1.3, 1.8 * u);
    ctx.save();
    for (const w of s.water) {
      const vert = w.h > w.w;
      ctx.globalAlpha = 0.2;
      ctx.fillStyle = C.azure;
      ctx.fillRect(w.x, w.y, w.w, w.h);
      ctx.globalAlpha = 0.55;
      ctx.strokeStyle = C.azure;
      ctx.lineWidth = Math.max(1, 1.3 * u);
      // ripples drifting downstream
      const len = vert ? w.h : w.w;
      const span = vert ? w.w : w.h;
      for (let i = 0; i < Math.ceil(len / (26 * u)) + 1; i++) {
        const along = ((i * 26 * u + s.t * 30 * u) % (len + 26 * u)) - 13 * u;
        const across = span * (0.25 + ((i * 0.37) % 0.5));
        ctx.beginPath();
        for (let k = -1; k <= 1; k += 0.25) {
          const a = along + k * 7 * u;
          const b = across + Math.sin(k * Math.PI) * 2 * u;
          const [px, py] = vert ? [w.x + b, w.y + a] : [w.x + a, w.y + b];
          if (k === -1) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
      // banks
      ctx.globalAlpha = 1;
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = lw;
      ctx.beginPath();
      if (vert) {
        ctx.moveTo(w.x, w.y);
        ctx.lineTo(w.x, w.y + w.h);
        ctx.moveTo(w.x + w.w, w.y);
        ctx.lineTo(w.x + w.w, w.y + w.h);
      } else {
        ctx.moveTo(w.x, w.y);
        ctx.lineTo(w.x + w.w, w.y);
        ctx.moveTo(w.x, w.y + w.h);
        ctx.lineTo(w.x + w.w, w.y + w.h);
      }
      ctx.stroke();
    }
    // bridges: planks across, rails along
    for (const b of s.bridges) {
      const vert = b.w > b.h; // planks run across the stream
      ctx.fillStyle = C.card;
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = lw;
      ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.lineWidth = Math.max(1, 1.1 * u);
      ctx.strokeStyle = C.rule;
      const n = Math.max(3, Math.round((vert ? b.w : b.h) / (9 * u)));
      ctx.beginPath();
      for (let i = 1; i < n; i++) {
        if (vert) {
          ctx.moveTo(b.x + (b.w * i) / n, b.y);
          ctx.lineTo(b.x + (b.w * i) / n, b.y + b.h);
        } else {
          ctx.moveTo(b.x, b.y + (b.h * i) / n);
          ctx.lineTo(b.x + b.w, b.y + (b.h * i) / n);
        }
      }
      ctx.stroke();
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = lw;
      ctx.beginPath();
      if (vert) {
        ctx.moveTo(b.x, b.y);
        ctx.lineTo(b.x + b.w, b.y);
        ctx.moveTo(b.x, b.y + b.h);
        ctx.lineTo(b.x + b.w, b.y + b.h);
      } else {
        ctx.moveTo(b.x, b.y);
        ctx.lineTo(b.x, b.y + b.h);
        ctx.moveTo(b.x + b.w, b.y);
        ctx.lineTo(b.x + b.w, b.y + b.h);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawHay(h) {
    const r = calfR() * 0.85;
    const bob = Math.sin(s.t * 2.4 + h.ph) * 1.2 * u;
    ctx.save();
    ctx.translate(h.x, h.y + bob);
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = C.ink;
    ctx.beginPath();
    ctx.ellipse(0, r * 0.55, r * 1.1, r * 0.22, 0, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = C.paper2;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = Math.max(1.2, 1.6 * u);
    ctx.beginPath();
    ctx.moveTo(-r, r * 0.5);
    ctx.quadraticCurveTo(-r * 1.05, -r * 0.6, 0, -r * 0.75);
    ctx.quadraticCurveTo(r * 1.05, -r * 0.6, r, r * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = C.soft;
    ctx.lineWidth = Math.max(1, 1 * u);
    ctx.beginPath();
    for (let i = -3; i <= 3; i++) {
      ctx.moveTo(i * r * 0.26, r * 0.45);
      ctx.quadraticCurveTo(i * r * 0.3, -r * 0.1, i * r * 0.2 + Math.sin(s.t * 2 + i) * r * 0.06, -r * 0.62 + Math.abs(i) * r * 0.06);
    }
    ctx.stroke();
    ctx.strokeStyle = C.azure;
    ctx.lineWidth = Math.max(1.5, 2.4 * u);
    ctx.beginPath();
    ctx.moveTo(-r * 0.86, r * 0.04);
    ctx.quadraticCurveTo(0, r * 0.2, r * 0.86, r * 0.04);
    ctx.stroke();
    // a little glint so it reads as a prize
    const g = (s.t * 0.5 + h.ph) % 1;
    if (g < 0.2) {
      ctx.globalAlpha = 1 - g / 0.2;
      ctx.fillStyle = C.azure;
      ctx.font = `700 ${Math.round(11 * u)}px "Newsreader", serif`;
      ctx.textAlign = "center";
      ctx.fillText("✦", r * 0.9, -r * 0.7 - g * 20 * u);
    }
    ctx.restore();
  }

  function drawCrow(cr) {
    const k = 13 * u * (1 + cr.alt * 0.35);
    // shadow on the grass: closer as it dives
    ctx.save();
    ctx.globalAlpha = 0.18 * (1 - cr.alt * 0.6);
    ctx.fillStyle = C.ink;
    ctx.beginPath();
    ctx.ellipse(cr.x, cr.y + 10 * u + cr.alt * 34 * u, k * 0.9, k * 0.3, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.translate(cr.x, cr.y);
    ctx.scale(cr.face || 1, 1);
    const flap = Math.sin(s.t * 16 + cr.ph);
    ctx.fillStyle = C.ink;
    ctx.strokeStyle = C.ink;
    ctx.lineJoin = "round";
    // wings
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(-k * 0.1, 0);
      ctx.quadraticCurveTo(-k * 0.5, side * k * (0.4 + flap * 0.5), -k * 0.9, side * k * (0.6 + flap * 0.7) - k * 0.2);
      ctx.quadraticCurveTo(-k * 0.2, side * k * 0.25, k * 0.3, 0);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.ellipse(0, 0, k * 0.62, k * 0.3, 0, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(k * 0.58, -k * 0.1, k * 0.24, 0, TAU);
    ctx.fill();
    // tail
    ctx.beginPath();
    ctx.moveTo(-k * 0.5, 0);
    ctx.lineTo(-k * 0.95, -k * 0.18);
    ctx.lineTo(-k * 0.95, k * 0.18);
    ctx.fill();
    // beak + a beady eye
    ctx.fillStyle = C.soft;
    ctx.beginPath();
    ctx.moveTo(k * 0.78, -k * 0.16);
    ctx.lineTo(k * 1.12, -k * 0.04);
    ctx.lineTo(k * 0.78, k * 0.04);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(k * 0.64, -k * 0.16, k * 0.07, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  function drawPup(pp) {
    const r = calfR() * 0.72;
    const f = pp.face;
    const nap = pp.nap > 0;
    const sit = nap || pp.rest > 0;
    const moving = Math.hypot(pp.vx, pp.vy) > 8 * u;
    const bob = moving ? Math.abs(Math.sin(pp.walk * 2.4)) * 2.4 * u : 0;
    const x = pp.x;
    const y = pp.y - bob;
    const lw = Math.max(1.3, 1.8 * u);
    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.globalAlpha = 0.25;
    ctx.fillStyle = C.ink;
    ctx.beginPath();
    ctx.ellipse(pp.x, pp.y + r * 0.95, r * 1.1, r * 0.22, 0, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = C.ink;
    if (!sit) {
      ctx.lineWidth = r * 0.24;
      [-0.5, -0.2, 0.25, 0.55].forEach((ox, i) => {
        const swing = moving ? Math.sin(pp.walk * 2.4 + (i % 2 ? Math.PI : 0)) * r * 0.22 : 0;
        ctx.beginPath();
        ctx.moveTo(x + ox * r * f, y + r * 0.35);
        ctx.lineTo(x + ox * r * f + swing, y + r * 0.9);
        ctx.stroke();
      });
    }
    // tail: a happy blur
    const wag = Math.sin(s.t * (nap ? 2 : 18)) * (nap ? 0.15 : 0.6);
    ctx.lineWidth = lw * 1.3;
    ctx.beginPath();
    ctx.moveTo(x - f * r * 0.85, y - r * 0.05);
    ctx.quadraticCurveTo(x - f * r * 1.2, y - r * 0.5, x - f * r * (1.1 + wag * 0.3), y - r * (0.85 + wag * 0.3));
    ctx.stroke();
    // body
    const by = y + (sit ? r * 0.25 : 0);
    ctx.fillStyle = C.card;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.ellipse(x, by, r * 0.95, r * (sit ? 0.55 : 0.5), 0, 0, TAU);
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = C.soft;
    ctx.beginPath();
    ctx.ellipse(x - f * r * 0.2, by - r * 0.35, r * 0.45, r * 0.32, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
    ctx.beginPath();
    ctx.ellipse(x, by, r * 0.95, r * (sit ? 0.55 : 0.5), 0, 0, TAU);
    ctx.stroke();
    // head
    const hx = x + f * r * 0.85;
    const hy = y - r * (nap ? 0.1 : 0.55);
    const hr = r * 0.6;
    ctx.fillStyle = C.card;
    ctx.beginPath();
    ctx.arc(hx, hy, hr, 0, TAU);
    ctx.fill();
    ctx.stroke();
    // floppy ears
    ctx.fillStyle = C.ink;
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(hx + side * hr * 0.78, hy - hr * 0.25);
      ctx.rotate(side * (0.25 + (moving ? Math.sin(pp.walk * 2.4) * 0.25 : 0)));
      ctx.beginPath();
      ctx.ellipse(0, hr * 0.35, hr * 0.26, hr * 0.5, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
    // snout + nose
    ctx.fillStyle = C.paper2;
    ctx.beginPath();
    ctx.ellipse(hx + f * hr * 0.35, hy + hr * 0.35, hr * 0.45, hr * 0.3, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#121212";
    ctx.beginPath();
    ctx.ellipse(hx + f * hr * 0.55, hy + hr * 0.22, hr * 0.15, hr * 0.11, 0, 0, TAU);
    ctx.fill();
    const ey = hy - hr * 0.1;
    const eyesX = [hx - hr * 0.28 + f * hr * 0.12, hx + hr * 0.28 + f * hr * 0.12];
    ctx.strokeStyle = "#121212";
    ctx.lineWidth = lw;
    for (const ex of eyesX) {
      ctx.beginPath();
      if (nap) ctx.arc(ex, ey, hr * 0.13, Math.PI * 0.15, Math.PI * 0.85);
      else {
        ctx.ellipse(ex, ey, hr * 0.12, hr * 0.15, 0, 0, TAU);
        ctx.fill();
      }
      if (nap) ctx.stroke();
    }
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = "#e7b9b0";
    for (const ex of eyesX) {
      ctx.beginPath();
      ctx.ellipse(ex + (ex < hx ? -1 : 1) * hr * 0.15, ey + hr * 0.3, hr * 0.13, hr * 0.08, 0, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // collar
    ctx.strokeStyle = C.azure;
    ctx.lineWidth = Math.max(2, 3 * u);
    ctx.beginPath();
    ctx.arc(hx, hy, hr * 1.02, Math.PI * 0.35, Math.PI * 0.75);
    ctx.stroke();
    ctx.fillStyle = C.azure;
    ctx.beginPath();
    ctx.arc(hx - hr * 0.05, hy + hr * 1.1, hr * 0.14, 0, TAU);
    ctx.fill();
    if (nap) {
      ctx.fillStyle = C.soft;
      ctx.font = `700 ${Math.round(11 * u)}px "Barlow Condensed", sans-serif`;
      ctx.textAlign = "center";
      for (let i = 0; i < 3; i++) {
        const k = (s.t * 0.6 + i / 3) % 1;
        ctx.globalAlpha = 1 - k;
        ctx.fillText("z", hx + f * (5 + k * 12) * u, hy - hr - k * 18 * u);
      }
      ctx.globalAlpha = 1;
    } else if (pp.calm > 0) {
      ctx.strokeStyle = C.azure;
      ctx.lineWidth = 3 * u;
      ctx.beginPath();
      ctx.arc(x, y, r * 1.7, -Math.PI / 2, -Math.PI / 2 + (pp.calm / 1.3) * TAU);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawStorm(st) {
    const R0 = stormR();
    const shake = st.boom < 1.4 ? Math.sin(s.t * 60) * 2 * u : 0;
    ctx.save();
    // the wet patch below
    ctx.globalAlpha = 0.1;
    ctx.fillStyle = C.azure;
    ctx.beginPath();
    ctx.ellipse(st.x, st.y, R0, R0 * 0.8, 0, 0, TAU);
    ctx.fill();
    // rain
    ctx.globalAlpha = 0.45;
    ctx.strokeStyle = C.azure;
    ctx.lineWidth = Math.max(1, 1.2 * u);
    ctx.beginPath();
    for (let i = 0; i < 34; i++) {
      const a = (i * 2.39996) % TAU;
      const rr = Math.sqrt(((i * 0.618) % 1)) * R0 * 0.95;
      const fall = (s.t * 2.2 + i * 0.13) % 1;
      const px = st.x + Math.cos(a) * rr;
      const py = st.y + Math.sin(a) * rr * 0.8 - (1 - fall) * 26 * u;
      ctx.moveTo(px, py);
      ctx.lineTo(px - 2 * u, py + 9 * u);
    }
    ctx.stroke();
    ctx.restore();
    // lightning
    if (s.flash > 0.5) {
      ctx.save();
      ctx.strokeStyle = C.azure;
      ctx.lineWidth = 3.5 * u;
      ctx.globalAlpha = (s.flash - 0.5) * 2;
      ctx.beginPath();
      let bx = st.x;
      let by = st.y - R0 * 0.75;
      ctx.moveTo(bx, by);
      for (let i = 0; i < 5; i++) {
        bx += (i % 2 ? -1 : 1) * 12 * u;
        by += R0 * 0.2;
        ctx.lineTo(bx, by);
      }
      ctx.stroke();
      ctx.restore();
    }
    // the cloud itself, grumpy
    const cx = st.x + shake;
    const cy = st.y - R0 * 0.8;
    ctx.save();
    ctx.fillStyle = C.card;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = Math.max(1.5, 2 * u);
    const puffs = [
      [-0.5, 0.1, 0.32],
      [-0.18, -0.12, 0.42],
      [0.2, -0.08, 0.38],
      [0.52, 0.12, 0.28],
      [0, 0.16, 0.36],
    ];
    ctx.beginPath();
    for (const [ox, oy, pr] of puffs) {
      ctx.moveTo(cx + ox * R0 + pr * R0 * 0.75, cy + oy * R0 * 0.75);
      ctx.arc(cx + ox * R0, cy + oy * R0 * 0.75, pr * R0 * 0.75, 0, TAU);
    }
    ctx.stroke();
    ctx.globalAlpha = 0.84; // see-through enough to spot a calf underneath
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = C.ink;
    ctx.strokeStyle = C.ink;
    const ex = R0 * 0.14;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(cx + side * ex, cy, R0 * 0.035, 0, TAU);
      ctx.fill();
      ctx.beginPath(); // grumpy brows
      ctx.moveTo(cx + side * ex * 1.6, cy - R0 * 0.1);
      ctx.lineTo(cx + side * ex * 0.5, cy - R0 * 0.06);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(cx, cy + R0 * 0.14, R0 * 0.06, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.restore();
  }

  function drawDecor(d) {
    ctx.save();
    if (d.kind === "grass") {
      ctx.strokeStyle = C.rule;
      ctx.lineWidth = Math.max(1, 1.5 * u);
      const sway = Math.sin(s.t * 1.6 + d.ph) * 1.5 * u;
      ctx.beginPath();
      for (const [ox, h] of [
        [-4, 8],
        [0, 11],
        [4, 8],
      ]) {
        ctx.moveTo(d.x + ox * u * d.k, d.y);
        ctx.quadraticCurveTo(d.x + ox * u * d.k, d.y - h * 0.6 * u * d.k, d.x + ox * 1.6 * u * d.k + sway, d.y - h * u * d.k);
      }
      ctx.stroke();
    } else {
      ctx.fillStyle = C.card;
      ctx.strokeStyle = C.soft;
      ctx.lineWidth = Math.max(1, 1.1 * u);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * TAU + d.ph;
        ctx.beginPath();
        ctx.arc(d.x + Math.cos(a) * 3.6 * u * d.k, d.y + Math.sin(a) * 3.6 * u * d.k, 2.6 * u * d.k, 0, TAU);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = C.azure;
      ctx.beginPath();
      ctx.arc(d.x, d.y, 2 * u * d.k, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawFly(b) {
    const flap = Math.abs(Math.sin(s.t * 14 + b.ph));
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.strokeStyle = C.ink;
    ctx.fillStyle = C.card;
    ctx.lineWidth = Math.max(1, 1.3 * u);
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(side * 5 * u * (0.4 + flap * 0.6), -2 * u, 5 * u * (0.4 + flap * 0.6), 7 * u, side * 0.5, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = C.azure;
      ctx.beginPath();
      ctx.arc(side * 5 * u * (0.4 + flap * 0.6), -3 * u, 1.6 * u, 0, TAU);
      ctx.fill();
      ctx.fillStyle = C.card;
    }
    ctx.fillStyle = C.ink;
    ctx.beginPath();
    ctx.ellipse(0, 0, 1.4 * u, 5 * u, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  function drawCalf(c) {
    const r = calfR() * c.k;
    const f = c.face;
    const moving = Math.hypot(c.vx, c.vy) > 8 * u && c.mode !== "sleep";
    const bob = moving ? Math.abs(Math.sin(c.walk * 2)) * 2 * u : Math.sin(s.t * 2 + c.walk) * 0.6 * u;
    const x = c.x;
    const y = c.y - bob;
    const sit = c.sit || c.mode === "sleep";
    const lw = Math.max(1.3, 1.9 * u);
    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    // shadow
    ctx.globalAlpha = 0.25;
    ctx.fillStyle = C.ink;
    ctx.beginPath();
    ctx.ellipse(c.x, c.y + r * 0.95, r * 1.05, r * 0.22, 0, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;

    // legs
    if (!sit) {
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = r * 0.24;
      [-0.55, -0.22, 0.22, 0.55].forEach((ox, i) => {
        const swing = moving ? Math.sin(c.walk * 2 + (i % 2 ? Math.PI : 0)) * r * 0.16 : 0;
        ctx.beginPath();
        ctx.moveTo(x + ox * r * f, y + r * 0.4);
        ctx.lineTo(x + ox * r * f + swing, y + r * 0.88);
        ctx.stroke();
      });
    }

    // tail
    const wag = Math.sin(s.t * (c.mode === "follow" || c.mode === "home" ? 9 : 3) + c.walk) * 0.5;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = lw;
    const tx0 = x - f * r * 0.92;
    const ty0 = y - r * 0.1;
    const tx1 = tx0 - f * r * 0.45;
    const ty1 = ty0 - r * 0.25 + wag * r * 0.3;
    ctx.beginPath();
    ctx.moveTo(tx0, ty0);
    ctx.quadraticCurveTo(tx0 - f * r * 0.3, ty0 - r * 0.45, tx1, ty1);
    ctx.stroke();
    ctx.fillStyle = C.ink;
    ctx.beginPath();
    ctx.arc(tx1, ty1, r * 0.11, 0, TAU);
    ctx.fill();

    // body
    const by = y + (sit ? r * 0.25 : 0.05 * r);
    ctx.fillStyle = C.card;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.ellipse(x, by, r * 0.98, r * (sit ? 0.55 : 0.62), 0, 0, TAU);
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = C.ink;
    ctx.globalAlpha = 0.85;
    for (const [ox, oy, rr] of c.spots) {
      ctx.beginPath();
      ctx.ellipse(x + ox * r * f, by + oy * r, rr * r, rr * r * 0.8, ox, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
    ctx.beginPath();
    ctx.ellipse(x, by, r * 0.98, r * (sit ? 0.55 : 0.62), 0, 0, TAU);
    ctx.stroke();

    // head
    const hx = x + f * r * 0.86;
    const hy = y - r * 0.5 + (sit ? r * 0.2 : 0);
    const hr = r * 0.58;
    // ears
    ctx.fillStyle = C.card;
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(hx + side * hr * 0.92, hy - hr * 0.35);
      ctx.rotate(side * (0.5 + Math.sin(s.t * 2 + c.walk) * 0.08));
      ctx.beginPath();
      ctx.ellipse(0, 0, hr * 0.42, hr * 0.22, 0, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    // horn nubs
    ctx.fillStyle = C.rule;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(hx + side * hr * 0.42, hy - hr * 0.86, hr * 0.15, 0, TAU);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = C.card;
    ctx.beginPath();
    ctx.arc(hx, hy, hr, 0, TAU);
    ctx.fill();
    ctx.stroke();
    // a spot over one eye
    ctx.save();
    ctx.beginPath();
    ctx.arc(hx, hy, hr, 0, TAU);
    ctx.clip();
    ctx.fillStyle = C.ink;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.ellipse(hx - f * hr * 0.55, hy - hr * 0.5, hr * 0.42, hr * 0.36, 0.4, 0, TAU);
    ctx.fill();
    ctx.restore();
    // snout
    ctx.fillStyle = C.paper2;
    ctx.beginPath();
    ctx.ellipse(hx + f * hr * 0.12, hy + hr * 0.45, hr * 0.56, hr * 0.36, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = C.ink;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(hx + f * hr * 0.12 + side * hr * 0.2, hy + hr * 0.45, hr * 0.06, hr * 0.09, 0, 0, TAU);
      ctx.fill();
    }
    // eyes
    const ey = hy - hr * 0.08;
    const eyesX = [hx - hr * 0.34 + f * hr * 0.1, hx + hr * 0.34 + f * hr * 0.1];
    ctx.fillStyle = "#121212";
    ctx.strokeStyle = "#121212";
    if (c.mode === "sleep") {
      ctx.lineWidth = lw;
      for (const ex of eyesX) {
        ctx.beginPath();
        ctx.arc(ex, ey, hr * 0.14, Math.PI * 0.15, Math.PI * 0.85);
        ctx.stroke();
      }
    } else if (c.mode === "scared") {
      ctx.lineWidth = Math.max(1, 1.2 * u);
      for (const ex of eyesX) {
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(ex, ey, hr * 0.2, 0, TAU);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#121212";
        ctx.beginPath();
        ctx.arc(ex, ey, hr * 0.08, 0, TAU);
        ctx.fill();
      }
    } else if (c.happy > 0 || c.mode === "follow" || c.mode === "home") {
      ctx.lineWidth = lw;
      for (const ex of eyesX) {
        ctx.beginPath();
        ctx.arc(ex, ey + hr * 0.06, hr * 0.15, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
      }
    } else {
      const bl = c.blink < 0 ? 0.15 : 1;
      for (const ex of eyesX) {
        ctx.beginPath();
        ctx.ellipse(ex, ey, hr * 0.15, hr * 0.19 * bl, 0, 0, TAU);
        ctx.fill();
        if (bl > 0.5) {
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(ex + hr * 0.05, ey - hr * 0.07, hr * 0.055, 0, TAU);
          ctx.fill();
          ctx.fillStyle = "#121212";
        }
      }
    }
    // blush
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = "#e7b9b0";
    for (const ex of eyesX) {
      ctx.beginPath();
      ctx.ellipse(ex + (ex < hx ? -1 : 1) * hr * 0.2, ey + hr * 0.26, hr * 0.15, hr * 0.09, 0, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // bell
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = Math.max(1, 1.2 * u);
    ctx.beginPath();
    ctx.moveTo(hx - f * hr * 0.6, hy + hr * 0.72);
    ctx.quadraticCurveTo(hx - f * hr * 0.15, hy + hr * 1.05, hx + f * hr * 0.25, hy + hr * 0.8);
    ctx.stroke();
    ctx.fillStyle = C.azure;
    ctx.beginPath();
    ctx.arc(hx - f * hr * 0.12, hy + hr * 1.02, hr * 0.17, 0, TAU);
    ctx.fill();
    ctx.stroke();

    // zzz and wake meter
    if (c.mode === "sleep") {
      ctx.fillStyle = C.soft;
      ctx.font = `700 ${Math.round(12 * u)}px "Barlow Condensed", sans-serif`;
      ctx.textAlign = "center";
      for (let i = 0; i < 3; i++) {
        const k = (s.t * 0.6 + i / 3) % 1;
        ctx.globalAlpha = 1 - k;
        ctx.fillText("z", hx + f * (6 + k * 14) * u, hy - hr - k * 22 * u);
      }
      ctx.globalAlpha = 1;
      if (c.wake > 0) {
        ctx.strokeStyle = C.azure;
        ctx.lineWidth = 3 * u;
        ctx.beginPath();
        ctx.arc(x, y, r * 1.5, -Math.PI / 2, -Math.PI / 2 + (c.wake / 0.9) * TAU);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawFlute() {
    const f = s.flute;
    if (!f.on) return;
    ctx.save();
    // hearing ring
    ctx.strokeStyle = C.azure;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = Math.max(1, 1.5 * u);
    ctx.setLineDash([4 * u, 6 * u]);
    ctx.lineDashOffset = -s.t * 30 * u;
    ctx.beginPath();
    ctx.arc(f.x, f.y, hearR(), 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 0.08;
    ctx.fillStyle = C.azure;
    ctx.fill();
    ctx.globalAlpha = 1;
    // the bansuri
    ctx.translate(f.x, f.y);
    ctx.rotate(-0.42);
    const L = 64 * u;
    ctx.fillStyle = C.card;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = Math.max(1.2, 1.8 * u);
    ctx.beginPath();
    ctx.roundRect?.(-L / 2, -4 * u, L, 8 * u, 4 * u);
    if (!ctx.roundRect) ctx.rect(-L / 2, -4 * u, L, 8 * u);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = C.ink;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(-L * 0.1 + i * 6 * u, 0, 1.6 * u, 0, TAU);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(-L * 0.38, 0, 1.8 * u, 0, TAU);
    ctx.fill();
    ctx.fillStyle = C.azure;
    ctx.fillRect(L * 0.38, -4 * u, 3 * u, 8 * u);
    ctx.restore();
  }

  function draw() {
    if (!W) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = C.paper;
    ctx.fillRect(0, 0, W, H);
    // evening creeps in as the sun goes down
    const dusk = s.phase === "play" || s.phase === "lost" ? 1 - s.left / s.time : 0;
    if (dusk > 0.02) {
      ctx.globalAlpha = dusk * 0.16;
      ctx.fillStyle = C.azure;
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 1;
    }
    for (const d of s.decor) drawDecor(d);
    drawRiver();
    for (const p of s.puddles) drawPuddle(p);
    drawBarn();
    for (const fe of s.fences) drawFence(fe);
    for (const h of s.hay) drawHay(h);
    const order = [...s.calves, ...(s.pup ? [s.pup] : [])].sort((a, b) => a.y - b.y);
    for (const c of order) (c === s.pup ? drawPup(c) : drawCalf(c));
    for (const b of s.flies) drawFly(b);
    if (s.storm) drawStorm(s.storm);
    for (const cr of s.crows) drawCrow(cr);
    drawFlute();
    if (s.flash > 0) {
      ctx.globalAlpha = s.flash * 0.45;
      ctx.fillStyle = C.paper;
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 1;
    }

    for (const p of s.parts) {
      const a = Math.max(0, 1 - p.t / p.life);
      ctx.globalAlpha = a;
      if (p.kind === "heart") {
        ctx.fillStyle = C.azure;
        heartPath(p.x, p.y, p.r);
        ctx.fill();
      } else if (p.kind === "straw") {
        ctx.strokeStyle = C.soft;
        ctx.lineWidth = Math.max(1, 1.2 * u);
        ctx.beginPath();
        ctx.moveTo(p.x - Math.cos(p.ph + p.t * 6) * p.r, p.y - Math.sin(p.ph + p.t * 6) * p.r);
        ctx.lineTo(p.x + Math.cos(p.ph + p.t * 6) * p.r, p.y + Math.sin(p.ph + p.t * 6) * p.r);
        ctx.stroke();
      } else if (p.kind === "note") {
        ctx.fillStyle = C.ink;
        ctx.font = `700 ${Math.round(p.r * 2)}px "Newsreader", serif`;
        ctx.textAlign = "center";
        ctx.fillText(p.glyph, p.x, p.y);
      } else {
        ctx.fillStyle = C.ink;
        ctx.fillStyle = p.big ? C.azure : C.ink;
        const sc = p.big ? 1 + 0.35 * Math.max(0, 1 - p.t * 4) : 1; // a little pop
        ctx.font = `800 ${Math.round((p.big ? 18 : 14) * u * sc)}px "Barlow Condensed", sans-serif`;
        ctx.textAlign = "center";
        ctx.fillText(p.str.toUpperCase(), p.x, p.y);
      }
    }
    ctx.globalAlpha = 1;
  }

  let raf = 0;
  let last = 0;
  function frame(now) {
    const dt = Math.min(1 / 30, (now - (last || now)) / 1000);
    last = now;
    if (s.phase !== "paused") step(dt);
    draw();
    raf = requestAnimationFrame(frame);
  }

  resize();
  load(0);
  raf = requestAnimationFrame(frame);
  if (process.env.NODE_ENV !== "production") {
    window.__calves = s; // dev-only test hooks
    window.__calvesFlute = setFlute;
  }

  return {
    load,
    resize,
    setFlute,
    setColors() {
      C = readColors();
    },
    start() {
      if (s.phase === "intro") {
        s.phase = "play";
        sfx.ambient.start("meadow");
        sfx.ambient.set(0);
        if (s.pup) text(s.pup.x, s.pup.y - calfR() * 1.8, "Moti!");
        hooks.onStart?.();
      }
    },
    get phase() {
      return s.phase;
    },
    get level() {
      return s.level;
    },
    pause() {
      if (s.phase === "play") {
        setFlute(s.flute.x, s.flute.y, false);
        s.phase = "paused";
        hooks.onPause?.();
      }
    },
    destroy() {
      cancelAnimationFrame(raf);
      sfx.flute.stop();
      sfx.ambient.stop();
    },
  };
}
