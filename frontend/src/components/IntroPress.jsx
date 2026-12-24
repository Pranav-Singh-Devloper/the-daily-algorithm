import { useCallback, useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import { TODAY_LINE } from "@/utils/date";
import { introPending, markIntroReady } from "@/utils/intro";
import PeacockFeather from "@/components/krishna/PeacockFeather";

/* "Model to press" — the opening, in four beats (~3.9 s, once per session):
   1. generate: a prompt types itself, the masthead decodes out of scrambled tokens
      into hollow proof letters;
   2. ink: a roller sweeps across and prints the proof solid;
   3. sign: the fountain-pen nib signs "Pranav Singh", ending on a small feather;
   4. press: the camera pulls back, the title glides into the real masthead while the
      sheet lifts and the hero rises beneath it.
   Click, tap, key or wheel skips. ?intro replays (utils/intro.js). */

const EASE = [0.22, 1, 0.36, 1];
const GLIDE = [0.76, 0, 0.24, 1];
const TITLE = "The Daily Algorithm";
// Must match the real masthead <h1> exactly: the hand-off lands pixel-on-pixel.
const TITLE_CLASS =
  "font-masthead font-black text-center uppercase leading-none tracking-tight text-[11vw] sm:text-7xl lg:text-8xl";
const PROMPT = "> write today's front page";
const SIGN = "Pranav Singh";
const SIGN_FONT = "Mrs Saint Delafield";
const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&<>/{}=+*";
const LETTERS = TITLE.replace(/ /g, "").length;

// Timeline (ms after fonts are ready)
const T = {
  typeEnd: 380, // prompt typed
  settle0: 380, // first letter settles
  step: 42, // per-letter settle stagger
  ink: 1100, // roller starts
  inkDur: 620,
  sign: 1520, // nib starts writing
  signDur: 950,
  cam: 1700, // camera pull-back
  camDur: 850,
  fly: 2600, // title glides to the masthead
  lift: 2750, // sheet lifts, hero enters
  settle: 3650, // hand-off to the real title
  end: 3900,
};

const PROOF = { color: "transparent", WebkitTextStroke: "1.25px var(--ink)" };

/* Soft paper slide as the sheet lifts. Synthesized; silent if autoplay is blocked. */
function playLift() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    const t0 = ctx.currentTime + 0.02;
    const dur = 0.8;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.sin((Math.PI * i) / d.length) ** 2;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(700, t0);
    lp.frequency.exponentialRampToValueAtTime(2400, t0 + dur * 0.55);
    lp.frequency.exponentialRampToValueAtTime(500, t0 + dur);
    const g = ctx.createGain();
    g.gain.value = 0.16;
    src.connect(lp);
    lp.connect(g);
    g.connect(ctx.destination);
    src.start(t0);
    setTimeout(() => ctx.close().catch(() => {}), (dur + 0.3) * 1000);
  } catch (e) {
    /* audio unavailable */
  }
}

/* While the intro runs the real masthead title stays hidden, so the gliding copy
   never doubles it; it reappears at the hand-off, pixel-aligned under the copy. */
const hideRealTitle = (on) => document.documentElement.classList.toggle("intro-running", on);

function lockScroll(on) {
  document.documentElement.style.overflow = on ? "hidden" : "";
  const l = window.__lenis;
  if (l) (on ? l.stop() : l.start());
}

/* Lay the signature out at a 100px reference size and trace where its ink sits in
   each column, so the nib can ride the actual strokes as the mask reveals them. */
