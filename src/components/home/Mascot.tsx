/**
 * The TinkerGram robot (the same character as "Free to join"), without its sign, with two free arms so it
 * can wave and point. Its arms are animated by the parent (.mascot-* classes in globals.css).
 */
const NIGHT = "#1D1E4A";
const INDIGO = "#3F408C";
const SUN = "#FED700";
const WHITE = "#FFFFFF";

export function Mascot({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="30 54 150 174" className={className} aria-hidden xmlns="http://www.w3.org/2000/svg" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="111" cy="223" rx="44" ry="5" fill={NIGHT} opacity="0.25" />
      <rect x="92" y="196" width="11" height="22" rx="3" fill={NIGHT} />
      <rect x="119" y="196" width="11" height="22" rx="3" fill={NIGHT} />
      <rect x="84" y="213" width="23" height="10" rx="5" fill={NIGHT} />
      <rect x="115" y="213" width="23" height="10" rx="5" fill={NIGHT} />

      <rect x="72" y="134" width="78" height="68" rx="12" fill={WHITE} stroke={NIGHT} strokeWidth="4" />
      <path d="M84 146 H104" stroke={NIGHT} strokeWidth="3" opacity="0.35" />
      <circle cx="111" cy="174" r="11" fill={SUN} stroke={NIGHT} strokeWidth="3.5" />
      <path d="M111 174 L117 168" stroke={NIGHT} strokeWidth="3" />
      <circle cx="137" cy="190" r="3" fill={INDIGO} />

      {/* right arm: points */}
      <g className="mascot-point">
        <path d="M148 154 Q162 160 166 174" stroke={NIGHT} strokeWidth="8" fill="none" />
        <circle cx="167" cy="178" r="7.5" fill={WHITE} stroke={NIGHT} strokeWidth="3.5" />
      </g>
      {/* left arm: waves */}
      <g className="mascot-wave">
        <path d="M74 154 Q60 160 56 174" stroke={NIGHT} strokeWidth="8" fill="none" />
        <circle cx="55" cy="178" r="7.5" fill={WHITE} stroke={NIGHT} strokeWidth="3.5" />
      </g>

      <path d="M111 88 V70" stroke={NIGHT} strokeWidth="4" />
      <circle cx="111" cy="65" r="6.5" fill={SUN} stroke={NIGHT} strokeWidth="3.5" className="ftj-bulb" />
      <rect x="77" y="86" width="68" height="52" rx="14" fill={WHITE} stroke={NIGHT} strokeWidth="4" />
      <rect x="86" y="95" width="50" height="34" rx="9" fill={INDIGO} />
      <g className="ftj-eyes">
        <rect x="98" y="103" width="8" height="12" rx="4" fill={SUN} />
        <rect x="117" y="103" width="8" height="12" rx="4" fill={SUN} />
      </g>
      <path d="M101 120 Q111 127 121 120" stroke={SUN} strokeWidth="3.5" fill="none" />
    </svg>
  );
}
