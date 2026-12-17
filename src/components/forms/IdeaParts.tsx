"use client";

import Link from "next/link";
import { useState } from "react";
import { STUDENT_AGE } from "@/config/membership";
import { ADULT_AGE } from "@/config/v1";
import type { IdeaIdentity } from "@/lib/backend";
import { TextField } from "./fields";
import { Checkbox, Choice } from "./form-parts";

/** Parts shared by the idea form and the mission-challenge entry form. */

export type IdentityMode = "member" | "details";

/** Who is sending: state for the identity and consent parts of a form. */
export function useIdeaSender() {
  const [mode, setMode] = useState<IdentityMode>("member");
  const [age, setAge] = useState("");
  const [memberIsAdult, setMemberIsAdult] = useState(false);
  const n = Number(age);
  // 18–19 agree for themselves. A member says so; for anyone else the age decides.
  const adult = mode === "member" ? memberIsAdult : age.trim() !== "" && Number.isInteger(n) && n >= ADULT_AGE && n <= STUDENT_AGE.max;
  return { mode, setMode, age, setAge, memberIsAdult, setMemberIsAdult, adult };
}
export type IdeaSender = ReturnType<typeof useIdeaSender>;

/** The identity and consent fields of a submitted form. */
export function readSender(fd: FormData, sender: IdeaSender): { identity: IdeaIdentity; guardianConsent: boolean; selfConsent: boolean } {
  const text = (name: string) => {
    const v = fd.get(name);
    return typeof v === "string" ? v : "";
  };
  const identity: IdeaIdentity =
    sender.mode === "member"
      ? { kind: "member", memberId: text("memberId"), memberContact: text("memberContact") }
      : { kind: "details", studentName: text("studentName"), age: text("age"), guardianEmail: text("guardianEmail") };
  const agreed = fd.get("guardianConsent") === "on";
  return { identity, guardianConsent: agreed && !sender.adult, selfConsent: agreed && sender.adult };
}

export function IdeaIdentityFields({ sender, errors, onJoin }: { sender: IdeaSender; errors: Record<string, string>; onJoin?: () => void }) {
  return (
    <div className="grid gap-5">
      <Choice<IdentityMode>
        name="identityMode"
        legend="Are you a TinkerGram member?"
        value={sender.mode}
        onChange={sender.setMode}
        options={[
          { value: "member", label: "Yes, I have a Member ID", hint: "It starts with TG, like TG000123." },
          { value: "details", label: "Not yet", hint: "Share your idea with a parent or guardian's email." },
        ]}
      />
      {sender.mode === "member" ? (
        <>
          <div className="grid gap-5 sm:grid-cols-[12rem_1fr]">
            <TextField
              label="Member ID"
              name="memberId"
              autoComplete="off"
              autoCapitalize="characters"
              required
              maxLength={20}
              placeholder="TG000123"
              inputClassName="font-mono uppercase"
              error={errors.memberId}
            />
            <TextField
              label="Email or phone used to register"
              name="memberContact"
              autoComplete="off"
              required
              maxLength={254}
              error={errors.memberContact}
            />
          </div>
          <p className="-mt-2 text-sm text-brand-muted">We check these against your membership. Your other details are never shown here.</p>
        </>
      ) : (
        <>
          <div className="grid gap-5 sm:grid-cols-[1fr_9rem]">
            <TextField label="Student name" name="studentName" autoComplete="off" required maxLength={120} error={errors.studentName} />
            <TextField
              label="Age"
              name="age"
              type="number"
              inputMode="numeric"
              min={STUDENT_AGE.min}
              max={STUDENT_AGE.max}
              step={1}
              required
              value={sender.age}
              onChange={(e) => sender.setAge(e.target.value)}
              error={errors.age}
            />
          </div>
          <TextField
            label="Parent / guardian email"
            name="guardianEmail"
            type="email"
            autoComplete="email"
            inputMode="email"
            required
            maxLength={254}
            hint={
              <>
                We only use this to contact your parent or guardian about your idea.
                {onJoin && (
                  <>
                    {" "}
                    Want a Member ID?{" "}
                    <button type="button" className="link text-left" onClick={onJoin}>
                      Join the community
                    </button>
                    .
                  </>
                )}
              </>
            }
            error={errors.guardianEmail}
          />
        </>
      )}
    </div>
  );
}

/** Publication permission: a separate, optional yes/no. The default is No; nothing is published automatically. */
export function PublicationChoice({ value, onChange, error }: { value: "yes" | "no"; onChange: (v: "yes" | "no") => void; error?: string }) {
  return (
    <Choice<"yes" | "no">
      name="publicationConsent"
      legend="May we show this idea publicly, for example on the TinkerGram website?"
      hint="Optional. Even with a yes, our team reviews every idea first and nothing is published automatically. Names and contact details are never shown."
      value={value}
      onChange={onChange}
      error={error}
      options={[
        { value: "no", label: "No, keep it private" },
        { value: "yes", label: "Yes, you may show it" },
      ]}
    />
  );
}

/** Consent to share: the parent/guardian's under 18, the student's own at 18–19. */
export function IdeaConsent({ sender, error, what = "idea" }: { sender: IdeaSender; error?: string; what?: "idea" | "entry" }) {
  const policies = (
    <>
      the <Link href="/privacy/" target="_blank" className="link">Privacy Policy</Link> and{" "}
      <Link href="/terms/" target="_blank" className="link">Terms and Conditions</Link>
    </>
  );
  return (
    <div className="grid gap-3">
      {sender.mode === "member" && (
        <label className="flex cursor-pointer items-center gap-3 text-[15px] text-brand-ink">
          <input
            type="checkbox"
            checked={sender.memberIsAdult}
            onChange={(e) => sender.setMemberIsAdult(e.target.checked)}
            className="h-5 w-5 shrink-0 accent-[#3F408C]"
          />
          I&apos;m {ADULT_AGE} or 19 and I&apos;m agreeing for myself
        </label>
      )}
      <Checkbox
        name="guardianConsent"
        error={error}
        label={
          sender.adult ? (
            <>
              I&apos;m {ADULT_AGE} or 19, this is my own {what}, and I agree to TinkerGram storing it as described in {policies}.
            </>
          ) : (
            <>
              My parent or guardian knows I&apos;m sharing this {what} and agrees to TinkerGram storing it as described in {policies}. (If
              you&apos;re the parent or guardian filling this in, tick to confirm.)
            </>
          )
        }
      />
    </div>
  );
}
