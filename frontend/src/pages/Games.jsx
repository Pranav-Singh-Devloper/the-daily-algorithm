import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import ThemeToggle from "@/components/ThemeToggle";
import { GAMES, PLANE_EDITIONS } from "@/data/content";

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
      <ellipse cx="49" cy="22.5" rx="1.9" ry="2.3" fill="#121212" stroke="none" />
      <ellipse cx="57" cy="24.5" rx="1.9" ry="2.3" fill="#121212" stroke="none" />
      <path d="M51 26.5 Q53.5 29.5 56 26.5" fill="none" strokeWidth="1.6" />
      <ellipse cx="44.5" cy="26.5" rx="2.8" ry="1.6" fill="#e7b9b0" stroke="none" opacity="0.6" />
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

const ART = { "paper-plane-post": PlaneArt, "lost-and-found": CalfArt };

function useProgress() {
  const [p, setP] = useState({});
  useEffect(() => {
    try {
      const best = Number(localStorage.getItem("planeBest")) || 0;
      const ed = Number(localStorage.getItem("planeBestEdition")) || 0;
      const c = JSON.parse(localStorage.getItem("calvesProgress") || "{}");
      const stars = (c.stars || []).reduce((a, b) => a + (b || 0), 0);
      setP({
        "paper-plane-post": best ? `Best ${best} · reached the ${PLANE_EDITIONS[ed][0]}` : "Not yet flown",
        "lost-and-found": stars ? `${stars} of 15 ★ · meadow ${(c.unlocked || 0) + 1} open` : "No calves found yet",
      });
    } catch (e) {
      /* ignore */
    }
  }, []);
  return p;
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
            Two small games, drawn in the same ink as the paper. Play one, breathe, then get back to the hiring.
          </p>
        </header>

        <div className="grid sm:grid-cols-2 gap-5 sm:gap-8 mt-8 sm:mt-12">
          {GAMES.map((g, i) => {
            const Art = ART[g.slug];
            return (
              <motion.div
                key={g.slug}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              >
                <Link
                  to={`/games/${g.slug}`}
                  className="group block border-2 border-ink bg-card shadow-[6px_6px_0_0_var(--ink)] hover:shadow-[3px_3px_0_0_var(--ink)] hover:translate-x-[3px] hover:translate-y-[3px] transition-all duration-200"
                  data-testid={`game-card-${g.slug}`}
                >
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
          Both games are synthesized in the browser: no downloads, no trackers, sound on for the flute
        </p>
      </div>
    </div>
  );
}
