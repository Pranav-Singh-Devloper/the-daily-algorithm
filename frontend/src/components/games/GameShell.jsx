import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Volume2, VolumeX } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";
import { sfx } from "@/game/sfx";

/* The newspaper frame every arcade game sits in: back to the Arcade, title, sound, edition. */
export default function GameShell({ kicker, title, hint, children, testid }) {
  const [muted, setMuted] = useState(sfx.isMuted());

  useEffect(() => {
    document.title = `${title} — The Daily Algorithm`;
    return () => {
      document.title = "Pranav Singh — AI/ML Engineer | Portfolio";
    };
  }, [title]);

  const toggle = () => {
    sfx.setMuted(!muted);
    setMuted(!muted);
  };

  return (
    <div className="h-dvh flex flex-col overflow-hidden bg-paper text-ink" data-testid={testid}>
      <header className="px-4 sm:px-8 pt-3 pb-2">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-3 border-b-2 border-ink pb-2">
          <Link
            to="/games"
            className="shrink-0 whitespace-nowrap font-kicker font-bold uppercase tracking-[0.22em] text-[10px] sm:text-xs hover:text-azure transition-colors"
            data-testid="game-back-link"
            aria-label="Back to the Arcade"
          >
            ← <span className="hidden sm:inline">The Arcade</span>
          </Link>
          <div className="text-center min-w-0">
            <p className="font-mono-np text-[8px] sm:text-[9px] uppercase tracking-[0.3em] text-ink-soft">{kicker}</p>
            <h1 className="font-masthead font-black uppercase tracking-tight leading-none whitespace-nowrap text-base min-[400px]:text-lg sm:text-3xl">{title}</h1>
          </div>
          <div className="shrink-0 flex items-center gap-2 font-mono-np text-[9px] uppercase tracking-widest">
            <button
              type="button"
              onClick={toggle}
              aria-label={muted ? "Turn sound on" : "Turn sound off"}
              className="flex items-center gap-1 border border-ink px-2 py-0.5 hover:bg-ink hover:text-paper transition-colors cursor-pointer"
              data-testid="game-mute"
            >
              {muted ? <VolumeX size={11} /> : <Volume2 size={11} />}
              <span className="hidden sm:inline">{muted ? "Off" : "Sound"}</span>
            </button>
            <ThemeToggle />
          </div>
        </div>
      </header>
      <main className="flex-1 min-h-0 px-4 sm:px-8 pb-2">{children}</main>
      <p className="pb-3 px-4 text-center font-mono-np text-[9px] uppercase tracking-widest text-ink-soft">{hint}</p>
    </div>
  );
}
