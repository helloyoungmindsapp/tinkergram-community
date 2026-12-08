import type { Metadata } from "next";
import Link from "next/link";
import { Alert } from "@/components/forms/fields";
import { MembershipBadge } from "@/components/member/StatusBadge";
import { formatDate } from "@/lib/format";
import { getDashboardStats } from "@/server/services/admin-members";
import { requireAdmin } from "@/server/session";

export const metadata: Metadata = { title: "Admin overview", robots: { index: false } };

export default async function AdminOverviewPage({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const admin = await requireAdmin("dashboard:read");
  const stats = (await getDashboardStats(admin))!;
  const { denied } = await searchParams;
  const tiles = [
    { label: "Total registrations", value: stats.total, href: "/admin/members" },
    { label: "Active memberships", value: stats.active, href: "/admin/members?membershipStatus=ACTIVE" },
    { label: "Pending registrations", value: stats.pending, href: null },
    { label: "Pending guardian verification", value: stats.pendingGuardian, href: "/admin/members?membershipStatus=PENDING_GUARDIAN_VERIFICATION" },
  ];
  return (
    <div className="px-5 py-8 sm:px-8">
      <h1 className="text-2xl font-black text-brand">Overview</h1>
      {denied && <div className="mt-4"><Alert tone="error">Your role does not have access to that page.</Alert></div>}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {tiles.map((t) => {
          const body = (
            <>
              <p className="text-sm font-bold text-brand-muted">{t.label}</p>
              <p className="mt-2 text-4xl font-black text-brand tabular-nums">{t.value.toLocaleString("en-IN")}</p>
            </>
          );
          return t.href ? (
            <Link key={t.label} href={t.href} className="panel p-5 hover:border-brand">{body}</Link>
          ) : (
            <div key={t.label} className="panel p-5">
              {body}
              <p className="mt-1 text-xs text-brand-muted">{stats.pendingEmail} awaiting email · {stats.pendingGuardian} awaiting guardian check</p>
            </div>
          );
        })}
      </div>

      <section className="panel mt-8 overflow-hidden">
        <div className="flex items-center justify-between border-b border-brand-line px-5 py-4">
          <h2 className="text-lg font-black text-brand">Recent registrations</h2>
          <Link href="/admin/members" className="link text-sm">All members</Link>
        </div>
        {stats.recent.length === 0 ? (
          <p className="px-5 py-8 text-brand-muted">No registrations yet.</p>
        ) : (
          <ul className="divide-y divide-brand-line">
            {stats.recent.map((r) => (
              <li key={r.memberId}>
                <Link href={`/admin/members/${r.memberId}`} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 hover:bg-brand-soft/60">
                  <span>
                    <span className="font-mono font-bold text-brand">{r.memberId}</span>
                    <span className="ml-3 font-semibold">{r.fullName}</span>
                    <span className="ml-3 text-sm text-brand-muted">{r.city}, {r.state}</span>
                  </span>
                  <span className="flex items-center gap-3 text-sm text-brand-muted">
                    {formatDate(r.createdAt)} <MembershipBadge status={r.membershipStatus} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
