/**
 * The TinkerGram mascot: the little cardboard tinkerer robot with its FREE TO JOIN sign, redrawn for the
 * "idea zine" style: 4px black outlines, flat fills, a hard offset shadow, no gradients.
 * Same character as before (box body with a dial, screen face, bulb antenna, the sign on a pole, a waving
 * arm). Motion (globals.css, .ftj-*): the sign sways, the free arm waves, the eyes blink. Still for reduced motion.
 */
const INK = "#111111";
const INDIGO = "#3F408C";
const SUN = "#FED700";
const WHITE = "#FFFFFF";
const KRAFT = "#E8C39A";

export function FreeToJoin({ className = "", label = "TinkerGram mascot holding a Free to join sign" }: { className?: string; label?: string }) {
  return (
    <svg viewBox="0 0 220 240" className={className} {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })} xmlns="http://www.w3.org/2000/svg" strokeLinecap="round" strokeLinejoin="round">
      {/* hard ground shadow */}
      <rect x="66" y="224" width="96" height="9" fill={INK} />

      {/* sign on its pole: sways from the hand */}
      <g className="ftj-sign">
        <path d="M164 62 V196" stroke={INK} strokeWidth="7" />
        <g transform="rotate(-6 166 36)">
          <rect x="121" y="11" width="100" height="62" fill={INK} />
          <rect x="114" y="4" width="100" height="62" fill={SUN} stroke={INK} strokeWidth="4" />
          <rect x="122" y="-1" width="28" height="12" fill={WHITE} stroke={INK} strokeWidth="2.5" transform="rotate(-8 136 5)" />
          <text x="164" y="39" textAnchor="middle" fill={INK} className="font-display" fontSize="30" fontWeight="900" style={{ fontStretch: "118%" }}>
            FREE
          </text>
          <text x="164" y="57" textAnchor="middle" fill={INK} className="font-display" fontSize="13" fontWeight="800" letterSpacing="1.5" style={{ fontStretch: "110%" }}>
            TO JOIN
          </text>
        </g>
      </g>

      {/* legs and feet */}
      <rect x="92" y="196" width="12" height="22" fill={INK} />
      <rect x="119" y="196" width="12" height="22" fill={INK} />
      <rect x="82" y="212" width="26" height="11" fill={INK} />
      <rect x="114" y="212" width="26" height="11" fill={INK} />

      {/* body: a cardboard box with a dial */}
      <rect x="77" y="139" width="78" height="68" fill={INK} />
      <rect x="72" y="134" width="78" height="68" fill={KRAFT} stroke={INK} strokeWidth="4" />
      <path d="M72 150 H150" stroke={INK} strokeWidth="3" />
      <path d="M100 134 V150" stroke={INK} strokeWidth="3" />
      <circle cx="111" cy="176" r="12" fill={SUN} stroke={INK} strokeWidth="4" />
      <path d="M111 176 L118 169" stroke={INK} strokeWidth="3.5" />
      <rect x="132" y="186" width="9" height="9" fill={INDIGO} stroke={INK} strokeWidth="2.5" />

      {/* arm holding the pole */}
      <path d="M148 158 Q158 160 164 150" stroke={INK} strokeWidth="9" fill="none" />
      <circle cx="164" cy="150" r="8" fill={WHITE} stroke={INK} strokeWidth="4" />

      {/* waving arm */}
      <g className="ftj-wave">
        <path d="M74 158 Q58 152 52 132" stroke={INK} strokeWidth="9" fill="none" />
        <circle cx="51" cy="128" r="8" fill={WHITE} stroke={INK} strokeWidth="4" />
        <path d="M35 117 l-7 -5 M33 132 h-9 M40 104 l-3 -8" stroke={INK} strokeWidth="4" />
      </g>

      {/* head with a screen face */}
      <path d="M111 88 V70" stroke={INK} strokeWidth="4.5" />
      <circle cx="111" cy="64" r="7.5" fill={SUN} stroke={INK} strokeWidth="4" />
      <rect x="82" y="91" width="68" height="52" fill={INK} />
      <rect x="77" y="86" width="68" height="52" fill={WHITE} stroke={INK} strokeWidth="4" />
      <rect x="86" y="95" width="50" height="34" fill={INDIGO} stroke={INK} strokeWidth="3" />
      <g className="ftj-eyes">
        <rect x="98" y="103" width="8" height="12" fill={SUN} />
        <rect x="117" y="103" width="8" height="12" fill={SUN} />
      </g>
      <path d="M101 120 Q111 127 121 120" stroke={SUN} strokeWidth="4" fill="none" />
    </svg>
  );
}
