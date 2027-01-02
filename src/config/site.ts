import { withBase } from "@/lib/base-path";

/**
 * Central site configuration: every external link lives here and nowhere else.
 *
 * Destinations are read from environment variables at build time, so a link can
 * be assigned (or changed) by editing .env and rebuilding — no code change.
 * A link that is not configured (or is not a valid https URL) is `null`, and the
 * UI shows a "coming soon" state instead of navigating to a broken page.
 * Never invent a destination URL here.
 */

export function configuredUrl(value: string | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value.trim());
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

export const siteConfig = {
  name: "TinkerGram Community",
  url: "https://www.tinkergram.org",
  tagline: "An Open Innovation & Entrepreneurship Community for School Students.",
  description:
    "TinkerGram is an independent community where school students explore technology, share unusual ideas, take on challenges, experiment, collaborate and build innovative thinking.",

  parentOrganisation: { name: "YoungMinds.app", url: "https://youngminds.app" },

  /**
   * Official logo, January 2027 (public/brand/README.md): symbol and name together, in colour and for dark
   * backgrounds. The symbol alone is /brand/tinkergram-logo.svg.
   */
  logo: {
    alt: "TinkerGram Community",
    colour: { src: withBase("/brand/tinkergram-community.svg"), width: 781, height: 251 },
    light: { src: withBase("/brand/tinkergram-community-light.svg"), width: 784, height: 252 },
  },

  /** The official public contact details, used everywhere on the site. (Not the members-only WhatsApp Community.) */
  contact: {
    email: "admin@tinkergram.org",
    phone: { label: "+91 94978 40431", href: "tel:+919497840431" },
    whatsapp: "https://wa.me/919497840431",
  },

  /** Official social profiles (handle supplied by the TinkerGram team). */
  social: {
    instagram: { handle: "@tinkergram__community", url: "https://www.instagram.com/tinkergram__community/" },
  },

} as const;
