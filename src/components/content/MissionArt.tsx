import type { MissionArtKey } from "@/content/challenges";

/** Illustrations for the Christmas in 2050 missions, drawn in the brand palette. Decorative. */
export function MissionArt({ art, className = "" }: { art: MissionArtKey; className?: string }) {
  const Art = ART[art];
  return (
    <svg viewBox="0 0 320 220" className={`h-full w-full ${className}`} aria-hidden xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      <Art />
    </svg>
  );
}

function Stars({ fill = "#FED700", opacity = 0.9 }: { fill?: string; opacity?: number }) {
  const pts = [
    [28, 34, 2.2], [70, 18, 1.6], [262, 30, 2.4], [292, 70, 1.5], [36, 150, 1.6], [298, 168, 2], [120, 22, 1.3], [210, 16, 1.6],
  ];
  return (
    <g fill={fill} opacity={opacity}>
      {pts.map(([x, y, r]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />
      ))}
    </g>
  );
}

function Sparkle({ x, y, s = 1, fill = "#FED700" }: { x: number; y: number; s?: number; fill?: string }) {
  return <path transform={`translate(${x} ${y}) scale(${s})`} d="M0-10 C1.5-2 2-1.5 10 0 C2 1.5 1.5 2 0 10 C-1.5 2-2 1.5-10 0 C-2-1.5-1.5-2 0-10Z" fill={fill} />;
}

/** Mission 01: a floating, orbiting smart bauble above a light base. */
function Decoration() {
  return (
    <>
      <rect width="320" height="220" fill="#1D1E4A" />
      <Stars />
      <circle cx="160" cy="98" r="92" fill="#3F408C" opacity="0.55" />
      {/* light beam */}
      <path d="M128 196 L146 128 H174 L192 196Z" fill="#FED700" opacity="0.16" />
      <ellipse cx="160" cy="198" rx="46" ry="9" fill="#3F408C" />
      <ellipse cx="160" cy="195" rx="34" ry="5" fill="#FED700" opacity="0.8" />
      {/* bauble */}
      <line x1="160" y1="30" x2="160" y2="52" stroke="#FFFFFF" strokeOpacity="0.5" strokeWidth="2" strokeDasharray="3 4" />
      <rect x="151" y="50" width="18" height="10" rx="3" fill="#FED700" />
      <circle cx="160" cy="100" r="40" fill="#FED700" />
      <path d="M124 92 C140 104 180 104 196 92" stroke="#3F408C" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M126 112 C142 122 178 122 194 112" stroke="#3F408C" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.6" />
      <circle cx="146" cy="84" r="7" fill="#FFFFFF" opacity="0.7" />
      {/* orbits */}
      <ellipse cx="160" cy="100" rx="70" ry="18" fill="none" stroke="#FFFFFF" strokeWidth="2" opacity="0.65" transform="rotate(-14 160 100)" />
      <ellipse cx="160" cy="100" rx="62" ry="14" fill="none" stroke="#FED700" strokeWidth="1.5" strokeDasharray="2 6" strokeLinecap="round" transform="rotate(18 160 100)" />
      <circle cx="96" cy="114" r="6" fill="#FFFFFF" />
      <circle cx="222" cy="82" r="4.5" fill="#FED700" />
      <Sparkle x={236} y={140} s={1.1} />
      <Sparkle x={86} y={62} s={0.8} fill="#FFFFFF" />
    </>
  );
}

