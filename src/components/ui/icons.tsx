import type { SVGProps } from "react";

/**
 * A few icons from Lucide (https://lucide.dev, ISC licence), inlined so the site needs no icon package.
 * Shapes are Lucide's own; size and colour come from props / currentColor. The `ic-*` class names only
 * group parts for the benefit-badge animations (globals.css) and do not change how the icons look.
 */
type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function Base({ size = 18, children, ...rest }: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.25}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      focusable="false"
      {...rest}
    >
      {children}
    </svg>
  );
}

export function SparklesIcon(p: IconProps) {
  return (
    <Base {...p}>
      <path className="ic-spark-star" d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
      <g className="ic-spark-tl">
        <path d="M5 3v4" />
        <path d="M3 5h4" />
      </g>
      <g className="ic-spark-br">
        <path d="M19 17v4" />
        <path d="M17 19h4" />
      </g>
    </Base>
  );
}

export function GraduationCapIcon(p: IconProps) {
  return (
    <Base {...p}>
      <path className="ic-cap-board" d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z" />
      <path className="ic-cap-tassel" d="M22 10v6" />
      <path className="ic-cap-board" d="M6 12.5V16a6 3 0 0 0 12 0v-3.5" />
    </Base>
  );
}

export function UsersIcon(p: IconProps) {
  return (
    <Base {...p}>
      <g className="ic-users-front">
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
      </g>
      <g className="ic-users-back">
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </g>
    </Base>
  );
}

export function InstagramIcon(p: IconProps) {
  return (
    <Base {...p}>
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </Base>
  );
}

export function ArrowUpRightIcon(p: IconProps) {
  return (
    <Base {...p}>
      <path d="M7 7h10v10" />
      <path d="M7 17 17 7" />
    </Base>
  );
}
