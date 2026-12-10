type Tone = "live" | "soon" | "done" | "plain";

const TONES: Record<Tone, string> = {
  live: "bg-sun text-brand-night",
  soon: "bg-brand text-white",
  done: "bg-white text-brand-muted ring-1 ring-brand-line",
  plain: "bg-white/95 text-brand",
};

/** Small status pill used on cards and detail pages ("Open now", "Coming up", "Completed"). */
export function StatusBadge({ tone, children, className = "" }: { tone: Tone; children: React.ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[13px] font-extrabold shadow-sm ${TONES[tone]} ${className}`}>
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
