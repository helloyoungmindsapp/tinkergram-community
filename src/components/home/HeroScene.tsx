import { FreeToJoin } from "@/components/ui/FreeToJoin";

/**
 * Hero illustration: one idea's journey from a real problem to something people want, in four scenes
 * (a Z path: top left → top right → bottom left → bottom right). It shows both ways in: making
 * (Build Room) and turning an idea into a venture (Startup IRL).
 *  1 Notice: a student spots a problem with a magnifying glass (a dripping tap filling a bucket).
 *  2 Imagine: "what if…?" ideas on sticky notes; one is circled.
 *  3 Experiment: a cardboard drip-catcher tested on the workbench.
 *  4 Pitch: a student presents "who needs it?" and a listener answers "I'd use it!".
 * The mascot strolls the dashed path along the foot with its FREE TO JOIN sign; the band below y 450 is
 * kept clear for it. Positions are in container units (cqw), so it always stays inside the drawing.
 * Style: 3–4px black outlines, flat fills, hard offset shadows. Motion in globals.css (.scene-*), off for reduced motion.
 */
const INK = "#111111";
const INDIGO = "#3F408C";
const SUN = "#FED700";
const WHITE = "#FFFFFF";
const TOMATO = "#FF5A36";
const MINT = "#6EE7B7";
const SKY = "#7CC4FF";
const KRAFT = "#E8C39A";
const KRAFT_D = "#C99A66";
const SKIN_A = "#B97A4F";
const SKIN_B = "#8D5A3B";

function Step({ x, y, n }: { x: number; y: number; n: number }) {
  return (
    <g>
      <circle cx={x + 3} cy={y + 3} r="17" fill={INK} />
      <circle cx={x} cy={y} r="17" fill={SUN} stroke={INK} strokeWidth="3.5" />
      <text x={x} y={y + 7} textAnchor="middle" fill={INK} className="font-display" fontSize="20" fontWeight="900">
        {n}
      </text>
    </g>
  );
}

function Arrow({ d, head }: { d: string; head: string }) {
  return (
    <g fill="none" stroke={INK} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
      <path d={head} />
    </g>
  );
}

/** A standing student: head at (cx, cy), body below, facing right (dir 1) or left (dir -1). */
function Person({ cx, cy, skin, shirt, dir = 1, legs = 30 }: { cx: number; cy: number; skin: string; shirt: string; dir?: 1 | -1; legs?: number }) {
  return (
    <g>
      <rect x={cx - 23} y={cy + 31} width="56" height="62" fill={INK} />
      <path d={`M${cx - 28} ${cy + 92} V${cy + 44} Q${cx - 28} ${cy + 26} ${cx - 10} ${cy + 26} H${cx + 10} Q${cx + 28} ${cy + 26} ${cx + 28} ${cy + 44} V${cy + 92} Z`} fill={shirt} stroke={INK} strokeWidth="4" />
      {legs > 0 && (
        <>
          <rect x={cx - 22} y={cy + 92} width="17" height={legs} fill={INK} />
          <rect x={cx + 5} y={cy + 92} width="17" height={legs} fill={INK} />
        </>
      )}
      <circle cx={cx} cy={cy} r="22" fill={skin} stroke={INK} strokeWidth="4" />
      <path d={`M${cx - 22} ${cy - 2} C${cx - 24} ${cy - 26} ${cx + 2} ${cy - 32} ${cx + 18} ${cy - 20} C${cx + 24} ${cy - 14} ${cx + 24} ${cy - 6} ${cx + 22} ${cy - 2} C${cx + 12} ${cy - 12} ${cx - 8} ${cy - 14} ${cx - 22} ${cy - 2} Z`} fill={INK} />
      <circle cx={cx + 8 * dir} cy={cy + 2} r="3" fill={INK} />
      <path d={`M${cx + 2 * dir} ${cy + 11} q${6 * dir} 5 ${12 * dir} 0`} stroke={INK} strokeWidth="3" fill="none" />
    </g>
  );
}

/** A sticky note with two short lines of handwriting. */
function Note({ x, y, fill, tilt, lines }: { x: number; y: number; fill: string; tilt: number; lines: [string, string] }) {
  return (
    <g transform={`rotate(${tilt} ${x + 27} ${y + 23})`}>
      <rect x={x + 3} y={y + 3} width="54" height="46" fill={INK} />
      <rect x={x} y={y} width="54" height="46" fill={fill} stroke={INK} strokeWidth="3" />
      {lines.map((t, i) => (
        <text key={t} x={x + 27} y={y + 20 + i * 14} textAnchor="middle" fill={INK} className="font-display" fontSize="11" fontWeight="800">
          {t}
        </text>
      ))}
    </g>
  );
}

