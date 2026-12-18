"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { FORM_CONTRACT, MEMBER_ENTRIES } from "@/config/flags";
import { IDEA_DESCRIPTION, IDEA_TITLE_MAX, MAX_UPLOAD_BYTES, formatBytes } from "@/config/ideas";
import { STUDENT_AGE } from "@/config/membership";
import { MemberBar, MemberCheck } from "@/components/membership/MemberCheck";
import type { Challenge, Mission } from "@/content/challenges";
import { backend, type IdeaInput } from "@/lib/backend";
import { challengeLineLength, composeDescription } from "@/lib/entry";
import { useMember } from "@/lib/member-session";
import { fieldErrors, ideaSchema, memberIdeaSchema } from "@/lib/validation";
import { FileField } from "./FileField";
import { Alert, PhoneField, SubmitButton, TextField } from "./fields";
import { Checkbox, focusFirstError, Honeypot, SuccessPanel, useSubmissionMeta } from "./form-parts";

/**
 * Entry form for a challenge with missions (e.g. Christmas in 2050): one explanation per mission and
 * the creations themselves.
 *
 * Today's backend (form contract 1) stores ONE file per submission, so students upload all their
 * creations together in one file (a PDF or Word document, or one image showing all of them). With
 * contract 2 each mission gets its own upload. The explanations are stored in the idea description,
 * one titled block per mission, and the challenge is attached automatically.
 *
 * Members only, like every entry form: the membership check comes first (see IdeaForm).
 */
