import type { Metadata } from "next";
import { FormPage } from "@/components/join/FormPage";
import { StandaloneIdeaForm } from "@/components/join/StandaloneForms";

export const metadata: Metadata = { title: "Submit a Silly Idea" };

/** Full-page version of the "Submit a Silly Idea" popup. */
export default function SubmitIdeaPage() {
  return (
    <FormPage eyebrow="Silly ideas welcome" title="Got a Silly Idea?" intro="Every great innovation starts with an idea. Share yours with TinkerGram!">
      <StandaloneIdeaForm />
    </FormPage>
  );
}
