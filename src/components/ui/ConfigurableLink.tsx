"use client";

import { useId, useState } from "react";

/**
 * A call-to-action whose destination comes from central configuration.
 * With a URL it is a normal external link; without one it stays visible and
 * clickable but explains that the destination opens soon.
 */
export function ConfigurableLink({
  href,
  children,
  className,
  comingSoonText = "Opening soon — check back shortly!",
}: {
  href: string | null;
  children: React.ReactNode;
  className: string;
  comingSoonText?: string;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();

  if (href) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
        {children}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    );
  }

  return (
    <span className="relative inline-flex flex-col">
      <button type="button" className={className} aria-describedby={open ? id : undefined} onClick={() => setOpen((v) => !v)}>
        {children}
      </button>
      <span
        id={id}
        role="status"
        aria-live="polite"
        className={`mt-2 text-sm font-semibold text-brand-muted ${open ? "" : "sr-only"}`}
      >
        {open ? comingSoonText : ""}
      </span>
    </span>
  );
}
