import Link from "next/link";
import type { ReactNode } from "react";
import { Ruler, Tag } from "@/components/ui/Kit";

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
        <div className="container-page relative flex items-end justify-between gap-8 pt-10 pb-24 sm:pt-14 sm:pb-28">
          <div className="max-w-2xl">
            <Tag light index="TG">
              {eyebrow}
            </Tag>
            <h1 className="h-display mt-4 text-[2.6rem] leading-[1] sm:text-6xl">{title}</h1>
            <p className="mt-5 text-lg leading-relaxed text-white/80">{intro}</p>
          </div>
          {badge && <div className="hidden shrink-0 sm:block">{badge}</div>}
        </div>
        <Ruler light className="absolute inset-x-0 bottom-0" />
      </section>
      <div className="bg-grid bg-paper">
        <div className="container-page pb-20">
          <div className={aside ? "grid gap-12 lg:grid-cols-[1fr_21rem] lg:gap-14" : "mx-auto max-w-2xl"}>
            <div className="relative z-10 -mt-14 min-w-0">
              <div className="rounded-xl border-2 border-brand bg-white p-5 shadow-[6px_6px_0_var(--color-brand)] sm:p-9">{children}</div>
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
      <div className="blueprint rounded-xl p-6">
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
    <Link href="/challenges/" className="btn-indigo px-6 py-3 text-base">
      {children}
    </Link>
  );
}
