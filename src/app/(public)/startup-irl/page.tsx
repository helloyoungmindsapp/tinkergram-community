import type { Metadata } from "next";
import { ExperiencePage } from "@/components/experiences/ExperiencePage";

export const metadata: Metadata = {
  title: "Startup IRL",
  description: "A peer community for school students building startups: share ideas, swap feedback and show your progress.",
  alternates: { canonical: "/startup-irl/" },
};

export default function Page() {
  return <ExperiencePage slug="startup-irl" />;
}
