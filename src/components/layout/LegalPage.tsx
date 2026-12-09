import { Alert } from "@/components/forms/fields";

/** Shared frame for legal documents. The draft notice stays until legal review is complete. */
export function LegalPage({ title, version, updated, children }: { title: string; version: string; updated: string; children: React.ReactNode }) {
  return (
    <div className="container-page py-12 sm:py-16">
      <article className="mx-auto max-w-3xl">
        <h1 className="font-display text-4xl font-extrabold tracking-[-0.005em] text-brand sm:text-5xl">{title}</h1>
        <p className="mt-3 text-sm text-brand-muted">
          Version {version} · Last updated {updated}
        </p>
        <div className="mt-6">
          <Alert tone="info" title="Draft for legal review">
            This document is a working draft prepared for TinkerGram Community. It must be reviewed by a qualified legal
            adviser before it is relied upon. Items in [square brackets] are still to be completed.
          </Alert>
        </div>
        <div className="prose-legal mt-8">{children}</div>
      </article>
    </div>
  );
}
