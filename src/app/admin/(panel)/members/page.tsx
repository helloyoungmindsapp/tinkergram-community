import type { Metadata } from "next";
import Link from "next/link";
import { ConsentBadge, MembershipBadge } from "@/components/member/StatusBadge";
import { CONSENT_STATUS_LABELS, MEMBERSHIP_STATUS_LABELS } from "@/config/membership";
import { formatDate } from "@/lib/format";
import { can } from "@/server/services/admin-auth";
import { listMembers, memberFilterSchema } from "@/server/services/admin-members";
import { requireAdmin } from "@/server/session";

export const metadata: Metadata = { title: "Members", robots: { index: false } };

type SP = Record<string, string | string[] | undefined>;

export default async function MembersPage({ searchParams }: { searchParams: Promise<SP> }) {
  const admin = await requireAdmin("members:read");
  const raw = Object.fromEntries(Object.entries(await searchParams).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v]));
  const filters = memberFilterSchema.parse(raw);
  const data = (await listMembers(admin, filters))!;

  const query = (overrides: Record<string, string | number | undefined>) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...filters, ...overrides })) if (v !== undefined && v !== "" && k !== "page") p.set(k, String(v));
    if (overrides.page && overrides.page !== 1) p.set("page", String(overrides.page));
    return p.toString();
  };

  const headers = [
    "Member ID", "Student Name", "Age", "Parent/Guardian Name", "Guardian Email", "Phone", "City", "State",
    "Registration Date", "Consent Status", "Membership Status",
  ];

  return (
    <div className="px-5 py-8 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-brand">Members</h1>
          <p className="mt-1 text-sm text-brand-muted">{data.total.toLocaleString("en-IN")} matching records</p>
        </div>
        {can(admin.role, "members:export") && (
          <a href={`/api/admin/members/export?${query({ page: undefined })}`} className="btn-secondary min-h-10 py-1.5">
            Export CSV
          </a>
        )}
      </div>

      {/* Plain GET form: filters live in the URL, so views can be bookmarked and shared within the team. */}
      <form method="get" className="panel mt-6 grid gap-4 p-4 md:grid-cols-[2fr_1fr_1fr_1fr_1fr_auto] md:items-end">
        <div>
          <label htmlFor="q" className="field-label text-sm">Search</label>
          <input id="q" name="q" defaultValue={filters.q ?? ""} placeholder="Member ID, name, email, phone, city" className="input min-h-10 py-1.5" />
        </div>
        <div>
          <label htmlFor="membershipStatus" className="field-label text-sm">Membership</label>
          <select id="membershipStatus" name="membershipStatus" defaultValue={filters.membershipStatus ?? ""} className="input min-h-10 py-1.5">
            <option value="">Any</option>
            {Object.entries(MEMBERSHIP_STATUS_LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="consentStatus" className="field-label text-sm">Consent</label>
          <select id="consentStatus" name="consentStatus" defaultValue={filters.consentStatus ?? ""} className="input min-h-10 py-1.5">
            <option value="">Any</option>
            {Object.entries(CONSENT_STATUS_LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="from" className="field-label text-sm">Registered from</label>
          <input id="from" name="from" type="date" defaultValue={filters.from ?? ""} className="input min-h-10 py-1.5" />
        </div>
        <div>
          <label htmlFor="to" className="field-label text-sm">to</label>
          <input id="to" name="to" type="date" defaultValue={filters.to ?? ""} className="input min-h-10 py-1.5" />
        </div>
        <div className="flex gap-2">
          <button type="submit" className="btn-indigo min-h-10 py-1.5">Apply</button>
          <Link href="/admin/members" className="btn-ghost min-h-10 py-1.5">Reset</Link>
        </div>
      </form>

      <div className="panel mt-6 overflow-x-auto">
        <table className="w-full min-w-[1100px] text-left text-sm">
          <thead className="border-b border-brand-line bg-brand-soft/60 text-[12px] font-extrabold tracking-[0.06em] text-brand-muted uppercase">
            <tr>{headers.map((h) => <th key={h} scope="col" className="px-3 py-3 whitespace-nowrap">{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-brand-line">
            {data.rows.length === 0 && (
              <tr><td colSpan={headers.length} className="px-3 py-10 text-center text-brand-muted">No members match these filters.</td></tr>
            )}
            {data.rows.map((r) => (
              <tr key={r.memberId} className="hover:bg-brand-soft/40">
                <td className="px-3 py-2.5 whitespace-nowrap">
                  <Link href={`/admin/members/${r.memberId}`} className="font-mono font-bold text-brand underline-offset-2 hover:underline">{r.memberId}</Link>
                </td>
                <td className="px-3 py-2.5 font-semibold">{r.studentName}</td>
                <td className="px-3 py-2.5 tabular-nums">{r.age}</td>
                <td className="px-3 py-2.5">{r.guardianName}</td>
                <td className="px-3 py-2.5 break-all">{r.guardianEmail}</td>
                <td className="px-3 py-2.5 whitespace-nowrap">{r.phone}</td>
                <td className="px-3 py-2.5">{r.city}</td>
                <td className="px-3 py-2.5">{r.state}</td>
                <td className="px-3 py-2.5 whitespace-nowrap">{formatDate(r.registeredAt)}</td>
                <td className="px-3 py-2.5"><ConsentBadge status={r.consentStatus} /></td>
                <td className="px-3 py-2.5"><MembershipBadge status={r.membershipStatus} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {data.pages > 1 && (
        <nav aria-label="Pagination" className="mt-4 flex items-center justify-between text-sm">
          <span className="text-brand-muted">Page {filters.page} of {data.pages}</span>
          <span className="flex gap-2">
            {filters.page > 1 && <Link className="btn-secondary min-h-9 py-1" href={`?${query({ page: filters.page - 1 })}`}>Previous</Link>}
            {filters.page < data.pages && <Link className="btn-secondary min-h-9 py-1" href={`?${query({ page: filters.page + 1 })}`}>Next</Link>}
          </span>
        </nav>
      )}
    </div>
  );
}
