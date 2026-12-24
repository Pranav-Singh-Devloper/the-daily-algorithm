/* Matki Phod — the engine. A Dahi Handi pyramid, one govinda at a time.
   The next govinda swings on a rope; tap to let go. He lands on the shoulders of the
   one below: line him up for a Perfect, lean the pyramid too far and it tumbles.
   Each matki hangs higher than the last; when the pyramid reaches it, the top govinda
   breaks it and makhan rains down. Endless: the height is the score.
   World units: x from the centre line, y up from the ground; screen = units × u.
   Pure canvas, no React inside. */
import { sfx } from "@/game/sfx";

const TAU = Math.PI * 2;
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const T = 40; // one layer of the pyramid
const HOLD = 22; // the furthest a govinda can land off-centre and still hold on
const MOMENTUM = 0.16; // share of the swing he keeps when he lets go
const PERFECT = 3;
const TOPPLE = 26; // overhang (weight above vs the govinda below) that tumbles it
const WORRY = 17;
const G = 2300; // fall gravity, units/s²
const BLUSH = "#e7b9b0";
const BUTTER = "#fffaf0";

/* Handis: `at` = layers (base row included) the pyramid needs to reach it. */
export const HANDIS = [
  { at: 4, swing: 1.7, wind: 0.6 },
  { at: 8, swing: 2.0, wind: 0.8 },
  { at: 13, swing: 2.3, wind: 1 },
  { at: 19, swing: 2.6, wind: 1.15 },
  { at: 26, swing: 2.9, wind: 1.3 },
];
export const handiAt = (k) =>
  k < HANDIS.length ? HANDIS[k].at : HANDIS[HANDIS.length - 1].at + 8 * (k - HANDIS.length + 1);
const handiCfg = (k) => {
  if (k < HANDIS.length) return HANDIS[k];
  const x = k - HANDIS.length + 1;
  return { at: handiAt(k), swing: Math.min(3.6, 2.9 + 0.15 * x), wind: Math.min(1.8, 1.3 + 0.1 * x) };
};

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

