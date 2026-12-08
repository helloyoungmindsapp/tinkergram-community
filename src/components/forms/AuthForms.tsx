"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { PASSWORD_RULES } from "@/config/membership";
import { postJson, type ApiResponse } from "@/lib/api-client";
import { Alert, PasswordField, SubmitButton, TextField } from "./fields";

function useSubmit() {
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<ApiResponse | null>(null);
  async function submit(url: string, body: unknown) {
    setPending(true);
    setResult(null);
    const res = await postJson(url, body);
    setPending(false);
    setResult(res);
    return res;
  }
  return { pending, result, submit, fields: result && !result.ok ? (result.fields ?? {}) : {} };
}

const val = (fd: FormData, k: string) => String(fd.get(k) ?? "");

/** Only allow redirects to our own member pages after login. */
function safeNext(next: string | null | undefined) {
  return next && /^\/dashboard(\/[\w-]*)*$/.test(next) ? next : "/dashboard";
}

export function LoginForm({ next }: { next?: string }) {
  const router = useRouter();
  const { pending, result, submit, fields } = useSubmit();
  const [email, setEmail] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const res = await submit("/api/auth/login", { email: val(fd, "email"), password: val(fd, "password") });
    if (res.ok) {
      router.replace(safeNext(next));
      router.refresh();
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5">
      {result && !result.ok && (
        <Alert tone="error">
          {result.message}
          {result.code === "EMAIL_NOT_VERIFIED" && (
            <>
              {" "}
              <Link className="link" href={`/verify-email?resend=1&email=${encodeURIComponent(email)}`}>
                Send a new confirmation link
              </Link>
            </>
          )}
        </Alert>
      )}
      <TextField
        label="Parent / guardian email"
        name="email"
        type="email"
        autoComplete="email"
        inputMode="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={fields.email}
      />
      <PasswordField label="Password" name="password" autoComplete="current-password" required error={fields.password} />
      <div className="-mt-2 text-right">
        <Link href="/forgot-password" className="text-[15px] font-bold text-brand hover:underline">
          Forgot password?
        </Link>
      </div>
      <SubmitButton pending={pending} pendingText="Logging in…">
        Log in
      </SubmitButton>
      <p className="text-center text-[15px] text-brand-muted">
        New to TinkerGram?{" "}
        <Link href="/register" className="link">
          Create an account
        </Link>
      </p>
    </form>
  );
}

export function ForgotPasswordForm() {
  const { pending, result, submit, fields } = useSubmit();
  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    await submit("/api/auth/forgot-password", { email: val(new FormData(e.currentTarget), "email") });
  }
  if (result?.ok) {
    return (
      <div className="grid gap-5">
        <Alert tone="success" title="Check your email">
          {result.message}
        </Alert>
        <Link href="/login" className="btn-secondary">
          Back to login
        </Link>
      </div>
    );
  }
  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5">
      {result && !result.ok && <Alert tone="error">{result.message}</Alert>}
      <TextField label="Parent / guardian email" name="email" type="email" autoComplete="email" inputMode="email" required error={fields.email} />
      <SubmitButton pending={pending} pendingText="Sending…">
        Send reset link
      </SubmitButton>
      <p className="text-center text-[15px]">
        <Link href="/login" className="link">
          Back to login
        </Link>
      </p>
    </form>
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const { pending, result, submit, fields } = useSubmit();
  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    await submit("/api/auth/reset-password", { token, password: val(fd, "password"), confirmPassword: val(fd, "confirmPassword") });
  }
  if (result?.ok) {
    return (
      <div className="grid gap-5">
        <Alert tone="success" title="Password changed">
          Your password has been updated and you have been signed out on all devices.
        </Alert>
        <Link href="/login" className="btn-primary">
          Log in with your new password
        </Link>
      </div>
    );
  }
  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5">
      {result && !result.ok && (
        <Alert tone="error">
          {result.message}{" "}
          {result.code === "INVALID_TOKEN" && (
            <Link className="link" href="/forgot-password">
              Request a new link
            </Link>
          )}
        </Alert>
      )}
      <PasswordField
        label="New password"
        name="password"
        autoComplete="new-password"
        required
        minLength={PASSWORD_RULES.minLength}
        hint={`At least ${PASSWORD_RULES.minLength} characters.`}
        error={fields.password}
      />
      <PasswordField label="Confirm new password" name="confirmPassword" autoComplete="new-password" required error={fields.confirmPassword} />
      <SubmitButton pending={pending} pendingText="Saving…">
        Set new password
      </SubmitButton>
    </form>
  );
}

/**
 * The emailed link opens this page, and the guardian confirms with a click.
 * (Confirming on page load would let email security scanners consume the token.)
 */
export function VerifyEmailConfirm({ token }: { token: string }) {
  const { pending, result, submit } = useSubmit();
  if (result?.ok) {
    return result.activated ? (
      <div className="grid gap-5">
        <Alert tone="success" title="Email confirmed — membership active!">
          Welcome to TinkerGram. You can now log in to the member dashboard.
        </Alert>
        <Link href="/login" className="btn-primary">
          Log in
        </Link>
      </div>
    ) : (
      <div className="grid gap-5">
        <Alert tone="success" title="Email confirmed">
          Thank you! Next, our team will verify that you are the student&apos;s parent or guardian — usually with a short
          phone call. We&apos;ll email you as soon as the membership is active. Meanwhile you can log in to see its status.
        </Alert>
        <Link href="/login" className="btn-primary">
          Log in
        </Link>
      </div>
    );
  }
  return (
    <div className="grid gap-5">
      {result && !result.ok && <Alert tone="error">{result.message}</Alert>}
      <button type="button" className="btn-primary w-full text-base" disabled={pending} onClick={() => submit("/api/auth/verify-email", { token })}>
        {pending ? "Confirming…" : "Confirm my email address"}
      </button>
      {result && !result.ok && <ResendVerificationForm />}
    </div>
  );
}

export function ResendVerificationForm({ defaultEmail = "" }: { defaultEmail?: string }) {
  const { pending, result, submit, fields } = useSubmit();
  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    await submit("/api/auth/resend-verification", { email: val(new FormData(e.currentTarget), "email") });
  }
  if (result?.ok) return <Alert tone="success">{result.message}</Alert>;
  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-4 border-t border-brand-line pt-5">
      <p className="text-[15px] font-bold text-brand-ink">Need a new confirmation link?</p>
      {result && !result.ok && <Alert tone="error">{result.message}</Alert>}
      <TextField label="Parent / guardian email" name="email" type="email" autoComplete="email" defaultValue={defaultEmail} required error={fields.email} />
      <SubmitButton pending={pending} pendingText="Sending…" className="btn-secondary w-full">
        Send new link
      </SubmitButton>
    </form>
  );
}
