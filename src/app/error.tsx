"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main id="main" className="container-page flex flex-1 flex-col items-start justify-center gap-4 py-20">
      <h1 className="font-display text-3xl font-extrabold tracking-[-0.005em] text-brand">Something went wrong</h1>
      <p className="text-lg text-brand-muted">Sorry about that. Please try again in a moment.</p>
      <button type="button" onClick={reset} className="btn-primary">Try again</button>
    </main>
  );
}
