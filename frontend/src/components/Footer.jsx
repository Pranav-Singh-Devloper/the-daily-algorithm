import { Link } from "react-router-dom";
import { TODAY_LINE } from "@/utils/date";
import { PERSON } from "@/data/content";
import PeacockFeather from "@/components/krishna/PeacockFeather";
import { callKrishna } from "@/components/krishna/FeatherShower";

const ELSEWHERE = [
  ["GitHub", PERSON.github],
  ["LinkedIn", PERSON.linkedin],
  ["Hugging Face", PERSON.huggingface],
  ["Kaggle", PERSON.kaggle],
  ["LeetCode", PERSON.leetcode],
  ["Codeforces", PERSON.codeforces],
  ["Instagram", PERSON.instagram],
];

export default function Footer() {
  const toTop = (e) => {
    e.preventDefault();
    if (window.__lenis) window.__lenis.scrollTo(0);
    else window.scrollTo({ top: 0, behavior: "smooth" });
  };
  return (
    <footer className="relative z-10 px-4 sm:px-8 pb-10 pt-8" data-testid="footer">
      <div className="max-w-6xl mx-auto border-t-4 border-ink border-double pt-6">
        <div className="rule-double mb-6" />
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <p className="font-masthead font-bold uppercase tracking-[0.2em] text-sm">
            The Daily Algorithm
          </p>
          <p className="font-mono-np text-[9px] sm:text-[10px] uppercase tracking-widest text-ink-soft">
            © 2026 {PERSON.name} · All stories filed from the ML desk · {TODAY_LINE}
          </p>
          <a
            href="#top"
            onClick={toTop}
            data-testid="back-to-top-link"
            className="font-kicker font-bold uppercase tracking-[0.25em] text-[10px] border border-ink px-4 py-2 hover:bg-ink hover:text-paper transition-colors duration-200"
          >
            ↑ Return to Front Page
          </a>
        </div>

        <nav aria-label="Elsewhere" className="flex flex-wrap justify-center gap-x-5 gap-y-2 mt-6">
          {ELSEWHERE.map(([label, href]) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noreferrer"
              className="font-kicker font-bold uppercase tracking-[0.2em] text-[10px] text-ink-soft hover:text-azure transition-colors"
            >
              {label} ↗
            </a>
          ))}
        </nav>

        <p className="text-center mt-6">
          <Link
            to="/games"
            className="font-kicker font-bold uppercase tracking-[0.25em] text-[10px] text-ink hover:text-azure transition-colors"
            data-testid="footer-play-link"
          >
            Rejuvenate: The Arcade →
          </Link>
        </p>
        <p className="text-center font-body italic text-xs text-ink-soft mt-4">
          Printed entirely in the browser · Set in Fraunces, Newsreader & Tiro Devanagari ·
          Delivered by paper aero-plane, zero emissions.
        </p>
        <button
          type="button"
          onClick={callKrishna}
          className="group mx-auto mt-4 flex items-center gap-2 cursor-pointer text-ink-soft hover:text-ink transition-colors"
          aria-label="Jai Shri Krishna: play the flute"
        >
          <PeacockFeather className="h-7 w-auto -rotate-[24deg] transition-transform duration-500 group-hover:-rotate-[8deg]" />
          <span className="font-mono-np text-[9px] uppercase tracking-widest">
            <span className="hidden [@media(hover:hover)]:inline">psst: type “krishna” anywhere</span>
            <span className="[@media(hover:hover)]:hidden">psst: tap the feather</span>
          </span>
        </button>
      </div>
    </footer>
  );
}
