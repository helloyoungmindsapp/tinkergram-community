"use client";

import { useEffect, useRef, type RefObject } from "react";

/**
 * The list of problems at the top of a form, each a link to its field. It takes focus when it appears, so
 * screen readers hear it first; each item moves focus to the field. Fields keep their own inline message too.
 */
export function ErrorSummary({ errors, labels, form }: { errors: Record<string, string>; labels: Record<string, string>; form: RefObject<HTMLFormElement | null> }) {
  const ref = useRef<HTMLDivElement>(null);
  const order = Object.keys(labels);
  const items = Object.entries(errors).sort(([a], [b]) => (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99));
  useEffect(() => {
    ref.current?.focus();
  }, [errors]);
  const goTo = (name: string) => {
    const el = form.current?.querySelector<HTMLElement>(`[name="${name}"]`);
    el?.scrollIntoView({ block: "center" });
    el?.focus({ preventScroll: true });
  };
  return (
    <div ref={ref} tabIndex={-1} role="alert" aria-labelledby="error-summary-title" className="border-[3px] border-ink bg-danger-soft p-4 shadow-[4px_4px_0_var(--color-ink)] outline-none sm:p-5">
      <h3 id="error-summary-title" className="h-display text-[1.4rem]">
        {items.length === 1 ? "One thing to fix" : `${items.length} things to fix`}
      </h3>
      <ul className="mt-3 space-y-1.5">
        {items.map(([name, message]) => (
          <li key={name}>
            <a
              href={`#${name}`}
              onClick={(e) => {
                e.preventDefault();
                goTo(name);
              }}
              className="inline-flex min-h-11 items-center text-[16px] font-bold text-danger underline decoration-2 underline-offset-4"
            >
              {labels[name] ?? name}: {message}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
