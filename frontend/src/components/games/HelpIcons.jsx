import PeacockFeather from "@/components/krishna/PeacockFeather";

/* Little ink drawings for the "How to play" sheets, one per game element. 48×48, the
   paper's ink with the one azure accent, so they follow Day/Evening like everything else. */
const CARD = "hsl(var(--card))";
const AZ = "var(--azure)";
const INK = "currentColor";
const BLUSH = "#e7b9b0";

const Eye = ({ x, y, r = 1.6 }) => <circle cx={x} cy={y} r={r} fill={INK} stroke="none" />;
const Smile = ({ x, y }) => <path d={`M${x - 2} ${y} q2 2 4 0`} fill="none" />;
const Zs = ({ x, y }) => (
  <g fill={INK} stroke="none" style={{ font: '700 7px "Barlow Condensed", sans-serif' }}>
    <text x={x} y={y}>z</text>
    <text x={x + 4} y={y - 5} fontSize="5">z</text>
  </g>
);

function CalfShape({ sleepy = false }) {
  return (
    <g>
      <path d="M11 30 q-5 -3 -3 -8" fill="none" />
      {!sleepy && <path d="M14 34 v7 M19 34 v7 M28 34 v7 M33 34 v7" strokeWidth="2.6" />}
      <ellipse cx="22" cy={sleepy ? 33 : 29} rx="13" ry={sleepy ? 7 : 8} fill={CARD} />
      <ellipse cx="18" cy={sleepy ? 31 : 27} rx="4" ry="3" fill={INK} stroke="none" />
      <ellipse cx="34" cy="19" rx="4" ry="2" fill={CARD} transform="rotate(25 34 19)" />
      <circle cx="36" cy={sleepy ? 26 : 21} r="8" fill={CARD} />
      <ellipse cx="38" cy={sleepy ? 30 : 25} rx="5" ry="3.2" fill="var(--paper-2)" />
      {sleepy ? (
        <path d="M31.5 24 q1.5 1.4 3 0 M37 24 q1.5 1.4 3 0" fill="none" />
      ) : (
        <>
          <Eye x={33} y={19} />
          <Eye x={39} y={19} />
        </>
      )}
      <circle cx="31" cy={sleepy ? 27 : 22.5} r="1.4" fill={BLUSH} stroke="none" />
      <circle cx="35" cy={sleepy ? 35 : 30} r="1.8" fill={AZ} />
      {sleepy && <Zs x={41} y={13} />}
    </g>
  );
}

function Govinda({ x = 24, y = 24, s = 1, face = "happy" }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-4 8 v9 M4 8 v9" strokeWidth="2.4" />
      <rect x="-6" y="-1" width="12" height="11" rx="3" fill={CARD} />
      <circle cx="0" cy="-7" r="6.5" fill={CARD} />
      <path d="M-6.3 -9.5 H6.3" stroke={AZ} strokeWidth="2.6" />
      {face === "worried" ? (
        <>
          <Eye x={-2.3} y={-6} r={1.2} />
          <Eye x={2.3} y={-6} r={1.2} />
          <path d="M-2 -2.2 q2 -1.6 4 0" fill="none" strokeWidth="1.3" />
        </>
      ) : (
        <>
          <path d="M-3.4 -6 q1.2 -1.2 2.4 0 M1 -6 q1.2 -1.2 2.4 0" fill="none" strokeWidth="1.3" />
          <path d="M-2 -3 q2 2 4 0" fill="none" strokeWidth="1.3" />
        </>
      )}
    </g>
  );
}

