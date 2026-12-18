type Tone = "live" | "soon" | "done" | "plain";

/** Status in words, never colour alone: mint "Open now", sky "Coming soon", grey "Closed". */
const TONES: Record<Tone, string> = {
  live: "bg-mint text-ink",
  soon: "bg-sky text-ink",
  done: "bg-closed text-ink",
  plain: "bg-white text-ink",
};

/** Small status label used on cards and detail pages ("Open now", "Coming up", "Completed"). */
export function StatusBadge({ tone, children, className = "" }: { tone: Tone; children: React.ReactNode; className?: string }) {
  return (
    <span className={`tag inline-flex items-center gap-2 border-2 border-ink px-2.5 py-1 whitespace-nowrap ${TONES[tone]} ${className}`}>
      {tone === "live" && (
        <span aria-hidden className="relative flex size-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ink opacity-40 motion-reduce:hidden" />
          <span className="relative inline-flex size-2 rounded-full bg-ink" />
        </span>
      )}
      {tone === "soon" && <span aria-hidden className="size-2 rounded-full border-2 border-ink" />}
      {tone === "done" && <span aria-hidden className="size-2 bg-ink" />}
      {children}
    </span>
  );
}

export const challengeTone = { active: "live", upcoming: "soon", completed: "done" } as const;
export const happeningTone = { ongoing: "live", upcoming: "soon", past: "done" } as const;
