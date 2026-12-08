import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { requireGuardianId } from "@/server/session";

const NAV = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/dashboard/profile", label: "My Profile" },
  { href: "/#challenges", label: "Challenges" },
];

/** Member area. Every page below also checks the session itself before reading data. */
export default async function MemberLayout({ children }: { children: React.ReactNode }) {
  await requireGuardianId();
  return (
    <>
      <header className="border-b border-brand-line bg-white">
        <div className="container-page flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3">
          <Logo href="/dashboard" />
          <nav aria-label="Member" className="flex flex-wrap items-center gap-1">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className="btn-ghost">
                {n.label}
              </Link>
            ))}
            <form action="/api/auth/logout" method="post">
              <button type="submit" className="btn-secondary ml-1 min-h-10 py-1.5">
                Logout
              </button>
            </form>
          </nav>
        </div>
      </header>
      <main id="main" className="flex-1 bg-brand-soft/40">
        {children}
      </main>
    </>
  );
}
