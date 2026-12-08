import type { Metadata } from "next";
import { AdminSetupForm } from "@/components/admin/AdminForms";
import { Alert } from "@/components/forms/fields";

export const metadata: Metadata = { title: "Set up your team account", robots: { index: false }, referrer: "no-referrer" };

export default async function AdminSetupPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return (
    <>
      <h1 className="mb-6 text-2xl font-black text-brand">Set up your account</h1>
      {token ? <AdminSetupForm token={token} /> : <Alert tone="error">This setup link is incomplete.</Alert>}
    </>
  );
}
