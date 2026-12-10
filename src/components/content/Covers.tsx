import type { ComponentType } from "react";
import type { Challenge } from "@/content/challenges";
import type { HappeningCategory } from "@/content/happenings";
import { withBase } from "@/lib/base-path";
import { Calendar, Frame, Megaphone, Trophy, Users, Wrench, type GlyphProps } from "@/components/ui/glyphs";
import { Christmas2050Cover, Upgrade2027Cover } from "./ChallengeCovers";

const CHALLENGE_ART = { "christmas-2050": Christmas2050Cover, "upgrade-2027": Upgrade2027Cover } as const;

/** A real photo when one is set; otherwise the challenge's own illustration. Decorative: the title carries the meaning. */
export function ChallengeCover({ challenge, eager = false }: { challenge: Pick<Challenge, "cover" | "image">; eager?: boolean }) {
  if (challenge.image) return <Photo src={challenge.image} eager={eager} />;
  const Art = CHALLENGE_ART[challenge.cover];
  return <Art />;
}

function Photo({ src, eager }: { src: string; eager: boolean }) {
  // eslint-disable-next-line @next/next/no-img-element -- static export: images are served as-is
  return <img src={withBase(src)} alt="" loading={eager ? "eager" : "lazy"} decoding="async" className="h-full w-full object-cover" />;
}

/** Per-category look for What's Happening covers, all from the brand palette. */
const CATEGORY_ART: Record<HappeningCategory, { bg: string; fg: string; shape: string; Icon: ComponentType<GlyphProps> }> = {
  announcement: { bg: "#3F408C", fg: "#FED700", shape: "#FED700", Icon: Megaphone },
  event: { bg: "#FED700", fg: "#3F408C", shape: "#3F408C", Icon: Calendar },
  workshop: { bg: "#EEF0FA", fg: "#3F408C", shape: "#FED700", Icon: Wrench },
  community: { bg: "#3F408C", fg: "#FFFFFF", shape: "#FED700", Icon: Users },
  achievement: { bg: "#FED700", fg: "#1D1E4A", shape: "#FFFFFF", Icon: Trophy },
  exhibition: { bg: "#1D1E4A", fg: "#FED700", shape: "#3F408C", Icon: Frame },
};

/** Branded cover for items without a photo: bold shapes and the category's icon, never a stock image. */
export function HappeningCover({ category, image, eager = false }: { category: HappeningCategory; image?: string; eager?: boolean }) {
  if (image) return <Photo src={image} eager={eager} />;
  const { bg, fg, shape, Icon } = CATEGORY_ART[category];
  return (
    <div className="relative h-full w-full overflow-hidden" style={{ background: bg }} aria-hidden>
      <svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
        <defs>
          <pattern id={`dots-${category}`} width="20" height="20" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.4" fill={fg} opacity="0.22" />
          </pattern>
        </defs>
        <rect width="400" height="240" fill={`url(#dots-${category})`} />
        <circle cx="330" cy="40" r="96" fill={shape} opacity="0.9" />
        <path d="M0 240 V170 Q 70 130 140 170 T 280 190 V240Z" fill="#FFFFFF" opacity="0.12" />
        <path d="M40 60 C 120 40, 150 150, 250 120" stroke={fg} strokeWidth="3" strokeDasharray="2 10" strokeLinecap="round" fill="none" opacity="0.7" />
      </svg>
      <div className="absolute inset-0 grid place-items-center">
        <span className="grid size-20 place-items-center rounded-xl border-2 border-[#1D1E4A] bg-white shadow-[4px_4px_0_#1D1E4A] -rotate-6 sm:size-24" style={{ color: "#3F408C" }}>
          <Icon size={44} strokeWidth={2} />
        </span>
      </div>
    </div>
  );
}
