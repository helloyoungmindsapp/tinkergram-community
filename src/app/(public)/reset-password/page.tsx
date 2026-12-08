import type { Metadata } from "next";
import Link from "next/link";
import { ResetPasswordForm } from "@/components/forms/AuthForms";
import { Alert, AuthCard } from "@/components/forms/fields";

export const metadata: Metadata = { title: "Choose a new password", referrer: "no-referrer" };

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return (
    <AuthCard title="Choose a new password">
      {token ? (
        <ResetPasswordForm token={token} />
      ) : (
        <Alert tone="error">
          This link is incomplete. <Link className="link" href="/forgot-password">Request a new reset link</Link>.
        </Alert>
      )}
    </AuthCard>
  );
}
