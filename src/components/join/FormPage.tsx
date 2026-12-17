import Link from "next/link";
import type { ReactNode } from "react";
import { Ruler } from "@/components/ui/Kit";

/**
 * Full-page form layout (/register, /submit-idea): a short blueprint header, then the form on a paper sheet
 * with a column of notes beside it. On phones the notes follow the form, so the form comes first.
 */
export function FormPage({
  eyebrow,
  title,
  intro,
  children,
  aside,
  badge,
}: {
  eyebrow: string;
  title: ReactNode;
  intro: string;
  children: ReactNode;
  aside?: ReactNode;
  badge?: ReactNode;
}) {
  return (
    <>
      <section className="blueprint relative overflow-hidden">
        <div className="container-page relative flex items-end justify-between gap-8 pt-11 pb-24 sm:pt-[54px] sm:pb-28">
          <div className="max-w-2xl">
            <p className="tag text-sun">{eyebrow}</p>
            <h1 className="h-display text-page mt-[18px]">{title}</h1>
            <p className="mt-[18px] max-w-[560px] text-base leading-[1.55] text-white/90 sm:text-lg">{intro}</p>
          </div>
          {badge && <div className="hidden shrink-0 sm:block">{badge}</div>}
        </div>
        <Ruler light className="absolute inset-x-0 bottom-0" />
      </section>
      <div className="bg-grid bg-paper">
        <div className="container-page pb-20">
          <div className={aside ? "grid gap-9 sm:gap-12 lg:grid-cols-[1fr_21rem] lg:gap-14" : "mx-auto max-w-2xl"}>
            <div className="relative z-10 -mt-14 min-w-0">
              <div className="overflow-hidden rounded-[18px] border-[1.5px] border-brand bg-white p-5 shadow-[4px_5px_0_rgba(63,64,140,0.1)] sm:p-9">{children}</div>
            </div>
            {aside && <aside className="space-y-8 lg:sticky lg:top-28 lg:self-start lg:pt-10">{aside}</aside>}
          </div>
        </div>
      </div>
    </>
  );
}

/** A note beside the form. "brand" is the one highlighted note; the rest are plain ruled sections. */
export function AsideCard({ title, children, tone = "plain" }: { title: string; children: ReactNode; tone?: "plain" | "brand" }) {
  if (tone === "brand")
    return (
      <div className="blueprint rounded-[18px] border-[1.5px] border-brand-night p-6 shadow-[5px_6px_0_rgba(23,24,61,0.16)]">
        <h2 className="tag text-sun">{title}</h2>
        <div className="mt-4">{children}</div>
      </div>
    );
  return (
    <div className="border-t-2 border-brand pt-5">
      <h2 className="tag text-brand">{title}</h2>
      <div className="mt-3">{children}</div>
    </div>
  );
}

export function ExploreLink({ children }: { children: ReactNode }) {
  return (
    <Link href="/activities/#challenges" className="btn-indigo px-6 py-3 text-base">
      {children}
    </Link>
  );
}
