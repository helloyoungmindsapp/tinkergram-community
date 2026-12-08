/**
 * Original illustration: four students building a giant idea (a light bulb
 * made of blocks and gears) together. Brand indigo and yellow, plus neutral
 * skin and hair tones. Inline SVG: no extra request, scales crisply.
 */
const INDIGO = "#3F408C";
const SUN = "#FED700";
const SOFT = "#EEF0FA";
const LINE = "#DCDEEF";
const HAIR = "#2B2540";

function Gear({ x, y, r = 16, fill = INDIGO }: { x: number; y: number; r?: number; fill?: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r + 3} fill="none" stroke={fill} strokeWidth={8} strokeDasharray="5.5 5" />
      <circle cx={x} cy={y} r={r} fill={fill} />
      <circle cx={x} cy={y} r={r * 0.35} fill="#fff" />
    </g>
  );
}

export function HeroIllustration({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 560 470"
      className={className}
      role="img"
      aria-labelledby="hero-ill-title"
      xmlns="http://www.w3.org/2000/svg"
    >
      <title id="hero-ill-title">Four students building a giant light-bulb idea together out of blocks and gears</title>

      {/* backdrop */}
      <circle cx="285" cy="225" r="205" fill={SOFT} />
      <path d="M70 120 Q 150 40 250 62" fill="none" stroke={INDIGO} strokeWidth="2.5" strokeDasharray="2 9" strokeLinecap="round" opacity=".5" />
      {[
        [470, 230],
        [92, 262],
        [505, 160],
      ].map(([x, y], i) => (
        <path key={i} d={`M${x} ${y - 9} L${x + 2.5} ${y - 2.5} L${x + 9} ${y} L${x + 2.5} ${y + 2.5} L${x} ${y + 9} L${x - 2.5} ${y + 2.5} L${x - 9} ${y} L${x - 2.5} ${y - 2.5}Z`} fill={SUN} />
      ))}

      {/* glow rays */}
      <g stroke={SUN} strokeWidth="7" strokeLinecap="round">
        <path d="M285 30 v-18" />
        <path d="M200 58 l-12 -13" />
        <path d="M370 58 l12 -13" />
        <path d="M168 132 l-17 -5" />
        <path d="M402 132 l17 -5" />
      </g>

      {/* Student A — left, holding up a gear */}
      <g>
        <rect x="88" y="208" width="60" height="140" rx="24" fill={SUN} />
        <path d="M140 228 L178 178" stroke="#C68642" strokeWidth="13" strokeLinecap="round" />
        <circle cx="118" cy="180" r="25" fill="#C68642" />
        <path d="M93 177 C 92 150 140 146 143 172 C 130 162 110 162 93 177Z" fill={HAIR} />
        <circle cx="110" cy="183" r="2.6" fill={HAIR} />
        <circle cx="127" cy="183" r="2.6" fill={HAIR} />
        <path d="M112 192 q6 5 12 0" stroke={HAIR} strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <Gear x={188} y={166} r={15} />
      </g>

      {/* Student B — right, placing a block on the bulb */}
      <g>
        <rect x="420" y="186" width="60" height="162" rx="24" fill={INDIGO} />
        <path d="M428 206 L393 150" stroke="#8D5524" strokeWidth="13" strokeLinecap="round" />
        <circle cx="450" cy="158" r="25" fill="#8D5524" />
        {[
          [432, 140], [444, 132], [458, 132], [470, 141], [474, 154], [426, 153],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="10" fill={HAIR} />
        ))}
        <circle cx="443" cy="162" r="2.6" fill={HAIR} />
        <circle cx="459" cy="162" r="2.6" fill={HAIR} />
        <path d="M444 171 q7 6 14 0" stroke={HAIR} strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <rect x="370" y="118" width="30" height="30" rx="4" fill={SUN} stroke={INDIGO} strokeWidth="4" transform="rotate(-12 385 133)" />
      </g>

      {/* The giant idea bulb */}
      <g>
        <circle cx="285" cy="165" r="104" fill="#fff" stroke={INDIGO} strokeWidth="7" />
        {/* blocks inside, being assembled */}
        <g stroke={INDIGO} strokeWidth="3.5">
          <rect x="228" y="150" width="34" height="34" rx="4" fill={SUN} />
          <rect x="266" y="150" width="34" height="34" rx="4" fill={LINE} />
          <rect x="304" y="150" width="34" height="34" rx="4" fill={SUN} />
          <rect x="247" y="112" width="34" height="34" rx="4" fill={SOFT} />
          <rect x="285" y="112" width="34" height="34" rx="4" fill={SUN} />
          <rect x="247" y="188" width="34" height="34" rx="4" fill={SUN} />
          <rect x="285" y="188" width="34" height="34" rx="4" fill={SOFT} />
        </g>
        <Gear x={322} y={95} r={12} fill={INDIGO} />
        <path d="M232 98 q 10 -22 34 -26" stroke={INDIGO} strokeWidth="5" fill="none" strokeLinecap="round" opacity=".35" />
        {/* neck and base */}
        <path d="M240 255 h90 l-10 30 h-70z" fill="#fff" stroke={INDIGO} strokeWidth="7" strokeLinejoin="round" />
        <rect x="248" y="285" width="74" height="16" rx="5" fill={INDIGO} />
        <rect x="252" y="303" width="66" height="14" rx="5" fill={INDIGO} />
        <rect x="262" y="319" width="46" height="18" rx="6" fill={INDIGO} />
      </g>

      {/* table */}
      <rect x="60" y="340" width="450" height="16" rx="5" fill={INDIGO} />
      <rect x="92" y="356" width="12" height="70" fill={INDIGO} />
      <rect x="466" y="356" width="12" height="70" fill={INDIGO} />

      {/* Student C — front left, sketching */}
      <g>
        <rect x="128" y="392" width="76" height="90" rx="26" fill="#fff" stroke={INDIGO} strokeWidth="5" />
        <path d="M134 374 C 128 334 196 330 198 372 L200 402 L 186 402 L 186 380 L 146 380 L 146 404 L 132 404Z" fill="#3A2A20" />
        <circle cx="166" cy="370" r="23" fill="#F1C27D" />
        <path d="M143 366 C 146 340 190 340 190 366 C 176 356 158 356 143 366Z" fill="#3A2A20" />
        <rect x="196" y="380" width="58" height="44" rx="4" fill={SUN} stroke={INDIGO} strokeWidth="4" transform="rotate(-8 225 402)" />
        <circle cx="226" cy="398" r="9" fill="none" stroke={INDIGO} strokeWidth="3" />
        <path d="M222 410 h8" stroke={INDIGO} strokeWidth="3" strokeLinecap="round" />
      </g>

      {/* Student D — front right, launching a paper-plane idea */}
      <g>
        <rect x="360" y="394" width="76" height="90" rx="26" fill={SUN} />
        <path d="M426 410 L462 360" stroke="#E0AC69" strokeWidth="12" strokeLinecap="round" />
        <circle cx="398" cy="372" r="23" fill="#E0AC69" />
        <path d="M375 368 C 374 344 420 340 422 364 L 414 360 L 404 366 L 392 358 L 382 368Z" fill={HAIR} />
        <path d="M455 352 L512 318 L478 366 L470 350Z" fill="#fff" stroke={INDIGO} strokeWidth="4" strokeLinejoin="round" />
        <path d="M512 318 L470 350" stroke={INDIGO} strokeWidth="3" />
      </g>

      {/* thought bubbles */}
      <g>
        <rect x="34" y="66" width="62" height="52" rx="14" fill="#fff" stroke={INDIGO} strokeWidth="4" />
        <path d="M58 118 l-6 14 l16 -14" fill="#fff" stroke={INDIGO} strokeWidth="4" strokeLinejoin="round" />
        <text x="65" y="104" textAnchor="middle" fontSize="34" fontWeight="900" fill={INDIGO} fontFamily="inherit">?</text>
        <circle cx="498" cy="74" r="28" fill={SUN} stroke={INDIGO} strokeWidth="4" />
        <text x="498" y="87" textAnchor="middle" fontSize="34" fontWeight="900" fill={INDIGO} fontFamily="inherit">!</text>
      </g>
    </svg>
  );
}