const traits = () => ({ tail: Math.random() < 0.5 ? 1 : -1, tuft: Math.floor(rnd(0, 3)), ph: rnd(0, TAU), sash: Math.random() < 0.5 });
const hash = (a, b) => {
  const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export function createHandi(canvas, hooks = {}) {
  const ctx = canvas.getContext("2d");
  let W = 0;
  let H = 0;
  let u = 1;
  let dpr = 1;
  let C = readColors();
  let raf = 0;
  let last = 0;

  const s = {
    phase: "ready", // ready | play | topple | over | paused
    t: 0,
    cam: 0,
    tiers: [],
    hang: null,
    fallers: [],
    parts: [],
    clouds: [],
    lives: 3,
    combo: 0,
    bestCombo: 0,
    perfects: 0,
    handi: 0,
    phod: null,
    swayPh: 0,
    th: 0,
    om: 0,
    bendP: 1.15,
    toppling: null,
    worryT: 0,
    cheer: 0,
    endT: 0,
    endWhy: "",
    potShake: 0,
  };

  /* ---------- geometry ---------- */
  const groundY = () => H - 40 * u;
  const X = (wx) => W / 2 + wx * u;
  const Y = (wy) => groundY() + (s.cam - wy) * u;
  const hangFeetY = () => H * 0.26; // screen y of the swinging govinda's feet
  const pivY = () => -H * 0.7; // a long rope from far above: a flat, readable swing
  const swingA = () => Math.min((W * 0.3) / u, 120); // units
  const bw = () => clamp(W * 0.14, 46 * u, 150 * u); // building width, px
  const cfg = () => handiCfg(s.handi);
  const n = () => s.tiers.length;
  const lean = () => {
    if (s.tiers.length < 2) return 0;
    let a = 0;
    for (let i = 1; i < s.tiers.length; i++) a += s.tiers[i].x;
    return a / (s.tiers.length - 1);
  };
  const camTarget = () => (s.toppling ? 0 : Math.max(0, n() * T - (groundY() - H * 0.62) / u));
  const potBottom = (k) => (handiAt(k) - 1) * T + 64; // world y

  /* The pyramid is a springy chain: tier i leans by a_i = θ·(i/(N−1))^p, so it bends
     more towards the top. θ is a damped spring pulled by wind and by every landing,
     and sagging towards the heavy side. Returns each tier's feet (x, y) and angle. */
  function pose() {
    const N = s.tiers.length;
    const out = [{ x: s.tiers[0].x, y: 0, a: 0 }];
    const p = s.bendP;
    for (let i = 1; i < N; i++) {
      const a = s.th * Math.pow(i / Math.max(1, N - 1), p);
      const prev = out[i - 1];
      const d = s.tiers[i].x - s.tiers[i - 1].x; // how far he stands off the one below
      out.push({ x: prev.x + d * Math.cos(prev.a) + T * Math.sin(prev.a), y: prev.y + T * Math.cos(prev.a) - d * Math.sin(prev.a) * 0.3, a });
    }
    return out;
  }
  // where the next govinda's feet go: the top govinda's shoulders
  function shoulders() {
    const P = pose();
    const q = P[P.length - 1];
    return { x: q.x + T * Math.sin(q.a), y: q.y + T * Math.cos(q.a), a: q.a };
  }
  // like stacked blocks: at every level, the weight above must stay over the govinda
  // below. Returns the worst overhang (signed), bend included.
  const com = () => {
    const P = pose();
    let worst = 0;
    let sum = 0;
    for (let k = P.length - 2; k >= 0; k--) {
      sum += P[k + 1].x;
      const over = sum / (P.length - 1 - k) - P[k].x;
      if (Math.abs(over) > Math.abs(worst)) worst = over;
    }
    return worst;
  };

  /* ---------- setup ---------- */
  function reset() {
    s.t = 0;
    s.cam = 0;
    s.tiers = [{ x: 0, tr: traits(), face: "idle", faceT: 0, blink: rnd(1, 4), sq: 0, butter: false }];
    s.fallers = [];
    s.parts = [];
    s.lives = 3;
    s.combo = 0;
    s.bestCombo = 0;
    s.perfects = 0;
    s.handi = 0;
    s.phod = null;
    s.cheer = 0;
    s.endT = 0;
    s.potShake = 0;
    s.maxN = 1;
    s.th = 0;
    s.om = 0;
    s.bendP = 1.15;
    s.toppling = null;
    s.worryT = 0;
    s.sides = [traits(), traits()];
    s.clouds = Array.from({ length: 22 }, (_, i) => ({ wy: 260 + i * 170 + rnd(-40, 40), fx: rnd(0.12, 0.88), k: rnd(0.7, 1.25) }));
    newHang();
  }

  function newHang() {
    s.hang = { st: "enter", t: 0, phi: rnd(0, TAU), tr: traits(), wx: 0, wy: 0, vx: 0, vy: 0, rot: 0, vr: 0, blink: 2 };
  }

  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = Math.max(1, r.width);
    H = Math.max(1, r.height);
    u = Math.min(W / 360, H / 540);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
  }

  /* ---------- particles ---------- */
  const text = (x, y, str, big = false) => s.parts.push({ kind: "text", x, y, vx: 0, vy: -40 * u, life: 1.1, t: 0, str, big });
  const heart = (x, y) => s.parts.push({ kind: "heart", x, y, vx: rnd(-30, 30) * u, vy: rnd(-90, -50) * u, life: rnd(0.8, 1.2), t: 0, r: rnd(4, 6.5) * u, g: 0 });
  function sparkle(x, y, m = 8) {
    for (let i = 0; i < m; i++) {
      const a = rnd(0, TAU);
      const v = rnd(60, 160) * u;
      s.parts.push({ kind: "star", x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40 * u, life: rnd(0.5, 0.9), t: 0, r: rnd(2.5, 4.5) * u, rot: rnd(0, TAU), g: 300, c: i % 2 ? "azure" : "ink" });
    }
  }

  /* ---------- the swinging govinda ---------- */
  const swingW = () => cfg().swing + 0.012 * n();
  function hangPose() {
    const h = s.hang;
    const A = swingA();
    const pivotY = pivY();
    const enter = h.st === "enter" ? 1 - Math.pow(1 - clamp(h.t / 0.45, 0, 1), 3) : 1;
    const handsRest = hangFeetY() - 66 * u;
    const L = (handsRest - pivotY) * (0.35 + 0.65 * enter);
    const amax = Math.asin(clamp((A * u) / L, -0.95, 0.95));
    const a = amax * Math.sin(h.phi);
    const da = amax * Math.cos(h.phi) * swingW(); // angular speed of the rope
    const hx = W / 2 + Math.sin(a) * L;
    const hy = pivotY + Math.cos(a) * L;
    return { hx, hy, a, da, L, px: W / 2, py: pivotY };
  }

  function drop() {
    if (s.phase === "paused") {
      s.phase = "play";
      hooks.onResume?.();
      return;
    }
    if (s.phase === "ready") {
      s.phase = "play";
      sfx.ambient.start("festival");
      hooks.onStart?.();
      return;
    }
    if (s.phase !== "play") return;
    const h = s.hang;
    if (!h || !(h.st === "swing" || (h.st === "enter" && h.t > 0.3))) return;
    const p = hangPose();
    // feet = hands + 66 units along the rope
    const fx = p.hx + Math.sin(p.a) * 66 * u;
    const fy = p.hy + Math.cos(p.a) * 66 * u;
    h.wx = (fx - W / 2) / u;
    h.wy = (groundY() - fy) / u + s.cam;
    // he lets go with some of the swing's momentum, so he drifts as he falls
    const R = (p.L + 66 * u) / u;
    h.vx = R * Math.cos(p.a) * p.da * MOMENTUM;
    h.vy = R * Math.sin(p.a) * p.da * MOMENTUM;
    h.rot = -p.a;
    h.vr = -p.da * 0.5;
    h.st = "fall";
    sfx.hup();
    sfx.fall();
  }

  function land(h, sh) {
    const top = s.tiers[n() - 1];
    const dx = (h.wx - sh.x) / Math.max(0.6, Math.cos(sh.a));
    const sx = X(h.wx);
    const sy = Y(h.wy);
    if (Math.abs(dx) > HOLD) {
      // caught the edge of the shoulder and tipped off
      const dir = Math.sign(dx) || 1;
      s.fallers.push({ wx: h.wx, wy: h.wy, vx: dir * 60 + h.vx * 0.6, vy: 90, rot: h.rot, vr: dir * 5, tr: h.tr, face: "scared", rest: 0 });
      text(sx, sy - 70 * u, "oops!");
      sfx.oops();
      s.om += Math.sign(dx) * 0.25;
      s.combo = 0;
      s.lives -= 1;
      hooks.onLives?.(s.lives);
      hooks.onCombo?.(0);
      for (const t of s.tiers) {
        t.face = "worried";
        t.faceT = 0.8;
      }
      if (s.lives <= 0) {
        end("lives");
        sfx.lose();
      }
      s.hang = { st: "wait", t: 0 };
      return;
    }
    const perfect = Math.abs(dx) <= PERFECT;
    s.tiers.push({ x: top.x + (perfect ? 0 : dx), tr: h.tr, face: perfect ? "happy" : "idle", faceT: perfect ? 0.9 : 0, blink: rnd(1, 4), sq: 1, butter: false });
    top.sq = Math.max(top.sq, 0.6);
    s.maxN = Math.max(s.maxN, n());
    // the landing shoves the pyramid: by how far off he landed, and by his drift
    const N = n();
    const Lh = (N * T) / 2;
    const w0 = Math.sqrt(springK(N));
    s.om += ((perfect ? 0 : 0.3 * dx) + 0.035 * h.vx) / Lh * w0;
    if (perfect) {
      s.combo += 1;
      s.perfects += 1;
      s.bestCombo = Math.max(s.bestCombo, s.combo);
      sfx.perfect(s.combo);
      sparkle(sx, sy - 6 * u, 10);
      text(sx, sy - 76 * u, s.combo > 1 ? `perfect ×${s.combo}` : "perfect!");
      s.cheer = Math.max(s.cheer, 0.8);
      if (s.combo % 3 === 0 && s.lives < 3) {
        s.lives += 1;
        hooks.onLives?.(s.lives);
        heart(sx + 20 * u, sy - 60 * u);
        heart(sx - 20 * u, sy - 60 * u);
        text(sx, sy - 98 * u, "+ one more govinda");
        sfx.bonus();
      }
    } else {
      s.combo = 0;
      sfx.thud();
    }
    hooks.onCombo?.(s.combo);
    hooks.onHeight?.(n());

    if (n() >= handiAt(s.handi)) {
      s.phod = { t: 0, burst: false, k: s.handi };
      s.potShake = 1;
      const tt = s.tiers[n() - 1];
      tt.face = "happy";
      tt.faceT = 2;
    }
    s.hang = { st: "wait", t: 0 };
  }

  function burstPot() {
    const k = s.phod.k;
    const px = X(potX(k));
    const py = Y(potBottom(k)) - 22 * u;
    s.phod.burst = true;
    sfx.clay();
    sfx.dhol();
    s.cheer = 2;
    for (let i = 0; i < 9; i++) {
      const a = rnd(0, TAU);
      const v = rnd(120, 300) * u;
      const m = 3 + Math.floor(rnd(0, 2));
      const pts = Array.from({ length: m }, (_, j) => {
        const aa = (j / m) * TAU + rnd(-0.3, 0.3);
        const rr = rnd(5, 11) * u;
        return [Math.cos(aa) * rr, Math.sin(aa) * rr];
      });
      s.parts.push({ kind: "shard", x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120 * u, life: 1.4, t: 0, rot: rnd(0, TAU), vr: rnd(-8, 8), pts, g: 900 });
    }
    for (let i = 0; i < 14; i++) {
      const a = rnd(Math.PI * 1.05, Math.PI * 1.95);
      const v = rnd(80, 240) * u;
      s.parts.push({ kind: "blob", x: px + rnd(-8, 8) * u, y: py, vx: Math.cos(a) * v * 0.8, vy: Math.sin(a) * v, life: rnd(1.2, 1.8), t: 0, r: rnd(3.5, 7.5) * u, g: 620 });
    }
    for (let i = 0; i < 18; i++) {
      const a = rnd(0, TAU);
      const v = rnd(60, 220) * u;
      s.parts.push({ kind: "drop", x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60 * u, life: rnd(0.6, 1.1), t: 0, r: rnd(1.4, 2.6) * u, g: 700 });
    }
    sparkle(px, py, 16);
    for (let i = 0; i < 6; i++) heart(px + rnd(-30, 30) * u, py + rnd(-10, 10) * u);
    text(px, py - 40 * u, "matki phod!", true);
    // makhan lands on a few lucky heads
    const ids = [...s.tiers.keys()].sort(() => Math.random() - 0.5).slice(0, Math.min(4, s.tiers.length));
    for (const i of ids) s.tiers[i].butter = true;
    for (const t of s.tiers) {
      t.face = "happy";
      t.faceT = 1.8;
    }
    hooks.onPhod?.(k, n());
  }

  /* The pyramid goes over: it keeps curving the way it leans, faster and faster, and
     the govindas let go from the top down, each keeping the speed he had. */
  function topple() {
    const dir = Math.sign(com() || s.th) || 1;
    s.toppling = { dir, t: 0, prev: null };
    if (s.phod && !s.phod.burst) s.phod = null;
    s.hang = { st: "wait", t: 0 };
    for (const t of s.tiers) {
      t.face = "scared";
      t.faceT = 9;
      t.letGo = rnd(0.5, 0.75);
    }
    sfx.creak();
    sfx.topple();
    end("topple");
  }

  function letGo(i, P, prev, dt) {
    const t = s.tiers[i];
    const q = P[i];
    const o = prev && prev[i] ? prev[i] : q;
    const vx = (q.x - o.x) / Math.max(dt, 1e-3);
    const vy = (q.y - o.y) / Math.max(dt, 1e-3);
    const omega = s.om * Math.pow(i / Math.max(1, P.length - 1), s.bendP);
    s.fallers.push({ wx: q.x, wy: q.y, vx: vx + rnd(-15, 15), vy: vy + rnd(20, 70), rot: q.a, vr: omega + rnd(-1, 1), tr: t.tr, face: "scared", rest: 0, butter: t.butter });
  }

  function end(why) {
    s.phase = "topple";
    s.endWhy = why;
    s.endT = 0;
  }

  const potX = (k) => Math.sin(s.t * 1.3 + k) * (k >= 2 ? 5 : 2);
  const springK = (N) => 14 / (1 + 0.06 * N);
  const wallX = () => (W / 2 - bw()) / u - 14;

  /* ---------- simulation ---------- */
  function step(dt) {
    s.t += dt;
    s.swayPh += dt * (1.25 + 0.15 * Math.sin(s.t * 0.37));
    s.cam += (camTarget() - s.cam) * Math.min(1, dt * (s.toppling ? 1.6 : 3));
    if (s.cheer > 0) s.cheer = Math.max(0, s.cheer - dt);
    if (s.potShake > 0 && !s.phod) s.potShake = Math.max(0, s.potShake - dt);

    for (const t of s.tiers) {
      t.blink -= dt;
      if (t.blink < -0.13) t.blink = rnd(2, 5);
      if (t.sq > 0) t.sq = Math.max(0, t.sq - dt * 4);
      if (t.faceT > 0) {
        t.faceT -= dt;
        if (t.faceT <= 0) t.face = "idle";
      }
    }

    // the pyramid's bend
    const N = n();
    if (s.toppling) {
      const tp = s.toppling;
      tp.t += dt;
      const prev = pose();
      s.om += tp.dir * 5.5 * (0.2 + Math.abs(s.th)) * dt;
      s.th += s.om * dt;
      s.bendP = Math.min(2.2, s.bendP + dt * 0.9); // the top folds over first
      const P = pose();
      // let go from the top down
      for (let i = s.tiers.length - 1; i >= 1; i--) {
        if (Math.abs(P[i].a) > s.tiers[i].letGo || Math.abs(s.th) > 1.5) {
          letGo(i, P, prev, dt);
          s.tiers.length = i;
        } else break;
      }
      if (s.tiers.length === 1) {
        s.th = 0;
        s.om = 0;
        s.tiers[0].face = "dizzy";
      }
    } else if (N >= 2) {
      const lr = lean();
      const eq = (lr / (N * T)) * (1 + (Math.abs(lr) / TOPPLE) * 1.5); // sags to the heavy side
      const wind = 0.0065 * N * cfg().wind * Math.sin(s.swayPh) * (1 + 0.3 * Math.sin(s.t * 0.61));
      s.om += (-springK(N) * (s.th - eq) - 2.3 * s.om + wind) * dt;
      s.th += s.om * dt;
      if (s.phase === "play") {
        const c = Math.abs(com());
        if (c > TOPPLE) topple();
        else if (c > WORRY) {
          s.worryT -= dt;
          if (s.worryT <= 0) {
            s.worryT = 1.4;
            sfx.creak();
            if (Math.random() < 0.35) sfx.gasp();
            for (const t of s.tiers) {
              t.face = "worried";
              t.faceT = 1.2;
            }
          }
        }
      }
    }

    const h = s.hang;
    if (h && (s.phase === "play" || s.phase === "ready")) {
      h.t += dt;
      if (h.st === "enter" || h.st === "swing") {
        h.phi += dt * swingW();
        h.blink -= dt;
        if (h.blink < -0.13) h.blink = rnd(2, 5);
        if (h.st === "enter" && h.t > 0.45) h.st = "swing";
      } else if (h.st === "fall") {
        h.vy -= G * dt;
        h.wy += h.vy * dt;
        h.wx += h.vx * dt;
        h.vx *= Math.exp(-0.5 * dt);
        h.rot += h.vr * dt;
        h.vr *= Math.exp(-4 * dt);
        h.rot *= Math.exp(-dt * 3);
        const sh = shoulders();
        if (h.wy <= sh.y) {
          h.wy = sh.y;
          land(h, sh);
        }
      } else if (h.st === "wait" && !s.phod && s.phase === "play" && h.t > 0.45) newHang();
    }

    if (s.phod) {
      s.phod.t += dt;
      if (!s.phod.burst && s.phod.t > 0.4) burstPot();
      if (s.phod.t > 1.3) {
        s.handi += 1;
        s.phod = null;
        s.potShake = 0;
        hooks.onHandi?.(s.handi);
      }
    }

    // fallen govindas: gravity, a bump on the ground, a little roll, then a dizzy rest
    const wl = wallX();
    for (const f of s.fallers) {
      if (f.rest > 0) {
        f.rest += dt;
        f.vx *= Math.exp(-6 * dt);
        f.wx += f.vx * dt;
        const target = Math.abs(Math.sin(f.rot)) > 0.55 ? Math.sign(Math.sin(f.rot)) * 1.45 : 0;
        const base = Math.round((f.rot - target) / TAU) * TAU;
        f.rot += (base + target - f.rot) * Math.min(1, dt * 6);
        f.face = "dizzy";
        continue;
      }
      f.vy -= G * 0.7 * dt;
      f.vx *= Math.exp(-0.3 * dt);
      f.wy += f.vy * dt;
      f.wx += f.vx * dt;
      f.rot += f.vr * dt;
      if (Math.abs(f.wx) > wl) {
        f.wx = Math.sign(f.wx) * wl;
        f.vx = -f.vx * 0.4;
      }
      if (f.wy <= 0) {
        f.wy = 0;
        if (f.vy < -140) {
          f.vy = -f.vy * 0.3;
          f.vx *= 0.55;
          f.vr *= -0.45;
          if (Y(0) < H) sfx.bump(clamp(f.wx / wl, -1, 1) * 0.7);
        } else {
          f.vy = 0;
          f.vr = 0;
          f.rest = 0.001;
        }
      }
    }
    // fallen friends shuffle apart instead of lying in one heap
    for (let i = 0; i < s.fallers.length; i++) {
      const a = s.fallers[i];
      if (a.wy > 30) continue;
      for (let j = i + 1; j < s.fallers.length; j++) {
        const b = s.fallers[j];
        if (b.wy > 30) continue;
        const d = b.wx - a.wx;
        const min = 44 * (0.6 + 0.4 * Math.max(Math.abs(Math.sin(a.rot)), Math.abs(Math.sin(b.rot)))); // lying down takes more room
        if (Math.abs(d) < min) {
          const push = (min - Math.abs(d)) * 0.5 * Math.min(1, dt * 8) * (Math.sign(d) || (Math.random() < 0.5 ? -1 : 1));
          a.wx = clamp(a.wx - push, -wl, wl);
          b.wx = clamp(b.wx + push, -wl, wl);
        }
      }
    }
    // offscreen, or rested a while during play: they dust off and leave
    s.fallers = s.fallers.filter((f) => Y(f.wy) < H + 120 * u && !(s.phase === "play" && f.rest > 2.4) && !(f.rest > 0 && Y(0) > H + 80 * u));

    for (const p of s.parts) {
      p.t += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.g) p.vy += p.g * u * dt;
      if (p.vr) p.rot += p.vr * dt;
    }
    s.parts = s.parts.filter((p) => p.t < p.life);

    if (s.phase === "topple") {
      s.endT += dt;
      if (s.endT > (s.endWhy === "topple" ? 2.8 : 1.7)) {
        s.phase = "over";
        hooks.onOver?.({ height: s.maxN, handis: s.handi, perfects: s.perfects, combo: s.bestCombo, why: s.endWhy });
      }
    }
    s.maxN = Math.max(s.maxN, n());
  }

  /* ---------- drawing helpers ---------- */
  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function heartPath(x, y, r) {
    ctx.beginPath();
    ctx.moveTo(x, y + r * 0.9);
    ctx.bezierCurveTo(x - r * 1.4, y - r * 0.1, x - r * 0.6, y - r * 1.2, x, y - r * 0.45);
    ctx.bezierCurveTo(x + r * 0.6, y - r * 1.2, x + r * 1.4, y - r * 0.1, x, y + r * 0.9);
    ctx.closePath();
  }
  function starPath(x, y, r, rot) {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = rot + (i * Math.PI) / 4;
      const rr = i % 2 ? r * 0.38 : r;
      ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    ctx.closePath();
  }
  const arm = (x0, y0, cx, cy, x1, y1) => {
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(cx, cy, x1, y1);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x1, y1, 2.3, 0, TAU);
    ctx.fill();
  };

  /* A govinda, in units, feet at (0,0): legs, shorts, vest, arms. */
  function kidBody(o) {
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = C.ink;
    ctx.fillStyle = C.ink;
    // legs
    ctx.lineWidth = 4.2;
    const kick = o.arms === "flail" ? Math.sin(s.t * 18 + o.tr.ph) * 4 : 0;
    ctx.beginPath();
    if (o.splay) {
      ctx.moveTo(-8, -12);
      ctx.lineTo(-14, -1);
      ctx.moveTo(8, -12);
      ctx.lineTo(14, -1);
    } else {
      ctx.moveTo(-6, -12);
      ctx.lineTo(-7 - kick, -1);
      ctx.moveTo(6, -12);
      ctx.lineTo(7 + kick, -1);
    }
    ctx.stroke();
    // shorts
    roundRect(-13, -18, 26, 8, 3);
    ctx.fill();
    // vest
    roundRect(-16, -33, 32, 20, 8);
    ctx.fillStyle = C.card;
    ctx.fill();
    ctx.lineWidth = 2.1;
    ctx.stroke();
    // mandal sash
    ctx.strokeStyle = C.azure;
    ctx.lineWidth = 3;
    ctx.beginPath();
    if (o.tr.sash) {
      ctx.moveTo(-10, -31);
      ctx.lineTo(10, -15.5);
    } else {
      ctx.moveTo(-13.5, -24);
      ctx.lineTo(13.5, -24);
    }
    ctx.stroke();
    // arms
    ctx.strokeStyle = C.ink;
    ctx.fillStyle = C.ink;
    ctx.lineWidth = 3.4;
    const w = Math.sin(s.t * 7 + o.tr.ph) * 2;
    switch (o.arms) {
      case "up":
        arm(-13, -30, -21, -46, -11 + w * 0.5, -66 + w);
        arm(13, -30, 21, -46, 11 - w * 0.5, -66 - w);
        break;
      case "rope":
        arm(-13, -30, -16, -50, -2.6, -66);
        arm(13, -30, 16, -50, 2.6, -66);
        break;
      case "flail":
        arm(-13, -30, -24, -36, -27, -46 + w * 3);
        arm(13, -30, 24, -36, 27, -46 - w * 3);
        break;
      case "hips":
        arm(-14, -29, -25, -24, -15, -17);
        arm(14, -29, 25, -24, 15, -17);
        break;
      case "cheer":
        arm(-14, -29, -24, -36, -22, -50 + w * 2);
        arm(14, -29, 24, -36, 22, -50 - w * 2);
        break;
      default: // hold the ankles of the govinda above
        arm(-14, -29, -24, -33, -15, -40);
        arm(14, -29, 24, -33, 15, -40);
    }
  }

  const HAIR_A = Math.asin(6 / 13);
  function kidHead(o) {
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    // head
    ctx.beginPath();
    ctx.arc(0, -45, 13, 0, TAU);
    ctx.fillStyle = C.card;
    ctx.fill();
    // hair cap
    ctx.beginPath();
    ctx.arc(0, -45, 13, Math.PI + HAIR_A, TAU - HAIR_A);
    ctx.closePath();
    ctx.fillStyle = C.ink;
    ctx.fill();
    // tuft
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    if (o.tr.tuft === 0) {
      ctx.moveTo(-1, -57);
      ctx.quadraticCurveTo(2, -64, 6, -60);
    } else if (o.tr.tuft === 1) {
      ctx.moveTo(-4, -57);
      ctx.lineTo(-5, -62);
      ctx.moveTo(1, -58);
      ctx.lineTo(2, -63);
    } else {
      ctx.moveTo(2, -58);
      ctx.quadraticCurveTo(-3, -65, -6, -60);
    }
    ctx.stroke();
    // patka (headband) + tails
    ctx.fillStyle = C.azure;
    ctx.beginPath();
    ctx.moveTo(-11.55, -51);
    ctx.lineTo(11.55, -51);
    ctx.lineTo(12.75, -47.6);
    ctx.lineTo(-12.75, -47.6);
    ctx.closePath();
    ctx.fill();
    const tw = Math.sin(s.t * 8 + o.tr.ph) * 1.6;
    const sd = o.tr.tail;
    ctx.strokeStyle = C.azure;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(sd * 12, -49.5);
    ctx.quadraticCurveTo(sd * 17, -50 + tw, sd * 20, -47 + tw);
    ctx.moveTo(sd * 12, -49.5);
    ctx.quadraticCurveTo(sd * 17, -54 + tw, sd * 20, -53.5 + tw);
    ctx.stroke();
    // outline
    ctx.beginPath();
    ctx.arc(0, -45, 13, 0, TAU);
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 2.1;
    ctx.stroke();
    // makhan on the head
    if (o.butter) {
      ctx.fillStyle = BUTTER;
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(-4, -57.5, 3.6, 0, TAU);
      ctx.arc(1, -59.5, 4.4, 0, TAU);
      ctx.arc(5.5, -57, 3.4, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-4, -57.5, 3.0, 0, TAU);
      ctx.arc(1, -59.5, 3.8, 0, TAU);
      ctx.arc(5.5, -57, 2.8, 0, TAU);
      ctx.fill();
    }
    // face
    ctx.fillStyle = C.ink;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1.8;
    const lk = o.look || 0;
    const eyes = [-4.6 + lk, 4.6 + lk];
    const ey = -42.5;
    const face = o.face || "idle";
    if (face === "happy") {
      for (const ex of eyes) {
        ctx.beginPath();
        ctx.arc(ex, ey + 1.1, 2.4, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(lk, -38, 3.4, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
    } else if (face === "dizzy") {
      for (const ex of eyes) {
        ctx.beginPath();
        ctx.moveTo(ex - 2, ey - 2);
        ctx.lineTo(ex + 2, ey + 2);
        ctx.moveTo(ex + 2, ey - 2);
        ctx.lineTo(ex - 2, ey + 2);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(lk, -36.8, 1.7, 0, TAU);
      ctx.stroke();
    } else if (face === "scared") {
      for (const ex of eyes) {
        ctx.beginPath();
        ctx.arc(ex, ey, 2.6, 0, TAU);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(ex + 0.9, ey - 1, 0.9, 0, TAU);
        ctx.fill();
        ctx.fillStyle = C.ink;
      }
      ctx.beginPath();
      ctx.ellipse(lk, -36.5, 1.8, 2.3, 0, 0, TAU);
      ctx.stroke();
    } else {
      const bl = o.blink < 0 ? 0.15 : 1;
      for (const ex of eyes) {
        ctx.beginPath();
        ctx.ellipse(ex, ey, 1.9, 2.4 * bl, 0, 0, TAU);
        ctx.fill();
        if (bl > 0.5) {
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(ex + 0.7, ey - 0.9, 0.7, 0, TAU);
          ctx.fill();
          ctx.fillStyle = C.ink;
        }
      }
      if (face === "worried") {
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(eyes[0] - 2.4, ey - 4.2);
        ctx.lineTo(eyes[0] + 1.6, ey - 5.2);
        ctx.moveTo(eyes[1] + 2.4, ey - 4.2);
        ctx.lineTo(eyes[1] - 1.6, ey - 5.2);
        ctx.moveTo(lk - 2.6, -37.5);
        ctx.quadraticCurveTo(lk, -39, lk + 2.6, -37.5);
        ctx.stroke();
        // sweat drop
        ctx.fillStyle = C.azure;
        ctx.beginPath();
        ctx.moveTo(10.5, -48.5);
        ctx.quadraticCurveTo(13.2, -44.5, 10.5, -43.6);
        ctx.quadraticCurveTo(7.8, -44.5, 10.5, -48.5);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(lk, -39.5, 2.9, Math.PI * 0.15, Math.PI * 0.85);
        ctx.stroke();
      }
    }
    // blush
    ctx.globalAlpha = 0.6;
    ctx.fillStyle = BLUSH;
    ctx.beginPath();
    ctx.ellipse(-8.8 + lk, -38.6, 2.6, 1.5, 0, 0, TAU);
    ctx.moveTo(11.4 + lk, -38.6);
    ctx.ellipse(8.8 + lk, -38.6, 2.6, 1.5, 0, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  function withKid(x, y, rot, sx, sy, fn) {
    ctx.save();
    ctx.translate(x, y);
    if (rot) ctx.rotate(rot);
    ctx.scale(u * sx, u * sy);
    fn();
    ctx.restore();
  }
  function drawKid(x, y, o, rot = 0, pivot = 30) {
    ctx.save();
    ctx.translate(x, y - pivot * u);
    ctx.rotate(rot);
    ctx.translate(0, pivot * u);
    ctx.scale(u, u);
    kidBody(o);
    kidHead(o);
    ctx.restore();
  }

  /* ---------- the matki ---------- */
  function drawMatki(x, y, shake, crack) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(u, u);
    const sh = shake > 0 ? Math.sin(s.t * 46) * 0.09 * shake : Math.sin(s.t * 1.6) * 0.03;
    ctx.translate(0, -66);
    ctx.rotate(sh);
    ctx.translate(0, 66);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    // strings to the knot
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-11, -45);
    ctx.lineTo(0, -66);
    ctx.lineTo(11, -45);
    ctx.moveTo(0, -47);
    ctx.lineTo(0, -66);
    ctx.stroke();
    // makhan peeking out
    ctx.fillStyle = BUTTER;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(-5.5, -47, 4.2, 0, TAU);
    ctx.arc(0.5, -49.5, 5.2, 0, TAU);
    ctx.arc(6, -47, 4, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-5.5, -47, 3.5, 0, TAU);
    ctx.arc(0.5, -49.5, 4.5, 0, TAU);
    ctx.arc(6, -47, 3.3, 0, TAU);
    ctx.fill();
    // neck + body
    ctx.fillStyle = C.paper2;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-10, -44);
    ctx.lineTo(-11, -38);
    ctx.bezierCurveTo(-30, -34, -28, -2, -12, 0);
    ctx.lineTo(12, 0);
    ctx.bezierCurveTo(28, -2, 30, -34, 11, -38);
    ctx.lineTo(10, -44);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // rim
    ctx.beginPath();
    ctx.ellipse(0, -44, 12.5, 3.4, 0, 0, TAU);
    ctx.fillStyle = C.card;
    ctx.fill();
    ctx.stroke();
    // garland loops under the rim
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = -12 + i * 6;
      ctx.moveTo(a, -37);
      ctx.quadraticCurveTo(a + 3, -32.5, a + 6, -37);
    }
    ctx.stroke();
    // azure band + dots
    ctx.strokeStyle = C.azure;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, -13, 21.5, 4.5, 0, 0.12, Math.PI - 0.12);
    ctx.stroke();
    ctx.fillStyle = C.ink;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.arc(i * 6.5, -6.5, 1.1, 0, TAU);
      ctx.fill();
    }
    // a tiny face
    const eek = shake > 0.05;
    ctx.fillStyle = C.ink;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1.6;
    if (eek) {
      for (const ex of [-6, 6]) {
        ctx.beginPath();
        ctx.moveTo(ex - 2 * Math.sign(ex), -24.5);
        ctx.lineTo(ex + 1.5 * Math.sign(ex), -22.5);
        ctx.lineTo(ex - 2 * Math.sign(ex), -20.5);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.ellipse(0, -17.5, 1.8, 2.2, 0, 0, TAU);
      ctx.fill();
    } else {
      for (const ex of [-6, 6]) {
        ctx.beginPath();
        ctx.arc(ex, -22, 1.7, 0, TAU);
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(0, -19.5, 2.4, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
    }
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = BLUSH;
    ctx.beginPath();
    ctx.ellipse(-11, -18.5, 2.4, 1.4, 0, 0, TAU);
    ctx.moveTo(13.4, -18.5);
    ctx.ellipse(11, -18.5, 2.4, 1.4, 0, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
    // cracks
    if (crack > 0) {
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      const segs = [
        [3, -38],
        [-2, -31],
        [4, -25],
        [-3, -16],
        [2, -8],
      ];
      ctx.moveTo(segs[0][0], segs[0][1]);
      const m = Math.max(1, Math.round(crack * (segs.length - 1)));
      for (let i = 1; i <= m; i++) ctx.lineTo(segs[i][0], segs[i][1]);
      ctx.moveTo(-2, -31);
      if (crack > 0.5) ctx.lineTo(-12, -27);
      ctx.moveTo(4, -25);
      if (crack > 0.7) ctx.lineTo(14, -20);
      ctx.stroke();
    }
    ctx.restore();
  }

  /* A rope between the buildings, sagging to a knot, with bunting. */
  function drawRope(kx, ky, dangling) {
    const L = bw();
    const ax = L;
    const bx = W - L;
    const ay = ky - 34 * u;
    ctx.save();
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = Math.max(1.2, 1.6 * u);
    const seg = [
      [ax, ay, kx, ky],
      [kx, ky, bx, ay],
    ];
    ctx.beginPath();
    for (const [x0, y0, x1, y1] of seg) {
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + 6 * u, x1, y1);
    }
    ctx.stroke();
    // bunting
    let j = 0;
    for (const [x0, y0, x1, y1] of seg) {
      const len = Math.hypot(x1 - x0, y1 - y0);
      const m = Math.max(2, Math.floor(len / (22 * u)));
      for (let i = 1; i < m; i++) {
        const f = i / m;
        const qx = (1 - f) * (1 - f) * x0 + 2 * (1 - f) * f * ((x0 + x1) / 2) + f * f * x1;
        const cy = Math.max(y0, y1) + 6 * u;
        const qy = (1 - f) * (1 - f) * y0 + 2 * (1 - f) * f * cy + f * f * y1;
        const fl = Math.sin(s.t * 3 + j) * 0.12;
        ctx.save();
        ctx.translate(qx, qy);
        ctx.rotate(fl);
        ctx.beginPath();
        ctx.moveTo(-5 * u, 0);
        ctx.lineTo(5 * u, 0);
        ctx.lineTo(0, 10 * u);
        ctx.closePath();
        ctx.fillStyle = j % 2 ? C.azure : C.card;
        ctx.fill();
        ctx.lineWidth = Math.max(1, 1.2 * u);
        ctx.stroke();
        ctx.restore();
        j++;
      }
    }
    if (dangling) {
      ctx.lineWidth = Math.max(1, 1.3 * u);
      ctx.beginPath();
      for (const dx of [-5, 0, 5]) {
        const sw = Math.sin(s.t * 2 + dx) * 3 * u;
        ctx.moveTo(kx, ky);
        ctx.quadraticCurveTo(kx + dx * u, ky + 8 * u, kx + dx * u * 1.6 + sw, ky + 16 * u);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  /* ---------- the scene ---------- */
  function drawSky() {
    const hgt = s.cam;
    // dusk with height
    const dusk = clamp((hgt - 300) / 2400, 0, 1);
    if (dusk > 0) {
      ctx.globalAlpha = 0.1 * dusk;
      ctx.fillStyle = C.azure;
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 1;
    }
    // stars, high up
    const st = clamp((hgt - 700) / 900, 0, 1);
    if (st > 0) {
      for (let i = 0; i < 26; i++) {
        const x = hash(i, 1) * W;
        const y = hash(i, 2) * H * 0.8;
        const tw = 0.5 + 0.5 * Math.sin(s.t * 2 + i);
        ctx.globalAlpha = st * (0.35 + 0.5 * tw);
        ctx.fillStyle = i % 4 ? C.ink : C.azure;
        starPath(x, y, (1.6 + tw) * u, 0);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    // paper clouds, slower than the camera
    ctx.save();
    ctx.setLineDash([4 * u, 4 * u]);
    ctx.lineWidth = Math.max(1, 1.3 * u);
    for (const c of s.clouds) {
      const y = groundY() + (s.cam * 0.7 - c.wy) * u;
      if (y < -60 * u || y > H + 60 * u) continue;
      const x = c.fx * W + Math.sin(s.t * 0.2 + c.wy) * 10 * u;
      const r = 16 * u * c.k;
      ctx.beginPath();
      ctx.arc(x - r, y, r * 0.8, Math.PI * 0.5, Math.PI * 1.5);
      ctx.arc(x - r * 0.2, y - r * 0.6, r, Math.PI, Math.PI * 1.9);
      ctx.arc(x + r, y - r * 0.1, r * 0.75, Math.PI * 1.3, Math.PI * 0.5);
      ctx.closePath();
      ctx.fillStyle = C.card;
      ctx.fill();
      ctx.strokeStyle = C.rule;
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawBuildings() {
    const L = bw();
    const topW = Math.max(potBottom(s.handi) + 220, 620);
    const floor = 70;
    const lw = Math.max(1.2, 1.8 * u);
    const yTop = Y(topW);
    const yBot = Y(0);
    for (const side of [0, 1]) {
      const x0 = side ? W - L : 0;
      ctx.fillStyle = C.paper;
      ctx.fillRect(x0, yTop, L, yBot - yTop);
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = lw;
      ctx.beginPath();
      const inner = side ? x0 : x0 + L;
      ctx.moveTo(inner, yBot);
      ctx.lineTo(inner, yTop);
      ctx.lineTo(side ? W : 0, yTop);
      ctx.stroke();
      // parapet + water tank
      ctx.beginPath();
      ctx.moveTo(inner, yTop);
      ctx.lineTo(inner, yTop - 8 * u);
      ctx.lineTo(side ? inner + L * 0.4 : inner - L * 0.4, yTop - 8 * u);
      ctx.stroke();
      const tx = side ? x0 + L * 0.62 : x0 + L * 0.38;
      roundRect(tx - 12 * u, yTop - 30 * u, 24 * u, 22 * u, 4 * u);
      ctx.fillStyle = C.card;
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(tx - 12 * u, yTop - 22 * u);
      ctx.lineTo(tx + 12 * u, yTop - 22 * u);
      ctx.stroke();
      // floors in view
      const f0 = Math.max(0, Math.floor((s.cam - 40) / floor));
      const f1 = Math.min(Math.floor(topW / floor) - 1, Math.ceil((s.cam + H / u) / floor));
      for (let f = f0; f <= f1; f++) {
        const fy = Y(f * floor);
        ctx.strokeStyle = C.rule;
        ctx.lineWidth = Math.max(1, 1.1 * u);
        ctx.beginPath();
        ctx.moveTo(x0, fy);
        ctx.lineTo(x0 + L, fy);
        ctx.stroke();
        for (const wf of [0.3, 0.7]) {
          const wx = x0 + L * wf;
          const wy = Y(f * floor + 26);
          const ww = Math.min(16 * u, L * 0.26);
          const wh = 20 * u;
          ctx.fillStyle = C.paper2;
          ctx.fillRect(wx - ww / 2, wy - wh, ww, wh);
          ctx.strokeStyle = C.ink;
          ctx.lineWidth = Math.max(1, 1.3 * u);
          ctx.strokeRect(wx - ww / 2, wy - wh, ww, wh);
          // a neighbour watching
          if (f > 0 && hash(f, side * 2 + wf * 10) < 0.42) {
            const hx = wx;
            const hy = wy - wh * 0.42;
            const wave = Math.sin(s.t * (s.cheer > 0 ? 14 : 3) + f) * 3 * u;
            ctx.strokeStyle = C.ink;
            ctx.lineWidth = Math.max(1, 1.3 * u);
            ctx.beginPath();
            ctx.moveTo(hx - 5 * u, hy + 4 * u);
            ctx.lineTo(hx - 8 * u, hy - 5 * u + wave);
            ctx.moveTo(hx + 5 * u, hy + 4 * u);
            ctx.lineTo(hx + 8 * u, hy - 5 * u - wave);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(hx, hy, 4.6 * u, 0, TAU);
            ctx.fillStyle = C.card;
            ctx.fill();
            ctx.stroke();
            ctx.lineWidth = Math.max(0.8, 1 * u);
            ctx.beginPath();
            ctx.arc(hx - 1.7 * u, hy, 1.1 * u, Math.PI * 1.1, Math.PI * 1.9);
            ctx.moveTo(hx + 2.8 * u, hy);
            ctx.arc(hx + 1.7 * u, hy, 1.1 * u, Math.PI * 1.1, Math.PI * 1.9);
            ctx.stroke();
          }
          // a little balcony on some floors
          if (hash(f, side + 7) < 0.3) {
            ctx.strokeStyle = C.ink;
            ctx.lineWidth = Math.max(1, 1.1 * u);
            ctx.beginPath();
            const by = wy + 2 * u;
            ctx.moveTo(wx - ww * 0.8, by);
            ctx.lineTo(wx + ww * 0.8, by);
            for (let b = -2; b <= 2; b++) {
              ctx.moveTo(wx + (b * ww * 0.8) / 2, by);
              ctx.lineTo(wx + (b * ww * 0.8) / 2, by - 6 * u);
            }
            ctx.moveTo(wx - ww * 0.8, by - 6 * u);
            ctx.lineTo(wx + ww * 0.8, by - 6 * u);
            ctx.stroke();
          }
        }
      }
    }
  }

  function drawRopes() {
    // broken handis keep their rope, strings dangling
    for (let k = 0; k < s.handi; k++) {
      const ky = Y(potBottom(k)) - 66 * u;
      if (ky < -60 * u || ky > H + 60 * u) continue;
      drawRope(X(potX(k)), ky, true);
    }
    const k = s.handi;
    const by = Y(potBottom(k));
    if (by - 110 * u > H || by < -40 * u) return;
    const x = X(potX(k));
    const burst = s.phod && s.phod.burst;
    drawRope(x, by - 66 * u, burst);
    if (!burst) {
      const close = n() >= handiAt(k) - 1;
      const shake = s.phod ? 1 : close ? 0.25 : 0;
      drawMatki(x, by, shake, s.phod ? clamp(s.phod.t / 0.4, 0, 1) : 0);
    }
  }

  function drawGround() {
    const gy = Y(0);
    if (gy > H + 10) return;
    ctx.fillStyle = C.paper2;
    ctx.fillRect(0, gy, W, H - gy + 2);
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = Math.max(1.5, 2.2 * u);
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(W, gy);
    ctx.stroke();
  }

  function drawCrowd() {
    const gy = Y(0);
    if (gy > H + 40 * u) return;
    const step = 26 * u;
    let i = 0;
    for (let x = step * 0.5; x < W; x += step, i++) {
      if (Math.abs(x - W / 2) < 66 * u) continue;
      const bob = -Math.abs(Math.sin(s.t * (s.cheer > 0 ? 9 : 2.2) + i * 1.7)) * (s.cheer > 0 ? 6 : 1.5) * u;
      const hx = x + (hash(i, 3) - 0.5) * 8 * u;
      const hy = gy + 16 * u + bob + hash(i, 4) * 6 * u;
      const lw = Math.max(1, 1.5 * u);
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = lw;
      // shoulders
      roundRect(hx - 10 * u, hy + 7 * u, 20 * u, 30 * u, 7 * u);
      ctx.fillStyle = C.card;
      ctx.fill();
      ctx.stroke();
      if (s.cheer > 0 || hash(i, 5) < 0.3) {
        const w = Math.sin(s.t * 12 + i) * 3 * u;
        ctx.beginPath();
        ctx.moveTo(hx - 8 * u, hy + 10 * u);
        ctx.lineTo(hx - 12 * u, hy - 8 * u + w);
        ctx.moveTo(hx + 8 * u, hy + 10 * u);
        ctx.lineTo(hx + 12 * u, hy - 8 * u - w);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(hx, hy, 8 * u, 0, TAU);
      ctx.fillStyle = C.card;
      ctx.fill();
      ctx.stroke();
      // hair
      ctx.beginPath();
      ctx.arc(hx, hy, 8 * u, Math.PI * 1.1, Math.PI * 1.9);
      ctx.closePath();
      ctx.fillStyle = C.ink;
      ctx.fill();
      // ^^
      ctx.lineWidth = Math.max(0.9, 1.2 * u);
      ctx.beginPath();
      ctx.arc(hx - 2.8 * u, hy + 1 * u, 1.6 * u, Math.PI * 1.1, Math.PI * 1.9);
      ctx.moveTo(hx + 4.4 * u, hy + 1 * u);
      ctx.arc(hx + 2.8 * u, hy + 1 * u, 1.6 * u, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    }
  }

  function drawTower() {
    const N = s.tiers.length;
    const gy = Y(0);
    // base row: two sturdy friends either side of the middle govinda
    const tp = s.toppling;
    const sides = [
      [-38, s.sides[0]],
      [38, s.sides[1]],
    ];
    const baseFace = s.tiers[0].face;
    for (const [dx, tr] of sides) {
      // when it goes over, the friend on that side braces and leans in
      const brace = tp && Math.sign(dx) === tp.dir && N > 1 ? -tp.dir * Math.min(0.22, tp.t * 0.5) : 0;
      withKid(X(dx), gy, brace, 1.06, 1.02, () => {
        kidBody({ tr, arms: s.cheer > 0 ? "cheer" : tp ? "cheer" : "hips" });
        kidHead({ tr, face: s.cheer > 0 || baseFace === "happy" ? "happy" : baseFace === "dizzy" ? "dizzy" : baseFace === "worried" || baseFace === "scared" ? "worried" : "idle", blink: Math.sin(s.t * 0.7 + dx) > 0.97 ? -1 : 1, look: dx > 0 ? -1 : 1 });
      });
    }
    // bodies bottom → top, then heads bottom → top (each head sits in front of the
    // legs of the govinda on its shoulders)
    const P = pose();
    for (let i = 0; i < N; i++) {
      const t = s.tiers[i];
      const sq = t.sq;
      withKid(X(P[i].x), Y(P[i].y), P[i].a, 1 + 0.08 * sq, 1 - 0.1 * sq, () =>
        kidBody({ tr: t.tr, arms: i === N - 1 ? (tp ? "flail" : "up") : "hold", splay: i > 0 }),
      );
    }
    for (let i = 0; i < N; i++) {
      const t = s.tiers[i];
      const sq = t.sq;
      const lookUp = i === N - 1 ? 0 : clamp((s.tiers[Math.min(N - 1, i + 1)].x - t.x) * 0.08, -1.2, 1.2);
      withKid(X(P[i].x), Y(P[i].y), P[i].a, 1 + 0.08 * sq, 1 - 0.1 * sq, () =>
        kidHead({ tr: t.tr, face: t.face, blink: t.blink, butter: t.butter, look: lookUp }),
      );
    }
  }

  function drawHang() {
    const h = s.hang;
    if (!h) return;
    if (h.st === "enter" || h.st === "swing") {
      const p = hangPose();
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = Math.max(1.2, 1.8 * u);
      ctx.beginPath();
      ctx.moveTo(p.px, p.py);
      ctx.lineTo(p.hx, p.hy);
      ctx.stroke();
      ctx.save();
      ctx.translate(p.hx, p.hy);
      ctx.rotate(-p.a);
      ctx.translate(0, 66 * u);
      ctx.scale(u, u);
      const o = { tr: h.tr, arms: "rope", face: h.st === "enter" ? "happy" : "idle", blink: h.blink, look: Math.cos(h.phi) > 0 ? 1 : -1 };
      kidBody(o);
      kidHead(o);
      ctx.restore();
    } else {
      if (h.st === "fall") drawKid(X(h.wx), Y(h.wy), { tr: h.tr, arms: "up", face: "scared" }, h.rot);
      // the empty rope swinging back up
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = Math.max(1.2, 1.8 * u);
      ctx.beginPath();
      ctx.moveTo(W / 2 + Math.sin(s.t * 3) * 2 * u, 0);
      ctx.lineTo(W / 2 + Math.sin(s.t * 3) * 10 * u, H * 0.02);
      ctx.stroke();
    }
  }

  function drawFallers() {
    for (const f of s.fallers) {
      // pivot about the middle; lying down, the middle sits lower
      const c = 30 - 14 * Math.abs(Math.sin(f.rot));
      const x = X(f.wx);
      const y = Y(f.wy) - c * u + 30 * u;
      const fade = s.phase === "play" && f.rest > 1.8 ? Math.max(0, 1 - (f.rest - 1.8) / 0.6) : 1;
      ctx.globalAlpha = fade;
      drawKid(x, y, { tr: f.tr, arms: f.rest ? "hips" : "flail", face: f.face, butter: f.butter }, f.rot);
      if (f.rest) {
        // dizzy stars over his head
        const hx = x + Math.sin(f.rot) * 15 * u;
        const hy = y - 30 * u - Math.cos(f.rot) * 15 * u;
        for (let k = 0; k < 3; k++) {
          const a = s.t * 5 + (k * TAU) / 3;
          ctx.fillStyle = k === 1 ? C.azure : C.ink;
          starPath(hx + Math.sin(f.rot) * 14 * u + Math.cos(a) * 11 * u, hy - Math.cos(f.rot) * 14 * u + Math.sin(a) * 3.5 * u, 3 * u, a);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }
  }

  function drawParts() {
    for (const p of s.parts) {
      const a = 1 - p.t / p.life;
      ctx.globalAlpha = Math.min(1, a * 1.6);
      if (p.kind === "heart") {
        ctx.fillStyle = C.azure;
        heartPath(p.x, p.y, p.r);
        ctx.fill();
      } else if (p.kind === "star") {
        ctx.fillStyle = p.c === "azure" ? C.azure : C.ink;
        starPath(p.x, p.y, p.r, p.rot);
        ctx.fill();
      } else if (p.kind === "shard") {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.beginPath();
        p.pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        ctx.closePath();
        ctx.fillStyle = C.paper2;
        ctx.fill();
        ctx.strokeStyle = C.ink;
        ctx.lineWidth = Math.max(1, 1.5 * u);
        ctx.stroke();
        ctx.restore();
      } else if (p.kind === "blob") {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, TAU);
        ctx.arc(p.x + p.r * 0.7, p.y - p.r * 0.3, p.r * 0.6, 0, TAU);
        ctx.fillStyle = BUTTER;
        ctx.fill();
        ctx.strokeStyle = C.ink;
        ctx.lineWidth = Math.max(1, 1.3 * u);
        ctx.stroke();
      } else if (p.kind === "drop") {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, TAU);
        ctx.fillStyle = BUTTER;
        ctx.fill();
        ctx.strokeStyle = C.soft;
        ctx.lineWidth = Math.max(0.6, 0.8 * u);
        ctx.stroke();
      } else {
        ctx.fillStyle = C.ink;
        ctx.font = `800 ${Math.round((p.big ? 22 : 14) * u)}px "Barlow Condensed", sans-serif`;
        ctx.textAlign = "center";
        ctx.fillText(p.str.toUpperCase(), p.x, p.y);
      }
    }
    ctx.globalAlpha = 1;
  }

  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = C.paper;
    ctx.fillRect(0, 0, W, H);
    drawSky();
    drawBuildings();
    drawRopes();
    drawGround();
    drawTower();
    drawCrowd();
    drawFallers();
    drawHang();
    drawParts();
  }

  function frame(now) {
    const dt = Math.min(1 / 30, (now - (last || now)) / 1000);
    last = now;
    if (s.phase !== "paused") step(dt);
    draw();
    raf = requestAnimationFrame(frame);
  }

  resize();
  reset();
  raf = requestAnimationFrame(frame);
  if (process.env.NODE_ENV !== "production") window.__handi = { s, drop, lean, com, pose, shoulders, hangPose, X, get u() { return u; } }; // dev-only test hook

  return {
    drop,
    resize,
    setColors() {
      C = readColors();
    },
    get phase() {
      return s.phase;
    },
    restart() {
      reset();
      s.phase = "play";
      sfx.ambient.start("festival");
      hooks.onStart?.();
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
