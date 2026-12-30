import { useState } from "react";
import { ChevronDown } from "lucide-react";

/* Phones only: a tap-to-open fold. The head is always shown; the body is hidden on
   phones until opened. From sm up the body is always shown and the head is just a
   heading (no chevron, not clickable), so the desktop newspaper is unchanged. */
export default function PhoneFold({ head, children, defaultOpen = false, className = "", headClassName = "", bodyClassName = "", chevronClassName = "", testid }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className={className} data-testid={testid}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className={`w-full text-left flex items-start justify-between gap-3 cursor-pointer sm:cursor-auto sm:pointer-events-none ${headClassName}`}
      >
        <span className="min-w-0 flex-1 block">{head}</span>
        <ChevronDown
          size={16}
          aria-hidden="true"
          className={`sm:hidden shrink-0 mt-0.5 text-azure transition-transform duration-300 ${open ? "rotate-180" : ""} ${chevronClassName}`}
        />
      </button>
      <div className={`${open ? "fold-in" : "max-sm:hidden"} ${bodyClassName}`}>{children}</div>
    </div>
  );
}
