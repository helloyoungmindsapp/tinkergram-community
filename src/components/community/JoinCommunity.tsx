"use client";

import { useState } from "react";
import { Alert } from "@/components/forms/fields";
import { MemberBar, MemberCheck } from "@/components/membership/MemberCheck";
import { ContactLine } from "@/components/ui/ContactLine";
import { Modal } from "@/components/ui/Modal";
import { ArrowRight } from "@/components/ui/glyphs";
import { backend, type MemberIdentity } from "@/lib/backend";
import { useMember } from "@/lib/member-session";

/**
 * Join Community: the members-only WhatsApp Community (Build Room and Startup IRL share one).
 * The invitation address is NOT in this website or repository. After the membership check (or a new
 * registration) and the parent's OK, the backend checks the member again and returns it
 * (request "communityInvite"). Until that backend update is live, members are pointed to the
 * official WhatsApp contact instead. See docs/WHATSAPP-COMMUNITY.md.
 */
export function JoinCommunity({ className }: { className: string }) {
  const [open, setOpen] = useState(false);
  const [member, { remember, forget }] = useMember();
  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)} aria-haspopup="dialog" data-join-community>
        Join Community
        <ArrowRight size={18} />
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title="Join the WhatsApp Community" description="For TinkerGram members. Membership is free.">
        {member ? (
          <InviteStep key={member.memberId} member={member} onSwitch={forget} />
        ) : (
          <MemberCheck programme="TinkerGram's WhatsApp Community" onConfirmed={remember} />
        )}
      </Modal>
    </>
  );
}

type State = { kind: "ask" } | { kind: "loading" } | { kind: "ready"; url: string } | { kind: "manual" } | { kind: "error"; message: string };

function InviteStep({ member, onSwitch }: { member: MemberIdentity; onSwitch: () => void }) {
  const [agreed, setAgreed] = useState(false);
  const [state, setState] = useState<State>({ kind: "ask" });

  async function getInvite() {
    setState({ kind: "loading" });
    const res = await backend.communityInvite({ memberId: member.memberId, contact: member.memberContact, guardianConsent: agreed });
    if (res.ok) setState({ kind: "ready", url: res.invite });
    // BAD_REQUEST: the backend that is live doesn't know this request yet.
    else if (res.code === "BAD_REQUEST" || res.code === "NOT_READY") setState({ kind: "manual" });
    else setState({ kind: "error", message: res.message });
  }

  return (
    <div className="grid gap-5">
      <MemberBar memberId={member.memberId} onSwitch={onSwitch} />
      {state.kind === "ready" ? (
        <div className="grid gap-4" role="status">
          <p className="border-[3px] border-ink bg-mint px-4 py-3 font-display text-[18px] font-extrabold">Your invitation is ready.</p>
          <a href={state.url} target="_blank" rel="noopener noreferrer" className="btn-primary justify-self-start px-7 py-3.5 text-[18px]">
            Open WhatsApp Community
            <ArrowRight size={19} />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
          <p className="text-[15px]">Please keep the invitation to yourself. It&apos;s for TinkerGram members only.</p>
        </div>
      ) : state.kind === "manual" ? (
        <div className="grid gap-3" role="status">
          <p className="border-[3px] border-ink bg-sun-soft px-4 py-3 text-[16px] font-bold">
            Our team is sending invitations by hand for now. Message us with your Member ID and we&apos;ll send yours.
          </p>
          <ContactLine lead="Contact us:" />
        </div>
      ) : (
        <>
          <div className="border-[3px] border-ink bg-white p-4 text-[16px] leading-relaxed">
            <h3 className="font-display font-extrabold">Before you join</h3>
            <ul className="mt-2 grid list-disc gap-1.5 pl-5">
              <li>Other group members may be able to see your phone number.</li>
              <li>WhatsApp has a minimum age of 13. For younger students, a parent or guardian joins with their own number.</li>
            </ul>
          </div>
          <label className="flex min-h-11 cursor-pointer items-start gap-3 text-[16px] leading-snug font-semibold">
            <input type="checkbox" name="communityConsent" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-0.5 size-6 shrink-0 accent-[var(--color-brand)]" />
            I am the parent or guardian and I agree to this, or I am a member aged 18 or 19.
          </label>
          {state.kind === "error" && <Alert tone="error">{state.message}</Alert>}
          <button type="button" onClick={getInvite} disabled={!agreed || state.kind === "loading"} className="btn-primary justify-self-start px-7 py-3.5 text-[18px] disabled:cursor-not-allowed disabled:opacity-50">
            {state.kind === "loading" ? "Checking…" : "Get the invitation"}
          </button>
        </>
      )}
    </div>
  );
}
