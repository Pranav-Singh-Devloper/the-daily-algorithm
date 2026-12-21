// The bansuri: a bamboo flute with silk bindings and a hanging tassel, drawn in
// currentColor line art so it sits in the monochrome page.

const HOLES = [118, 133, 148, 163, 178, 193];

export default function Bansuri({ className = "", style }) {
  return (
    <svg viewBox="0 0 240 64" className={className} style={style} aria-hidden="true" fill="none">
      <rect x="4" y="14" width="224" height="12" rx="6" stroke="currentColor" strokeWidth="1.4" />
      {/* node rings of the bamboo */}
      <path d="M76 14 V26 M206 14 V26" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1" />
      {/* silk bindings */}
      {[14, 20, 26, 212, 218].map((x) => (
        <rect key={x} x={x} y="13" width="3" height="14" fill="currentColor" fillOpacity="0.55" />
      ))}
      {/* embouchure + finger holes */}
      <ellipse cx="46" cy="20" rx="3.2" ry="2.4" fill="currentColor" />
      {HOLES.map((x) => (
        <circle key={x} cx={x} cy="20" r="2.4" fill="currentColor" />
      ))}
      {/* tassel */}
      <path d="M215 26 C214 34 210 38 212 44" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="212" cy="45.5" r="2.4" fill="currentColor" />
      <path
        d="M209 48 L206 62 M211 48 L209.5 62 M213 48 L213 62 M215 48 L216.5 62 M217 48 L220 62"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
      />
    </svg>
  );
}
