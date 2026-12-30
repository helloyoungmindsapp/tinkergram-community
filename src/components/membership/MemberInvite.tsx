"use client";

import Link from "next/link";
import { ArrowRight } from "@/components/ui/glyphs";
import { Modal } from "@/components/ui/Modal";

/**
 * The invitation shown when a student answers "Not yet" to the member question. Only members can submit. The usual
 * registration page opens in a new tab, so the form behind keeps everything already filled in. Closing it goes back to
 * the form, which still asks for a confirmed membership.
 */
export function MemberInvite({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      compact
      title={
        <>
          Wait! You can be part of <span className="bg-sun box-decoration-clone px-1.5 text-ink">TinkerGram!</span>
        </>
      }
      description={
        <>
          <span className="block font-display text-[18px] font-extrabold text-ink">Not a member yet?</span>
          <span className="mt-1.5 block">
            Join TinkerGram for free and become part of a community where you can explore technology, take on creative challenges and meet young innovators.
          </span>
          <span className="mt-2.5 block font-extrabold text-ink">You need to be a member to submit your idea.</span>
        </>
      }
    >
      <p className="inline-block -rotate-1 border-[3px] border-ink bg-brand px-3 py-1.5 font-display text-[17px] font-extrabold text-white">It&apos;s completely FREE!</p>
      <div className="mt-6 grid">
        <Link href="/register/" target="_blank" rel="noopener" onClick={onClose} data-autofocus className="btn-primary min-h-13 w-full justify-center px-3 py-3 text-[16px] whitespace-nowrap sm:text-[17px]">
          Become a Member
          <ArrowRight size={19} />
          <span className="sr-only">(opens in a new tab)</span>
        </Link>
      </div>
    </Modal>
  );
}
