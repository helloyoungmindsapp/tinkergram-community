import type { CommunityPhoto } from "@/content/community";
import { withBase } from "@/lib/base-path";

/** A real workshop photo, served as small WebP files at two widths. Kept natural: no filters. */
export function Photo({
  photo,
  sizes,
  className = "",
  priority = false,
}: {
  photo: CommunityPhoto;
  sizes: string;
  className?: string;
  priority?: boolean;
}) {
  const src = (w: number) => withBase(`/community/${photo.name}-${w}.webp`);
  const largest = photo.widths[photo.widths.length - 1];
  return (
    // eslint-disable-next-line @next/next/no-img-element -- static export: images are pre-sized WebP files
    <img
      src={src(photo.widths[0])}
      srcSet={photo.widths.map((w) => `${src(w)} ${w}w`).join(", ")}
      sizes={sizes}
      alt={photo.alt}
      width={largest}
      height={Math.round(largest / photo.ratio)}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      className={`block h-full w-full object-cover ${className}`}
    />
  );
}
