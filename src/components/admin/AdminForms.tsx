"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Alert, PasswordField, SubmitButton, TextField } from "@/components/forms/fields";
import { GUARDIAN_VERIFICATION_METHODS, MEMBERSHIP_STATUS_LABELS, PASSWORD_RULES } from "@/config/membership";
import { postJson, type ApiResponse } from "@/lib/api-client";

const val = (fd: FormData, k: string) => String(fd.get(k) ?? "");

export function AdminLoginForm() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [res, setRes] = useState<ApiResponse | null>(null);
  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setPending(true);
    const r = await postJson("/api/admin/login", { email: val(fd, "email"), password: val(fd, "password") });
    setPending(false);
    setRes(r);
    if (r.ok) {
      router.replace("/admin");
      router.refresh();
    }
  }
  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5">
      {res && !res.ok && <Alert tone="error">{res.message}</Alert>}
      <TextField label="Team email" name="email" type="email" autoComplete="username" required />
      <PasswordField label="Password" name="password" autoComplete="current-password" required />
      <SubmitButton pending={pending} pendingText="Signing in…" className="btn-indigo w-full text-base">
        Sign in
      </SubmitButton>
    </form>
  );
}

export function AdminSetupForm({ token }: { token: string }) {
  const [pending, setPending] = useState(false);
  const [res, setRes] = useState<ApiResponse | null>(null);
  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setPending(true);
    setRes(await postJson("/api/admin/setup", { token, password: val(fd, "password"), confirmPassword: val(fd, "confirmPassword") }));
    setPending(false);
  }
  if (res?.ok) {
    return (
      <div className="grid gap-5">
        <Alert tone="success" title="Password set">Your admin account is ready.</Alert>
        <Link href="/admin/login" className="btn-indigo">Sign in</Link>
      </div>
    );
  }
  const fields = res && !res.ok ? (res.fields ?? {}) : {};
  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5">
      {res && !res.ok && <Alert tone="error">{res.message}</Alert>}
      <PasswordField
        label="Choose a password"
        name="password"
        autoComplete="new-password"
        required
        minLength={PASSWORD_RULES.minLength}
        hint={`At least ${PASSWORD_RULES.minLength} characters. Use a password manager.`}
        error={fields.password}
      />
      <PasswordField label="Confirm password" name="confirmPassword" autoComplete="new-password" required error={fields.confirmPassword} />
      <SubmitButton pending={pending} pendingText="Saving…" className="btn-indigo w-full text-base">
        Set password
      </SubmitButton>
    </form>
  );
}

/** Guardian verification and status changes on the member detail page. */
export function MemberActions({
  memberId,
  currentStatus,
  emailVerified,
  consentVerified,
}: {
  memberId: string;
  currentStatus: keyof typeof MEMBERSHIP_STATUS_LABELS;
  emailVerified: boolean;
  consentVerified: boolean;
}) {
  const router = useRouter();
  const [pending, setPending] = useState<string | null>(null);
  const [res, setRes] = useState<ApiResponse | null>(null);

  async function send(kind: "verify" | "status", url: string, body: unknown) {
    setPending(kind);
    const r = await postJson(url, body);
    setPending(null);
    setRes(r);
    if (r.ok) router.refresh();
  }

  return (
    <div className="grid gap-6">
      {res && <Alert tone={res.ok ? "success" : "error"}>{res.ok ? "Saved." : res.message}</Alert>}

      {!consentVerified && (
        <form
          className="grid gap-4 rounded-lg border border-brand-line p-5"
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            send("verify", `/api/admin/members/${memberId}/verify-guardian`, { method: val(fd, "method"), notes: val(fd, "notes") });
          }}
        >
          <div>
            <h3 className="text-lg font-black text-brand">Verify guardian</h3>
            <p className="mt-1 text-[15px] text-brand-muted">
              Record how you confirmed this person is the student&apos;s parent or lawful guardian. This marks consent as verified
              and activates a pending membership.
            </p>
          </div>
          {!emailVerified && <Alert tone="info">The guardian has not confirmed their email yet, so verification isn&apos;t possible.</Alert>}
          <div>
            <label htmlFor="method" className="field-label">Verification method</label>
            <select id="method" name="method" required defaultValue="" className="input">
              <option value="" disabled>Choose…</option>
              {Object.entries(GUARDIAN_VERIFICATION_METHODS).map(([k, label]) => (
                <option key={k} value={k}>{label}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="notes" className="field-label">
              Notes <span className="text-sm font-semibold text-brand-muted">(optional — no ID numbers)</span>
            </label>
            <textarea id="notes" name="notes" rows={2} maxLength={1000} className="input" />
          </div>
          <div>
            <button type="submit" className="btn-indigo" disabled={!emailVerified || pending !== null}>
              {pending === "verify" ? "Saving…" : "Mark guardian verified"}
            </button>
          </div>
        </form>
      )}

      <form
        className="grid gap-4 rounded-lg border border-brand-line p-5"
        onSubmit={(e) => {
          e.preventDefault();
          const fd = new FormData(e.currentTarget);
          send("status", `/api/admin/members/${memberId}/status`, { status: val(fd, "status"), reason: val(fd, "reason") });
        }}
      >
        <h3 className="text-lg font-black text-brand">Membership status</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="status" className="field-label">Status</label>
            <select key={currentStatus} id="status" name="status" defaultValue={currentStatus} className="input">
              {Object.entries(MEMBERSHIP_STATUS_LABELS).map(([k, label]) => (
                <option key={k} value={k}>{label}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="reason" className="field-label">Reason <span className="text-sm font-semibold text-brand-muted">(logged)</span></label>
            <input id="reason" name="reason" maxLength={500} className="input" />
          </div>
        </div>
        <div>
          <button type="submit" className="btn-secondary" disabled={pending !== null}>
            {pending === "status" ? "Saving…" : "Update status"}
          </button>
        </div>
      </form>
    </div>
  );
}