export function MissionEntryForm({ challenge }: { challenge: Challenge }) {
  const missions = challenge.missions as Mission[];
  const separateFiles = FORM_CONTRACT === 2;
  const formRef = useRef<HTMLFormElement>(null);
  const meta = useSubmissionMeta();
  const [files, setFiles] = useState<(File | null)[]>(() => (separateFiles ? missions.map(() => null) : [null]));
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [reference, setReference] = useState<string | null>(null);
  const [member, { remember, forget }] = useMember();
  const [memberNotice, setMemberNotice] = useState<string | null>(null);
  const asMember = MEMBER_ENTRIES && !!member;

  // Share the description limit between the missions, after the challenge line and headings.
  const headings = composeDescription({ challenge, missions: missions.map((m) => ({ title: m.title, text: "" })) }).length;
  const perMission = Math.floor((IDEA_DESCRIPTION.max - Math.max(headings, challengeLineLength(challenge))) / missions.length) - 4;

  const fileField = (i: number) => (separateFiles ? `file${i + 1}` : "file");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    const fd = new FormData(e.currentTarget);
    const text = (name: string) => {
      const v = fd.get(name);
      return typeof v === "string" ? v : "";
    };
    const answers = missions.map((m, i) => ({ title: m.title, text: text(`mission${i + 1}`) }));
    const input: IdeaInput = {
      studentName: text("studentName"),
      age: text("age"),
      guardianEmail: text("guardianEmail"),
      countryCode: text("countryCode"),
      phone: text("phone"),
      challengeSlug: challenge.slug,
      ideaTitle: text("ideaTitle"),
      ideaDescription: composeDescription({ challenge, missions: answers }),
      guardianConsent: fd.get("guardianConsent") === "on",
      website: text("website"),
      fillMs: meta.fillMs(),
      submissionKey: meta.key(),
      member: asMember && member ? member : undefined,
    };
    setFormError(null);
    const local = asMember ? memberIdeaSchema.safeParse(input) : ideaSchema.safeParse({ ...input, phoneCheck: text("phoneCheck") });
    const fields: Record<string, string> = local.success ? {} : fieldErrors(local.error);
    delete fields.ideaDescription; // reported per mission below
    answers.forEach((a, i) => {
      if (a.text.trim().length < 10) fields[`mission${i + 1}`] = `Please explain your Mission ${String(i + 1).padStart(2, "0")} idea in a sentence or two.`;
    });
    files.forEach((f, i) => {
      const key = fileField(i);
      if (errors[key]) fields[key] = errors[key];
      else if (!f) fields[key] = separateFiles ? `Please upload your Mission ${String(i + 1).padStart(2, "0")} creation.` : "Please upload your creations.";
    });
    if (Object.keys(fields).length) {
      setErrors(fields);
      setFormError("Please check the highlighted fields.");
      focusFirstError(formRef.current, fields);
      return;
    }
    setPending(true);
    setErrors({});
    const res = await backend.submitIdea(input, files.filter((f): f is File => !!f));
    setPending(false);
    if (res.ok) {
      setReference(res.reference);
      return;
    }
    if (res.code === "NOT_VERIFIED") {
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
      <SuccessPanel
        heading="Your entry is in. Well done, creator!"
        reference={reference}
        referenceLabel="Entry reference"
        action={
          <Link href="/challenges/" className="btn-indigo px-6 py-3 text-base">
            See more challenges
          </Link>
        }
      >
        <p>Thank you for sharing all three of your {challenge.title} creations.</p>
      </SuccessPanel>
    );
  }

  const setFile = (i: number) => (next: File | null, problem: string | null) => {
    setFiles((prev) => prev.map((f, j) => (j === i ? next : f)));
    setErrors((prev) => {
      const rest = { ...prev };
      delete rest[fileField(i)];
      return problem ? { ...rest, [fileField(i)]: problem } : rest;
    });
  };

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
    <form ref={formRef} method="post" onSubmit={onSubmit} noValidate className="grid gap-8" aria-busy={pending}>
      <Honeypot />
      <MemberBar memberId={member.memberId} onSwitch={forget} />
      {formError && <Alert tone="error">{formError}</Alert>}

      <fieldset className="grid gap-5">
        <legend className="h-display mb-4 text-[1.5rem] text-ink">{asMember ? "Your entry" : "About you"}</legend>
        {!asMember && (
          <>
            <div className="grid gap-5 sm:grid-cols-[1fr_9rem]">
              <TextField label="Student name" name="studentName" autoComplete="off" required maxLength={120} error={errors.studentName} />
              <TextField label="Age" name="age" type="number" inputMode="numeric" min={STUDENT_AGE.min} max={STUDENT_AGE.max} step={1} required error={errors.age} />
            </div>
            {FORM_CONTRACT === 2 ? (
              <PhoneField
                error={errors.phone}
                codeError={errors.countryCode}
                hint="Under 18? Please use your parent or guardian's number. It's never shown publicly."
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
                hint="We only use this to contact your parent or guardian about your entry."
                error={errors.guardianEmail}
              />
            )}
          </>
        )}
        <TextField
          label="Name your entry"
          name="ideaTitle"
          required
          maxLength={IDEA_TITLE_MAX}
          placeholder="e.g. Snowbot's Glowing Christmas"
          hint="Any name you like. We'll file it under this challenge for you."
          error={errors.ideaTitle}
        />
      </fieldset>

      <fieldset className="grid gap-5">
        <legend className="h-display mb-4 text-[1.5rem] text-ink">Your three missions</legend>
        {missions.map((m, i) => {
          const n = String(i + 1).padStart(2, "0");
          const err = errors[`mission${i + 1}`];
          return (
            <div key={m.title} className="border-[3px] border-ink bg-paper p-4 sm:p-5">
              <label htmlFor={`m-${i}`} className="field-label">
                <span className="tag mr-2 border-2 border-ink bg-brand px-2 py-0.5 text-[11px] text-sun">MISSION {n}</span>
                {m.title}
              </label>
              <textarea
                id={`m-${i}`}
                name={`mission${i + 1}`}
                rows={4}
                required
                maxLength={perMission}
                placeholder={m.asks?.join(" ")}
                className="input min-h-28 resize-y bg-white"
                aria-invalid={err ? true : undefined}
                aria-describedby={err ? `m-${i}-error` : undefined}
              />
              {err && <p id={`m-${i}-error` } className="field-error">{err}</p>}
              {separateFiles && (
                <div className="mt-4">
                  <FileField
                    name={fileField(i)}
                    label={`Mission ${n} creation`}
                    optional={false}
                    file={files[i]}
                    error={errors[fileField(i)]}
                    onChange={setFile(i)}
                    hint={`A photo, drawing, render or document, up to ${formatBytes(MAX_UPLOAD_BYTES)}.`}
                  />
                </div>
              )}
            </div>
          );
        })}
      </fieldset>

      {!separateFiles && (
        <div className="grid gap-3">
          <FileField
            label="Upload your creations"
            optional={false}
            file={files[0]}
            error={errors.file}
            onChange={setFile(0)}
            hint={
              <>
                Put all three creations in <strong>one file</strong>: a PDF or Word document with all three, or one photo or
                image that shows all three. JPG, PNG, WEBP, PDF or DOCX, up to {formatBytes(MAX_UPLOAD_BYTES)}.
              </>
            }
          />
          <p className="border-[3px] border-ink bg-sun-soft px-4 py-3 text-[16px] leading-relaxed text-ink">
            <strong>Made an animation or a 3D model?</strong> Add screenshots of it to your file.
          </p>
        </div>
      )}

      <div className="grid gap-4">
        <Checkbox
          name="guardianConsent"
          error={errors.guardianConsent}
          label={
            <>
              My parent or guardian knows I&apos;m entering this challenge and agrees to TinkerGram storing my entry as
              described in the <Link href="/privacy/" target="_blank" className="link">Privacy Policy</Link> and{" "}
              <Link href="/terms/" target="_blank" className="link">Terms and Conditions</Link>. (If you&apos;re the parent or
              guardian filling this in, tick to confirm.)
            </>
          }
        />
        <p className="text-sm leading-relaxed text-brand-muted">
          Your entry is stored privately and seen only by the TinkerGram team. Nothing is published without asking your
          parent or guardian first.
        </p>
      </div>

      <SubmitButton pending={pending} pendingText="Uploading your entry…">
        Submit my entry
      </SubmitButton>
    </form>
  );
}
