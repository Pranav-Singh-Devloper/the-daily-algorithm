import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

export default function ThemeToggle({ plain = false }) {
  const [night, setNight] = useState(false);

  useEffect(() => {
    if (localStorage.getItem("edition") === "night") {
      setNight(true);
      document.documentElement.classList.add("night");
    }
  }, []);

  const toggle = () => {
    const next = !night;
    setNight(next);
    document.documentElement.classList.toggle("night", next);
    localStorage.setItem("edition", next ? "night" : "day");
  };

  if (plain) {
    const label = night ? "Light mode" : "Dark mode";
    return (
      <button type="button" onClick={toggle} data-testid="theme-toggle" title={label} aria-label={label} className="h-10 min-w-10 px-2.5 inline-flex items-center justify-center gap-2 bg-paper border border-ink font-sans-np font-medium text-[13px] hover:bg-ink hover:text-paper transition-colors">
        {night ? <Sun size={16} /> : <Moon size={16} />}
        <span className="xl:hidden">{label}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggle}
      data-testid="theme-toggle"
      title="Switch edition" aria-label="Switch edition"
      className="flex items-center gap-1 font-mono-np text-[9px] uppercase tracking-widest border border-ink px-2 py-0.5 hover:bg-ink hover:text-paper transition-colors duration-200 cursor-pointer"
    >
      {night ? <Sun size={11} /> : <Moon size={11} />}
      <span className="hidden sm:inline">{night ? "Day" : "Night"}</span>
    </button>
  );
}
