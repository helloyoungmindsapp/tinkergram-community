import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/config/site";

/**
 * Shows the official logo file when configured in siteConfig.logo.
 * Until then, a plain text wordmark — not a recreation of the logo artwork.
 */
export function Logo({ href = "/", className = "" }: { href?: string; className?: string }) {
  const { logo } = siteConfig;
  return (
    <Link href={href} className={`inline-flex items-center rounded-md focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-brand ${className}`}>
      {logo.src ? (
        <Image src={logo.src} alt={logo.alt} width={logo.width} height={logo.height} priority className="h-10 w-auto sm:h-11" />
      ) : (
        <span className="flex flex-col leading-none">
          <span className="text-[1.45rem] font-black tracking-tight text-brand">TinkerGram</span>
          <span className="mt-0.5 text-[0.7rem] font-extrabold uppercase tracking-[0.2em] text-brand-muted">Community</span>
        </span>
      )}
    </Link>
  );
}
