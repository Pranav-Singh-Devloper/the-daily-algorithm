import { Home, Briefcase, Code2, Trophy, Mail } from "lucide-react";
import { NAV_LINKS } from "@/data/content";
import useScrollSpy from "@/hooks/useScrollSpy";

const ICONS = { "front-page": Home, dispatches: Briefcase, features: Code2, honours: Trophy, letters: Mail };
const TABS = NAV_LINKS.filter((l) => l.tab);
const IDS = NAV_LINKS.map((l) => l.id);

// Thumb-reach navigation for phones; the wrapping text nav is hidden below md.
export default function BottomTabBar() {
  const active = useScrollSpy(IDS);
  const go = (id) => (e) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (!el) return;
    if (window.__lenis) window.__lenis.scrollTo(el, { offset: -8 });
    else el.scrollIntoView({ behavior: "smooth" });
  };
  return (
    <nav
      aria-label="Sections"
      data-testid="bottom-tab-bar"
      className="md:hidden fixed bottom-0 inset-x-0 z-[60] bg-paper border-t-2 border-ink grid grid-cols-5 pb-[env(safe-area-inset-bottom)]"
    >
      {TABS.map((t) => {
        const Icon = ICONS[t.id];
        const on = active === t.id;
        return (
          <a
            key={t.id}
            href={`#${t.id}`}
            onClick={go(t.id)}
            aria-current={on ? "true" : undefined}
            data-testid={`tab-${t.id}`}
            className={`flex flex-col items-center gap-0.5 py-2 font-kicker font-bold uppercase tracking-wider text-[9px] transition-colors ${
              on ? "text-azure" : "text-ink-soft"
            }`}
          >
            <Icon size={20} strokeWidth={on ? 2.4 : 1.8} />
            {t.tab}
          </a>
        );
      })}
    </nav>
  );
}
