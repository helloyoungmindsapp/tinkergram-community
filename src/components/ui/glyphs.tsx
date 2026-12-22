import type { ReactNode, SVGProps } from "react";

/**
 * Simple line icons drawn for TinkerGram (24 × 24 grid, round caps, currentColor), in the same style as
 * icons.tsx. Decorative by default (aria-hidden): the text next to an icon carries the meaning.
 */
export type GlyphProps = SVGProps<SVGSVGElement> & { size?: number };

function G({ size = 20, children, ...rest }: GlyphProps & { children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden focusable="false" {...rest}>
      {children}
    </svg>
  );
}

export const ArrowRight = (p: GlyphProps) => <G {...p}><path d="M5 12h14M13 6l6 6-6 6" /></G>;
export const ArrowLeft = (p: GlyphProps) => <G {...p}><path d="M19 12H5M11 6l-6 6 6 6" /></G>;
export const Compass = (p: GlyphProps) => <G {...p}><circle cx="12" cy="12" r="9" /><path d="m15.5 8.5-2 5-5 2 2-5z" /></G>;
export const Search = (p: GlyphProps) => <G {...p}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></G>;
export const Flag = (p: GlyphProps) => <G {...p}><path d="M5 21V4M5 4h11l-2 4 2 4H5" /></G>;
export const Bulb = (p: GlyphProps) => <G {...p}><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1.1 2V16h5v-.2c.1-.8.5-1.5 1.1-2A6 6 0 0 0 12 3Z" /></G>;
export const Megaphone = (p: GlyphProps) => <G {...p}><path d="M3 10v4a1 1 0 0 0 1 1h3l6 4V5L7 9H4a1 1 0 0 0-1 1Z" /><path d="M17 8.5a5 5 0 0 1 0 7" /></G>;
export const Calendar = (p: GlyphProps) => <G {...p}><rect x="3.5" y="5" width="17" height="15.5" rx="2.5" /><path d="M8 3v4M16 3v4M3.5 10h17" /></G>;
export const Wrench = (p: GlyphProps) => <G {...p}><path d="M14.7 6.3a4 4 0 0 0 5 5L12 19a2.1 2.1 0 0 1-3-3l7.7-7.7a4 4 0 0 0-2-2Z" /><path d="M14.7 6.3 17 4" /></G>;
export const Users = (p: GlyphProps) => <G {...p}><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0" /><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M21.5 20a6.5 6.5 0 0 0-4-6" /></G>;
export const Trophy = (p: GlyphProps) => <G {...p}><path d="M7 4h10v5a5 5 0 0 1-10 0Z" /><path d="M7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3M12 14v3M8 21h8M9 17h6v4H9z" /></G>;
export const Frame = (p: GlyphProps) => <G {...p}><rect x="3.5" y="4.5" width="17" height="15" rx="2" /><path d="m3.5 16 5-5 4 4 3-3 4.5 4.5" /><circle cx="15.5" cy="8.5" r="1.4" /></G>;
export const Share = (p: GlyphProps) => <G {...p}><circle cx="18" cy="5.5" r="2.5" /><circle cx="6" cy="12" r="2.5" /><circle cx="18" cy="18.5" r="2.5" /><path d="m8.2 10.8 7.6-4.1M8.2 13.2l7.6 4.1" /></G>;
export const Copy = (p: GlyphProps) => <G {...p}><rect x="8.5" y="8.5" width="12" height="12" rx="2" /><path d="M15.5 8.5V5.5a2 2 0 0 0-2-2h-8a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h3" /></G>;
export const Check = (p: GlyphProps) => <G {...p}><path d="m5 12.5 4.5 4.5L19 7.5" /></G>;
export const Shield = (p: GlyphProps) => <G {...p}><path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.2 7.5 9.5 4.3-1.3 7.5-4.9 7.5-9.5V6Z" /><path d="m9 12 2 2 4-4" /></G>;
export const Lock = (p: GlyphProps) => <G {...p}><rect x="5" y="10.5" width="14" height="10" rx="2" /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" /></G>;
export const EyeOff = (p: GlyphProps) => <G {...p}><path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c5 0 8.5 4.5 9.5 7-.4 1-1.2 2.3-2.4 3.5M6.4 6.5C4.4 7.9 3 10 2.5 12c1 2.5 4.5 7 9.5 7 1.6 0 3-.4 4.3-1.1" /><path d="M9.9 10a3 3 0 0 0 4.2 4.2" /></G>;
export const Heart = (p: GlyphProps) => <G {...p}><path d="M12 20s-7.5-4.4-7.5-10A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 7.5 3c0 5.6-7.5 10-7.5 10Z" /></G>;
export const Clock = (p: GlyphProps) => <G {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></G>;
export const MapPin = (p: GlyphProps) => <G {...p}><path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11Z" /><circle cx="12" cy="10" r="2.3" /></G>;
export const Upload = (p: GlyphProps) => <G {...p}><path d="M12 16V4M7 9l5-5 5 5" /><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" /></G>;
export const Pencil = (p: GlyphProps) => <G {...p}><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4Z" /><path d="m13.5 6.5 4 4" /></G>;
export const Rocket = (p: GlyphProps) => <G {...p}><path d="M5 15c-1.5 1.3-2 5-2 5s3.7-.5 5-2c.7-.8.7-2.1-.1-2.9-.8-.8-2.1-.8-2.9-.1Z" /><path d="M12 15 9 12a22 22 0 0 1 2-4A12.9 12.9 0 0 1 22 2c0 2.7-.8 7.5-6 11a22.4 22.4 0 0 1-4 2Z" /><path d="M9 12H4s.6-3 2-4c1.6-1.1 5 0 5 0M12 15v5s3-.6 4-2c1.1-1.6 0-5 0-5" /></G>;
export const WhatsApp = (p: GlyphProps) => <G {...p}><path d="M3.5 20.5 5 16.3A8.5 8.5 0 1 1 8 19.2Z" /><path d="M9 8.6c0 3.4 2.8 6.4 6.3 6.4l1.2-1.6-2-1.2-1 .8a4.5 4.5 0 0 1-2.4-2.4l.8-1-1.2-2Z" strokeWidth={1.6} /></G>;
export const Instagram = (p: GlyphProps) => <G {...p}><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4.2" /><path d="M17.2 6.8h.01" strokeWidth={2.8} /></G>;
export const Sparkles = (p: GlyphProps) => <G {...p}><path d="M10 3c.6 3.6 2.4 5.4 6 6-3.6.6-5.4 2.4-6 6-.6-3.6-2.4-5.4-6-6 3.6-.6 5.4-2.4 6-6Z" /><path d="M18 14c.3 1.8 1.2 2.7 3 3-1.8.3-2.7 1.2-3 3-.3-1.8-1.2-2.7-3-3 1.8-.3 2.7-1.2 3-3Z" /></G>;
export const Cube = (p: GlyphProps) => <G {...p}><path d="M12 2.8 20 7v10l-8 4.2L4 17V7Z" /><path d="m4 7 8 4.2L20 7M12 11.2V21" /></G>;
export const Play = (p: GlyphProps) => <G {...p}><rect x="3" y="4.5" width="18" height="15" rx="3" /><path d="m10 9 5 3-5 3Z" /></G>;
export const Monitor = (p: GlyphProps) => <G {...p}><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" /></G>;
export const Hand = (p: GlyphProps) => <G {...p}><path d="M8 12V5.5a1.5 1.5 0 0 1 3 0V11M11 10V4.5a1.5 1.5 0 0 1 3 0V11M14 10V6a1.5 1.5 0 0 1 3 0v7c0 4-2.5 8-7 8-3 0-4.5-1.5-6-4l-1.6-2.8a1.5 1.5 0 0 1 2.6-1.5L8 15" /></G>;
export const Gift = (p: GlyphProps) => <G {...p}><rect x="3.5" y="8" width="17" height="4" rx="1" /><path d="M5 12v8h14v-8M12 8v12M12 8c-1.5-3-5-4-5.5-2S9 8 12 8Zm0 0c1.5-3 5-4 5.5-2S15 8 12 8Z" /></G>;
export const Star = (p: GlyphProps) => <G {...p}><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z" /></G>;
