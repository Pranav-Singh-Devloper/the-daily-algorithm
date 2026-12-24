import { useCallback, useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import { TODAY_LINE } from "@/utils/date";
import { introPending, markIntroReady } from "@/utils/intro";

/* "Going to press" — the opening, all typography.
   1. type is set: the masthead letters sharpen out of an ink blur, a double rule
      draws outward, the azure press bar fills;
   2. hand-off: the title glides into the real masthead's place while the paper
      sheet lifts off the page, and the hero rises in beneath it.
   Once per session (utils/intro.js). Click, key or wheel skips. */

const EASE = [0.22, 1, 0.36, 1];
const GLIDE = [0.76, 0, 0.24, 1];
const TITLE = "The Daily Algorithm";
const TITLE_CLASS =
  "font-masthead font-black text-center uppercase leading-none tracking-tight text-[11vw] sm:text-7xl lg:text-8xl";
const DATE_CLASS = "font-mono-np text-[9px] sm:text-[11px] uppercase tracking-[0.35em] text-ink-soft text-center";
const TAG_CLASS =
  "mt-4 font-kicker font-bold uppercase tracking-[0.3em] text-[10px] sm:text-xs text-azure text-center";
const TAGLINE = "The AI/ML Desk — Special Internship Edition";

/* The dateline line, shared by the sheet and the title layer's spacer. */
const Dateline = () => (
  <>
    Vol. I · No. 1 <span className="mx-2 opacity-50">—</span>
    <span className="hidden sm:inline">{TODAY_LINE}</span>
    <span className="sm:hidden">Special Edition</span>
  </>
);

// Timeline (ms after the fonts are ready)
const T_FLY = 1500; // title glides to the masthead
const T_LIFT = 1650; // sheet lifts, hero enters
const T_SETTLE = 2550; // overlay title hands over to the real one
const T_END = 2800;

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
    for (let i = 0; i < d.length; i++) {
      const p = i / d.length;
      d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * p) ** 2;
    }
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

/* While the intro runs, the real masthead title stays hidden so the gliding copy
   never doubles it; it reappears at the hand-off, pixel-aligned under the copy. */
const hideRealTitle = (on) => document.documentElement.classList.toggle("intro-running", on);

function lockScroll(on) {
  document.documentElement.style.overflow = on ? "hidden" : "";
  const l = window.__lenis;
  if (l) on ? l.stop() : l.start();
}

const Letters = () => {
  let n = 0;
  const words = TITLE.split(" ");
  return words.map((w, wi) => (
    <span key={wi}>
      <span className="inline-block whitespace-nowrap">
        {w.split("").map((ch) => {
          const i = n++;
          return (
            <motion.span
              key={i}
              className="inline-block"
              initial={{ opacity: 0, y: "0.35em", filter: "blur(12px)" }}
              animate={{ opacity: 1, y: "0em", filter: "blur(0px)" }}
              transition={{ duration: 0.9, delay: 0.15 + i * 0.038, ease: EASE }}
            >
              {ch}
            </motion.span>
          );
        })}
      </span>
      {wi < words.length - 1 ? " " : null}
    </span>
  ));
};

