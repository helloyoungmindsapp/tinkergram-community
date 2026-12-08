import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MemberActions } from "@/components/admin/AdminForms";
import { DetailList } from "@/components/member/DetailList";
import { ConsentBadge, MembershipBadge } from "@/components/member/StatusBadge";
import { GUARDIAN_VERIFICATION_METHODS } from "@/config/membership";
import { formatDate, formatDateTime, formatPhone } from "@/lib/format";
import { getMemberDetail } from "@/server/services/admin-members";
import { requireAdmin } from "@/server/session";

export const metadata: Metadata = { title: "Member details", robots: { index: false } };

const methodLabel = (m: string | null) =>
  m ? (GUARDIAN_VERIFICATION_METHODS as Record<string, string>)[m] ?? m.replace(/_/g, " ") : "—";

export default async function MemberDetailPage({ params }: { params: Promise<{ memberId: string }> }) {
  const admin = await requireAdmin("members:read");
  const { memberId } = await params;
  if (!/^TG\d{6,}$/.test(memberId)) notFound();
  const m = await getMemberDetail(admin, memberId);
  if (!m) notFound();
  const latest = m.consents[0];

  return (
    <div className="px-5 py-8 sm:px-8">
      <Link href="/admin/members" className="text-sm font-bold text-brand hover:underline">← All members</Link>
      <div className="mt-3 flex flex-wrap items-center gap-4">
        <h1 className="text-2xl font-black text-brand">{m.fullName}</h1>
        <span className="font-mono text-lg font-bold text-brand-muted">{m.memberId}</span>
        <MembershipBadge status={m.membershipStatus} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.3fr_1fr]">
        <div className="grid content-start gap-6">
          <section className="panel p-6">
            <h2 className="mb-5 text-lg font-black text-brand">Student</h2>
            <DetailList
              items={[
                { label: "Age", value: m.age },
                { label: "City and state", value: `${m.city}, ${m.state}` },
                { label: "Registered", value: formatDateTime(m.createdAt) },
                { label: "Activated", value: m.activatedAt ? formatDateTime(m.activatedAt) : "Not yet" },
              ]}
            />
          </section>
          <section className="panel p-6">
            <h2 className="mb-5 text-lg font-black text-brand">Parent / guardian</h2>
            <DetailList
              items={[
                { label: "Name", value: m.guardian.fullName },
                { label: "Email", value: m.guardian.email },
                { label: "Phone", value: m.canSeeSensitive ? formatPhone(m.guardian.phone) : m.guardian.phone },
                { label: "Email confirmed", value: m.guardian.emailVerifiedAt ? formatDateTime(m.guardian.emailVerifiedAt) : "Not yet" },
              ]}
            />
            <div className="mt-6 border-t border-brand-line pt-5">
              <h3 className="text-[13px] font-extrabold tracking-[0.08em] text-brand-muted uppercase">Parent expectations and concerns</h3>
              <p className="mt-2 whitespace-pre-line text-[15px] text-brand-ink">
                {m.canSeeSensitive ? m.parentConcerns || "None provided." : "Hidden for your role."}
              </p>
            </div>
          </section>
          <section className="panel p-6">
            <h2 className="mb-4 text-lg font-black text-brand">Consent history</h2>
            <ul className="grid gap-4">
              {m.consents.map((c, i) => (
                <li key={i} className="rounded-lg border border-brand-line p-4 text-sm">
                  <div className="flex flex-wrap items-center gap-3"><ConsentBadge status={c.consentStatus} /> <span className="text-brand-muted">Policy {c.policyVersion}</span></div>
                  <dl className="mt-3 grid gap-x-6 gap-y-1 sm:grid-cols-2">
                    <div><dt className="inline font-bold">Given: </dt><dd className="inline">{formatDateTime(c.consentTimestamp)} ({c.consentMethod.replace(/_/g, " ")})</dd></div>
                    <div><dt className="inline font-bold">Verified: </dt><dd className="inline">{c.verificationTimestamp ? `${formatDateTime(c.verificationTimestamp)} — ${methodLabel(c.verificationMethod)}` : "Not yet"}</dd></div>
                    {c.verifiedByAdmin && <div><dt className="inline font-bold">By: </dt><dd className="inline">{c.verifiedByAdmin.name}</dd></div>}
                    {c.verificationNotes && m.canSeeSensitive && <div className="sm:col-span-2"><dt className="inline font-bold">Notes: </dt><dd className="inline">{c.verificationNotes}</dd></div>}
                  </dl>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="grid content-start gap-6">
          {m.canUpdate ? (
            <section className="panel p-6">
              <h2 className="mb-4 text-lg font-black text-brand">Actions</h2>
              <MemberActions
                memberId={m.memberId}
                currentStatus={m.membershipStatus}
                emailVerified={Boolean(m.guardian.emailVerifiedAt)}
                consentVerified={latest?.consentStatus === "VERIFIED"}
              />
            </section>
          ) : (
            <section className="panel p-6 text-sm text-brand-muted">Your role can view records but not change them.</section>
          )}
          <p className="text-xs text-brand-muted">Last updated {formatDate(m.updatedAt)}. Opening this page was recorded in the audit log.</p>
        </aside>
      </div>
    </div>
  );
}
