import { FreeToJoin } from "@/components/ui/FreeToJoin";

/**
 * Homepage hero illustration: "ideas in action". A redesign of the first zine hero (commit 301c943: thought
 * bubble, workbench, rolling table, Idea Shop) with the same frame, layout, numbered circles, arrows and
 * characters, and new scenes for both kinds of student, the ones who make things and the ones who develop ideas:
 *  1 Curiosity (top left): a "what if…?" thought bubble full of doodles: a paper plane, a question, a spark.
 *  2 Experiment (bottom left): a student testing a cardboard marble run on the workbench.
 *  3 Collaborate (bottom right): a friend adds a sticky note to the idea board; a "yes, and…" bubble.
 *  4 Share (top right): the student-run Idea Swap stall, where ideas are pitched and traded.
 * The TinkerGram mascot (the live site's artwork, transparent) walks the dashed path along the foot carrying its
 * FREE TO JOIN sign. Positions are in container units (cqw), so it always stays inside the drawing.
 * Style: 3–4px black outlines, flat fills, hard offset shadows. Motion in globals.css (.scene-*), still for reduced motion.
 */
const INK = "#111111";
const INDIGO = "#3F408C";
const SUN = "#FED700";
const WHITE = "#FFFFFF";
const TOMATO = "#FF5A36";
const MINT = "#6EE7B7";
const SKY = "#7CC4FF";
const LILAC = "#DADBF5";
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

/** A square sticky note with a hard shadow and two scribbled lines. */
function Note({ x, y, fill, r = 0 }: { x: number; y: number; fill: string; r?: number }) {
  return (
    <g transform={`rotate(${r} ${x + 13} ${y + 13})`}>
      <rect x={x + 3} y={y + 3} width="26" height="26" fill={INK} />
      <rect x={x} y={y} width="26" height="26" fill={fill} stroke={INK} strokeWidth="3" />
      <path d={`M${x + 6} ${y + 10} h14 M${x + 6} ${y + 17} h9`} stroke={INK} strokeWidth="2.5" />
    </g>
  );
}

