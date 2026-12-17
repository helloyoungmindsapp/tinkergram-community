"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { INDIAN_STATES, OUTSIDE_INDIA, PARENT_EXPECTATIONS_MAX, STUDENT_AGE } from "@/config/membership";
import { ADULT_AGE, INTERESTS, SCHOOL_MAX } from "@/config/v1";
import { backend, type MembershipInput, type RegisteredBy } from "@/lib/backend";
import type { RegistrationOrigin } from "@/lib/source";
import { membershipV1Errors } from "@/lib/validation";
import { Alert, PhoneField, SubmitButton, TextField } from "./fields";
import { Checkbox, Choice, focusFirstError, Group, Honeypot, SuccessPanel, TestEnvNotice, useSubmissionMeta } from "./form-parts";

/**
 * "Join Community" registration (V1). Used inside the popup and on /register.
 *  - Under 18: a parent or legal guardian registers the student. Their details and declaration are required.
 *  - 18–19: the student may register themselves with their own email and/or phone and their own consent.
 * Every registration starts as pending: the team confirms the guardian (or reviews an 18–19 registration)
 * before giving community access, so the success screen never says access has been granted.
 * `origin` is the hidden registration source and activity. `onExistingMember` opens the Member ID check.
 */
export function MembershipForm({
  exploreAction,
  origin,
  onExistingMember,
  showExistingHint = true,
}: {
  exploreAction: (label: ReactNode) => ReactNode;
  origin: RegistrationOrigin;
  onExistingMember?: () => void;
  /** The "Already registered?" note. Off where tabs already offer the member check. */
  showExistingHint?: boolean;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const meta = useSubmissionMeta();
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [duplicate, setDuplicate] = useState(false);
  const [done, setDone] = useState<{ reference: string; by: RegisteredBy } | null>(null);
  const [expectationsLength, setExpectationsLength] = useState(0);
  const [age, setAge] = useState("");
  const [chosenBy, setChosenBy] = useState<RegisteredBy | "">("");

  const ageNumber = Number(age);
  const canSelfRegister = age.trim() !== "" && Number.isInteger(ageNumber) && ageNumber >= ADULT_AGE && ageNumber <= STUDENT_AGE.max;
  // Under 18 (or no age yet): always the parent/guardian.
  const by: RegisteredBy = canSelfRegister && chosenBy === "student" ? "student" : "guardian";
  const self = by === "student";

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return; // duplicate clicks while a request is in flight
    const fd = new FormData(e.currentTarget);
    const text = (name: string) => {
      const v = fd.get(name);
      return typeof v === "string" ? v : "";
    };
    const input: MembershipInput = {
      registeredBy: by,
      studentName: text("studentName"),
      age: text("age"),
      school: text("school"),
      guardianName: text("guardianName"),
      guardianEmail: text("guardianEmail"),
      countryCode: text("countryCode"),
      phone: text("phone"),
      studentEmail: text("studentEmail"),
      studentCountryCode: text("studentCountryCode"),
      studentPhone: text("studentPhone"),
      city: text("city"),
      state: text("state"),
      parentExpectations: text("parentExpectations"),
      interests: fd.getAll("interests").filter((v): v is string => typeof v === "string"),
      source: origin.source,
      activityId: origin.activityId,
      confirmGuardian: fd.get("confirmGuardian") === "on",
      selfConsent: fd.get("selfConsent") === "on",
      acceptPolicies: fd.get("acceptPolicies") === "on",
      website: text("website"),
      fillMs: meta.fillMs(),
      submissionKey: meta.key(),
    };
    setFormError(null);
    setDuplicate(false);
    // Instant feedback in the browser; the backend re-validates everything.
    const local = membershipV1Errors(input);
    if (canSelfRegister && !chosenBy) local.registeredBy = "Please say who is filling in this form.";
    if (Object.keys(local).length) {
      setErrors(local);
      setFormError("Please check the highlighted fields.");
      focusFirstError(formRef.current, local);
      return;
    }
    setPending(true);
    setErrors({});
    const res = await backend.submitMembership(input);
    setPending(false);
    if (res.ok) {
      setDone({ reference: res.reference, by });
      return;
    }
    setErrors(res.fields ?? {});
    setDuplicate(res.code === "DUPLICATE");
    setFormError(res.message || "Please check the form and try again.");
    if (res.fields) focusFirstError(formRef.current, res.fields);
  }

  if (done) {
    return (
      <SuccessPanel heading="Registration received!" reference={done.reference} referenceLabel="Membership reference (your Member ID)" action={exploreAction("Explore Challenges")}>
        <p>Thank you for registering with TinkerGram.</p>
        <div className="mt-4 rounded-lg border-l-4 border-sun bg-brand-soft p-4 text-left text-[15px]">
          <p className="font-extrabold text-brand">What happens next</p>
          {done.by === "guardian" ? (
            <p className="mt-1">
              Your membership is <strong>pending guardian verification</strong>. A member of our team will contact you to confirm that
              you are the student&apos;s parent or guardian. Community access starts only after that check.
            </p>
          ) : (
            <p className="mt-1">
              Your membership is <strong>pending review</strong>. Our team will check your registration and contact you. Community access
              starts only after that review.
            </p>
          )}
          <p className="mt-2 text-brand-muted">Use your Member ID to submit ideas and challenge entries.</p>
        </div>
      </SuccessPanel>
    );
  }

  return (
    <form ref={formRef} method="post" onSubmit={onSubmit} noValidate className="relative grid gap-8" aria-busy={pending}>
      <Honeypot />
      <TestEnvNotice />
      {onExistingMember && showExistingHint && (
        <p className="rounded-lg bg-sun-soft px-4 py-3 text-[15px] leading-relaxed text-brand-ink">
          Already registered?{" "}
          <button type="button" className="link text-left font-bold" onClick={onExistingMember}>
            Confirm your membership with your Member ID
          </button>{" "}
          instead. There&apos;s no need to register again.
        </p>
      )}
      {formError && (
        <Alert tone="error">
          {formError}
          {duplicate && onExistingMember && (
            <button type="button" className="btn-indigo mt-3 px-4 py-2 text-sm" onClick={onExistingMember}>
              Confirm my membership
            </button>
          )}
        </Alert>
      )}

      <Group step={1} title="Student details">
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
          value={age}
          onChange={(e) => setAge(e.target.value)}
          inputClassName="max-w-40"
          hint={`For school students aged ${STUDENT_AGE.min}–${STUDENT_AGE.max}. Under ${ADULT_AGE}, a parent or guardian registers the student.`}
          error={errors.age}
        />
        <TextField label="School" name="school" optional autoComplete="off" maxLength={SCHOOL_MAX} error={errors.school} hint="The school or college the student goes to." />
        {canSelfRegister && (
          <Choice<RegisteredBy>
            name="registeredBy"
            legend="Who is filling in this form?"
            value={chosenBy}
            onChange={setChosenBy}
            error={errors.registeredBy}
            options={[
              { value: "student", label: `I'm the student (${ADULT_AGE}–19)`, hint: "Register yourself with your own contact details." },
              { value: "guardian", label: "I'm the parent or guardian", hint: "Register the student on their behalf." },
            ]}
          />
        )}
        {!canSelfRegister && errors.registeredBy && <p className="field-error">{errors.registeredBy}</p>}
      </Group>

      {self ? (
        <Group step={2} title="Your contact details" description="Give us at least one way to reach you: an email address, a phone number, or both.">
          <TextField label="Your email" name="studentEmail" type="email" autoComplete="email" inputMode="email" optional maxLength={254} error={errors.studentEmail} />
          <PhoneField
            label="Your phone number"
            codeName="studentCountryCode"
            phoneName="studentPhone"
            optional
            error={errors.studentPhone}
            codeError={errors.studentCountryCode}
            hint="Indian mobile numbers: 10 digits. We only use it to contact you about your membership."
          />
        </Group>
      ) : (
        <Group step={2} title="Parent / guardian details">
          <TextField label="Parent / guardian name" name="guardianName" autoComplete="name" required maxLength={120} error={errors.guardianName} />
          <TextField label="Parent / guardian email" name="guardianEmail" type="email" autoComplete="email" inputMode="email" required maxLength={254} error={errors.guardianEmail} />
          <PhoneField
            label="Phone number"
            error={errors.phone}
            codeError={errors.countryCode}
            hint="Indian mobile numbers: 10 digits. We only call to confirm the registration."
          />
        </Group>
      )}

      <Group step={3} title="Location">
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

      <Group step={4} title="Interests and hopes">
        <fieldset className="min-w-0" aria-describedby={errors.interests ? "m-interests-error" : undefined}>
          <legend className="field-label">
            What {self ? "are you" : "is the student"} interested in?
            <span className="ml-1.5 text-sm font-semibold text-brand-muted">(optional)</span>
          </legend>
          <div className="mt-1 grid gap-2 sm:grid-cols-2">
            {INTERESTS.map((i) => (
              <label key={i.value} className="flex cursor-pointer items-center gap-3 rounded-lg border-2 border-brand-line bg-paper px-3.5 py-2.5 text-[15px] text-brand-ink">
                <input type="checkbox" name="interests" value={i.value} className="h-5 w-5 shrink-0 accent-[#3F408C]" />
                {i.label}
              </label>
            ))}
          </div>
          {errors.interests && <p id="m-interests-error" className="field-error">{errors.interests}</p>}
        </fieldset>
        <div>
          <label htmlFor="m-expectations" className="field-label">
            {self
              ? "What would you like to explore or achieve through TinkerGram? Anything you'd like us to know?"
              : "What would you like your child to explore or achieve through TinkerGram? Any concerns you'd like us to know about?"}
            <span className="ml-1.5 text-sm font-semibold text-brand-muted">(optional)</span>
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

      <Group step={5} title={self ? "Your consent" : "Parent / guardian consent"}>
        {self ? (
          <>
            <div className="rounded-md border-l-4 border-sun bg-brand-soft p-4 text-[15px] leading-relaxed text-brand-ink">
              Students aged {ADULT_AGE} or 19 may register themselves. Our team reviews every registration before giving community
              access. You can withdraw your consent at any time.
            </div>
            <Checkbox name="selfConsent" error={errors.selfConsent} label={`I am ${ADULT_AGE} or 19 years old, I am the student named above, and I agree to join TinkerGram.`} />
          </>
        ) : (
          <>
            <div className="rounded-md border-l-4 border-sun bg-brand-soft p-4 text-[15px] leading-relaxed text-brand-ink">
              TinkerGram is for school students, most of whom are under 18, so a parent or lawful guardian registers them. Ticking the
              boxes below records your consent; our team then contacts you to confirm you are the student&apos;s parent or guardian
              before giving community access. You can withdraw consent at any time.
            </div>
            <Checkbox
              name="confirmGuardian"
              error={errors.confirmGuardian}
              label="I am the parent or lawful guardian of the student named above, and I am registering on their behalf."
            />
          </>
        )}
        <Checkbox
          name="acceptPolicies"
          error={errors.acceptPolicies}
          label={
            <>
              I have read and agree to the{" "}
              <Link href="/terms" target="_blank" className="link">Terms and Conditions</Link> and the{" "}
              <Link href="/privacy" target="_blank" className="link">Privacy Policy</Link>, and I consent to TinkerGram processing{" "}
              {self ? "my" : "my child's and my"} personal data as described there.
            </>
          }
        />
      </Group>

      <SubmitButton pending={pending} pendingText="Sending registration…">
        Join Community
      </SubmitButton>
    </form>
  );
}
