"use client";

import { useId, type InputHTMLAttributes, type ReactNode } from "react";
import { IntlPhoneInput } from "./IntlPhoneInput";

type FieldProps = {
  label: ReactNode;
  name: string;
  error?: string;
  hint?: ReactNode;
  optional?: boolean;
  inputClassName?: string;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "name">;

/** Labelled input with hint and error wired up for screen readers. */
export function TextField({ label, name, error, hint, optional, id: idProp, className, inputClassName = "", ...input }: FieldProps) {
  const autoId = useId();
  const id = idProp ?? `${name}-${autoId}`;
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className="field-label">
        {label}
        {optional && <span className="ml-2 inline-block border-2 border-ink bg-white px-1.5 align-middle font-display text-[11px] font-extrabold tracking-wide text-ink uppercase">Optional</span>}
      </label>
      <input
        id={id}
        name={name}
        className={`input ${inputClassName}`}
        aria-invalid={error ? true : undefined}
        aria-describedby={[hintId, errorId].filter(Boolean).join(" ") || undefined}
        {...input}
      />
      {hint && (
        <p id={hintId} className="field-hint">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="field-error">
          {error}
        </p>
      )}
    </div>
  );
}

export function Alert({ tone, children, title }: { tone: "error" | "success" | "info"; children: ReactNode; title?: string }) {
  const styles = {
    error: "bg-danger-soft",
    success: "bg-mint",
    info: "bg-lilac",
  }[tone];
  return (
    <div role={tone === "error" ? "alert" : "status"} className={`border-[3px] border-ink px-4 py-3 text-[16px] leading-relaxed text-ink shadow-[4px_4px_0_var(--color-ink)] ${styles}`}>
      {title && <p className="font-display font-extrabold">{title}</p>}
      <div className={title ? "mt-1" : ""}>{children}</div>
    </div>
  );
}

export function SubmitButton({ pending, children, pendingText, className = "btn-primary w-full py-3.5 text-[17px]" }: { pending: boolean; children: ReactNode; pendingText: string; className?: string }) {
  return (
    <button type="submit" className={className} disabled={pending} aria-busy={pending}>
      {pending && (
        <svg className="h-4 w-4 animate-spin motion-reduce:hidden" viewBox="0 0 24 24" fill="none" aria-hidden>
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity=".25" strokeWidth="3" />
          <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        </svg>
      )}
      {pending ? pendingText : children}
    </button>
  );
}

/** Country (searchable, every country, India first) + phone number, with hint and error wired up for screen readers. */
export function PhoneField({
  label = "Mobile number",
  hint,
  error,
  codeError,
  autoComplete = "tel-national",
  names,
  required,
}: {
  label?: ReactNode;
  hint?: ReactNode;
  error?: string;
  codeError?: string;
  autoComplete?: string;
  /** For a second phone field in the same form (see IntlPhoneInput). */
  names?: string;
  required?: boolean;
}) {
  const id = useId();
  const problem = error ?? codeError;
  return (
    <div>
      <label id={`${id}-label`} htmlFor={`${id}-phone`} className="field-label">{label}</label>
      <IntlPhoneInput
        id={`${id}-phone`}
        autoComplete={autoComplete}
        names={names}
        required={required}
        invalid={Boolean(problem)}
        labelledBy={`${id}-label`}
        describedBy={problem ? `${id}-error` : hint ? `${id}-hint` : undefined}
      />
      {problem ? (
        <p id={`${id}-error`} className="field-error">{problem}</p>
      ) : (
        hint && <p id={`${id}-hint`} className="field-hint">{hint}</p>
      )}
    </div>
  );
}
