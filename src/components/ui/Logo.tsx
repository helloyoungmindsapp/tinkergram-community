import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/config/site";

/**
 * Shows the official logo file configured in siteConfig.logo, unmodified: its own colours and
 * proportions (only scaled by height, width follows).
 * PLACEHOLDER: until the original file is added, a plain text name is shown. It is not a logo and
 * must not be treated as one; it disappears as soon as logo.src is set.
 */
export function Logo({ href = "/", className = "", size = "md" }: { href?: string; className?: string; size?: "md" | "lg" }) {
  const { logo } = siteConfig;
  const height = size === "lg" ? "h-12 sm:h-14" : "h-10 sm:h-12";
  return (
    <Link
      href={href}
      aria-label={`${siteConfig.name} home`}
      className={`inline-flex shrink-0 items-center rounded-md focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-brand ${className}`}
    >
      {logo.src ? (
        <Image src={logo.src} alt={logo.alt} width={logo.width} height={logo.height} priority className={`${height} w-auto`} />
      ) : (
        <span className="flex flex-col leading-none" data-logo-placeholder>
          <span className="font-display text-[1.45rem] font-extrabold tracking-tight text-brand">TinkerGram</span>
          <span className="mt-0.5 text-[0.68rem] font-extrabold uppercase tracking-[0.24em] text-brand-muted">Community</span>
        </span>
      )}
    </Link>
  );
}
