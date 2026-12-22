import Link from "next/link";
import { ContactLine } from "@/components/ui/ContactLine";
import { Logo } from "@/components/ui/Logo";
import { Ruler } from "@/components/ui/Kit";

export default function NotFound() {
  return (
    <main id="main" className="blueprint relative flex flex-1 flex-col">
      <div className="container-page flex flex-1 flex-col items-start justify-center gap-5 py-24">
        <Logo size="lg" withName light />
        <p className="tag mt-8 text-sun">Error 404 · Part not found</p>
        <h1 className="h-display text-[2.6rem] leading-[1] sm:text-6xl">
          This page doesn&apos;t exist <span className="hl">(yet!)</span>
        </h1>
        <p className="max-w-xl text-lg text-white/75">Maybe it&apos;s a silly idea waiting to happen. For now, let&apos;s head back to the workshop.</p>
        <Link href="/" className="btn-primary mt-3 px-6 py-3 text-base">
          Back to TinkerGram
        </Link>
        <ContactLine light />
      </div>
      <Ruler light />
    </main>
  );
}
