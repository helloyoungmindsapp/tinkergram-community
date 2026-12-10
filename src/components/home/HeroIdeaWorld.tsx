/**
 * Hero illustration: "ideas can become anything".
 * One student imagines an idea (a real one from a Silly Idea workshop: wheels for tables).
 * Left, the making side: sketches, a cardboard prototype, tape, pencils, a paper-plane experiment.
 * Right, the "what it could become" side: a packaged product, someone using it, a little shop sign.
 * Hand-drawn arrows tie it into one world. A dashed path along the bottom is where the mascot walks
 * (HeroWorld positions the mascot over this drawing).
 */
const NIGHT = "#1D1E4A";
const INDIGO = "#3F408C";
const SUN = "#FED700";
const WHITE = "#FFFFFF";
const PAPER = "#F7F5EE";
const KRAFT = "#D9A86C";
const KRAFT_D = "#B9864C";

function Arrow({ d, head }: { d: string; head: string }) {
  return (
    <g fill="none" stroke={WHITE} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} strokeDasharray="1 0" />
      <path d={head} />
    </g>
  );
}

function Note({ x, y, r = 0, children, size = 17, color = WHITE }: { x: number; y: number; r?: number; children: string; size?: number; color?: string }) {
  return (
    <text x={x} y={y} transform={`rotate(${r} ${x} ${y})`} fill={color} className="font-display" fontSize={size} fontWeight="600">
      {children}
    </text>
  );
}