function traceSignature() {
  const FS = 100;
  const c = document.createElement("canvas");
  const ctx = c.getContext("2d");
  ctx.font = `${FS}px "${SIGN_FONT}", cursive`;
  const m = ctx.measureText(SIGN);
  const pad = 14;
  const left = m.actualBoundingBoxLeft || 0;
  const asc = m.actualBoundingBoxAscent || FS * 0.8;
  const desc = m.actualBoundingBoxDescent || FS * 0.3;
  const w = Math.ceil(left + (m.actualBoundingBoxRight || m.width) + pad * 2);
  const h = Math.ceil(asc + desc + pad * 2);
  const x0 = pad + left;
  const base = pad + asc;
  c.width = w;
  c.height = h;
  ctx.font = `${FS}px "${SIGN_FONT}", cursive`;
  ctx.fillText(SIGN, x0, base);
  const px = ctx.getImageData(0, 0, w, h).data;
  const ys = new Array(w).fill(null);
  for (let x = 0; x < w; x++) {
    let sum = 0;
    let n = 0;
    for (let y = 0; y < h; y++) {
      if (px[(y * w + x) * 4 + 3] > 90) {
        sum += y;
        n++;
      }
    }
    if (n) ys[x] = sum / n;
  }
  // fill gaps (between words) by interpolation, then smooth
  let last = null;
  for (let x = 0; x < w; x++) {
    if (ys[x] != null) {
      if (last != null && x - last > 1) {
        for (let k = last + 1; k < x; k++) ys[k] = ys[last] + ((ys[x] - ys[last]) * (k - last)) / (x - last);
      }
      last = x;
    }
  }
  const first = ys.findIndex((v) => v != null);
  for (let x = 0; x < w; x++) if (ys[x] == null) ys[x] = x < first ? ys[first] : ys[last] ?? h / 2;
  const track = ys.map((_, i) => {
    let s = 0;
    let k = 0;
    for (let j = Math.max(0, i - 6); j <= Math.min(w - 1, i + 6); j++, k++) s += ys[j];
    return s / k / h;
  });
  return { w, h, x0, base, fs: FS, track, ink0: Math.max(0, first) / w, ink1: (last ?? w) / w };
}

/* The masthead, built cell by cell so both copies (proof + printed) wrap identically. */
const Title = ({ mode, settled = LETTERS, tick = 0 }) => {
  let n = 0;
  const words = TITLE.split(" ");
  return words.map((w, wi) => (
    <span key={wi}>
      <span className="inline-block whitespace-nowrap">
        {w.split("").map((ch) => {
          const i = n++;
          if (mode === "ink") {
            return (
              <span key={i} className="inline-block">
                {ch}
              </span>
            );
          }
          const done = i < settled;
          return (
            <span key={i} className="relative inline-block">
              <motion.span
                className="inline-block"
                style={PROOF}
                initial={false}
                animate={done ? { opacity: 1, scale: 1, filter: "blur(0px)" } : { opacity: 0, scale: 1.14, filter: "blur(6px)" }}
                transition={{ duration: 0.38, ease: EASE }}
              >
                {ch}
              </motion.span>
              {!done && tick > 0 && (
                <span
                  className="absolute inset-0 flex items-center justify-center font-mono-np font-medium text-azure"
                  style={{ fontSize: "0.5em", opacity: 0.85 }}
                >
                  {GLYPHS[(Math.random() * GLYPHS.length) | 0]}
                </span>
              )}
            </span>
          );
        })}
      </span>
      {wi < words.length - 1 ? " " : null}
    </span>
  ));
};

/* Same nib as the pen cursor (PenCursor.jsx), tip at (20,46). */
const Nib = () => (
  <svg
    width="30"
    height="36"
    viewBox="0 0 40 48"
    fill="none"
    style={{ display: "block", filter: "drop-shadow(0 2px 3px rgba(18,18,18,0.3))" }}
  >
    <path
      d="M20 46 L7.5 12 Q11.5 4.5 20 4.5 Q28.5 4.5 32.5 12 Z"
      fill="var(--ink)"
      stroke="var(--paper)"
      strokeWidth="1.1"
      strokeLinejoin="round"
    />
    <path d="M11 13 Q14 8 18.5 6.5" stroke="var(--paper)" strokeWidth="1" opacity="0.4" fill="none" />
    <circle cx="20" cy="18" r="2.4" fill="var(--paper)" />
    <line x1="20" y1="21" x2="20" y2="34" stroke="var(--paper)" strokeWidth="1.3" />
    <rect x="11" y="9.5" width="18" height="2" rx="1" fill="var(--azure)" />
  </svg>
);

