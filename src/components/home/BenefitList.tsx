import { GraduationCapIcon, SparklesIcon, UsersIcon } from "@/components/ui/icons";

const ICONS = { sparkles: SparklesIcon, cap: GraduationCapIcon, users: UsersIcon } as const;

export type Benefit = { label: string; icon: keyof typeof ICONS };

/**
 * Hero benefit badges. The badges pop in one after another on load, then each icon loops its own
 * small CSS animation (globals.css, `.benefit-*`), like an animated GIF but vector and a few hundred
 * bytes. `--stagger` offsets the three loops so they never move at the same moment.
 */
export function BenefitList({ items }: { items: Benefit[] }) {
  return (
    <ul className="mt-8 flex flex-col gap-3 text-sm font-bold text-brand sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-4 sm:gap-y-3">
      {items.map(({ label, icon }, i) => {
        const Icon = ICONS[icon];
        return (
          <li key={label} className={`benefit-${icon} flex items-center gap-2 whitespace-nowrap`}>
            <span
              className="benefit-badge relative grid size-7 shrink-0 place-items-center rounded-full bg-sun text-brand shadow-[inset_0_-2px_0_rgb(0_0_0/0.08)]"
              style={{ animationDelay: `${450 + i * 120}ms`, ["--stagger" as string]: `${1 + i * 1.3}s` }}
            >
              <Icon size={15} />
            </span>
            {label}
          </li>
        );
      })}
    </ul>
  );
}
