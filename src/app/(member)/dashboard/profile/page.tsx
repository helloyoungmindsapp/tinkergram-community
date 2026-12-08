import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { DetailList } from "@/components/member/DetailList";
import { ConsentBadge, MembershipBadge } from "@/components/member/StatusBadge";
import { siteConfig } from "@/config/site";
import { formatDate, formatDateTime, formatPhone } from "@/lib/format";
import { getGuardianOverview } from "@/server/services/members";
import { requireGuardianId } from "@/server/session";

export const metadata: Metadata = { title: "My Profile" };

export default async function ProfilePage() {
  const guardianId = await requireGuardianId();
  const g = await getGuardianOverview(guardianId);
  if (!g) redirect("/login");
  const contact = siteConfig.contact.email;

  return (
    <div className="container-page py-10 sm:py-14">
      <h1 className="text-3xl font-black text-brand sm:text-4xl">My Profile</h1>

      <section className="panel mt-8 p-6" aria-labelledby="guardian-h">
        <h2 id="guardian-h" className="mb-5 text-xl font-black text-brand">Parent / guardian (account holder)</h2>
        <DetailList
          items={[
            { label: "Full name", value: g.fullName },
            { label: "Email", value: g.email },
            { label: "Phone", value: formatPhone(g.phone) },
            { label: "Email confirmed", value: g.emailVerifiedAt ? formatDateTime(g.emailVerifiedAt) : "Not yet" },
            { label: "Account created", value: formatDate(g.createdAt) },
          ]}
        />
      </section>

      {g.students.map((s) => {
        const consent = s.consents[0];
        return (
          <section key={s.memberId} className="panel mt-6 p-6" aria-labelledby={`s-${s.memberId}`}>
            <h2 id={`s-${s.memberId}`} className="mb-5 text-xl font-black text-brand">Student: {s.fullName}</h2>
            <DetailList
              items={[
                { label: "Member ID", value: <span className="font-mono">{s.memberId}</span> },
                { label: "Membership status", value: <MembershipBadge status={s.membershipStatus} /> },
                { label: "Age (at registration)", value: s.age },
                { label: "City and state", value: `${s.city}, ${s.state}` },
                { label: "Registered", value: formatDate(s.createdAt) },
                { label: "Activated", value: s.activatedAt ? formatDate(s.activatedAt) : "Not yet" },
                { label: "Consent", value: <ConsentBadge status={consent?.consentStatus ?? null} /> },
                { label: "Consent given", value: consent ? `${formatDateTime(consent.consentTimestamp)} (policy ${consent.policyVersion})` : "—" },
                { label: "Guardian verified", value: consent?.verificationTimestamp ? formatDateTime(consent.verificationTimestamp) : "Not yet" },
              ]}
            />
            <div className="mt-6 border-t border-brand-line pt-5">
              <h3 className="text-[13px] font-extrabold tracking-[0.08em] text-brand-muted uppercase">Your hopes and concerns</h3>
              <p className="mt-2 whitespace-pre-line text-[16px] text-brand-ink">{s.parentConcerns || "You didn't add anything."}</p>
            </div>
          </section>
        );
      })}

      <section className="mt-6 rounded-xl bg-brand-soft p-6 text-[15px] leading-relaxed text-brand-ink">
        <h2 className="font-black text-brand">Correct details, withdraw consent or close the account</h2>
        <p className="mt-2">
          Write to {contact ? <a className="link" href={`mailto:${contact}`}>{contact}</a> : "the TinkerGram team"} from the
          guardian email above and we&apos;ll help. Self-service editing will be added in a future update.
        </p>
      </section>
    </div>
  );
}
