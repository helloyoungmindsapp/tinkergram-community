"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { FORM_CONTRACT, MEMBER_ENTRIES } from "@/config/flags";
import { IDEA_DESCRIPTION, IDEA_TITLE_MAX } from "@/config/ideas";
import { STUDENT_AGE } from "@/config/membership";
import { useNow } from "@/components/content/LiveStatus";
import { MemberBar, MemberCheck } from "@/components/membership/MemberCheck";
import { challengeHref, getChallenge, statusAt } from "@/content/challenges";
import { backend, type IdeaInput } from "@/lib/backend";
import { challengeLineLength, composeDescription } from "@/lib/entry";
import { useMember } from "@/lib/member-session";
import { fieldErrors, ideaSchema, memberIdeaSchema } from "@/lib/validation";
import { FileField } from "./FileField";
import { Alert, PhoneField, SubmitButton, TextField } from "./fields";
import { Checkbox, focusFirstError, Honeypot, SuccessPanel, useSubmissionMeta } from "./form-parts";

/**
 * Challenge entry with one optional attachment, for challenges without their own mission form (e.g. The
 * 2027 Upgrade). Used in the popup on the challenge page and on /challenges/<slug>/enter/ (no JavaScript).
 * The form is locked to `challengeSlug`: there is no general "submit an idea" any more. The request is the
 * same `type: "idea"` as before, with the challenge recorded as the first line of the description.
 *
 * Members only: the form first asks for the Member ID and the guardian's mobile number (or offers
 * registration). With MEMBER_ENTRIES the entry is sent as a member entry, which the backend checks again.
 */
export function IdeaForm({
  doneAction,
  challengeSlug,
  builtAt,
}: {
  doneAction: (label: ReactNode) => ReactNode;
  challengeSlug: string;
  /** Build time, for the first render of a statically exported page (see useNow). */
  builtAt?: string;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const meta = useSubmissionMeta();
  const [file, setFile] = useState<File | null>(null);
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [reference, setReference] = useState<string | null>(null);
  const [descriptionLength, setDescriptionLength] = useState(0);
  const [member, { remember, forget }] = useMember();
  const [memberNotice, setMemberNotice] = useState<string | null>(null);
  const asMember = MEMBER_ENTRIES && !!member;

  const [initialIso] = useState(() => builtAt ?? new Date().toISOString());
  const now = useNow(initialIso);
  const found = getChallenge(challengeSlug);
  // Mission challenges have their own form on their page; this one only takes open, mission-free challenges.
  const challenge = found && !found.missions ? found : null;
  const isOpen = challenge ? statusAt(challenge, now) === "active" : false;
  const descriptionMax = IDEA_DESCRIPTION.max - challengeLineLength(challenge);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending || !challenge || !isOpen) return;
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
      challengeSlug: challenge.slug,
      ideaTitle: text("ideaTitle"),
      ideaDescription: composeDescription({ challenge, text: text("ideaDescription") }),
      guardianConsent: fd.get("guardianConsent") === "on",
      website: text("website"),
      fillMs: meta.fillMs(),
      submissionKey: meta.key(),
      member: asMember && member ? member : undefined,
    };
    setFormError(null);
    // Instant feedback in the browser (before any upload); the backend re-validates everything.
    const local = asMember ? memberIdeaSchema.safeParse(input) : ideaSchema.safeParse({ ...input, phoneCheck: text("phoneCheck") });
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
    if (res.code === "NOT_VERIFIED") {
      // The membership no longer matches (e.g. a stale tab): confirm it again.
      setMemberNotice(res.message);
      forget();
      return;
    }
    setErrors(res.fields ?? {});
    setFormError(res.message ?? "Please check the form and try again.");
    if (res.fields) focusFirstError(formRef.current, res.fields);
  }

  if (reference) {
    return (
      <SuccessPanel heading="Your entry has landed at TinkerGram!" reference={reference} referenceLabel="Entry reference" action={doneAction("Explore Challenges")}>
        <p>Thank you for entering {challenge?.title}. Remember, no idea is too silly to explore.</p>
      </SuccessPanel>
    );
  }

  if (!challenge || !isOpen) {
    return (
      <Alert tone="info" title={challenge && statusAt(challenge, now) === "upcoming" ? "Entries open soon" : "Entries are closed"}>
        <p>
          {challenge ? <>This form opens while {challenge.title} is accepting entries.</> : <>This challenge doesn&apos;t take entries here.</>}{" "}
          <Link href={challenge ? challengeHref(challenge.slug) : "/challenges/"} className="link">
            {challenge ? "Back to the challenge" : "See all challenges"}
          </Link>
        </p>
      </Alert>
    );
  }

  if (!member) {
    return (
      <MemberCheck
        programme={challenge.title}
        notice={memberNotice}
        onConfirmed={(m) => {
          setMemberNotice(null);
          remember(m);
        }}
      />
    );
  }

  return (
    <form ref={formRef} method="post" onSubmit={onSubmit} noValidate className="relative grid gap-5" aria-busy={pending}>
      <Honeypot />
      <p className="flex flex-wrap items-center gap-2 border-[3px] border-ink bg-lilac px-4 py-3 text-[16px] font-bold">
        <span className="tag border-2 border-ink bg-white px-2 py-0.5 text-[11px]">Entry for</span>
        {challenge.title}
      </p>
      <MemberBar memberId={member.memberId} onSwitch={forget} />
      {formError && <Alert tone="error">{formError}</Alert>}

      {!asMember && (
        <>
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
        </>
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

      <div className="border-[3px] border-ink bg-sun-soft p-4 text-[16px] leading-relaxed text-ink">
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
        Send my entry
      </SubmitButton>
    </form>
  );
}
