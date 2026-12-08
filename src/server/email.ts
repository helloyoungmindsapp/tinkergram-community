import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import nodemailer, { type Transporter } from "nodemailer";
import { env } from "./env";

export type EmailMessage = { to: string; subject: string; text: string; html: string };

/** Messages captured when EMAIL_TRANSPORT=memory (automated tests only). */
export const memoryOutbox: EmailMessage[] = [];

let transporter: Transporter | null = null;

function smtp(): Transporter {
  const e = env();
  transporter ??= nodemailer.createTransport({
    host: e.SMTP_HOST,
    port: e.SMTP_PORT,
    secure: e.SMTP_PORT === 465,
    requireTLS: e.SMTP_PORT !== 465,
    auth: e.SMTP_USER ? { user: e.SMTP_USER, pass: e.SMTP_PASSWORD } : undefined,
  });
  return transporter;
}

/**
 * Sends a transactional email through the configured transport.
 * smtp works with any provider (Amazon SES, Postmark, Brevo, Resend, Zoho, ...).
 */
export async function sendEmail(message: EmailMessage): Promise<void> {
  const e = env();
  switch (e.EMAIL_TRANSPORT) {
    case "smtp":
      await smtp().sendMail({ from: e.EMAIL_FROM, ...message });
      return;
    case "memory":
      memoryOutbox.push(message);
      return;
    case "file": {
      // Development helper: writes each email to .outbox/ so links can be clicked locally.
      const dir = path.join(process.cwd(), ".outbox");
      await mkdir(dir, { recursive: true });
      const name = `${Date.now()}-${message.to.replace(/[^a-z0-9]/gi, "_")}.txt`;
      await writeFile(path.join(dir, name), `To: ${message.to}\nSubject: ${message.subject}\n\n${message.text}\n`);
      return;
    }
    case "console":
      console.info(`[email] To: ${message.to}\nSubject: ${message.subject}\n${message.text}`);
      return;
  }
}

// ---------------------------------------------------------------------------
// Templates. Plain, readable, no tracking pixels.
// ---------------------------------------------------------------------------

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function layout(title: string, paragraphs: string[], action?: { label: string; url: string }) {
  const html = `<!doctype html><html><body style="margin:0;background:#f6f6fb;font-family:Arial,Helvetica,sans-serif;color:#3F408C">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff;border-radius:12px;padding:32px">
<tr><td>
<p style="margin:0 0 24px;font-size:20px;font-weight:bold">TinkerGram Community</p>
<h1 style="margin:0 0 16px;font-size:22px">${esc(title)}</h1>
${paragraphs.map((p) => `<p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#2b2c5e">${esc(p)}</p>`).join("\n")}
${action ? `<p style="margin:24px 0"><a href="${esc(action.url)}" style="background:#FED700;color:#3F408C;padding:12px 22px;border-radius:8px;text-decoration:none;font-weight:bold;display:inline-block">${esc(action.label)}</a></p>
<p style="font-size:13px;color:#6b6c99;word-break:break-all">If the button does not work, copy this link into your browser:<br>${esc(action.url)}</p>` : ""}
<p style="margin:32px 0 0;font-size:12px;color:#8a8bb0">TinkerGram Community · A community by YoungMinds.app</p>
</td></tr></table></td></tr></table></body></html>`;
  const text = [title, "", ...paragraphs.flatMap((p) => [p, ""]), action ? `${action.label}: ${action.url}` : "", "", "TinkerGram Community · A community by YoungMinds.app"].join("\n");
  return { html, text };
}

export function verificationEmail(to: string, guardianName: string, studentName: string, url: string): EmailMessage {
  const { html, text } = layout(
    "Please confirm your email address",
    [
      `Hello ${guardianName},`,
      `Thank you for registering ${studentName} with TinkerGram Community. Please confirm your email address to continue. This link expires in 24 hours.`,
      "If you did not register, you can ignore this email and no account will be activated.",
    ],
    { label: "Confirm my email", url },
  );
  return { to, subject: "Confirm your email — TinkerGram Community", html, text };
}

export function alreadyRegisteredEmail(to: string, loginUrl: string, resetUrl: string): EmailMessage {
  const { html, text } = layout("You already have a TinkerGram account", [
    "Someone (hopefully you) tried to register with this email address, but an account already exists.",
    `You can log in at ${loginUrl}. If you have forgotten your password, reset it at ${resetUrl}.`,
    "If this wasn't you, you can ignore this email. Your account has not been changed.",
  ]);
  return { to, subject: "You already have a TinkerGram account", html, text };
}

export function passwordResetEmail(to: string, url: string): EmailMessage {
  const { html, text } = layout(
    "Reset your password",
    [
      "We received a request to reset the password for your TinkerGram Community account.",
      "This link can be used once and expires in 30 minutes. If you did not ask for a reset, ignore this email: your password stays the same.",
    ],
    { label: "Choose a new password", url },
  );
  return { to, subject: "Reset your password — TinkerGram Community", html, text };
}

export function membershipActivatedEmail(to: string, studentName: string, memberId: string, url: string): EmailMessage {
  const { html, text } = layout(
    "Your TinkerGram membership is active",
    [`Good news! ${studentName}'s membership (${memberId}) has been verified and is now active.`],
    { label: "Open the dashboard", url },
  );
  return { to, subject: "Membership active — TinkerGram Community", html, text };
}
