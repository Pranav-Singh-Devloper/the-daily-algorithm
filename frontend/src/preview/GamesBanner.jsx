import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { GAMES } from "@/data/content";
import { PREVIEW_PATH } from "@/utils/preview";
import { GAME_ART } from "@/pages/Games";

const TILT = [-7, 2, 8];

// The invitation to the games page: a full-width band the eye can't miss, mid-page
export default function GamesBanner() {
  const still = useReducedMotion();
  return (
    <section className="relative z-10 bg-azure border-y-2 border-ink px-4 sm:px-8 my-8 sm:my-12 print:hidden" data-testid="p-games-banner">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-[1fr_640px] gap-x-10 gap-y-7 items-center py-10 lg:py-14">
        <div>
          <h2 className="font-heading font-black tracking-tight leading-none text-paper text-6xl sm:text-8xl">Games</h2>
          <p className="font-body text-lg sm:text-xl leading-snug text-paper mt-3">I made three small games. Take a one-minute break and play one.</p>
          <Link
            to={`${PREVIEW_PATH}/games`}
            className="group inline-flex items-center gap-3 bg-paper text-ink border-2 border-ink px-7 py-3.5 mt-6 font-sans-np font-bold text-lg shadow-[6px_6px_0_var(--ink)] hover:shadow-[2px_2px_0_var(--ink)] hover:translate-x-1 hover:translate-y-1 transition-all"
          >
            Play now <ArrowRight size={20} className="transition-transform group-hover:translate-x-1.5" aria-hidden="true" />
          </Link>
        </div>
        <div className="grid grid-cols-3 px-1 sm:px-4">
          {GAMES.map((g, i) => {
            const Art = GAME_ART[g.slug];
            return (
              <motion.div
                key={g.slug}
                initial={still ? false : { y: 140, scale: 0.5, rotate: TILT[i] * 4, opacity: 0 }}
                whileInView={{ y: i === 1 ? -10 : 8, scale: 1, rotate: TILT[i], opacity: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                whileHover={{ scale: 1.12, rotate: 0, y: -14, zIndex: 5 }}
                transition={{ type: "spring", stiffness: 240, damping: 17, delay: i * 0.1 }}
                className="relative -mx-1.5 sm:-mx-2"
              >
                <Link
                  to={`/games/${g.slug}`}
                  state={{ gamesPage: `${PREVIEW_PATH}/games` }}
                  className="block bg-card text-ink border-2 border-ink p-2 sm:p-4 shadow-[0_8px_20px_rgba(18,18,18,0.3)]"
                >
                  <motion.span
                    className="block"
                    animate={still ? {} : { y: [0, -6, 0] }}
                    transition={{ duration: 2.4 + i * 0.4, repeat: Infinity, ease: "easeInOut" }}
                  >
                    <Art />
                  </motion.span>
                  <span className="block text-center font-heading font-bold text-[13px] sm:text-xl leading-tight mt-2">{g.title}</span>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