function SceneArt() {
  return (
    <svg
      viewBox="0 0 640 560"
      className="absolute inset-0 h-full w-full"
      role="img"
      aria-label="An idea's journey in four steps. 1, a student notices a problem: a dripping tap. 2, ideas on sticky notes ask what if, and one is chosen. 3, a cardboard drip-catcher is tested on the workbench. 4, a student pitches the idea with a chart, and a listener says: I'd use it! The TinkerGram mascot walks along the bottom holding a Free to join sign."
      xmlns="http://www.w3.org/2000/svg"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* the path along the foot, where the mascot walks */}
      <path d="M18 532 H622" stroke={INK} strokeWidth="3.5" strokeDasharray="3 13" />

      {/* ================= 1 · NOTICE: a problem worth solving ================= */}
      <g>
        <g transform="rotate(-3 150 42)">
          <rect x="68" y="28" width="168" height="30" fill={INK} transform="translate(4 4)" />
          <rect x="68" y="28" width="168" height="30" fill={TOMATO} stroke={INK} strokeWidth="3" />
          <text x="152" y="49" textAnchor="middle" fill={INK} className="font-display" fontSize="15" fontWeight="900" letterSpacing="0.5">
            PROBLEM SPOTTED!
          </text>
        </g>
        {/* pipe and tap */}
        <rect x="176" y="82" width="86" height="14" fill={WHITE} stroke={INK} strokeWidth="3.5" />
        <rect x="248" y="96" width="14" height="20" fill={WHITE} stroke={INK} strokeWidth="3.5" />
        <rect x="236" y="68" width="38" height="10" fill={TOMATO} stroke={INK} strokeWidth="3" />
        <path d="M255 78 V82" stroke={INK} strokeWidth="4" />
        {/* drips */}
        <path d="M255 126 C250 134 250 140 255 140 C260 140 260 134 255 126 Z" fill={SKY} stroke={INK} strokeWidth="2.5" />
        <path d="M255 154 C250 162 250 168 255 168 C260 168 260 162 255 154 Z" fill={SKY} stroke={INK} strokeWidth="2.5" />
        <text x="282" y="150" fill={INK} className="font-display" fontSize="12" fontWeight="900" transform="rotate(8 282 150)">
          drip!
        </text>
        {/* bucket filling up */}
        <path d="M226 196 L292 196 L284 248 L234 248 Z" fill={INK} transform="translate(5 5)" />
        <path d="M226 196 L292 196 L284 248 L234 248 Z" fill={WHITE} stroke={INK} strokeWidth="4" />
        <path d="M231 212 H287" stroke={SKY} strokeWidth="6" />
        <path d="M240 196 C240 182 278 182 278 196" fill="none" stroke={INK} strokeWidth="3" />
        {/* the student and the magnifying glass */}
        <Person cx={92} cy={146} skin={SKIN_A} shirt={INDIGO} legs={22} />
        <path d="M116 190 Q132 196 142 182" stroke={INK} strokeWidth="11" fill="none" />
        <path d="M116 190 Q132 196 142 182" stroke={INDIGO} strokeWidth="5" fill="none" />
        <circle cx="144" cy="180" r="7" fill={SKIN_A} stroke={INK} strokeWidth="3" />
        <path d="M148 175 L160 162" stroke={INK} strokeWidth="6" />
        <circle cx="172" cy="150" r="17" fill={WHITE} fillOpacity="0.7" stroke={INK} strokeWidth="4" />
        <path d="M164 144 q4 -6 10 -6" stroke={SKY} strokeWidth="3" fill="none" />
        <Step x={36} y={42} n={1} />
      </g>

      {/* ================= 2 · IMAGINE: what if…? ================= */}
      <g>
        <rect x="350" y="36" width="196" height="150" fill={INK} transform="translate(6 6)" />
        <rect x="350" y="36" width="196" height="150" fill={WHITE} stroke={INK} strokeWidth="4" />
        <rect x="350" y="36" width="196" height="26" fill={SUN} stroke={INK} strokeWidth="4" />
        <text x="448" y="55" textAnchor="middle" fill={INK} className="font-display" fontSize="15" fontWeight="900" style={{ fontStretch: "115%" }}>
          WHAT IF…?
        </text>
        <Note x={362} y={76} fill={SUN} tilt={-4} lines={["auto-off", "tap?"]} />
        <Note x={424} y={80} fill={MINT} tilt={3} lines={["catch the", "drips?"]} />
        <Note x={486} y={76} fill={SKY} tilt={-2} lines={["drip", "alarm?"]} />
        <ellipse cx="451" cy="103" rx="38" ry="33" fill="none" stroke={INDIGO} strokeWidth="3.5" />
        <path d="M372 156 h40 M372 168 h28 M430 156 h44 M494 160 h34" stroke={INK} strokeWidth="2.5" strokeDasharray="1 7" />
        {/* the second student, pointing at the board */}
        <Person cx={594} cy={128} skin={SKIN_B} shirt={TOMATO} dir={-1} legs={22} />
        <path d="M568 172 Q556 162 548 150" stroke={INK} strokeWidth="11" fill="none" />
        <path d="M568 172 Q556 162 548 150" stroke={TOMATO} strokeWidth="5" fill="none" />
        <circle cx="546" cy="148" r="7" fill={SKIN_B} stroke={INK} strokeWidth="3" />
        <g transform="translate(594 70)">
          <path className="scene-bulb" d="M0 -16 C-12 -16 -16 -3 -8 5 L-7 12 H7 L8 5 C16 -3 12 -16 0 -16 Z" fill={SUN} stroke={INK} strokeWidth="3.5" />
          <path d="M-5 17 H5" stroke={INK} strokeWidth="3.5" />
          <path d="M-22 -18 l-6 -5 M22 -18 l6 -5 M0 -26 v-7" stroke={INK} strokeWidth="3" />
        </g>
        <Step x={330} y={30} n={2} />
      </g>

      {/* ================= 3 · EXPERIMENT: test it on the workbench ================= */}
      <g>
        <Person cx={78} cy={290} skin={SKIN_A} shirt={MINT} legs={40} />
        {/* arm reaching to the prototype, with a pencil */}
        <path d="M104 344 Q140 354 172 342" stroke={INK} strokeWidth="11" fill="none" />
        <path d="M104 344 Q140 354 172 342" stroke={MINT} strokeWidth="5" fill="none" />
        <circle cx="174" cy="341" r="7" fill={SKIN_A} stroke={INK} strokeWidth="3" />
        <path d="M172 336 L188 318" stroke={SUN} strokeWidth="6" />
        <path d="M172 336 L188 318" stroke={INK} strokeWidth="1.5" />
        {/* workbench */}
        <rect x="128" y="392" width="206" height="14" fill={INK} transform="translate(5 5)" />
        <rect x="128" y="392" width="206" height="14" fill={KRAFT_D} stroke={INK} strokeWidth="3.5" />
        <path d="M142 406 V436 M320 406 V436" stroke={INK} strokeWidth="7" />
        {/* the cardboard drip-catcher */}
        <rect x="192" y="336" width="100" height="56" fill={INK} transform="translate(5 5)" />
        <rect x="192" y="336" width="100" height="56" fill={KRAFT} stroke={INK} strokeWidth="3.5" />
        <path d="M232 336 L222 318 H268 L258 336 Z" fill={WHITE} stroke={INK} strokeWidth="3.5" />
        <path d="M204 350 l14 14 M262 380 l12 -10" stroke={KRAFT_D} strokeWidth="3" />
        <g className="scene-spin">
          <circle cx="220" cy="370" r="12" fill={WHITE} stroke={INK} strokeWidth="3.5" />
          <path d="M220 370 V360" stroke={INK} strokeWidth="3" />
        </g>
        <circle cx="268" cy="356" r="6" fill={SUN} stroke={INK} strokeWidth="3" />
        {/* tape roll */}
        <circle cx="318" cy="380" r="11" fill={SUN} stroke={INK} strokeWidth="3.5" />
        <circle cx="318" cy="380" r="4" fill={WHITE} stroke={INK} strokeWidth="2.5" />
        {/* test label */}
        <g transform="rotate(-5 232 296)">
          <rect x="196" y="284" width="74" height="24" fill={INK} transform="translate(3 3)" />
          <rect x="196" y="284" width="74" height="24" fill={WHITE} stroke={INK} strokeWidth="3" />
          <text x="233" y="301" textAnchor="middle" fill={INK} className="font-display" fontSize="12.5" fontWeight="900" letterSpacing="0.5">
            TEST #1
          </text>
        </g>
        <Step x={152} y={262} n={3} />
      </g>

      {/* ================= 4 · PITCH: who needs it? ================= */}
      <g>
        {/* easel and chart */}
        <path d="M446 382 L432 446 M540 382 L554 446" stroke={INK} strokeWidth="7" />
        <rect x="418" y="270" width="150" height="112" fill={INK} transform="translate(6 6)" />
        <rect x="418" y="270" width="150" height="112" fill={WHITE} stroke={INK} strokeWidth="4" />
        <text x="493" y="292" textAnchor="middle" fill={INK} className="font-display" fontSize="12" fontWeight="900" letterSpacing="0.5">
          WHO NEEDS IT?
        </text>
        <rect x="440" y="340" width="22" height="28" fill={SUN} stroke={INK} strokeWidth="3" />
        <rect x="474" y="324" width="22" height="44" fill={MINT} stroke={INK} strokeWidth="3" />
        <rect x="508" y="306" width="22" height="62" fill={INDIGO} stroke={INK} strokeWidth="3" />
        <path d="M432 368 H548" stroke={INK} strokeWidth="3" />
        {/* the presenter, with a pointer */}
        <Person cx={600} cy={318} skin={SKIN_A} shirt={SUN} dir={-1} legs={34} />
        <path d="M574 352 Q562 342 554 334" stroke={INK} strokeWidth="11" fill="none" />
        <path d="M574 352 Q562 342 554 334" stroke={SUN} strokeWidth="5" fill="none" />
        <circle cx="552" cy="332" r="7" fill={SKIN_A} stroke={INK} strokeWidth="3" />
        <path d="M548 330 L524 312" stroke={INK} strokeWidth="4" />
        {/* a listener on a bench: the first person who wants it */}
        <circle cx="384" cy="388" r="19" fill={SKIN_B} stroke={INK} strokeWidth="4" />
        <path d="M365 386 C364 366 386 362 400 372 C404 378 404 384 403 386 C394 378 378 377 365 386 Z" fill={INK} />
        <circle cx="391" cy="390" r="2.8" fill={INK} />
        <path d="M361 446 V424 Q361 410 375 410 H393 Q407 410 407 424 V446 Z" fill={SKY} stroke={INK} strokeWidth="4" />
        <path d="M350 446 H418" stroke={INK} strokeWidth="6" />
        <rect x="338" y="326" width="78" height="28" fill={INK} transform="translate(3 3)" />
        <rect x="338" y="326" width="78" height="28" fill={SUN} stroke={INK} strokeWidth="3" />
        <path d="M368 354 L374 366 L382 354" fill={SUN} stroke={INK} strokeWidth="3" />
        <text x="377" y="345" textAnchor="middle" fill={INK} className="font-display" fontSize="11.5" fontWeight="900">
          I&apos;d use it!
        </text>
        <Step x={620} y={266} n={4} />
      </g>

      {/* ================= arrows tying the story together ================= */}
      <Arrow d="M300 112 C312 98 324 98 336 106" head="M323 97 L337 106 L323 115" />
      <Arrow d="M376 200 C352 236 318 254 284 268" head="M292 254 L282 269 L299 274" />
      <Arrow d="M302 312 C312 330 318 336 330 338" head="M318 330 L332 339 L319 348" />
      {/* light sparkles */}
      <path d="M318 172 l4 -12 l4 12 l12 4 l-12 4 l-4 12 l-4 -12 l-12 -4 Z" fill={SKY} stroke={INK} strokeWidth="3" />
      <path d="M586 236 l3 -8 l3 8 l8 3 l-8 3 l-3 8 l-3 -8 l-8 -3 Z" fill={SUN} stroke={INK} strokeWidth="2.5" />
    </svg>
  );
}

/**
 * The hero drawing in a window frame on graph paper, with the mascot walking the path at its foot.
 * The frame is a size container, so the mascot's walk (in cqw) scales with the drawing.
 */
export function HeroScene() {
  return (
    <div className="relative border-[3px] border-ink bg-white shadow-[6px_6px_0_var(--color-ink)] lg:shadow-[10px_10px_0_var(--color-brand)]">
      <div className="flex items-center justify-between gap-3 border-b-[3px] border-ink bg-sun px-3 py-1.5">
        <span className="tag text-[12px] text-ink">from-problem-to-startup.zine</span>
        <span aria-hidden className="flex gap-1">
          <i className="block size-3 border-2 border-ink bg-white" />
          <i className="block size-3 border-2 border-ink bg-white" />
        </span>
      </div>
      <div className="bg-grid @container relative w-full" style={{ aspectRatio: "640 / 560" }}>
        <SceneArt />
        <div aria-hidden className="scene-mascot absolute left-0" style={{ width: "11.5cqw", bottom: "4.4%" }}>
          <div className="scene-mascot-bob">
            <FreeToJoin className="h-auto w-full" label="" />
          </div>
        </div>
      </div>
    </div>
  );
}
