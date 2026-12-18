import type { Metadata } from "next";
import { ExperiencePage } from "@/components/experiences/ExperiencePage";

export const metadata: Metadata = {
  title: "Build Room",
  description: "A place for school students to experiment, make things, share projects and learn alongside other curious students.",
  alternates: { canonical: "/build-room/" },
};

export default function Page() {
  return <ExperiencePage slug="build-room" />;
}
