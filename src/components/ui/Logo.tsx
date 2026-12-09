import Link from "next/link";
import { siteConfig } from "@/config/site";

const SIZES = {
  md: "h-12 sm:h-14", // header
  lg: "h-16 sm:h-[4.5rem]", // footer, 404 page
} as const;

/**
 * The official TinkerGram logo, shown exactly as supplied: same file, colours, proportions and
 * transparency. The file has a large empty canvas around the symbol, so the image is scaled
 * uniformly and the box shows only the symbol's area (a crop by CSS; the artwork is untouched).
 */
export function Logo({ href = "/", className = "", size = "md" }: { href?: string; className?: string; size?: keyof typeof SIZES }) {
  const { src, canvas, artwork } = siteConfig.logo;
  const pct = (n: number, of: number) => `${(n / of) * 100}%`;
  return (
    <Link
      href={href}
      aria-label={`${siteConfig.name} home`}
      className={`inline-flex shrink-0 items-center rounded-lg focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-brand ${className}`}
    >
      <span className={`relative block overflow-hidden ${SIZES[size]}`} style={{ aspectRatio: `${artwork.width} / ${artwork.height}` }}>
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
    </Link>
  );
}
