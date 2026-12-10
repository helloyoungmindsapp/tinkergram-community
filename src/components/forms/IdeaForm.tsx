"use client";

import Link from "next/link";
import { useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { FORM_CONTRACT } from "@/config/flags";
import { IDEA_DESCRIPTION, IDEA_TITLE_MAX } from "@/config/ideas";
import { STUDENT_AGE } from "@/config/membership";
import { getChallenge, ideaFormChallenges } from "@/content/challenges";
import { backend, type IdeaInput } from "@/lib/backend";
import { challengeLineLength, composeDescription } from "@/lib/entry";
import { fieldErrors, ideaSchema } from "@/lib/validation";
import { FileField } from "./FileField";
import { Alert, PhoneField, SubmitButton, TextField } from "./fields";
import { Checkbox, focusFirstError, Honeypot, SuccessPanel, useSubmissionMeta } from "./form-parts";

/**
 * "Got a Silly Idea?" submission with one optional attachment. Used in the modal and on /submit-idea.
 * `challengeSlug` preselects the challenge (e.g. when opened from a challenge page); the student can
 * still change it. The challenge is attached automatically: the student's own title is left alone.
 */
export function IdeaForm({ doneAction, challengeSlug = "" }: { doneAction: (label: ReactNode) => ReactNode; challengeSlug?: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const meta = useSubmissionMeta();
  const [file, setFile] = useState<File | null>(null);
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [reference, setReference] = useState<string | null>(null);
  const [descriptionLength, setDescriptionLength] = useState(0);

  // Challenges a general idea can answer (mission challenges have their own form on their page).
  const options = useMemo(() => ideaFormChallenges(), []);
  const [slug, setSlug] = useState(options.some((c) => c.slug === challengeSlug) ? challengeSlug : "");
  const challenge = slug ? getChallenge(slug) ?? null : null;
  const descriptionMax = IDEA_DESCRIPTION.max - challengeLineLength(challenge);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    const fd = new FormData(e.currentTarget);
    const text = (name: string) => {
      const v = fd.get(name);
      return typeof v === "string" ? v : "";
    };
    const input: IdeaInput = {
      studentName: text("studentName"),
      age: text("age"),
      guardianEmail: text("guardianEmail"),
      countryCode: text("countryCode"),
      phone: text("phone"),
      challengeSlug: challenge?.slug ?? "",
      ideaTitle: text("ideaTitle"),
      ideaDescription: composeDescription({ challenge, text: text("ideaDescription") }),
      guardianConsent: fd.get("guardianConsent") === "on",
      website: text("website"),
      fillMs: meta.fillMs(),
      submissionKey: meta.key(),
    };
    setFormError(null);
    // Instant feedback in the browser (before any upload); the backend re-validates everything.
    const local = ideaSchema.safeParse(input);
    const ownText = text("ideaDescription").trim();
    const fields: Record<string, string> = local.success ? {} : fieldErrors(local.error);
    if (ownText.length < IDEA_DESCRIPTION.min) fields.ideaDescription = "Please tell us a little more about your idea.";
    if (errors.file) fields.file = errors.file;
    if (Object.keys(fields).length) {
      setErrors(fields);
      setFormError("Please check the highlighted fields.");
      focusFirstError(formRef.current, fields);
      return;
    }
    setPending(true);
    setErrors({});
    const res = await backend.submitIdea(input, file ? [file] : []);
    setPending(false);
    if (res.ok) {
      setReference(res.reference);
      return;
    }
    setErrors(res.fields ?? {});
    setFormError(res.message ?? "Please check the form and try again.");
    if (res.fields) focusFirstError(formRef.current, res.fields);
  }

  if (reference) {
    return (
      <SuccessPanel heading="Your idea has landed at TinkerGram!" reference={reference} referenceLabel="Submission reference" action={doneAction("Explore Challenges")}>
        <p>Thank you for sharing your idea. Remember, no idea is too silly to explore.</p>
      </SuccessPanel>
    );
  }

  return (
    <form ref={formRef} method="post" onSubmit={onSubmit} noValidate className="relative grid gap-5" aria-busy={pending}>
      <Honeypot />
      {formError && <Alert tone="error">{formError}</Alert>}

      <div className="grid gap-5 sm:grid-cols-[1fr_9rem]">
        <TextField label="Student name" name="studentName" autoComplete="off" required maxLength={120} error={errors.studentName} data-autofocus />
        <TextField label="Age" name="age" type="number" inputMode="numeric" min={STUDENT_AGE.min} max={STUDENT_AGE.max} step={1} required error={errors.age} />
      </div>
      {FORM_CONTRACT === 2 ? (
        <PhoneField
          label="Mobile number"
          error={errors.phone}
          codeError={errors.countryCode}
          hint="Under 18? Please use your parent or guardian's number. We only use it to contact you about your idea and never show it publicly."
        />
      ) : (
        <TextField
          label="Parent / guardian email"
          name="guardianEmail"
          type="email"
          autoComplete="email"
          inputMode="email"
          required
          maxLength={254}
          hint="We only use this to contact your parent or guardian about your idea."
          error={errors.guardianEmail}
        />
      )}

      {options.length > 0 && (
        <div>
          <label htmlFor="i-challenge" className="field-label">
            Is it for a challenge? <span className="ml-1 text-sm font-semibold text-brand-muted">(optional)</span>
          </label>
          <select id="i-challenge" name="challenge" value={slug} onChange={(e) => setSlug(e.target.value)} className="input">
            <option value="">No, it&apos;s just an idea</option>
            {options.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.title}
              </option>
            ))}
          </select>
        </div>
      )}

      <TextField label="Idea title" name="ideaTitle" required maxLength={IDEA_TITLE_MAX} placeholder="e.g. A schoolbag that walks itself home" error={errors.ideaTitle} />
      <div>
        <label htmlFor="i-description" className="field-label">Tell us about your idea</label>
        <textarea
          id="i-description"
          name="ideaDescription"
          rows={6}
          required
          maxLength={descriptionMax}
          onChange={(e) => setDescriptionLength(e.target.value.length)}
          placeholder="What is it? What problem does it solve? How might it work?"
          className="input min-h-36 resize-y"
          aria-invalid={errors.ideaDescription ? true : undefined}
          aria-describedby={errors.ideaDescription ? "i-description-error i-description-count" : "i-description-count"}
        />
        <p id="i-description-count" className="field-hint text-right">
          {descriptionLength}/{descriptionMax}
        </p>
        {errors.ideaDescription && <p id="i-description-error" className="field-error">{errors.ideaDescription}</p>}
      </div>

      <FileField
        file={file}
        error={errors.file}
        onChange={(next, problem) => {
          setFile(next);
          setErrors((prev) => {
            const rest = { ...prev };
            delete rest.file;
            return problem ? { ...rest, file: problem } : rest;
          });
        }}
      />

      <div className="rounded-md border-l-4 border-sun bg-brand-soft p-4 text-[15px] leading-relaxed text-brand-ink">
        Your idea and any file are stored privately and seen only by the TinkerGram team. We won&apos;t publish anything
        without asking your parent or guardian first.
      </div>
      <Checkbox
        name="guardianConsent"
        error={errors.guardianConsent}
        label={
          <>
            My parent or guardian knows I&apos;m sharing this idea and agrees to TinkerGram storing it as described in the{" "}
            <Link href="/privacy/" target="_blank" className="link">Privacy Policy</Link> and{" "}
            <Link href="/terms/" target="_blank" className="link">Terms and Conditions</Link>. (If you&apos;re the parent or
            guardian filling this in, tick to confirm.)
          </>
        }
      />

      <SubmitButton pending={pending} pendingText={file ? "Uploading your idea…" : "Sending your idea…"}>
        Submit my idea
      </SubmitButton>
    </form>
  );
}