function Overlay({ onDone }) {
  const [phase, setPhase] = useState("wait"); // wait → set → fly → lift → settle | skip
  const [target, setTarget] = useState({ x: 0, y: 0, scale: 1 });
  const titleRef = useRef(null);
  const timers = useRef([]);
  const progress = useMotionValue(0);
  const count = useTransform(progress, (v) => String(Math.round(v * 100)).padStart(3, "0"));

  const finish = useCallback(() => {
    timers.current.forEach(clearTimeout);
    hideRealTitle(false);
    markIntroReady();
    lockScroll(false);
    onDone();
  }, [onDone]);

  const skip = useCallback(() => {
    if (phase === "skip" || phase === "settle") return;
    timers.current.forEach(clearTimeout);
    markIntroReady();
    hideRealTitle(false);
    setPhase("skip");
    timers.current = [setTimeout(finish, 420)];
  }, [phase, finish]);

  // Wait for the fonts (max 700 ms) so the type is set in the real face, then run.
  useEffect(() => {
    window.scrollTo(0, 0);
    lockScroll(true);
    hideRealTitle(true);
    const relock = requestAnimationFrame(() => lockScroll(true)); // lenis is created after us
    let cancelled = false;
    const fonts = document.fonts?.ready ?? Promise.resolve();
    Promise.race([fonts, new Promise((r) => setTimeout(r, 700))]).then(() => {
      if (cancelled) return;
      setPhase("set");
      animate(progress, 1, { duration: 1.3, delay: 0.1, ease: [0.65, 0, 0.35, 1] });
      const at = (ms, fn) => timers.current.push(setTimeout(fn, ms));
      at(T_FLY, () => {
        const real = document.querySelector('[data-testid="masthead-title"]');
        const own = titleRef.current;
        if (real && own) {
          const a = own.getBoundingClientRect();
          const b = real.getBoundingClientRect();
          setTarget({
            x: b.left + b.width / 2 - (a.left + a.width / 2),
            y: b.top + b.height / 2 - (a.top + a.height / 2),
            scale: b.height / a.height || 1,
          });
        }
        setPhase("fly");
      });
      at(T_LIFT, () => {
        setPhase("lift");
        markIntroReady();
        playLift();
      });
      at(T_SETTLE, () => {
        hideRealTitle(false);
        setPhase("settle");
      });
      at(T_END, finish);
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(relock);
      timers.current.forEach(clearTimeout);
      lockScroll(false);
      hideRealTitle(false);
    };
  }, [finish, progress]);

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
  const fade = (delay = 0) => ({
    initial: { opacity: 0, y: 8 },
    animate: started && !moving ? { opacity: 1, y: 0 } : { opacity: 0, y: moving ? -6 : 8 },
    transition: { duration: moving ? 0.3 : 0.7, delay: moving ? 0 : delay, ease: EASE },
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
      <motion.div
        className="absolute inset-0 bg-paper"
        initial={{ y: "0%" }}
        animate={{ y: lifted ? "-104%" : "0%" }}
        transition={{ duration: 0.95, ease: GLIDE }}
      >
        {/* lifted edge: hairline + soft shadow on the page below */}
        <div className="absolute inset-x-0 bottom-0 h-px bg-ink/20" />
        <div
          className="absolute inset-x-0 top-full h-20 pointer-events-none"
          style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0.16), transparent)" }}
        />

        <div className="absolute inset-0 flex flex-col items-center justify-center px-4 sm:px-8">
          {/* the title itself lives in its own layer; this keeps its space */}
          <div className="w-full flex flex-col items-center">
            <motion.p {...fade(0.05)} className={DATE_CLASS}>
              <Dateline />
            </motion.p>
            <div className={`${TITLE_CLASS} invisible my-5 sm:my-6`}>{TITLE}</div>
            <div className="w-[min(640px,84vw)]">
              <motion.div
                className="h-[2px] bg-ink origin-center"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: started && !moving ? 1 : 0, opacity: moving ? 0 : 1 }}
                transition={{ duration: moving ? 0.35 : 0.9, delay: moving ? 0 : 0.55, ease: moving ? "easeIn" : GLIDE }}
              />
              <motion.div
                className="h-px bg-ink mt-[3px] origin-center"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: started && !moving ? 1 : 0, opacity: moving ? 0 : 1 }}
                transition={{ duration: moving ? 0.35 : 0.9, delay: moving ? 0 : 0.65, ease: moving ? "easeIn" : GLIDE }}
              />
            </div>
            <motion.p {...fade(0.95)} className={TAG_CLASS}>
              {TAGLINE}
            </motion.p>
          </div>
        </div>

        {/* press strip */}
        <motion.div
          {...fade(0.3)}
          className="absolute inset-x-0 bottom-0 px-4 sm:px-8 pb-5 sm:pb-6 flex items-end justify-between font-mono-np text-[9px] sm:text-[10px] uppercase tracking-widest text-ink-soft"
        >
          <span>Going to press</span>
          <span className="hidden sm:inline opacity-70">Click or press any key to skip</span>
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

      {/* The title, in its own layer so it can glide into the masthead */}
      <div className="absolute inset-0 flex items-center justify-center px-4 sm:px-8 pointer-events-none">
        <div className="w-full flex flex-col items-center">
          <p className={`${DATE_CLASS} invisible`}>
            <Dateline />
          </p>
          <motion.h2
            ref={titleRef}
            className={`${TITLE_CLASS} w-full my-5 sm:my-6 text-ink`}
            animate={moving ? target : { x: 0, y: 0, scale: 1 }}
            transition={{ duration: 1.0, ease: GLIDE }}
          >
            {started && <Letters />}
            {!started && <span className="invisible">{TITLE}</span>}
          </motion.h2>
          <div className="w-[min(640px,84vw)] h-[6px]" />
          <p className={`${TAG_CLASS} invisible`}>{TAGLINE}</p>
        </div>
      </div>
    </motion.div>
  );
}

export default function IntroPress() {
  const [show, setShow] = useState(introPending);
  const done = useCallback(() => setShow(false), []);
  return show ? <Overlay onDone={done} /> : null;
}
