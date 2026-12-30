import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import HelpIcon from "@/components/games/HelpIcons";

const EASE = [0.22, 1, 0.36, 1];

const Heading = ({ children }) => (
  <div className="flex items-center gap-3 mt-6 mb-3">
    <h3 className="font-kicker font-bold uppercase tracking-[0.3em] text-[10px] sm:text-xs text-azure whitespace-nowrap">{children}</h3>
    <span className="h-px flex-1 bg-rule-light" />
  </div>
);

/* "How to play": the story, the controls, every element with its drawing, and tips.
   Copy comes from GAME_HELP in content.js; drawings from HelpIcons. */
export default function HelpSheet({ open, onClose, title, kicker, help }) {
  const closeRef = useRef(null);

  useEffect(() => {
    if (open) closeRef.current?.focus();
  }, [open]);

  return (
    <AnimatePresence>
      {open && help && (
        <motion.div
          className="fixed inset-0 z-[200] flex items-center justify-center p-3 sm:p-6"
          style={{ background: "rgba(12, 12, 12, 0.5)" }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onPointerDown={(e) => e.target === e.currentTarget && onClose()}
          data-testid="help-sheet"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="help-title"
            className="relative w-full max-w-2xl max-h-[88dvh] overflow-y-auto overscroll-contain bg-card text-ink border-2 border-ink shadow-[8px_8px_0_0_var(--ink)]"
            initial={{ y: 24, opacity: 0, rotate: -0.6 }}
            animate={{ y: 0, opacity: 1, rotate: 0 }}
            exit={{ y: 16, opacity: 0 }}
            transition={{ duration: 0.35, ease: EASE }}
            data-lenis-prevent
          >
            <div className="sticky top-0 z-10 bg-card px-5 sm:px-7 pt-4 pb-3 border-b-2 border-ink">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="font-mono-np text-[9px] uppercase tracking-[0.3em] text-ink-soft">{kicker} · How to play</p>
                  <h2 id="help-title" className="font-masthead font-black uppercase tracking-tight leading-none text-2xl sm:text-4xl mt-1">
                    {title}
                  </h2>
                </div>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Close how to play"
                  className="shrink-0 border border-ink p-1.5 hover:bg-ink hover:text-paper transition-colors cursor-pointer"
                  data-testid="help-close"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            <div className="px-5 sm:px-7 pb-6">
              <p className="font-body italic text-[15px] sm:text-base leading-snug mt-4">
                {help.story}
              </p>

              <Heading>Controls</Heading>
              <ul className="space-y-2">
                {help.controls.map(([keys, what]) => (
                  <li key={keys} className="flex items-baseline gap-3">
                    <span className="shrink-0 w-[42%] sm:w-44 flex flex-wrap gap-1">
                      {keys.split(" · ").map((k) => (
                        <kbd
                          key={k}
                          className="font-mono-np text-[10px] uppercase tracking-wider border border-ink border-b-[3px] px-1.5 py-0.5 bg-paper leading-none"
                        >
                          {k}
                        </kbd>
                      ))}
                    </span>
                    <span className="font-body text-sm leading-snug">{what}</span>
                  </li>
                ))}
              </ul>

              <Heading>Who&apos;s who</Heading>
              <ul className="grid sm:grid-cols-2 gap-x-6 gap-y-3">
                {help.elements.map(([id, name, text]) => (
                  <li key={id + name} className="flex gap-3 items-start" data-testid={`help-el-${id}`}>
                    <span className="shrink-0 w-12 h-12 border border-rule-light bg-paper flex items-center justify-center p-0.5">
                      <HelpIcon id={id} className="w-11 h-11" />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-kicker font-bold uppercase tracking-[0.12em] text-[11px] sm:text-xs leading-tight">{name}</span>
                      <span className="block font-body text-[13px] sm:text-sm leading-snug mt-0.5">{text}</span>
                    </span>
                  </li>
                ))}
              </ul>

              <Heading>Tips from the desk</Heading>
              <ul className="space-y-1.5">
                {help.tips.map((t) => (
                  <li key={t} className="font-body text-sm leading-snug flex gap-2">
                    <span className="text-azure">✦</span>
                    <span>{t}</span>
                  </li>
                ))}
              </ul>

              <div className="text-center mt-6">
                <button
                  type="button"
                  onClick={onClose}
                  className="font-kicker font-bold uppercase tracking-[0.22em] text-[11px] px-5 py-2.5 border border-azure bg-azure text-paper hover:bg-ink hover:border-ink transition-colors cursor-pointer"
                >
                  Got it, back to the game
                </button>
                <p className="hidden [@media(hover:hover)]:block font-mono-np text-[9px] uppercase tracking-widest text-ink-soft mt-2">Press i any time to open this · Esc to close</p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
