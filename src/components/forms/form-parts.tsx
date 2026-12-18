"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Section of a form with a numbered heading. */
export function Group({ step, title, description, children }: { step: number; title: string; description?: string; children: ReactNode }) {
  return (
    <fieldset className="min-w-0">
      <legend className="h-display flex w-full items-center gap-3 border-b-[3px] border-ink pb-3 text-[1.5rem] text-ink">
        <span aria-hidden className="grid size-9 shrink-0 -rotate-3 place-items-center border-[3px] border-ink bg-sun font-display text-[17px] font-black text-ink">
          {step}
        </span>
        {title}
      </legend>
      {description && <p className="mt-2 text-[16px] text-brand-muted">{description}</p>}
      <div className="mt-5 grid gap-5">{children}</div>
    </fieldset>
  );
}

export function Checkbox({ name, label, error }: { name: string; label: ReactNode; error?: string }) {
  return (
    <div>
      <label className="flex min-h-12 cursor-pointer items-start gap-3 text-[16px] leading-relaxed text-ink">
        <input
          type="checkbox"
          name={name}
          required
          className="mt-0.5 size-6 shrink-0 accent-[#111111]"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${name}-error` : undefined}
        />
        <span>{label}</span>
      </label>
      {error && (
        <p id={`${name}-error`} className="field-error ml-9">
          {error}
        </p>
      )}
    </div>
  );
}

/** Hidden from people (and screen readers); bots that fill every field reveal themselves. */
export function Honeypot() {
  return (
    <div aria-hidden className="absolute -left-[10000px] h-px w-px overflow-hidden">
      <label>
        Website
        <input type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
      </label>
    </div>
  );
}

/**
 * Per-form submission state: when the form was opened (spam timing) and an idempotency key,
 * created on first submit and kept for retries so a repeated submission returns the original reference.
 */
export function useSubmissionMeta() {
  const startedAt = useRef(0);
  const key = useRef<string | null>(null);
  useEffect(() => {
    startedAt.current = Date.now();
  }, []);
  return {
    /** Milliseconds since the form was opened. */
    fillMs() {
      return startedAt.current ? Date.now() - startedAt.current : 0;
    },
    key() {
      key.current ??= crypto.randomUUID();
      return key.current;
    },
  };
}

/** Focuses the first field that has an error, in form order. */
export function focusFirstError(form: HTMLFormElement | null, fields: Record<string, string> | undefined) {
  if (!form || !fields) return;
  // data-field: a visible input whose value reaches the form through hidden fields (the phone field).
  const el = [...form.querySelectorAll<HTMLElement>("[name],[data-field]")].find(
    (n) => n.getAttribute("type") !== "hidden" && fields[n.getAttribute("data-field") ?? n.getAttribute("name") ?? ""],
  );
  el?.focus();
}

export function SuccessPanel({
  heading,
  children,
  reference,
  referenceLabel,
  action,
}: {
  heading: string;
  children: ReactNode;
  reference: string;
  referenceLabel: string;
  action: ReactNode;
}) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    ref.current?.focus();
  }, []);
  return (
    <div className="py-2 text-center sm:py-4" role="status" aria-live="polite" data-success>
      <div className="mx-auto grid size-16 rotate-[-5deg] place-items-center border-[3px] border-ink bg-mint shadow-[4px_4px_0_var(--color-ink)]" aria-hidden>
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#111111" strokeWidth="3.2" strokeLinecap="square">
          <path d="m5 12.5 4.5 4.5L19 7.5" />
        </svg>
      </div>
      <h3 ref={ref} tabIndex={-1} className="h-display mt-6 text-[2rem] text-ink outline-none sm:text-[2.5rem]">
        {heading}
      </h3>
      <div className="mx-auto mt-3 max-w-md text-[17px] leading-relaxed text-ink">{children}</div>
      {/* the reference as a ticket with a tear-off stub */}
      <div className="mx-auto mt-7 flex max-w-sm border-[3px] border-ink bg-sun text-left shadow-[5px_5px_0_var(--color-ink)]">
        <div className="min-w-0 flex-1 px-4 py-3">
          <p className="tag text-ink/75">{referenceLabel}</p>
          <p className="mt-1 font-mono text-[1.75rem] font-black tracking-wider text-ink select-all">{reference}</p>
        </div>
        <div aria-hidden className="grid w-14 shrink-0 place-items-center border-l-[3px] border-dashed border-ink bg-white">
          <span className="tag -rotate-90 text-[11px] whitespace-nowrap">TinkerGram</span>
        </div>
      </div>
      <p className="mt-3 text-[15px] font-bold text-ink/80">Save or screenshot this. You may need it later.</p>
      <div className="mt-7">{action}</div>
    </div>
  );
}
