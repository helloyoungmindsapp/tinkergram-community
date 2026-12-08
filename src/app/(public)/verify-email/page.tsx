import type { Metadata } from "next";
import { ResendVerificationForm, VerifyEmailConfirm } from "@/components/forms/AuthForms";
import { AuthCard } from "@/components/forms/fields";

export const metadata: Metadata = { title: "Confirm your email", referrer: "no-referrer" };

export default async function VerifyEmailPage({ searchParams }: { searchParams: Promise<{ token?: string; email?: string }> }) {
  const { token, email } = await searchParams;
  return (
    <AuthCard
      title={token ? "Confirm your email" : "Resend confirmation link"}
      intro={token ? "One click and your email address is confirmed." : "Enter the parent / guardian email you registered with."}
    >
      {token ? <VerifyEmailConfirm token={token} /> : <ResendVerificationForm defaultEmail={email ?? ""} />}
    </AuthCard>
  );
}
