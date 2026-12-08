import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { requireAdmin } from "@/server/session";

/** Protected admin shell. Each page also enforces its own permission. */
export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  return (
    <>
      <header className="border-b border-brand-dark bg-brand text-white">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-3 sm:px-8">
          <div className="flex items-center gap-4">
            <span className="rounded-md bg-white px-2 py-1"><Logo href="/admin" /></span>
            <span className="text-sm font-extrabold tracking-[0.12em] text-sun uppercase">Admin</span>
          </div>
          <nav aria-label="Admin" className="flex flex-wrap items-center gap-1">
            <Link href="/admin" className="rounded-lg px-3 py-2 font-bold hover:bg-white/10">Overview</Link>
            <Link href="/admin/members" className="rounded-lg px-3 py-2 font-bold hover:bg-white/10">Members</Link>
            <span className="mx-2 hidden text-sm text-white/70 sm:inline">
              {admin.name} · {admin.role.replace("_", " ").toLowerCase()}
            </span>
            <form action="/api/admin/logout" method="post">
              <button type="submit" className="rounded-lg border border-white/40 px-3 py-1.5 font-bold hover:bg-white/10">Sign out</button>
            </form>
          </nav>
        </div>
      </header>
      <main id="main" className="flex-1 bg-brand-soft/40">{children}</main>
    </>
  );
}
