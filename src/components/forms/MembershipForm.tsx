"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { COUNTRY_CODES, INDIAN_STATES, OUTSIDE_INDIA, PARENT_EXPECTATIONS_MAX, STUDENT_AGE } from "@/config/membership";
import { backend, type MembershipInput } from "@/lib/backend";
import { fieldErrors, membershipSchema } from "@/lib/validation";
import { Alert, SubmitButton, TextField } from "./fields";
import { ErrorSummary } from "./ErrorSummary";
import { Checkbox, focusFirstError, Group, Honeypot, SuccessPanel, useSubmissionMeta } from "./form-parts";

/**
 * "Become a Member" registration. Used inside the homepage modal and on /register.
 * `exploreAction` renders the success screen's "Explore Challenges" control.
 */
/** Names shown in the error summary, in form order. */
const FIELD_LABELS: Record<string, string> = {
  studentName: "Student name",
  age: "Age",
  guardianName: "Parent / guardian name",
  countryCode: "Country code",
  phone: "Phone number",
  guardianEmail: "Parent / guardian email",
  city: "City",
  state: "State / union territory",
  parentExpectations: "Anything to tell us",
  confirmGuardian: "Parent or guardian confirmation",
  acceptPolicies: "Terms and Privacy Policy",
};

export function MembershipForm({
  exploreAction,
  onRegistered,
}: {
  exploreAction: (label: ReactNode) => ReactNode;
  /** In front of a programme: the success screen's button carries on there with the new membership. */
  /** autoSeconds: carry on by itself after a short countdown (the student can stay and note the Member ID). */
  onRegistered?: { label: string; run: (memberId: string, phoneE164: string) => void; autoSeconds?: number };
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const meta = useSubmissionMeta();
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [reference, setReference] = useState<string | null>(null);
  const [phoneE164, setPhoneE164] = useState("");
  const [expectationsLength, setExpectationsLength] = useState(0);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return; // duplicate clicks while a request is in flight
    const fd = new FormData(e.currentTarget);
    const text = (name: string) => {
      const v = fd.get(name);
      return typeof v === "string" ? v : "";
    };
    const input: MembershipInput = {
      studentName: text("studentName"),
      age: text("age"),
      guardianName: text("guardianName"),
      guardianEmail: text("guardianEmail"),
      countryCode: text("countryCode"),
      phone: text("phone"),
      city: text("city"),
      state: text("state"),
      parentExpectations: text("parentExpectations"),
      confirmGuardian: fd.get("confirmGuardian") === "on",
      acceptPolicies: fd.get("acceptPolicies") === "on",
      website: text("website"),
      fillMs: meta.fillMs(),
      submissionKey: meta.key(),
    };
    setFormError(null);
    // Instant feedback in the browser; the backend re-validates everything.
    const local = membershipSchema.safeParse(input);
    if (!local.success) {
      const fields = fieldErrors(local.error);
      setErrors(fields);
      setFormError("Please check the highlighted fields.");
      focusFirstError(formRef.current, fields);
      return;
    }
    setPending(true);
    setErrors({});
    const res = await backend.submitMembership(input);
    setPending(false);
    if (res.ok) {
      setPhoneE164(local.data.phoneE164);
      setReference(res.reference);
      return;
    }
    setErrors(res.fields ?? {});
    setFormError(res.message ?? "Please check the form and try again.");
    if (res.fields) focusFirstError(formRef.current, res.fields);
  }

  if (reference) {
    const action = onRegistered ? (
      <AutoContinue label={onRegistered.label} seconds={onRegistered.autoSeconds} onGo={() => onRegistered.run(reference, phoneE164)} />
    ) : (
      exploreAction("Explore Challenges")
    );
    return (
      <SuccessPanel heading="Welcome to TinkerGram!" reference={reference} referenceLabel="Member ID" action={action}>
        <p>Your membership registration has been received. We&apos;re excited to have you as part of our community.</p>
        <p className="mt-3 text-[15px] text-brand-muted">
          Next, a member of our team will contact you to confirm that you are the student&apos;s parent or guardian.
        </p>
        <p className="mt-3 text-[15px] font-bold">Keep your Member ID: you&apos;ll use it to take part in challenges and programmes.</p>
      </SuccessPanel>
    );
  }

  return (
    <form ref={formRef} method="post" onSubmit={onSubmit} noValidate className="relative grid gap-8" aria-busy={pending}>
      <Honeypot />
      {formError &&
        (Object.keys(errors).length ? (
          <ErrorSummary errors={errors} labels={FIELD_LABELS} form={formRef} />
        ) : (
          <Alert tone="error">{formError}</Alert>
        ))}

      <Group step={1} title="The student">
        <TextField label="Student name" name="studentName" autoComplete="off" required maxLength={120} error={errors.studentName} data-autofocus />
        <TextField
          label="Age"
          name="age"
          type="number"
          inputMode="numeric"
          min={STUDENT_AGE.min}
          max={STUDENT_AGE.max}
          step={1}
          required
          inputClassName="max-w-40"
          hint={`For school students aged ${STUDENT_AGE.min}–${STUDENT_AGE.max}.`}
          error={errors.age}
        />
      </Group>

      <Group step={2} title="Parent or guardian" description="A parent or guardian registers the student. Only the phone number is needed to reach you.">
        <TextField label="Parent / guardian name" name="guardianName" autoComplete="name" required maxLength={120} error={errors.guardianName} />
        <div>
          <span id="m-phone-label" className="field-label">Phone number</span>
          <div className="flex gap-2">
            <label htmlFor="m-countryCode" className="sr-only">Country code</label>
            <select id="m-countryCode" name="countryCode" defaultValue="+91" className="input w-[7.5rem] shrink-0 px-2.5" aria-invalid={errors.countryCode ? true : undefined}>
              {COUNTRY_CODES.map((c) => (
                <option key={c.code} value={c.code} title={c.label}>
                  {c.code} {c.short}
                </option>
              ))}
            </select>
            <input
              id="m-phone"
              name="phone"
              type="tel"
              autoComplete="tel-national"
              inputMode="tel"
              required
              maxLength={20}
              placeholder="98765 43210"
              className="input min-w-0 flex-1"
              aria-labelledby="m-phone-label"
              aria-invalid={errors.phone ? true : undefined}
              aria-describedby={errors.phone ? "m-phone-error" : "m-phone-hint"}
            />
          </div>
          {errors.phone ? (
            <p id="m-phone-error" className="field-error">{errors.phone}</p>
          ) : (
            <p id="m-phone-hint" className="field-hint">Indian mobile numbers: 10 digits. We only use it to confirm the registration, and never show it.</p>
          )}
        </div>
        <TextField
          label="Parent / guardian email"
          name="guardianEmail"
          type="email"
          autoComplete="email"
          inputMode="email"
          optional
          maxLength={254}
          hint="Leave it empty if you don't use email. We'll contact you by phone."
          error={errors.guardianEmail}
        />
      </Group>

      <Group step={3} title="Where you live">
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label="City" name="city" autoComplete="address-level2" required maxLength={80} error={errors.city} />
          <div>
            <label htmlFor="m-state" className="field-label">State / union territory</label>
            <select id="m-state" name="state" required defaultValue="" className="input" aria-invalid={errors.state ? true : undefined} aria-describedby={errors.state ? "m-state-error" : undefined}>
              <option value="" disabled>Choose…</option>
              <optgroup label="India">
                {INDIAN_STATES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </optgroup>
              <option value={OUTSIDE_INDIA}>{OUTSIDE_INDIA}</option>
            </select>
            {errors.state && <p id="m-state-error" className="field-error">{errors.state}</p>}
          </div>
        </div>
      </Group>

      <Group step={4} title="Anything to tell us?" description="Optional, for the parent or guardian.">
        <div>
          <label htmlFor="m-expectations" className="field-label">
            What would you like your child to explore or achieve through TinkerGram? Any concerns you&apos;d like us to know about?
            <span className="ml-2 inline-block border-2 border-ink bg-white px-1.5 align-middle font-display text-[11px] font-extrabold tracking-wide text-ink uppercase">Optional</span>
          </label>
          <textarea
            id="m-expectations"
            name="parentExpectations"
            rows={4}
            maxLength={PARENT_EXPECTATIONS_MAX}
            onChange={(e) => setExpectationsLength(e.target.value.length)}
            className="input min-h-28 resize-y"
            aria-invalid={errors.parentExpectations ? true : undefined}
            aria-describedby="m-expectations-count"
          />
          <p id="m-expectations-count" className="field-hint text-right">
            {expectationsLength}/{PARENT_EXPECTATIONS_MAX}
          </p>
          {errors.parentExpectations && <p className="field-error">{errors.parentExpectations}</p>}
        </div>
      </Group>

      <fieldset className="min-w-0 border-[3px] border-ink bg-sun p-4 shadow-[4px_4px_0_var(--color-ink)] sm:p-6">
        <legend className="tag -ml-1 border-[3px] border-ink bg-ink px-2.5 py-1 text-sun">Parent / guardian consent</legend>
        <div className="grid gap-4">
        <p className="text-[16px] leading-relaxed text-ink">
          TinkerGram is for school students, most of whom are under 18, so a parent or lawful guardian must register them.
          Ticking the boxes below records your consent; our team then contacts you to confirm you are the student&apos;s parent
          or guardian. You can withdraw consent at any time.
        </p>
        <Checkbox
          name="confirmGuardian"
          error={errors.confirmGuardian}
          label="I am the parent or lawful guardian of the student named above, and I am registering on their behalf."
        />
        <Checkbox
          name="acceptPolicies"
          error={errors.acceptPolicies}
          label={
            <>
              I have read and agree to the{" "}
              <Link href="/terms" target="_blank" className="link">Terms and Conditions</Link> and the{" "}
              <Link href="/privacy" target="_blank" className="link">Privacy Policy</Link>, and I consent to TinkerGram processing my
              child&apos;s and my personal data as described there.
            </>
          }
        />
        </div>
      </fieldset>

      <SubmitButton pending={pending} pendingText="Sending registration…">
        Become a Member
      </SubmitButton>
    </form>
  );
}

/**
 * The success screen's "Continue to …" button. With `seconds` it also carries on by itself after a visible
 * countdown, which the student can stop to note the Member ID first.
 */
function AutoContinue({ label, seconds, onGo }: { label: string; seconds?: number; onGo: () => void }) {
  const [left, setLeft] = useState<number | null>(seconds ?? null);
  const go = useRef(onGo);
  useEffect(() => {
    go.current = onGo;
  }, [onGo]);
  useEffect(() => {
    if (left === null) return;
    if (left <= 0) {
      go.current();
      return;
    }
    const t = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);
  return (
    <div className="grid justify-items-center gap-3">
      <button type="button" className="btn-indigo px-6 py-3 text-[17px]" onClick={onGo}>
        {label}
      </button>
      {left !== null && (
        <p className="text-[15px] font-semibold">
          <span className="sr-only">You&apos;ll be taken there automatically in {seconds} seconds. </span>
          <span aria-hidden>Taking you there in {left}s.</span>{" "}
          <button type="button" className="inline-flex min-h-11 items-center font-extrabold underline decoration-[3px] underline-offset-4" onClick={() => setLeft(null)}>
            Stay here
          </button>
        </p>
      )}
    </div>
  );
}