function SceneArt() {
  return (
    <svg
      viewBox="0 0 640 560"
      className="absolute inset-0 h-full w-full"
      role="img"
      aria-label="Ideas in action, in four scenes. 1, a student wonders what if, with doodles of a paper plane, a question and a spark. 2, they test a cardboard marble run on the workbench. 3, a friend adds a sticky note to their idea board and says yes, and. 4, students share and pitch ideas at a student-run Idea Swap stall. The TinkerGram mascot walks along the bottom holding a Free to join sign."
      xmlns="http://www.w3.org/2000/svg"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* the path along the foot, where the mascot walks */}
      <path d="M18 532 H622" stroke={INK} strokeWidth="3.5" strokeDasharray="3 13" />

      {/* ================= 1 · CURIOSITY: the "what if…?" thought bubble ================= */}
      <g>
        <g transform="translate(-164 6)">
          <path
            d="M226 92 C214 60 252 38 280 52 C292 24 344 22 356 48 C380 28 424 42 420 74 C450 82 452 124 426 136 C436 164 404 186 378 174 C366 198 322 200 308 180 C284 198 244 190 242 164 C210 166 196 132 216 116 C200 104 208 88 226 92 Z"
            fill={INK}
            transform="translate(7 7)"
          />
          <path
            d="M226 92 C214 60 252 38 280 52 C292 24 344 22 356 48 C380 28 424 42 420 74 C450 82 452 124 426 136 C436 164 404 186 378 174 C366 198 322 200 308 180 C284 198 244 190 242 164 C210 166 196 132 216 116 C200 104 208 88 226 92 Z"
            fill={WHITE}
            stroke={INK}
            strokeWidth="4"
          />
          <text x="318" y="92" textAnchor="middle" fill={INK} className="font-display" fontSize="21" fontWeight="900" style={{ fontStretch: "110%" }}>
            what if…?
          </text>
          {/* doodles: a paper plane on a loop, a question, a spark */}
          <path d="M228 166 C244 168 252 150 240 144 C228 138 226 156 246 156 C256 156 262 150 266 146" fill="none" stroke={INDIGO} strokeWidth="3" strokeDasharray="2 7" />
          <g transform="rotate(-14 284 136)">
            <path d="M266 140 L304 124 L288 152 Z" fill={WHITE} stroke={INK} strokeWidth="3.5" />
            <path d="M266 140 L288 140 L288 152" fill={LILAC} stroke={INK} strokeWidth="3" />
          </g>
          <g transform="rotate(8 340 138)">
            <rect x="324" y="112" width="34" height="40" fill={INK} transform="translate(3 3)" />
            <rect x="324" y="112" width="34" height="40" fill={SUN} stroke={INK} strokeWidth="3" />
            <text x="341" y="144" textAnchor="middle" fill={INK} className="font-display" fontSize="30" fontWeight="900">
              ?
            </text>
          </g>
          {/* idea bulb */}
          <g transform="translate(404 128)">
            <path className="scene-bulb" d="M0 -16 C-12 -16 -16 -3 -8 5 L-7 12 H7 L8 5 C16 -3 12 -16 0 -16 Z" fill={SUN} stroke={INK} strokeWidth="3.5" />
            <path d="M-5 17 H5" stroke={INK} strokeWidth="3.5" />
            <path d="M-22 -18 l-6 -5 M22 -18 l6 -5 M0 -26 v-7" stroke={INK} strokeWidth="3" />
          </g>
          <path d="M380 166 l3 -8 l3 8 l8 3 l-8 3 l-3 8 l-3 -8 l-8 -3 Z" fill={MINT} stroke={INK} strokeWidth="2.5" />
        </g>
        {/* bubble tail down to the student */}
        <circle cx="96" cy="226" r="10" fill={WHITE} stroke={INK} strokeWidth="3.5" />
        <circle cx="84" cy="252" r="6" fill={WHITE} stroke={INK} strokeWidth="3" />
        <Step x={36} y={46} n={1} />
      </g>

      {/* ================= 2 · EXPERIMENT: student testing a cardboard marble run ================= */}
      <g>
        {/* student */}
        <rect x="46" y="320" width="64" height="76" fill={INK} transform="translate(5 5)" />
        <path d="M46 396 V336 Q46 318 64 318 H92 Q110 318 110 336 V396 Z" fill={INDIGO} stroke={INK} strokeWidth="4" />
        <path d="M66 318 L78 340 L90 318" fill="none" stroke={SUN} strokeWidth="4" />
        <rect x="54" y="396" width="20" height="34" fill={INK} />
        <rect x="82" y="396" width="20" height="34" fill={INK} />
        <circle cx="78" cy="290" r="24" fill={SKIN_A} stroke={INK} strokeWidth="4" />
        <path d="M54 288 C52 262 76 256 92 266 C102 270 104 280 102 288 C94 278 80 276 66 282 Z" fill={INK} />
        <circle cx="86" cy="292" r="3" fill={INK} />
        <path d="M80 302 q7 5 13 0" stroke={INK} strokeWidth="3" fill="none" />
        {/* arm reaching to the marble run, dropping the marble in */}
        <path d="M104 344 Q130 346 156 326" stroke={INK} strokeWidth="11" fill="none" />
        <path d="M104 344 Q130 346 156 326" stroke={INDIGO} strokeWidth="5" fill="none" />
        <circle cx="158" cy="324" r="7" fill={SKIN_A} stroke={INK} strokeWidth="3" />

        {/* workbench */}
        <rect x="128" y="392" width="206" height="14" fill={INK} transform="translate(5 5)" />
        <rect x="128" y="392" width="206" height="14" fill={KRAFT_D} stroke={INK} strokeWidth="3.5" />
        <path d="M142 406 V436 M320 406 V436" stroke={INK} strokeWidth="7" />

        {/* the cardboard marble run: a box with zigzag ramps, a marble on its way down, a cup at the end */}
        <rect x="172" y="318" width="118" height="74" fill={INK} transform="translate(5 5)" />
        <rect x="172" y="318" width="118" height="74" fill={KRAFT} stroke={INK} strokeWidth="3.5" />
        <g stroke={INK} strokeWidth="4">
          <path d="M180 332 L268 342" />
          <path d="M282 352 L196 364" />
          <path d="M180 374 L262 384" />
        </g>
        <path d="M268 342 v6 M196 364 v6 M262 384 v4" stroke={KRAFT_D} strokeWidth="3" />
        <circle className="scene-marble" cx="196" cy="327" r="6.5" fill={TOMATO} stroke={INK} strokeWidth="3" />
        <path d="M206 322 h10 M210 316 h8" stroke={INK} strokeWidth="2.5" />
        <path d="M296 372 L300 392 H318 L322 372 Z" fill={MINT} stroke={INK} strokeWidth="3.5" />
        {/* tape strip and roll */}
        <rect x="238" y="312" width="30" height="10" fill={SUN} stroke={INK} strokeWidth="2.5" transform="rotate(-6 253 317)" />
        <circle cx="146" cy="381" r="10" fill={SUN} stroke={INK} strokeWidth="3.5" />
        <circle cx="146" cy="381" r="3.5" fill={WHITE} stroke={INK} strokeWidth="2.5" />
        {/* test label */}
        <g transform="rotate(-5 230 290)">
          <rect x="196" y="276" width="74" height="24" fill={INK} transform="translate(3 3)" />
          <rect x="196" y="276" width="74" height="24" fill={WHITE} stroke={INK} strokeWidth="3" />
          <text x="233" y="293" textAnchor="middle" fill={INK} className="font-display" fontSize="12.5" fontWeight="900" letterSpacing="0.5">
            TEST #1
          </text>
        </g>
        <Step x={134} y={262} n={2} />
      </g>

      {/* ================= 3 · COLLABORATE: a friend builds on the idea board ================= */}
      <g>
        {/* the idea board on an easel */}
        <path d="M424 384 L412 432 M516 384 L528 432 M470 384 V426" stroke={INK} strokeWidth="6" />
        <rect x="402" y="300" width="132" height="86" fill={INK} transform="translate(6 6)" />
        <rect x="402" y="300" width="132" height="86" fill={WHITE} stroke={INK} strokeWidth="4" />
        <Note x={412} y={312} fill={SUN} r={-4} />
        <Note x={452} y={318} fill={SKY} r={3} />
        <Note x={420} y={350} fill={MINT} r={2} />
        <Note x={494} y={344} fill={TOMATO} r={-6} />
        <path d="M444 326 C448 324 450 326 452 330 M468 346 C470 356 478 358 492 356" fill="none" stroke={INDIGO} strokeWidth="3" />
        <path d="M486 352 l7 4 l-6 5" fill="none" stroke={INDIGO} strokeWidth="3" />
        {/* the friend adding a note */}
        <rect x="546" y="318" width="50" height="70" fill={INK} transform="translate(5 5)" />
        <path d="M546 388 V334 Q546 318 562 318 H580 Q596 318 596 334 V388 Z" fill={TOMATO} stroke={INK} strokeWidth="4" />
        <rect x="552" y="388" width="17" height="40" fill={INK} />
        <rect x="575" y="388" width="17" height="40" fill={INK} />
        <path d="M550 344 Q536 344 526 352" stroke={INK} strokeWidth="11" fill="none" />
        <path d="M550 344 Q536 344 526 352" stroke={TOMATO} strokeWidth="5" fill="none" />
        <circle cx="522" cy="354" r="7" fill={SKIN_B} stroke={INK} strokeWidth="3" />
        <circle cx="571" cy="292" r="22" fill={SKIN_B} stroke={INK} strokeWidth="4" />
        <path d="M549 290 C548 266 572 260 590 272 C596 278 594 286 592 290 C584 280 562 278 549 290 Z" fill={INK} />
        <circle cx="562" cy="294" r="3" fill={INK} />
        <path d="M555 303 q6 6 13 1" stroke={INK} strokeWidth="3" fill="none" />
        {/* "yes, and…" speech bubble */}
        <g>
          <rect x="452" y="252" width="84" height="30" fill={INK} transform="translate(4 4)" />
          <rect x="452" y="252" width="84" height="30" fill={SUN} stroke={INK} strokeWidth="3.5" />
          <path d="M520 282 L534 296 L532 280" fill={SUN} stroke={INK} strokeWidth="3.5" />
          <path d="M519 280 H531" stroke={SUN} strokeWidth="4" />
          <text x="494" y="273" textAnchor="middle" fill={INK} className="font-display" fontSize="14" fontWeight="900">
            yes, and…
          </text>
        </g>
        <Step x={618} y={352} n={3} />
      </g>

      {/* ================= 4 · SHARE: the student-run Idea Swap ================= */}
      <g>
        {/* posts */}
        <path d="M392 108 V236 M604 108 V236" stroke={INK} strokeWidth="7" />
        {/* student pitching behind the counter, holding up an idea card */}
        <circle cx="500" cy="154" r="20" fill={SKIN_A} stroke={INK} strokeWidth="4" />
        <path d="M480 152 C478 130 500 124 516 132 C522 138 522 146 520 152 C510 142 494 140 480 152 Z" fill={INK} />
        <circle cx="508" cy="156" r="2.8" fill={INK} />
        <path d="M502 164 q6 4 11 0" stroke={INK} strokeWidth="3" fill="none" />
        <path d="M522 170 Q540 156 546 140" stroke={INK} strokeWidth="9" fill="none" />
        <g transform="rotate(8 556 128)">
          <rect x="540" y="114" width="34" height="26" fill={INK} transform="translate(3 3)" />
          <rect x="540" y="114" width="34" height="26" fill={WHITE} stroke={INK} strokeWidth="3" />
          <path d="M557 119 C551 119 549 125 553 129 V133 H561 V129 C565 125 563 119 557 119 Z" fill={SUN} stroke={INK} strokeWidth="2.2" />
        </g>
        <circle cx="547" cy="140" r="7" fill={SKIN_A} stroke={INK} strokeWidth="3" />
        {/* counter */}
        <rect x="378" y="176" width="240" height="60" fill={INK} transform="translate(7 7)" />
        <rect x="378" y="176" width="240" height="60" fill={INDIGO} stroke={INK} strokeWidth="4" />
        <text x="498" y="222" textAnchor="middle" fill={WHITE} className="font-display" fontSize="13" fontWeight="800" letterSpacing="2">
          STUDENT-RUN
        </text>
        {/* on the counter: a pitch card with a rising line, a stack of idea notes */}
        <rect x="396" y="140" width="46" height="36" fill={WHITE} stroke={INK} strokeWidth="3.5" />
        <path d="M402 168 L414 158 L424 162 L436 148" fill="none" stroke={TOMATO} strokeWidth="3.5" />
        <path d="M430 148 h6 v6" fill="none" stroke={TOMATO} strokeWidth="3" />
        <rect x="560" y="162" width="32" height="14" fill={MINT} stroke={INK} strokeWidth="3" />
        <rect x="556" y="150" width="32" height="14" fill={SKY} stroke={INK} strokeWidth="3" transform="rotate(-4 572 157)" />
        {/* awning */}
        <path d="M380 84 H616 V108 H380 Z" fill={INK} transform="translate(0 6)" />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <path key={i} d={`M${380 + i * 29.5} 84 h29.5 v22 a14.75 10 0 0 1 -29.5 0 Z`} fill={i % 2 ? WHITE : SUN} stroke={INK} strokeWidth="3.5" />
        ))}
        {/* sign */}
        <rect x="408" y="26" width="182" height="46" fill={SUN} transform="translate(6 6)" />
        <rect x="408" y="26" width="182" height="46" fill={INK} stroke={INK} strokeWidth="4" />
        <text x="499" y="59" textAnchor="middle" fill={SUN} className="font-display" fontSize="25" fontWeight="900" style={{ fontStretch: "115%" }}>
          IDEA SWAP
        </text>
        <path d="M440 72 V84 M558 72 V84" stroke={INK} strokeWidth="4" />
        {/* open sticker */}
        <g transform="rotate(-10 380 136)">
          <rect x="350" y="122" width="58" height="26" fill={INK} transform="translate(3 3)" />
          <rect x="350" y="122" width="58" height="26" fill={MINT} stroke={INK} strokeWidth="3" />
          <text x="379" y="140" textAnchor="middle" fill={INK} className="font-display" fontSize="13" fontWeight="900" letterSpacing="1">
            OPEN
          </text>
        </g>
        <Step x={612} y={30} n={4} />
      </g>

      {/* ================= arrows tying the scenes together ================= */}
      <Arrow d="M190 214 C196 236 204 248 212 262" head="M198 256 L213 265 L217 248" />
      <Arrow d="M340 352 C352 340 364 340 376 350" head="M364 340 L378 352 L362 360" />
      <Arrow d="M600 248 C604 238 604 226 600 216" head="M592 228 L600 213 L610 226" />
      {/* light sparkles */}
      <path d="M330 270 l4 -12 l4 12 l12 4 l-12 4 l-4 12 l-4 -12 l-12 -4 Z" fill={SKY} stroke={INK} strokeWidth="3" />
      <path d="M322 168 l3 -8 l3 8 l8 3 l-8 3 l-3 8 l-3 -8 l-8 -3 Z" fill={SUN} stroke={INK} strokeWidth="2.5" />
    </svg>
  );
}

/**
 * The hero drawing in a window frame on graph paper, with the mascot walking the path at its foot.
 * The drawing is a size container, so the mascot's walk (in cqw) scales with it and never leaves it.
 */
export function HeroScene() {
  return (
    <div className="relative border-[3px] border-ink bg-white shadow-[6px_6px_0_var(--color-brand)] sm:shadow-[10px_10px_0_var(--color-brand)]">
      <div className="flex items-center justify-between gap-3 border-b-[3px] border-ink bg-sun px-3 py-1.5">
        <span className="tag truncate text-[12px] text-ink">ideas-in-action.zine</span>
        <span aria-hidden className="flex shrink-0 gap-1">
          <i className="block size-3 border-2 border-ink bg-white" />
          <i className="block size-3 border-2 border-ink bg-white" />
        </span>
      </div>
      <div className="bg-grid @container relative w-full overflow-hidden" style={{ aspectRatio: "640 / 560" }}>
        <SceneArt />
        <div aria-hidden className="scene-mascot absolute left-0" style={{ width: "14cqw", bottom: "4.2%" }}>
          <div className="scene-mascot-step">
            <FreeToJoin className="block h-auto w-full" label="" />
          </div>
        </div>
      </div>
    </div>
  );
}
