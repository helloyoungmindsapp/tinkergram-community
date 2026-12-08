import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/forms/AuthForms";
import { AuthCard } from "@/components/forms/fields";
import { currentGuardianId } from "@/server/session";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  if (await currentGuardianId()) redirect("/dashboard");
  const { next } = await searchParams;
  return (
    <AuthCard title="Welcome back" intro="Log in with the parent / guardian account.">
      <LoginForm next={next} />
    </AuthCard>
  );
}
