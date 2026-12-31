import { useEffect, useMemo, useRef, useState } from "react";
import {
  animate,
  motion,
  useMotionTemplate,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const REDUCED =
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

function smoothPath(pts) {
  let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C ${c1[0].toFixed(1)} ${c1[1].toFixed(1)}, ${c2[0].toFixed(1)} ${c2[1].toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
}

/* Hand-drawn opening: lifts off the top-left white space, sweeps right across
   the hero, then curves back left and down. Points are [x as fraction of width,
   y in px]; after that the organic wander takes over for the rest of the page. */
const OPENING = [
  [0.09, 142],
  [0.15, 150],
  [0.235, 200],
  [0.33, 320],
  [0.45, 430],
  [0.575, 465],
  [0.64, 545],
  [0.69, 650],
  [0.645, 740],
  [0.55, 830],
  [0.41, 890],
  [0.335, 990],
  [0.34, 1100],
  [0.36, 1180],
];

const START_Y = OPENING[0][1];

function pForY({ ys, N }, y) {
  if (y <= ys[0]) return 0;
  if (y >= ys[N]) return 1;
  let lo = 0;
  let hi = N;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (ys[mid] < y) lo = mid;
    else hi = mid;
  }
  const span = ys[hi] - ys[lo] || 1;
  return (lo + (y - ys[lo]) / span) / N;
}

function buildPath(w, h, vh) {
  const phone = w < 640;
  const pad = Math.max(24, w * 0.045);
  // Phones: run the path to where the screen's centre can reach, so the plane
  // stays centred right down to the footer.
  const bottom = phone ? h - vh * 0.5 : h - Math.max(220, h * 0.035);
  const pts = OPENING.map(([fx, y]) => [clamp(fx * w, pad, w - pad), y]);

  // Organic wander: irregular phase + varying amplitude
  const startY = OPENING[OPENING.length - 1][1] + 160;
  // Phones get longer, gentler swings (the trail is hidden there anyway)
  const M = Math.max(2, Math.round((bottom - startY) / (phone ? 520 : 300)));
  let phase = 4.2;
  for (let i = 1; i <= M; i++) {
    const y = startY + (i / M) * (bottom - startY);
    phase += 1.15 + 0.65 * Math.sin(i * 2.31 + 0.8);
    const amp = w * (phone ? 0.24 + 0.06 * Math.sin(i * 1.27 + 1.2) : 0.29 + 0.085 * Math.sin(i * 1.27 + 1.2));
    pts.push([clamp(w / 2 + amp * Math.sin(phase), pad, w - pad), y]);
  }
  return smoothPath(pts);
}

/* Two-tone 3/4-view line-art paper plane, nose pointing right (+x) */
export const Plane = () => (
  <svg
    viewBox="0 0 72 64"
    width="72"
    height="64"
    fill="none"
    style={{ display: "block", overflow: "visible" }}
  >
    <g stroke="var(--ink)" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round">
      <path d="M70 30 L4 50 L38 30 Z" fill="#c9c3b2" />
      <path d="M70 30 L38 30 L44 58 Z" fill="#eee9da" />
      <path d="M70 30 L4 8 L38 30 Z" fill="#ffffff" />
      <path d="M70 30 L38 30" strokeWidth="1.6" />
      <path d="M4 8 L38 30" strokeWidth="1.2" opacity="0.45" />
      <path d="M4 50 L38 30" strokeWidth="1.2" opacity="0.6" />
      <path d="M14 55 q5 4 10 0 t10 0" strokeWidth="1.1" opacity="0.55" strokeLinecap="round" stroke="var(--azure)" />
    </g>
  </svg>
);

export default function PaperPlaneLayer() {
  const [dims, setDims] = useState({ w: 0, h: 0, vh: 0 });
  const raf = useRef(0);
  const basePathRef = useRef(null);
  const [burst, setBurst] = useState(0);

  useEffect(() => {
    const measure = () => {
      cancelAnimationFrame(raf.current);
      raf.current = requestAnimationFrame(() => {
        setDims({
          w: document.documentElement.clientWidth,
          h: document.documentElement.scrollHeight,
          vh: window.innerHeight,
        });
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
      cancelAnimationFrame(raf.current);
    };
  }, []);

  const { scrollY } = useScroll();
  const smoothY = useSpring(scrollY, { stiffness: 120, damping: 24, mass: 0.6 });

  // ---- Cinematic take-off: plane unfolds at the masthead and lifts off on load ----
  const introP = useMotionValue(REDUCED ? 1 : 0);
  const unfold = useMotionValue(REDUCED ? 1 : 0);
  const introScale = useMotionValue(REDUCED ? 1 : 2.1);
  const introOp = useMotionValue(REDUCED ? 1 : 0);

  useEffect(() => {
    if (REDUCED) return;
    const a = animate(introP, 1, { duration: 2.4, delay: 0.45, ease: [0.45, 0.05, 0.25, 1] });
    const b = animate(unfold, 1, { type: "spring", stiffness: 55, damping: 13, delay: 0.35 });
    const c = animate(introScale, 1, { duration: 2.1, delay: 0.45, ease: [0.22, 1, 0.36, 1] });
    const d = animate(introOp, 1, { duration: 0.8, delay: 0.45 });
    return () => {
      a.stop();
      b.stop();
      c.stop();
      d.stop();
    };
  }, [introP, unfold, introScale, introOp]);

  // Lookup table: path progress -> page y, so the plane can be placed by screen position
  const lookupRef = useRef(null);
  const lookupVer = useMotionValue(0);
  const path = useMemo(
    () => (dims.w > 0 && dims.h > 0 ? buildPath(dims.w, dims.h, dims.vh) : ""),
    [dims]
  );
  useEffect(() => {
    const el = basePathRef.current;
    if (!el || !path) return;
    const L = el.getTotalLength();
    const N = 900;
    const ys = new Float32Array(N + 1);
    let m = -Infinity;
    for (let i = 0; i <= N; i++) {
      m = Math.max(m, el.getPointAtLength((L * i) / N).y);
      ys[i] = m;
    }
    lookupRef.current = { ys, N };
    lookupVer.set(lookupVer.get() + 1);
  }, [path, lookupVer]);

  // At rest the plane sits top-left; as you scroll it glides to the vertical
  // centre of the screen and stays there, flying along the path as the page moves.
  // Phones read the raw scroll: momentum scrolling outruns the spring and the
  // plane would drift off centre.
  const phoneRef = useRef(false);
  phoneRef.current = dims.w > 0 && dims.w < 640;
  const effP = useTransform([smoothY, scrollY, introP, lookupVer], ([ss, rs, i]) => {
    const sy = phoneRef.current ? rs : ss;
    const lk = lookupRef.current;
    let pScroll = 0;
    if (lk) {
      const vh = window.innerHeight;
      const t = clamp(sy / (vh * 0.45), 0, 1);
      const e = t * t * (3 - 2 * t);
      const target = sy + START_Y + (vh / 2 - START_Y) * e;
      pScroll = pForY(lk, target);
    }
    return Math.max(pScroll, i * 0.015);
  });
  const offsetDistance = useTransform(effP, (p) => `${p * 100}%`);
  const trailLength = useTransform(effP, [0, 1], [0.001, 1]);

  // 3D flight dynamics (all updated imperatively — zero re-renders on scroll)
  const bank = useMotionValue(0);
  const yaw = useMotionValue(0);
  const roll = useMotionValue(0);
  const scale = useMotionValue(1);
  const opacity = useMotionValue(1);
  const blurPx = useMotionValue(0);
  const shY = useMotionValue(3);
  const shB = useMotionValue(5);
  const zIdx = useMotionValue(50);
  // Idle hover: the plane never sits perfectly still
  const idleX = useMotionValue(0);
  const idleY = useMotionValue(0);
  const idleRot = useMotionValue(0);
  const idleBank = useMotionValue(0);
  useEffect(() => {
    if (REDUCED) return undefined;
    const loop = (mv, to, dur, delay = 0) =>
      animate(mv, to, { duration: dur, delay, repeat: Infinity, repeatType: "mirror", ease: "easeInOut" });
    const ctl = [
      loop(idleY, 5, 3.4),
      loop(idleX, 3, 5.3, 0.4),
      loop(idleRot, 2.2, 4.1, 0.2),
      loop(idleBank, 5, 6.2),
    ];
    return () => ctl.forEach((c) => c.stop());
  }, [idleX, idleY, idleRot, idleBank]);
  // Phone flight: the plane is position:fixed, so the browser keeps it on screen
  // while scrolling; JS only sets its height on screen (exact) and its x / heading
  // (sprung, so a fast flick glides instead of whipping side to side).
  const pointY = useMotionValue(START_Y);
  const phoneY = useTransform([pointY, scrollY], ([py, sy]) => py - sy);
  const rawX = useMotionValue(0);
  const rawRot = useMotionValue(0);
  const phoneX = useSpring(rawX, { stiffness: 70, damping: 18, mass: 0.8 });
  const phoneRot = useSpring(rawRot, { stiffness: 80, damping: 20 });
  const filter = useMotionTemplate`blur(${blurPx}px) drop-shadow(0 ${shY}px ${shB}px rgba(18,18,18,0.3))`;

  useMotionValueEvent(effP, "change", (p) => {
    const el = basePathRef.current;
    if (!el) return;
    const L = el.getTotalLength();
    if (!L) return;
    const e = Math.max(2, L * 0.0015);
    const pc = el.getPointAtLength(clamp(p - 0.002, 0, 1) * L);
    const pa = el.getPointAtLength(clamp(p, 0, 1) * L);
    const pb = el.getPointAtLength(clamp(p + 0.002, 0, 1) * L);
    const a1 = Math.atan2(pa.y - pc.y, pa.x - pc.x);
    const a2 = Math.atan2(pb.y - pa.y, pb.x - pa.x);
    let dA = a2 - a1;
    while (dA > Math.PI) dA -= 2 * Math.PI;
    while (dA < -Math.PI) dA += 2 * Math.PI;
    const curv = dA / (2 * e);
    pointY.set(pa.y);
    rawX.set(pa.x);
    rawRot.set((Math.atan2(pb.y - pc.y, pb.x - pc.x) * 180) / Math.PI);
    bank.set(clamp(curv * 4200, -60, 60));
    const dx = pa.x - pc.x;
    const dy = pa.y - pc.y;
    const sp = Math.hypot(dx, dy) || 1;
    yaw.set((dx / sp) * -26);
    const d = 0.5 + 0.5 * Math.sin(p * Math.PI * 3.2 + 0.8);
    scale.set(0.7 + d * 0.55);
    // Phones: the plane stays in front of the (mostly opaque) cards, so instead of
    // ducking behind them it fades back to a light watermark over the text.
    opacity.set(phoneRef.current ? 0.32 + d * 0.48 : 0.45 + d * 0.55);
    blurPx.set((1 - d) * 2.2);
    shY.set(2 + d * 5);
    shB.set(3 + d * 7);
    zIdx.set(d > 0.45 ? 50 : 4);
  });

  // Compose intro + flight dynamics
  const rotateYTotal = useTransform([yaw, unfold], ([y, u]) => y + (1 - u) * -165);
  const rotateXTotal = useTransform([bank, roll, idleBank], ([b, r, i]) => b + r + i);
  const scaleTotal = useTransform([scale, introScale], ([a, b]) => a * b);
  const opacityTotal = useTransform([opacity, introOp], ([a, b]) => a * b);

  // Tap-to-fly: barrel roll + speed lines
  const barrelRoll = () => {
    roll.set(0);
    animate(roll, 360, {
      duration: 0.95,
      ease: [0.45, 0, 0.55, 1],
      onComplete: () => roll.set(0),
    });
    setBurst((n) => n + 1);
  };

  if (!path) return null;
  const phone = dims.w < 640;

  const planeBody = (
          <motion.div
            className="relative"
            style={{
              x: idleX,
              y: idleY,
              rotateZ: idleRot,
              rotateX: rotateXTotal,
              rotateY: rotateYTotal,
              scale: scaleTotal,
              opacity: opacityTotal,
              filter,
              transformStyle: "preserve-3d",
              willChange: "transform, filter, opacity",
            }}
          >
            {burst > 0 && (
              <div
                key={burst}
                className="absolute top-1/2 -translate-y-1/2 pointer-events-none"
                style={{ right: "100%", marginRight: 8 }}
              >
                {[0, 1, 2].map((i) => (
                  <motion.span
                    key={i}
                    className="block bg-azure"
                    style={{ width: 16 + i * 11, height: 2, marginBottom: i === 2 ? 0 : 6 }}
                    initial={{ opacity: 0, x: 16, scaleX: 0.3 }}
                    animate={{ opacity: [0, 0.95, 0], x: -26 - i * 8, scaleX: 1 }}
                    transition={{ duration: 0.55, delay: i * 0.07, ease: "easeOut" }}
                  />
                ))}
              </div>
            )}
            <Plane />
          </motion.div>
  );

  return (
    <div
      aria-hidden="true"
      className="absolute top-0 left-0 w-full pointer-events-none"
      style={{ height: dims.h }}
      data-testid="paper-plane-layer"
    >
      <svg
        width={dims.w}
        height={dims.h}
        className="absolute top-0 left-0 z-[5]"
        viewBox={`0 0 ${dims.w} ${dims.h}`}
        fill="none"
      >
        <path
          ref={basePathRef}
          d={path}
          stroke="var(--ink)"
          className="np-trail-base"
          strokeWidth="1.4"
          strokeDasharray="2 9"
          strokeLinecap="round"
        />
        <motion.path
          d={path}
          stroke="var(--ink)"
          className="np-trail"
          strokeWidth="1.7"
          strokeLinecap="round"
          style={{ pathLength: trailLength }}
        />
      </svg>

      {phone ? (
        <motion.div
          className="fixed top-0 left-0"
          style={{ zIndex: 50, x: phoneX, y: phoneY }}
        >
          {/* not tappable on phones: it sits over the copy and would steal taps */}
          <motion.div
            data-testid="paper-plane"
            style={{
              position: "absolute",
              left: -36,
              top: -32,
              rotate: phoneRot,
              scale: 0.72,
              perspective: 700,
              pointerEvents: "none",
            }}
          >
            {planeBody}
          </motion.div>
        </motion.div>
      ) : (
        <div className="absolute top-0 left-0" style={{ zIndex: zIdx }}>
          <motion.div
            data-testid="paper-plane"
            onClick={barrelRoll}
            role="button"
            aria-label="Paper plane — tap for a barrel roll"
            title="Tap me!"
            style={{
              offsetPath: `path("${path}")`,
              offsetDistance,
              offsetRotate: "auto",
              offsetAnchor: "center",
              position: "absolute",
              top: 0,
              left: 0,
              perspective: 700,
              pointerEvents: "auto",
              cursor: "pointer",
            }}
          >
            {planeBody}
          </motion.div>
        </div>
      )}
    </div>
  );
}
