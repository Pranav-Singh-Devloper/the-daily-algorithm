import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import GameShell from "@/components/games/GameShell";
import { HANDI_NAMES, handiName } from "@/data/content";
import { createHandi, handiAt } from "@/game/handi";

const BEST_KEY = "handiBest";
const POTS_KEY = "handiBestPots";
const EASE = [0.22, 1, 0.36, 1];
const btn =
  "font-kicker font-bold uppercase tracking-[0.22em] text-[11px] px-4 py-2.5 border border-ink transition-colors duration-200 cursor-pointer";

const readNum = (k) => {
  try {
    return Number(localStorage.getItem(k)) || 0;
  } catch (e) {
    return 0;
  }
};
const writeNum = (k, v) => {
  try {
    localStorage.setItem(k, String(v));
  } catch (e) {
    /* ignore */
  }
};

const Heart = ({ on }) => (
  <svg width="14" height="13" viewBox="0 0 14 13" aria-hidden className="inline-block">
    <path
      d="M7 12 C1 8 0 5 1.5 3 C3 1 5.5 1.3 7 3.6 C8.5 1.3 11 1 12.5 3 C14 5 13 8 7 12 Z"
      fill={on ? "var(--azure)" : "none"}
      stroke={on ? "var(--azure)" : "var(--rule-light)"}
      strokeWidth="1.4"
    />
  </svg>
);

const Pot = ({ on }) => (
  <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden className="inline-block">
    <path
      d="M7 3 L6.6 5.4 C1.5 6.6 1.8 17 6 18 L14 18 C18.2 17 18.5 6.6 13.4 5.4 L13 3 Z"
      fill={on ? "var(--azure)" : "none"}
      stroke="var(--ink)"
      strokeWidth="1.3"
      strokeLinejoin="round"
    />
    <ellipse cx="10" cy="3" rx="3.6" ry="1.1" fill="hsl(var(--card))" stroke="var(--ink)" strokeWidth="1.1" />
  </svg>
);

