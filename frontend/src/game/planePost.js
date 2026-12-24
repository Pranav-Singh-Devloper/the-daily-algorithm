/* Paper Plane Post — the engine. A small canvas game in the paper's own ink:
   keep the plane aloft between newspaper columns, catch ✦ tokens, dodge ink blots;
   a rare peacock feather grants a short shield. Pure canvas, no React inside.
   World units scale with height (u = H / 600) so it plays the same on any screen. */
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

const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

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
    cols: [],
    parts: [],
    trail: [],
    passed: 0,
    tokens: 0,
    score: 0,
    shield: 0,
    crashT: 0,
    shake: 0,
    nextFeather: 9,
    bgOff: 0,
  };

  const planeX = () => Math.max(W * 0.24, 80 * u);
  const groundY = () => H - 22 * u;
  const speed = () => Math.min(335, 188 + 5 * s.passed) * u;
  const gapSize = () => Math.max(152, 218 - 2.6 * s.passed) * u;
  const spacing = () => Math.max(236, 312 - 3 * s.passed) * u;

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
      if (layer === "pupil") {
        g.globalAlpha = 1;
        g.fillStyle = C.azure;
      } else {
        g.globalAlpha = FEATHER_INK[layer] ?? 1;
        g.fillStyle = C.ink;
      }
      g.fill(p, "evenodd");
    }
    featherSprite = c;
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
      cols: [],
      parts: [],
      trail: [],
      passed: 0,
      tokens: 0,
      score: 0,
      shield: 0,
      crashT: 0,
      shake: 0,
      nextFeather: 9,
    });
    hooks.onScore?.(0, 0);
  }

  function spawnColumn() {
    const gap = gapSize();
    const top = 34 * u + gap / 2;
    const bottom = groundY() - 34 * u - gap / 2;
    const prev = s.cols.length ? s.cols[s.cols.length - 1].gy : H * 0.45;
    const swing = H * 0.36;
    const gy = clamp(rnd(prev - swing, prev + swing), top, bottom);
    const w = 76 * u;
    const lastX = s.cols.length ? s.cols[s.cols.length - 1].x : W + 60 * u;
    const x = s.cols.length ? lastX + spacing() : W + 60 * u;
    const n = s.passed + s.cols.length; // index of this column in the run
    const col = {
      x,
      w,
      gy,
      gap,
      passed: false,
      lines: Array.from({ length: 60 }, () => rnd(0.45, 0.95)),
      token: Math.random() < 0.72 ? { dy: rnd(-0.22, 0.22) * gap, taken: false } : null,
      mid: Math.random() < 0.45 ? { dy: rnd(-0.3, 0.3) * H, taken: false } : null, // token between columns
      blot: n >= 6 && Math.random() < 0.26 ? { ph: rnd(0, 6.28), amp: gap * 0.22, r: 12 * u, alive: true } : null,
      feather: null,
    };
    if (n >= s.nextFeather && !col.blot) {
      col.feather = { taken: false };
      col.token = null;
      s.nextFeather = n + Math.round(rnd(11, 16));
    }
    if (col.mid) col.mid.y = clamp(gy + col.mid.dy, 60 * u, groundY() - 60 * u);
    s.cols.push(col);
  }

  function burst(x, y, n, color, sp = 220) {
    for (let i = 0; i < n; i++) {
      const a = rnd(0, Math.PI * 2);
      const v = rnd(0.3, 1) * sp * u;
      s.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rnd(1.5, 4) * u, life: rnd(0.5, 0.9), t: 0, color });
    }
  }

  function float(x, y, text, color) {
    s.parts.push({ x, y, vx: 0, vy: -48 * u, life: 0.8, t: 0, text, color });
  }

  function collect(x, y) {
    s.tokens += 1;
    s.score += 1;
    sfx.token(s.tokens);
    float(x, y - 14 * u, "+1", C.azure);
    burst(x, y, 6, C.azure, 120);
    hooks.onScore?.(s.score, s.tokens);
    if (s.tokens % EXTRA_EVERY === 0) {
      sfx.extra();
      hooks.onExtra?.(s.tokens / EXTRA_EVERY - 1);
    }
  }

  function crash() {
    if (s.phase !== "play") return;
    s.phase = "crash";
    s.crashT = 0;
    s.shake = 0.35;
    s.vy = -260 * u;
    sfx.crash();
    burst(planeX(), s.py, 22, C.ink, 300);
  }

  function flap() {
    if (s.phase === "ready") {
      reset();
      s.phase = "play";
      hooks.onStart?.();
    }
    if (s.phase === "paused") {
      s.phase = "play";
      hooks.onResume?.();
    }
    if (s.phase !== "play") return;
    s.vy = -440 * u;
    sfx.flap();
  }

  function step(dt) {
    s.t += dt;
    const px = planeX();
    const gY = groundY();
    if (s.shake > 0) s.shake -= dt;

    if (s.phase === "ready") {
      s.py = H * 0.45 + Math.sin(s.t * 2.4) * 10 * u;
      s.angle = Math.sin(s.t * 2.4 + 1) * 0.06;
      s.bgOff += 40 * u * dt;
    }

    if (s.phase === "play" || s.phase === "crash") {
      const g = 1550 * u;
      s.vy = Math.min(s.vy + g * dt, 720 * u);
      s.py += s.vy * dt;
      const target = clamp(s.vy / (720 * u), -0.6, 1) * (s.phase === "crash" ? 1.6 : 0.85);
      s.angle += (target - s.angle) * Math.min(1, dt * 10);
      if (s.py < 14 * u) {
        s.py = 14 * u;
        s.vy = Math.max(0, s.vy);
      }
    }

    if (s.phase === "play") {
      const v = speed();
      s.bgOff += v * 0.3 * dt;
      if (s.shield > 0) s.shield -= dt;
      if (!s.cols.length || s.cols[s.cols.length - 1].x < W + 40 * u) spawnColumn();

      const r = 12 * u;
      for (const c of s.cols) {
        c.x -= v * dt;
        const top = c.gy - c.gap / 2;
        const bot = c.gy + c.gap / 2;
        // pass
        if (!c.passed && c.x + c.w < px - r) {
          c.passed = true;
          s.passed += 1;
          s.score += 1;
          hooks.onScore?.(s.score, s.tokens);
        }
        // column hit
        if (s.shield <= 0 && (circleRect(px, s.py, r, c.x, -50, c.w, top + 50) || circleRect(px, s.py, r, c.x, bot, c.w, gY - bot))) {
          crash();
        }
        // token in gap
        if (c.token && !c.token.taken) {
          const tx = c.x + c.w / 2;
          const ty = c.gy + c.token.dy;
          if ((px - tx) ** 2 + (s.py - ty) ** 2 < (r + 12 * u) ** 2) {
            c.token.taken = true;
            collect(tx, ty);
          }
        }
        if (c.mid && !c.mid.taken) {
          const tx = c.x + c.w + spacing() / 2;
          if ((px - tx) ** 2 + (s.py - c.mid.y) ** 2 < (r + 12 * u) ** 2) {
            c.mid.taken = true;
            collect(tx, c.mid.y);
          }
        }
        // blot
        if (c.blot && c.blot.alive) {
          const bx = c.x + c.w / 2;
          const by = c.gy + Math.sin(s.t * 2.2 + c.blot.ph) * c.blot.amp;
          if ((px - bx) ** 2 + (s.py - by) ** 2 < (r + c.blot.r) ** 2) {
            if (s.shield > 0) {
              c.blot.alive = false;
              burst(bx, by, 14, C.ink, 220);
              sfx.pop();
            } else crash();
          }
        }
        // feather
        if (c.feather && !c.feather.taken) {
          const fx = c.x + c.w / 2;
          if ((px - fx) ** 2 + (s.py - c.gy) ** 2 < (r + 18 * u) ** 2) {
            c.feather.taken = true;
            s.shield = SHIELD_S;
            sfx.feather();
            float(fx, c.gy - 26 * u, "feather shield", C.azure);
            burst(fx, c.gy, 10, C.azure, 140);
            hooks.onShield?.(SHIELD_S);
          }
        }
      }
      s.cols = s.cols.filter((c) => c.x + c.w + spacing() > -40 * u);
      if (s.py + r > gY) crash();
    }

    if (s.phase === "crash") {
      s.crashT += dt;
      if (s.py > gY - 10 * u) {
        s.py = gY - 10 * u;
        s.vy = 0;
      }
      if (s.crashT > 0.75) {
        s.phase = "over";
        hooks.onOver?.({ score: s.score, tokens: s.tokens, passed: s.passed });
      }
    }

    // trail
    const v = s.phase === "play" ? speed() : s.phase === "ready" ? 40 * u : 0;
    for (const p of s.trail) p.x -= v * dt;
    if (s.phase === "play" || s.phase === "ready") s.trail.push({ x: px - 24 * u, y: s.py + 4 * u });
    while (s.trail.length > 46 || (s.trail[0] && s.trail[0].x < -10)) s.trail.shift();

    // particles
    for (const p of s.parts) {
      p.t += dt;
      p.x += p.vx * dt - (s.phase === "play" ? speed() * dt * 0.5 : 0);
      p.y += p.vy * dt;
      if (!p.text) p.vy += 600 * u * dt;
    }
    s.parts = s.parts.filter((p) => p.t < p.life);
  }

  /* ---------- drawing ---------- */

  function drawColumn(c) {
    const gY = groundY();
    const top = c.gy - c.gap / 2;
    const bot = c.gy + c.gap / 2;
    const lw = Math.max(1.5, 2 * u);
    const block = (y0, y1, capAtBottom) => {
      const h = y1 - y0;
      if (h <= 0) return;
      ctx.fillStyle = C.card;
      ctx.fillRect(c.x, y0, c.w, h);
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = lw;
      ctx.strokeRect(c.x, y0, c.w, h);
      // body text lines
      ctx.fillStyle = C.rule;
      const pad = 8 * u;
      const lh = 7 * u;
      let i = 0;
      const capH = 22 * u;
      const startY = capAtBottom ? y0 + pad : y0 + capH + pad;
      const endY = capAtBottom ? y1 - capH - pad : y1 - pad;
      for (let y = startY; y < endY; y += lh, i++) {
        const len = (c.w - pad * 2) * c.lines[i % c.lines.length];
        ctx.fillRect(c.x + pad, y, len, Math.max(1, 2.2 * u));
      }
      // headline cap at the gap edge: thick bar + thin rule
      const cy = capAtBottom ? y1 - capH : y0;
      ctx.fillStyle = C.ink;
      ctx.fillRect(c.x + pad, cy + 6 * u, c.w - pad * 2, 6 * u);
      ctx.fillRect(c.x, capAtBottom ? y1 - 3 * u : y0 + 1 * u, c.w, Math.max(1, 1.2 * u));
      ctx.fillRect(c.x + pad, cy + 15 * u, (c.w - pad * 2) * 0.6, 2.4 * u);
    };
    block(-4, top, true);
    block(bot, gY, false);
  }

  function star(x, y, r, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(s.t * 3 + x * 0.01) * 0.25);
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const rr = i % 2 === 0 ? r : r * 0.34;
      ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function blot(x, y, r, ph) {
    ctx.fillStyle = C.ink;
    ctx.beginPath();
    const n = 14;
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2;
      const rr = r * (1 + 0.18 * Math.sin(a * 3 + ph + s.t * 2) + 0.1 * Math.sin(a * 5 - s.t * 3));
      ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fill();
    for (let i = 0; i < 4; i++) {
      const a = ph + i * 1.7;
      ctx.beginPath();
      ctx.arc(x + Math.cos(a) * r * 1.6, y + Math.sin(a) * r * 1.5, r * (0.12 + 0.06 * i), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawPlane() {
    const px = planeX();
    ctx.save();
    ctx.translate(px, s.py);
    ctx.rotate(s.angle);
    const k = 0.66 * u;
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
    ctx.restore();

    if (s.shield > 0) {
      const blink = s.shield < 1.2 ? (Math.sin(s.t * 26) > 0 ? 1 : 0.25) : 1;
      ctx.save();
      ctx.globalAlpha = 0.9 * blink;
      ctx.strokeStyle = C.azure;
      ctx.lineWidth = 2 * u;
      ctx.setLineDash([5 * u, 5 * u]);
      ctx.lineDashOffset = -s.t * 40 * u;
      ctx.beginPath();
      ctx.arc(px, s.py, 30 * u, 0, Math.PI * 2);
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

    // faint page grid, slower than the columns (parallax)
    ctx.fillStyle = C.rule;
    const gap = 150 * u;
    const off = s.bgOff % gap;
    for (let x = -off; x < W; x += gap) ctx.fillRect(x, 0, 1, H);
    ctx.globalAlpha = 0.5;
    for (let y = 60 * u; y < H; y += 120 * u) ctx.fillRect(0, y, W, 1);
    ctx.globalAlpha = 1;

    // trail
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
      if (c.token && !c.token.taken) star(c.x + c.w / 2, c.gy + c.token.dy + Math.sin(s.t * 4 + c.x) * 3 * u, 11 * u, C.azure);
      if (c.mid && !c.mid.taken) star(c.x + c.w + spacing() / 2, c.mid.y + Math.sin(s.t * 4 + c.x) * 3 * u, 11 * u, C.azure);
      if (c.blot && c.blot.alive) blot(c.x + c.w / 2, c.gy + Math.sin(s.t * 2.2 + c.blot.ph) * c.blot.amp, c.blot.r, c.blot.ph);
      if (c.feather && !c.feather.taken && featherSprite) {
        const fw = featherSprite.width / dpr;
        const fh = featherSprite.height / dpr;
        // soft azure halo so the power-up reads at a glance
        const hx = c.x + c.w / 2;
        const hy = c.gy + Math.sin(s.t * 3) * 5 * u;
        ctx.save();
        ctx.globalAlpha = 0.16 + 0.06 * Math.sin(s.t * 5);
        ctx.fillStyle = C.azure;
        ctx.beginPath();
        ctx.arc(hx, hy, 26 * u, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 0.7;
        ctx.strokeStyle = C.azure;
        ctx.lineWidth = 1.4 * u;
        ctx.setLineDash([3 * u, 4 * u]);
        ctx.lineDashOffset = s.t * 20 * u;
        ctx.stroke();
        ctx.restore();
        ctx.save();
        ctx.translate(hx, hy);
        ctx.rotate(0.35 + Math.sin(s.t * 2) * 0.12);
        ctx.drawImage(featherSprite, -fw / 2, -fh / 2, fw, fh);
        ctx.restore();
      }
    }

    // ground: the page's bottom double rule
    const gY = groundY();
    ctx.fillStyle = C.paper2;
    ctx.fillRect(0, gY, W, H - gY);
    ctx.fillStyle = C.ink;
    ctx.fillRect(0, gY, W, Math.max(2, 3 * u));
    ctx.fillRect(0, gY + 6 * u, W, Math.max(1, 1 * u));

    drawPlane();

    for (const p of s.parts) {
      const a = 1 - p.t / p.life;
      ctx.globalAlpha = Math.max(0, a);
      if (p.text) {
        ctx.fillStyle = p.color;
        ctx.font = `700 ${Math.round(13 * u)}px "Barlow Condensed", sans-serif`;
        ctx.textAlign = "center";
        ctx.fillText(p.text.toUpperCase(), p.x, p.y);
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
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
    toReady() {
      reset();
      s.phase = "ready";
    },
    pause() {
      if (s.phase === "play") {
        s.phase = "paused";
        hooks.onPause?.();
      }
    },
    destroy() {
      cancelAnimationFrame(raf);
    },
  };
}
