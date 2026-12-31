import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Monitor, Smartphone } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";
import { GAMES, MEADOW_NAMES, PLANE_EDITIONS } from "@/data/content";

/* The Arcade: a one-minute break from the résumé. Reached from the masthead's
   Rejuvenate button; the paper plane game is always first. */

const PlaneArt = () => (
  <svg viewBox="0 0 220 130" className="w-full h-full" aria-hidden>
    <g stroke="var(--rule-light)" strokeWidth="1.5" fill="none">
      <path d="M0 112 H220" />
      <path d="M150 112 v-26 h22 v26 M150 86 l11 -10 l11 10" />
      <path d="M182 112 v-38 h18 v38" />
    </g>
    <path d="M24 88 Q60 60 92 66" stroke="var(--ink)" strokeWidth="1.6" strokeDasharray="2 6" fill="none" opacity="0.45" />
    <g transform="translate(92 40) scale(1.05)" strokeLinejoin="round" stroke="#121212" strokeWidth="2.4">
      <path d="M70 30 L4 50 L38 30 Z" fill="#c9c3b2" />
      <path d="M70 30 L38 30 L44 58 Z" fill="#eee9da" />
      <path d="M70 30 L4 8 L38 30 Z" fill="#ffffff" />
      <ellipse cx="46.5" cy="35.5" rx="2.4" ry="2.9" fill="#121212" stroke="none" />
      <ellipse cx="55.5" cy="35" rx="2.4" ry="2.9" fill="#121212" stroke="none" />
      <path d="M48.6 39.6 Q51 42.4 53.4 39.6" fill="none" strokeWidth="1.8" />
      <ellipse cx="43.2" cy="40" rx="2.6" ry="1.6" fill="#e7b9b0" stroke="none" opacity="0.6" />
      <ellipse cx="58.6" cy="39.4" rx="2.6" ry="1.6" fill="#e7b9b0" stroke="none" opacity="0.6" />
    </g>
    <path d="M40 34 l3 8 l8 3 l-8 3 l-3 8 l-3 -8 l-8 -3 l8 -3 z" fill="var(--azure)" />
    <path d="M196 26 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2 l5 -2 z" fill="var(--azure)" />
  </svg>
);

const CalfArt = () => (
  <svg viewBox="0 0 220 130" className="w-full h-full" aria-hidden>
    <g stroke="var(--rule-light)" strokeWidth="1.5" fill="none">
      <path d="M20 112 q4 -8 0 -12 M26 112 q2 -10 6 -13 M150 110 q3 -8 0 -12 M156 110 q2 -9 6 -12" />
    </g>
    {/* calf */}
    <g stroke="var(--ink)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M78 96 v14 M92 98 v13 M118 98 v13 M132 96 v14" strokeWidth="5" />
      <path d="M70 78 q-14 -10 -16 -22" fill="none" />
      <circle cx="54" cy="55" r="3" fill="var(--ink)" stroke="none" />
      <ellipse cx="105" cy="84" rx="38" ry="22" fill="hsl(var(--card))" />
      <ellipse cx="92" cy="80" rx="10" ry="8" fill="var(--ink)" stroke="none" opacity="0.85" />
      <ellipse cx="122" cy="90" rx="7" ry="6" fill="var(--ink)" stroke="none" opacity="0.85" />
      <ellipse cx="128" cy="46" rx="11" ry="6" fill="hsl(var(--card))" transform="rotate(-25 128 46)" />
      <ellipse cx="166" cy="46" rx="11" ry="6" fill="hsl(var(--card))" transform="rotate(25 166 46)" />
      <circle cx="147" cy="58" r="23" fill="hsl(var(--card))" />
      <ellipse cx="139" cy="48" rx="9" ry="7" fill="var(--ink)" stroke="none" opacity="0.85" />
      <ellipse cx="148" cy="70" rx="13" ry="8" fill="var(--paper-2)" />
      <circle cx="143" cy="70" r="1.6" fill="var(--ink)" stroke="none" />
      <circle cx="153" cy="70" r="1.6" fill="var(--ink)" stroke="none" />
      <path d="M136 57 q4 -5 8 0 M150 57 q4 -5 8 0" fill="none" strokeWidth="2" />
      <ellipse cx="133" cy="63" rx="4" ry="2.2" fill="#e7b9b0" stroke="none" opacity="0.7" />
      <ellipse cx="162" cy="63" rx="4" ry="2.2" fill="#e7b9b0" stroke="none" opacity="0.7" />
      <circle cx="147" cy="84" r="4.5" fill="var(--azure)" strokeWidth="1.4" />
    </g>
    {/* notes + hearts */}
    <text x="182" y="40" fontSize="20" fill="var(--ink)" fontFamily="serif">♪</text>
    <text x="196" y="22" fontSize="16" fill="var(--ink)" fontFamily="serif">♫</text>
    <path d="M178 66 c-6 -6 -12 0 -6 6 l6 6 l6 -6 c6 -6 0 -12 -6 -6 z" fill="var(--azure)" />
  </svg>
);

