"use client";

import { useId, type InputHTMLAttributes, type ReactNode } from "react";
import { COUNTRY_CODES } from "@/config/membership";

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
        {optional && <span className="ml-1.5 text-sm font-semibold text-brand-muted">(optional)</span>}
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
    error: "border-danger/30 bg-danger-soft text-danger",
    success: "border-success/30 bg-success-soft text-success",
    info: "border-brand-line bg-brand-soft text-brand-ink",
  }[tone];
  return (
    <div role={tone === "error" ? "alert" : "status"} className={`rounded-lg border-2 border-l-[6px] px-4 py-3 text-[15px] leading-relaxed ${styles}`}>
      {title && <p className="font-extrabold">{title}</p>}
      <div className={title ? "mt-1" : ""}>{children}</div>
    </div>
  );
}

export function SubmitButton({ pending, children, pendingText, className = "btn-primary w-full py-3.5 text-base" }: { pending: boolean; children: ReactNode; pendingText: string; className?: string }) {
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

/** Country code + mobile number, with hint and error wired up for screen readers. */
export function PhoneField({
  label = "Mobile number",
  hint,
  error,
  codeError,
  autoComplete = "tel-national",
  codeName = "countryCode",
  phoneName = "phone",
  optional,
}: {
  label?: ReactNode;
  hint?: ReactNode;
  error?: string;
  codeError?: string;
  autoComplete?: string;
  codeName?: string;
  phoneName?: string;
  optional?: boolean;
}) {
  const id = useId();
  const problem = error ?? codeError;
  return (
    <div>
      <span id={`${id}-label`} className="field-label">
        {label}
        {optional && <span className="ml-1.5 text-sm font-semibold text-brand-muted">(optional)</span>}
      </span>
      <div className="flex gap-2">
        <label htmlFor={`${id}-code`} className="sr-only">Country code</label>
        <select id={`${id}-code`} name={codeName} defaultValue="+91" className="input w-[7.5rem] shrink-0 px-2.5" aria-invalid={codeError ? true : undefined}>
          {COUNTRY_CODES.map((c) => (
            <option key={c.code} value={c.code} title={c.label}>
              {c.code} {c.short}
            </option>
          ))}
        </select>
        <input
          id={`${id}-phone`}
          name={phoneName}
          type="tel"
          autoComplete={autoComplete}
          inputMode="tel"
          required={!optional}
          maxLength={20}
          placeholder="98765 43210"
          className="input min-w-0 flex-1"
          aria-labelledby={`${id}-label`}
          aria-invalid={error ? true : undefined}
          aria-describedby={problem ? `${id}-error` : hint ? `${id}-hint` : undefined}
        />
      </div>
      {problem ? (
        <p id={`${id}-error`} className="field-error">{problem}</p>
      ) : (
        hint && <p id={`${id}-hint`} className="field-hint">{hint}</p>
      )}
    </div>
  );
}
