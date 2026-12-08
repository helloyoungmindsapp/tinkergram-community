import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Alert } from "@/components/forms/fields";
import { DetailList } from "@/components/member/DetailList";
import { MembershipBadge } from "@/components/member/StatusBadge";
import { formatDate, formatPhone } from "@/lib/format";
import { getGuardianOverview } from "@/server/services/members";
import { requireGuardianId } from "@/server/session";

export const metadata: Metadata = { title: "Dashboard" };

const STATUS_MESSAGE = {
  ACTIVE: null,
  PENDING_EMAIL_VERIFICATION: "Please confirm your email address using the link we sent you.",
  PENDING_GUARDIAN_VERIFICATION:
    "Thanks for confirming your email! Our team will contact you shortly to verify that you are the student's parent or guardian. The membership activates as soon as that's done.",
  SUSPENDED: "This membership is currently suspended. Please contact us if you have questions.",
  REJECTED: "We were unable to approve this membership. Please contact us if you have questions.",
} as const;

export default async function DashboardPage() {
  const guardianId = await requireGuardianId();
  const g = await getGuardianOverview(guardianId);
  if (!g) redirect("/login");

  return (
    <div className="container-page py-10 sm:py-14">
      <h1 className="text-3xl font-black text-brand sm:text-4xl">Welcome to TinkerGram!</h1>
      <p className="mt-2 text-lg text-brand-muted">Hello {g.fullName}. Here is your family&apos;s membership.</p>

      <div className="mt-8 grid gap-6">
        {g.students.map((s) => {
          const message = STATUS_MESSAGE[s.membershipStatus];
          return (
            <section key={s.memberId} aria-labelledby={`student-${s.memberId}`} className="panel overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-brand-line bg-white px-6 py-5">
                <div>
                  <p className="eyebrow">Member ID</p>
                  <p className="mt-1 font-mono text-2xl font-black tracking-wider text-brand">{s.memberId}</p>
                </div>
                <MembershipBadge status={s.membershipStatus} />
              </div>
              <div className="grid gap-6 p-6">
                {message && <Alert tone={s.membershipStatus === "SUSPENDED" || s.membershipStatus === "REJECTED" ? "error" : "info"}>{message}</Alert>}
                <h2 id={`student-${s.memberId}`} className="text-xl font-black text-brand">{s.fullName}</h2>
                <DetailList
                  items={[
                    { label: "Student name", value: s.fullName },
                    { label: "Age", value: s.age },
                    { label: "Membership status", value: <MembershipBadge status={s.membershipStatus} /> },
                    { label: "Registration date", value: formatDate(s.createdAt) },
                    { label: "City and state", value: `${s.city}, ${s.state}` },
                    { label: "Guardian", value: g.fullName },
                    { label: "Guardian email", value: g.email },
                    { label: "Guardian phone", value: formatPhone(g.phone) },
                  ]}
                />
              </div>
            </section>
          );
        })}
      </div>

      <section className="mt-6 panel flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-black text-brand">This week&apos;s challenges</h2>
          <p className="mt-1 text-[15px] text-brand-muted">Christmas in 2050 and The 2027 Upgrade are open now.</p>
        </div>
        <Link href="/#challenges" className="btn-primary">
          See challenges
        </Link>
      </section>
    </div>
  );
}
