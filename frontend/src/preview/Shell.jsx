import { Link } from "react-router-dom";
import { Briefcase, Code2, Gamepad2, Home, Mail } from "lucide-react";
import { PERSON } from "@/data/content";
import { PREVIEW_PATH } from "@/utils/preview";
import AmbientAudio from "@/components/AmbientAudio";
import ThemeToggle from "@/components/ThemeToggle";
import { TODAY_LINE } from "@/utils/date";
import { SECTIONS, calm } from "./copy";
import { goTo, small } from "./ui";
import useActive from "./useActive";

export const GAMES_PATH = `${PREVIEW_PATH}/games`;

const IDS = SECTIONS.map((s) => s.id);
const TABS = SECTIONS.filter((s) => s.tab);
const ICONS = { about: Home, experience: Briefcase, projects: Code2, contact: Mail };
const href = (id) => `${PREVIEW_PATH}#${id}`;

export function Header({ home }) {
  const active = useActive(IDS);
  return (
    <>
      <header className="relative z-10 px-4 sm:px-8 pt-3 pb-4 md:pb-6 print:hidden">
        <div className="max-w-6xl mx-auto">
          <div className="hidden md:grid grid-cols-3 border-b border-ink pb-2 font-sans-np text-[13px] text-ink-soft">
            <span>Vol. 1, No. 1</span>
            <span className="text-center">{calm(TODAY_LINE)}</span>
            <span className="text-right">{PERSON.location}</span>
          </div>
          <a
            href={href("about")}
            onClick={goTo("about")}
            className="block w-fit md:mx-auto md:mt-5 font-heading font-black uppercase tracking-tight leading-none whitespace-nowrap text-[1.35rem] md:text-[3.5rem] lg:text-7xl xl:text-[5.25rem]"
          >
            The Daily Algorithm
          </a>
          <p className={`${small} md:hidden mt-1`}>{calm(TODAY_LINE)}</p>
        </div>
      </header>
      <nav aria-label="Sections" className="hidden md:block sticky top-0 z-40 border-y-2 border-ink bg-azure text-paper px-2 lg:px-8 print:hidden" data-testid="p-nav">
        <div className="max-w-6xl mx-auto flex justify-between">
          {SECTIONS.map((s) => {
            const on = home && active === s.id;
            return (
              <a
                key={s.id}
                href={href(s.id)}
                onClick={goTo(s.id)}
                aria-current={on ? "true" : undefined}
                className={`flex flex-col items-center px-1.5 lg:px-3 pt-2 pb-1.5 border-b-[3px] font-sans-np uppercase whitespace-nowrap hover:border-paper transition-colors ${
                  on ? "border-paper" : "border-transparent"
                }`}
              >
                <span className="font-bold tracking-[0.06em] lg:tracking-[0.1em] text-xs lg:text-sm leading-tight">{s.name}</span>
                <span className="tracking-[0.04em] lg:tracking-[0.08em] text-[10px] lg:text-[11px] leading-tight mt-0.5">/ {s.label}</span>
              </a>
            );
          })}
        </div>
      </nav>
    </>
  );
}

export function TabBar({ home, games }) {
  const active = useActive(IDS);
  return (
    <nav
      aria-label="Sections"
      className="md:hidden fixed bottom-0 inset-x-0 z-50 bg-paper border-t border-ink grid grid-cols-5 pb-[env(safe-area-inset-bottom)] print:hidden"
    >
      {TABS.map((t) => {
        const Icon = ICONS[t.id];
        const on = home && active === t.id;
        return (
          <a
            key={t.id}
            href={href(t.id)}
            onClick={goTo(t.id)}
            aria-current={on ? "true" : undefined}
            className={`flex flex-col items-center gap-0.5 py-2 font-sans-np font-medium text-[11px] ${on ? "text-azure" : "text-ink-soft"}`}
          >
            <Icon size={20} strokeWidth={1.8} />
            {t.label}
          </a>
        );
      })}
      <Link
        to={GAMES_PATH}
        aria-current={games ? "page" : undefined}
        className={`flex flex-col items-center gap-0.5 py-2 font-sans-np font-medium text-[11px] ${games ? "text-azure" : "text-ink-soft"}`}
      >
        <Gamepad2 size={20} strokeWidth={1.8} />
        Games
      </Link>
    </nav>
  );
}

const ELSEWHERE = [
  ["GitHub", PERSON.github],
  ["LinkedIn", PERSON.linkedin],
  ["Hugging Face", PERSON.huggingface],
  ["Kaggle", PERSON.kaggle],
  ["LeetCode", PERSON.leetcode],
  ["Codeforces", PERSON.codeforces],
  ["Instagram", PERSON.instagram],
];

export function Footer({ home }) {
  return (
    <footer className="relative z-10 px-4 sm:px-8 pt-6 pb-24 md:pb-10 print:hidden" data-testid="p-footer">
      <div className="max-w-6xl mx-auto border-t-4 border-double border-ink pt-6 grid grid-cols-1 md:grid-cols-[1fr_auto_auto] gap-x-14 lg:gap-x-20 gap-y-7">
        <div>
          <p className="font-heading font-black uppercase tracking-tight text-2xl leading-tight">The Daily Algorithm</p>
          <p className={`${small} mt-1`}>© 2026 {PERSON.name}</p>
        </div>
        <nav aria-label="Profiles" className="grid grid-cols-2 gap-x-10 gap-y-2 justify-start">
          {ELSEWHERE.map(([label, to]) => (
            <a key={label} href={to} target="_blank" rel="noreferrer" className="font-sans-np text-sm hover:text-azure transition-colors">
              {label}
            </a>
          ))}
        </nav>
        <div className="flex flex-col items-start gap-4">
          <a href={href("about")} onClick={goTo("about")} className="font-sans-np font-semibold text-sm hover:text-azure transition-colors">
            {home ? "Back to top" : "Back to home"}
          </a>
          {/* Wide screens have a margin to hold these; everywhere else they sit in the footer */}
          <div className="flex flex-wrap gap-2 xl:fixed xl:bottom-5 xl:right-1.5 xl:w-[52px] xl:flex-col xl:z-40" data-testid="controls">
            <Link
              to={GAMES_PATH}
              data-testid="games-button"
              className="games-pulse h-10 xl:h-[60px] px-3 xl:px-0 inline-flex xl:flex-col items-center justify-center gap-2 xl:gap-0.5 bg-azure text-paper border-2 border-paper font-sans-np font-bold text-[13px] xl:text-xs hover:bg-ink hover:border-ink transition-colors"
            >
              <Gamepad2 size={24} aria-hidden="true" className="games-wiggle" />
              Games
            </Link>
            <AmbientAudio plain />
            <ThemeToggle plain />
          </div>
        </div>
      </div>
    </footer>
  );
}
