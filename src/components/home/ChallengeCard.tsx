import { ConfigurableLink } from "@/components/ui/ConfigurableLink";
import type { Challenge } from "@/config/site";
import { Christmas2050Cover, Upgrade2027Cover } from "./ChallengeCovers";

const covers = {
  "christmas-2050": Christmas2050Cover,
  "upgrade-2027": Upgrade2027Cover,
} as const;

export function ChallengeCard({ challenge, index }: { challenge: Challenge; index: number }) {
  const Cover = covers[challenge.cover];
  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-brand-line bg-white transition-shadow hover:shadow-xl hover:shadow-brand/10">
      <div className="aspect-[5/3] overflow-hidden border-b border-brand-line">
        <Cover />
      </div>
      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <p className="eyebrow">
          Challenge {String(index + 1).padStart(2, "0")} · Open this week
        </p>
        <h3 className="mt-2 text-2xl font-black text-brand">{challenge.title}</h3>
        <p className="mt-3 flex-1 text-[16px] leading-relaxed text-brand-ink/85">{challenge.intro}</p>
        <div className="mt-6">
          <ConfigurableLink
            href={challenge.url}
            className="btn-indigo"
            comingSoonText="This challenge opens soon — check back shortly!"
          >
            Explore Challenge
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </ConfigurableLink>
        </div>
      </div>
    </article>
  );
}
