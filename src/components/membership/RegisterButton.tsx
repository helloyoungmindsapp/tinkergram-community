"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Modal } from "@/components/ui/Modal";
import { ArrowRight } from "@/components/ui/glyphs";
import { useMember } from "@/lib/member-session";
import { MemberBar, MemberCheck } from "./MemberCheck";

/** How long the "membership confirmed" screen stays before the form opens. */
const OPEN_DELAY_MS = 2500;
/** After a new registration: time to note the Member ID before the form opens by itself. */
const AFTER_REGISTER_S = 10;

/**
 * REGISTER NOW for a challenge whose entries go through its official Google Form.
 * - Existing members confirm with their Member ID and the parent or guardian's mobile (V1 verifyMember),
 *   then the form opens in the same tab.
 * - New students register in the same window (the existing membership form and backend), then carry on
 *   to the form by themselves after a short countdown. The chosen challenge is kept throughout.
 * - A member already confirmed in this tab goes straight to "Continue to the form".
 *
 * Important: this check runs in the browser only. Anyone with the form's address can open it directly,
 * so it is not access control. Entries are matched to memberships afterwards by the parent or guardian's
 * number the form asks for (docs/MEMBERSHIP-GATE.md).
 */
export function RegisterButton({
  url,
  programme,
  title = `Register for ${programme}`,
  notes,
  className,
  children,
}: {
  url: string;
  programme: string;
  /** Window title, when it isn't "Register for ...". */
  title?: string;
  /** What to know before the form opens, when the challenge notes don't fit (a FormNoteList). */
  notes?: ReactNode;
  className: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [going, setGoing] = useState(false);
  const [member, { remember, forget }] = useMember();

  useEffect(() => {
    if (!going) return;
    const t = setTimeout(() => window.location.assign(url), OPEN_DELAY_MS);
    return () => clearTimeout(t);
  }, [going, url]);

  const close = () => {
    setOpen(false);
    setGoing(false);
  };

  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)} aria-haspopup="dialog" data-register={url}>
        {children}
      </button>
      <Modal open={open} onClose={close} title={title} description="For TinkerGram members. Membership is free.">
        {going ? (
          <div className="grid gap-5" role="status">
            <p className="flex items-center gap-3 border-[3px] border-ink bg-mint px-4 py-3 font-display text-[18px] font-extrabold">
              <span aria-hidden>✓</span> Membership confirmed. Opening the form for {programme}…
            </p>
            {notes ?? <FormNotes />}
            <a href={url} className="btn-primary justify-self-start px-7 py-3.5 text-[18px]">
              Open the form now
              <ArrowRight size={19} />
            </a>
          </div>
        ) : member ? (
          <div className="grid gap-5">
            <MemberBar memberId={member.memberId} onSwitch={forget} />
            {notes ?? <FormNotes />}
            <a href={url} className="btn-primary justify-self-start px-7 py-3.5 text-[18px]">
              Continue to the form
              <ArrowRight size={19} />
            </a>
          </div>
        ) : (
          <MemberCheck
            programme={programme}
            autoContinueSeconds={AFTER_REGISTER_S}
            onConfirmed={(m) => {
              remember(m);
              setGoing(true);
            }}
          />
        )}
      </Modal>
    </>
  );
}

export function FormNoteList({ items }: { items: ReactNode[] }) {
  return (
    <ul className="grid gap-2 text-[16px] leading-snug">
      {items.map((item, i) => (
        <li key={i} className="flex gap-2">
          <span aria-hidden className="font-black">→</span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function FormNotes() {
  return (
    <FormNoteList
      items={[
        "The registration form is on Google Forms.",
        <>
          Give the <b>same parent or guardian mobile number</b> you registered with, so we can match the entry to your membership.
        </>,
        "Google asks you to sign in before the form opens, because it takes uploads. A parent's Google account is fine.",
      ]}
    />
  );
}