function Overlay({ onDone }) {
  const [phase, setPhase] = useState("wait"); // wait → run → fly → lift → settle | skip
  const [ms, setMs] = useState(0);
  const [sig, setSig] = useState(null);
  const titleRef = useRef(null);
  const sigRef = useRef(null);
  const timers = useRef([]);
  const raf = useRef(0);
  sigRef.current = sig;

  const progress = useMotionValue(0);
  const ink = useMotionValue(0);
  const pen = useMotionValue(0);
  const cam = useMotionValue(1.16);
  const sheetY = useMotionValue(0);
  const fx = useMotionValue(0);
  const fy = useMotionValue(0);
  const fs = useMotionValue(1);

  const count = useTransform(progress, (v) => String(Math.round(v * 100)).padStart(3, "0"));
  const inkClip = useTransform(ink, (v) => `inset(0 ${100 - v * 100}% 0 0)`);
  const rollerX = useTransform(ink, (v) => `${v * 100}%`);
  const rollerO = useTransform(ink, [0, 0.03, 0.96, 1], [0, 1, 1, 0]);
  // the title rides inside the sheet but cancels its lift, so it can glide on its own
  const titleY = useTransform([fy, sheetY], ([a, b]) => a - b);
  const penX = useTransform(pen, (v) => {
    const s = sigRef.current;
    return s ? s.ink0 + (s.ink1 - s.ink0) * v : v;
  });
  const sigMask = useTransform(penX, (x) => `linear-gradient(90deg, #000 ${x * 100 - 1.5}%, transparent ${x * 100 + 1.5}%)`);
  const nibLeft = useTransform(penX, (x) => `${x * 100}%`);
  const nibTop = useTransform(penX, (x) => {
    const s = sigRef.current;
    if (!s) return "50%";
    const i = Math.min(s.track.length - 1, Math.max(0, Math.round(x * (s.track.length - 1))));
    return `${s.track[i] * 100}%`;
  });
  const nibO = useTransform(pen, [0, 0.02, 0.97, 1], [0, 1, 1, 0]);

  const finish = useCallback(() => {
    timers.current.forEach(clearTimeout);
    cancelAnimationFrame(raf.current);
    hideRealTitle(false);
    markIntroReady();
    lockScroll(false);
    onDone();
  }, [onDone]);

  const skip = useCallback(() => {
    if (phase === "skip" || phase === "settle") return;
    timers.current.forEach(clearTimeout);
    cancelAnimationFrame(raf.current);
    hideRealTitle(false);
    markIntroReady();
    setPhase("skip");
    timers.current = [setTimeout(finish, 420)];
  }, [phase, finish]);

  useEffect(() => {
    window.scrollTo(0, 0);
    lockScroll(true);
    hideRealTitle(true);
    const relock = requestAnimationFrame(() => lockScroll(true)); // lenis is created after us
    let cancelled = false;
    const fonts = Promise.all(
      [document.fonts?.ready, document.fonts?.load?.(`100px "${SIGN_FONT}"`)].filter(Boolean)
    ).catch(() => {});
    Promise.race([fonts, new Promise((r) => setTimeout(r, 900))]).then(() => {
      if (cancelled) return;
      try {
        setSig(traceSignature());
      } catch (e) {
        /* no canvas: skip the signature */
      }
      setPhase("run");
      const t0 = performance.now();
      let lastMs = -100;
      const loop = () => {
        const e = performance.now() - t0;
        if (e - lastMs >= 40) {
          lastMs = e;
          setMs(e);
        }
        if (e < T.fly) raf.current = requestAnimationFrame(loop);
      };
      raf.current = requestAnimationFrame(loop);

      animate(progress, 1, { duration: (T.fly - 150) / 1000, delay: 0.1, ease: [0.45, 0, 0.55, 1] });
      animate(cam, 1.11, { duration: T.cam / 1000, ease: "linear" });
      const at = (t, fn) => timers.current.push(setTimeout(fn, t));
      at(T.ink, () => animate(ink, 1, { duration: T.inkDur / 1000, ease: [0.55, 0, 0.45, 1] }));
      at(T.sign, () => animate(pen, 1, { duration: T.signDur / 1000, ease: [0.4, 0.1, 0.6, 0.95] }));
      at(T.cam, () => animate(cam, 1, { duration: T.camDur / 1000, ease: EASE }));
      at(T.fly, () => {
        const real = document.querySelector('[data-testid="masthead-title"]');
        const own = titleRef.current;
        if (real && own) {
          const a = own.getBoundingClientRect();
          const b = real.getBoundingClientRect();
          const o = { duration: 1.0, ease: GLIDE };
          animate(fx, b.left + b.width / 2 - (a.left + a.width / 2), o);
          animate(fy, b.top + b.height / 2 - (a.top + a.height / 2), o);
          animate(fs, b.height / a.height || 1, o);
        }
        setPhase("fly");
      });
      at(T.lift, () => {
        setPhase("lift");
        markIntroReady();
        playLift();
        animate(sheetY, -1.04 * window.innerHeight, { duration: 0.95, ease: GLIDE });
      });
      at(T.settle, () => {
        hideRealTitle(false);
        setPhase("settle");
      });
      at(T.end, finish);
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(relock);
      cancelAnimationFrame(raf.current);
      timers.current.forEach(clearTimeout);
      lockScroll(false);
      hideRealTitle(false);
    };
  }, [finish, progress, ink, pen, cam, sheetY, fx, fy, fs]);

  useEffect(() => {
    const onKey = () => skip();
    window.addEventListener("keydown", onKey);
    window.addEventListener("wheel", onKey, { passive: true });
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("wheel", onKey);
    };
  }, [skip]);

  const started = phase !== "wait";
  const moving = phase === "fly" || phase === "lift" || phase === "settle";
  const lifted = phase === "lift" || phase === "settle";
  const settled = started ? Math.max(0, Math.min(LETTERS, Math.floor((ms - T.settle0) / T.step) + 1)) : 0;
  const typed = PROMPT.slice(0, Math.round(Math.min(1, ms / T.typeEnd) * PROMPT.length));
  const stage =
    ms < T.typeEnd ? "prompting" : ms < T.ink ? "generating" : ms < T.sign ? "inking" : ms < T.fly ? "signing" : "going to press";
  const signed = ms > T.sign + T.signDur - 60;

  const fade = (delay = 0) => ({
    initial: { opacity: 0, y: 8 },
    animate: started && !moving ? { opacity: 1, y: 0 } : { opacity: 0, y: moving ? -6 : 8 },
    transition: { duration: moving ? 0.3 : 0.6, delay: moving ? 0 : delay, ease: EASE },
  });

  return (
    <motion.div
      className="fixed inset-0 z-[100] cursor-pointer select-none"
      animate={{ opacity: phase === "skip" || phase === "settle" ? 0 : 1 }}
      transition={{ duration: phase === "skip" ? 0.4 : 0.25, ease: "easeOut" }}
      onClick={skip}
      onTouchStart={skip}
      data-testid="intro-press"
      aria-hidden="true"
    >
      {/* The sheet */}
      <motion.div className="absolute inset-0 bg-paper" style={{ y: sheetY }}>
        <div className="absolute inset-x-0 bottom-0 h-px bg-ink/20" />
        <div
          className="absolute inset-x-0 top-full h-20 pointer-events-none"
          style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0.16), transparent)" }}
        />

        {/* Camera: starts pushed in on the masthead, pulls back before the hand-off */}
        <motion.div
          className="absolute inset-0 flex flex-col items-center justify-center px-4 sm:px-8"
          style={{ scale: cam }}
        >
          <motion.p
            {...fade(0)}
            className="font-mono-np text-[10px] sm:text-xs tracking-[0.12em] text-ink-soft h-4 whitespace-pre"
          >
            {typed}
            <span
              className={`inline-block w-[0.55em] h-[1.05em] -mb-[0.15em] ml-0.5 bg-azure ${
                ms > T.ink ? "opacity-0" : "animate-pulse"
              }`}
            />
            {settled >= LETTERS && <span className="opacity-60">{"  "}✓ {LETTERS} tokens</span>}
          </motion.p>

          <h2 className={`${TITLE_CLASS} w-full my-5 sm:my-6 text-ink`}>
            <motion.span
              ref={titleRef}
              className="relative inline-block align-top"
              style={{ x: fx, y: titleY, scale: fs }}
            >
              <Title mode="proof" settled={settled} tick={started ? ms : 0} />
              {/* printed copy, revealed behind the roller */}
              <motion.span aria-hidden className="absolute inset-0" style={{ clipPath: inkClip }}>
                <Title mode="ink" />
              </motion.span>
              {/* the ink roller */}
              <motion.span
                className="absolute -top-[12%] -bottom-[12%] w-[0.2em] rounded-full pointer-events-none"
                style={{
                  left: rollerX,
                  x: "-50%",
                  opacity: rollerO,
                  background:
                    "linear-gradient(90deg, transparent, var(--ink) 18%, var(--ink) 38%, rgba(255,255,255,0.55) 50%, var(--ink) 62%, var(--ink) 82%, transparent)",
                  boxShadow: "-0.35em 0 0.4em -0.25em rgba(0,0,0,0.25)",
                }}
              />
            </motion.span>
          </h2>

          <div className="w-[min(640px,84vw)]">
            <motion.div
              className="h-[2px] bg-ink origin-center"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: started && !moving ? 1 : 0, opacity: moving ? 0 : 1 }}
              transition={{ duration: moving ? 0.35 : 0.9, delay: moving ? 0 : 0.9, ease: moving ? "easeIn" : GLIDE }}
            />
            <motion.div
              className="h-px bg-ink mt-[3px] origin-center"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: started && !moving ? 1 : 0, opacity: moving ? 0 : 1 }}
              transition={{ duration: moving ? 0.35 : 0.9, delay: moving ? 0 : 1.0, ease: moving ? "easeIn" : GLIDE }}
            />
          </div>

          {/* The signature, written by the nib */}
          <motion.div
            className="relative mt-1 sm:mt-2 h-[92px] sm:h-[124px] lg:h-[140px]"
            animate={{ opacity: moving ? 0 : 1, y: moving ? -8 : 0 }}
            transition={{ duration: 0.3, ease: EASE }}
          >
            {sig && (
              <>
                <motion.svg
                  viewBox={`0 0 ${sig.w} ${sig.h}`}
                  className="block h-full w-auto overflow-visible text-ink"
                  style={{ WebkitMaskImage: sigMask, maskImage: sigMask }}
                >
                  <text
                    x={sig.x0}
                    y={sig.base}
                    fontSize={sig.fs}
                    fontFamily={`"${SIGN_FONT}", cursive`}
                    fill="currentColor"
                  >
                    {SIGN}
                  </text>
                </motion.svg>
                <motion.div
                  className="absolute top-0 left-0 pointer-events-none"
                  style={{
                    left: nibLeft,
                    top: nibTop,
                    opacity: nibO,
                    x: "-50%",
                    y: "-96%",
                    rotate: -28,
                    transformOrigin: "50% 96%",
                  }}
                >
                  <Nib />
                </motion.div>
                <motion.div
                  className="absolute left-full bottom-[18%] -ml-1 h-[78%] text-ink"
                  initial={{ opacity: 0, scale: 0.4, rotate: -10 }}
                  animate={signed ? { opacity: 1, scale: 1, rotate: 18 } : { opacity: 0, scale: 0.4, rotate: -10 }}
                  transition={{ type: "spring", stiffness: 260, damping: 18 }}
                  style={{ transformOrigin: "20% 100%" }}
                >
                  <PeacockFeather className="h-full w-auto" />
                </motion.div>
              </>
            )}
          </motion.div>

          <motion.p
            {...fade(1.3)}
            className="mt-1 font-kicker font-bold uppercase tracking-[0.3em] text-[10px] sm:text-xs text-azure text-center"
          >
            The AI/ML Desk — Special Internship Edition
          </motion.p>
        </motion.div>

        {/* press strip */}
        <motion.div
          {...fade(0.2)}
          className="absolute inset-x-0 bottom-0 px-4 sm:px-8 pb-5 sm:pb-6 flex items-end justify-between font-mono-np text-[9px] sm:text-[10px] uppercase tracking-widest text-ink-soft"
        >
          <span className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-azure animate-pulse" />
            {stage}
          </span>
          <span className="hidden md:inline opacity-70">
            Vol. I · No. 1 — {TODAY_LINE}
            <span className="mx-2">·</span>click or press any key to skip
          </span>
          <span className="tabular-nums">
            <motion.span>{count}</motion.span>%
          </span>
        </motion.div>
      </motion.div>

      {/* Press bar: fills, then slides off to hand over to the scroll bar */}
      <motion.div
        className="absolute top-0 left-0 right-0 h-[3px] bg-azure origin-left"
        style={{ scaleX: progress, boxShadow: "0 0 8px rgba(26,93,143,0.45)" }}
        animate={{ x: lifted ? "101%" : "0%" }}
        transition={{ duration: 0.7, ease: GLIDE }}
      />
    </motion.div>
  );
}

export default function IntroPress() {
  const [show, setShow] = useState(introPending);
  const done = useCallback(() => setShow(false), []);
  return show ? <Overlay onDone={done} /> : null;
}