/* A govinda in the game's own units: feet at (0,0), about 58 tall. */
const Govinda = ({ x, y, s = 0.6, arms = "hold", splay = false, happy = false, tail = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinecap="round" strokeLinejoin="round">
    <path d={splay ? "M-8 -12 L-14 -1 M8 -12 L14 -1" : "M-6 -12 L-7 -1 M6 -12 L7 -1"} stroke="var(--ink)" strokeWidth="4.2" />
    <rect x="-13" y="-18" width="26" height="8" rx="3" fill="var(--ink)" />
    <rect x="-16" y="-33" width="32" height="20" rx="8" fill="hsl(var(--card))" stroke="var(--ink)" strokeWidth="2.1" />
    <path d="M-10 -31 L10 -15.5" stroke="var(--azure)" strokeWidth="3" />
    <g stroke="var(--ink)" strokeWidth="3.4" fill="none">
      {arms === "up" ? (
        <path d="M-13 -30 Q-21 -46 -11 -66 M13 -30 Q21 -46 11 -66" />
      ) : arms === "hips" ? (
        <path d="M-14 -29 Q-25 -24 -15 -17 M14 -29 Q25 -24 15 -17" />
      ) : (
        <path d="M-14 -29 Q-24 -33 -15 -40 M14 -29 Q24 -33 15 -40" />
      )}
    </g>
    <circle cx="0" cy="-45" r="13" fill="hsl(var(--card))" />
    <path d="M-11.55 -51 A13 13 0 0 1 11.55 -51 Z" fill="var(--ink)" />
    <path d="M-11.55 -51 L11.55 -51 L12.75 -47.6 L-12.75 -47.6 Z" fill="var(--azure)" />
    <path d={`M${12 * tail} -49.5 Q${17 * tail} -50 ${20 * tail} -47 M${12 * tail} -49.5 Q${17 * tail} -54 ${20 * tail} -53.5`} stroke="var(--azure)" strokeWidth="2.4" fill="none" />
    <path d="M-1 -57 Q2 -64 6 -60" stroke="var(--ink)" strokeWidth="2.2" fill="none" />
    <circle cx="0" cy="-45" r="13" fill="none" stroke="var(--ink)" strokeWidth="2.1" />
    {happy ? (
      <path d="M-7 -42 Q-4.6 -45 -2.2 -42 M2.2 -42 Q4.6 -45 7 -42 M-3.4 -38 A3.4 3.4 0 0 0 3.4 -38 Z" stroke="var(--ink)" strokeWidth="1.8" fill="var(--ink)" />
    ) : (
      <>
        <ellipse cx="-4.6" cy="-42.5" rx="1.9" ry="2.4" fill="var(--ink)" />
        <ellipse cx="4.6" cy="-42.5" rx="1.9" ry="2.4" fill="var(--ink)" />
        <path d="M-2.6 -38.6 Q0 -36.4 2.6 -38.6" stroke="var(--ink)" strokeWidth="1.8" fill="none" />
      </>
    )}
    <ellipse cx="-8.8" cy="-38.6" rx="2.6" ry="1.5" fill="#e7b9b0" opacity="0.6" />
    <ellipse cx="8.8" cy="-38.6" rx="2.6" ry="1.5" fill="#e7b9b0" opacity="0.6" />
  </g>
);

const HandiArt = () => (
  <svg viewBox="0 0 220 130" className="w-full h-full" aria-hidden>
    {/* rope + bunting */}
    <path d="M0 10 Q55 26 110 22 Q165 26 220 10" stroke="var(--ink)" strokeWidth="1.4" fill="none" />
    {[[22, 15], [44, 19], [66, 21], [88, 22], [132, 22], [154, 21], [176, 19], [198, 15]].map(([x, y], i) => (
      <path key={x} d={`M${x - 4} ${y} L${x + 4} ${y} L${x} ${y + 8} Z`} fill={i % 2 ? "var(--azure)" : "hsl(var(--card))"} stroke="var(--ink)" strokeWidth="1" />
    ))}
    {/* the matki */}
    <g transform="translate(110 62) scale(0.62)" strokeLinejoin="round" strokeLinecap="round">
      <path d="M-11 -45 L0 -66 L11 -45 M0 -47 L0 -66" stroke="var(--ink)" strokeWidth="1.6" fill="none" />
      <g fill="#fffaf0" stroke="var(--ink)" strokeWidth="1.5">
        <circle cx="-5.5" cy="-47" r="4.2" />
        <circle cx="6" cy="-47" r="4" />
        <circle cx="0.5" cy="-49.5" r="5.2" />
      </g>
      <path d="M-10 -44 L-11 -38 C-30 -34 -28 -2 -12 0 L12 0 C28 -2 30 -34 11 -38 L10 -44 Z" fill="var(--paper-2)" stroke="var(--ink)" strokeWidth="2.2" />
      <ellipse cx="0" cy="-44" rx="12.5" ry="3.4" fill="hsl(var(--card))" stroke="var(--ink)" strokeWidth="2.2" />
      <path d="M-20 -12 Q0 -6 20 -12" stroke="var(--azure)" strokeWidth="3" fill="none" />
      <circle cx="-6" cy="-22" r="1.8" fill="var(--ink)" />
      <circle cx="6" cy="-22" r="1.8" fill="var(--ink)" />
      <path d="M-2.2 -19.6 Q0 -17.6 2.2 -19.6" stroke="var(--ink)" strokeWidth="1.6" fill="none" />
      <ellipse cx="-11" cy="-18.5" rx="2.4" ry="1.4" fill="#e7b9b0" opacity="0.6" />
      <ellipse cx="11" cy="-18.5" rx="2.4" ry="1.4" fill="#e7b9b0" opacity="0.6" />
    </g>
    {/* sparkles near the pot */}
    <path d="M140 46 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2 l5 -2 z" fill="var(--azure)" />
    <path d="M76 52 l1.5 3.5 l3.5 1.5 l-3.5 1.5 l-1.5 3.5 l-1.5 -3.5 l-3.5 -1.5 l3.5 -1.5 z" fill="var(--ink)" />
    {/* the pyramid: two friends, one on their shoulders reaching up */}
    <path d="M30 126 H190" stroke="var(--rule-light)" strokeWidth="1.5" />
    <Govinda x={110} y={102} s={0.58} arms="up" splay happy tail={-1} />
    <Govinda x={92} y={126} s={0.6} />
    <Govinda x={128} y={126} s={0.6} tail={-1} />
    <Govinda x={62} y={126} s={0.5} arms="hips" happy />
    <Govinda x={158} y={126} s={0.5} arms="hips" happy tail={-1} />
  </svg>
);

export const GAME_ART = { "paper-plane-post": PlaneArt, "lost-and-found": CalfArt, "matki-phod": HandiArt };

/* A round rubber stamp, inked in azure: "Pranav's Favourite". */
function FavStamp() {
  return (
    <motion.div
      className="absolute -top-6 -right-3 sm:-top-8 sm:-right-7 z-20 w-[92px] h-[92px] sm:w-[112px] sm:h-[112px] text-azure pointer-events-none select-none"
      initial={{ scale: 2.4, opacity: 0, rotate: -40 }}
      animate={{ scale: 1, opacity: 0.94, rotate: -14 }}
      transition={{ delay: 0.75, type: "spring", stiffness: 320, damping: 15 }}
      data-testid="fav-stamp"
      aria-label="Pranav's favourite"
      role="img"
    >
      <div className="w-full h-full transition-transform duration-300 group-hover:rotate-[10deg] group-hover:scale-105">
        <svg viewBox="0 0 120 120" className="w-full h-full overflow-visible" aria-hidden="true">
          <defs>
            <path id="fav-top" d="M 24 60 A 36 36 0 0 1 96 60" />
            <path id="fav-bot" d="M 15 60 A 45 45 0 0 0 105 60" />
          </defs>
          <circle cx="60" cy="60" r="57" fill="var(--paper)" fillOpacity="0.96" />
          <circle cx="60" cy="60" r="57" fill="var(--azure)" fillOpacity="0.07" />
          <circle cx="60" cy="60" r="56" fill="none" stroke="currentColor" strokeWidth="3" />
          <circle cx="60" cy="60" r="50.5" fill="none" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="60" cy="60" r="29" fill="none" stroke="currentColor" strokeWidth="1.2" />
          <g fill="currentColor" style={{ fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 800, letterSpacing: "0.14em" }}>
            <text fontSize="13">
              <textPath href="#fav-top" startOffset="50%" textAnchor="middle">
                PRANAV&apos;S
              </textPath>
            </text>
            <text fontSize="12">
              <textPath href="#fav-bot" startOffset="50%" textAnchor="middle">
                FAVOURITE
              </textPath>
            </text>
            <text x="21" y="64" fontSize="10" textAnchor="middle">★</text>
            <text x="99" y="64" fontSize="10" textAnchor="middle">★</text>
          </g>
          {/* a heart in the middle, and a tiny "No. 1" */}
          <path d="M60 66 C49 58 50 47 57 48 C59 48 60 50 60 51 C60 50 61 48 63 48 C70 47 71 58 60 66 Z" fill="currentColor" />
          <text x="60" y="78" fontSize="7" textAnchor="middle" fill="currentColor" style={{ fontFamily: "ui-monospace, monospace", letterSpacing: "0.2em" }}>
            NO. 1
          </text>
        </svg>
      </div>
    </motion.div>
  );
}

function useProgress() {
  const [p, setP] = useState({});
  useEffect(() => {
    try {
      const best = Number(localStorage.getItem("planeBest")) || 0;
      const ed = Number(localStorage.getItem("planeBestEdition")) || 0;
      const c = JSON.parse(localStorage.getItem("calvesProgress") || "{}");
      const stars = (c.stars || []).reduce((a, b) => a + (b || 0), 0);
      const hb = Number(localStorage.getItem("handiBest")) || 0;
      const hp = Number(localStorage.getItem("handiBestPots")) || 0;
      setP({
        "paper-plane-post": best ? `Best ${best} · reached the ${PLANE_EDITIONS[ed][0]}` : "Not yet flown",
        "lost-and-found": stars ? `${stars} of ${MEADOW_NAMES.length * 3} ★ · meadow ${(c.unlocked || 0) + 1} open` : "No calves found yet",
        "matki-phod": hb > 1 ? `Highest ${hb} layers · ${hp} ${hp === 1 ? "handi" : "handis"} broken` : "Not yet climbed",
      });
    } catch (e) {
      /* ignore */
    }
  }, []);
  return p;
}

const TOUCH = typeof window !== "undefined" && !!window.matchMedia?.("(pointer: coarse)").matches;

/* Where a game plays: ✓ phone / ✓ computer. */
function Plays({ plays = [] }) {
  return (
    <span className="flex items-center gap-2.5 font-mono-np text-[9px] uppercase tracking-widest text-ink-soft" aria-label={`Plays on ${plays.join(" and ")}`}>
      {plays.includes("phone") && (
        <span className="flex items-center gap-1">
          <Smartphone size={11} /> Phone <span className="text-azure">✓</span>
        </span>
      )}
      {plays.includes("computer") && (
        <span className="flex items-center gap-1">
          <Monitor size={11} /> Computer <span className="text-azure">✓</span>
        </span>
      )}
    </span>
  );
}

export default function Games() {
  const progress = useProgress();
  useEffect(() => {
    document.title = "The Arcade — The Daily Algorithm";
    return () => {
      document.title = "Pranav Singh — AI/ML Engineer | Portfolio";
    };
  }, []);

  return (
    <div className="min-h-dvh bg-paper text-ink px-4 sm:px-8 py-4" data-testid="games-page">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between border-b border-ink pb-2 font-mono-np text-[9px] sm:text-[10px] uppercase tracking-widest text-ink-soft">
          <Link to="/" className="hover:text-azure transition-colors text-ink font-kicker font-bold tracking-[0.22em] text-[10px] sm:text-xs" data-testid="games-home-link">
            ← The Daily Algorithm
          </Link>
          <span className="hidden sm:inline">Rejuvenate · a one-minute break</span>
          <ThemeToggle />
        </div>

        <header className="text-center mt-6 sm:mt-10">
          <p className="font-kicker font-bold uppercase tracking-[0.35em] text-[10px] sm:text-xs text-azure">Rejuvenate</p>
          <h1 className="font-masthead font-black uppercase tracking-tight leading-none text-4xl sm:text-6xl mt-2">The Arcade</h1>
          <div className="mx-auto mt-4 w-[min(520px,80vw)]">
            <div className="h-[2px] bg-ink" />
            <div className="h-px bg-ink mt-[3px]" />
          </div>
          <p className="font-body italic text-ink-soft text-sm sm:text-base mt-4 max-w-lg mx-auto">
            Three small games, drawn in the same ink as the paper. Play one, breathe, then get back to the hiring.
          </p>
        </header>

        <div className="grid sm:grid-cols-2 gap-5 sm:gap-8 mt-8 sm:mt-12">
          {GAMES.map((g, i) => {
            const Art = GAME_ART[g.slug];
            return (
              <motion.div
                key={g.slug}
                // an odd card out sits centred on its own row, at the same size as the rest
                className={GAMES.length % 2 && i === GAMES.length - 1 ? "sm:col-span-2 sm:w-[calc(50%-1rem)] sm:mx-auto" : ""}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              >
                <Link
                  to={`/games/${g.slug}`}
                  className="group relative block border-2 border-ink bg-card shadow-[6px_6px_0_0_var(--ink)] hover:shadow-[3px_3px_0_0_var(--ink)] hover:translate-x-[3px] hover:translate-y-[3px] transition-all duration-200"
                  data-testid={`game-card-${g.slug}`}
                >
                  {g.fav && <FavStamp />}
                  <div className="h-40 sm:h-48 border-b-2 border-ink bg-paper px-4 pt-3 overflow-hidden">
                    <motion.div
                      className="h-full"
                      animate={{ y: [0, -4, 0] }}
                      transition={{ duration: 3 + i, repeat: Infinity, ease: "easeInOut" }}
                    >
                      <Art />
                    </motion.div>
                  </div>
                  <div className="p-4 sm:p-5">
                    <p className="font-mono-np text-[9px] uppercase tracking-[0.3em] text-ink-soft">{g.kicker}</p>
                    <h2 className="font-masthead font-black uppercase text-2xl sm:text-3xl leading-none mt-1 group-hover:text-azure transition-colors">
                      {g.title}
                    </h2>
                    <p className="font-body text-sm sm:text-[15px] leading-snug mt-2">{g.blurb}</p>
                    <div className="mt-3">
                      <Plays plays={g.plays} />
                    </div>
                    {TOUCH && !g.plays?.includes("phone") && (
                      <p className="mt-2 font-kicker font-bold uppercase tracking-[0.2em] text-[10px] text-azure">Please open on a computer to play</p>
                    )}
                    <div className="flex items-center justify-between mt-4">
                      <span className="font-mono-np text-[9px] uppercase tracking-widest text-ink-soft">
                        {progress[g.slug] || g.how}
                      </span>
                      <span className="font-kicker font-bold uppercase tracking-[0.25em] text-xs border-b-2 border-azure">
                        Play →
                      </span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>

        <p className="text-center font-mono-np text-[9px] uppercase tracking-widest text-ink-soft mt-10 mb-4">
          Every sound is synthesized in the browser: no downloads, no trackers. Turn the sound on for the flute and the dhol
        </p>
      </div>
    </div>
  );
}
