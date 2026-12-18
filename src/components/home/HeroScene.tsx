import { FreeToJoin } from "@/components/ui/FreeToJoin";

/**
 * Hero illustration: one idea's whole journey, in four connected scenes that loop round the drawing.
 *  1 Imagine (top left): a student wonders "what if tables could roll?" (a real idea from a Silly Idea workshop).
 *  2 Experiment (bottom left): the cardboard prototype on bottle-cap wheels, tested on the workbench.
 *  3 Innovate (bottom right): someone happily rolling their table across the room.
 *  4 Start up (top right): the student-run Idea Shop selling it.
 * The mascot strolls the dashed path along the foot, carrying its FREE TO JOIN sign; it stays small so the
 * story leads. Positions are in container units (cqw), so it always stays inside the drawing.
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

function SceneArt() {
  return (
    <svg
      viewBox="0 0 640 560"
      className="absolute inset-0 h-full w-full"
      role="img"
      aria-label="An idea's journey in four steps. 1, a student imagines tables that roll. 2, they build a cardboard prototype on bottle-cap wheels. 3, someone happily rolls their table across the room. 4, the student sells it at their own Idea Shop. The TinkerGram mascot walks along the bottom holding a Free to join sign."
      xmlns="http://www.w3.org/2000/svg"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* the path along the foot, where the mascot walks */}
      <path d="M18 532 H622" stroke={INK} strokeWidth="3.5" strokeDasharray="3 13" />

      {/* ================= 1 · IMAGINE: the thought bubble ================= */}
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
          {/* the sketch inside: a table that rolls */}
          <g stroke={INDIGO} strokeWidth="4" fill="none">
            <path d="M266 124 L360 118" />
            <path d="M278 126 L276 152 M348 120 L350 146" />
            <circle cx="276" cy="158" r="7" fill={TOMATO} stroke={INK} strokeWidth="3" />
            <circle cx="350" cy="152" r="7" fill={TOMATO} stroke={INK} strokeWidth="3" />
            <path d="M246 150 h-14 M250 138 h-18 M252 162 h-12" stroke={INK} strokeWidth="3" />
          </g>
          <text x="306" y="96" textAnchor="middle" fill={INK} className="font-display" fontSize="18" fontWeight="900" style={{ fontStretch: "110%" }}>
            what if tables
          </text>
          <text x="306" y="112" textAnchor="middle" fill={INK} className="font-display" fontSize="13" fontWeight="800" letterSpacing="1">
            COULD ROLL?
          </text>
          {/* idea bulb */}
          <g transform="translate(404 128)">
            <path className="scene-bulb" d="M0 -16 C-12 -16 -16 -3 -8 5 L-7 12 H7 L8 5 C16 -3 12 -16 0 -16 Z" fill={SUN} stroke={INK} strokeWidth="3.5" />
            <path d="M-5 17 H5" stroke={INK} strokeWidth="3.5" />
            <path d="M-22 -18 l-6 -5 M22 -18 l6 -5 M0 -26 v-7" stroke={INK} strokeWidth="3" />
          </g>
        </g>
        {/* bubble tail down to the student */}
        <circle cx="96" cy="226" r="10" fill={WHITE} stroke={INK} strokeWidth="3.5" />
        <circle cx="84" cy="252" r="6" fill={WHITE} stroke={INK} strokeWidth="3" />
        <Step x={36} y={46} n={1} />
      </g>

      {/* ================= 2 · EXPERIMENT: student, workbench, prototype ================= */}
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
        {/* arm reaching to the prototype, with a pencil */}
        <path d="M104 344 Q128 352 150 340" stroke={INK} strokeWidth="11" fill="none" />
        <path d="M104 344 Q128 352 150 340" stroke={INDIGO} strokeWidth="5" fill="none" />
        <circle cx="152" cy="339" r="7" fill={SKIN_A} stroke={INK} strokeWidth="3" />
        <path d="M150 334 L170 312" stroke={SUN} strokeWidth="6" />
        <path d="M150 334 L170 312" stroke={INK} strokeWidth="1.5" />

        {/* workbench */}
        <rect x="128" y="392" width="206" height="14" fill={INK} transform="translate(5 5)" />
        <rect x="128" y="392" width="206" height="14" fill={KRAFT_D} stroke={INK} strokeWidth="3.5" />
        <path d="M142 406 V436 M320 406 V436" stroke={INK} strokeWidth="7" />

        {/* the cardboard prototype */}
        <rect x="178" y="336" width="128" height="16" fill={KRAFT} stroke={INK} strokeWidth="3.5" />
        <path d="M196 352 V372 M288 352 V372" stroke={INK} strokeWidth="7" />
        <path d="M206 336 l14 16 M246 336 l12 16" stroke={KRAFT_D} strokeWidth="3" />
        <g className="scene-spin">
          <circle cx="196" cy="381" r="10" fill={TOMATO} stroke={INK} strokeWidth="3.5" />
          <path d="M190 381 h12 M196 375 v12" stroke={INK} strokeWidth="2.5" />
        </g>
        <g className="scene-spin">
          <circle cx="288" cy="381" r="10" fill={TOMATO} stroke={INK} strokeWidth="3.5" />
          <path d="M282 381 h12 M288 375 v12" stroke={INK} strokeWidth="2.5" />
        </g>
        {/* tape strip and roll */}
        <rect x="226" y="330" width="30" height="10" fill={SUN} stroke={INK} strokeWidth="2.5" transform="rotate(-6 241 335)" />
        <circle cx="318" cy="380" r="11" fill={SUN} stroke={INK} strokeWidth="3.5" />
        <circle cx="318" cy="380" r="4" fill={WHITE} stroke={INK} strokeWidth="2.5" />
        {/* test label */}
        <g transform="rotate(-5 230 300)">
          <rect x="196" y="286" width="74" height="24" fill={INK} transform="translate(3 3)" />
          <rect x="196" y="286" width="74" height="24" fill={WHITE} stroke={INK} strokeWidth="3" />
          <text x="233" y="303" textAnchor="middle" fill={INK} className="font-display" fontSize="12.5" fontWeight="900" letterSpacing="0.5">
            TEST #1
          </text>
        </g>
        <Step x={134} y={262} n={2} />
      </g>

      {/* ================= 3 · INNOVATE: someone using it ================= */}
      <g>
        {/* motion lines */}
        <path d="M382 372 h24 M376 390 h30 M386 408 h20" stroke={INK} strokeWidth="4" />
        {/* the rolling table with a plant and a glass */}
        <rect x="416" y="364" width="118" height="14" fill={INK} transform="translate(5 5)" />
        <rect x="416" y="364" width="118" height="14" fill={INDIGO} stroke={INK} strokeWidth="3.5" />
        <path d="M430 378 V408 M520 378 V408" stroke={INK} strokeWidth="7" />
        <g className="scene-spin">
          <circle cx="430" cy="418" r="11" fill={MINT} stroke={INK} strokeWidth="3.5" />
          <path d="M424 418 h12 M430 412 v12" stroke={INK} strokeWidth="2.5" />
        </g>
        <g className="scene-spin">
          <circle cx="520" cy="418" r="11" fill={MINT} stroke={INK} strokeWidth="3.5" />
          <path d="M514 418 h12 M520 412 v12" stroke={INK} strokeWidth="2.5" />
        </g>
        <path d="M434 364 L438 338 H462 L466 364 Z" fill={TOMATO} stroke={INK} strokeWidth="3.5" />
        <path d="M450 338 C440 322 432 316 428 306 M450 338 C454 318 466 312 474 304 M450 338 V312" stroke={INK} strokeWidth="3.5" fill="none" />
        <ellipse cx="428" cy="306" rx="8" ry="5" fill={MINT} stroke={INK} strokeWidth="3" />
        <ellipse cx="474" cy="304" rx="8" ry="5" fill={MINT} stroke={INK} strokeWidth="3" />
        <ellipse cx="450" cy="310" rx="5" ry="8" fill={MINT} stroke={INK} strokeWidth="3" />
        <rect x="488" y="334" width="22" height="30" fill={SUN} stroke={INK} strokeWidth="3.5" />
        <path d="M502 334 L508 316" stroke={INK} strokeWidth="3" />
        {/* the person pushing it */}
        <rect x="546" y="318" width="50" height="70" fill={INK} transform="translate(5 5)" />
        <path d="M546 388 V334 Q546 318 562 318 H580 Q596 318 596 334 V388 Z" fill={TOMATO} stroke={INK} strokeWidth="4" />
        <rect x="552" y="388" width="17" height="40" fill={INK} />
        <rect x="575" y="388" width="17" height="40" fill={INK} transform="rotate(10 583 388)" />
        <path d="M550 344 Q540 360 534 368" stroke={INK} strokeWidth="11" fill="none" />
        <path d="M550 344 Q540 360 534 368" stroke={TOMATO} strokeWidth="5" fill="none" />
        <circle cx="532" cy="370" r="7" fill={SKIN_B} stroke={INK} strokeWidth="3" />
        <circle cx="571" cy="292" r="22" fill={SKIN_B} stroke={INK} strokeWidth="4" />
        <path d="M549 290 C548 266 572 260 590 272 C596 278 594 286 592 290 C584 280 562 278 549 290 Z" fill={INK} />
        <circle cx="562" cy="294" r="3" fill={INK} />
        <path d="M555 303 q6 6 13 1" stroke={INK} strokeWidth="3" fill="none" />
        <Step x={618} y={352} n={3} />
      </g>

      {/* ================= 4 · START UP: the Idea Shop ================= */}
      <g>
        {/* posts */}
        <path d="M392 108 V236 M604 108 V236" stroke={INK} strokeWidth="7" />
        {/* seller behind the counter */}
        <circle cx="500" cy="154" r="20" fill={SKIN_A} stroke={INK} strokeWidth="4" />
        <path d="M480 152 C478 130 500 124 516 132 C522 138 522 146 520 152 C510 142 494 140 480 152 Z" fill={INK} />
        <circle cx="508" cy="156" r="2.8" fill={INK} />
        <path d="M502 164 q6 4 11 0" stroke={INK} strokeWidth="3" fill="none" />
        <path d="M522 170 Q540 150 548 134" stroke={INK} strokeWidth="9" fill="none" />
        <circle cx="550" cy="130" r="7" fill={SKIN_A} stroke={INK} strokeWidth="3" />
        {/* counter */}
        <rect x="378" y="176" width="240" height="60" fill={INK} transform="translate(7 7)" />
        <rect x="378" y="176" width="240" height="60" fill={INDIGO} stroke={INK} strokeWidth="4" />
        <text x="498" y="222" textAnchor="middle" fill={WHITE} className="font-display" fontSize="13" fontWeight="800" letterSpacing="2">
          STUDENT-RUN
        </text>
        {/* products on the counter */}
        <rect x="396" y="146" width="44" height="30" fill={KRAFT} stroke={INK} strokeWidth="3.5" />
        <circle cx="408" cy="166" r="4" fill={TOMATO} stroke={INK} strokeWidth="2" />
        <circle cx="428" cy="166" r="4" fill={TOMATO} stroke={INK} strokeWidth="2" />
        <path d="M402 156 h32" stroke={INK} strokeWidth="3" />
        <rect x="552" y="152" width="44" height="24" fill={KRAFT} stroke={INK} strokeWidth="3.5" />
        <path d="M558 162 h32" stroke={INK} strokeWidth="3" />
        {/* awning */}
        <path d="M380 84 H616 V108 H380 Z" fill={INK} transform="translate(0 6)" />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <path key={i} d={`M${380 + i * 29.5} 84 h29.5 v22 a14.75 10 0 0 1 -29.5 0 Z`} fill={i % 2 ? WHITE : SUN} stroke={INK} strokeWidth="3.5" />
        ))}
        {/* sign */}
        <rect x="408" y="26" width="182" height="46" fill={SUN} transform="translate(6 6)" />
        <rect x="408" y="26" width="182" height="46" fill={INK} stroke={INK} strokeWidth="4" />
        <text x="499" y="59" textAnchor="middle" fill={SUN} className="font-display" fontSize="27" fontWeight="900" style={{ fontStretch: "120%" }}>
          IDEA SHOP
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

      {/* ================= arrows tying the story together ================= */}
      <Arrow d="M190 214 C196 240 204 256 214 274" head="M200 268 L215 277 L219 260" />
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
 * The frame is a size container, so the mascot's walk (in cqw) scales with the drawing.
 */
export function HeroScene() {
  return (
    <div className="relative border-[3px] border-ink bg-white shadow-[6px_6px_0_var(--color-ink)] lg:shadow-[10px_10px_0_var(--color-brand)]">
      <div className="flex items-center justify-between gap-3 border-b-[3px] border-ink bg-sun px-3 py-1.5">
        <span className="tag text-[12px] text-ink">from-silly-idea-to-startup.zine</span>
        <span aria-hidden className="flex gap-1">
          <i className="block size-3 border-2 border-ink bg-white" />
          <i className="block size-3 border-2 border-ink bg-white" />
        </span>
      </div>
      <div className="bg-grid @container relative w-full" style={{ aspectRatio: "640 / 560" }}>
        <SceneArt />
        <div aria-hidden className="scene-mascot absolute left-0" style={{ width: "15cqw", bottom: "4.4%" }}>
          <div className="scene-mascot-bob">
            <FreeToJoin className="h-auto w-full" label="" />
          </div>
        </div>
      </div>
    </div>
  );
}
