import { MAX_UPLOAD_BYTES, formatBytes } from "@/config/ideas";

/**
 * Guidance shown on every challenge page. Everything here restates what the Terms and Conditions and the idea
 * form already say; keep it in step with them rather than adding new rules here.
 */
export const COMMUNITY_GUIDELINES = [
  "Ask your parent or guardian before you share an idea.",
  "Be kind and respectful, and give credit for other people's ideas.",
  "Share your own work. Photos must not show other people's faces or personal details without their permission.",
  "Never share anyone's personal details, including your own address or phone number.",
  "Physical experiments are always done with an adult supervising.",
];

export const SUBMISSION_STEPS = [
  { title: "Make your idea", text: "Sketch it, build it, write it or photograph it. Simple is fine: the thinking matters most." },
  { title: "Open Submit an Idea", text: "Start your idea title with the challenge name, so the team knows which challenge it is for." },
  { title: "Attach one file (optional)", text: `A drawing, photo or document: JPG, PNG, WEBP, PDF or Word, up to ${formatBytes(MAX_UPLOAD_BYTES)}.` },
  { title: "Check with a grown-up", text: "Your parent or guardian needs to know you're sharing it, and you tick the box together." },
  { title: "Keep your reference", text: "You'll get a submission reference. Quote it if you or your parent or guardian ever write to the team." },
];
