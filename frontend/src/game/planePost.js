/* Paper Plane Post — the engine. A small canvas game in the paper's own ink:
   keep the (smiling) plane aloft between newspaper columns, catch ✦ tokens, dodge the
   googly-eyed ink blots; a rare peacock feather grants a short shield. Five editions
   (levels): Morning → Afternoon (blots) → Evening (gusts) → Night (columns sway) →
   Special (everything). Pure canvas, no React inside. World units scale with height
   (u = H / 600) so it plays the same on any screen. */
import { FEATHER_PATHS } from "@/components/krishna/featherArt";
import { sfx } from "@/game/sfx";

const PLANE_PATHS = [
  ["M70 30 L4 50 L38 30 Z", "#c9c3b2"],
  ["M70 30 L38 30 L44 58 Z", "#eee9da"],
  ["M70 30 L4 8 L38 30 Z", "#ffffff"],
].map(([d, fill]) => [new Path2D(d), fill]);
const PLANE_LINES = [new Path2D("M70 30 L38 30"), new Path2D("M4 8 L38 30")];
const FEATHER_INK = { ink: 1, ink2: 0.85, eye: 0.92, barb: 0.55, barb2: 0.45, wisp: 0.5, wisp2: 0.35 };
const FEATHER_P2D = FEATHER_PATHS.map(([layer, d]) => [layer, new Path2D(d)]);

const SHIELD_S = 4.5;
const EXTRA_EVERY = 5;

/* Editions. `at` = columns passed when it starts. Speeds/gaps in world units. */
export const EDITIONS = [
  { at: 0, speed: 182, ramp: 1.4, gap: 230, gapMin: 208, spacing: 320, blot: 0, wind: 0, sway: 0, tint: 0, sky: "sun", feather: [9, 13] },
  { at: 8, speed: 206, ramp: 1.4, gap: 214, gapMin: 194, spacing: 302, blot: 0.24, wind: 0, sway: 0, tint: 0.025, sky: "sun", feather: [9, 13] },
  { at: 18, speed: 226, ramp: 1.4, gap: 202, gapMin: 184, spacing: 290, blot: 0.26, wind: 150, sway: 0, tint: 0.055, sky: "sunset", feather: [9, 13] },
  { at: 30, speed: 246, ramp: 1.4, gap: 192, gapMin: 176, spacing: 280, blot: 0.28, wind: 120, sway: 40, tint: 0.1, sky: "moon", feather: [8, 12] },
  { at: 44, speed: 264, ramp: 2.2, gap: 186, gapMin: 160, spacing: 270, blot: 0.32, wind: 160, sway: 46, tint: 0.045, sky: "stars", feather: [7, 10] },
];

const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const TAU = Math.PI * 2;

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

function circleRect(cx, cy, r, x, y, w, h) {
  const nx = clamp(cx, x, x + w);
  const ny = clamp(cy, y, y + h);
  return (cx - nx) ** 2 + (cy - ny) ** 2 < r * r;
}

