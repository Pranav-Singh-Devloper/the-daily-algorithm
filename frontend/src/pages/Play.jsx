import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Volume2, VolumeX } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";
import { PLAY_HEADLINES } from "@/data/content";
import { createGame } from "@/game/planePost";
import { sfx } from "@/game/sfx";

const BEST_KEY = "planeBest";
const EASE = [0.22, 1, 0.36, 1];

const readBest = () => {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0;
  } catch (e) {
    return 0;
  }
};

const btn =
  "font-kicker font-bold uppercase tracking-[0.22em] text-[11px] px-4 py-2.5 border border-ink transition-colors duration-200 cursor-pointer";

export default function Play() {
  const wrap = useRef(null);
  const canvas = useRef(null);
  const game = useRef(null);
  const overAt = useRef(0);
  const [phase, setPhase] = useState("ready");
  const [score, setScore] = useState(0);
  const [tokens, setTokens] = useState(0);
  const [best, setBest] = useState(readBest);
  const [result, setResult] = useState(null);
  const [extra, setExtra] = useState(null);
  const [printed, setPrinted] = useState(0);
  const [muted, setMuted] = useState(sfx.isMuted());

  useEffect(() => {
    document.title = "Paper Plane Post — The Daily Algorithm";
    let extraTimer = 0;
    const g = createGame(canvas.current, {
      onStart: () => {
        setPhase("play");
        setResult(null);
        setPrinted(0);
      },
      onScore: (sc, tk) => {
        setScore(sc);
        setTokens(tk);
      },
      onExtra: (i) => {
        setPrinted(i + 1);
        setExtra({ id: i, text: PLAY_HEADLINES[i % PLAY_HEADLINES.length] });
        clearTimeout(extraTimer);
        extraTimer = setTimeout(() => setExtra(null), 2800);
      },
      onPause: () => setPhase("paused"),
      onResume: () => setPhase("play"),
      onOver: (r) => {
        overAt.current = performance.now();
        const prev = readBest();
        const isBest = r.score > prev;
        if (isBest) {
          try {
            localStorage.setItem(BEST_KEY, String(r.score));
          } catch (e) {
            /* ignore */
          }
          setBest(r.score);
        }
        setResult({ ...r, isBest });
        setExtra(null);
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
      clearTimeout(extraTimer);
      ro.disconnect();
      mo.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("blur", g.pause);
      g.destroy();
      document.title = "Pranav Singh — AI/ML Engineer | Portfolio";
    };
  }, []);

  const again = useCallback(() => {
    if (performance.now() - overAt.current < 600) return; // no accidental restarts
    setScore(0);
    setTokens(0);
    game.current?.restart();
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
        e.preventDefault();
        if (game.current?.phase === "over") again();
        else game.current?.flap();
      } else if (e.code === "Enter" && game.current?.phase === "over") {
        again();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [again]);

  const onPointer = (e) => {
    if (e.target.closest("button, a")) return;
    e.preventDefault();
    if (game.current?.phase !== "over") game.current?.flap();
  };

  const toggleMute = () => {
    sfx.setMuted(!muted);
    setMuted(!muted);
  };

  return (
    <div className="h-dvh flex flex-col overflow-hidden bg-paper text-ink" data-testid="play-page">
      {/* Masthead strip */}
      <header className="px-4 sm:px-8 pt-3 pb-2">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-3 border-b-2 border-ink pb-2">
          <Link
            to="/"
            className="font-kicker font-bold uppercase tracking-[0.22em] text-[10px] sm:text-xs hover:text-azure transition-colors"
            data-testid="play-home-link"
          >
            ← The Daily Algorithm
          </Link>
          <div className="text-center">
            <p className="font-mono-np text-[8px] sm:text-[9px] uppercase tracking-[0.3em] text-ink-soft">
              Puzzle Corner · No. 1
            </p>
            <h1 className="font-masthead font-black uppercase tracking-tight leading-none text-lg sm:text-3xl">
              Paper Plane Post
            </h1>
          </div>
          <div className="flex items-center gap-2 font-mono-np text-[9px] uppercase tracking-widest">
            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? "Turn sound on" : "Turn sound off"}
              className="flex items-center gap-1 border border-ink px-2 py-0.5 hover:bg-ink hover:text-paper transition-colors cursor-pointer"
              data-testid="play-mute"
            >
              {muted ? <VolumeX size={11} /> : <Volume2 size={11} />}
              <span className="hidden sm:inline">{muted ? "Off" : "Sound"}</span>
            </button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* The page the plane flies across */}
      <main className="flex-1 min-h-0 px-4 sm:px-8 pb-2">
        <div
          ref={wrap}
          onPointerDown={onPointer}
          className="relative h-full max-w-5xl mx-auto border-2 border-ink overflow-hidden select-none cursor-pointer"
          style={{ touchAction: "none" }}
          data-testid="play-area"
        >
          <canvas ref={canvas} className="absolute inset-0 w-full h-full block" aria-label="Paper Plane Post game" />

          {/* HUD */}
          {phase !== "ready" && (
            <div className="absolute top-3 inset-x-3 sm:inset-x-4 flex items-start justify-between pointer-events-none">
              <div className="bg-paper/80 px-2 py-1">
                <p className="font-mono-np text-[9px] uppercase tracking-widest text-ink-soft">Score</p>
                <p className="font-masthead font-black text-3xl sm:text-4xl leading-none tabular-nums" data-testid="play-score">
                  {score}
                </p>
              </div>
              <div className="bg-paper/80 px-2 py-1 text-right font-mono-np text-[10px] sm:text-xs uppercase tracking-widest">
                <p>
                  <span className="text-azure">✦</span> {tokens}
                </p>
                <p className="text-ink-soft">Best {best}</p>
              </div>
            </div>
          )}

          {/* EXTRA! banner every 5 tokens */}
          <AnimatePresence>
            {extra && phase === "play" && (
              <motion.div
                key={extra.id}
                className="absolute bottom-10 sm:bottom-12 inset-x-0 flex justify-center pointer-events-none px-4"
                initial={{ y: 40, opacity: 0, rotate: -2 }}
                animate={{ y: 0, opacity: 1, rotate: -1 }}
                exit={{ y: 20, opacity: 0 }}
                transition={{ type: "spring", stiffness: 380, damping: 26 }}
              >
                <div className="bg-ink text-paper px-4 py-2 shadow-lg max-w-md text-center">
                  <span className="font-kicker font-black uppercase tracking-[0.3em] text-[10px] text-paper/70">
                    Extra! Extra!
                  </span>
                  <p className="font-heading font-bold italic text-sm sm:text-base leading-snug">{extra.text}</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Ready card */}
          <AnimatePresence>
            {phase === "ready" && (
              <motion.div
                className="absolute inset-x-0 bottom-[9%] flex justify-center px-4 pointer-events-none"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.4, ease: EASE }}
              >
                <div className="bg-card border-2 border-ink px-5 py-4 max-w-sm text-center shadow-[6px_6px_0_0_var(--ink)]">
                  <p className="font-kicker font-bold uppercase tracking-[0.3em] text-[10px] text-azure">Today's delivery</p>
                  <p className="font-body text-sm sm:text-[15px] leading-snug mt-2">
                    Fly the morning paper across town. <b>Tap, click or press Space</b> to climb. Catch{" "}
                    <span className="text-azure">✦</span> tokens, dodge the columns and ink blots. Every five{" "}
                    <span className="text-azure">✦</span> prints an <i>Extra</i>; a peacock feather shields you for a moment.
                  </p>
                  <p className="mt-3 inline-block font-kicker font-black uppercase tracking-[0.3em] text-xs border-b-2 border-azure animate-pulse">
                    Tap to fly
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

          {/* Game over: the late edition */}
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
                  initial={{ y: 30, rotate: 2, scale: 0.96 }}
                  animate={{ y: 0, rotate: 0, scale: 1 }}
                  transition={{ type: "spring", stiffness: 300, damping: 24 }}
                  data-testid="play-over"
                >
                  <p className="font-mono-np text-[9px] uppercase tracking-[0.3em] text-ink-soft">Late edition</p>
                  <h2 className="font-masthead font-black uppercase text-2xl sm:text-3xl leading-none mt-1">
                    Stop the presses!
                  </h2>
                  <div className="h-[2px] bg-ink mt-3" />
                  <div className="h-px bg-ink mt-[3px]" />
                  <div className="grid grid-cols-3 gap-2 mt-4">
                    {[
                      ["Score", result.score],
                      ["✦ Tokens", result.tokens],
                      ["Best", best],
                    ].map(([k, v]) => (
                      <div key={k}>
                        <p className="font-masthead font-black text-3xl leading-none tabular-nums">{v}</p>
                        <p className="font-mono-np text-[9px] uppercase tracking-widest text-ink-soft mt-1">{k}</p>
                      </div>
                    ))}
                  </div>
                  <p className="font-body italic text-sm text-ink-soft mt-3">
                    {printed
                      ? `${printed} ${printed === 1 ? "Extra" : "Extras"} printed about the pilot.`
                      : "Catch five ✦ to print an Extra about the pilot."}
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
                      data-testid="play-again"
                    >
                      Fly again ↻
                    </button>
                    <Link to="/#letters" className={`${btn} hover:bg-ink hover:text-paper`}>
                      Hire the pilot →
                    </Link>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      <p className="pb-3 px-4 text-center font-mono-np text-[9px] uppercase tracking-widest text-ink-soft">
        Space / ↑ / tap to fly · Enter to fly again · made in the same ink as the paper
      </p>
    </div>
  );
}
