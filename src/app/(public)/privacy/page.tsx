import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/layout/LegalPage";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  const contact = siteConfig.contact.email ?? "[privacy contact email]";
  return (
    <LegalPage title="Privacy Policy" version="2026-12-v1" updated="8 December 2026">
      <p>
        TinkerGram Community (&quot;TinkerGram&quot;, &quot;we&quot;) is an online community for school students, operated by
        [legal entity name] as part of {siteConfig.parentOrganisation.name}. This policy explains what personal data we collect
        when a parent or guardian registers a student, why we collect it, and the choices you have. We aim to follow
        India&apos;s Digital Personal Data Protection Act, 2023 and the rules made under it.
      </p>

      <h2>1. Who registers</h2>
      <p>
        Most of our members are under 18. A student cannot register themselves: a parent or lawful guardian creates the
        account, gives consent on the child&apos;s behalf, and is the account holder. We do not knowingly process a
        child&apos;s personal data without verifiable consent from their parent or guardian.
      </p>

      <h2>2. What we collect</h2>
      <ul>
        <li>Student: full name, age, city and state.</li>
        <li>Parent / guardian: full name, email address, phone number, and an encrypted (hashed) password.</li>
        <li>Optional: anything you choose to tell us about your hopes or concerns for your child.</li>
        <li>Consent records: what you agreed to, which policy version, when, and how your identity as guardian was verified.</li>
        <li>Security data: sign-in sessions and limited technical logs used to keep accounts safe.</li>
      </ul>
      <p>We do not ask for school names, photographs, addresses, government ID numbers or payment details at registration.</p>

      <h2>3. Why we use it</h2>
      <ul>
        <li>To create and manage the membership and give it a TinkerGram Member ID.</li>
        <li>To verify that the person registering is the student&apos;s parent or guardian.</li>
        <li>To send essential account emails (confirmation, password reset, membership status).</li>
        <li>To understand what families hope for, so we can design better challenges and keep students safe.</li>
      </ul>

      <h2>4. What we never do</h2>
      <ul>
        <li>We do not sell personal data.</li>
        <li>We do not track children&apos;s behaviour, profile them, or show them targeted advertising.</li>
        <li>We do not make a member&apos;s personal details public.</li>
      </ul>

      <h2>5. Who can see it</h2>
      <p>
        Only you (through your dashboard) and authorised TinkerGram / YoungMinds team members whose role requires it. Their
        access is role-based and sensitive actions are logged. We use service providers for hosting (DigitalOcean) and for
        sending email [email provider], under contracts that require them to protect the data.
      </p>

      <h2>6. How long we keep it</h2>
      <p>
        For as long as the membership is active. If you close the account or withdraw consent, we delete or anonymise the
        personal data within [30] days, except where the law requires us to keep a record (for example, a record of your
        consent). Unconfirmed registrations are deleted after [30] days.
      </p>

      <h2>7. Your rights</h2>
      <p>As parent or guardian you can, at any time:</p>
      <ul>
        <li>see the data we hold about you and your child, and ask us to correct or complete it;</li>
        <li>withdraw consent, and ask us to erase the data;</li>
        <li>nominate another person to exercise these rights if you are unable to;</li>
        <li>raise a grievance with us, and if unresolved, with the Data Protection Board of India.</li>
      </ul>
      <p>
        Write to <strong>{contact}</strong>. Grievance Officer: [name, email, postal address]. We respond within [the period
        set by law].
      </p>

      <h2>8. Security</h2>
      <p>
        Data is encrypted in transit (HTTPS), passwords are stored only as Argon2id hashes, sign-in is rate-limited, and the
        database is not reachable from the internet. If a breach affecting your data occurs we will inform you and the
        authorities as the law requires.
      </p>

      <h2>9. Changes</h2>
      <p>
        If we change this policy materially we will update its version number and ask for fresh consent where required. See
        also our <Link href="/terms" className="link">Terms and Conditions</Link>.
      </p>
    </LegalPage>
  );
}
