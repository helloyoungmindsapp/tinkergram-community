import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft } from "@/components/ui/glyphs";
import { Edge, Sticker } from "@/components/ui/Kit";

/**
 * Full-page form layout (/register, /challenges/<slug>/enter): a yellow header with a sticker label, then
 * the form on one white sheet with notes beside it. On phones the notes follow the form, so the form comes first.
 */
export function FormPage({
  eyebrow,
  title,
  intro,
  children,
  aside,
  badge,
  back,
}: {
  eyebrow: string;
  title: ReactNode;
  intro: string;
  children: ReactNode;
  aside?: ReactNode;
  badge?: ReactNode;
  back?: { href: string; label: string };
}) {
  return (
    <>
      <section className="relative overflow-hidden border-b-[3px] border-ink bg-sun">
        <div className="container-page relative flex items-end justify-between gap-8 pt-8 pb-24 sm:pt-12 sm:pb-28">
          <div className="max-w-2xl">
            {back && (
              <Link href={back.href} className="mb-4 inline-flex min-h-11 items-center gap-2 font-display text-[15px] font-extrabold underline decoration-[3px] underline-offset-4">
                <ArrowLeft size={16} />
                {back.label}
              </Link>
            )}
            <div>
              <Sticker tone="ink" tilt={-2.5} className="text-[14px] uppercase">
                {eyebrow}
              </Sticker>
            </div>
            <h1 className="h-display mt-5 text-[2.7rem] sm:text-[4rem]">{title}</h1>
            <p className="mt-4 text-[18px] leading-relaxed font-semibold text-ink/85">{intro}</p>
          </div>
          {badge && <div className="hidden shrink-0 sm:block">{badge}</div>}
        </div>
        <Edge kind="zig" color="text-paper" className="absolute inset-x-0 bottom-0" />
      </section>
      <div className="bg-grid bg-paper">
        <div className="container-page pb-20">
          <div className={aside ? "grid gap-9 sm:gap-12 lg:grid-cols-[1fr_21rem] lg:gap-14" : "mx-auto max-w-2xl"}>
            <div className="relative z-10 -mt-14 min-w-0">
              <div className="border-[3px] border-ink bg-white p-5 shadow-[6px_6px_0_var(--color-ink)] sm:p-9 lg:shadow-[10px_10px_0_var(--color-brand)]">{children}</div>
            </div>
            {aside && <aside className="space-y-8 lg:sticky lg:top-28 lg:self-start lg:pt-10">{aside}</aside>}
          </div>
        </div>
      </div>
    </>
  );
}

/** A note beside the form. "brand" is the one highlighted note (indigo); the rest are outlined cards. */
export function AsideCard({ title, children, tone = "plain" }: { title: string; children: ReactNode; tone?: "plain" | "brand" }) {
  if (tone === "brand")
    return (
      <div className="blueprint border-[3px] border-ink p-6 shadow-[5px_5px_0_var(--color-ink)]">
        <h2 className="tag text-sun">{title}</h2>
        <div className="mt-4">{children}</div>
      </div>
    );
  return (
    <div className="border-[3px] border-ink bg-white p-5">
      <h2 className="tag text-brand">{title}</h2>
      <div className="mt-3">{children}</div>
    </div>
  );
}

export function ExploreLink({ children }: { children: ReactNode }) {
  return (
    <Link href="/challenges/" className="btn-indigo px-6 py-3 text-[17px]">
      {children}
    </Link>
  );
}
