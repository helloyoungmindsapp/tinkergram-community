/**
 * The description stored with a mission-challenge entry: one titled block per mission. The challenge
 * itself travels as `challengeId` (V1), so it is no longer written into the text.
 */
export function composeDescription({ missions }: { missions: { title: string; text: string }[] }): string {
  return missions.map((m, i) => `Mission ${String(i + 1).padStart(2, "0")} – ${m.title}:\n${m.text.trim()}`).join("\n\n");
}
