import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { GAMES } from "@/data/content";
import { PREVIEW_PATH } from "@/utils/preview";
import { GAME_ART } from "@/pages/Games";
import { Reveal } from "@/components/Reveal";
import { GAME_LINES } from "./copy";
import { primary } from "./ui";

export default function PreviewGames() {
  return (
    <main className="bg-azure px-4 sm:px-8 py-10 sm:py-16 relative z-10" data-testid="p-games">
      <div className="max-w-6xl mx-auto">
        <h1 className="font-heading font-black tracking-tight leading-none text-5xl sm:text-7xl text-paper">Games</h1>
        <p className="font-body text-lg sm:text-xl text-paper mt-3 mb-8">Three small games I made. Each takes about a minute.</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {GAMES.map((g, i) => {
            const Art = GAME_ART[g.slug];
            return (
              <Reveal key={g.slug} delay={i * 0.1}>
                <Link
                  to={`/games/${g.slug}`}
                  state={{ gamesPage: `${PREVIEW_PATH}/games` }}
                  className="group relative h-full border-2 shadow-[6px_6px_0_var(--ink)] hover:-translate-y-2 hover:-rotate-1 transition-transform duration-300 bg-card text-ink border-ink p-4 sm:p-6 max-md:grid max-md:grid-cols-[104px_1fr] max-md:gap-x-4 max-md:items-center flex flex-col"
                >
                  {g.fav && (
                    <span className="absolute -top-3.5 right-3 rotate-3 border-2 border-ink bg-azure text-paper font-sans-np font-bold text-[13px] px-2.5 py-1">
                      My favourite
                    </span>
                  )}
                  <motion.span
                    className="block md:h-44"
                    animate={{ y: [0, -7, 0] }}
                    transition={{ duration: 2.6 + i * 0.4, repeat: Infinity, ease: "easeInOut" }}
                  >
                    <Art />
                  </motion.span>
                  <span className="md:mt-5 flex flex-col items-start flex-1">
                    <span className="font-heading font-bold text-xl sm:text-2xl leading-snug group-hover:text-azure transition-colors">{g.title}</span>
                    <span className="font-body text-base leading-snug mt-1 mb-4">{GAME_LINES[g.slug]}</span>
                    <span className={`${primary} mt-auto !py-2`}>Play</span>
                  </span>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </div>
    </main>
  );
}
