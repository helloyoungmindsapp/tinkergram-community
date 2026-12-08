import type { Metadata } from "next";
import { RegisterForm } from "@/components/forms/RegisterForm";
import { env } from "@/server/env";

export const metadata: Metadata = { title: "Join the Community" };
// Reads the policy version from the server environment at request time.
export const dynamic = "force-dynamic";

export default function RegisterPage() {
  return (
    <div className="container-page py-10 sm:py-14">
      <div className="mx-auto max-w-2xl">
        <p className="eyebrow">Free membership</p>
        <h1 className="mt-2 text-3xl font-black text-brand sm:text-4xl">Join the TinkerGram Community</h1>
        <p className="mt-3 text-lg leading-relaxed text-brand-muted">
          Every great idea starts somewhere. Create your membership and become part of a community of young thinkers,
          creators and innovators.
        </p>
        <div className="mt-8">
          <RegisterForm policyVersion={env().CONSENT_POLICY_VERSION} manualReview={env().GUARDIAN_VERIFICATION_MODE === "manual_review"} />
        </div>
      </div>
    </div>
  );
}
