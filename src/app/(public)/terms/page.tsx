import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/layout/LegalPage";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = { title: "Terms and Conditions" };

export default function TermsPage() {
  return (
    <LegalPage title="Terms and Conditions" version="2026-12-v1" updated="8 December 2026">
      <p>
        These terms apply to TinkerGram Community, operated by [legal entity name] as part of{" "}
        {siteConfig.parentOrganisation.name}. By registering a student, the parent or guardian agrees to them on their own
        behalf and on behalf of the student.
      </p>

      <h2>1. Membership</h2>
      <ul>
        <li>Membership is free and open to school students aged 6 to 19.</li>
        <li>A parent or lawful guardian must register the student and is responsible for the account.</li>
        <li>A membership becomes active only after the guardian&apos;s email and guardian status are verified.</li>
        <li>Information given at registration must be true and kept up to date.</li>
        <li>Keep your password private. Tell us straight away if you think someone else has used your account.</li>
      </ul>

      <h2>2. Community values</h2>
      <p>
        TinkerGram is a place where no idea is a bad idea. Members must be kind and respectful, give credit for other
        people&apos;s ideas, and never share anyone&apos;s personal details. Bullying, hateful content and anything unsafe
        for children is not allowed.
      </p>

      <h2>3. Ideas and challenge entries</h2>
      <p>
        Students keep ownership of their ideas and work. When a student takes part in a challenge, they give TinkerGram
        permission to display the entry within the community and, with the guardian&apos;s separate permission, in our
        public showcases. [Final wording to be confirmed when challenge submissions launch.]
      </p>

      <h2>4. Suspension and closing an account</h2>
      <p>
        We may suspend or close a membership that breaks these terms or puts other members at risk. A guardian may close the
        account at any time by writing to us; see the <Link href="/privacy" className="link">Privacy Policy</Link> for what
        happens to the data.
      </p>

      <h2>5. Liability</h2>
      <p>
        Challenges are designed to be safe, but physical experiments must always be done with adult supervision. To the
        extent permitted by law, TinkerGram is not liable for losses arising from use of the community. [To be reviewed.]
      </p>

      <h2>6. Changes and governing law</h2>
      <p>
        We may update these terms and will give notice of material changes. These terms are governed by the laws of India,
        with courts at [city] having jurisdiction.
      </p>
    </LegalPage>
  );
}
