import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/forms/AuthForms";
import { AuthCard } from "@/components/forms/fields";

export const metadata: Metadata = { title: "Forgot password" };

export default function ForgotPasswordPage() {
  return (
    <AuthCard title="Forgot your password?" intro="Enter the parent / guardian email and we'll send a link to choose a new password.">
      <ForgotPasswordForm />
    </AuthCard>
  );
}
