"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { IDEA_DESCRIPTION, IDEA_TITLE_MAX } from "@/config/ideas";
import { MAX_FILES } from "@/config/v1";
import type { Challenge, Mission } from "@/content/challenges";
import { backend, type IdeaInput } from "@/lib/backend";
import { composeDescription } from "@/lib/entry";
import { filesProblem, ideaV1Errors } from "@/lib/validation";
import { MultiFileField } from "./FileField";
import { Alert, SubmitButton, TextField } from "./fields";
import { focusFirstError, Honeypot, SuccessPanel, TestEnvNotice, useSubmissionMeta } from "./form-parts";
import { IdeaConsent, IdeaIdentityFields, PublicationChoice, readSender, useIdeaSender } from "./IdeaParts";

/**
 * Entry form for a challenge with missions (e.g. Christmas in 2050): one explanation per mission and
 * the creations themselves (up to 3 files, 10 MB in total, ideally one per mission). The explanations
 * are stored in the idea description, one titled block per mission; the challenge travels as
 * `challengeId` with submissionType "challenge".
 */
export function MissionEntryForm({ challenge }: { challenge: Challenge }) {
  const missions = challenge.missions as Mission[];
  const formRef = useRef<HTMLFormElement>(null);
  const meta = useSubmissionMeta();
  const sender = useIdeaSender();
  const [files, setFiles] = useState<File[]>([]);
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [reference, setReference] = useState<string | null>(null);
  const [publish, setPublish] = useState<"yes" | "no">("no");

  // Share the description limit between the missions, after their headings.
  const headings = composeDescription({ missions: missions.map((m) => ({ title: m.title, text: "" })) }).length;
  const perMission = Math.floor((IDEA_DESCRIPTION.max - headings) / missions.length) - 4;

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
      ...readSender(fd, sender),
      ideaTitle: text("ideaTitle"),
      problemNoticed: "",
      proposedSolution: "",
      ideaDescription: composeDescription({ missions: answers }),
      submissionType: "challenge",
      challengeId: challenge.slug,
      publicationConsent: publish === "yes",
      website: text("website"),
      fillMs: meta.fillMs(),
      submissionKey: meta.key(),
    };
    setFormError(null);
    const fields = ideaV1Errors(input);
    delete fields.ideaDescription; // reported per mission below
    answers.forEach((a, i) => {
      if (a.text.trim().length < 10) fields[`mission${i + 1}`] = `Please explain your Mission ${String(i + 1).padStart(2, "0")} idea in a sentence or two.`;
    });
    const fileIssue = errors.files ?? (files.length ? filesProblem(files) : "Please upload your creations.");
    if (fileIssue) fields.files = fileIssue;
    if (Object.keys(fields).length) {
      setErrors(fields);
      setFormError("Please check the highlighted fields.");
      focusFirstError(formRef.current, fields);
      return;
    }
    setPending(true);
    setErrors({});
    const res = await backend.submitIdea(input, files);
    setPending(false);
    if (res.ok) {
      setReference(res.reference);
      return;
    }
    setErrors(res.fields ?? {});
    setFormError(res.message || "Please check the form and try again.");
    if (res.fields) focusFirstError(formRef.current, res.fields);
  }

  if (reference) {
    return (
      <SuccessPanel
        heading="Your entry is in. Well done, creator!"
        reference={reference}
        referenceLabel="Entry reference"
        action={
          <Link href="/activities/#challenges" className="btn-indigo px-6 py-3 text-base">
            See more challenges
          </Link>
        }
      >
        <p>Thank you for sharing your {challenge.title} creations.</p>
      </SuccessPanel>
    );
  }

  return (
    <form ref={formRef} method="post" onSubmit={onSubmit} noValidate className="relative grid gap-8" aria-busy={pending}>
      <Honeypot />
      <TestEnvNotice />
      {formError && <Alert tone="error">{formError}</Alert>}

      <fieldset className="grid gap-5">
        <legend className="mb-4 font-display text-xl font-bold text-brand">About you</legend>
        <IdeaIdentityFields sender={sender} errors={errors} />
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
        <legend className="mb-4 font-display text-xl font-bold text-brand">Your missions</legend>
        {missions.map((m, i) => {
          const n = String(i + 1).padStart(2, "0");
          const err = errors[`mission${i + 1}`];
          return (
            <div key={m.title} className="rounded-lg border-2 border-brand-line bg-paper p-4 sm:p-5">
              <label htmlFor={`m-${i}`} className="field-label">
                <span className="mr-2 rounded-full bg-brand px-2.5 py-0.5 text-xs font-black tracking-wide text-sun">MISSION {n}</span>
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
              {err && <p id={`m-${i}-error`} className="field-error">{err}</p>}
            </div>
          );
        })}
      </fieldset>

      <div className="grid gap-3">
        <MultiFileField
          label="Upload your creations"
          optional={false}
          files={files}
          error={errors.files}
          onChange={(next, problem) => {
            setFiles(next);
            setErrors((prev) => {
              const rest = { ...prev };
              delete rest.files;
              return problem ? { ...rest, files: problem } : rest;
            });
          }}
          hint={
            <>
              Up to {MAX_FILES} files (one per mission works well), 10 MB in total: photos, drawings, renders or documents. JPG, PNG, WEBP, PDF or DOCX.
            </>
          }
        />
        <p className="rounded-xl bg-sun-soft px-4 py-3 text-[15px] leading-relaxed text-brand-ink">
          <strong>Made an animation or a 3D model?</strong> Add screenshots of it.
        </p>
      </div>

      <PublicationChoice value={publish} onChange={setPublish} error={errors.publicationConsent} />

      <div className="grid gap-4">
        <IdeaConsent sender={sender} error={errors.guardianConsent} what="entry" />
        <p className="text-sm leading-relaxed text-brand-muted">
          Your entry is stored privately and seen only by the TinkerGram team. Nothing is published automatically.
        </p>
      </div>

      <SubmitButton pending={pending} pendingText="Uploading your entry…">
        Submit my entry
      </SubmitButton>
    </form>
  );
}
