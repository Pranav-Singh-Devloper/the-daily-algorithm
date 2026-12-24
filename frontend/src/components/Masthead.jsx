import { TODAY_LINE } from "@/utils/date";
import { TICKER_ITEMS, NAV_LINKS } from "@/data/content";
import ThemeToggle from "@/components/ThemeToggle";
import useScrollSpy from "@/hooks/useScrollSpy";
import AmbientAudio from "@/components/AmbientAudio";
import { Link } from "react-router-dom";
import { Sparkles } from "lucide-react";
import Invocation from "@/components/krishna/Invocation";

const scrollTo = (id) => (e) => {
  e.preventDefault();
  const el = document.getElementById(id);
  if (!el) return;
  if (window.__lenis) window.__lenis.scrollTo(el, { offset: -12 });
  else el.scrollIntoView({ behavior: "smooth" });
};

const NAV_IDS = NAV_LINKS.map((l) => l.id);

const NavLink = ({ id, label, sub, active }) => (
  <a
    href={`#${id}`}
    data-testid={`nav-link-${id}`}
    onClick={scrollTo(id)}
    aria-current={active ? "true" : undefined}
    className={`flex flex-col items-center px-4 py-1 border-b-2 transition-colors duration-200 hover:text-azure ${
      active ? "border-azure text-azure" : "border-transparent text-ink"
    }`}
  >
    <span className="font-kicker font-bold uppercase tracking-[0.22em] text-xs">{label}</span>
    <span className="font-mono-np uppercase tracking-widest text-[9px] text-ink-soft">/ {sub}</span>
  </a>
);

const SHORT_DATE = new Date()
  .toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
  .toUpperCase();

export default function Masthead({ onNoBs }) {
  const active = useScrollSpy(NAV_IDS);
  return (
    <header className="relative z-10 px-4 sm:px-8 pt-3" data-testid="masthead">
      {/* Invocation, as Indian ledgers and letters open */}
      <Invocation className="mb-2" />

      {/* Dateline */}
      <div className="flex items-center justify-between border-b border-ink pb-2 font-mono-np text-[9px] sm:text-[11px] uppercase tracking-widest text-ink-soft">
        <span>Vol. I · No. 1</span>
        <span className="sm:hidden">{SHORT_DATE}</span>
        <span className="hidden sm:inline">{TODAY_LINE}</span>
        <span className="flex items-center gap-2 sm:gap-3">
          <span className="hidden lg:inline">Now accepting AI/ML internship opportunities</span>
          <AmbientAudio />
          <ThemeToggle />
          <span className="relative group flex">
            <Link
              to="/games"
              data-testid="rejuvenate-button"
              aria-label="Rejuvenate: play a one-minute game"
              className="flex items-center gap-1 font-mono-np text-[9px] uppercase tracking-widest border border-azure text-azure px-2 py-0.5 hover:bg-azure hover:text-paper transition-colors duration-200"
            >
              <Sparkles size={11} />
              <span className="hidden sm:inline">Rejuvenate</span>
            </Link>
            <span className="pointer-events-none absolute top-full right-0 mt-2 w-56 border border-ink bg-ink text-paper font-mono-np text-[9px] uppercase tracking-widest leading-relaxed p-3 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:translate-y-0 transition-all duration-200 z-50">
              A one-minute break: fly the paper plane, bring the calves home or break the matki
            </span>
          </span>
          <span className="relative group flex">
            <button
              type="button"
              onClick={onNoBs}
              data-testid="nobs-toggle-button"
              title="Skip the theatre — plain portfolio"
              className="font-mono-np text-[9px] uppercase tracking-widest border border-ink px-2 py-0.5 hover:bg-ink hover:text-paper transition-colors duration-200 cursor-pointer"
            >
              No BS
            </button>
            <span className="pointer-events-none absolute top-full right-0 mt-2 w-60 border border-ink bg-ink text-paper font-mono-np text-[9px] uppercase tracking-widest leading-relaxed p-3 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:translate-y-0 transition-all duration-200 z-50">
              Straight résumé, zero theatre — the plain-paper edition for busy recruiters
            </span>
          </span>
        </span>
      </div>

      {/* Masthead */}
      <h1
        data-testid="masthead-title"
        className="font-masthead font-black text-center uppercase leading-none tracking-tight text-[11vw] sm:text-7xl lg:text-8xl mt-3 sm:mt-6"
      >
        The Daily Algorithm
      </h1>
      <div className="flex items-center justify-center gap-3 mt-3 sm:mt-4">
        <span className="hidden sm:block h-px w-24 bg-azure" />
        <p className="font-kicker font-bold uppercase tracking-[0.28em] text-[10px] sm:text-xs text-azure text-center">
          Est. 2026 — Special Internship Edition — The AI/ML Desk
        </p>
        <span className="hidden sm:block h-px w-24 bg-azure" />
      </div>

      {/* Nav */}
      <nav aria-label="Primary" className="hidden md:flex mt-4 border-y-2 border-ink py-1 items-center justify-center gap-x-2">
        {NAV_LINKS.map((l) => (
          <NavLink key={l.id} {...l} active={active === l.id} />
        ))}
      </nav>

      {/* Ticker */}
      <div
        className="np-ticker relative mt-3 md:mt-0 border-b border-ink overflow-hidden bg-azure text-paper"
        data-testid="news-ticker"
      >
        <span className="absolute left-0 inset-y-0 z-10 flex items-center gap-1.5 bg-azure pl-3 pr-3 font-kicker font-black uppercase tracking-wider text-[10px] sm:text-xs">
          Breaking
          <span className="h-2 w-2 rounded-full bg-paper animate-pulse" aria-hidden="true" />
        </span>
        <div className="np-ticker-track py-1.5">
          {[0, 1].map((copy) => (
            <span
              key={copy}
              aria-hidden={copy === 1}
              className="font-kicker font-bold uppercase tracking-[0.25em] text-[10px] sm:text-xs"
            >
              {TICKER_ITEMS.map((t, i) => (
                <span key={i} className="mx-6">
                  {t} <span className="mx-2 opacity-60">✦</span>
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>
    </header>
  );
}
