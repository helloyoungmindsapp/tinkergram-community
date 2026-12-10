import { Photo } from "@/components/community/Photo";
import { communityPhotos } from "@/content/community";
import { Mascot } from "./Mascot";

/**
 * Hero visual: real photos from a Silly Idea workshop, laid out like a pinboard, with a real student
 * "what if" note, a fading FREE TO JOIN tag, and the robot mascot walking around the composition.
 * Everything is positioned in container units (cqw), so the layout and the mascot's route scale
 * together on every screen. The mascot stays inside this box, never over the headline or buttons.
 * Motion: .hero-mascot / .mascot-* / .ftj-fade in globals.css; all of it stops for reduced motion.
 */
export function HeroCollage() {
  return (
    <div className="@container relative w-full" style={{ aspectRatio: "100 / 112" }}>
      {/* primary photo */}
      <figure className="absolute -rotate-[1.5deg] rounded-[3px] bg-white p-[1.6cqw] pb-[6cqw] shadow-[0_18px_40px_-18px_rgba(0,0,0,0.6)]" style={{ left: "0", top: "8cqw", width: "64cqw" }}>
        <div className="overflow-hidden" style={{ aspectRatio: "4 / 5" }}>
          <Photo photo={communityPhotos.table} priority sizes="(min-width: 1024px) 380px, 64vw" />
        </div>
        <figcaption className="absolute bottom-[1.4cqw] left-[2.4cqw] font-display text-[3.4cqw] font-semibold text-brand-night">Silly Idea workshop · a real one</figcaption>
        <span aria-hidden className="absolute -top-[2cqw] left-1/2 h-[4.4cqw] w-[16cqw] -translate-x-1/2 rotate-[-4deg] bg-sun/85" />
      </figure>

      {/* second photo, pinned over the corner */}
      <figure className="absolute rotate-[3deg] rounded-[3px] bg-white p-[1.4cqw] shadow-[0_18px_40px_-16px_rgba(0,0,0,0.65)]" style={{ left: "50cqw", top: "57cqw", width: "50cqw" }}>
        <div className="overflow-hidden" style={{ aspectRatio: "825 / 500" }}>
          <Photo photo={communityPhotos.build} sizes="(min-width: 1024px) 300px, 50vw" />
        </div>
        <span aria-hidden className="absolute -top-[1.6cqw] right-[5cqw] h-[4cqw] w-[13cqw] rotate-[6deg] bg-white/80 shadow-sm" />
      </figure>

      {/* a real student idea */}
      <a
        href="#what-if"
        className="absolute rotate-[4deg] bg-sun p-[3cqw] text-brand-night shadow-[0_14px_30px_-14px_rgba(0,0,0,0.6)] transition-transform hover:rotate-0 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white"
        style={{ left: "64cqw", top: "0", width: "35cqw" }}
      >
        <span className="block font-mono text-[2.5cqw] font-bold tracking-[0.12em] uppercase">What if…</span>
        <span className="mt-[1cqw] block font-display text-[3.9cqw] leading-[1.15] font-semibold">a charging cable found the socket by itself?</span>
        <span className="mt-[1.4cqw] block text-[2.6cqw] font-extrabold underline decoration-2 underline-offset-2">Real student idea ↓</span>
      </a>

      {/* FREE TO JOIN: a hanging tag that slowly fades in and out */}
      <div aria-hidden className="absolute" style={{ left: "82cqw", top: "31cqw", width: "17cqw" }}>
        <svg viewBox="0 0 80 64" className="ftj-fade h-auto w-full overflow-visible">
          <path d="M40 -10 V8" stroke="#FFFFFF" strokeWidth="2" strokeDasharray="3 3" />
          <g transform="rotate(-8 40 34)">
            <path d="M8 12 H72 V58 H8 Z" fill="#FED700" stroke="#1D1E4A" strokeWidth="3" strokeLinejoin="round" />
            <circle cx="40" cy="18" r="3" fill="#1D1E4A" />
            <text x="40" y="40" textAnchor="middle" fill="#1D1E4A" className="font-display" fontSize="17" fontWeight="700">FREE</text>
            <text x="40" y="52" textAnchor="middle" fill="#3F408C" className="font-mono" fontSize="7.5" fontWeight="700" letterSpacing="1.5">TO JOIN</text>
          </g>
        </svg>
      </div>
      <p className="sr-only">Free to join.</p>

      {/* the mascot walks a loop around the pinboard */}
      <div className="hero-mascot absolute top-0 left-0" style={{ width: "18cqw" }}>
        <div className="hero-mascot-bob">
          <Mascot className="h-auto w-full drop-shadow-[0_6px_10px_rgba(0,0,0,0.25)]" />
        </div>
      </div>
    </div>
  );
}
