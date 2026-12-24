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

/* x, y, w, h as fractions of the (landscape) field; puddles are [x, y, r]. */
export const MEADOWS = [
  { calves: 3, time: 45, barn: [0.86, 0.5], fences: [], puddles: [], sleepy: 0, butterflies: 0 },
  {
    calves: 4,
    time: 50,
    barn: [0.86, 0.5],
    fences: [
      [0.52, 0, 0.022, 0.36],
      [0.52, 0.64, 0.022, 0.36],
    ],
    puddles: [],
    sleepy: 0,
    butterflies: 0,
  },
  {
    calves: 5,
    time: 55,
    barn: [0.86, 0.26],
    fences: [[0.64, 0, 0.022, 0.52]],
    puddles: [
      [0.4, 0.66, 0.085],
      [0.66, 0.8, 0.065],
    ],
    sleepy: 1,
    butterflies: 0,
  },
  {
    calves: 6,
    time: 60,
    barn: [0.86, 0.74],
    fences: [
      [0.36, 0.32, 0.022, 0.68],
      [0.62, 0, 0.022, 0.6],
    ],
    puddles: [[0.5, 0.18, 0.06]],
    sleepy: 1,
    butterflies: 3,
  },
  {
    calves: 8,
    time: 72,
    barn: [0.86, 0.5],
    fences: [
      [0.3, 0.14, 0.022, 0.46],
      [0.56, 0.44, 0.022, 0.56],
      [0.56, 0, 0.022, 0.24],
    ],
    puddles: [
      [0.43, 0.84, 0.07],
      [0.18, 0.78, 0.06],
    ],
    sleepy: 2,
    butterflies: 2,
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
  };

  /* ---------- layout ---------- */
  const P = (nx, ny) => (portrait ? [ny * W, nx * H] : [nx * W, ny * H]);
  const R = ([x, y, w, h]) => (portrait ? { x: y * W, y: x * H, w: h * W, h: w * H } : { x: x * W, y: y * H, w: w * W, h: h * H });
  const calfR = () => 17 * u;
  const topY = () => Math.max(calfR() * 1.6, 58); // keep clear of the HUD
  const hearR = () => 150 * u;

  function layout() {
    const L = MEADOWS[s.level];
    const [bx, by] = P(L.barn[0], L.barn[1]);
    const bw = (portrait ? 0.34 : 0.18) * W;
    const bh = (portrait ? 0.15 : 0.34) * H;
    s.barn = { x: bx - bw / 2, y: by - bh / 2, w: bw, h: bh };
    s.fences = L.fences.map(R);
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
      s.decor.push({ x, y, kind: Math.random() < 0.28 ? "flower" : "grass", k: rnd(0.7, 1.2), ph: rnd(0, TAU) });
    }
  }

  function blocked(x, y, r) {
    for (const f of s.fences) if (x + r > f.x && x - r < f.x + f.w && y + r > f.y && y - r < f.y + f.h) return true;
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
      for (const c of s.calves) {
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
  const text = (x, y, str) => s.parts.push({ kind: "text", x, y, vx: 0, vy: -36 * u, life: 1.4, t: 0, str });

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
      if (s.left <= 0) {
        s.left = 0;
        s.phase = "lost";
        setFlute(f.x, f.y, false);
        sfx.lose();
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
            sfx.wake();
            text(c.x, c.y - r * 2, "!");
          }
        } else c.wake = Math.max(0, c.wake - dt * 0.5);
        continue;
      }

      let tx = c.x;
      let ty = c.y;
      let spd = 0;
      if (fd < hearR()) {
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
        if (fly) {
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
      const dvx = spd ? (dx / d) * spd : 0;
      const dvy = spd ? (dy / d) * spd : 0;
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

      // fences and puddles push back
      for (const fe of s.fences) {
        const nx = clamp(c.x, fe.x, fe.x + fe.w);
        const ny = clamp(c.y, fe.y, fe.y + fe.h);
        const ex = c.x - nx;
        const ey = c.y - ny;
        const ed = Math.hypot(ex, ey);
        if (ed < r) {
          if (ed > 0.001) {
            c.x = nx + (ex / ed) * r;
            c.y = ny + (ey / ed) * r;
          } else c.x = fe.x - r;
        }
      }
      for (const p of s.puddles) {
        const ex = c.x - p.x;
        const ey = c.y - p.y;
        const ed = Math.hypot(ex, ey) || 1;
        if (ed < p.r + r * 0.7) {
          c.x = p.x + (ex / ed) * (p.r + r * 0.7);
          c.y = p.y + (ey / ed) * (p.r + r * 0.7);
        }
      }
      c.x = clamp(c.x, r * 1.5, W - r * 1.5);
      c.y = clamp(c.y, topY(), H - r * 0.6);

      const sp = Math.hypot(c.vx, c.vy);
      c.walk += sp * dt * 0.16;
      if (Math.abs(c.vx) > 6 * u) c.face = c.vx > 0 ? 1 : -1;

      // home!
      const b = s.barn;
      if (playing && c.x > b.x && c.x < b.x + b.w && c.y > b.y && c.y < b.y + b.h) {
        c.mode = "home";
        c.slot = s.home;
        s.home += 1;
        c.happy = 2;
        sfx.moo(rnd(0.9, 1.2));
        sfx.bell();
        for (let i = 0; i < 5; i++) heart(c.x + rnd(-12, 12) * u, c.y - r, true);
        text(c.x, c.y - r * 2.1, `${c.name} is home!`);
        hooks.onHome?.(s.home, L.calves, c.name);
        if (s.home >= L.calves) {
          s.phase = "won";
          setFlute(f.x, f.y, false);
          const frac = s.left / s.time;
          const stars = frac > 0.45 ? 3 : frac > 0.18 ? 2 : 1;
          setTimeout(() => sfx.win(), 500);
          hooks.onWin?.({ level: s.level, stars, left: s.left });
        }
      }
    }

    for (const p of s.parts) {
      p.t += dt;
      p.x += p.vx * dt + (p.kind === "note" ? Math.sin(s.t * 4 + p.ph) * 18 * u * dt : 0);
      p.y += p.vy * dt;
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
    for (const p of s.puddles) drawPuddle(p);
    drawBarn();
    for (const fe of s.fences) drawFence(fe);
    const order = [...s.calves].sort((a, b) => a.y - b.y);
    for (const c of order) drawCalf(c);
    for (const b of s.flies) drawFly(b);
    drawFlute();

    for (const p of s.parts) {
      const a = Math.max(0, 1 - p.t / p.life);
      ctx.globalAlpha = a;
      if (p.kind === "heart") {
        ctx.fillStyle = C.azure;
        heartPath(p.x, p.y, p.r);
        ctx.fill();
      } else if (p.kind === "note") {
        ctx.fillStyle = C.ink;
        ctx.font = `700 ${Math.round(p.r * 2)}px "Newsreader", serif`;
        ctx.textAlign = "center";
        ctx.fillText(p.glyph, p.x, p.y);
      } else {
        ctx.fillStyle = C.ink;
        ctx.font = `800 ${Math.round(14 * u)}px "Barlow Condensed", sans-serif`;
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
  if (process.env.NODE_ENV !== "production") window.__calves = s; // dev-only test hook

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
    },
  };
}
