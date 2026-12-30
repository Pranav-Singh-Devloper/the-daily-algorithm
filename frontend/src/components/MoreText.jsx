import { useState } from "react";
import { Rich } from "@/components/Rich";

/* Phones only: long copy shows its first few lines with a "Read more" toggle, so a
   recruiter scrolling on a phone sees every heading before every paragraph. From sm up
   the text is shown in full and the toggle is hidden. `lines` is 3–6. */
const CLAMP = { 3: "max-sm:line-clamp-3", 4: "max-sm:line-clamp-4", 5: "max-sm:line-clamp-5", 6: "max-sm:line-clamp-6" };

export default function MoreText({ text, className = "", lines = 4 }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <Rich text={text} className={`${className} ${open ? "" : CLAMP[lines] || CLAMP[4]}`} />
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="sm:hidden mt-1.5 font-kicker font-bold uppercase tracking-[0.2em] text-[10px] text-azure border-b border-azure cursor-pointer"
      >
        {open ? "Show less ↑" : "Read more ↓"}
      </button>
    </div>
  );
}
