import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/components/admin/AdminForms";
import { currentAdmin } from "@/server/session";

export const metadata: Metadata = { title: "Team sign in", robots: { index: false } };

export default async function AdminLoginPage() {
  if (await currentAdmin()) redirect("/admin");
  return (
    <>
      <h1 className="mb-6 text-2xl font-black text-brand">Sign in</h1>
      <AdminLoginForm />
      <p className="mt-6 text-sm text-brand-muted">
        Team accounts are created by a super-admin from the server. There is no public sign-up.
      </p>
    </>
  );
}