export function HeroIdeaWorld({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 640 560"
      className={className}
      role="img"
      aria-label="A student sketches an idea, wheels for tables. On one side they build a cardboard prototype with bottle-cap wheels; on the other, the idea becomes a packaged product someone is happily using, with a little shop sign. Hand-drawn arrows connect it all."
      xmlns="http://www.w3.org/2000/svg"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* ---------- the path along the bottom: imagine, make, share, start ---------- */}
      <path d="M14 520 C120 512 220 528 320 520 S520 512 626 520" fill="none" stroke={WHITE} strokeOpacity="0.35" strokeWidth="2.5" strokeDasharray="2 10" />
      <text x="320" y="552" textAnchor="middle" fill={WHITE} fillOpacity="0.6" className="font-mono" fontSize="11.5" fontWeight="700" letterSpacing="3">
        IMAGINE · MAKE · TEST · SHARE · START
      </text>

      {/* ---------- the thought bubble: the idea itself ---------- */}
      <g>
        <path
          d="M226 92 C214 60 252 38 280 52 C292 24 344 22 356 48 C380 28 424 42 420 74 C450 82 452 124 426 136 C436 164 404 186 378 174 C366 198 322 200 308 180 C284 198 244 190 242 164 C210 166 196 132 216 116 C200 104 208 88 226 92 Z"
          fill={WHITE}
          stroke={NIGHT}
          strokeWidth="3.5"
        />
        <circle cx="318" cy="214" r="9" fill={WHITE} stroke={NIGHT} strokeWidth="3" />
        <circle cx="326" cy="240" r="5.5" fill={WHITE} stroke={NIGHT} strokeWidth="2.5" />
        {/* sketch inside: a table that rolls */}
        <g stroke={INDIGO} strokeWidth="3" fill="none">
          <path d="M262 112 L362 106" />
          <path d="M262 112 L258 118 M362 106 L366 112" />
          <path d="M274 116 L272 146 M350 112 L352 142" />
          <circle cx="272" cy="152" r="7" />
          <circle cx="352" cy="148" r="7" />
          <path d="M240 150 h-12 M244 140 h-16 M246 160 h-10" strokeWidth="2.5" />
        </g>
        <text x="320" y="84" textAnchor="middle" fill={NIGHT} className="font-display" fontSize="16" fontWeight="700">
          what if tables could roll?
        </text>
        {/* light bulb doodle */}
        <g transform="translate(396 112)">
          <path d="M0 -14 C-11 -14 -14 -2 -7 5 L-6 11 H6 L7 5 C14 -2 11 -14 0 -14 Z" fill={SUN} stroke={NIGHT} strokeWidth="2.5" />
          <path d="M-5 15 H5" stroke={NIGHT} strokeWidth="2.5" />
        </g>
      </g>

      {/* ---------- LEFT: the making side ---------- */}
      {/* paper plane experiment */}
      <path d="M38 52 C70 40 96 70 128 58" fill="none" stroke={WHITE} strokeOpacity="0.55" strokeWidth="2.2" strokeDasharray="5 7" />
      <path d="M128 50 L170 60 L132 72 L136 62 Z" fill={WHITE} stroke={NIGHT} strokeWidth="2.5" />
      <path d="M136 62 L170 60" stroke={NIGHT} strokeWidth="2" />
      <Note x={22} y={86} r={-4} size={16}>
        flight test #5
      </Note>

      {/* pinned sketches */}
      <g transform="rotate(-7 70 190)">
        <rect x="26" y="140" width="92" height="104" fill={PAPER} stroke={NIGHT} strokeWidth="3" />
        <rect x="58" y="132" width="28" height="12" fill={SUN} opacity="0.9" />
        <g stroke={INDIGO} strokeWidth="2.5" fill="none">
          <circle cx="56" cy="178" r="15" />
          <circle cx="56" cy="178" r="4" />
          <path d="M80 168 h24 M80 180 h18 M38 214 h60 M38 226 h40" />
        </g>
      </g>
      <g transform="rotate(5 170 200)">
        <rect x="130" y="158" width="84" height="88" fill={WHITE} stroke={NIGHT} strokeWidth="3" />
        <circle cx="172" cy="162" r="4.5" fill="#E5484D" stroke={NIGHT} strokeWidth="1.5" />
        <g stroke={INDIGO} strokeWidth="2.5" fill="none">
          <path d="M146 196 L198 192 M150 198 L150 222 M194 194 L194 218" />
          <circle cx="150" cy="228" r="5" />
          <circle cx="194" cy="224" r="5" />
          <path d="M142 182 L202 236 M202 182 L142 236" stroke="#E5484D" strokeWidth="2" opacity="0.75" />
        </g>
      </g>
      <Note x={128} y={276} r={4} size={16}>
        v1: too wobbly
      </Note>

      {/* workbench */}
      <rect x="14" y="420" width="214" height="12" rx="2" fill={KRAFT} stroke={NIGHT} strokeWidth="3" />
      <path d="M30 432 V512 M212 432 V512" stroke={NIGHT} strokeWidth="5" />

      {/* pencil cup */}
      <path d="M34 386 H62 L58 420 H38 Z" fill={SUN} stroke={NIGHT} strokeWidth="3" />
      <path d="M42 386 L38 360 M50 386 L52 354 M56 386 L64 364" stroke={NIGHT} strokeWidth="3" />
      <path d="M38 360 l-2 -6 M52 354 l0 -6 M64 364 l2 -6" stroke="#E5484D" strokeWidth="3" />

      {/* tape roll */}
      <circle cx="86" cy="408" r="12" fill={WHITE} stroke={NIGHT} strokeWidth="3" />
      <circle cx="86" cy="408" r="5" fill={INDIGO} stroke={NIGHT} strokeWidth="2" />

      {/* cardboard prototype: a little table with bottle-cap wheels */}
      <g>
        <path d="M110 364 L206 358 L210 372 L112 378 Z" fill={KRAFT} stroke={NIGHT} strokeWidth="3" />
        <path d="M120 377 V404 M198 372 V400" stroke={KRAFT_D} strokeWidth="7" />
        <path d="M120 377 V404 M198 372 V400" stroke={NIGHT} strokeWidth="1.5" opacity="0.4" />
        <circle cx="120" cy="410" r="8" fill={SUN} stroke={NIGHT} strokeWidth="2.5" />
        <circle cx="198" cy="406" r="8" fill={SUN} stroke={NIGHT} strokeWidth="2.5" />
        <rect x="146" y="352" width="30" height="9" fill={WHITE} opacity="0.85" transform="rotate(-4 161 356)" />
      </g>
      <Note x={70} y={318} r={-5} size={16} color={SUN}>
        bottle caps = wheels!
      </Note>
      <Arrow d="M160 326 C162 336 166 344 172 352" head="M162 350 L172 354 L172 343" />

      {/* ---------- CENTRE: the student ---------- */}
      <g>
        {/* stool */}
        <path d="M290 470 L298 512 M350 470 L342 512 M298 498 H342" stroke={NIGHT} strokeWidth="5" />
        <rect x="282" y="460" width="76" height="12" rx="4" fill={KRAFT} stroke={NIGHT} strokeWidth="3" />
        {/* legs */}
        <path d="M304 460 L300 510 M336 460 L340 510" stroke={INDIGO} strokeWidth="14" />
        <path d="M304 460 L300 510 M336 460 L340 510" stroke={NIGHT} strokeWidth="1.5" opacity="0.35" />
        <path d="M288 514 Q300 504 310 514 Z M330 514 Q342 504 352 514 Z" fill={WHITE} stroke={NIGHT} strokeWidth="3" />
        {/* body */}
        <path d="M292 462 C288 410 296 384 320 380 C344 384 352 410 348 462 Z" fill={SUN} stroke={NIGHT} strokeWidth="3.5" />
        <path d="M308 382 Q320 394 332 382" fill="none" stroke={NIGHT} strokeWidth="2.5" />
        {/* sketchbook on the lap */}
        <g transform="rotate(-8 318 440)">
          <rect x="288" y="424" width="62" height="38" rx="3" fill={WHITE} stroke={NIGHT} strokeWidth="3" />
          <path d="M319 424 V462" stroke={NIGHT} strokeWidth="2" />
          <path d="M296 440 h16 M296 448 h12 M326 436 l14 0 M328 446 h10" stroke={INDIGO} strokeWidth="2.2" />
        </g>
        {/* arm holding the book */}
        <path d="M296 400 Q284 430 300 446" fill="none" stroke={NIGHT} strokeWidth="12" />
        <path d="M296 400 Q284 430 300 446" fill="none" stroke={SUN} strokeWidth="7" />
        <circle cx="301" cy="447" r="6.5" fill="#B9774A" stroke={NIGHT} strokeWidth="2.5" />
        {/* arm raised with a pencil, as if drawing the idea in the air */}
        <path d="M344 398 Q366 380 372 352" fill="none" stroke={NIGHT} strokeWidth="12" />
        <path d="M344 398 Q366 380 372 352" fill="none" stroke={SUN} strokeWidth="7" />
        <circle cx="373" cy="347" r="6.5" fill="#B9774A" stroke={NIGHT} strokeWidth="2.5" />
        <path d="M376 344 L392 316" stroke={NIGHT} strokeWidth="7" />
        <path d="M376 344 L392 316" stroke={SUN} strokeWidth="4" />
        <path d="M392 316 L396 308" stroke={NIGHT} strokeWidth="3.5" />
        {/* sparkle from the pencil */}
        <path d="M404 296 l6 -6 M408 310 h9 M396 290 l0 -9" stroke={SUN} strokeWidth="3" />
        {/* head */}
        <circle cx="320" cy="348" r="27" fill="#B9774A" stroke={NIGHT} strokeWidth="3.5" />
        <path d="M293 346 C290 318 312 310 324 314 C340 312 352 326 347 344 C340 330 326 326 312 330 C304 334 298 340 293 346 Z" fill={NIGHT} />
        <path d="M296 334 C282 340 282 362 292 368" fill="none" stroke={NIGHT} strokeWidth="7" />
        <circle cx="311" cy="346" r="3" fill={NIGHT} />
        <circle cx="331" cy="346" r="3" fill={NIGHT} />
        <path d="M312 360 Q321 367 330 360" fill="none" stroke={NIGHT} strokeWidth="2.8" />
        <circle cx="305" cy="356" r="3.5" fill="#E5484D" opacity="0.3" />
        <circle cx="337" cy="356" r="3.5" fill="#E5484D" opacity="0.3" />
      </g>

      {/* ---------- RIGHT: what it could become ---------- */}
      {/* shop sign hanging from the top */}
      <path d="M520 0 V40 M604 0 V36" stroke={WHITE} strokeOpacity="0.6" strokeWidth="2" />
      <g transform="rotate(3 562 64)">
        <rect x="502" y="36" width="120" height="58" rx="6" fill={PAPER} stroke={NIGHT} strokeWidth="3" />
        <text x="562" y="62" textAnchor="middle" fill={INDIGO} className="font-display" fontSize="19" fontWeight="700">
          IDEA SHOP
        </text>
        <text x="562" y="82" textAnchor="middle" fill={NIGHT} className="font-mono" fontSize="9.5" fontWeight="700" letterSpacing="0.6">
          MADE BY STUDENTS
        </text>
      </g>

      {/* the packaged product */}
      <g transform="rotate(-4 540 230)">
        <path d="M484 192 L568 186 L590 200 L590 270 L506 278 L484 262 Z" fill={SUN} stroke={NIGHT} strokeWidth="3.5" />
        <path d="M568 186 L568 256 L590 270 M568 256 L484 262" fill="none" stroke={NIGHT} strokeWidth="2.5" />
        <path d="M568 186 L590 200 L590 270 L568 256 Z" fill="#E8C400" stroke={NIGHT} strokeWidth="3" />
        <text x="525" y="222" textAnchor="middle" fill={NIGHT} className="font-display" fontSize="23" fontWeight="700">
          ROLLY
        </text>
        <text x="525" y="238" textAnchor="middle" fill={INDIGO} className="font-mono" fontSize="7" fontWeight="700" letterSpacing="0.3">
          STICK-ON WHEELS
        </text>
        <circle cx="508" cy="252" r="6" fill={WHITE} stroke={NIGHT} strokeWidth="2" />
        <circle cx="526" cy="252" r="6" fill={WHITE} stroke={NIGHT} strokeWidth="2" />
        <circle cx="544" cy="252" r="6" fill={WHITE} stroke={NIGHT} strokeWidth="2" />
      </g>
      {/* "new" burst */}
      <g transform="translate(600 196) rotate(12)">
        <path d="M0 -22 L6 -9 L20 -12 L12 0 L20 12 L6 9 L0 22 L-6 9 L-20 12 L-12 0 L-20 -12 L-6 -9 Z" fill={WHITE} stroke={NIGHT} strokeWidth="2.5" />
        <text x="0" y="4" textAnchor="middle" fill={NIGHT} className="font-display" fontSize="11" fontWeight="700">
          v2!
        </text>
      </g>
      <Note x={452} y={312} r={-3} size={16}>
        packaging, by hand
      </Note>

      {/* someone using it: pushing a table that now rolls */}
      <g>
        <path d="M436 408 h-26 M440 422 h-34 M436 436 h-22" stroke={WHITE} strokeOpacity="0.7" strokeWidth="3" />
        <rect x="446" y="398" width="118" height="12" rx="2" fill={WHITE} stroke={NIGHT} strokeWidth="3" />
        <path d="M458 410 V490 M552 410 V490" stroke={NIGHT} strokeWidth="6" />
        <circle cx="458" cy="500" r="10" fill={SUN} stroke={NIGHT} strokeWidth="3" />
        <circle cx="552" cy="500" r="10" fill={SUN} stroke={NIGHT} strokeWidth="3" />
        {/* a plant riding along */}
        <path d="M486 398 L482 372 H508 L504 398 Z" fill={KRAFT} stroke={NIGHT} strokeWidth="2.5" />
        <path d="M495 372 C488 352 474 352 470 344 C486 342 494 352 495 362 C498 346 510 340 520 342 C514 354 502 356 495 372" fill="#5DBB7A" stroke={NIGHT} strokeWidth="2.5" />
        {/* the person pushing it */}
        <path d="M590 512 L584 462 M612 512 L606 462" stroke={NIGHT} strokeWidth="10" />
        <path d="M576 514 Q586 506 596 514 Z M598 514 Q608 506 618 514 Z" fill={WHITE} stroke={NIGHT} strokeWidth="2.5" />
        <path d="M572 468 C568 424 578 400 598 396 C618 400 626 426 620 468 Z" fill={WHITE} stroke={NIGHT} strokeWidth="3.5" />
        <path d="M574 440 H618" stroke={INDIGO} strokeWidth="6" />
        <path d="M580 414 Q566 408 560 402" fill="none" stroke={NIGHT} strokeWidth="11" />
        <path d="M580 414 Q566 408 560 402" fill="none" stroke={WHITE} strokeWidth="6" />
        <circle cx="558" cy="401" r="6" fill="#E2A979" stroke={NIGHT} strokeWidth="2.5" />
        <circle cx="600" cy="370" r="23" fill="#E2A979" stroke={NIGHT} strokeWidth="3.5" />
        <path d="M578 364 C574 340 600 334 614 342 C626 346 628 360 622 370 C616 356 600 352 588 358 Z" fill="#6B3E26" stroke={NIGHT} strokeWidth="2" />
        <path d="M588 374 Q594 380 600 374" fill="none" stroke={NIGHT} strokeWidth="2.5" />
        <circle cx="590" cy="366" r="2.6" fill={NIGHT} />
        <circle cx="606" cy="366" r="2.6" fill={NIGHT} />
        <Note x={560} y={330} r={6} size={17} color={SUN}>
          wheee!
        </Note>
      </g>

      {/* ---------- arrows that connect it all ---------- */}
      <Arrow d="M212 120 C170 112 140 120 112 136" head="M122 128 L110 138 L124 142" />
      <Note x={148} y={104} r={-6}>
        sketch it
      </Note>
      <Arrow d="M428 100 C466 108 484 140 496 172" head="M486 166 L497 176 L502 162" />
      <Note x={436} y={130} r={10}>
        make it real
      </Note>
      <Arrow d="M556 322 C554 348 540 366 522 380" head="M520 368 L520 382 L534 380" />
      <Note x={372} y={380} r={-4} size={16}>
        people use it!
      </Note>
    </svg>
  );
}
