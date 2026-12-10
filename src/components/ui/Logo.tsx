import Link from "next/link";
import { siteConfig } from "@/config/site";

const SIZES = {
  md: "h-10 sm:h-11", // header
  lg: "h-16 sm:h-[4.5rem]", // footer, 404 page
} as const;

/**
 * The official TinkerGram logo, shown exactly as supplied: same file, colours, proportions and
 * transparency. The file has a large empty canvas around the symbol, so the image is scaled
 * uniformly and the box shows only the symbol's area (a crop by CSS; the artwork is untouched).
 */
export function Logo({
  href = "/",
  className = "",
  size = "md",
  withName = false,
  light = false,
}: {
  href?: string;
  className?: string;
  size?: keyof typeof SIZES;
  /** Show the brand lockup: the symbol, then "TinkerGram" over "Community" in the display face. */
  withName?: boolean;
  /** White name text, for dark backgrounds (the symbol then sits on a white tile). */
  light?: boolean;
}) {
  const { src, canvas, artwork } = siteConfig.logo;
  const pct = (n: number, of: number) => `${(n / of) * 100}%`;
  return (
    <Link
      href={href}
      aria-label={`${siteConfig.name} home`}
      className={`inline-flex shrink-0 items-center gap-2.5 rounded-lg sm:gap-3 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-brand ${className}`}
    >
      <span className={`relative block overflow-hidden ${SIZES[size]} ${light ? "rounded-md bg-white ring-4 ring-white" : ""}`} style={{ aspectRatio: `${artwork.width} / ${artwork.height}` }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- vector logo shown as-is; no optimisation wanted */}
        <img
          src={src}
          alt=""
          width={canvas.width}
          height={Math.round(canvas.height)}
          decoding="async"
          draggable={false}
          className="absolute max-w-none select-none"
          style={{
            width: pct(canvas.width, artwork.width),
            height: pct(canvas.height, artwork.height),
            left: `-${pct(artwork.x, artwork.width)}`,
            top: `-${pct(artwork.y, artwork.height)}`,
          }}
        />
      </span>
      {withName && (
        <span className={`flex flex-col font-display ${light ? "text-white" : "text-brand"}`} aria-hidden>
          <span className={`leading-none font-bold tracking-[-0.01em] ${size === "md" ? "text-[1.25rem] sm:text-[1.4rem]" : "text-[1.45rem] sm:text-[1.7rem]"}`}>TinkerGram</span>
          <span className={`mt-1 leading-none font-semibold tracking-[0.02em] ${size === "md" ? "text-[0.72rem] sm:text-[0.78rem]" : "text-[0.8rem] sm:text-[0.9rem]"}`}>Community</span>
        </span>
      )}
    </Link>
  );
}