/** Mission 02: a gift box opening into a hologram. */
function Gift() {
  return (
    <>
      <rect width="320" height="220" fill="#FED700" />
      <g fill="#3F408C" opacity="0.18">
        {Array.from({ length: 8 }).map((_, i) => (
          <circle key={i} cx={20 + i * 40} cy={(i % 2) * 14 + 22} r="2" />
        ))}
      </g>
      <circle cx="262" cy="182" r="80" fill="#FFFFFF" opacity="0.35" />
      {/* hologram cone */}
      <path d="M126 136 L98 36 H222 L194 136Z" fill="#FFFFFF" opacity="0.55" />
      <path d="M126 136 L98 36 M194 136 L222 36" stroke="#3F408C" strokeOpacity="0.35" strokeWidth="1.5" strokeDasharray="3 5" />
      {/* hologram content: a small planet with ring and heart */}
      <circle cx="160" cy="74" r="20" fill="#3F408C" />
      <ellipse cx="160" cy="74" rx="34" ry="8" fill="none" stroke="#3F408C" strokeWidth="3" transform="rotate(-12 160 74)" />
      <path d="M160 70 c-3-5-11-3-9 3 c1 3 9 8 9 8 s8-5 9-8 c2-6-6-8-9-3z" fill="#FED700" />
      {/* lid, floating */}
      <g transform="rotate(-8 160 128)">
        <rect x="112" y="120" width="96" height="16" rx="5" fill="#2F3070" />
        <rect x="153" y="120" width="14" height="16" fill="#FFFFFF" />
      </g>
      {/* box */}
      <rect x="118" y="144" width="84" height="62" rx="8" fill="#3F408C" />
      <rect x="153" y="144" width="14" height="62" fill="#FFFFFF" />
      <rect x="118" y="168" width="84" height="10" fill="#FFFFFF" opacity="0.25" />
      <Sparkle x={86} y={118} s={1} fill="#3F408C" />
      <Sparkle x={240} y={60} s={0.9} fill="#3F408C" />
      <Sparkle x={246} y={118} s={0.6} fill="#FFFFFF" />
    </>
  );
}

/** Mission 03: a friendly hovering helper robot carrying a star. */
function Robot() {
  return (
    <>
      <rect width="320" height="220" fill="#EEF0FA" />
      <Stars fill="#3F408C" opacity={0.25} />
      <circle cx="160" cy="112" r="86" fill="#FFFFFF" />
      {/* jets */}
      <path d="M144 186 L150 210 H170 L176 186Z" fill="#FED700" opacity="0.7" />
      {/* body */}
      <rect x="122" y="118" width="76" height="70" rx="20" fill="#3F408C" />
      <circle cx="160" cy="152" r="13" fill="#FED700" />
      <path d="M160 145 l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z" fill="#3F408C" />
      {/* arms */}
      <path d="M122 140 C104 140 98 124 100 112" stroke="#3F408C" strokeWidth="9" strokeLinecap="round" fill="none" />
      <path d="M198 140 C218 142 226 158 222 170" stroke="#3F408C" strokeWidth="9" strokeLinecap="round" fill="none" />
      <circle cx="100" cy="106" r="9" fill="#FED700" />
      {/* little gift in the right hand */}
      <rect x="210" y="168" width="26" height="22" rx="4" fill="#FED700" />
      <rect x="220" y="168" width="6" height="22" fill="#3F408C" />
      {/* head */}
      <rect x="126" y="62" width="68" height="52" rx="18" fill="#2F3070" />
      <rect x="136" y="76" width="48" height="22" rx="11" fill="#1D1E4A" />
      <circle cx="150" cy="87" r="5" fill="#FED700" />
      <circle cx="170" cy="87" r="5" fill="#FED700" />
      <path d="M152 104 q8 5 16 0" stroke="#FED700" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      {/* antenna */}
      <line x1="160" y1="62" x2="160" y2="44" stroke="#2F3070" strokeWidth="4" strokeLinecap="round" />
      <Sparkle x={160} y={38} s={1} />
      <Sparkle x={236} y={66} s={0.8} fill="#3F408C" />
      <Sparkle x={84} y={160} s={0.7} fill="#3F408C" />
    </>
  );
}

const ART: Record<MissionArtKey, () => React.ReactElement> = { decoration: Decoration, gift: Gift, robot: Robot };
