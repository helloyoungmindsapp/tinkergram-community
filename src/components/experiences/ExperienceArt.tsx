import type { ExperienceSlug } from "@/content/experiences";

/**
 * One drawing per experience, each with its own personality but the same thick-outline blueprint hand:
 * - Build Room: a workbench in progress (shared with the homepage card; making, not electronics).
 * - Tinkering Series: a breadboard with an LED, battery and wires (drawn for an indigo surface).
 * - Weekly Challenges: a pinned challenge poster with tear-off tabs (for a white/paper surface).
 * - Silly Idea → Startup: sticky notes turning a silly idea into a startup (for a paper surface).
 * - Startup IRL: chat bubbles between connected people (for the night surface).
 * Decorative: always paired with a visible name, so aria-hidden.
 */
const NIGHT = "#1D1E4A";
const INDIGO = "#3F408C";
const SUN = "#FED700";
const W = "#FFFFFF";

export function ExperienceArt({ slug, className = "" }: { slug: ExperienceSlug; className?: string }) {
  const common = { viewBox: "0 0 400 260", className, "aria-hidden": true, xmlns: "http://www.w3.org/2000/svg", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (slug) {
    case "build-room":
      return <BuildRoomArt className={className} />;
    case "tinkering-series":
      return (
        <svg {...common}>
          {/* breadboard */}
          <rect x="60" y="92" width="232" height="120" rx="10" fill={W} stroke={NIGHT} strokeWidth="4" />
          <path d="M72 150 H280" stroke={NIGHT} strokeOpacity="0.18" strokeWidth="6" />
          {Array.from({ length: 10 }).map((_, c) =>
            [110, 124, 176, 190].map((y) => <circle key={`${c}-${y}`} cx={84 + c * 20} cy={y} r="2.6" fill={INDIGO} opacity="0.55" />),
          )}
          {/* LED */}
          <path d="M150 110 V82 M166 110 V86" stroke={NIGHT} strokeWidth="3.5" />
          <path d="M144 82 V62 a14 14 0 0 1 28 0 V82 Z" fill={SUN} stroke={NIGHT} strokeWidth="4" />
          <rect x="140" y="80" width="36" height="7" rx="2" fill={SUN} stroke={NIGHT} strokeWidth="3.5" />
          <path d="M158 30 V18 M128 44 l-9 -8 M188 44 l9 -8" stroke={SUN} strokeWidth="4" />
          {/* resistor */}
          <path d="M196 124 H208 M244 124 H256" stroke={NIGHT} strokeWidth="3.5" />
          <rect x="208" y="116" width="36" height="16" rx="7" fill="#F2E3C4" stroke={NIGHT} strokeWidth="3.5" />
          <path d="M218 116 V132 M228 116 V132" stroke={INDIGO} strokeWidth="3" />
          {/* wires */}
          <path d="M104 176 C 60 176 34 200 30 232" stroke={SUN} strokeWidth="6" fill="none" />
          <path d="M124 190 C 110 226 76 240 54 244" stroke={W} strokeWidth="6" fill="none" />
          <path d="M256 176 C 300 176 318 140 346 120" stroke={W} strokeWidth="6" fill="none" />
          {/* battery */}
          <rect x="312" y="74" width="66" height="40" rx="7" fill={NIGHT} stroke={W} strokeWidth="3.5" transform="rotate(-18 345 94)" />
          <rect x="330" y="78" width="14" height="32" fill={SUN} transform="rotate(-18 345 94)" />
          {/* screwdriver */}
          <g transform="rotate(32 320 220)">
            <rect x="290" y="210" width="46" height="18" rx="8" fill={SUN} stroke={NIGHT} strokeWidth="3.5" />
            <path d="M336 219 H382" stroke={W} strokeWidth="5" />
          </g>
          {/* notes */}
          <g fill={W} fontFamily="ui-monospace, Menlo, Consolas, monospace" fontSize="12" fontWeight="700" letterSpacing="1.5">
            <text x="196" y="58">LED ON ✓</text>
            <text x="212" y="152" fillOpacity="0.7">TRY 220Ω</text>
          </g>
          <path d="M190 54 L178 64" stroke={W} strokeWidth="2" />
        </svg>
      );
    case "weekly-challenges":
      return (
        <svg {...common}>
          <g transform="rotate(-4 200 130)">
            <rect x="96" y="22" width="208" height="214" rx="6" fill={W} stroke={NIGHT} strokeWidth="4" />
            <rect x="96" y="22" width="208" height="46" rx="6" fill={INDIGO} stroke={NIGHT} strokeWidth="4" />
            <text x="200" y="51" textAnchor="middle" fill={SUN} fontFamily="ui-monospace, Menlo, Consolas, monospace" fontSize="12.5" fontWeight="700" letterSpacing="2">
              THIS WEEK&apos;S CHALLENGE
            </text>
            <text x="200" y="150" textAnchor="middle" fill={INDIGO} fontFamily="var(--font-display), sans-serif" fontSize="82" fontWeight="700">
              ?
            </text>
            <path d="M138 166 H262" stroke={SUN} strokeWidth="10" />
            {/* tear-off tabs */}
            <path d="M96 196 H304" stroke={NIGHT} strokeWidth="2.5" strokeDasharray="5 5" />
            {[0, 1, 2, 3, 4].map((i) => (
              <g key={i}>
                {i > 0 && <path d={`M${96 + i * 41.6} 196 V236`} stroke={NIGHT} strokeWidth="2" strokeOpacity="0.4" />}
                <text x={117 + i * 41.6} y="221" textAnchor="middle" fill={NIGHT} fontFamily="ui-monospace, Menlo, Consolas, monospace" fontSize="9.5" fontWeight="700" letterSpacing="1">
                  GO!
                </text>
              </g>
            ))}
          </g>
          {/* one tab torn off */}
          <g transform="rotate(16 336 214)">
            <rect x="316" y="196" width="40" height="38" fill={W} stroke={NIGHT} strokeWidth="2.5" />
            <text x="336" y="219" textAnchor="middle" fill={NIGHT} fontFamily="ui-monospace, Menlo, Consolas, monospace" fontSize="9.5" fontWeight="700" letterSpacing="1">
              GO!
            </text>
          </g>
          {/* pin */}
          <circle cx="200" cy="18" r="11" fill={SUN} stroke={NIGHT} strokeWidth="4" />
          {/* stopwatch */}
          <g transform="translate(46 150)">
            <circle r="30" fill={SUN} stroke={NIGHT} strokeWidth="4" />
            <path d="M0 -30 V-40 M-8 -42 H8" stroke={NIGHT} strokeWidth="4" />
            <path d="M0 0 V-18 M0 0 L12 8" stroke={NIGHT} strokeWidth="4" />
          </g>
        </svg>
      );
    case "workshops":
      return (
        <svg {...common}>
          <g transform="rotate(-6 84 120)">
            <rect x="22" y="56" width="124" height="118" fill={SUN} stroke={NIGHT} strokeWidth="3" />
            <text fill={NIGHT} fontFamily="var(--font-display), sans-serif" fontSize="19" fontWeight="700">
              <tspan x="36" y="96">Shoes that</tspan>
              <tspan x="36" y="120">tie them-</tspan>
              <tspan x="36" y="144">selves?</tspan>
            </text>
          </g>
          <path d="M150 116 C 166 100 178 100 190 110" stroke={NIGHT} strokeWidth="3.5" fill="none" />
          <path d="M184 100 L192 111 L180 116" stroke={NIGHT} strokeWidth="3.5" fill="none" />
          <g transform="rotate(4 258 112)">
            <rect x="194" y="56" width="136" height="114" fill={W} stroke={NIGHT} strokeWidth="3" />
            <text fill={INDIGO} fontFamily="ui-monospace, Menlo, Consolas, monospace" fontSize="11" fontWeight="700" letterSpacing="1">
              <tspan x="212" y="84">WHO NEEDS IT?</tspan>
            </text>
            <text fill={NIGHT} fontFamily="var(--font-display), sans-serif" fontSize="14" fontWeight="600">
              <tspan x="212" y="110">• grandparents</tspan>
              <tspan x="212" y="132">• tiny kids</tspan>
              <tspan x="212" y="154">• people in a rush</tspan>
            </text>
          </g>
          <path d="M296 178 C 306 196 306 206 298 216" stroke={NIGHT} strokeWidth="3.5" fill="none" />
          <path d="M290 208 L298 218 L306 207" stroke={NIGHT} strokeWidth="3.5" fill="none" />
          <g transform="rotate(-3 300 236)">
            <rect x="196" y="220" width="196" height="36" rx="5" fill={INDIGO} stroke={NIGHT} strokeWidth="3" />
            <text x="294" y="243" textAnchor="middle" fill={W} fontFamily="ui-monospace, Menlo, Consolas, monospace" fontSize="12" fontWeight="700" letterSpacing="1.5">
              STARTUP IDEA #1
            </text>
          </g>
          {/* rocket doodle */}
          <g transform="translate(352 56) rotate(35)" stroke={NIGHT} strokeWidth="3" fill={W}>
            <path d="M0 -26 C 10 -14 10 6 6 16 H-6 C -10 6 -10 -14 0 -26 Z" />
            <circle cx="0" cy="-6" r="4" fill={SUN} />
            <path d="M-6 16 L-12 24 M6 16 L12 24 M0 18 V30" stroke={SUN} strokeWidth="3.5" />
          </g>
        </svg>
      );
    case "startup-irl":
      return (
        <svg {...common}>
          {/* connections */}
          <path d="M84 176 L200 120 L320 178 M84 176 L190 214 L320 178 M200 120 L190 214" stroke={W} strokeOpacity="0.35" strokeWidth="2.5" strokeDasharray="5 6" fill="none" />
          {/* people: abstract head + shoulders */}
          {[
            [84, 176, SUN],
            [200, 120, W],
            [320, 178, SUN],
            [190, 214, W],
          ].map(([x, y, c]) => (
            <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
              <path d="M-20 22 a20 18 0 0 1 40 0 Z" fill={c as string} stroke={NIGHT} strokeWidth="3" />
              <circle cy="-2" r="12" fill={c as string} stroke={NIGHT} strokeWidth="3" />
            </g>
          ))}
          {/* bubbles */}
          {[
            { x: 22, y: 92, w: 128, t: "Want feedback?", fill: W, ink: NIGHT, tail: "M60 124 l-6 18 l20 -18" },
            { x: 140, y: 26, w: 128, t: "Here's my v2!", fill: SUN, ink: NIGHT, tail: "M196 58 l2 20 l14 -20" },
            { x: 254, y: 92, w: 128, t: "Let's team up", fill: W, ink: NIGHT, tail: "M316 124 l4 18 l14 -18" },
          ].map((b) => (
            <g key={b.t}>
              <rect x={b.x} y={b.y} width={b.w} height="32" rx="16" fill={b.fill} stroke={NIGHT} strokeWidth="3" />
              <path d={b.tail} fill={b.fill} stroke={NIGHT} strokeWidth="3" strokeLinejoin="round" />
              <path d={`M${b.x + 16} ${b.y + 29} H${b.x + b.w - 16}`} stroke={b.fill} strokeWidth="5" />
              <text x={b.x + b.w / 2} y={b.y + 21} textAnchor="middle" fill={b.ink} fontFamily="var(--font-display), sans-serif" fontSize="14.5" fontWeight="600">
                {b.t}
              </text>
            </g>
          ))}
          {/* sparkles */}
          <path d="M360 40 v14 M353 47 h14 M40 40 v10 M35 45 h10" stroke={SUN} strokeWidth="3" />
        </svg>
      );
  }
}

const BINK = "#111111";

/** Build Room: a workbench in progress — a sketch pinned up, a cardboard model on version 2, tape and a star for sharing. */
export function BuildRoomArt({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 360 200" className={className} aria-hidden xmlns="http://www.w3.org/2000/svg" strokeLinecap="round" strokeLinejoin="round">
      {/* pinned sketch */}
      <g transform="rotate(-5 80 70)">
        <rect x="26" y="18" width="104" height="96" fill={BINK} transform="translate(5 5)" />
        <rect x="26" y="18" width="104" height="96" fill="#fff" stroke={BINK} strokeWidth="3.5" />
        <path d="M40 42 h76 M40 56 h56" stroke={BINK} strokeWidth="2.5" strokeDasharray="2 6" />
        <path d="M48 98 L62 70 L78 88 L92 66 L112 98 Z" fill="none" stroke="#3F408C" strokeWidth="3.5" />
        <circle cx="78" cy="10" r="7" fill="#FF5A36" stroke={BINK} strokeWidth="3" />
      </g>
      {/* bench */}
      <rect x="10" y="168" width="340" height="12" fill="#C99A66" stroke={BINK} strokeWidth="3.5" />
      {/* cardboard model, version 2 */}
      <rect x="160" y="96" width="120" height="72" fill={BINK} transform="translate(6 6)" />
      <rect x="160" y="96" width="120" height="72" fill="#E8C39A" stroke={BINK} strokeWidth="3.5" />
      <path d="M160 96 L188 70 H252 L280 96" fill="#fff" stroke={BINK} strokeWidth="3.5" />
      <rect x="184" y="116" width="28" height="28" fill="#7CC4FF" stroke={BINK} strokeWidth="3" />
      <rect x="230" y="116" width="30" height="52" fill="#FED700" stroke={BINK} strokeWidth="3" />
      <g transform="rotate(8 300 74)">
        <rect x="282" y="62" width="44" height="24" fill="#6EE7B7" stroke={BINK} strokeWidth="3" />
        <text x="304" y="80" textAnchor="middle" fill={BINK} className="font-display" fontSize="14" fontWeight="900">v2</text>
      </g>
      {/* tape and a share star */}
      <circle cx="120" cy="152" r="14" fill="#FED700" stroke={BINK} strokeWidth="3.5" />
      <circle cx="120" cy="152" r="5" fill="#fff" stroke={BINK} strokeWidth="2.5" />
      <path d="M326 118 l5 -14 l5 14 l14 5 l-14 5 l-5 14 l-5 -14 l-14 -5 Z" fill="#fff" stroke={BINK} strokeWidth="3" />
    </svg>
  );
}
