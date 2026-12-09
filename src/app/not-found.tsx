import Link from "next/link";
import { Logo } from "@/components/ui/Logo";

export default function NotFound() {
  return (
    <main id="main" className="container-page flex flex-1 flex-col items-start justify-center gap-4 py-20">
      <Logo size="lg" />
      <h1 className="mt-6 font-display text-3xl font-extrabold tracking-[-0.005em] text-brand">This page doesn&apos;t exist (yet!)</h1>
      <p className="text-lg text-brand-muted">Maybe it&apos;s a silly idea waiting to happen. For now, let&apos;s head home.</p>
      <Link href="/" className="btn-primary mt-2">Back to TinkerGram</Link>
    </main>
  );
}
