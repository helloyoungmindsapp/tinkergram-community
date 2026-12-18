"use client";

import { useState, type ReactNode } from "react";
import { Modal } from "@/components/ui/Modal";
import { useMember } from "@/lib/member-session";
import { MemberBar, MemberCheck } from "./MemberCheck";

/**
 * A programme whose entries go through an external official form (a Google Form). Members confirm first,
 * then get the link. Important: this check runs in the browser only. Anyone with the form's address can
 * still open the form directly, so it is not access control; the form itself must ask for the Member ID
 * if entries are to be checked against the membership records (docs/MEMBERSHIP-GATE.md).
 */
export function ExternalFormButton({ url, programme, className, children }: { url: string; programme: string; className: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [member, { remember, forget }] = useMember();
  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)} aria-haspopup="dialog">
        {children}
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title={`Submit your work: ${programme}`} description="For TinkerGram members. Membership is free.">
        {member ? (
          <div className="grid gap-5">
            <MemberBar memberId={member.memberId} onSwitch={forget} />
            <p className="text-[17px] leading-relaxed">
              The official form opens in a new tab. Please give your Member ID, <span className="font-mono font-bold">{member.memberId}</span>,
              in the form so we can match your entry to your membership.
            </p>
            <a href={url} target="_blank" rel="noopener noreferrer" className="btn-primary justify-self-start px-7 py-3.5 text-[18px]">
              Open the official form
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        ) : (
          <MemberCheck programme={programme} onConfirmed={remember} />
        )}
      </Modal>
    </>
  );
}
