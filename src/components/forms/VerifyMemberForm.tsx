"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { backend } from "@/lib/backend";
import { verifyErrors } from "@/lib/validation";
import { Alert, SubmitButton, TextField } from "./fields";
import { focusFirstError, Honeypot, TestEnvNotice } from "./form-parts";

/**
 * Existing members confirm their membership with their Member ID and the email or phone they registered
 * with (`verifyMember`). The answer is only "confirmed" or "not confirmed": nothing about the member is
 * shown, and an unknown ID looks exactly like a wrong contact, so it reveals nothing about anyone else.
 */
export function VerifyMemberForm({ onBack, doneAction }: { onBack?: () => void; doneAction?: ReactNode }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    const fd = new FormData(e.currentTarget);
    const text = (name: string) => {
      const v = fd.get(name);
      return typeof v === "string" ? v : "";
    };
    const input = { memberId: text("memberId"), contact: text("contact"), website: text("website") };
    setFormError(null);
    const local = verifyErrors(input);
    if (Object.keys(local).length) {
      setErrors(local);
      setFormError("Please check the highlighted fields.");
      focusFirstError(formRef.current, local);
      return;
    }
    setPending(true);
    setErrors({});
    const res = await backend.verifyMember(input);
    setPending(false);
    if (res.ok) {
      setConfirmed(res.reference);
      return;
    }
    // NOT_VERIFIED: one generic answer for an unknown ID and for a wrong contact.
    setErrors(res.fields ?? {});
    setFormError(res.message || "We couldn't confirm that membership. Please try again.");
  }

  if (confirmed) {
    return (
      <div className="grid gap-5" role="status" aria-live="polite">
        <Alert tone="success" title="Membership confirmed">
          Member ID <strong className="font-mono">{confirmed}</strong> matches our records. You don&apos;t need to register again: use
          this Member ID to submit ideas and challenge entries.
        </Alert>
        <p className="text-[15px] leading-relaxed text-brand-muted">
          If you&apos;re still waiting for our team to complete the guardian check or review, we&apos;ll contact you. Need to change any
          details? Contact us and quote your Member ID.
        </p>
        {doneAction}
      </div>
    );
  }

  return (
    <form ref={formRef} method="post" onSubmit={onSubmit} noValidate className="relative grid gap-5" aria-busy={pending}>
      <Honeypot />
      <TestEnvNotice />
      <p className="text-[15px] leading-relaxed text-brand-ink">
        Already a member? Enter your Member ID and the email or phone number used when you registered. We&apos;ll only tell you
        whether they match.
      </p>
      {formError && <Alert tone="error">{formError}</Alert>}
      <TextField
        label="Member ID"
        name="memberId"
        autoComplete="off"
        autoCapitalize="characters"
        required
        maxLength={20}
        placeholder="TG000123"
        hint="It starts with TG. You'll find it on your registration confirmation."
        inputClassName="max-w-56 font-mono uppercase"
        error={errors.memberId}
        data-autofocus
      />
      <TextField
        label="Email or phone number used to register"
        name="contact"
        autoComplete="off"
        required
        maxLength={254}
        hint="A parent/guardian's or your own, whichever was given. Phone numbers can include the country code."
        error={errors.contact}
      />
      <SubmitButton pending={pending} pendingText="Checking…">
        Confirm membership
      </SubmitButton>
      {onBack && (
        <button type="button" className="link justify-self-center text-[15px]" onClick={onBack}>
          Not a member yet? Register instead
        </button>
      )}
    </form>
  );
}
