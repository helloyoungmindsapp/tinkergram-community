import type { Metadata } from "next";
import { ExperiencePage } from "@/components/experiences/ExperiencePage";

export const metadata: Metadata = {
  title: "Silly Idea → Startup Workshops",
  description: "Offline, hands-on workshops where school students turn unusual ideas into startup ideas.",
  alternates: { canonical: "/workshops/" },
};

export default function Page() {
  return <ExperiencePage slug="workshops" />;
}
