import Link from "next/link";
import { withBase } from "@/lib/base-path";

/**
 * A page that has moved. GitHub Pages can't send server redirects, so the old address serves this page:
 * an instant meta refresh (React hoists <meta> into <head>), plus a visible link for anyone it doesn't move.
 * The page is not indexed (set in each route's metadata). Old links shared on Instagram keep working.
 */
export function Redirect({ to, label }: { to: string; label: string }) {
  const href = to.startsWith("/") ? withBase(to) : to;
  return (
    <>
      <meta httpEquiv="refresh" content={`0; url=${href}`} />
      <link rel="canonical" href={`https://tinkergram.org${to.split("#")[0]}`} />
      <section className="container-page py-20">
        <p className="tag text-brand-muted">This page has moved</p>
        <p className="h-display mt-3 text-3xl text-brand">
          <Link href={to} className="underline decoration-sun decoration-4 underline-offset-4">
            Go to {label} →
          </Link>
        </p>
      </section>
    </>
  );
}
