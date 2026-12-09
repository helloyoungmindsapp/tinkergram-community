import type { Metadata } from "next";
import { FormPage } from "@/components/join/FormPage";
import { StandaloneMembershipForm } from "@/components/join/StandaloneForms";

export const metadata: Metadata = { title: "Become a Member" };

/** Full-page version of the "Become a Member" popup (direct links and new tabs). */
export default function RegisterPage() {
  return (
    <FormPage eyebrow="Free membership" title="Become a Member" intro="Free to join. A parent or guardian registers the student.">
      <StandaloneMembershipForm />
    </FormPage>
  );
}
