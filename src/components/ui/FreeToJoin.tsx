/**
 * The TinkerGram mascot, exactly as on the live site (tinkergram.org, `site` 37cb140): a small tinkerer robot, built from the same thick-outlined shapes as the blueprint
 * drawings, holding up a hand-lettered yellow sign and waving. Works on white, indigo and night.
 * Motion (globals.css, .ftj-*): the sign sways on its pole, the free arm waves, the eyes blink now and then.
 * All of it stops for prefers-reduced-motion.
 * Transparent: no background shape, so it can walk over any drawing (HeroScene).
 */
const NIGHT = "#1D1E4A";
const INDIGO = "#3F408C";
const SUN = "#FED700";
const WHITE = "#FFFFFF";

export function FreeToJoin({ className = "", label = "TinkerGram mascot holding a Free to join sign" }: { className?: string; label?: string }) {
  return (
    <svg
      viewBox="0 0 220 240"
      className={className}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
      xmlns="http://www.w3.org/2000/svg"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* ground shadow */}
      <ellipse cx="112" cy="229" rx="56" ry="6" fill={NIGHT} opacity="0.28" />

      {/* sign on its pole: sways from the hand */}
      <g className="ftj-sign">
        <path d="M164 62 V196" stroke={NIGHT} strokeWidth="6" />
        <g transform="rotate(-6 166 36)">
          <rect x="116" y="6" width="100" height="62" rx="6" fill={SUN} stroke={NIGHT} strokeWidth="4" />
          <rect x="124" y="1" width="26" height="11" fill={WHITE} stroke={NIGHT} strokeWidth="2" opacity="0.95" transform="rotate(-8 137 6)" />
          <text x="166" y="40" textAnchor="middle" fill={NIGHT} className="font-display" fontSize="31" fontWeight="700" letterSpacing="0.5">
            FREE
          </text>
          <text x="166" y="58" textAnchor="middle" fill={INDIGO} className="font-mono" fontSize="12" fontWeight="700" letterSpacing="2.5">
            TO JOIN
          </text>
          <circle cx="164" cy="64" r="3" fill={NIGHT} />
        </g>
      </g>

      {/* legs and feet */}
      <rect x="92" y="196" width="11" height="22" rx="3" fill={NIGHT} />
      <rect x="119" y="196" width="11" height="22" rx="3" fill={NIGHT} />
      <rect x="84" y="213" width="23" height="10" rx="5" fill={NIGHT} />
      <rect x="115" y="213" width="23" height="10" rx="5" fill={NIGHT} />

      {/* body: a cardboard box with a dial */}
      <rect x="72" y="134" width="78" height="68" rx="12" fill={WHITE} stroke={NIGHT} strokeWidth="4" />
      <path d="M84 146 H104" stroke={NIGHT} strokeWidth="3" opacity="0.35" />
      <circle cx="111" cy="174" r="11" fill={SUN} stroke={NIGHT} strokeWidth="3.5" />
      <path d="M111 174 L117 168" stroke={NIGHT} strokeWidth="3" />
      <circle cx="137" cy="190" r="3" fill={INDIGO} />

      {/* arm holding the pole */}
      <path d="M148 156 Q158 158 164 150" stroke={NIGHT} strokeWidth="8" fill="none" />
      <circle cx="164" cy="150" r="7.5" fill={WHITE} stroke={NIGHT} strokeWidth="3.5" />

      {/* waving arm */}
      <g className="ftj-wave">
        <path d="M74 156 Q58 150 52 132" stroke={NIGHT} strokeWidth="8" fill="none" />
        <circle cx="51" cy="128" r="7.5" fill={WHITE} stroke={NIGHT} strokeWidth="3.5" />
        <path d="M36 118 l-6 -5 M34 132 h-8 M40 106 l-3 -7" stroke={SUN} strokeWidth="3.5" />
      </g>

      {/* head with a screen face */}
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
