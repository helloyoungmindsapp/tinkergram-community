"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Section of a form with a numbered heading. */
export function Group({ step, title, description, children }: { step: number; title: string; description?: string; children: ReactNode }) {
  return (
    <fieldset className="min-w-0">
      <legend className="h-display flex w-full items-center gap-3 border-b-2 border-brand pb-3 text-[1.35rem] text-brand">
        <span aria-hidden className="grid size-8 place-items-center rounded-full border-2 border-brand-night bg-sun font-mono text-sm font-bold text-brand-night">
          {step}
        </span>
        {title}
      </legend>
      {description && <p className="mt-2 text-[15px] text-brand-muted">{description}</p>}
      <div className="mt-5 grid gap-5">{children}</div>
    </fieldset>
  );
}

export function Checkbox({ name, label, error }: { name: string; label: ReactNode; error?: string }) {
  return (
    <div>
      <label className="flex cursor-pointer items-start gap-3 text-[15px] leading-relaxed text-brand-ink">
        <input
          type="checkbox"
          name={name}
          required
          className="mt-1 h-5 w-5 shrink-0 accent-[#3F408C]"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${name}-error` : undefined}
        />
        <span>{label}</span>
      </label>
      {error && (
        <p id={`${name}-error`} className="field-error ml-8">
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
  const el = [...form.querySelectorAll<HTMLElement>("[name]")].find((n) => fields[n.getAttribute("name") ?? ""]);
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
    <div className="py-2 text-center sm:py-6" role="status" aria-live="polite">
      <div className="mx-auto grid size-16 place-items-center rounded-lg border-2 border-brand-night bg-sun shadow-[3px_3px_0_var(--color-brand-night)]" aria-hidden>
        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#24255a" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="m5 12.5 4.5 4.5L19 7.5" />
        </svg>
      </div>
      <h3 ref={ref} tabIndex={-1} className="h-display mt-6 text-2xl text-brand outline-none sm:text-3xl">
        {heading}
      </h3>
      <div className="mx-auto mt-3 max-w-md text-[16px] leading-relaxed text-brand-ink">{children}</div>
      <div className="mx-auto mt-6 max-w-xs rounded-lg border-2 border-dashed border-brand bg-paper px-4 py-3">
        <p className="tag text-brand-muted">{referenceLabel}</p>
        <p className="mt-1 font-mono text-2xl font-black tracking-wider text-brand select-all">{reference}</p>
      </div>
      <p className="mt-2 text-sm text-brand-muted">Please keep this reference for your records.</p>
      <div className="mt-7">{action}</div>
    </div>
  );
}
