import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Info, Volume2, VolumeX } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";
import HelpSheet from "@/components/games/HelpSheet";
import { GAME_HELP } from "@/data/content";
import { sfx } from "@/game/sfx";

/* The newspaper frame every arcade game sits in: back to the Arcade, title, how to play
   (ⓘ or the i key; pauses the game through onHelp), sound, edition. */
export default function GameShell({ kicker, title, hint, children, testid, slug, onHelp }) {
  const [muted, setMuted] = useState(sfx.isMuted());
  const [helpOpen, setHelpOpen] = useState(false);
  const help = GAME_HELP[slug];

  const openHelp = useCallback(() => {
    onHelp?.();
    setHelpOpen(true);
  }, [onHelp]);

  useEffect(() => {
    if (!help) return undefined;
    // while the sheet is open it swallows the game's keys (they listen on window too)
    const onKey = (e) => {
      const typing = /input|textarea/i.test(e.target?.tagName || "");
      if (helpOpen) {
        if (e.key === "Escape" || e.key === "i" || e.key === "I") {
          e.preventDefault();
          setHelpOpen(false);
        }
        if (e.key !== "Tab" && e.key !== "Enter") e.stopImmediatePropagation();
        if (e.code === "Space" && e.target === document.body) e.preventDefault();
      } else if (!typing && !e.metaKey && !e.ctrlKey && (e.key === "i" || e.key === "I" || e.key === "?")) {
        e.preventDefault();
        e.stopImmediatePropagation();
        openHelp();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [help, helpOpen, openHelp]);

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
            {help && (
              <button
                type="button"
                onClick={openHelp}
                aria-label="How to play"
                title="How to play (i)"
                className="flex items-center gap-1 border border-ink px-2 py-0.5 hover:bg-ink hover:text-paper transition-colors cursor-pointer"
                data-testid="game-help"
              >
                <Info size={11} />
                <span className="hidden sm:inline">How to play</span>
              </button>
            )}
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
      <HelpSheet open={helpOpen} onClose={() => setHelpOpen(false)} title={title} kicker={kicker} help={help} />
    </div>
  );
}
