import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/layout/LegalPage";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = { title: "Terms and Conditions" };

export default function TermsPage() {
  return (
    <LegalPage title="Terms and Conditions" version="2026-12-v2" updated="8 December 2026">
      <p>
        These terms apply to TinkerGram Community, operated by [legal entity name] as part of{" "}
        {siteConfig.parentOrganisation.name}. By registering a student or submitting an idea, the parent or guardian agrees to them on their own
        behalf and on behalf of the student.
      </p>

      <h2>1. Membership</h2>
      <ul>
        <li>Membership is free and open to school students aged 6 to 19.</li>
        <li>A parent or lawful guardian must register the student and is responsible for the membership.</li>
        <li>Our team contacts the parent or guardian to confirm the registration before the membership is confirmed.</li>
        <li>Information given at registration must be true and kept up to date.</li>
      </ul>

      <h2>2. Community values</h2>
      <p>
        TinkerGram is a place where no idea is a bad idea. Members must be kind and respectful, give credit for other
        people&apos;s ideas, and never share anyone&apos;s personal details. Bullying, hateful content and anything unsafe
        for children is not allowed.
      </p>

      <h2>3. Silly ideas and challenge entries</h2>
      <ul>
        <li>A student may share an idea only with their parent or guardian&apos;s agreement.</li>
        <li>Students keep ownership of their ideas and work. Sharing an idea lets the TinkerGram team read it and respond.</li>
        <li>We will not publish an idea, file or student&apos;s name without asking the parent or guardian first.</li>
        <li>Files must be the student&apos;s own work and must not show other people&apos;s faces or personal details without
          their permission. Only JPG, PNG, WEBP and PDF files up to 10 MB are accepted.</li>
        <li>We may decline or delete submissions that are unsafe, unkind or not appropriate for children.</li>
      </ul>

      <h2>4. Ending a membership</h2>
      <p>
        We may suspend or close a membership that breaks these terms or puts other members at risk. A guardian may end the
        membership at any time by writing to{" "}
        <a href={`mailto:${siteConfig.contact.email}`} className="link">{siteConfig.contact.email}</a>; see the <Link href="/privacy" className="link">Privacy Policy</Link> for what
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

      <h2>7. Contact</h2>
      <p>
        Email <a href={`mailto:${siteConfig.contact.email}`} className="link">{siteConfig.contact.email}</a> or call{" "}
        <a href={siteConfig.contact.phone.href} className="link">{siteConfig.contact.phone.label}</a>.
      </p>
    </LegalPage>
  );
}
