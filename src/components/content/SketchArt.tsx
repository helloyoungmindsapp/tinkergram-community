import type { SketchKey } from "@/content/showcase";

const INK = "#3F408C";
const SUN = "#FED700";

/** Notebook-style drawings used as stand-ins for demo showcase items. Decorative. */
export function SketchArt({ sketch }: { sketch: SketchKey }) {
  const Art = SKETCHES[sketch];
  return (
    <svg viewBox="0 0 300 220" className="h-full w-full" aria-hidden xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      <rect width="300" height="220" fill="#FFFDF4" />
      {Array.from({ length: 9 }).map((_, i) => (
        <line key={i} x1="0" x2="300" y1={22 + i * 24} y2={22 + i * 24} stroke={INK} strokeOpacity="0.08" />
      ))}
      <line x1="34" x2="34" y1="0" y2="220" stroke="#E25555" strokeOpacity="0.25" />
      <g fill="none" stroke={INK} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        <Art />
      </g>
    </svg>
  );
}

function Umbrella() {
  return (
    <>
      <path d="M70 110 Q150 20 230 110 Q210 96 190 110 Q170 96 150 110 Q130 96 110 110 Q90 96 70 110Z" fill={SUN} />
      <path d="M150 110 V178 q0 12 -12 12 q-10 0 -10 -10" />
      <path d="M118 48 l-6 -10 M182 48 l6 -10" />
      {/* music notes */}
      <path d="M236 60 v-22 l14 -4 v22" />
      <circle cx="232" cy="62" r="5" fill={INK} />
      <circle cx="246" cy="58" r="5" fill={INK} />
      <path d="M62 66 v-18 l10 -3" />
      <circle cx="58" cy="68" r="4.5" fill={INK} />
      <path d="M96 140 l-4 10 M120 150 l-4 10 M182 146 l-4 10 M208 136 l-4 10" strokeOpacity="0.5" />
    </>
  );
}

function Schoolbag() {
  return (
    <>
      <rect x="104" y="58" width="92" height="104" rx="22" fill={SUN} />
      <path d="M126 58 v-12 q0 -12 12 -12 h24 q12 0 12 12 v12" />
      <rect x="120" y="104" width="60" height="34" rx="10" />
      <path d="M150 104 v8" />
      <circle cx="120" cy="176" r="12" />
      <circle cx="180" cy="176" r="12" />
      <path d="M210 90 q30 -10 42 14 M246 96 l6 8 l-9 3" strokeDasharray="1 7" />
      <path d="M62 188 q30 -20 56 -6" strokeOpacity="0.5" strokeDasharray="2 8" />
    </>
  );
}

function BusStop() {
  return (
    <>
      <path d="M70 70 L150 40 L230 70" fill={SUN} />
      <path d="M70 70 L150 40 L230 70" />
      <path d="M92 70 V176 M208 70 V176" />
      <rect x="104" y="138" width="92" height="12" rx="6" />
      <path d="M128 150 v24 M172 150 v24" />
      <circle cx="252" cy="44" r="16" fill={SUN} />
      <path d="M252 18 v-6 M252 76 v-6 M278 44 h6 M220 44 h6 M270 26 l4 -4 M232 62 l-4 4" />
      <rect x="140" y="96" width="20" height="28" rx="4" />
      <path d="M146 104 h8" />
      <path d="M44 190 h212" strokeOpacity="0.4" />
    </>
  );
}

function Plant() {
  return (
    <>
      <path d="M112 128 h76 l-10 56 h-56Z" fill={SUN} />
      <path d="M112 128 h76 l-10 56 h-56Z" />
      <path d="M150 128 V84" />
      <path d="M150 100 q-30 -6 -36 -36 q30 2 36 36Z" />
      <path d="M150 88 q26 -8 30 -38 q-28 6 -30 38Z" />
      <rect x="196" y="58" width="56" height="38" rx="10" />
      <path d="M210 96 l-6 12 l14 -12" />
      <path d="M212 72 h28 M212 82 h18" strokeOpacity="0.6" />
      <path d="M138 150 h24" strokeOpacity="0.5" />
    </>
  );
}

const SKETCHES: Record<SketchKey, () => React.ReactElement> = { umbrella: Umbrella, schoolbag: Schoolbag, "bus-stop": BusStop, plant: Plant };
