import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/layout/LegalPage";
import { AnalyticsChoice } from "@/components/analytics/Analytics";
import { siteConfig } from "@/config/site";
import { ANALYTICS_ENABLED } from "@/lib/analytics";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  const { email, phone } = siteConfig.contact;
  return (
    <LegalPage title="Privacy Policy" version="2026-12-v2" updated="29 December 2026">
      <p>
        TinkerGram Community (&quot;TinkerGram&quot;, &quot;we&quot;) is an online community for school students, operated by
        [legal entity name] as part of {siteConfig.parentOrganisation.name}. This policy explains what personal data we collect
        when a parent or guardian registers a student or when a student shares an idea, why we collect it, and the choices you
        have. We aim to follow India&apos;s Digital Personal Data Protection Act, 2023 and the rules made under it.
      </p>

      <h2>1. Who registers</h2>
      <p>
        Most of our members are under 18. A parent or lawful guardian registers the student and gives consent on the
        child&apos;s behalf. Ticking the consent boxes records that consent; a member of our team then contacts the parent or
        guardian to confirm who they are. There are no online accounts or passwords.
      </p>

      <h2>2. What we collect</h2>
      <ul>
        <li>Membership: student name, age, city and state; parent/guardian name, email address and phone number.</li>
        <li>Optional: anything you choose to tell us about what you hope your child will explore, or any concerns.</li>
        <li>Silly-idea submissions: student name, age, a parent/guardian email, the idea&apos;s title and description, and
          an optional file (image or PDF) with its name, type and size.</li>
        <li>Activity ideas (such as What If Wednesday): student name, age, whether the student is a member (and the Member ID,
          if confirmed), a parent/guardian WhatsApp number, the idea&apos;s name and description, and an optional drawing or design
          (image or PDF).</li>
        <li>Consent records: what was agreed, which policy version, when, and whether the guardian has been confirmed.</li>
        <li>Limited technical logs (such as the time of a request) used to keep the service secure.{" "}
          {ANALYTICS_ENABLED ? "We do not use advertising tools. Analytics is optional: see section 4." : "We do not use analytics, advertising or tracking tools."}</li>
      </ul>
      <p>We do not ask for school names, home addresses, government ID numbers or payment details.</p>

      <h2>3. Why we use it</h2>
      <ul>
        <li>To record the membership and give it a TinkerGram membership reference.</li>
        <li>To contact the parent or guardian and confirm they are the student&apos;s parent or guardian.</li>
        <li>To read, respond to and celebrate students&apos; ideas. We will not publish an idea, a file or a student&apos;s
          name without first asking the parent or guardian.</li>
        <li>To understand what families hope for, so we can design better challenges and keep students safe.</li>
      </ul>

      <h2>4. What we never do</h2>
      <ul>
        <li>We do not sell personal data.</li>
        <li>We do not track children&apos;s behaviour, profile them, or show them targeted advertising.</li>
        <li>We do not make members&apos; details or uploaded files public.</li>
      </ul>
      {ANALYTICS_ENABLED && (
        <>
          <p>
            <strong>Counting visits, only if you allow it.</strong> With your permission, Google Analytics counts visits to our
            pages and clicks on our buttons, so we can see which pages help. It sets cookies in this browser and receives
            technical details such as the browser type and approximate location. We never send it names, ages, contact
            details, Member IDs, ideas or files, and advertising features are switched off. Nothing is loaded until you
            choose Allow. If the visitor is under 18, a parent or guardian should make this choice.
          </p>
          <AnalyticsChoice />
        </>
      )}

      <h2>5. Where it is stored and who can see it</h2>
      <p>
        Registrations and idea submissions are stored in Google Sheets, and uploaded files in a private Google Drive folder,
        in a Google account [or Google Workspace] controlled by TinkerGram. Only authorised TinkerGram / YoungMinds team members
        whose role requires it can open them. Files are never shared by link. The website is hosted on Cloudflare Pages, and
        forms are received by a Google Apps Script service in the same Google account. Google and Cloudflare act as our
        service providers [data processing terms to be confirmed], and data may be stored on their servers outside India.
      </p>
      <p>
        Joining our WhatsApp Community is optional. If you join, other group members may be able to see your phone number,
        and WhatsApp handles your data under its own terms. We record that a parent or guardian agreed.
      </p>

      <h2>6. How long we keep it</h2>
      <p>
        Membership details are kept for as long as the membership is active. Idea submissions and files are kept for
        [period]. If you withdraw consent or ask us to erase your data, we delete it within [30] days, except where the law
        requires us to keep a record (for example, a record of your consent).
      </p>

      <h2>7. Your rights</h2>
      <p>As parent or guardian you can, at any time:</p>
      <ul>
        <li>see the data we hold about you and your child, and ask us to correct or complete it;</li>
        <li>withdraw consent, and ask us to erase the data, including any idea files;</li>
        <li>nominate another person to exercise these rights if you are unable to;</li>
        <li>raise a grievance with us and, if unresolved, with the Data Protection Board of India.</li>
      </ul>
      <p>
        Write to <a href={`mailto:${email}`} className="link">{email}</a> or call <a href={phone.href} className="link">{phone.label}</a>, and quote your membership or submission reference if you have it. Grievance
        Officer: [name, email, postal address]. We respond within [the period set by law].
      </p>

      <h2>8. Security</h2>
      <p>
        Data is encrypted in transit (HTTPS). Forms are protected against automated abuse, uploaded files are checked for
        type and size, and access to the stored data stays inside TinkerGram&rsquo;s Google account: no passwords or keys are
        placed in the website. If a breach affecting your data occurs we
        will inform you and the authorities as the law requires.
      </p>

      <h2>9. Changes</h2>
      <p>
        If we change this policy materially we will update its version number and ask for fresh consent where required. See
        also our <Link href="/terms" className="link">Terms and Conditions</Link>.
      </p>
    </LegalPage>
  );
}
