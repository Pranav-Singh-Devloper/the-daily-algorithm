import { useCallback, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Info, RotateCcw, Volume2, VolumeX } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";
import HelpSheet from "@/components/games/HelpSheet";
import { GAME_HELP } from "@/data/content";
import { sfx } from "@/game/sfx";

/* The newspaper frame every arcade game sits in: back to the Arcade, title, how to play
   (ⓘ or the i key; pauses the game through onHelp), sound, edition. */
const SIDEWAYS = "(pointer: coarse) and (orientation: landscape) and (max-height: 500px)";

export default function GameShell({ kicker, title, hint, children, testid, slug, onHelp, upright = false }) {
  const gamesPage = useLocation().state?.gamesPage || "/games";
  const [muted, setMuted] = useState(sfx.isMuted());
  const [helpOpen, setHelpOpen] = useState(false);
  const help = GAME_HELP[slug];

  // a phone held sideways leaves too little height for the tall games: ask to turn it
  const [sideways, setSideways] = useState(() => upright && !!window.matchMedia?.(SIDEWAYS).matches);
  useEffect(() => {
    if (!upright || !window.matchMedia) return undefined;
    const mq = window.matchMedia(SIDEWAYS);
    const on = () => setSideways(mq.matches);
    mq.addEventListener?.("change", on);
    return () => mq.removeEventListener?.("change", on);
  }, [upright]);
  useEffect(() => {
    if (sideways) onHelp?.(); // pause
  }, [sideways, onHelp]);

  // no rubber-band bounce or pull-to-refresh while a game is on screen
  useEffect(() => {
    const els = [document.documentElement, document.body];
    const prev = els.map((el) => el.style.overscrollBehavior);
    els.forEach((el) => (el.style.overscrollBehavior = "none"));
    return () => els.forEach((el, i) => (el.style.overscrollBehavior = prev[i]));
  }, []);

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
            to={gamesPage}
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
      {sideways && (
        <div className="fixed inset-0 z-[210] bg-paper flex flex-col items-center justify-center gap-3 px-6 text-center" data-testid="turn-upright">
          <RotateCcw size={28} className="text-azure" />
          <p className="font-masthead font-black uppercase text-2xl leading-none">Turn your phone upright</p>
          <p className="font-body italic text-sm text-ink-soft max-w-xs">{title} is a tall game: it plays best held the long way. It&apos;s paused until then.</p>
        </div>
      )}
      <HelpSheet open={helpOpen} onClose={() => setHelpOpen(false)} title={title} kicker={kicker} help={help} />
    </div>
  );
}
