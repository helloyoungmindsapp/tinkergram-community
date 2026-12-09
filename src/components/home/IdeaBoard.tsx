import type { CSSProperties } from "react";

/**
 * Hero artwork: a pinboard of ideas in progress (an idea prompt, this week's challenge and the
 * community motto on a sticky note), built from brand shapes and real text rather than a stock
 * illustration. It is a container-query box, so every piece scales together on any screen.
 * Only the motto is real content; the other cards are decorative and hidden from screen readers.
 */
const delay = (ms: number): CSSProperties => ({ animationDelay: `${ms}ms` });

export function IdeaBoard({ motto }: { motto: string }) {
  return (
    <div className="@container relative mx-auto aspect-square w-full max-w-[540px]">
      {/* Backdrop shapes */}
      <div aria-hidden className="absolute top-[8%] right-[4%] h-[82%] w-[82%] rounded-full bg-brand-soft" />
      <div aria-hidden className="bg-dots absolute top-[2%] right-[-4%] h-[40%] w-[40%] rounded-3xl" />
      <div aria-hidden className="absolute right-[3%] bottom-[4%] h-[20%] w-[20%] rounded-tl-full bg-sun" />
      <svg aria-hidden viewBox="0 0 300 200" className="absolute top-[30%] left-[22%] h-[44%] w-[56%] text-brand/45">
        <path d="M10 20 C 120 10, 90 160, 290 180" fill="none" stroke="currentColor" strokeWidth="2.5" strokeDasharray="3 9" strokeLinecap="round" />
      </svg>

      {/* Card 1: an idea prompt */}
      <div
        aria-hidden
        style={delay(150)}
        className="absolute top-[1%] left-[0%] w-[56%] animate-rise rounded-[4.5cqw] border border-brand-line bg-white p-[4.4cqw] shadow-[0_18px_40px_-22px_rgba(36,37,90,0.45)] [rotate:-5deg]"
      >
        <span className="inline-flex items-center gap-[1.4cqw] rounded-full bg-brand-soft px-[2.4cqw] py-[0.9cqw] text-[2.5cqw] font-extrabold tracking-[0.08em] text-brand uppercase">
          <span className="h-[1.6cqw] w-[1.6cqw] rounded-full bg-sun" />
          Idea prompt
        </span>
        <p className="mt-[2.6cqw] font-display text-[5cqw] leading-[1.08] font-bold text-brand-ink">What if umbrellas sang when it rained?</p>
        {/* sketch: an umbrella with two music notes */}
        <svg viewBox="0 0 200 76" className="mt-[2.6cqw] w-[78%] text-brand" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 42 C 22 10, 126 10, 136 42" />
          <path d="M12 42 q 15.5 -9 31 0 q 15.5 -9 31 0 q 15.5 -9 31 0 q 15.5 -9 31 0" />
          <path d="M74 42 V62 a7 7 0 0 1 -14 0" />
          <path d="M162 34 V12 l 22 -6 v22" strokeWidth="3.5" />
          <ellipse cx="157" cy="35" rx="6" ry="4.6" fill="#FED700" strokeWidth="3" />
          <ellipse cx="179" cy="29" rx="6" ry="4.6" fill="#FED700" strokeWidth="3" />
        </svg>
      </div>

      {/* Card 2: this week's challenge */}
      <div
        aria-hidden
        style={delay(300)}
        className="bg-dots-light absolute top-[35%] right-[0%] w-[49%] animate-rise rounded-[4.5cqw] bg-brand p-[4.4cqw] text-white shadow-[0_22px_44px_-22px_rgba(29,30,74,0.7)] [rotate:4deg]"
      >
        <span className="inline-flex items-center rounded-full bg-sun px-[2.4cqw] py-[0.9cqw] text-[2.5cqw] font-extrabold tracking-[0.08em] text-brand-night uppercase">
          This week
        </span>
        <p className="mt-[2.6cqw] font-display text-[5.6cqw] leading-[1.02] font-bold">Christmas in 2050</p>
        <div className="mt-[3.2cqw] flex items-center gap-[1.4cqw] text-[2.6cqw] font-extrabold text-white/85">
          <span>Imagine</span>
          <span className="text-sun">→</span>
          <span>Invent</span>
          <span className="text-sun">→</span>
          <span>Share</span>
        </div>
      </div>

      {/* Sticky note: the community motto (real content) */}
      <figure
        style={delay(450)}
        className="absolute bottom-[1%] left-[2%] w-[50%] animate-rise rounded-[2cqw] bg-sun p-[4.6cqw] pt-[5.6cqw] shadow-[0_18px_36px_-20px_rgba(36,37,90,0.55)] [rotate:-2.5deg]"
      >
        <span aria-hidden className="absolute -top-[2.2cqw] left-1/2 h-[4.4cqw] w-[20cqw] -translate-x-1/2 rotate-[3deg] rounded-[0.6cqw] bg-white/70" />
        <blockquote className="font-display text-[4.5cqw] leading-[1.15] font-bold text-brand-night">“{motto}”</blockquote>
      </figure>
    </div>
  );
}
