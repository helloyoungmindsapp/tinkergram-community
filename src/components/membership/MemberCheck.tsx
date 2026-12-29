"use client";

import { siteConfig } from "@/config/site";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { MembershipForm } from "@/components/forms/MembershipForm";
import { Alert, PhoneField, SubmitButton, TextField } from "@/components/forms/fields";
import { StepHeading } from "@/components/ui/Modal";
import { focusFirstError, Honeypot } from "@/components/forms/form-parts";
import { backend, type MemberIdentity } from "@/lib/backend";
import { verifyErrors } from "@/lib/validation";

/**
 * "Members only" step in front of every programme entry. Existing members confirm with their Member ID and
 * the parent or guardian's mobile number used to register (V1 `verifyMember`); new students register here
 * and carry straight on. The answer is only yes or no: an unknown Member ID and a wrong number get the same
 * message, so nothing is revealed about whether a membership exists.
 */
export function MemberCheck({
  programme,
  onConfirmed,
  notice,
  autoContinueSeconds,
}: {
  programme: string;
  onConfirmed: (m: MemberIdentity) => void;
  notice?: string | null;
  /** After registering, carry on to the programme by itself after this many seconds. */
  autoContinueSeconds?: number;
}) {
  const [mode, setMode] = useState<"choose" | "verify" | "register">(notice ? "verify" : "choose");

  if (mode === "register") {
    return (
      <div className="group grid gap-6">
        {/* Hidden once registered, so the new Member ID and "Continue" are the first thing on a phone. */}
        <div className="grid gap-6 group-has-[[data-success]]:hidden">
          <BackButton onClick={() => setMode("choose")} />
          <StepHeading title="Become a Member" description="Free to join. A parent or guardian registers the student." />
          <div className="border-[3px] border-ink bg-sun-soft px-4 py-3 text-[16px] font-semibold">
            After you join, you&apos;ll come straight back to {programme}.
          </div>
        </div>
        <MembershipForm
          exploreAction={() => null}
          onRegistered={{ label: `Continue to ${programme}`, autoSeconds: autoContinueSeconds, run: (memberId, phoneE164) => onConfirmed({ memberId, memberContact: phoneE164 }) }}
        />
      </div>
    );
  }

  if (mode === "verify") {
    return (
      <div className="grid gap-6">
        <BackButton onClick={() => setMode("choose")} />
        <VerifyMemberForm onConfirmed={onConfirmed} onRegister={() => setMode("register")} notice={notice} />
      </div>
    );
  }

  return (
    <div className="grid gap-5">
      <h3 className="h-display text-[1.6rem] sm:text-[1.9rem]">Are you already a TinkerGram member?</h3>
      <div className="grid gap-4 sm:grid-cols-2">
        <ChoiceButton tone="bg-white" title="Yes, I'm a member" text="Use your Member ID and the parent or guardian's mobile number." onClick={() => setMode("verify")} />
        <ChoiceButton tone="bg-sun" title="Not yet" text="Become a member first. It's free, takes about 2 minutes, and a parent or guardian signs you up." onClick={() => setMode("register")} />
      </div>
    </div>
  );
}

function ChoiceButton({ tone, title, text, onClick }: { tone: string; title: string; text: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`${tone} grid gap-1.5 border-[3px] border-ink p-4 text-left shadow-[4px_4px_0_var(--color-ink)] transition-transform hover:-translate-y-0.5 focus-visible:-translate-y-0.5`}
    >
      <span className="h-display text-[1.45rem] sm:text-[1.3rem]">{title} →</span>
      <span className="text-[15px] leading-snug text-ink/85">{text}</span>
    </button>
  );
}

function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="-my-2 inline-flex min-h-11 items-center justify-self-start font-display text-[15px] font-extrabold underline decoration-[3px] underline-offset-4">
      ← Back
    </button>
  );
}

function VerifyMemberForm({ onConfirmed, onRegister, notice }: { onConfirmed: (m: MemberIdentity) => void; onRegister: () => void; notice?: string | null }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<ReactNode>(notice ?? null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    const fd = new FormData(e.currentTarget);
    const text = (name: string) => {
      const v = fd.get(name);
      return typeof v === "string" ? v : "";
    };
    const memberId = text("memberId").trim().toUpperCase();
    const { fields, contact } = verifyErrors({ memberId, countryCode: text("countryCode"), phone: text("phone"), phoneCheck: text("phoneCheck") });
    setFormError(null);
    if (Object.keys(fields).length) {
      setErrors(fields);
      setFormError("Please check the highlighted fields.");
      focusFirstError(formRef.current, fields);
      return;
    }
    setPending(true);
    setErrors({});
    const res = await backend.verifyMember({ memberId, contact, website: text("website") });
    setPending(false);
    if (res.ok) {
      onConfirmed({ memberId, memberContact: contact });
      return;
    }
    // NOT_VERIFIED is one generic answer for an unknown ID and for a wrong number.
    setFormError(res.code === "NOT_VERIFIED" ? "We couldn't confirm that membership. Check the Member ID and the mobile number used to register." : res.message);
  }

  return (
    <form ref={formRef} method="post" onSubmit={onSubmit} noValidate className="grid gap-5" aria-busy={pending}>
      <Honeypot />
      {formError && <Alert tone="error">{formError}</Alert>}
      <TextField
        label="Member ID"
        name="memberId"
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        required
        maxLength={20}
        placeholder="TG000123"
        hint="It starts with TG. It was shown when you registered."
        inputClassName="max-w-56 font-mono uppercase"
        error={errors.memberId}
        data-autofocus
      />
      <PhoneField
        label="Parent or guardian's mobile number"
        hint="The number given when registering. We only check that it matches."
        autoComplete="off"
        error={errors.phone}
      />
      <SubmitButton pending={pending} pendingText="Checking…">
        Continue
      </SubmitButton>
      <p className="text-center text-[15px]">
        Lost your Member ID?{" "}
        <a href={siteConfig.contact.whatsapp} target="_blank" rel="noopener noreferrer" className="link">
          Message us on WhatsApp
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
        . Not a member yet?{" "}
        <button type="button" className="link" onClick={onRegister}>
          Register for free
        </button>
      </p>
    </form>
  );
}

/** Shown at the top of an entry form for a confirmed member, with a way to switch to another member. */
export function MemberBar({ memberId, onSwitch }: { memberId: string; onSwitch: () => void }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-[3px] border-ink bg-mint px-4 py-2.5">
      <p className="text-[16px] font-bold">
        Entering as member <span className="font-mono">{memberId}</span>
      </p>
      <button type="button" onClick={onSwitch} className="inline-flex min-h-11 items-center text-[15px] font-bold underline decoration-2 underline-offset-4">
        Not you? Switch
      </button>
    </div>
  );
}
