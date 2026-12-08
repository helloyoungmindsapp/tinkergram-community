"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import {
  COUNTRY_CODES,
  INDIAN_STATES,
  OUTSIDE_INDIA,
  PARENT_CONCERNS_MAX,
  PASSWORD_RULES,
  STUDENT_AGE,
} from "@/config/membership";
import { postJson } from "@/lib/api-client";
import { Alert, PasswordField, SubmitButton, TextField } from "./fields";

const FIELD_ORDER = [
  "studentName", "age", "guardianName", "guardianEmail", "countryCode", "phone", "city", "state",
  "parentConcerns", "password", "confirmPassword", "confirmGuardian", "acceptPolicies",
];

function Group({ step, title, description, children }: { step: number; title: string; description?: string; children: React.ReactNode }) {
  return (
    <fieldset className="min-w-0">
      <legend className="flex items-center gap-3 text-lg font-black text-brand">
        <span aria-hidden className="grid h-8 w-8 place-items-center rounded-full bg-sun text-sm font-black text-brand-ink">
          {step}
        </span>
        {title}
      </legend>
      {description && <p className="mt-2 text-[15px] text-brand-muted">{description}</p>}
      <div className="mt-5 grid gap-5">{children}</div>
    </fieldset>
  );
}

export function RegisterForm({ policyVersion, manualReview }: { policyVersion: string; manualReview: boolean }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [done, setDone] = useState<{ message: string; email: string } | null>(null);
  const [concernsLength, setConcernsLength] = useState(0);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const body = {
      studentName: fd.get("studentName"),
      age: fd.get("age"),
      guardianName: fd.get("guardianName"),
      guardianEmail: fd.get("guardianEmail"),
      countryCode: fd.get("countryCode"),
      phone: fd.get("phone"),
      city: fd.get("city"),
      state: fd.get("state"),
      parentConcerns: fd.get("parentConcerns"),
      password: fd.get("password"),
      confirmPassword: fd.get("confirmPassword"),
      confirmGuardian: fd.get("confirmGuardian") === "on",
      acceptPolicies: fd.get("acceptPolicies") === "on",
    };
    setPending(true);
    setFormError(null);
    setErrors({});
    const res = await postJson("/api/auth/register", body);
    setPending(false);
    if (res.ok) {
      setDone({ message: String(res.message ?? ""), email: String(body.guardianEmail ?? "") });
      window.scrollTo({ top: 0 });
      return;
    }
    setErrors(res.fields ?? {});
    setFormError(res.message ?? "Please check the form and try again.");
    // Move focus to the first field with a problem.
    const first = FIELD_ORDER.find((f) => res.fields?.[f]);
    if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  }

  if (done) {
    return (
      <div className="panel p-6 sm:p-8" role="status" aria-live="polite">
        <div className="grid h-12 w-12 place-items-center rounded-full bg-sun" aria-hidden>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#24255a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 6h16v12H4z" />
            <path d="m4 7 8 6 8-6" />
          </svg>
        </div>
        <h2 className="mt-4 text-2xl font-black text-brand">Check your email</h2>
        <p className="mt-2 text-[16px] leading-relaxed text-brand-ink">{done.message}</p>
        <ol className="mt-6 space-y-3 text-[15px] text-brand-ink">
          <li className="flex gap-3"><span className="font-black text-brand">1.</span> Open the confirmation link we sent to <strong className="break-all">{done.email}</strong>.</li>
          {manualReview && (
            <li className="flex gap-3"><span className="font-black text-brand">2.</span> Our team verifies that you are the student&apos;s parent or guardian (usually a short phone call).</li>
          )}
          <li className="flex gap-3"><span className="font-black text-brand">{manualReview ? 3 : 2}.</span> The membership becomes active and you can sign in to the dashboard.</li>
        </ol>
        <p className="mt-6 text-sm text-brand-muted">
          No email after a few minutes? Check your spam folder, or{" "}
          <Link className="link" href={`/verify-email?resend=1&email=${encodeURIComponent(done.email)}`}>
            request a new link
          </Link>
          .
        </p>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="panel grid gap-8 p-5 sm:p-8">
      {formError && <Alert tone="error">{formError}</Alert>}

      <Group step={1} title="Student details">
        <TextField label="Student full name" name="studentName" autoComplete="off" required maxLength={120} error={errors.studentName} />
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

      <Group step={2} title="Parent / guardian details" description="The parent or guardian is the account holder and signs in with this email.">
        <TextField label="Parent / guardian full name" name="guardianName" autoComplete="name" required maxLength={120} error={errors.guardianName} />
        <TextField label="Parent / guardian email" name="guardianEmail" type="email" autoComplete="email" inputMode="email" required maxLength={254} error={errors.guardianEmail} />
        <div>
          <span id="phone-label" className="field-label">Parent / guardian phone number</span>
          <div className="flex gap-2">
            <label htmlFor="countryCode" className="sr-only">Country code</label>
            <select id="countryCode" name="countryCode" defaultValue="+91" className="input w-[7.5rem] shrink-0 px-2.5" aria-invalid={errors.countryCode ? true : undefined}>
              {COUNTRY_CODES.map((c) => (
                <option key={c.code} value={c.code} title={c.label}>
                  {c.code} {c.short}
                </option>
              ))}
            </select>
            <input
              id="phone"
              name="phone"
              type="tel"
              autoComplete="tel-national"
              inputMode="tel"
              required
              maxLength={20}
              placeholder="98765 43210"
              className="input min-w-0 flex-1"
              aria-labelledby="phone-label"
              aria-invalid={errors.phone ? true : undefined}
              aria-describedby={errors.phone ? "phone-error" : "phone-hint"}
            />
          </div>
          {errors.phone ? (
            <p id="phone-error" className="field-error">{errors.phone}</p>
          ) : (
            <p id="phone-hint" className="field-hint">Indian mobile numbers: 10 digits. We only call to verify the registration.</p>
          )}
        </div>
      </Group>

      <Group step={3} title="Location">
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label="City" name="city" autoComplete="address-level2" required maxLength={80} error={errors.city} />
          <div>
            <label htmlFor="state" className="field-label">State / union territory</label>
            <select id="state" name="state" required defaultValue="" className="input" aria-invalid={errors.state ? true : undefined} aria-describedby={errors.state ? "state-error" : undefined}>
              <option value="" disabled>Choose…</option>
              <optgroup label="India">
                {INDIAN_STATES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </optgroup>
              <option value={OUTSIDE_INDIA}>{OUTSIDE_INDIA}</option>
            </select>
            {errors.state && <p id="state-error" className="field-error">{errors.state}</p>}
          </div>
        </div>
      </Group>

      <Group step={4} title="Your hopes and concerns">
        <div>
          <label htmlFor="parentConcerns" className="field-label">
            What would you like your child to explore or achieve through TinkerGram? Do you have any concerns you&apos;d like us to know about?
            <span className="ml-1.5 text-sm font-semibold text-brand-muted">(optional)</span>
          </label>
          <textarea
            id="parentConcerns"
            name="parentConcerns"
            rows={5}
            maxLength={PARENT_CONCERNS_MAX}
            onChange={(e) => setConcernsLength(e.target.value.length)}
            className="input min-h-32 resize-y"
            aria-invalid={errors.parentConcerns ? true : undefined}
            aria-describedby="concerns-count"
          />
          <p id="concerns-count" className="field-hint text-right">
            {concernsLength}/{PARENT_CONCERNS_MAX}
          </p>
          {errors.parentConcerns && <p className="field-error">{errors.parentConcerns}</p>}
        </div>
      </Group>

      <Group step={5} title="Create a password" description="For the parent/guardian account.">
        <PasswordField
          label="Password"
          name="password"
          autoComplete="new-password"
          required
          minLength={PASSWORD_RULES.minLength}
          maxLength={PASSWORD_RULES.maxLength}
          hint={`At least ${PASSWORD_RULES.minLength} characters. A short sentence is easy to remember.`}
          error={errors.password}
        />
        <PasswordField label="Confirm password" name="confirmPassword" autoComplete="new-password" required error={errors.confirmPassword} />
      </Group>

      <Group step={6} title="Parent / guardian consent">
        <div className="rounded-lg bg-brand-soft p-4 text-[15px] leading-relaxed text-brand-ink">
          TinkerGram is for school students, most of whom are under 18. Under India&apos;s Digital Personal Data Protection
          framework we need the consent of a parent or lawful guardian before processing a child&apos;s personal data.
          {manualReview
            ? " After you confirm your email, our team will verify that you are the student's parent or guardian before the membership is activated."
            : " The membership is activated after you confirm your email address."}{" "}
          You can withdraw consent at any time.
        </div>
        {[
          {
            name: "confirmGuardian",
            label: "I am the parent or lawful guardian of the student named above, and I am registering on their behalf.",
          },
          {
            name: "acceptPolicies",
            label: (
              <>
                I have read and agree to the{" "}
                <Link href="/terms" target="_blank" className="link">Terms and Conditions</Link> and the{" "}
                <Link href="/privacy" target="_blank" className="link">Privacy Policy</Link>, and I consent to TinkerGram processing my
                child&apos;s and my personal data as described there.
              </>
            ),
          },
        ].map((c) => (
          <div key={c.name}>
            <label className="flex cursor-pointer items-start gap-3 text-[15px] leading-relaxed text-brand-ink">
              <input
                type="checkbox"
                name={c.name}
                required
                className="mt-1 h-5 w-5 shrink-0 accent-[#3F408C]"
                aria-invalid={errors[c.name] ? true : undefined}
                aria-describedby={errors[c.name] ? `${c.name}-error` : undefined}
              />
              <span>{c.label}</span>
            </label>
            {errors[c.name] && <p id={`${c.name}-error`} className="field-error ml-8">{errors[c.name]}</p>}
          </div>
        ))}
        <p className="text-xs text-brand-muted">Policy version {policyVersion}</p>
      </Group>

      <div>
        <SubmitButton pending={pending} pendingText="Creating membership…">
          Create membership
        </SubmitButton>
        <p className="mt-4 text-center text-[15px] text-brand-muted">
          Already a member?{" "}
          <Link href="/login" className="link">Log in</Link>
        </p>
      </div>
    </form>
  );
}