const ICONS = {
  /* ---- Paper Plane Post ---- */
  plane: (
    <g>
      <path d="M8 22 q-4 4 -2 9" fill="none" strokeDasharray="2 3" />
      <path d="M42 22 L8 13 L25 22 Z" fill={CARD} />
      <path d="M42 22 L25 22 L28 34 Z" fill="var(--paper-2)" />
      <path d="M42 22 L8 31 L25 22 Z" fill={CARD} />
      <Eye x={33} y={25} r={1.3} />
      <Smile x={31} y={28} />
    </g>
  ),
  column: (
    <g>
      <rect x="15" y="5" width="18" height="38" fill={CARD} />
      <rect x="18" y="9" width="12" height="3" fill={INK} stroke="none" />
      <path d="M18 17 h12 M18 21 h10 M18 25 h12 M18 29 h8 M18 33 h12 M18 37 h9" stroke="var(--rule-light)" strokeWidth="1.6" />
    </g>
  ),
  token: <path d="M24 7 C26 18 30 22 41 24 C30 26 26 30 24 41 C22 30 18 26 7 24 C18 22 22 18 24 7 Z" fill={AZ} stroke="none" />,
  extra: (
    <g>
      <rect x="8" y="9" width="32" height="30" fill={CARD} />
      <text x="24" y="20" textAnchor="middle" fill={AZ} stroke="none" style={{ font: '800 9px "Barlow Condensed", sans-serif', letterSpacing: "0.1em" }}>
        EXTRA
      </text>
      <path d="M12 24 h24 M12 28 h20 M12 32 h24" stroke="var(--rule-light)" strokeWidth="1.6" />
    </g>
  ),
  blot: (
    <g>
      <path d="M24 9 c7 0 8 6 13 7 c5 2 3 9 1 12 c-2 4 2 8 -3 10 c-5 2 -7 -2 -11 1 c-4 2 -9 -1 -9 -5 c0 -4 -5 -5 -4 -10 c1 -5 5 -5 6 -9 c1 -4 4 -6 7 -6 Z" fill={INK} stroke="none" />
      <circle cx="19" cy="23" r="4" fill="#fff" stroke="none" />
      <circle cx="29" cy="23" r="4" fill="#fff" stroke="none" />
      <circle cx="20" cy="24" r="1.8" fill="#121212" stroke="none" />
      <circle cx="28" cy="22" r="1.8" fill="#121212" stroke="none" />
    </g>
  ),
  gust: (
    <g fill="none">
      <path d="M6 16 h24 a5 5 0 1 0 -5 -5" />
      <path d="M6 25 h32 a5 5 0 1 1 -5 5" />
      <path d="M10 34 h14 a4 4 0 1 1 -4 4" stroke={AZ} />
    </g>
  ),
  sway: (
    <g>
      <rect x="9" y="6" width="11" height="15" fill={CARD} transform="rotate(-6 14 14)" />
      <rect x="9" y="30" width="11" height="14" fill={CARD} transform="rotate(-6 14 37)" />
      <path d="M30 14 v20 M26 18 l4 -4 l4 4 M26 30 l4 4 l4 -4" fill="none" stroke={AZ} />
    </g>
  ),

  /* ---- Lost & Found ---- */
  calf: <CalfShape />,
  sleepy: <CalfShape sleepy />,
  flute: (
    <g>
      <circle cx="24" cy="24" r="19" fill={AZ} fillOpacity="0.08" stroke={AZ} strokeDasharray="3 4" />
      <g transform="rotate(-24 24 24)">
        <rect x="9" y="21.5" width="30" height="5" rx="2.5" fill={CARD} />
        {[20, 23.5, 27, 30.5, 34].map((x) => (
          <circle key={x} cx={x} cy="24" r="0.9" fill={INK} stroke="none" />
        ))}
        <rect x="36" y="21.5" width="2" height="5" fill={AZ} stroke="none" />
      </g>
    </g>
  ),
  barn: (
    <g>
      <rect x="7" y="22" width="34" height="20" fill="var(--paper-2)" strokeDasharray="3 2" />
      <path d="M12 22 L24 9 L36 22 Z" fill={INK} />
      <rect x="15" y="22" width="18" height="11" fill={CARD} />
      <rect x="21" y="25" width="6" height="8" fill="var(--paper-2)" />
      <text x="24" y="7" textAnchor="middle" fill={AZ} stroke="none" style={{ font: '800 6px "Barlow Condensed", sans-serif' }}>
        HOME
      </text>
    </g>
  ),
  sun: (
    <g>
      <path d="M5 38 h38" stroke="var(--rule-light)" />
      <path d="M5 38 h20" stroke={AZ} strokeWidth="2.4" />
      <circle cx="25" cy="20" r="6" fill={CARD} />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
        <path key={a} d="M25 10 v-3" transform={`rotate(${a} 25 20)`} />
      ))}
    </g>
  ),
  fence: (
    <g>
      <path d="M6 20 h36 M6 30 h36" />
      {[9, 24, 39].map((x) => (
        <rect key={x} x={x - 3} y="14" width="6" height="22" fill={CARD} />
      ))}
    </g>
  ),
  puddle: (
    <g>
      <ellipse cx="24" cy="26" rx="17" ry="11" fill={AZ} fillOpacity="0.22" stroke={AZ} />
      <ellipse cx="20" cy="26" rx="5" ry="3" fill="none" stroke={AZ} strokeOpacity="0.6" />
    </g>
  ),
  butterfly: (
    <g>
      <ellipse cx="17" cy="20" rx="7" ry="9" fill={CARD} transform="rotate(-25 17 20)" />
      <ellipse cx="31" cy="20" rx="7" ry="9" fill={CARD} transform="rotate(25 31 20)" />
      <ellipse cx="18" cy="31" rx="5" ry="6" fill={CARD} transform="rotate(25 18 31)" />
      <ellipse cx="30" cy="31" rx="5" ry="6" fill={CARD} transform="rotate(-25 30 31)" />
      <circle cx="16" cy="19" r="2" fill={AZ} stroke="none" />
      <circle cx="32" cy="19" r="2" fill={AZ} stroke="none" />
      <path d="M24 14 v22" strokeWidth="2.6" />
    </g>
  ),
  hay: (
    <g>
      <path d="M8 36 Q7 16 24 13 Q41 16 40 36 Z" fill="var(--paper-2)" />
      <path d="M14 35 q0 -10 2 -17 M19 35 q0 -12 1 -19 M24 35 v-20 M29 35 q0 -12 -1 -19 M34 35 q0 -10 -2 -17" stroke="var(--ink-soft)" strokeWidth="1.2" fill="none" />
      <path d="M9 27 Q24 31 39 27" stroke={AZ} strokeWidth="2.6" fill="none" />
    </g>
  ),
  river: (
    <g>
      <rect x="4" y="16" width="40" height="16" fill={AZ} fillOpacity="0.2" stroke="none" />
      <path d="M4 16 h40 M4 32 h40" />
      <path d="M7 24 q2 -2 4 0 q2 2 4 0 M33 22 q2 -2 4 0 q2 2 4 0" stroke={AZ} fill="none" />
      <rect x="18" y="13" width="12" height="22" fill={CARD} />
      <path d="M18 18 h12 M18 22 h12 M18 26 h12 M18 30 h12" stroke="var(--rule-light)" />
    </g>
  ),
  crow: (
    <g fill={INK} stroke="none">
      <path d="M22 24 Q16 10 6 8 Q14 18 18 26 Z" />
      <ellipse cx="24" cy="27" rx="11" ry="5.5" />
      <circle cx="35" cy="24" r="4.6" />
      <path d="M14 27 L5 24 L5 31 Z" />
      <path d="M38 23 L45 25 L38 26 Z" fill="var(--ink-soft)" />
      <circle cx="36" cy="22.8" r="1.1" fill="#fff" />
      <ellipse cx="24" cy="42" rx="10" ry="2" fillOpacity="0.2" />
    </g>
  ),
  pup: (
    <g>
      <path d="M11 30 q-6 -4 -3 -11" fill="none" strokeWidth="2.4" />
      <path d="M15 35 v6 M21 35 v6 M28 35 v6 M33 35 v6" strokeWidth="2.6" />
      <ellipse cx="23" cy="31" rx="12" ry="6.5" fill={CARD} />
      <ellipse cx="20" cy="27.5" rx="5" ry="3" fill="var(--ink-soft)" stroke="none" />
      <circle cx="34" cy="20" r="7.5" fill={CARD} />
      <ellipse cx="28.5" cy="21" rx="2.4" ry="4.6" fill={INK} stroke="none" transform="rotate(15 28.5 21)" />
      <ellipse cx="39.5" cy="21" rx="2.4" ry="4.6" fill={INK} stroke="none" transform="rotate(-15 39.5 21)" />
      <Eye x={32} y={19} r={1.3} />
      <Eye x={36.5} y={19} r={1.3} />
      <ellipse cx="36" cy="23.5" rx="3.6" ry="2.4" fill="var(--paper-2)" />
      <ellipse cx="37.5" cy="22.6" rx="1.3" ry="1" fill={INK} stroke="none" />
      <path d="M29 26 q5 3 10 0" stroke={AZ} strokeWidth="2.4" fill="none" />
    </g>
  ),
  storm: (
    <g>
      <path d="M14 40 l-2 5 M22 40 l-2 5 M30 40 l-2 5 M38 40 l-2 5" stroke={AZ} />
      <path d="M26 30 l-4 6 h5 l-4 6" stroke={AZ} strokeWidth="2.2" fill="none" />
      <path d="M12 32 a7 7 0 0 1 1 -14 a10 10 0 0 1 19 -3 a8 8 0 0 1 5 17 Z" fill={CARD} />
      <Eye x={20} y={24} r={1.3} />
      <Eye x={28} y={24} r={1.3} />
      <path d="M17 20 l5 2 M31 20 l-5 2 M21 29 q3 -2 6 0" fill="none" strokeWidth="1.4" />
    </g>
  ),
  chain: (
    <g stroke="none">
      <path d="M16 30 C6 23 8 14 14 15 C15.5 15 16 16.5 16 17 C16 16.5 16.5 15 18 15 C24 14 26 23 16 30 Z" fill={AZ} />
      <path d="M31 36 C21 29 23 20 29 21 C30.5 21 31 22.5 31 23 C31 22.5 31.5 21 33 21 C39 20 41 29 31 36 Z" fill={AZ} fillOpacity="0.6" />
      <text x="36" y="14" textAnchor="middle" fill={INK} style={{ font: '800 10px "Barlow Condensed", sans-serif' }}>
        ×2
      </text>
    </g>
  ),
  stars: (
    <text x="24" y="30" textAnchor="middle" fill={AZ} stroke="none" style={{ font: "700 14px serif", letterSpacing: "1px" }}>
      ★★★
    </text>
  ),

  /* ---- Matki Phod ---- */
  swing: (
    <g>
      <path d="M8 8 Q24 2 40 8" fill="none" strokeDasharray="2 3" stroke="var(--ink-soft)" />
      <path d="M24 2 L30 20" />
      <Govinda x={31} y={30} s={0.8} />
    </g>
  ),
  perfect: (
    <g>
      <Govinda x={24} y={17} s={0.75} />
      <Govinda x={24} y={36} s={0.75} />
      <path d="M38 8 l1.4 3 l3 1.4 l-3 1.4 l-1.4 3 l-1.4 -3 l-3 -1.4 l3 -1.4 Z" fill={AZ} stroke="none" />
    </g>
  ),
  govinda: (
    <g>
      <Govinda x={29} y={17} s={0.75} face="worried" />
      <Govinda x={22} y={36} s={0.75} />
      <path d="M38 30 l4 -2 M38 34 l5 0" stroke={AZ} />
    </g>
  ),
  lives: (
    <g>
      {[11, 24, 37].map((x, i) => (
        <g key={x} opacity={i === 2 ? 0.3 : 1}>
          <circle cx={x} cy="24" r="6" fill={CARD} />
          <path d={`M${x - 6} 21.5 H${x + 6}`} stroke={AZ} strokeWidth="2.4" />
          <path d={`M${x - 2} 26.5 q2 1.6 4 0`} fill="none" strokeWidth="1.2" />
        </g>
      ))}
    </g>
  ),
  lean: (
    <g>
      <g transform="rotate(14 24 44)">
        <Govinda x={24} y={14} s={0.62} face="worried" />
        <Govinda x={24} y={29} s={0.62} face="worried" />
      </g>
      <path d="M10 44 h28" stroke="var(--rule-light)" />
      <path d="M40 10 q4 4 2 9" stroke={AZ} fill="none" />
    </g>
  ),
  matki: (
    <g>
      <path d="M4 6 Q24 14 44 6" fill="none" />
      <path d="M24 10 v6" />
      <path d="M16 24 q0 -8 8 -8 q8 0 8 8 q0 10 -8 12 q-8 -2 -8 -12 Z" fill={CARD} />
      <path d="M18 19 h12" strokeWidth="2.4" />
      <path d="M16.5 26 Q24 29 31.5 26" stroke={AZ} strokeWidth="2.2" fill="none" />
      <path d="M21 40 q3 3 6 0" fill="var(--paper-2)" />
    </g>
  ),
};

export default function HelpIcon({ id, className = "" }) {
  if (id === "feather") {
    return (
      <span className={`inline-flex items-center justify-center ${className}`}>
        <PeacockFeather className="h-full w-auto" />
      </span>
    );
  }
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONS[id] || null}
    </svg>
  );
}
