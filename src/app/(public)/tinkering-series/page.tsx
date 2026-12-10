import type { Metadata } from "next";
import { ExperiencePage } from "@/components/experiences/ExperiencePage";

export const metadata: Metadata = {
  title: "Tinkering Series",
  description: "Take tech apart and build it back better: hands-on tinkering sessions for school students.",
  alternates: { canonical: "/tinkering-series/" },
};

export default function Page() {
  return <ExperiencePage slug="tinkering-series" />;
}
