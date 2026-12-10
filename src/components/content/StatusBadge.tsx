type Tone = "live" | "soon" | "done" | "plain";

const TONES: Record<Tone, string> = {
  live: "bg-sun text-brand-night border-brand-night",
  soon: "bg-white text-brand border-brand",
  done: "bg-white text-brand-muted border-brand-line",
  plain: "bg-white text-brand border-brand-line",
};

/** Small status pill used on cards and detail pages ("Open now", "Coming up", "Completed"). */
export function StatusBadge({ tone, children, className = "" }: { tone: Tone; children: React.ReactNode; className?: string }) {
  return (
    <span className={`tag inline-flex items-center gap-2 rounded-md border-2 px-2.5 py-1 font-bold whitespace-nowrap ${TONES[tone]} ${className}`}>
      {tone === "live" && (
        <span aria-hidden className="relative flex h-1.5 w-1.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-night opacity-40 motion-reduce:hidden" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-current" />
        </span>
      )}
      {tone !== "live" && tone !== "plain" && <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}

export const challengeTone = { active: "live", upcoming: "soon", completed: "done" } as const;
export const happeningTone = { ongoing: "live", upcoming: "soon", past: "done" } as const;
