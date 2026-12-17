"use client";

import { useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { IDEA_TITLE_MAX } from "@/config/ideas";
import { IDEA_PART } from "@/config/v1";
import { ideaFormChallenges } from "@/content/challenges";
import { backend, type IdeaInput } from "@/lib/backend";
import { filesProblem, ideaV1Errors } from "@/lib/validation";
import { MultiFileField } from "./FileField";
import { Alert, SubmitButton, TextField } from "./fields";
import { Choice, focusFirstError, Honeypot, SuccessPanel, TestEnvNotice, useSubmissionMeta } from "./form-parts";
import { IdeaConsent, IdeaIdentityFields, PublicationChoice, readSender, useIdeaSender } from "./IdeaParts";

type SubmissionType = IdeaInput["submissionType"];

/** A counted textarea for one part of the idea ("What did you notice?" / "What if…?"). */
function IdeaText({ name, label, placeholder, error }: { name: string; label: string; placeholder: string; error?: string }) {
  const [length, setLength] = useState(0);
  const id = `i-${name}`;
  return (
    <div>
      <label htmlFor={id} className="field-label">{label}</label>
      <textarea
        id={id}
        name={name}
        rows={4}
        required
        maxLength={IDEA_PART.max}
        onChange={(e) => setLength(e.target.value.length)}
        placeholder={placeholder}
        className="input min-h-28 resize-y"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error ${id}-count` : `${id}-count`}
      />
      <p id={`${id}-count`} className="field-hint text-right">
        {length}/{IDEA_PART.max}
      </p>
      {error && <p id={`${id}-error`} className="field-error">{error}</p>}
    </div>
  );
}

/**
 * "Submit an Idea" (V1): an independent idea or a challenge entry, sent by a member (Member ID + the
 * contact they registered with) or, as before, with the student's name, age and a parent/guardian email.
 * Up to 3 files, 10 MB in total, stored privately. Publication permission defaults to No.
 * `challengeSlug` preselects a challenge (e.g. when opened from a challenge page).
 */
export function IdeaForm({ doneAction, challengeSlug = "", onJoin }: { doneAction: (label: ReactNode) => ReactNode; challengeSlug?: string; onJoin?: () => void }) {
  const formRef = useRef<HTMLFormElement>(null);
  const meta = useSubmissionMeta();
  const sender = useIdeaSender();
  const [files, setFiles] = useState<File[]>([]);
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [reference, setReference] = useState<string | null>(null);
  const [publish, setPublish] = useState<"yes" | "no">("no");

  // Challenges a general idea can answer (mission challenges have their own form on their page).
  const options = useMemo(() => ideaFormChallenges(), []);
  const preselected = options.some((c) => c.slug === challengeSlug) ? challengeSlug : "";
  const [type, setType] = useState<SubmissionType>(preselected ? "challenge" : "independent");
  const [slug, setSlug] = useState(preselected || (options.length === 1 ? options[0].slug : ""));

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    const fd = new FormData(e.currentTarget);
    const text = (name: string) => {
      const v = fd.get(name);
      return typeof v === "string" ? v : "";
    };
    const input: IdeaInput = {
      ...readSender(fd, sender),
      ideaTitle: text("ideaTitle"),
      problemNoticed: text("problemNoticed"),
      proposedSolution: text("proposedSolution"),
      submissionType: type,
      challengeId: type === "challenge" ? slug : "",
      publicationConsent: publish === "yes",
      website: text("website"),
      fillMs: meta.fillMs(),
      submissionKey: meta.key(),
    };
    setFormError(null);
    // Instant feedback in the browser (before any upload); the backend re-validates everything.
    const fields = ideaV1Errors(input);
    const fileIssue = errors.files ?? filesProblem(files);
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
      <SuccessPanel heading="Your idea has landed at TinkerGram!" reference={reference} referenceLabel="Submission reference" action={doneAction("Explore Challenges")}>
        <p>Thank you for sharing your idea. Remember, no idea is too silly to explore.</p>
        <p className="mt-3 text-[15px] text-brand-muted">
          It&apos;s stored privately and seen only by the TinkerGram team.{" "}
          {publish === "yes" ? "Our team reviews every idea before anything is shown publicly." : "It won't be shown publicly."}
        </p>
      </SuccessPanel>
    );
  }

  return (
    <form ref={formRef} method="post" onSubmit={onSubmit} noValidate className="relative grid gap-6" aria-busy={pending}>
      <Honeypot />
      <TestEnvNotice />
      {formError && <Alert tone="error">{formError}</Alert>}

      <IdeaIdentityFields sender={sender} errors={errors} onJoin={onJoin} />

      <Choice<SubmissionType>
        name="submissionType"
        legend="What kind of idea is it?"
        value={type}
        onChange={setType}
        error={errors.submissionType}
        options={[
          { value: "independent", label: "My own idea", hint: "Anything you've been wondering about." },
          {
            value: "challenge",
            label: "For a challenge",
            hint: options.length ? "An entry for an open challenge." : "No challenge is open for ideas right now.",
          },
        ]}
      />
      {type === "challenge" && (
        <div>
          <label htmlFor="i-challenge" className="field-label">Which challenge?</label>
          <select
            id="i-challenge"
            name="challengeId"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            className="input"
            aria-invalid={errors.challengeId ? true : undefined}
            aria-describedby={errors.challengeId ? "i-challenge-error" : undefined}
          >
            <option value="">Choose…</option>
            {options.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.title}
              </option>
            ))}
          </select>
          {errors.challengeId && <p id="i-challenge-error" className="field-error">{errors.challengeId}</p>}
        </div>
      )}

      <TextField label="Idea title" name="ideaTitle" required maxLength={IDEA_TITLE_MAX} placeholder="e.g. A schoolbag that walks itself home" error={errors.ideaTitle} />
      <IdeaText
        name="problemNoticed"
        label="What problem did you notice?"
        placeholder="Something that bugs you, at home, at school or anywhere."
        error={errors.problemNoticed}
      />
      <IdeaText
        name="proposedSolution"
        label="What is your solution? What if…?"
        placeholder="Your idea to fix it. How might it work?"
        error={errors.proposedSolution}
      />

      <MultiFileField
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
      />

      <PublicationChoice value={publish} onChange={setPublish} error={errors.publicationConsent} />

      <div className="rounded-md border-l-4 border-sun bg-brand-soft p-4 text-[15px] leading-relaxed text-brand-ink">
        Your idea and any files are stored privately and seen only by the TinkerGram team.
      </div>
      <IdeaConsent sender={sender} error={errors.guardianConsent} />

      <SubmitButton pending={pending} pendingText={files.length ? "Uploading your idea…" : "Sending your idea…"}>
        Submit my idea
      </SubmitButton>
    </form>
  );
}
