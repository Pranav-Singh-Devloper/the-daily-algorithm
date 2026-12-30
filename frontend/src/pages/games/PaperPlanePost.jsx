import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import GameShell from "@/components/games/GameShell";
import { PLAY_HEADLINES, PLANE_EDITIONS } from "@/data/content";
import { createGame } from "@/game/planePost";

const BEST_KEY = "planeBest";
const BEST_ED_KEY = "planeBestEdition";
const EASE = [0.22, 1, 0.36, 1];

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

const btn =
  "font-kicker font-bold uppercase tracking-[0.22em] text-[11px] px-4 py-2.5 border border-ink transition-colors duration-200 cursor-pointer";

export default function PaperPlanePost() {
  const wrap = useRef(null);
  const canvas = useRef(null);
  const game = useRef(null);
  const overAt = useRef(0);
  const [phase, setPhase] = useState("ready");
  const [score, setScore] = useState(0);
  const [tokens, setTokens] = useState(0);
  const [level, setLevel] = useState(0);
  const [best, setBest] = useState(() => readNum(BEST_KEY));
  const [bestEd, setBestEd] = useState(() => readNum(BEST_ED_KEY));
  const [result, setResult] = useState(null);
  const [extra, setExtra] = useState(null);
  const [banner, setBanner] = useState(null);
  const [printed, setPrinted] = useState(0);

  useEffect(() => {
    let extraTimer = 0;
    let bannerTimer = 0;
    const g = createGame(canvas.current, {
      onStart: () => {
        setPhase("play");
        setResult(null);
        setPrinted(0);
        setLevel(0);
        setBanner({ id: 0, level: 0 });
        clearTimeout(bannerTimer);
        bannerTimer = setTimeout(() => setBanner(null), 1800);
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
      onLevel: (k) => {
        setLevel(k);
        setBanner({ id: Date.now(), level: k });
        clearTimeout(bannerTimer);
        bannerTimer = setTimeout(() => setBanner(null), 2200);
      },
      onPause: () => setPhase("paused"),
      onResume: () => setPhase("play"),
      onOver: (r) => {
        overAt.current = performance.now();
        const isBest = r.score > readNum(BEST_KEY);
        if (isBest) {
          writeNum(BEST_KEY, r.score);
          setBest(r.score);
        }
        if (r.level > readNum(BEST_ED_KEY)) {
          writeNum(BEST_ED_KEY, r.level);
          setBestEd(r.level);
        }
        setResult({ ...r, isBest });
        setExtra(null);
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
      clearTimeout(extraTimer);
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
      } else if (e.code === "Enter" && game.current?.phase === "over") again();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [again]);

  const onPointer = (e) => {
    if (e.target.closest("button, a")) return;
    e.preventDefault();
    if (game.current?.phase !== "over") game.current?.flap();
  };

  const [edName, edTag] = PLANE_EDITIONS[level] || PLANE_EDITIONS[0];

  const pauseForHelp = useCallback(() => game.current?.pause(), []);

  return (
    <GameShell
      kicker="Puzzle Corner · No. 1"
      title="Paper Plane Post"
      hint="Space / ↑ / tap to fly · Enter to fly again · five editions to reach"
      testid="play-page"
      slug="paper-plane-post"
      onHelp={pauseForHelp}
      upright
    >
      <div
        ref={wrap}
        onPointerDown={onPointer}
        className="relative h-full max-w-5xl mx-auto border-2 border-ink overflow-hidden select-none cursor-pointer"
        style={{ touchAction: "none", WebkitTouchCallout: "none", WebkitUserSelect: "none" }}
        onContextMenu={(e) => e.preventDefault()}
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
            <div className="bg-paper/80 px-2 py-1 text-center hidden sm:block">
              <p className="font-mono-np text-[9px] uppercase tracking-widest text-ink-soft">Edition {level + 1} / 5</p>
              <p className="font-kicker font-bold uppercase tracking-[0.2em] text-xs">{edName}</p>
            </div>
            <div className="bg-paper/80 px-2 py-1 text-right font-mono-np text-[10px] sm:text-xs uppercase tracking-widest">
              <p>
                <span className="text-azure">✦</span> {tokens}
              </p>
              <p className="text-ink-soft">Best {best}</p>
            </div>
          </div>
        )}

        {/* Edition banner */}
        <AnimatePresence>
          {banner && phase === "play" && (
            <motion.div
              key={banner.id}
              className="absolute inset-x-0 top-[22%] flex justify-center pointer-events-none px-4"
              initial={{ scale: 1.6, opacity: 0, rotate: -4 }}
              animate={{ scale: 1, opacity: 1, rotate: -2 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ type: "spring", stiffness: 420, damping: 20 }}
            >
              <div className="border-[3px] border-azure bg-card/90 px-5 py-2 text-center">
                <p className="font-mono-np text-[9px] uppercase tracking-[0.3em] text-azure">
                  Edition {banner.level + 1} of 5
                </p>
                <p className="font-masthead font-black uppercase text-xl sm:text-3xl leading-none mt-1">
                  {PLANE_EDITIONS[banner.level][0]}
                </p>
                <p className="font-body italic text-xs sm:text-sm text-ink-soft mt-1">{PLANE_EDITIONS[banner.level][1]}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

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
                  <b>Tap, click or press Space</b> to climb. Catch <span className="text-azure">✦</span> tokens, dodge the
                  columns and the googly ink blots. Every five <span className="text-azure">✦</span> prints an <i>Extra</i>;
                  a peacock feather shields you for a moment. Five editions to reach.
                </p>
                {bestEd > 0 && (
                  <p className="font-mono-np text-[9px] uppercase tracking-widest text-ink-soft mt-2">
                    Furthest: {PLANE_EDITIONS[bestEd][0]}
                  </p>
                )}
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
                <p className="font-mono-np text-[9px] uppercase tracking-[0.3em] text-ink-soft">
                  Late edition · reached the {PLANE_EDITIONS[result.level][0]}
                </p>
                <h2 className="font-masthead font-black uppercase text-2xl sm:text-3xl leading-none mt-1">Stop the presses!</h2>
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
                {/* edition progress */}
                <div className="flex justify-center gap-1.5 mt-4" aria-label={`Edition ${result.level + 1} of 5`}>
                  {PLANE_EDITIONS.map(([n], i) => (
                    <span
                      key={n}
                      title={n}
                      className={`h-2 w-7 border border-ink ${i <= result.level ? "bg-azure border-azure" : ""}`}
                    />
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
    </GameShell>
  );
}
