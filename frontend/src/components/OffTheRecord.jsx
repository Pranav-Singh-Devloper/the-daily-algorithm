import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { OFF_THE_RECORD, LIFE_PHOTOS, SHLOKA } from "@/data/content";
import { Reveal, SectionHeading } from "@/components/Reveal";
import PeacockFeather from "@/components/krishna/PeacockFeather";
import Bansuri from "@/components/krishna/Bansuri";
import { playBansuri } from "@/utils/bansuri";
import PhoneFold from "@/components/PhoneFold";

// The weekend supplement: the life around the code, closed by the shloka this
// correspondent signs beneath his posts (Bhagavad Gita 2.47).
export default function OffTheRecord() {
  const [singing, setSinging] = useState(false);
  const play = () => {
    const ms = playBansuri();
    if (!ms) return;
    setSinging(true);
    setTimeout(() => setSinging(false), ms);
  };

  return (
    <section id="off-the-record" className="relative z-10 px-4 sm:px-8 py-9 sm:py-16" data-testid="off-the-record-section">
      <div className="max-w-6xl mx-auto">
        <SectionHeading kicker="Weekend Supplement" title="Off the Record" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          {/* Photo desk */}
          <div className="lg:col-span-5 grid grid-cols-2 gap-4">
            {LIFE_PHOTOS.map(([src, caption, alt], i) => (
              <Reveal key={src} delay={i * 0.08}>
                <figure>
                  <div className="halftone border border-ink">
                    <img src={src} alt={alt} loading="lazy" className="w-full aspect-square sm:aspect-[4/5] object-cover" />
                  </div>
                  <figcaption className="font-mono-np text-[9px] uppercase tracking-widest text-ink-soft mt-2 leading-relaxed">
                    <span className="text-azure">Fig {i + 1}</span> — {caption}
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>

          {/* Items */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 border-t border-l border-ink self-start">
            {OFF_THE_RECORD.map(([head, body], i) => (
              <Reveal key={head} delay={(i % 2) * 0.08} className="border-r border-b border-ink">
                <article className="h-full px-4 py-3 sm:p-5 bg-card hover:bg-paper2 transition-colors">
                  <PhoneFold head={<span className="block font-heading font-black text-base sm:text-lg leading-snug">{head}</span>}>
                    <p className="font-body text-[14px] leading-relaxed mt-1.5 text-ink">{body}</p>
                  </PhoneFold>
                </article>
              </Reveal>
            ))}
          </div>
        </div>

        {/* Faith, stated once and plainly */}
        <Reveal delay={0.1}>
          <div
            className="mt-8 grid grid-cols-[auto_1fr] md:grid-cols-[auto_1fr_auto] items-center gap-5 sm:gap-8 border-y-2 border-ink py-6"
            data-testid="thought-section"
          >
            <PeacockFeather className="h-28 sm:h-36 w-auto text-ink" title="Peacock feather" />
            <div>
              <p className="font-kicker font-bold uppercase tracking-[0.25em] text-[10px] text-azure">
                Thought for the day · {SHLOKA.source}
              </p>
              <blockquote lang="sa" className="mt-2">
                {SHLOKA.lines.map((l) => (
                  <p key={l} className="font-deva text-lg sm:text-2xl leading-[1.55] text-ink">
                    {l}
                  </p>
                ))}
              </blockquote>
              <p className="font-body italic text-[14px] sm:text-[15px] text-ink-soft mt-1.5 leading-relaxed max-w-2xl">
                “{SHLOKA.translation}” A devotee of Lord Krishna, he treats it as a contribution
                guide: the pull request is the work; the merge is the fruit.
              </p>
            </div>
            <button
              type="button"
              onClick={play}
              data-testid="bansuri-button"
              aria-label="Play a short bansuri phrase in Raag Bhupali"
              className="col-span-2 md:col-span-1 justify-self-start md:justify-self-end group flex flex-col items-center gap-1.5 border border-ink px-4 py-3 hover:bg-paper2 transition-colors cursor-pointer"
            >
              <motion.span
                className="block w-36 text-ink group-hover:text-azure transition-colors"
                animate={singing ? { rotate: [-1.5, 1.5, -1.5], y: [0, -1, 0] } : { rotate: 0, y: 0 }}
                transition={singing ? { duration: 1.6, repeat: Infinity, ease: "easeInOut" } : { duration: 0.3 }}
              >
                <Bansuri className="w-full h-auto" />
              </motion.span>
              <span className="font-kicker font-bold uppercase tracking-[0.22em] text-[10px]">
                {singing ? "Raag Bhupali · playing" : "▶ Hear the bansuri"}
              </span>
            </button>
          </div>
        </Reveal>

        {/* Rejuvenate: the paper's two little games */}
        <Reveal delay={0.1}>
          <Link
            to="/games"
            className="group mt-6 flex flex-wrap items-center justify-between gap-3 border border-ink bg-card px-4 sm:px-5 py-3 hover:bg-ink hover:text-paper transition-colors duration-200"
            data-testid="arcade-link"
          >
            <span className="flex items-baseline gap-3">
              <span className="font-kicker font-bold uppercase tracking-[0.3em] text-[10px] text-azure group-hover:text-paper">
                Rejuvenate
              </span>
              <span className="font-heading font-bold text-base sm:text-lg">The Arcade</span>
              <span className="hidden sm:inline font-body italic text-sm opacity-80">
                fly the morning paper, bring the calves home, or climb to the matki
              </span>
            </span>
            <span className="font-kicker font-bold uppercase tracking-[0.22em] text-[11px]">Play →</span>
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
