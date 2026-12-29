"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { IDEA_DESCRIPTION, IDEA_TITLE_MAX } from "@/config/ideas";
import { STUDENT_AGE } from "@/config/membership";
import { activityDate, type Activity } from "@/content/activities";
import type { ChallengeStatus } from "@/content/challenges";
import { track } from "@/lib/analytics";
import { backend, type ActivityInput } from "@/lib/backend";
import { useMember } from "@/lib/member-session";
import { activityErrors, verifyErrors } from "@/lib/validation";
import { ArrowRight } from "@/components/ui/glyphs";
import { FileField } from "./FileField";
import { Alert, PhoneField, SubmitButton, TextField } from "./fields";
import { Checkbox, focusFirstError, Honeypot, SuccessPanel, useSubmissionMeta } from "./form-parts";

const HEADING = "h-display text-[2rem] sm:text-[2.6rem]";

/**
 * The idea form for any activity (What If Wednesday and later ones): the activity comes in as a prop, and the backend
 * fills in its name and category from the ID. Membership isn't needed. A member can confirm it with the Member ID and the
 * registered number; only the backend's answer counts, never the "Yes" ticked here. When the backend also finds the
 * parent's consent confirmed on the record, the contact and consent fields go away; everyone else fills them in.
 */
export function ActivityForm({ activity, status }: { activity: Activity; status: ChallengeStatus }) {
  const open = status === "active";
  const formRef = useRef<HTMLFormElement>(null);
  const memberRef = useRef<HTMLDivElement>(null);
  const meta = useSubmissionMeta();
  const busy = useRef(false); // set at once, so a second click can't slip in before the button is disabled
  const started = useRef(false);
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [done, setDone] = useState<{ reference: string; member: boolean } | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [length, setLength] = useState(0);

  const [isMember, setIsMember] = useState<boolean | null>(null);
  const [stored, { remember, forget }] = useMember();
  /** The backend's answer for this visit: undefined until it has confirmed the member. */
  const [consentVerified, setConsentVerified] = useState<boolean>();
  const [checking, setChecking] = useState(false);
  const [checkError, setCheckError] = useState<string | null>(null);
  const member = isMember && consentVerified !== undefined ? stored : null;
  const consentOnRecord = !!member && consentVerified === true;

  const event = { activity_id: activity.id, activity_category: activity.category, form_type: "activity" };
  const start = () => {
    if (started.current) return;
    started.current = true;
    track("activity_submission_start", event);
  };
  const clear = (...names: string[]) => setErrors((prev) => Object.fromEntries(Object.entries(prev).filter(([k]) => !names.includes(k))));

  async function check(memberId: string, contact: string) {
    if (checking) return;
    setChecking(true);
    setCheckError(null);
    const res = await backend.checkActivityMember({ memberId, contact, website: "" });
    setChecking(false);
    if (res.ok) {
      remember({ memberId, memberContact: contact });
      setConsentVerified(res.consentVerified);
      clear("memberId", "memberPhone", "phone", "guardianConsent");
      return;
    }
    if (res.code === "NOT_VERIFIED") forget();
    setCheckError(res.code === "NOT_VERIFIED" ? "We couldn't confirm that membership. Check the Member ID and the mobile number used to register, or carry on without it." : res.message);
  }

  function confirmMember() {
    const read = (name: string) => memberRef.current?.querySelector<HTMLInputElement>(`[name="${name}"]`)?.value ?? "";
    const memberId = read("memberId").trim().toUpperCase();
    const { fields, contact } = verifyErrors({ memberId, countryCode: read("memberCountryCode"), phone: read("memberPhone"), phoneCheck: read("memberPhoneCheck") });
    clear("memberId", "memberPhone");
    if (Object.keys(fields).length) {
      setErrors((prev) => ({ ...prev, ...(fields.memberId && { memberId: fields.memberId }), ...(fields.phone && { memberPhone: fields.phone }) }));
      return;
    }
    void check(memberId, contact);
  }

  function chooseMember(yes: boolean) {
    setIsMember(yes);
    clear("isMember");
    // Already confirmed in this tab (e.g. for a challenge): ask the backend again rather than the student.
    if (yes && stored && consentVerified === undefined) void check(stored.memberId, stored.memberContact);
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy.current || checking || !open) return;
    const fd = new FormData(e.currentTarget);
    const text = (name: string) => {
      const v = fd.get(name);
      return typeof v === "string" ? v : "";
    };
    const input: ActivityInput = {
      activityId: activity.id,
      studentName: text("studentName"),
      age: text("age"),
      isMember,
      member: member ?? undefined,
      contact: consentOnRecord ? undefined : { countryCode: text("countryCode"), phone: text("phone"), guardianConsent: fd.get("guardianConsent") === "on" },
      ideaTitle: text("ideaTitle"),
      ideaDescription: text("ideaDescription"),
      website: text("website"),
      fillMs: meta.fillMs(),
      submissionKey: meta.key(),
    };
    setFormError(null);
    track("activity_submission_attempt", { ...event, cta_name: "Submit My Idea" });
    // Instant feedback in the browser (before any upload); the backend checks everything again.
    const fields = activityErrors(input, text("phoneCheck"));
    // A Member ID typed but never confirmed would be lost without a word.
    if (isMember && !member && text("memberId").trim()) fields.memberId = "Press Confirm membership, or clear this box to carry on without it.";
    if (errors.file) fields.file = errors.file;
    if (Object.keys(fields).length) {
      setErrors(fields);
      setFormError("Please check the highlighted fields.");
      focusFirstError(formRef.current, fields);
      track("activity_submission_error", { ...event, submission_status: "INVALID" });
      return;
    }
    busy.current = true;
    setPending(true);
    setErrors({});
    const res = await backend.submitActivity(input, file);
    busy.current = false;
    setPending(false);
    if (res.ok) {
      track("activity_submission_success", { ...event, submission_status: "stored" });
      setDone({ reference: res.reference, member: res.member });
      return;
    }
    track("activity_submission_error", { ...event, submission_status: res.code });
    if (res.code === "NOT_VERIFIED") {
      forget();
      setConsentVerified(undefined);
    }
    // The record no longer covers this idea (e.g. a brother or sister's name): ask for contact and consent.
    if (res.code === "CONSENT_NEEDED") setConsentVerified(false);
    setErrors(res.code === "CONSENT_NEEDED" ? {} : (res.fields ?? {}));
    setFormError(res.message);
    if (res.fields) focusFirstError(formRef.current, res.fields);
  }

  if (done) {
    const cta = "btn-primary px-7 py-3.5 text-[18px]";
    return (
      <SuccessPanel
        heading="Idea received!"
        reference={done.reference}
        referenceLabel="Idea reference"
        action={
          done.member ? (
            <Link href="/whats-happening/" className={cta}>
              Explore More Activities
              <ArrowRight size={19} />
            </Link>
          ) : (
            <div className="border-t-[3px] border-ink pt-6">
              <p className="h-display text-[1.5rem]">Curious about what&apos;s next?</p>
              <p className="mx-auto mt-2 max-w-md text-[17px] leading-relaxed">Explore new technologies, creative challenges and young founder stories every week at TinkerGram.</p>
              <Link href="/register/" className={`${cta} mt-5`}>
                Become a Member — It&apos;s Free
              </Link>
            </div>
          )
        }
      >
        <p>Thanks for sharing your imagination with us.</p>
      </SuccessPanel>
    );
  }

  if (status === "upcoming") {
    return (
      <>
        <h2 id="submit-title" className={HEADING}>
          Submissions open on {activityDate(activity.opens)}.
        </h2>
        <p className="mt-3 text-[17px] leading-relaxed">Start imagining now, then come back to this page to share your idea.{activity.closes ? ` You can submit until ${activityDate(activity.closes)}.` : ""}</p>
        <p className="mt-3 text-[17px] leading-relaxed">You&apos;ll need an idea title and a short description. A drawing or design is optional.</p>
      </>
    );
  }

  if (!open) {
    return (
      <>
        <h2 id="submit-title" className={HEADING}>
          This activity has closed.
        </h2>
        <p className="mt-3 text-[17px] leading-relaxed">
          Thank you to everyone who shared an idea.{" "}
          <Link href="/whats-happening/" className="link">
            See what&apos;s happening now
          </Link>
          .
        </p>
      </>
    );
  }

  return (
    <>
      <h2 id="submit-title" className={HEADING}>
        Share your idea.
      </h2>
      <p className="mt-2 text-[17px] leading-relaxed font-semibold">There&apos;s no right or wrong answer. We just want to know what you&apos;re imagining!</p>
      <form ref={formRef} method="post" onSubmit={onSubmit} onInput={start} noValidate className="relative mt-6 grid gap-5" aria-busy={pending}>
        <Honeypot />
        <div className="grid gap-5 sm:grid-cols-[1fr_9rem]">
          <TextField label="Student Name" name="studentName" autoComplete="off" required maxLength={120} error={errors.studentName} />
          <TextField label="Age" name="age" type="number" inputMode="numeric" min={STUDENT_AGE.min} max={STUDENT_AGE.max} step={1} required error={errors.age} />
        </div>

        <fieldset className="min-w-0" aria-describedby={errors.isMember ? "isMember-error" : undefined}>
          <legend className="field-label">Are you a TinkerGram member?</legend>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: "Yes", value: true },
              { label: "Not yet", value: false },
            ].map((o) => (
              <label
                key={o.label}
                className={`flex min-h-12 cursor-pointer items-center gap-3 border-[3px] border-ink px-3.5 text-[17px] font-bold has-focus-visible:shadow-[0_0_0_4px_var(--color-sun)] ${isMember === o.value ? "bg-sun" : "bg-white"}`}
              >
                <input type="radio" name="isMember" value={o.label} checked={isMember === o.value} onChange={() => chooseMember(o.value)} className="size-5 accent-[#111111]" />
                {o.label}
              </label>
            ))}
          </div>
          {errors.isMember && (
            <p id="isMember-error" className="field-error">
              {errors.isMember}
            </p>
          )}
        </fieldset>

        {isMember &&
          (member ? (
            <div role="status" className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-[3px] border-ink bg-mint px-4 py-2.5">
              <p className="text-[16px] font-bold">
                Membership confirmed: <span className="font-mono">{member.memberId}</span>
              </p>
              <button
                type="button"
                className="inline-flex min-h-11 items-center text-[15px] font-bold underline decoration-2 underline-offset-4"
                onClick={() => {
                  forget();
                  setConsentVerified(undefined);
                }}
              >
                Not you? Switch
              </button>
            </div>
          ) : (
            <div
              ref={memberRef}
              className="grid gap-4 border-[3px] border-ink bg-lilac p-4"
              onKeyDown={(e) => {
                // Enter here confirms the membership instead of sending the whole form.
                if (e.key === "Enter" && (e.target as HTMLElement).tagName === "INPUT") {
                  e.preventDefault();
                  confirmMember();
                }
              }}
            >
              <p className="text-[16px] leading-snug font-semibold">Confirm your membership here. No Member ID to hand? Leave this and carry on.</p>
              {checkError && <Alert tone="error">{checkError}</Alert>}
              <TextField
                label="Member ID"
                optional
                name="memberId"
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                maxLength={20}
                placeholder="TG000123"
                inputClassName="max-w-56 font-mono uppercase"
                error={errors.memberId}
              />
              <PhoneField names="member" label="Mobile number used to register" autoComplete="off" required={false} error={errors.memberPhone} />
              <button type="button" className="btn-secondary min-h-12 justify-self-start px-5 text-[16px]" onClick={confirmMember} disabled={checking} aria-busy={checking}>
                {checking ? "Checking…" : "Confirm membership"}
              </button>
            </div>
          ))}

        {consentOnRecord ? (
          <p className="text-[16px] leading-snug font-semibold">Your parent or guardian&apos;s contact and consent are already confirmed, so we don&apos;t need them again.</p>
        ) : (
          <PhoneField
            label="Parent/Guardian's WhatsApp Number"
            hint="Only used to contact your parent or guardian about your idea. Never shown publicly."
            error={errors.phone}
            codeError={errors.countryCode}
          />
        )}

        <TextField label="Give your idea a name" name="ideaTitle" required maxLength={IDEA_TITLE_MAX} error={errors.ideaTitle} />
        <div>
          <label htmlFor="a-description" className="field-label">
            Tell us about your idea
          </label>
          <textarea
            id="a-description"
            name="ideaDescription"
            rows={6}
            required
            maxLength={IDEA_DESCRIPTION.max}
            onChange={(e) => setLength(e.target.value.length)}
            placeholder={activity.ideaPlaceholder}
            className="input min-h-36 resize-y"
            aria-invalid={errors.ideaDescription ? true : undefined}
            aria-describedby={errors.ideaDescription ? "a-description-error a-description-count" : "a-description-count"}
          />
          <p id="a-description-count" className="field-hint text-right">
            {length}/{IDEA_DESCRIPTION.max}
          </p>
          {errors.ideaDescription && (
            <p id="a-description-error" className="field-error">
              {errors.ideaDescription}
            </p>
          )}
        </div>

        <FileField
          file={file}
          allow="drawing"
          label="Upload your drawing or design"
          error={errors.file}
          onChange={(next, problem) => {
            start();
            if (next) track("activity_attachment_add", event);
            setFile(next);
            clear("file");
            if (problem) setErrors((prev) => ({ ...prev, file: problem }));
          }}
        />

        <div className="border-[3px] border-ink bg-sun-soft p-4 text-[15px] leading-relaxed">
          <strong>Privacy:</strong> your details, idea and file are stored privately and seen only by the TinkerGram team. We won&apos;t publish anything without asking your parent or
          guardian first. More in our{" "}
          <Link href="/privacy/" target="_blank" className="link">
            Privacy Policy
          </Link>
          .
        </div>
        {!consentOnRecord && (
          <Checkbox
            name="guardianConsent"
            error={errors.guardianConsent}
            label={
              <>
                My parent or guardian knows I&apos;m sharing this idea and agrees to TinkerGram storing these details and contacting them about it, as described in the Privacy Policy and{" "}
                <Link href="/terms/" target="_blank" className="link">
                  Terms and Conditions
                </Link>
                . (If you&apos;re the parent or guardian filling this in, tick to confirm.)
              </>
            }
          />
        )}

        {formError && <Alert tone="error">{formError}</Alert>}
        <SubmitButton pending={pending} pendingText={file ? "Uploading your idea…" : "Sending your idea…"}>
          Submit My Idea →
        </SubmitButton>
      </form>
    </>
  );
}
