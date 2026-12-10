import { Alert } from "@/components/forms/fields";
import { PageHero } from "@/components/ui/Section";

/** Shared frame for legal documents. The draft notice stays until legal review is complete. */
export function LegalPage({ title, version, updated, children }: { title: string; version: string; updated: string; children: React.ReactNode }) {
  return (
    <>
      <PageHero compact eyebrow="Legal" title={title} intro={<span className="tag text-white/70">Version {version} · Last updated {updated}</span>} />
      <div className="bg-white">
        <article className="container-page max-w-3xl py-12 sm:py-16">
          <Alert tone="info" title="Draft for legal review">
            This document is a working draft prepared for TinkerGram Community. It must be reviewed by a qualified legal
            adviser before it is relied upon. Items in [square brackets] are still to be completed.
          </Alert>
          <div className="prose-legal mt-8">{children}</div>
        </article>
      </div>
    </>
  );
}
