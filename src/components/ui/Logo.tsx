import Link from "next/link";
import { siteConfig } from "@/config/site";

const SIZES = {
  md: "h-10 min-[360px]:h-11 lg:h-[3.25rem]", // header
  footer: "h-14",
  lg: "h-16 sm:h-20", // 404 page
} as const;

/**
 * The official TinkerGram Community logo (symbol and name together), shown exactly as supplied:
 * same shapes, colours and proportions. `light` is the official version for dark backgrounds.
 */
export function Logo({
  href = "/",
  className = "",
  size = "md",
  light = false,
}: {
  href?: string;
  className?: string;
  size?: keyof typeof SIZES;
  light?: boolean;
}) {
  const { src, width, height } = light ? siteConfig.logo.light : siteConfig.logo.colour;
  return (
    <Link href={href} aria-label={`${siteConfig.name} home`} className={`inline-flex min-h-12 shrink-0 items-center ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- vector logo shown as-is; no optimisation wanted */}
      <img src={src} alt="" width={width} height={height} decoding="async" draggable={false} className={`block w-auto select-none ${SIZES[size]}`} />
    </Link>
  );
}
