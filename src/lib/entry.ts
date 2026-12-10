import { FORM_CONTRACT } from "@/config/flags";
import type { Challenge } from "@/content/challenges";

/**
 * Builds the idea description that is stored with a submission.
 *
 * Today's backend has no challenge field, so with form contract 1 the challenge is recorded as the
 * first line of the description ("Challenge: Christmas in 2050 (christmas-in-2050)"). The student's
 * own title is never changed. With contract 2 the challenge travels as `challengeSlug` instead.
 */
export function composeDescription({
  challenge,
  text,
  missions,
}: {
  challenge?: Pick<Challenge, "slug" | "title"> | null;
  text?: string;
  missions?: { title: string; text: string }[];
}): string {
  const parts: string[] = [];
  if (challenge && FORM_CONTRACT === 1) parts.push(`Challenge: ${challenge.title} (${challenge.slug})`);
  if (missions) {
    missions.forEach((m, i) => parts.push(`Mission ${String(i + 1).padStart(2, "0")} – ${m.title}:\n${m.text.trim()}`));
  }
  if (text?.trim()) parts.push(text.trim());
  return parts.join("\n\n");
}

/** Characters the challenge line takes from the description limit (contract 1 only). */
export function challengeLineLength(challenge?: Pick<Challenge, "slug" | "title"> | null): number {
  return challenge && FORM_CONTRACT === 1 ? `Challenge: ${challenge.title} (${challenge.slug})\n\n`.length : 0;
}