export function createGame(canvas, hooks = {}) {
  const ctx = canvas.getContext("2d");
  let W = 0;
  let H = 0;
  let u = 1;
  let dpr = 1;
  let C = readColors();
  let featherSprite = null;

  const s = {
    phase: "ready", // ready | play | crash | over | paused
    t: 0,
    py: 0,
    vy: 0,
    angle: 0,
    squash: 0,
    face: "idle", // idle | happy | dizzy
    faceT: 0,
    blinkT: 2,
    cols: [],
    parts: [],
    trail: [],
    clouds: [],
    birds: [],
    town: [],
    passed: 0,
    tokens: 0,
    score: 0,
    level: 0,
    shield: 0,
    crashT: 0,
    shake: 0,
    nextFeather: 9,
    breather: 0,
    bgOff: 0,
    windPh: 0,
  };

  const E = () => EDITIONS[s.level];
  const inLevel = () => s.passed - E().at;
  const planeX = () => Math.max(W * 0.24, 80 * u);
  const groundY = () => H - 22 * u;
  const speed = () => Math.min(E().speed + 40, E().speed + E().ramp * inLevel()) * u;
  const gapSize = () => Math.max(E().gapMin, E().gap - 1.5 * inLevel()) * u;
  const spacing = () => Math.max(220, E().spacing - 1.2 * inLevel()) * u;
  const wind = () => (E().wind ? Math.sin(s.windPh) * E().wind * u : 0);
  const colY = (c) => c.gy + (c.sway ? Math.sin(s.t * 1.25 + c.ph) * c.sway : 0);

  function buildFeather() {
    const h = Math.round(60 * u * dpr);
    const w = Math.round(h * (4484 / 10309));
    const c = document.createElement("canvas");
    c.width = Math.max(1, w);
    c.height = Math.max(1, h);
    const g = c.getContext("2d");
    g.scale(h / 10309, h / 10309);
    g.translate(-1226, 1011);
    g.translate(3846, 3846);
    g.rotate(-Math.PI / 4);
    g.translate(-3846, -3846);
    for (const [layer, p] of FEATHER_P2D) {
      g.globalAlpha = layer === "pupil" ? 1 : FEATHER_INK[layer] ?? 1;
      g.fillStyle = layer === "pupil" ? C.azure : C.ink;
      g.fill(p, "evenodd");
    }
    featherSprite = c;
  }

  function buildScenery() {
    s.clouds = Array.from({ length: 4 }, (_, i) => ({
      x: (i + rnd(0, 0.6)) * (W / 3.2),
      y: rnd(0.08, 0.42) * H,
      k: rnd(0.7, 1.15),
      face: Math.random() < 0.6,
      ph: rnd(0, TAU),
    }));
    s.town = [];
    let x = 0;
    while (x < W + 200 * u) {
      const w = rnd(34, 70) * u;
      s.town.push({ x, w, h: rnd(26, 62) * u, roof: Math.random() < 0.55, win: Math.floor(rnd(1, 3.99)) });
      x += w + rnd(4, 16) * u;
    }
    s.birds = [];
  }

  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = Math.max(1, r.width);
    H = Math.max(1, r.height);
    u = H / 600;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    if (s.phase === "ready") s.py = H * 0.45;
    buildFeather();
    buildScenery();
    draw();
  }

  function setColors() {
    C = readColors();
    buildFeather();
    draw();
  }

  function reset() {
    Object.assign(s, {
      t: 0,
      py: H * 0.45,
      vy: 0,
      angle: 0,
      squash: 0,
      face: "idle",
      faceT: 0,
      cols: [],
      parts: [],
      trail: [],
      passed: 0,
      tokens: 0,
      score: 0,
      level: 0,
      shield: 0,
      crashT: 0,
      shake: 0,
      nextFeather: 9,
      breather: 0,
      windPh: 0,
    });
    hooks.onScore?.(0, 0);
  }

  function spawnColumn() {
    const gap = gapSize();
    const sway = E().sway * u * (Math.random() < 0.7 ? 1 : 0);
    const top = 34 * u + gap / 2 + sway;
    const bottom = groundY() - 70 * u - gap / 2 - sway;
    const prev = s.cols.length ? s.cols[s.cols.length - 1].gy : H * 0.45;
    const swing = H * 0.34;
    const gy = clamp(rnd(prev - swing, prev + swing), top, Math.max(top, bottom));
    const w = 76 * u;
    const sp = spacing();
    const lastX = s.cols.length ? s.cols[s.cols.length - 1].x : W + 60 * u;
    let x = s.cols.length ? lastX + sp : W + 60 * u;
    if (s.breather) {
      x += s.breather;
      s.breather = 0;
    }
    const n = s.passed + s.cols.length;
    const col = {
      x,
      w,
      gy,
      gap,
      sp,
      sway,
      ph: rnd(0, TAU),
      passed: false,
      lines: Array.from({ length: 60 }, () => rnd(0.45, 0.95)),
      token: Math.random() < 0.74 ? { dy: rnd(-0.22, 0.22) * gap, ph: rnd(0, TAU), taken: false } : null,
      mid: Math.random() < 0.45 ? { ox: sp / 2, ph: rnd(0, TAU), taken: false } : null,
      blot: Math.random() < E().blot ? { ph: rnd(0, TAU), amp: gap * 0.22, r: 13 * u, alive: true, blink: rnd(1, 4) } : null,
      feather: null,
    };
    if (n >= s.nextFeather && !col.blot) {
      col.feather = { taken: false };
      col.token = null;
      const [a, b] = E().feather;
      s.nextFeather = n + Math.round(rnd(a, b));
    }
    if (col.mid) col.mid.y = clamp(gy + rnd(-0.3, 0.3) * H, 60 * u, groundY() - 80 * u);
    s.cols.push(col);
  }

  /* ---------- particles ---------- */
  function burst(x, y, n, color, sp = 220, kind = "dot") {
    for (let i = 0; i < n; i++) {
      const a = rnd(0, TAU);
      const v = rnd(0.3, 1) * sp * u;
      s.parts.push({ kind, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rnd(1.5, 4) * u, life: rnd(0.5, 0.9), t: 0, color, rot: rnd(0, TAU) });
    }
  }
  const float = (x, y, text, color) => s.parts.push({ kind: "text", x, y, vx: 0, vy: -48 * u, life: 0.85, t: 0, text, color });
  const heart = (x, y) => s.parts.push({ kind: "heart", x, y, vx: rnd(-20, 20) * u, vy: -70 * u, life: 0.9, t: 0, r: rnd(5, 7) * u, color: C.azure });

  function setFace(f, dur) {
    s.face = f;
    s.faceT = dur;
  }

  function collect(x, y) {
    s.tokens += 1;
    s.score += 1;
    sfx.token(s.tokens);
    float(x, y - 16 * u, "+1", C.azure);
    burst(x, y, 6, C.azure, 120, "star");
    heart(planeX() + 6 * u, s.py - 16 * u);
    setFace("happy", 0.45);
    hooks.onScore?.(s.score, s.tokens);
    if (s.tokens % EXTRA_EVERY === 0) {
      sfx.extra();
      hooks.onExtra?.(s.tokens / EXTRA_EVERY - 1);
    }
  }

  function levelUp() {
    s.level += 1;
    s.breather = W * 0.4;
    sfx.level();
    for (let i = 0; i < 26; i++) {
      s.parts.push({ kind: "star", x: rnd(0, W), y: rnd(-20, H * 0.3), vx: rnd(-30, 30) * u, vy: rnd(40, 140) * u, r: rnd(2, 4) * u, life: rnd(1, 1.6), t: 0, color: i % 3 ? C.ink : C.azure, rot: rnd(0, TAU) });
    }
    setFace("happy", 1.2);
    hooks.onLevel?.(s.level);
  }

  function crash() {
    if (s.phase !== "play") return;
    s.phase = "crash";
    s.crashT = 0;
    s.shake = 0.35;
    s.vy = -260 * u;
    setFace("dizzy", 99);
    sfx.crash();
    burst(planeX(), s.py, 18, C.ink, 300);
  }

  function flap() {
    if (s.phase === "ready") {
      reset();
      s.phase = "play";
      sfx.ambient.start("sky");
      hooks.onStart?.();
    }
    if (s.phase === "paused") {
      s.phase = "play";
      hooks.onResume?.();
    }
    if (s.phase !== "play") return;
    s.vy = -440 * u;
    s.squash = 1;
    sfx.flap();
  }

  /* ---------- simulation ---------- */
  function step(dt) {
    s.t += dt;
    const px = planeX();
    const gY = groundY();
    if (s.shake > 0) s.shake -= dt;
    if (s.squash > 0) s.squash = Math.max(0, s.squash - dt * 5);
    if (s.faceT > 0) {
      s.faceT -= dt;
      if (s.faceT <= 0 && s.face !== "dizzy") s.face = "idle";
    }
    s.blinkT -= dt;
    if (s.blinkT < -0.12) s.blinkT = rnd(2, 4.5);

    const playing = s.phase === "play";
    const v = playing ? speed() : s.phase === "ready" ? 50 * u : s.phase === "crash" ? speed() * Math.max(0, 1 - s.crashT * 2) : 0;

    // scenery drifts at its own depth
    s.bgOff += v * 0.3 * dt;
    for (const c of s.clouds) {
      c.x -= v * 0.16 * c.k * dt;
      if (c.x < -140 * u) {
        c.x = W + rnd(20, 160) * u;
        c.y = rnd(0.08, 0.42) * H;
        c.face = Math.random() < 0.6;
      }
    }
    for (const b of s.town) b.x -= v * 0.45 * dt;
    while (s.town.length && s.town[0].x + s.town[0].w < -10) {
      const last = s.town[s.town.length - 1];
      const b = s.town.shift();
      const w = rnd(34, 70) * u;
      Object.assign(b, { x: last.x + last.w + rnd(4, 16) * u, w, h: rnd(26, 62) * u, roof: Math.random() < 0.55, win: Math.floor(rnd(1, 3.99)) });
      s.town.push(b);
    }
    if (Math.random() < dt * 0.25 && s.birds.length < 3) s.birds.push({ x: W + 20 * u, y: rnd(0.1, 0.35) * H, ph: rnd(0, TAU), k: rnd(0.8, 1.2) });
    for (const b of s.birds) b.x -= (v * 0.5 + 40 * u) * b.k * dt;
    s.birds = s.birds.filter((b) => b.x > -30 * u);

    if (s.phase === "ready") {
      s.py = H * 0.45 + Math.sin(s.t * 2.4) * 10 * u;
      s.angle = Math.sin(s.t * 2.4 + 1) * 0.06;
    }

    if (playing || s.phase === "crash") {
      s.windPh += dt * 1.5;
      const g = 1550 * u + (playing ? wind() : 0);
      s.vy = Math.min(s.vy + g * dt, 720 * u);
      s.py += s.vy * dt;
      const target = clamp(s.vy / (720 * u), -0.6, 1) * (s.phase === "crash" ? 1.6 : 0.85);
      s.angle += (target - s.angle) * Math.min(1, dt * 10);
      if (s.py < 14 * u) {
        s.py = 14 * u;
        s.vy = Math.max(0, s.vy);
      }
    }

    if (playing) {
      if (s.shield > 0) s.shield -= dt;
      const next = EDITIONS[s.level + 1];
      if (next && s.passed >= next.at) levelUp();
      if (!s.cols.length || s.cols[s.cols.length - 1].x < W + 40 * u) spawnColumn();

      const r = 12 * u;
      for (const c of s.cols) {
        c.x -= v * dt;
        const gy = colY(c);
        const top = gy - c.gap / 2;
        const bot = gy + c.gap / 2;
        if (!c.passed && c.x + c.w < px - r) {
          c.passed = true;
          s.passed += 1;
          s.score += 1;
          sfx.pass();
          hooks.onScore?.(s.score, s.tokens);
        }
        if (s.shield <= 0 && (circleRect(px, s.py, r, c.x, -50, c.w, top + 50) || circleRect(px, s.py, r, c.x, bot, c.w, gY - bot))) crash();
        if (c.token && !c.token.taken) {
          const tx = c.x + c.w / 2;
          const ty = gy + c.token.dy;
          if ((px - tx) ** 2 + (s.py - ty) ** 2 < (r + 13 * u) ** 2) {
            c.token.taken = true;
            collect(tx, ty);
          }
        }
        if (c.mid && !c.mid.taken) {
          const tx = c.x + c.w + c.mid.ox;
          if ((px - tx) ** 2 + (s.py - c.mid.y) ** 2 < (r + 13 * u) ** 2) {
            c.mid.taken = true;
            collect(tx, c.mid.y);
          }
        }
        if (c.blot && c.blot.alive) {
          const bx = c.x + c.w / 2;
          const by = gy + Math.sin(s.t * 2.2 + c.blot.ph) * c.blot.amp;
          if ((px - bx) ** 2 + (s.py - by) ** 2 < (r + c.blot.r) ** 2) {
            if (s.shield > 0) {
              c.blot.alive = false;
              burst(bx, by, 12, C.ink, 220);
              burst(bx, by, 6, C.azure, 160, "star");
              float(bx, by - 18 * u, "poof!", C.ink);
              sfx.pop();
            } else crash();
          }
        }
        if (c.feather && !c.feather.taken) {
          const fx = c.x + c.w / 2;
          if ((px - fx) ** 2 + (s.py - gy) ** 2 < (r + 20 * u) ** 2) {
            c.feather.taken = true;
            s.shield = SHIELD_S;
            sfx.feather();
            float(fx, gy - 28 * u, "feather shield!", C.azure);
            burst(fx, gy, 10, C.azure, 140, "star");
            setFace("happy", 1);
            hooks.onShield?.(SHIELD_S);
          }
        }
      }
      s.cols = s.cols.filter((c) => c.x + c.w + c.sp > -40 * u);
      if (s.py + r > gY) crash();
    }

    if (s.phase === "crash") {
      s.crashT += dt;
      if (s.py > gY - 10 * u) {
        s.py = gY - 10 * u;
        s.vy = 0;
      }
      if (s.crashT > 0.9) {
        s.phase = "over";
        sfx.lose();
        hooks.onOver?.({ score: s.score, tokens: s.tokens, passed: s.passed, level: s.level });
      }
    }

    for (const p of s.trail) p.x -= v * dt;
    if (playing || s.phase === "ready") s.trail.push({ x: px - 24 * u, y: s.py + 4 * u });
    while (s.trail.length > 46 || (s.trail[0] && s.trail[0].x < -10)) s.trail.shift();

    for (const p of s.parts) {
      p.t += dt;
      p.x += p.vx * dt - (playing ? v * dt * 0.5 : 0);
      p.y += p.vy * dt;
      if (p.kind === "dot" || p.kind === "star") p.vy += 500 * u * dt;
      if (p.rot != null) p.rot += dt * 4;
    }
    s.parts = s.parts.filter((p) => p.t < p.life);
  }

  /* ---------- drawing helpers ---------- */
  function starPath(x, y, r, rot = 0, inner = 0.36) {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = rot + (i * Math.PI) / 4;
      const rr = i % 2 === 0 ? r : r * inner;
      ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    ctx.closePath();
  }

  function heartPath(x, y, r) {
    ctx.beginPath();
    ctx.moveTo(x, y + r * 0.9);
    ctx.bezierCurveTo(x - r * 1.4, y - r * 0.1, x - r * 0.6, y - r * 1.2, x, y - r * 0.45);
    ctx.bezierCurveTo(x + r * 0.6, y - r * 1.2, x + r * 1.4, y - r * 0.1, x, y + r * 0.9);
    ctx.closePath();
  }

  function token(x, y, ph) {
    // smooth: every motion is driven by the clock and the token's own phase,
    // never by its (moving) x position
    const by = y + Math.sin(s.t * 3 + ph) * 3 * u;
    const k = 1 + 0.08 * Math.sin(s.t * 5 + ph);
    ctx.save();
    ctx.globalAlpha = 0.14;
    ctx.fillStyle = C.azure;
    ctx.beginPath();
    ctx.arc(x, by, 17 * u * k, 0, TAU);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = C.azure;
    starPath(x, by, 11.5 * u * k, s.t * 0.9 + ph);
    ctx.fill();
    const tw = Math.max(0, Math.sin(s.t * 4 + ph * 2));
    if (tw > 0.2) {
      ctx.globalAlpha = tw;
      ctx.fillStyle = C.ink;
      starPath(x + 11 * u, by - 10 * u, 3.2 * u * tw, 0, 0.25);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  function cloud(c) {
    const r = 22 * u * c.k;
    const x = c.x;
    const y = c.y + Math.sin(s.t * 0.6 + c.ph) * 3 * u;
    ctx.save();
    ctx.fillStyle = C.card;
    ctx.strokeStyle = C.rule;
    ctx.lineWidth = Math.max(1, 1.5 * u);
    ctx.setLineDash([4 * u, 3 * u]);
    ctx.beginPath();
    ctx.arc(x, y, r, Math.PI * 0.5, Math.PI * 1.5);
    ctx.arc(x + r * 0.9, y - r * 0.55, r * 0.9, Math.PI, TAU);
    ctx.arc(x + r * 2, y - r * 0.2, r * 0.8, Math.PI * 1.2, Math.PI * 0.4);
    ctx.lineTo(x, y + r);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);
    if (c.face) {
      // sleepy little cloud: closed eyes + smile
      ctx.strokeStyle = C.soft;
      ctx.lineWidth = Math.max(1, 1.4 * u);
      const fx = x + r * 0.9;
      const fy = y - r * 0.05;
      ctx.beginPath();
      ctx.arc(fx - 6 * u * c.k, fy, 2.4 * u * c.k, Math.PI * 0.15, Math.PI * 0.85);
      ctx.moveTo(fx + 8.4 * u * c.k, fy);
      ctx.arc(fx + 6 * u * c.k, fy, 2.4 * u * c.k, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(fx, fy + 4 * u * c.k, 2.6 * u * c.k, Math.PI * 0.1, Math.PI * 0.9);
      ctx.stroke();
    }
    ctx.restore();
  }

  function sky() {
    const kind = E().sky;
    const x = W - 70 * u;
    const y = kind === "sunset" ? H * 0.5 : 62 * u;
    ctx.save();
    ctx.strokeStyle = C.ink;
    ctx.fillStyle = C.card;
    ctx.lineWidth = Math.max(1.2, 2 * u);
    if (kind === "sun" || kind === "sunset" || kind === "stars") {
      const r = 22 * u;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(s.t * 0.3);
      for (let i = 0; i < 10; i++) {
        ctx.rotate(TAU / 10);
        ctx.beginPath();
        ctx.moveTo(r + 5 * u, 0);
        ctx.lineTo(r + (i % 2 ? 10 : 14) * u, 0);
        ctx.stroke();
      }
      ctx.restore();
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = C.ink;
      const blink = s.blinkT < 0 ? 0.2 : 1;
      ctx.beginPath();
      ctx.ellipse(x - 7 * u, y - 3 * u, 2.2 * u, 2.6 * u * blink, 0, 0, TAU);
      ctx.ellipse(x + 7 * u, y - 3 * u, 2.2 * u, 2.6 * u * blink, 0, 0, TAU);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, y + 3 * u, 6 * u, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = C.rule;
      ctx.beginPath();
      ctx.ellipse(x - 13 * u, y + 4 * u, 3.5 * u, 2.2 * u, 0, 0, TAU);
      ctx.ellipse(x + 13 * u, y + 4 * u, 3.5 * u, 2.2 * u, 0, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 1;
    } else {
      // sleepy crescent moon
      const r = 20 * u;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = C.paper;
      ctx.beginPath();
      ctx.arc(x + 9 * u, y - 6 * u, r * 0.85, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = C.ink;
      ctx.beginPath();
      ctx.arc(x - 8 * u, y + 1 * u, 2.4 * u, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
      ctx.font = `700 ${Math.round(11 * u)}px "Barlow Condensed", sans-serif`;
      ctx.fillStyle = C.soft;
      ctx.fillText("z", x + 16 * u, y - 18 * u + Math.sin(s.t * 2) * 2 * u);
      ctx.fillText("z", x + 24 * u, y - 28 * u + Math.sin(s.t * 2 + 1) * 2 * u);
    }
    ctx.restore();
    if (kind === "moon" || kind === "stars") {
      ctx.fillStyle = kind === "stars" ? C.azure : C.soft;
      for (let i = 0; i < 14; i++) {
        const sx = ((i * 0.137 * 7919) % 1) * W;
        const sy = ((i * 0.071 * 6151) % 1) * H * 0.45 + 12 * u;
        const tw = 0.5 + 0.5 * Math.sin(s.t * 2.2 + i);
        ctx.globalAlpha = 0.25 + 0.6 * tw;
        starPath(sx, sy, (2 + 1.6 * tw) * u, 0, 0.3);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  }

  function town() {
    const gY = groundY();
    ctx.save();
    ctx.strokeStyle = C.rule;
    ctx.fillStyle = C.paper;
    ctx.lineWidth = Math.max(1, 1.5 * u);
    for (const b of s.town) {
      const top = gY - b.h;
      ctx.beginPath();
      ctx.rect(b.x, top, b.w, b.h);
      ctx.fill();
      ctx.stroke();
      if (b.roof) {
        ctx.beginPath();
        ctx.moveTo(b.x - 3 * u, top);
        ctx.lineTo(b.x + b.w / 2, top - b.w * 0.42);
        ctx.lineTo(b.x + b.w + 3 * u, top);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      for (let i = 0; i < b.win; i++) {
        const wx = b.x + 8 * u + i * ((b.w - 16 * u) / Math.max(1, b.win));
        ctx.strokeRect(wx, top + 9 * u, 7 * u, 8 * u);
      }
    }
    ctx.restore();
  }

  function drawColumn(c) {
    const gY = groundY();
    const gy = colY(c);
    const top = gy - c.gap / 2;
    const bot = gy + c.gap / 2;
    const lw = Math.max(1.5, 2 * u);
    const block = (y0, y1, capAtBottom) => {
      const h = y1 - y0;
      if (h <= 0) return;
      ctx.fillStyle = C.card;
      ctx.fillRect(c.x, y0, c.w, h);
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = lw;
      ctx.strokeRect(c.x, y0, c.w, h);
      ctx.fillStyle = C.rule;
      const pad = 8 * u;
      const lh = 7 * u;
      const capH = 22 * u;
      const startY = capAtBottom ? y0 + pad : y0 + capH + pad;
      const endY = capAtBottom ? y1 - capH - pad : y1 - pad;
      let i = 0;
      for (let y = startY; y < endY; y += lh, i++) {
        ctx.fillRect(c.x + pad, y, (c.w - pad * 2) * c.lines[i % c.lines.length], Math.max(1, 2.2 * u));
      }
      const cy = capAtBottom ? y1 - capH : y0;
      ctx.fillStyle = C.ink;
      ctx.fillRect(c.x + pad, cy + 6 * u, c.w - pad * 2, 6 * u);
      ctx.fillRect(c.x, capAtBottom ? y1 - 3 * u : y0 + 1 * u, c.w, Math.max(1, 1.2 * u));
      ctx.fillRect(c.x + pad, cy + 15 * u, (c.w - pad * 2) * 0.6, 2.4 * u);
    };
    block(-4, top, true);
    block(bot, gY, false);
  }

  function inkling(b, x, y) {
    const r = b.r;
    ctx.fillStyle = C.ink;
    ctx.beginPath();
    const n = 16;
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * TAU;
      const rr = r * (1 + 0.14 * Math.sin(a * 3 + b.ph + s.t * 2) + 0.08 * Math.sin(a * 5 - s.t * 3));
      ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fill();
    for (let i = 0; i < 3; i++) {
      const a = b.ph + i * 2.1;
      ctx.beginPath();
      ctx.arc(x + Math.cos(a) * r * 1.55, y + Math.sin(a) * r * 1.45, r * (0.12 + 0.05 * i), 0, TAU);
      ctx.fill();
    }
    // googly eyes that watch the plane
    const dx = planeX() - x;
    const dy = s.py - y;
    const d = Math.hypot(dx, dy) || 1;
    const lx = (dx / d) * r * 0.12;
    const ly = (dy / d) * r * 0.12;
    const blink = Math.sin(s.t * 1.3 + b.blink * 3) > 0.97 ? 0.15 : 1;
    for (const ex of [-0.36, 0.36]) {
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.ellipse(x + ex * r, y - r * 0.15, r * 0.3, r * 0.34 * blink, 0, 0, TAU);
      ctx.fill();
      if (blink > 0.5) {
        ctx.fillStyle = "#121212";
        ctx.beginPath();
        ctx.arc(x + ex * r + lx, y - r * 0.15 + ly, r * 0.15, 0, TAU);
        ctx.fill();
      }
    }
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = Math.max(1, 1.4 * u);
    ctx.beginPath();
    ctx.arc(x, y + r * 0.38, r * 0.16, 0, TAU);
    ctx.stroke();
  }

  function drawPlane() {
    const px = planeX();
    const sq = s.squash;
    ctx.save();
    ctx.translate(px, s.py);
    ctx.rotate(s.angle);
    ctx.scale(1 + 0.12 * sq, 1 - 0.1 * sq);
    const k = 0.7 * u;
    ctx.scale(k, k);
    ctx.translate(-40, -30);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.strokeStyle = "#121212";
    for (const [p, fill] of PLANE_PATHS) {
      ctx.fillStyle = fill;
      ctx.fill(p);
      ctx.lineWidth = 2.4;
      ctx.stroke(p);
    }
    ctx.lineWidth = 1.4;
    ctx.globalAlpha = 0.5;
    for (const p of PLANE_LINES) ctx.stroke(p);
    ctx.globalAlpha = 1;

    // the face, on the keel panel under the wing
    ctx.fillStyle = "#121212";
    ctx.strokeStyle = "#121212";
    ctx.lineWidth = 2;
    const eyes = [
      [46.5, 35.5],
      [55.5, 35],
    ];
    if (s.face === "dizzy") {
      for (const [ex, ey] of eyes) {
        ctx.beginPath();
        ctx.moveTo(ex - 2.6, ey - 2.6);
        ctx.lineTo(ex + 2.6, ey + 2.6);
        ctx.moveTo(ex + 2.6, ey - 2.6);
        ctx.lineTo(ex - 2.6, ey + 2.6);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(51, 41.5, 1.9, 0, TAU);
      ctx.stroke();
    } else if (s.face === "happy" || sq > 0.5) {
      for (const [ex, ey] of eyes) {
        ctx.beginPath();
        ctx.arc(ex, ey + 1.2, 2.8, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(51, 39.2, 3.4, Math.PI * 0.1, Math.PI * 0.9);
      ctx.fill();
    } else {
      const blink = s.blinkT < 0 ? 0.18 : 1;
      for (const [ex, ey] of eyes) {
        ctx.beginPath();
        ctx.ellipse(ex, ey, 2.4, 2.9 * blink, 0, 0, TAU);
        ctx.fill();
        if (blink > 0.5) {
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(ex + 0.9, ey - 1.1, 0.9, 0, TAU);
          ctx.fill();
          ctx.fillStyle = "#121212";
        }
      }
      ctx.beginPath();
      ctx.arc(51, 39, 2.8, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
    }
    // blush
    ctx.globalAlpha = 0.6;
    ctx.fillStyle = "#e7b9b0";
    ctx.beginPath();
    ctx.ellipse(43.2, 40, 2.6, 1.6, 0.2, 0, TAU);
    ctx.moveTo(61.2, 39.4);
    ctx.ellipse(58.6, 39.4, 2.6, 1.6, -0.2, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.restore();

    if (s.face === "dizzy") {
      for (let i = 0; i < 3; i++) {
        const a = s.t * 6 + (i * TAU) / 3;
        ctx.fillStyle = i === 1 ? C.azure : C.ink;
        starPath(px + Math.cos(a) * 16 * u, s.py - 22 * u + Math.sin(a) * 5 * u, 4 * u, a, 0.35);
        ctx.fill();
      }
    }

    if (s.shield > 0) {
      const blink = s.shield < 1.2 ? (Math.sin(s.t * 26) > 0 ? 1 : 0.25) : 1;
      ctx.save();
      ctx.globalAlpha = 0.9 * blink;
      ctx.strokeStyle = C.azure;
      ctx.lineWidth = 2 * u;
      ctx.setLineDash([5 * u, 5 * u]);
      ctx.lineDashOffset = -s.t * 40 * u;
      ctx.beginPath();
      ctx.arc(px, s.py, 31 * u, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }
  }

  function draw() {
    if (!W) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const shake = s.shake > 0 ? s.shake * 14 * u : 0;
    ctx.save();
    if (shake) ctx.translate(rnd(-shake, shake), rnd(-shake, shake));

    ctx.fillStyle = C.paper;
    ctx.fillRect(-20, -20, W + 40, H + 40);
    if (E().tint) {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, C.azure);
      g.addColorStop(1, C.paper);
      ctx.globalAlpha = E().tint * 2.2;
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 1;
    }

    ctx.fillStyle = C.rule;
    ctx.globalAlpha = 0.6;
    const gap = 150 * u;
    const off = s.bgOff % gap;
    for (let x = -off; x < W; x += gap) ctx.fillRect(x, 0, 1, H);
    ctx.globalAlpha = 1;

    sky();
    for (const c of s.clouds) cloud(c);
    ctx.strokeStyle = C.soft;
    ctx.lineWidth = Math.max(1, 1.5 * u);
    for (const b of s.birds) {
      const f = Math.sin(s.t * 10 + b.ph) * 4 * u;
      ctx.beginPath();
      ctx.moveTo(b.x - 7 * u, b.y - f);
      ctx.quadraticCurveTo(b.x - 3 * u, b.y - 2 * u, b.x, b.y);
      ctx.quadraticCurveTo(b.x + 3 * u, b.y - 2 * u, b.x + 7 * u, b.y - f);
      ctx.stroke();
    }
    town();

    // gusts: drifting streaks that lean with the wind
    if (E().wind && s.phase === "play") {
      const w = Math.sin(s.windPh);
      ctx.save();
      ctx.strokeStyle = C.soft;
      ctx.globalAlpha = 0.25 + 0.3 * Math.abs(w);
      ctx.lineWidth = Math.max(1, 1.4 * u);
      for (let i = 0; i < 7; i++) {
        const x = W + 60 * u - ((s.t * 420 * u + i * 173 * u) % (W + 120 * u));
        const y = ((i * 0.618 * 1000) % 1) * H * 0.85 + 30 * u;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + 34 * u, y - w * 12 * u);
        ctx.stroke();
      }
      ctx.restore();
    }

    if (s.trail.length > 2) {
      ctx.save();
      ctx.strokeStyle = C.ink;
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = Math.max(1, 1.6 * u);
      ctx.setLineDash([2 * u, 7 * u]);
      ctx.beginPath();
      s.trail.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
      ctx.stroke();
      ctx.restore();
    }

    for (const c of s.cols) {
      drawColumn(c);
      const gy = colY(c);
      if (c.token && !c.token.taken) token(c.x + c.w / 2, gy + c.token.dy, c.token.ph);
      if (c.mid && !c.mid.taken) token(c.x + c.w + c.mid.ox, c.mid.y, c.mid.ph);
      if (c.blot && c.blot.alive) inkling(c.blot, c.x + c.w / 2, gy + Math.sin(s.t * 2.2 + c.blot.ph) * c.blot.amp);
      if (c.feather && !c.feather.taken && featherSprite) {
        const hx = c.x + c.w / 2;
        const hy = gy + Math.sin(s.t * 3) * 5 * u;
        ctx.save();
        ctx.globalAlpha = 0.16 + 0.06 * Math.sin(s.t * 5);
        ctx.fillStyle = C.azure;
        ctx.beginPath();
        ctx.arc(hx, hy, 27 * u, 0, TAU);
        ctx.fill();
        ctx.globalAlpha = 0.7;
        ctx.strokeStyle = C.azure;
        ctx.lineWidth = 1.4 * u;
        ctx.setLineDash([3 * u, 4 * u]);
        ctx.lineDashOffset = s.t * 20 * u;
        ctx.stroke();
        ctx.restore();
        const fw = featherSprite.width / dpr;
        const fh = featherSprite.height / dpr;
        ctx.save();
        ctx.translate(hx, hy);
        ctx.rotate(0.35 + Math.sin(s.t * 2) * 0.12);
        ctx.drawImage(featherSprite, -fw / 2, -fh / 2, fw, fh);
        ctx.restore();
      }
    }

    const gY = groundY();
    ctx.fillStyle = C.paper2;
    ctx.fillRect(0, gY, W, H - gY);
    ctx.fillStyle = C.ink;
    ctx.fillRect(0, gY, W, Math.max(2, 3 * u));
    ctx.fillRect(0, gY + 6 * u, W, Math.max(1, 1 * u));

    drawPlane();

    for (const p of s.parts) {
      const a = Math.max(0, 1 - p.t / p.life);
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      if (p.kind === "text") {
        ctx.font = `700 ${Math.round(13 * u)}px "Barlow Condensed", sans-serif`;
        ctx.textAlign = "center";
        ctx.fillText(p.text.toUpperCase(), p.x, p.y);
      } else if (p.kind === "heart") {
        heartPath(p.x, p.y, p.r * (0.8 + 0.4 * a));
        ctx.fill();
      } else if (p.kind === "star") {
        starPath(p.x, p.y, p.r * 1.4, p.rot, 0.35);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, TAU);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  let raf = 0;
  let last = 0;
  function frame(now) {
    const dt = Math.min(1 / 30, (now - (last || now)) / 1000);
    last = now;
    if (s.phase !== "paused" && s.phase !== "over") step(dt);
    draw();
    raf = requestAnimationFrame(frame);
  }

  resize();
  raf = requestAnimationFrame(frame);
  if (process.env.NODE_ENV !== "production") window.__ppp = { s, planeX, groundY, flap }; // dev-only test hook

  return {
    flap,
    resize,
    setColors,
    get phase() {
      return s.phase;
    },
    restart() {
      reset();
      s.phase = "ready";
      flap();
    },
    pause() {
      if (s.phase === "play") {
        s.phase = "paused";
        hooks.onPause?.();
      }
    },
    destroy() {
      cancelAnimationFrame(raf);
      sfx.ambient.stop();
    },
  };
}