export default function MatkiPhod() {
  const wrap = useRef(null);
  const canvas = useRef(null);
  const game = useRef(null);
  const overAt = useRef(0);
  const [phase, setPhase] = useState("ready");
  const [height, setHeight] = useState(1);
  const [lives, setLives] = useState(3);
  const [combo, setCombo] = useState(0);
  const [handi, setHandi] = useState(0);
  const [best, setBest] = useState(() => readNum(BEST_KEY));
  const [bestPots, setBestPots] = useState(() => readNum(POTS_KEY));
  const [banner, setBanner] = useState(null);
  const [result, setResult] = useState(null);

  useEffect(() => {
    let bannerTimer = 0;
    const g = createHandi(canvas.current, {
      onStart: () => {
        setPhase("play");
        setResult(null);
        setHeight(1);
        setLives(3);
        setCombo(0);
        setHandi(0);
      },
      onHeight: setHeight,
      onLives: setLives,
      onCombo: setCombo,
      onPhod: (k) => {
        setBanner({ id: Date.now(), k });
        clearTimeout(bannerTimer);
        bannerTimer = setTimeout(() => setBanner(null), 2300);
      },
      onHandi: setHandi,
      onPause: () => setPhase("paused"),
      onResume: () => setPhase("play"),
      onOver: (r) => {
        overAt.current = performance.now();
        const isBest = r.height > readNum(BEST_KEY);
        if (isBest) {
          writeNum(BEST_KEY, r.height);
          setBest(r.height);
        }
        if (r.handis > readNum(POTS_KEY)) {
          writeNum(POTS_KEY, r.handis);
          setBestPots(r.handis);
        }
        setResult({ ...r, isBest });
        setBanner(null);
        setPhase("over");
      },
    });
    game.current = g;

    const ro = new ResizeObserver(() => g.resize());
    ro.observe(wrap.current);
    const mo = new MutationObserver(() => g.setColors());
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    const onVis = () => document.hidden && g.pause();
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("blur", g.pause);
    return () => {
      clearTimeout(bannerTimer);
      ro.disconnect();
      mo.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("blur", g.pause);
      g.destroy();
    };
  }, []);

  const again = useCallback(() => {
    if (performance.now() - overAt.current < 600) return; // no accidental restarts
    game.current?.restart();
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.code === "Space" || e.code === "ArrowDown" || e.code === "KeyS") {
        e.preventDefault();
        if (game.current?.phase === "over") again();
        else game.current?.drop();
      } else if (e.code === "Enter" && game.current?.phase === "over") again();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [again]);

  const onPointer = (e) => {
    if (e.target.closest("button, a")) return;
    e.preventDefault();
    if (game.current?.phase !== "over") game.current?.drop();
  };

  const toGo = Math.max(0, handiAt(handi) - height);

  const pauseForHelp = useCallback(() => game.current?.pause(), []);

  return (
    <GameShell
      kicker="Festival Page · No. 3"
      title="Matki Phod"
      hint="Space / tap to let go · line them up for a Perfect · reach the matki"
      testid="handi-page"
      slug="matki-phod"
      onHelp={pauseForHelp}
      upright
    >
      <div
        ref={wrap}
        onPointerDown={onPointer}
        className="relative h-full max-w-5xl mx-auto border-2 border-ink overflow-hidden select-none cursor-pointer"
        style={{ touchAction: "none", WebkitTouchCallout: "none", WebkitUserSelect: "none" }}
        onContextMenu={(e) => e.preventDefault()}
        data-testid="handi-area"
      >
        <canvas ref={canvas} className="absolute inset-0 w-full h-full block" aria-label="Matki Phod game" />

        {/* HUD */}
        {phase !== "ready" && (
          <div className="absolute top-3 inset-x-3 sm:inset-x-4 flex items-start justify-between gap-2 pointer-events-none">
            <div className="bg-paper/80 px-2 py-1">
              <p className="font-mono-np text-[9px] uppercase tracking-widest text-ink-soft">Layers</p>
              <p className="font-masthead font-black text-3xl sm:text-4xl leading-none tabular-nums" data-testid="handi-height">
                {height}
              </p>
            </div>
            <div className="bg-paper/80 px-2 py-1 text-center">
              <p className="font-mono-np text-[9px] uppercase tracking-widest text-ink-soft">Handi {handi + 1}</p>
              <p className="font-kicker font-bold uppercase tracking-[0.16em] text-[11px] sm:text-xs">{handiName(handi)}</p>
              <p className="font-mono-np text-[9px] uppercase tracking-widest text-azure mt-0.5">
                {toGo === 0 ? "reach!" : `${toGo} to go`}
              </p>
            </div>
            <div className="bg-paper/80 px-2 py-1 text-right">
              <p className="flex gap-0.5 justify-end" aria-label={`${lives} govindas left`} data-testid="handi-lives">
                {[0, 1, 2].map((i) => (
                  <Heart key={i} on={i < lives} />
                ))}
              </p>
              <p className="font-mono-np text-[9px] sm:text-[10px] uppercase tracking-widest text-ink-soft mt-1">Best {best}</p>
              {combo > 1 && <p className="font-mono-np text-[9px] uppercase tracking-widest text-azure">Perfect ×{combo}</p>}
            </div>
          </div>
        )}

        {/* Matki phod! */}
        <AnimatePresence>
          {banner && (
            <motion.div
              key={banner.id}
              className="absolute inset-x-0 top-[30%] flex justify-center pointer-events-none px-4"
              initial={{ scale: 1.7, opacity: 0, rotate: -6 }}
              animate={{ scale: 1, opacity: 1, rotate: -3 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ type: "spring", stiffness: 420, damping: 18 }}
            >
              <div className="border-[3px] border-azure bg-card/90 px-5 py-2 text-center">
                <p className="font-mono-np text-[9px] uppercase tracking-[0.3em] text-azure">{handiName(banner.k)} · broken</p>
                <p className="font-masthead font-black uppercase text-2xl sm:text-4xl leading-none mt-1">Matki phod!</p>
                <p className="font-body italic text-xs sm:text-sm text-ink-soft mt-1">
                  Makhan for everyone. Next: {handiName(banner.k + 1)}, {handiAt(banner.k + 1)} layers.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Ready card */}
        <AnimatePresence>
          {phase === "ready" && (
            <motion.div
              className="absolute inset-x-0 bottom-[7%] flex justify-center px-4 pointer-events-none"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.4, ease: EASE }}
            >
              <div className="bg-card border-2 border-ink px-5 py-4 max-w-sm text-center shadow-[6px_6px_0_0_var(--ink)]">
                <p className="font-kicker font-bold uppercase tracking-[0.3em] text-[10px] text-azure">Dahi Handi · festival special</p>
                <p className="font-body text-sm sm:text-[15px] leading-snug mt-2">
                  <b>Tap, click or press Space</b> to let the swinging govinda go. He keeps a little of the swing, so let
                  go a touch early. Land him on the shoulders below; line him up for a <i>Perfect</i>. Keep the pyramid
                  straight or it bends over. Reach the matki to break it.
                </p>
                <p className="font-body italic text-xs text-ink-soft mt-2">Three Perfects in a row bring back a govinda.</p>
                {best > 1 && (
                  <p className="font-mono-np text-[9px] uppercase tracking-widest text-ink-soft mt-2">
                    Highest: {best} layers · {bestPots} {bestPots === 1 ? "handi" : "handis"} broken
                  </p>
                )}
                <p className="mt-3 inline-block font-kicker font-black uppercase tracking-[0.3em] text-xs border-b-2 border-azure animate-pulse">
                  Tap to climb
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {phase === "paused" && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <p className="bg-card border-2 border-ink px-5 py-3 font-kicker font-black uppercase tracking-[0.3em] text-sm">
              Paused — tap to resume
            </p>
          </div>
        )}

        {/* Game over */}
        <AnimatePresence>
          {phase === "over" && result && (
            <motion.div
              className="absolute inset-0 flex items-center justify-center px-4 bg-paper/40"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div
                className="relative bg-card border-2 border-ink px-6 py-5 w-full max-w-sm text-center shadow-[8px_8px_0_0_var(--ink)]"
                initial={{ y: 30, rotate: -2, scale: 0.96 }}
                animate={{ y: 0, rotate: 0, scale: 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 24 }}
                data-testid="handi-over"
              >
                <p className="font-mono-np text-[9px] uppercase tracking-[0.3em] text-ink-soft">
                  {result.handis ? `${result.handis} ${result.handis === 1 ? "handi" : "handis"} broken` : "So close to the first matki"}
                </p>
                <h2 className="font-masthead font-black uppercase text-2xl sm:text-3xl leading-none mt-1">
                  {result.why === "topple" ? "The pyramid tumbled" : "Out of govindas"}
                </h2>
                <div className="h-[2px] bg-ink mt-3" />
                <div className="h-px bg-ink mt-[3px]" />
                <div className="grid grid-cols-3 gap-2 mt-4">
                  {[
                    ["Layers", result.height],
                    ["Perfects", result.perfects],
                    ["Best", best],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <p className="font-masthead font-black text-3xl leading-none tabular-nums">{v}</p>
                      <p className="font-mono-np text-[9px] uppercase tracking-widest text-ink-soft mt-1">{k}</p>
                    </div>
                  ))}
                </div>
                <div className="flex justify-center gap-1 mt-4" aria-label={`${result.handis} handis broken`}>
                  {Array.from({ length: Math.max(HANDI_NAMES.length, result.handis) }, (_, i) => (
                    <span key={i} title={handiName(i)}>
                      <Pot on={i < result.handis} />
                    </span>
                  ))}
                </div>
                <p className="font-body italic text-sm text-ink-soft mt-3">
                  {result.why === "topple"
                    ? "Everyone is fine, just a little dizzy. Keep the next one straighter."
                    : "Three slipped off the shoulders. Wait for the swing to line up."}
                </p>
                {result.isBest && (
                  <motion.span
                    className="absolute -top-4 -right-3 rotate-[10deg] border-[3px] border-azure text-azure font-kicker font-black uppercase tracking-[0.2em] text-xs px-2 py-1 bg-card"
                    initial={{ scale: 2.4, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.25, type: "spring", stiffness: 500, damping: 18 }}
                  >
                    New record
                  </motion.span>
                )}
                <div className="flex flex-wrap justify-center gap-2 mt-4">
                  <button
                    type="button"
                    onClick={again}
                    className={`${btn} bg-azure border-azure text-paper hover:bg-ink hover:border-ink`}
                    data-testid="handi-again"
                  >
                    Climb again ↻
                  </button>
                  <Link to="/#letters" className={`${btn} hover:bg-ink hover:text-paper`}>
                    Hire the climber →
                  </Link>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </GameShell>
  );
}
