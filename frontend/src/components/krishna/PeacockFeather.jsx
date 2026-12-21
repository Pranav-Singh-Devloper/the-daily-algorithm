import { FEATHER_PATHS } from "@/components/krishna/featherArt";

// Mor pankh, the feather Krishna wears in his crown, printed like an engraving:
// every stroke is the current text colour at a different strength, and only the
// eye of the feather takes the paper's azure. Follows the Day/Evening themes.
const INK = { ink: 1, ink2: 0.85, eye: 0.92, barb: 0.55, barb2: 0.45, wisp: 0.5, wisp2: 0.35 };

export default function PeacockFeather({ className = "", title }) {
  return (
    <svg
      viewBox="1226 -1011 4484 10309"
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      fillRule="evenodd"
      clipRule="evenodd"
    >
      {title && <title>{title}</title>}
      <g transform="rotate(-45 3846 3846)">
        {FEATHER_PATHS.map(([layer, d], i) =>
          layer === "pupil" ? (
            <path key={i} d={d} fill="var(--azure)" />
          ) : (
            <path key={i} d={d} fill="currentColor" fillOpacity={INK[layer]} />
          )
        )}
      </g>
    </svg>
  );
}
