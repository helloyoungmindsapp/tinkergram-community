/**
 * Homepage hero: two students at a workbench building a cardboard prototype (a rain-catcher bus stop made
 * from a cereal box, a bottle and tape), with their sketch pinned up and hand-drawn notes around it.
 * The "Free to join" message hangs off the prototype as a tag. Drawn for the indigo blueprint surface.
 * Illustration, not a photo: no real student is shown.
 */
const NIGHT = "#1D1E4A";
const INDIGO = "#3F408C";
const SUN = "#FED700";
const W = "#FFFFFF";
const KRAFT = "#D9A86C";
const KRAFT_DARK = "#B9854A";
const BOTTLE = "#CFE3F7";
const LEAF = "#5DBB7A";
const SKIN_A = "#8D5A3B";
const SKIN_B = "#E2A979";
const HAND = "var(--font-display), 'Segoe UI', sans-serif";
const MONO = "ui-monospace, Menlo, Consolas, monospace";

/** A hand-drawn arrow: a soft curve plus an open arrowhead. */
function Arrow({ d, head }: { d: string; head: string }) {
  return (
    <g stroke={W} strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
      <path d={head} />
    </g>
  );
}

export function HeroScene({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 560 500"
      className={className}
      role="img"
      aria-label="Two students building a cardboard prototype at a workbench, with their sketch pinned up and notes around it. A tag on the prototype says: Free to join."
      xmlns="http://www.w3.org/2000/svg"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* pinned sketch */}
      <g transform="rotate(-5 96 92)">
        <rect x="22" y="30" width="160" height="122" fill={W} stroke={NIGHT} strokeWidth="3" />
        <rect x="76" y="22" width="52" height="14" fill={SUN} opacity="0.9" transform="rotate(-4 102 29)" />
        <text x="36" y="58" fill={INDIGO} fontFamily={MONO} fontSize="11" fontWeight="700" letterSpacing="1.5">
          IDEA #12
        </text>
        <text x="36" y="78" fill={NIGHT} fontFamily={HAND} fontSize="14.5" fontWeight="600">
          a bus stop that
        </text>
        <text x="36" y="95" fill={NIGHT} fontFamily={HAND} fontSize="14.5" fontWeight="600">
          catches rain
        </text>
        {/* tiny sketch of the idea */}
        <path d="M44 138 L72 114 L100 138 Z M50 138 V146 M94 138 V146" stroke={INDIGO} strokeWidth="2.2" fill="none" />
        <path d="M112 118 v24 a6 6 0 0 0 12 0 v-24 Z" stroke={INDIGO} strokeWidth="2.2" fill="none" />
        <path d="M128 112 q6 -10 12 0 M146 120 q6 -10 12 0" stroke={INDIGO} strokeWidth="2" fill="none" />
      </g>

      {/* note: what if */}
      <g transform="rotate(4 452 66)">
        <text x="380" y="56" fill={SUN} fontFamily={HAND} fontSize="19" fontWeight="600">
          what if it also
        </text>
        <text x="392" y="80" fill={SUN} fontFamily={HAND} fontSize="19" fontWeight="600">
          grew plants?
        </text>
        <path d="M370 36 C 420 22 520 26 534 58 C 546 92 450 102 398 94 C 360 88 350 52 382 40" stroke={W} strokeWidth="2.2" fill="none" />
      </g>
      <Arrow d="M400 104 C 380 140 344 170 312 206" head="M310 192 L311 208 L326 204" />

      {/* table */}
      <rect x="-10" y="392" width="580" height="20" rx="4" fill={W} stroke={NIGHT} strokeWidth="4" />
      <rect x="-10" y="412" width="580" height="100" fill={NIGHT} opacity="0.55" />

      {/* student A (left): taping the prototype */}
      <path d="M44 394 C 48 304 76 270 126 270 C 174 270 200 304 204 394 Z" fill={SUN} stroke={NIGHT} strokeWidth="4" />
      <path d="M108 272 Q126 292 144 272" stroke={NIGHT} strokeWidth="3" fill="none" />
      <rect x="114" y="246" width="24" height="26" fill={SKIN_A} stroke={NIGHT} strokeWidth="3.5" />
      <circle cx="126" cy="214" r="36" fill={SKIN_A} stroke={NIGHT} strokeWidth="4" />
      <path d="M90 214 C 86 172 166 168 162 212 C 150 192 104 190 90 214 Z" fill={NIGHT} />
      <circle cx="126" cy="168" r="16" fill={NIGHT} />
      <circle cx="114" cy="218" r="3.6" fill={NIGHT} />
      <circle cx="140" cy="218" r="3.6" fill={NIGHT} />
      <path d="M116 233 Q127 242 138 233" stroke={NIGHT} strokeWidth="3" fill="none" />
      {/* arm reaching to the box with a tape roll */}
      <path d="M178 304 C 196 322 212 324 230 312" stroke={NIGHT} strokeWidth="26" fill="none" />
      <path d="M178 304 C 196 322 212 324 230 312" stroke={SUN} strokeWidth="18" fill="none" />
      <circle cx="236" cy="310" r="11" fill={SKIN_A} stroke={NIGHT} strokeWidth="3.5" />

      {/* the prototype */}
      <rect x="222" y="300" width="130" height="92" rx="3" fill={KRAFT} stroke={NIGHT} strokeWidth="4" />
      <path d="M238 304 V388 M254 304 V388 M270 304 V388 M318 304 V388 M334 304 V388" stroke={KRAFT_DARK} strokeWidth="2" opacity="0.6" />
      <rect x="282" y="340" width="26" height="52" fill={NIGHT} opacity="0.85" />
      {/* tape strips */}
      <rect x="214" y="372" width="30" height="10" fill={W} opacity="0.85" stroke={NIGHT} strokeWidth="1.5" transform="rotate(-10 229 377)" />
      <rect x="330" y="296" width="30" height="10" fill={W} opacity="0.85" stroke={NIGHT} strokeWidth="1.5" transform="rotate(14 345 301)" />
      {/* cereal-box roof */}
      <path d="M206 304 L288 252 L370 304 Z" fill={SUN} stroke={NIGHT} strokeWidth="4" />
      <path d="M232 290 L288 254 L344 290" stroke={W} strokeWidth="7" fill="none" />
      <text x="288" y="292" textAnchor="middle" fill={NIGHT} fontFamily={MONO} fontSize="9.5" fontWeight="700" letterSpacing="1.5">
        CRUNCH-O
      </text>
      {/* paper-cup planter */}
      <path d="M274 252 L278 226 H298 L302 252 Z" fill={W} stroke={NIGHT} strokeWidth="3" />
      <path d="M288 226 V210 M288 216 C 280 206 272 210 270 214 C 278 218 284 218 288 216 M288 212 C 296 200 306 204 308 208 C 300 214 292 214 288 212" stroke={NIGHT} strokeWidth="2.5" fill={LEAF} />
      {/* gutter to bottle */}
      <path d="M366 300 C 378 300 384 306 386 316" stroke={W} strokeWidth="6" fill="none" />
      <path d="M366 300 C 378 300 384 306 386 316" stroke={NIGHT} strokeWidth="2" fill="none" />
      {/* bottle = rain tank */}
      <rect x="372" y="316" width="30" height="76" rx="10" fill={BOTTLE} stroke={NIGHT} strokeWidth="3.5" />
      <rect x="380" y="306" width="14" height="12" rx="2" fill={SUN} stroke={NIGHT} strokeWidth="3" />
      <path d="M376 358 H398" stroke={INDIGO} strokeWidth="2.5" />
      <rect x="374" y="358" width="26" height="32" rx="8" fill={INDIGO} opacity="0.25" />
      {/* FREE TO JOIN tag */}
      <path d="M262 304 C 256 316 254 324 256 332" stroke={W} strokeWidth="2" fill="none" />
      <g transform="rotate(-8 262 352)">
        <path d="M222 336 H292 L304 352 L292 368 H222 Z" fill={SUN} stroke={NIGHT} strokeWidth="3" />
        <circle cx="290" cy="352" r="3.5" fill={NIGHT} />
        <text x="254" y="352" textAnchor="middle" fill={NIGHT} fontFamily={HAND} fontSize="17" fontWeight="700">
          FREE
        </text>
        <text x="254" y="364" textAnchor="middle" fill={INDIGO} fontFamily={MONO} fontSize="8.5" fontWeight="700" letterSpacing="1.4">
          TO JOIN
        </text>
      </g>

      {/* student B (right): checking it against the sketchbook */}
      <path d="M410 394 C 414 316 436 290 470 290 C 506 290 528 316 532 394 Z" fill={W} stroke={NIGHT} strokeWidth="4" />
      <path d="M414 346 H528" stroke={INDIGO} strokeWidth="8" />
      <rect x="460" y="266" width="22" height="26" fill={SKIN_B} stroke={NIGHT} strokeWidth="3.5" />
      <circle cx="471" cy="238" r="32" fill={SKIN_B} stroke={NIGHT} strokeWidth="4" />
      {[
        [444, 220],
        [456, 208],
        [472, 204],
        [488, 210],
        [498, 224],
        [446, 234],
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="12" fill={NIGHT} />
      ))}
      <circle cx="460" cy="244" r="9.5" fill={W} fillOpacity="0.25" stroke={NIGHT} strokeWidth="3" />
      <circle cx="484" cy="244" r="9.5" fill={W} fillOpacity="0.25" stroke={NIGHT} strokeWidth="3" />
      <path d="M469.5 244 H474.5" stroke={NIGHT} strokeWidth="3" />
      <circle cx="460" cy="245" r="3" fill={NIGHT} />
      <circle cx="484" cy="245" r="3" fill={NIGHT} />
      <path d="M464 260 Q472 266 480 260" stroke={NIGHT} strokeWidth="3" fill="none" />
      {/* arm pointing a pencil at the roof */}
      <path d="M426 318 C 408 300 398 290 388 282" stroke={NIGHT} strokeWidth="24" fill="none" />
      <path d="M426 318 C 408 300 398 290 388 282" stroke={W} strokeWidth="16" fill="none" />
      <circle cx="384" cy="278" r="10" fill={SKIN_B} stroke={NIGHT} strokeWidth="3.5" />
      <path d="M380 274 L356 256" stroke={SUN} strokeWidth="6" />
      <path d="M356 256 L350 251" stroke={NIGHT} strokeWidth="4" />
      {/* sketchbook */}
      <g transform="rotate(8 504 352)">
        <rect x="470" y="318" width="70" height="58" rx="3" fill={W} stroke={NIGHT} strokeWidth="3" />
        <path d="M476 318 v-6 M486 318 v-6 M496 318 v-6 M506 318 v-6 M516 318 v-6 M526 318 v-6" stroke={NIGHT} strokeWidth="2.5" />
        <path d="M482 360 L500 344 L518 360 Z" stroke={INDIGO} strokeWidth="2" fill="none" />
        <text x="524" y="366" fill={INDIGO} fontFamily={MONO} fontSize="9" fontWeight="700">
          v3
        </text>
      </g>
      <circle cx="500" cy="372" r="10" fill={SKIN_B} stroke={NIGHT} strokeWidth="3.5" />

      {/* tape roll and pencil on the table */}
      <circle cx="44" cy="378" r="14" fill={W} stroke={NIGHT} strokeWidth="3.5" />
      <circle cx="44" cy="378" r="6" fill={INDIGO} stroke={NIGHT} strokeWidth="2.5" />
      <path d="M58 384 L92 388" stroke={W} strokeWidth="3" />
      <g transform="rotate(-6 180 386)">
        <rect x="150" y="380" width="62" height="9" rx="2" fill={SUN} stroke={NIGHT} strokeWidth="2.5" />
        <path d="M212 380 L224 384.5 L212 389 Z" fill={KRAFT} stroke={NIGHT} strokeWidth="2.5" />
      </g>

      {/* notes */}
      <text x="186" y="170" fill={W} fontFamily={HAND} fontSize="17" fontWeight="600" transform="rotate(-4 186 170)">
        cereal-box roof
      </text>
      <Arrow d="M226 178 C 236 200 246 226 256 262" head="M246 252 L256 264 L262 248" />
      <text x="420" y="134" fill={W} fontFamily={HAND} fontSize="16" fontWeight="600" transform="rotate(3 420 134)">
        bottle = rain tank
      </text>
      <Arrow d="M452 142 C 440 160 414 176 404 210" head="M398 198 L403 212 L414 202" />
      <g transform="rotate(-2 330 448)">
        <text x="300" y="450" fill={W} fontFamily={HAND} fontSize="18" fontWeight="600">
          test #4: no leaks!
        </text>
        <path d="M454 438 l7 8 l14 -16" stroke={SUN} strokeWidth="4" fill="none" />
        <path d="M300 460 C 350 456 420 458 472 462" stroke={SUN} strokeWidth="2.5" fill="none" />
      </g>
      <text x="22" y="448" fill={W} fillOpacity="0.75" fontFamily={MONO} fontSize="10.5" fontWeight="700" letterSpacing="1.2">
        MADE FROM: 1 CEREAL BOX,
      </text>
      <text x="22" y="464" fill={W} fillOpacity="0.75" fontFamily={MONO} fontSize="10.5" fontWeight="700" letterSpacing="1.2">
        1 BOTTLE, TAPE, LOTS OF TRIES
      </text>
    </svg>
  );
}
