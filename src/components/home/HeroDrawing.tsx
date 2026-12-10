/**
 * Homepage hero artwork: a blueprint of a silly invention (a lamp that flies), with the notes an inventor
 * scribbles while testing it. Drawn for the dark blueprint background. Decorative: the headline carries
 * the meaning. It is an illustration, not a student's project.
 */
const W = "#FFFFFF";
const SUN = "#FED700";
const NIGHT = "#1D1E4A";

export function HeroDrawing({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 520 540" className={className} aria-hidden xmlns="http://www.w3.org/2000/svg" fill="none" strokeLinecap="round" strokeLinejoin="round">
      {/* glow rings */}
      <circle cx="250" cy="238" r="128" stroke={W} strokeOpacity="0.14" strokeWidth="2" strokeDasharray="3 9" />
      <circle cx="250" cy="238" r="162" stroke={W} strokeOpacity="0.08" strokeWidth="2" strokeDasharray="3 12" />

      {/* propellers */}
      <path d="M140 84 Q250 54 360 84" stroke={W} strokeOpacity="0.55" strokeWidth="2" strokeDasharray="4 8" />
      <path d="M250 150 V104" stroke={W} strokeWidth="3" />
      <ellipse cx="203" cy="99" rx="46" ry="8" stroke={W} strokeWidth="3" />
      <ellipse cx="297" cy="99" rx="46" ry="8" stroke={W} strokeWidth="3" />
      <circle cx="250" cy="99" r="7" fill={SUN} stroke={NIGHT} strokeWidth="2.5" />

      {/* wings */}
      <path d="M168 236 L102 214 L116 262 L170 262" stroke={W} strokeWidth="3" />
      <path d="M332 236 L398 214 L384 262 L330 262" stroke={W} strokeWidth="3" />

      {/* the bulb: the idea */}
      <path d="M188 292 A92 92 0 1 1 312 292 Q300 314 296 342 L204 342 Q200 314 188 292 Z" fill={SUN} stroke={NIGHT} strokeWidth="3" />
      <path d="M224 300 V262 Q237 236 250 262 Q263 236 276 262 V300" stroke={NIGHT} strokeWidth="3" />
      <path d="M212 196 Q222 172 246 166" stroke={W} strokeWidth="5" strokeOpacity="0.85" />

      {/* screw base */}
      <path d="M206 350 H294 M210 364 H290 M214 378 H286" stroke={W} strokeWidth="3" />
      <path d="M204 342 V350 Q208 386 236 392 H264 Q292 386 296 350 V342" stroke={W} strokeWidth="3" />
      <path d="M238 394 L242 408 H258 L262 394" stroke={W} strokeWidth="3" />

      {/* tail fin, added after test 3 */}
      <path d="M292 368 L336 402 L290 394" stroke={SUN} strokeWidth="3.5" />

      {/* motion lines */}
      <path d="M78 316 H128 M64 334 H118 M86 352 H124" stroke={W} strokeOpacity="0.5" strokeWidth="2.5" />

      {/* dimension line */}
      <path d="M102 440 H398 M102 430 V450 M398 430 V450" stroke={W} strokeOpacity="0.7" strokeWidth="2" />
      <text x="250" y="430" textAnchor="middle" fill={W} fillOpacity="0.75" className="font-mono" fontSize="14" letterSpacing="1.5">
        ABOUT 30 CM (I THINK)
      </text>

      {/* notes */}
      <g className="font-mono" fontSize="15" letterSpacing="1" fill={W}>
        <path d="M298 92 L326 50" fill="none" stroke={W} strokeOpacity="0.7" strokeWidth="2" />
        <circle cx="298" cy="92" r="4" fill={SUN} />
        <text x="314" y="40">WHAT IF IT</text>
        <text x="314" y="58">COULD FLY?</text>

        <path d="M120 232 L92 180" fill="none" stroke={W} strokeOpacity="0.7" strokeWidth="2" />
        <circle cx="120" cy="232" r="4" fill={SUN} />
        <text x="14" y="152">TEST 3:</text>
        <text x="14" y="170">TOO WOBBLY</text>

        <path d="M322 392 L360 360" fill="none" stroke={W} strokeOpacity="0.7" strokeWidth="2" />
        <circle cx="322" cy="392" r="4" fill={SUN} />
        <text x="366" y="340">ADD A TAIL</text>
        <text x="366" y="358">FIN</text>
        <path d="M404 352 l7 7 l14 -16" fill="none" stroke={SUN} strokeWidth="3.5" />
      </g>

      {/* title block */}
      <g className="font-mono" fontSize="12" letterSpacing="1.2" fill={W}>
        <rect x="282" y="470" width="226" height="58" fill="none" stroke={W} strokeOpacity="0.7" strokeWidth="2" />
        <path d="M282 499 H508 M370 470 V528" fill="none" stroke={W} strokeOpacity="0.7" strokeWidth="2" />
        <text x="292" y="489" fillOpacity="0.6">PROJECT</text>
        <text x="380" y="489" fontSize="13">FLYING LAMP</text>
        <text x="292" y="518" fillOpacity="0.6">DRAWN BY</text>
        <text x="380" y="518" fontSize="13" fill={SUN}>YOU</text>
      </g>
    </svg>
  );
}
