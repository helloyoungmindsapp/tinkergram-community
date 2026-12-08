import { Logo } from "@/components/ui/Logo";

export default function AdminAuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main id="main" className="flex flex-1 items-start justify-center bg-brand-soft/50 px-5 py-16">
      <div className="panel w-full max-w-md p-8">
        <Logo />
        <p className="mt-2 text-sm font-extrabold tracking-[0.12em] text-brand-muted uppercase">Team area</p>
        <div className="mt-6">{children}</div>
      </div>
    </main>
  );
}
