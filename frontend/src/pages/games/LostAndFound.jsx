import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Lock } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import GameShell from "@/components/games/GameShell";
import { CALF_NAMES, MEADOW_NAMES } from "@/data/content";
import { createMeadow, MEADOWS } from "@/game/calves";

const KEY = "calvesProgress";
const EASE = [0.22, 1, 0.36, 1];
const btn =
  "font-kicker font-bold uppercase tracking-[0.22em] text-[11px] px-4 py-2.5 border border-ink transition-colors duration-200 cursor-pointer";

function readProgress() {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) || "{}");
    return { unlocked: p.unlocked || 0, stars: Array.isArray(p.stars) ? p.stars : [] };
  } catch (e) {
    return { unlocked: 0, stars: [] };
  }
}

const Stars = ({ n, size = "text-2xl" }) => (
  <span className={`${size} tracking-[0.15em]`} aria-label={`${n} of 3 stars`}>
    {[0, 1, 2].map((i) => (
      <span key={i} className={i < n ? "text-azure" : "text-rule-light"}>
        ★
      </span>
    ))}
  </span>
);

export default function LostAndFound() {
  const wrap = useRef(null);
  const canvas = useRef(null);
  const game = useRef(null);
  const down = useRef(false);
  const [progress, setProgress] = useState(readProgress);
  const [level, setLevel] = useState(() => Math.min(readProgress().unlocked, MEADOWS.length - 1));
  const [phase, setPhase] = useState("intro");
  const [home, setHome] = useState([0, MEADOWS[0].calves]);
  const [sun, setSun] = useState(1);
  const [result, setResult] = useState(null);

  useEffect(() => {
    let lastSun = 1;
    const g = createMeadow(canvas.current, {
      names: CALF_NAMES,
      onStart: () => setPhase("play"),
      onHome: (n, total) => setHome([n, total]),
      onTime: (f) => {
        if (Math.abs(f - lastSun) > 0.004 || f === 1 || f === 0) {
          lastSun = f;
          setSun(f);
        }
      },
      onPause: () => setPhase("paused"),
      onResume: () => setPhase("play"),
      onWin: (r) => {
        const p = readProgress();
        p.stars[r.level] = Math.max(p.stars[r.level] || 0, r.stars);
        p.unlocked = Math.max(p.unlocked, Math.min(MEADOWS.length - 1, r.level + 1));
        try {
          localStorage.setItem(KEY, JSON.stringify(p));
        } catch (e) {
          /* ignore */
        }
        setProgress(p);
        setResult({ won: true, ...r });
        setTimeout(() => setPhase("won"), 900);
      },
      onLose: (r) => {
        setResult({ won: false, ...r });
        setPhase("lost");
      },
    });
    game.current = g;
    g.load(level);

    const ro = new ResizeObserver(() => g.resize());
    ro.observe(wrap.current);
    const mo = new MutationObserver(() => g.setColors());
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    const onVis = () => document.hidden && g.pause();
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("blur", g.pause);
    return () => {
      ro.disconnect();
      mo.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("blur", g.pause);
      g.destroy();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const go = useCallback((i) => {
    setLevel(i);
    setResult(null);
    setPhase("intro");
    setSun(1);
    game.current?.load(i);
  }, []);

  const start = () => {
    game.current?.start();
  };

  const pos = (e) => {
    const r = wrap.current.getBoundingClientRect();
    // on a touch screen the flute sits just above the fingertip, so the thumb doesn't hide it
    const lift = e.pointerType === "touch" ? 44 : 0;
    return [e.clientX - r.left, Math.max(0, e.clientY - r.top - lift)];
  };
  const onDown = (e) => {
    if (e.target.closest("button, a")) return;
    e.preventDefault();
    const ph = game.current?.phase;
    if (ph === "won" || ph === "lost") return;
    if (ph === "intro") start();
    down.current = true;
    try {
      wrap.current.setPointerCapture?.(e.pointerId);
    } catch (err) {
      /* some browsers refuse capture for a pointer that already ended */
    }
    game.current?.setFlute(...pos(e), true);
  };
  const onMove = (e) => {
    if (down.current) game.current?.setFlute(...pos(e), true);
  };
  const onUp = (e) => {
    down.current = false;
    game.current?.setFlute(...pos(e), false);
  };

  const [mName, mBlurb] = MEADOW_NAMES[level];
  const last = level === MEADOWS.length - 1;

  const pauseForHelp = useCallback(() => game.current?.pause(), []);

  return (
    <GameShell
      kicker="Classifieds · No. 2"
      title="Lost & Found"
      hint="Hold & drag to play the flute · higher on the field = higher note · lead every calf home"
      testid="calves-page"
      slug="lost-and-found"
      onHelp={pauseForHelp}
    >
      <div
        ref={wrap}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        className="relative h-full max-w-5xl mx-auto border-2 border-ink overflow-hidden select-none cursor-crosshair"
        style={{ touchAction: "none", WebkitTouchCallout: "none", WebkitUserSelect: "none" }}
        onContextMenu={(e) => e.preventDefault()}
        data-testid="calves-area"
      >
        <canvas ref={canvas} className="absolute inset-0 w-full h-full block" aria-label="Lost and Found game" />

        {/* Sun timer */}
        <div className="absolute top-0 inset-x-0 h-6 pointer-events-none">
          <div className="absolute top-[11px] left-3 right-3 h-px bg-rule-light" />
          <div
            className="absolute top-[11px] left-3 h-px bg-azure transition-[width] duration-150"
            style={{ width: `calc((100% - 24px) * ${1 - sun})` }}
          />
          <span
            className={`absolute top-[2px] -translate-x-1/2 leading-none ${sun < 0.25 && phase === "play" ? "animate-pulse" : ""}`}
            style={{ left: `calc(12px + (100% - 24px) * ${1 - sun})` }}
            aria-hidden
          >
            <svg width="18" height="18" viewBox="0 0 18 18" className="block">
              <g stroke="var(--ink)" strokeWidth="1.3" strokeLinecap="round">
                {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
                  <line key={a} x1="9" y1="1.2" x2="9" y2="3.2" transform={`rotate(${a} 9 9)`} />
                ))}
              </g>
              <circle cx="9" cy="9" r="4.2" fill={sun < 0.25 ? "var(--azure)" : "hsl(var(--card))"} stroke="var(--ink)" strokeWidth="1.3" />
            </svg>
          </span>
        </div>

        {/* HUD */}
        <div className="absolute top-7 inset-x-3 sm:inset-x-4 flex items-start justify-between pointer-events-none">
          <div className="bg-paper/80 px-2 py-1">
            <p className="font-mono-np text-[9px] uppercase tracking-widest text-ink-soft">Meadow {level + 1} / {MEADOWS.length}</p>
            <p className="font-kicker font-bold uppercase tracking-[0.18em] text-xs sm:text-sm">{mName}</p>
          </div>
          <div className="bg-paper/80 px-2 py-1 text-right">
            <p className="font-mono-np text-[9px] uppercase tracking-widest text-ink-soft">Home</p>
            <p className="font-masthead font-black text-2xl sm:text-3xl leading-none tabular-nums" data-testid="calves-home">
              {home[0]}
              <span className="text-ink-soft text-lg">/{home[1]}</span>
            </p>
          </div>
        </div>

        {phase === "paused" && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <p className="bg-card border-2 border-ink px-5 py-3 font-kicker font-black uppercase tracking-[0.3em] text-sm">
              Paused — hold to play on
            </p>
          </div>
        )}

        {/* Meadow card */}
        <AnimatePresence>
          {phase === "intro" && (
            <motion.div
              key={`intro-${level}`}
              className="absolute inset-x-0 bottom-[6%] flex justify-center px-4 pointer-events-none"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.4, ease: EASE }}
            >
              <div className="pointer-events-auto bg-card border-2 border-ink px-5 py-4 max-w-sm w-full text-center shadow-[6px_6px_0_0_var(--ink)]">
                <p className="font-kicker font-bold uppercase tracking-[0.3em] text-[10px] text-azure">
                  Lost: {MEADOWS[level].calves} calves · answer to the flute
                </p>
                <h2 className="font-masthead font-black uppercase text-xl sm:text-2xl leading-none mt-2">{mName}</h2>
                <p className="font-body text-sm leading-snug mt-2">{mBlurb}</p>
                <div className="grid grid-cols-8 gap-1 mt-3">
                  {MEADOWS.map((_, i) => {
                    const locked = i > progress.unlocked;
                    return (
                      <button
                        key={i}
                        type="button"
                        disabled={locked}
                        onClick={() => go(i)}
                        title={locked ? "Locked" : MEADOW_NAMES[i][0]}
                        className={`h-9 w-full border font-kicker font-bold text-xs leading-none transition-colors ${
                          i === level ? "border-azure bg-azure text-paper" : "border-ink"
                        } ${locked ? "opacity-30 cursor-not-allowed" : "cursor-pointer hover:bg-ink hover:text-paper"}`}
                        data-testid={`meadow-${i + 1}`}
                      >
                        {locked ? <Lock size={12} className="mx-auto" /> : i + 1}
                        <span className="block text-[8px] mt-0.5">
                          {progress.stars[i] ? "★".repeat(progress.stars[i]) : locked ? "" : "·"}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={start}
                  className={`${btn} mt-3 bg-azure border-azure text-paper hover:bg-ink hover:border-ink`}
                  data-testid="calves-start"
                >
                  Play the flute ♪
                </button>
                <p className="font-mono-np text-[9px] uppercase tracking-widest text-ink-soft mt-2">
                  Before sunset: {MEADOWS[level].time} seconds · hay +2s · quick homecomings chain +1s
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Win / lose */}
        <AnimatePresence>
          {(phase === "won" || phase === "lost") && result && (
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
                data-testid="calves-result"
              >
                {result.won ? (
                  <>
                    <p className="font-mono-np text-[9px] uppercase tracking-[0.3em] text-ink-soft">Found · Meadow {level + 1}</p>
                    <h2 className="font-masthead font-black uppercase text-2xl sm:text-3xl leading-none mt-1">
                      {last ? "Every calf is home!" : "All home, all happy"}
                    </h2>
                    <div className="mt-3">
                      <Stars n={result.stars} size="text-3xl" />
                    </div>
                    <p className="font-body italic text-sm text-ink-soft mt-2">
                      {last
                        ? "Laddoo, Jalebi, Makhan and the whole gang are tucked in for the night."
                        : `Tucked in with ${Math.ceil(result.left)} seconds of daylight to spare.`}
                    </p>
                  </>
                ) : (
                  <>
                    <p className="font-mono-np text-[9px] uppercase tracking-[0.3em] text-ink-soft">Meadow {level + 1}</p>
                    <h2 className="font-masthead font-black uppercase text-2xl sm:text-3xl leading-none mt-1">The sun has set</h2>
                    <p className="font-body italic text-sm text-ink-soft mt-3">
                      {result.home} of {result.total} calves made it home. The rest are waiting for one more tune.
                    </p>
                  </>
                )}
                <div className="flex flex-wrap justify-center gap-2 mt-4">
                  {result.won && !last && (
                    <button
                      type="button"
                      onClick={() => go(level + 1)}
                      className={`${btn} bg-azure border-azure text-paper hover:bg-ink hover:border-ink`}
                      data-testid="calves-next"
                    >
                      Next meadow →
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => go(level)}
                    className={`${btn} ${result.won && !last ? "hover:bg-ink hover:text-paper" : "bg-azure border-azure text-paper hover:bg-ink hover:border-ink"}`}
                    data-testid="calves-retry"
                  >
                    {result.won ? "Play again ↻" : "Try again ↻"}
                  </button>
                  {result.won && last && (
                    <Link to="/#letters" className={`${btn} hover:bg-ink hover:text-paper`}>
                      Hire the herder →
                    </Link>
                  )}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </GameShell>
  );
}
